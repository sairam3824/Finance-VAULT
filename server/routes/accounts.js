import express from "express";
import { db } from "../database.js";

export const accountsRouter = express.Router();

accountsRouter.get("/", (_req, res) => {
  try {
    const accounts = db.prepare(`
      SELECT a.*, i.institution_name
      FROM accounts a
      JOIN items i ON i.item_id = a.item_id
      ORDER BY a.type, a.name
    `).all();

    const totals = accounts.reduce((acc, account) => {
      const balance = Number(account.current_balance || 0);
      if (["credit", "loan"].includes(account.type)) acc.totalLiabilities += balance;
      else acc.totalAssets += balance;
      return acc;
    }, { totalAssets: 0, totalLiabilities: 0 });

    res.json({
      accounts,
      totalAssets: totals.totalAssets,
      totalLiabilities: totals.totalLiabilities,
      netWorth: totals.totalAssets - totals.totalLiabilities
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
