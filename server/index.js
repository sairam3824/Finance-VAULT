import "dotenv/config";
import cors from "cors";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { initDb } from "./database.js";
import { accountsRouter } from "./routes/accounts.js";
import { insightsRouter } from "./routes/insights.js";
import { investmentsRouter } from "./routes/investments.js";
import { plaidRouter } from "./routes/plaid.js";
import { transactionsRouter } from "./routes/transactions.js";

initDb();

const app = express();
const port = process.env.PORT || 3001;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(cors({ origin: ["http://localhost:5173", "http://127.0.0.1:5173"], credentials: true }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true, ts: Date.now() }));
app.use("/api/plaid", plaidRouter);
app.use("/api/accounts", accountsRouter);
app.use("/api/transactions", transactionsRouter);
app.use("/api/investments", investmentsRouter);
app.use("/api/insights", insightsRouter);

if (process.env.NODE_ENV === "production") {
  const distPath = path.join(__dirname, "../client/dist");
  app.use(express.static(distPath));
  app.get("*", (_req, res) => res.sendFile(path.join(distPath, "index.html")));
}

const server = app.listen(port, "0.0.0.0", () => {
  console.log(`VAULT API listening on 0.0.0.0:${port}`);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. Stop the existing VAULT server or set PORT to another value.`);
    process.exit(1);
  }
  throw error;
});
