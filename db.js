const path = require('path');
// Node's built-in SQLite (no install or C++ compiler needed). Requires Node 22.13 or newer.
const { DatabaseSync } = require('node:sqlite');

// The database is a single file. DB_FILE lets you point at a different file (handy for testing).
const DB_FILE = process.env.DB_FILE || path.join(__dirname, 'vault.db');
const db = new DatabaseSync(DB_FILE);

// SQLite ignores foreign keys unless you turn them on for each connection
db.exec('PRAGMA foreign_keys = ON');

// Users: only the bcrypt HASH of the password is stored, never the password itself
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

// Items: every item belongs to one user (user_id)
db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title      TEXT    NOT NULL,
    type       TEXT    NOT NULL CHECK (type IN ('note', 'link')),
    content    TEXT    NOT NULL DEFAULT '',
    tags       TEXT    NOT NULL DEFAULT '[]',          -- JSON array stored as text, e.g. '["study","docs"]'
    created_at TEXT    NOT NULL DEFAULT (datetime('now'))
  )
`);

// Upgrade a Week 3 database: add the user_id column if it is missing
const columns = db.prepare('PRAGMA table_info(items)').all().map((c) => c.name);
if (!columns.includes('user_id')) {
  db.exec('ALTER TABLE items ADD COLUMN user_id INTEGER REFERENCES users(id) ON DELETE CASCADE');
}
db.exec('CREATE INDEX IF NOT EXISTS idx_items_user_id ON items(user_id)');

// Old items from before accounts existed have no owner, so nobody can see them
const { orphaned } = db.prepare('SELECT COUNT(*) AS orphaned FROM items WHERE user_id IS NULL').get();
if (orphaned > 0) {
  console.log(`Note: ${orphaned} old item(s) have no owner and are hidden. Delete vault.db to start fresh.`);
}

module.exports = db;
