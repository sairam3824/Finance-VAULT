import Database from "better-sqlite3";

export const db = new Database("vault.db");

export function initDb() {
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_id TEXT UNIQUE NOT NULL,
      access_token TEXT NOT NULL,
      institution_name TEXT,
      institution_id TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      account_id TEXT UNIQUE NOT NULL,
      item_id TEXT NOT NULL,
      name TEXT,
      official_name TEXT,
      type TEXT,
      subtype TEXT,
      mask TEXT,
      current_balance REAL DEFAULT 0,
      available_balance REAL,
      currency_code TEXT DEFAULT 'USD',
      FOREIGN KEY (item_id) REFERENCES items(item_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transaction_id TEXT UNIQUE NOT NULL,
      account_id TEXT NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      name TEXT,
      merchant_name TEXT,
      category TEXT,
      subcategory TEXT,
      pending INTEGER DEFAULT 0,
      currency_code TEXT DEFAULT 'USD',
      FOREIGN KEY (account_id) REFERENCES accounts(account_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS investments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      security_id TEXT,
      account_id TEXT NOT NULL,
      name TEXT,
      ticker_symbol TEXT,
      type TEXT,
      quantity REAL DEFAULT 0,
      close_price REAL DEFAULT 0,
      institution_value REAL DEFAULT 0,
      currency_code TEXT DEFAULT 'USD',
      FOREIGN KEY (account_id) REFERENCES accounts(account_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS cursor_store (
      item_id TEXT UNIQUE NOT NULL,
      cursor TEXT,
      FOREIGN KEY (item_id) REFERENCES items(item_id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
    CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category);
    CREATE INDEX IF NOT EXISTS idx_accounts_item_id ON accounts(item_id);
  `);
}
