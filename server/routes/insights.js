import express from "express";
import { db } from "../database.js";
import { openai, OPENAI_FALLBACK_MODEL, OPENAI_MODEL } from "../openaiClient.js";

export const insightsRouter = express.Router();

const dollars = (value) => Number(value || 0).toFixed(2);

async function createRecap(model, days, summary, categories, topMerchants) {
  const response = await openai.chat.completions.create({
    model,
    max_tokens: 600,
    temperature: 0.7,
    messages: [
      {
        role: "system",
        content:
          "You are a witty, encouraging personal finance advisor named VAULT. " +
          "Write a 3-4 paragraph conversational recap UNDER 250 words. " +
          "Include exactly ONE specific, actionable tip. " +
          "Use natural prose - no bullet lists, no markdown headers. " +
          "Reference real dollar amounts and category names from the data."
      },
      {
        role: "user",
        content: `Period: last ${days} days.

Summary:
- Total spent: $${dollars(summary.total_spent)}
- Total income: $${dollars(summary.total_income)}
- Transactions: ${summary.expense_count}
- Avg: $${dollars(summary.avg_transaction)}
- Largest expense: $${dollars(summary.largest_expense)}

Top categories:
${categories.map((c) => `- ${c.category}: $${dollars(c.total)} (${c.count}x)`).join("\n")}

Top merchants:
${topMerchants.map((m) => `- ${m.merchant_name}: $${dollars(m.total)}`).join("\n")}

Write the recap now.`
      }
    ]
  });
  console.log("OpenAI usage", model, response.usage);
  return response.choices[0].message.content.trim();
}

insightsRouter.get("/spending-recap", async (req, res) => {
  try {
    const days = Math.min(Number(req.query.days || 30), 365);
    const range = `-${days} days`;
    const categories = db.prepare(`
      SELECT COALESCE(category, 'Other') AS category, SUM(amount) AS total, COUNT(*) AS count
      FROM transactions
      WHERE pending = 0 AND amount > 0 AND date >= date('now', ?)
      GROUP BY COALESCE(category, 'Other')
      ORDER BY total DESC
      LIMIT 10
    `).all(range);
    const topMerchants = db.prepare(`
      SELECT COALESCE(merchant_name, name, 'Unknown') AS merchant_name, SUM(amount) AS total
      FROM transactions
      WHERE pending = 0 AND amount > 0 AND date >= date('now', ?)
      GROUP BY COALESCE(merchant_name, name, 'Unknown')
      ORDER BY total DESC
      LIMIT 10
    `).all(range);
    const summary = db.prepare(`
      SELECT
        COALESCE(SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END), 0) AS total_spent,
        COALESCE(ABS(SUM(CASE WHEN amount < 0 THEN amount ELSE 0 END)), 0) AS total_income,
        COALESCE(SUM(CASE WHEN amount > 0 THEN 1 ELSE 0 END), 0) AS expense_count,
        COALESCE(AVG(CASE WHEN amount > 0 THEN amount END), 0) AS avg_transaction,
        COALESCE(MAX(CASE WHEN amount > 0 THEN amount END), 0) AS largest_expense
      FROM transactions
      WHERE pending = 0 AND date >= date('now', ?)
    `).get(range);

    if (!summary.expense_count) {
      return res.json({ recap: "Connect an account to unlock AI insights.", categories, topMerchants, summary });
    }

    let recap;
    try {
      recap = await createRecap(OPENAI_MODEL, days, summary, categories, topMerchants);
    } catch (error) {
      console.warn("OpenAI primary failed:", error.name, error.message);
      try {
        recap = await createRecap(OPENAI_FALLBACK_MODEL, days, summary, categories, topMerchants);
      } catch (fallbackError) {
        console.warn("OpenAI fallback failed:", fallbackError.name, fallbackError.message);
        const topCategory = categories[0]?.category || "your top category";
        recap = `You spent $${dollars(summary.total_spent)} across ${summary.expense_count} transactions in the last ${days} days, with most going to ${topCategory}. Income landed at $${dollars(summary.total_income)}, and your average expense was $${dollars(summary.avg_transaction)}. One useful move: review the top ${topCategory} transactions and set a weekly ceiling that is 10% lower than this period.`;
      }
    }

    res.json({ recap, categories, topMerchants, summary });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

insightsRouter.get("/anomalies", (_req, res) => {
  try {
    const anomalies = db.prepare(`
      WITH category_avg AS (
        SELECT category, AVG(amount) AS avg_amount
        FROM transactions
        WHERE pending = 0 AND amount > 0 AND date >= date('now', '-90 days')
        GROUP BY category
      )
      SELECT t.transaction_id, t.name, t.merchant_name, t.date, t.category, t.amount,
        ca.avg_amount, ROUND(t.amount / ca.avg_amount, 1) AS multiple
      FROM transactions t
      JOIN category_avg ca ON ca.category = t.category
      WHERE t.pending = 0 AND t.amount > 0 AND ca.avg_amount > 0 AND t.amount > 3 * ca.avg_amount
      ORDER BY (t.amount / ca.avg_amount) DESC
      LIMIT 10
    `).all();
    res.json(anomalies);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
