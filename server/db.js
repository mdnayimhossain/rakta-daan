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

const donorCount = db.prepare("SELECT COUNT(*) AS count FROM donors").get().count;
if (donorCount === 0) {
  const insertDonor = db.prepare(`
    INSERT INTO donors (name, blood_group, phone, district, address, last_date, available, note)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertDonor.run("রাফিউজ্জামান রাব্বি", "O+", "01711000111", "ঢাকা", "ধানমন্ডি ২৭, ঢাকা ১২০৯", "2026-08-10", 1, "ঢাকা মেডিকেল ও আশেপাশের এলাকায় যেতে পারব।");
  insertDonor.run("নুসরাত জাহান", "A+", "01811000222", "চট্টগ্রাম", "জিইসি মোড়, নাসিরাবাদ, চট্টগ্রাম", "2026-07-15", 1, "কল করার আগে এসএমএস দিলে ভালো হয়।");
  insertDonor.run("মাহমুদুল হাসান", "B+", "01911000333", "রাজশাহী", "সাহেব বাজার, বোয়ালিয়া, রাজশাহী", "2026-11-25", 0, "সম্প্রতি রক্ত দিয়েছি, ৩ মাস পর আবার প্রস্তুত থাকব।");
  insertDonor.run("সাদিয়া ইসলাম", "AB-", "01611000444", "সিলেট", "জিন্দাবাজার, সিলেট ৩১০০", "", 1, "জরুরি প্রয়োজনে যেকোনো সময় যোগাযোগ করুন।");
  insertDonor.run("তানভীর আহমেদ", "O-", "01722000555", "ঢাকা", "মিরপুর ১০, ঢাকা ১২১৬", "2026-06-01", 1, "ইউনিভার্সাল ডোনার (O-) — যেকোনো জরুরি প্রয়োজনে কল করুন।");
}

const requestCount = db.prepare("SELECT COUNT(*) AS count FROM requests").get().count;
if (requestCount === 0) {
  db.prepare(`
    INSERT INTO requests (patient, blood_group, bags, needed_date, hospital, district, phone, note)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    "করিম উদ্দিন (নমুনা)",
    "O+",
    2,
    "2026-12-27",
    "ঢাকা মেডিকেল কলেজ হাসপাতাল, ওয়ার্ড ২০৪",
    "ঢাকা",
    "01700000999",
    "অপারেশনের জন্য জরুরি ভিত্তিতে রক্ত প্রয়োজন।"
  );
}

export default db;
