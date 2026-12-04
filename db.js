// Database layer: creates the SQLite file and tables on first run.
const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const file = process.env.DB_FILE || path.join(__dirname, "data", "finsight.db");
fs.mkdirSync(path.dirname(file), { recursive: true });

const db = new DatabaseSync(file);

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title    TEXT NOT NULL,
    amount   INTEGER NOT NULL CHECK (amount > 0),
    type     TEXT NOT NULL CHECK (type IN ('income', 'expense')),
    category TEXT NOT NULL,
    date     TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS goals (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name    TEXT NOT NULL,
    target  INTEGER NOT NULL CHECK (target > 0),
    saved   INTEGER NOT NULL CHECK (saved >= 0)
  );
`);

module.exports = db;
