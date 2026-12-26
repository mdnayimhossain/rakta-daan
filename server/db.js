import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "raktadaan.db");

const db = new DatabaseSync(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS donors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    blood_group TEXT NOT NULL,
    phone TEXT NOT NULL,
    district TEXT NOT NULL,
    address TEXT NOT NULL,
    last_date TEXT DEFAULT '',
    available INTEGER NOT NULL DEFAULT 1,
    note TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient TEXT NOT NULL,
    blood_group TEXT NOT NULL,
    bags INTEGER NOT NULL DEFAULT 1,
    needed_date TEXT NOT NULL,
    hospital TEXT NOT NULL,
    district TEXT NOT NULL,
    phone TEXT NOT NULL,
    note TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    blood_group TEXT NOT NULL,
    district TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

// Safe migrations for existing SQLite databases
const donorCols = db.prepare("PRAGMA table_info(donors)").all().map((c) => c.name);
if (!donorCols.includes("age")) db.exec("ALTER TABLE donors ADD COLUMN age INTEGER");
if (!donorCols.includes("weight")) db.exec("ALTER TABLE donors ADD COLUMN weight INTEGER");
if (!donorCols.includes("upazila")) db.exec("ALTER TABLE donors ADD COLUMN upazila TEXT DEFAULT ''");
if (!donorCols.includes("alt_phone")) db.exec("ALTER TABLE donors ADD COLUMN alt_phone TEXT DEFAULT ''");

const nayimExists = db
  .prepare("SELECT id FROM donors WHERE phone = ?")
  .get("01642-470613");
if (!nayimExists) {
  db.prepare(`
    INSERT INTO donors (name, blood_group, phone, district, upazila, address, available, note)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    "MD. Nayim Hossain",
    "B+",
    "01642-470613",
    "Dhaka",
    "Vatara",
    "Jagonnathpur, Kuwait Mosque Road, Vatara, Dhaka-1229",
    1,
    "প্রতিষ্ঠাতা / রক্তদাতা — জরুরি প্রয়োজনে কল করুন।"
  );
}

export default db;
