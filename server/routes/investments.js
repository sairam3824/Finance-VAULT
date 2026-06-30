import express from "express";
import { db } from "../database.js";

export const investmentsRouter = express.Router();

investmentsRouter.get("/", (_req, res) => {
  try {
    const holdings = db.prepare(`
      SELECT inv.*, a.name AS account_name, i.institution_name,
        COALESCE(inv.institution_value, inv.quantity * inv.close_price, 0) AS totalValue
      FROM investments inv
      JOIN accounts a ON a.account_id = inv.account_id
      JOIN items i ON i.item_id = a.item_id
      ORDER BY totalValue DESC
    `).all();

    const totalValue = holdings.reduce((sum, holding) => sum + Number(holding.totalValue || 0), 0);
    const grouped = holdings.reduce((acc, holding) => {
      const type = holding.type || "unknown";
      acc[type] = (acc[type] || 0) + Number(holding.totalValue || 0);
      return acc;
    }, {});
    const allocation = Object.entries(grouped).map(([type, value]) => ({
      type,
      value,
      percentage: totalValue ? (value / totalValue) * 100 : 0
    }));

    res.json({ holdings, totalValue, allocation });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
