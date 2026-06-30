import express from "express";
import { db } from "../database.js";

export const transactionsRouter = express.Router();

function buildFilters(query) {
  const filters = [];
  const params = {};
  if (query.category) {
    filters.push("t.category = @category");
    params.category = query.category;
  }
  if (query.search) {
    filters.push("(t.name LIKE @search OR t.merchant_name LIKE @search)");
    params.search = `%${query.search}%`;
  }
  if (query.startDate) {
    filters.push("t.date >= @startDate");
    params.startDate = query.startDate;
  }
  if (query.endDate) {
    filters.push("t.date <= @endDate");
    params.endDate = query.endDate;
  }
  if (query.accountId) {
    filters.push("t.account_id = @accountId");
    params.accountId = query.accountId;
  }
  return { where: filters.length ? `WHERE ${filters.join(" AND ")}` : "", params };
}

transactionsRouter.get("/", (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit || 50), 100);
    const offset = Number(req.query.offset || 0);
    const { where, params } = buildFilters(req.query);

    const transactions = db.prepare(`
      SELECT t.*, a.name AS account_name, a.mask, i.institution_name
      FROM transactions t
      JOIN accounts a ON a.account_id = t.account_id
      JOIN items i ON i.item_id = a.item_id
      ${where}
      ORDER BY t.date DESC, t.id DESC
      LIMIT @limit OFFSET @offset
    `).all({ ...params, limit, offset });

    const total = db.prepare(`
      SELECT COUNT(*) AS count
      FROM transactions t
      JOIN accounts a ON a.account_id = t.account_id
      ${where}
    `).get(params).count;

    res.json({ transactions, total });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

transactionsRouter.get("/by-category", (req, res) => {
  try {
    const days = Number(req.query.days || 30);
    const categories = db.prepare(`
      SELECT COALESCE(category, 'Other') AS category, SUM(amount) AS total, COUNT(*) AS count
      FROM transactions
      WHERE pending = 0 AND amount > 0 AND date >= date('now', ?)
      GROUP BY COALESCE(category, 'Other')
      ORDER BY total DESC
    `).all(`-${days} days`);
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

transactionsRouter.get("/monthly-trend", (_req, res) => {
  try {
    const rows = db.prepare(`
      SELECT strftime('%Y-%m', date) AS month,
        SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END) AS spending,
        ABS(SUM(CASE WHEN amount < 0 THEN amount ELSE 0 END)) AS income
      FROM transactions
      WHERE pending = 0 AND date >= date('now', '-6 months')
      GROUP BY strftime('%Y-%m', date)
      ORDER BY month ASC
    `).all();
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

transactionsRouter.get("/summary", (req, res) => {
  try {
    const days = Number(req.query.days || 30);
    const summary = db.prepare(`
      SELECT
        COALESCE(SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END), 0) AS total_spent,
        COALESCE(ABS(SUM(CASE WHEN amount < 0 THEN amount ELSE 0 END)), 0) AS total_income,
        COALESCE(SUM(CASE WHEN amount > 0 THEN 1 ELSE 0 END), 0) AS expense_count,
        COALESCE(AVG(CASE WHEN amount > 0 THEN amount END), 0) AS avg_transaction,
        COALESCE(MAX(CASE WHEN amount > 0 THEN amount END), 0) AS largest_expense
      FROM transactions
      WHERE pending = 0 AND date >= date('now', ?)
    `).get(`-${days} days`);
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
