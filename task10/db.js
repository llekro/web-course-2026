import Database from 'better-sqlite3';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const db = new Database(join(here, 'database.sqlite'));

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

const count = db.prepare('SELECT COUNT(*) AS n FROM categories').get().n;
if (count === 0) {
    const seed = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
    seed.run('Еда', 'expense');
    seed.run('Транспорт', 'expense');
    seed.run('Зарплата', 'income');
}

export default db;
