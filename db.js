const path = require('path');
// Node's built-in SQLite (no install or C++ compiler needed). Requires Node 22.13 or newer.
const { DatabaseSync } = require('node:sqlite');
const seedItems = require('./data/seed');

// The database is a single file. DB_FILE lets you point at a different file (handy for testing).
const DB_FILE = process.env.DB_FILE || path.join(__dirname, 'vault.db');
const db = new DatabaseSync(DB_FILE);

// Create the table the first time the app runs. IF NOT EXISTS makes this safe to run on every start.
db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT    NOT NULL,
    type       TEXT    NOT NULL CHECK (type IN ('note', 'link')),
    content    TEXT    NOT NULL DEFAULT '',
    tags       TEXT    NOT NULL DEFAULT '[]',          -- JSON array stored as text, e.g. '["study","docs"]'
    created_at TEXT    NOT NULL DEFAULT (datetime('now'))
  )
`);

// Add sample items only when the table is empty (first run).
const { count } = db.prepare('SELECT COUNT(*) AS count FROM items').get();
if (count === 0) {
  const insert = db.prepare('INSERT INTO items (title, type, content, tags) VALUES (?, ?, ?, ?)');
  // A transaction makes all inserts succeed or fail together
  db.exec('BEGIN');
  try {
    for (const item of seedItems) {
      insert.run(item.title, item.type, item.content, JSON.stringify(item.tags));
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  console.log(`Seeded database with ${seedItems.length} sample items`);
}

module.exports = db;
