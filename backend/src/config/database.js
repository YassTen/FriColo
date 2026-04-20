import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database(path.join(__dirname, '../../fricolo.db'));

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    password TEXT NOT NULL,
    color TEXT DEFAULT '#6C5CE7',
    group_id TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS groups (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    invite_code TEXT UNIQUE NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK(category IN ('fridge', 'cupboard', 'household')),
    quantity INTEGER DEFAULT 1,
    price REAL DEFAULT 0,
    added_by_id TEXT NOT NULL,
    group_id TEXT NOT NULL,
    consumed INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (added_by_id) REFERENCES users(id),
    FOREIGN KEY (group_id) REFERENCES groups(id)
  );


  CREATE TABLE IF NOT EXISTS recipes (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    prep_time INTEGER DEFAULT 15,
    servings INTEGER DEFAULT 2,
    ingredients TEXT NOT NULL,
    steps TEXT NOT NULL,
    is_default INTEGER DEFAULT 0,
    author_id TEXT,
    group_id TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (author_id) REFERENCES users(id),
    FOREIGN KEY (group_id) REFERENCES groups(id)
  );
`);

// Migration to update the CHECK constraint safely if needed
try {
  const tableInfo = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='products'").get();
  if (tableInfo && !tableInfo.sql.includes('household')) {
    db.exec(`
      CREATE TABLE products_new (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL CHECK(category IN ('fridge', 'cupboard', 'household')),
        quantity INTEGER DEFAULT 1,
        price REAL DEFAULT 0,
        added_by_id TEXT NOT NULL,
        group_id TEXT NOT NULL,
        consumed INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (added_by_id) REFERENCES users(id),
        FOREIGN KEY (group_id) REFERENCES groups(id)
      );
      INSERT INTO products_new SELECT * FROM products;
      DROP TABLE products;
      ALTER TABLE products_new RENAME TO products;
    `);
    console.log('Database migration successful: added household category check.');
  }
} catch (e) {
  console.error("Migration failed:", e.message);
}

export default db;
