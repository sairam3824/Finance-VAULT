import express from "express";
import { db } from "../database.js";
import { plaidClient } from "../plaidClient.js";

export const plaidRouter = express.Router();

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const cleanCategory = (transaction) => {
  const personal = transaction.personal_finance_category?.primary;
  return transaction.category?.[0] || personal || "Other";
};

const cleanSubcategory = (transaction) => {
  return transaction.category?.slice(1).join(" / ") || transaction.personal_finance_category?.detailed || null;
};

export async function syncAccounts(accessToken, itemId) {
  const { data } = await plaidClient.accountsGet({ access_token: accessToken });
  const upsert = db.prepare(`
    INSERT INTO accounts (
      account_id, item_id, name, official_name, type, subtype, mask,
      current_balance, available_balance, currency_code
    ) VALUES (
      @account_id, @item_id, @name, @official_name, @type, @subtype, @mask,
      @current_balance, @available_balance, @currency_code
    )
    ON CONFLICT(account_id) DO UPDATE SET
      item_id=excluded.item_id,
      name=excluded.name,
      official_name=excluded.official_name,
      type=excluded.type,
      subtype=excluded.subtype,
      mask=excluded.mask,
      current_balance=excluded.current_balance,
      available_balance=excluded.available_balance,
      currency_code=excluded.currency_code
  `);

  const write = db.transaction((accounts) => {
    for (const account of accounts) {
      upsert.run({
        account_id: account.account_id,
        item_id: itemId,
        name: account.name,
        official_name: account.official_name,
        type: account.type,
        subtype: account.subtype,
        mask: account.mask,
        current_balance: account.balances.current ?? 0,
        available_balance: account.balances.available,
        currency_code: account.balances.iso_currency_code || "USD"
      });
    }
  });

  write(data.accounts);
  return data.accounts.length;
}

export async function syncTransactions(accessToken, itemId) {
  let cursor = db.prepare("SELECT cursor FROM cursor_store WHERE item_id = ?").get(itemId)?.cursor || "";
  let hasMore = true;
  let changed = 0;

  const upsert = db.prepare(`
    INSERT INTO transactions (
      transaction_id, account_id, amount, date, name, merchant_name,
      category, subcategory, pending, currency_code
    ) VALUES (
      @transaction_id, @account_id, @amount, @date, @name, @merchant_name,
      @category, @subcategory, @pending, @currency_code
    )
    ON CONFLICT(transaction_id) DO UPDATE SET
      account_id=excluded.account_id,
      amount=excluded.amount,
      date=excluded.date,
      name=excluded.name,
      merchant_name=excluded.merchant_name,
      category=excluded.category,
      subcategory=excluded.subcategory,
      pending=excluded.pending,
      currency_code=excluded.currency_code
  `);
  const remove = db.prepare("DELETE FROM transactions WHERE transaction_id = ?");
  const saveCursor = db.prepare(`
    INSERT INTO cursor_store (item_id, cursor) VALUES (?, ?)
    ON CONFLICT(item_id) DO UPDATE SET cursor=excluded.cursor
  `);

  while (hasMore) {
    const { data } = await plaidClient.transactionsSync({
      access_token: accessToken,
      cursor,
      count: 500
    });

    db.transaction(() => {
      for (const transaction of [...data.added, ...data.modified]) {
        upsert.run({
          transaction_id: transaction.transaction_id,
          account_id: transaction.account_id,
          amount: transaction.amount,
          date: transaction.date,
          name: transaction.name,
          merchant_name: transaction.merchant_name || transaction.name,
          category: cleanCategory(transaction),
          subcategory: cleanSubcategory(transaction),
          pending: transaction.pending ? 1 : 0,
          currency_code: transaction.iso_currency_code || "USD"
        });
      }
      for (const transaction of data.removed) remove.run(transaction.transaction_id);
      saveCursor.run(itemId, data.next_cursor);
    })();

    changed += data.added.length + data.modified.length + data.removed.length;
    cursor = data.next_cursor;
    hasMore = data.has_more;
  }

  return changed;
}

export async function syncInvestments(accessToken, itemId) {
  const { data } = await plaidClient.investmentsHoldingsGet({ access_token: accessToken });
  const securityMap = new Map(data.securities.map((security) => [security.security_id, security]));
  const accountIds = data.accounts.map((account) => account.account_id);

  const write = db.transaction(() => {
    for (const accountId of accountIds) {
      db.prepare("DELETE FROM investments WHERE account_id = ?").run(accountId);
    }

    const insert = db.prepare(`
      INSERT INTO investments (
        security_id, account_id, name, ticker_symbol, type, quantity,
        close_price, institution_value, currency_code
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const holding of data.holdings) {
      const security = securityMap.get(holding.security_id) || {};
      insert.run(
        holding.security_id,
        holding.account_id,
        security.name || "Unknown Security",
        security.ticker_symbol,
        security.type || "unknown",
        holding.quantity || 0,
        security.close_price || 0,
        holding.institution_value || 0,
        security.iso_currency_code || "USD"
      );
    }
  });

  write();
  return data.holdings.length;
}

plaidRouter.post("/create-link-token", async (_req, res) => {
  try {
    const { data } = await plaidClient.linkTokenCreate({
      user: { client_user_id: "vault-user-1" },
      client_name: "VAULT",
      products: ["transactions", "investments"],
      country_codes: ["US"],
      language: "en"
    });
    res.json({ link_token: data.link_token });
  } catch (error) {
    res.status(500).json({ error: error.response?.data?.error_message || error.message });
  }
});

plaidRouter.post("/exchange-token", async (req, res) => {
  try {
    const { public_token: publicToken, institution } = req.body;
    if (!publicToken) return res.status(400).json({ error: "public_token is required" });

    const { data } = await plaidClient.itemPublicTokenExchange({ public_token: publicToken });
    db.prepare(`
      INSERT INTO items (item_id, access_token, institution_name, institution_id)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(item_id) DO UPDATE SET
        access_token=excluded.access_token,
        institution_name=excluded.institution_name,
        institution_id=excluded.institution_id
    `).run(data.item_id, data.access_token, institution?.name || "Sandbox Bank", institution?.institution_id || null);

    await syncAccounts(data.access_token, data.item_id);
    await syncTransactions(data.access_token, data.item_id);
    try {
      await syncInvestments(data.access_token, data.item_id);
    } catch (investmentError) {
      console.warn("Investment sync skipped:", investmentError.response?.data?.error_message || investmentError.message);
    }

    res.json({ ok: true, item_id: data.item_id });
  } catch (error) {
    res.status(500).json({ error: error.response?.data?.error_message || error.message });
  }
});

plaidRouter.get("/items", (_req, res) => {
  try {
    const items = db.prepare("SELECT item_id, institution_name, institution_id, created_at FROM items ORDER BY created_at DESC").all();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

plaidRouter.delete("/items/:itemId", async (req, res) => {
  try {
    const item = db.prepare("SELECT access_token FROM items WHERE item_id = ?").get(req.params.itemId);
    if (!item) return res.status(404).json({ error: "Item not found" });
    await plaidClient.itemRemove({ access_token: item.access_token });
    db.prepare("DELETE FROM items WHERE item_id = ?").run(req.params.itemId);
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: error.response?.data?.error_message || error.message });
  }
});

plaidRouter.post("/sync", async (_req, res) => {
  const items = db.prepare("SELECT item_id, access_token FROM items").all();
  const errors = [];
  let synced = 0;

  for (const item of items) {
    try {
      await syncAccounts(item.access_token, item.item_id);
      await syncTransactions(item.access_token, item.item_id);
      try {
        await syncInvestments(item.access_token, item.item_id);
      } catch (investmentError) {
        errors.push({ item_id: item.item_id, type: "investments", error: investmentError.response?.data?.error_message || investmentError.message });
      }
      synced += 1;
      await sleep(250);
    } catch (error) {
      errors.push({ item_id: item.item_id, error: error.response?.data?.error_message || error.message });
    }
  }

  res.json({ synced, errors });
});
