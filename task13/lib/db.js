import Database from 'better-sqlite3';
import { join } from 'node:path';

const dir = process.env.VERCEL ? '/tmp' : process.cwd();
const db = new Database(join(dir, 'database.sqlite'));

db.exec(`
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
);
CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  amount REAL NOT NULL,
  category_id INTEGER NOT NULL,
  date TEXT NOT NULL,
  comment TEXT,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);
`);

if (db.prepare('SELECT COUNT(*) AS n FROM categories').get().n === 0) {
    const seed = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
    seed.run('Еда', 'expense');
    seed.run('Транспорт', 'expense');
    seed.run('Зарплата', 'income');
}

export default db;
