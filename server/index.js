import express from "express";
import cors from "cors";
import crypto from "node:crypto";
import db from "./db.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = stored.split(":");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(key, "hex"), Buffer.from(hash, "hex"));
}

function getUserFromRequest(req) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return null;
  const row = db
    .prepare(
      `SELECT u.id, u.name, u.phone, u.blood_group, u.district, s.token
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token);
  return row || null;
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Auth API
app.post("/api/auth/signup", (req, res) => {
  const { name, phone, blood_group, district, password } = req.body;
  if (!name || !phone || !blood_group || !district || !password) {
    return res.status(400).json({ error: "সকল তথ্য পূরণ করুন।" });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" });
  }
  const cleanPhone = String(phone).trim();
  const exists = db.prepare("SELECT id FROM users WHERE phone = ?").get(cleanPhone);
  if (exists) {
    return res.status(409).json({ error: "এই ফোন নম্বর দিয়ে আগেই অ্যাকাউন্ট খোলা আছে।" });
  }
  const password_hash = hashPassword(String(password));
  const result = db
    .prepare("INSERT INTO users (name, phone, blood_group, district, password_hash) VALUES (?, ?, ?, ?, ?)")
    .run(name.trim(), cleanPhone, blood_group, district.trim(), password_hash);

  const token = crypto.randomBytes(24).toString("hex");
  db.prepare("INSERT INTO sessions (token, user_id) VALUES (?, ?)").run(token, result.lastInsertRowid);

  res.status(201).json({
    token,
    user: { id: Number(result.lastInsertRowid), name: name.trim(), phone: cleanPhone, blood_group, district: district.trim() },
  });
});

app.post("/api/auth/login", (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password) {
    return res.status(400).json({ error: "ফোন নম্বর এবং পাসওয়ার্ড দিন।" });
  }
  const user = db.prepare("SELECT * FROM users WHERE phone = ?").get(String(phone).trim());
  if (!user || !verifyPassword(String(password), user.password_hash)) {
    return res.status(401).json({ error: "ফোন নম্বর অথবা পাসওয়ার্ড সঠিক নয়।" });
  }
  const token = crypto.randomBytes(24).toString("hex");
  db.prepare("INSERT INTO sessions (token, user_id) VALUES (?, ?)").run(token, user.id);

  res.json({
    token,
    user: { id: user.id, name: user.name, phone: user.phone, blood_group: user.blood_group, district: user.district },
  });
});

app.post("/api/auth/logout", (req, res) => {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (token) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
  }
  res.json({ ok: true });
});

app.get("/api/auth/me", (req, res) => {
  const user = getUserFromRequest(req);
  if (!user) return res.status(401).json({ error: "লগইন করা নেই।" });
  res.json({ user: { id: user.id, name: user.name, phone: user.phone, blood_group: user.blood_group, district: user.district } });
});

// Donors API
app.get("/api/donors", (req, res) => {
  const { q = "", group = "ALL", district = "ALL", availableOnly = "false" } = req.query;
  const conditions = [];
  const params = [];

  if (group !== "ALL") {
    conditions.push("blood_group = ?");
    params.push(group);
  }
  if (district !== "ALL") {
    conditions.push("district = ?");
    params.push(district);
  }
  if (availableOnly === "true") {
    conditions.push("available = 1");
  }
  if (q.trim()) {
    const like = `%${q.trim()}%`;
    conditions.push("(name LIKE ? OR phone LIKE ? OR district LIKE ? OR address LIKE ? OR blood_group LIKE ?)");
    params.push(like, like, like, like, like);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = db.prepare(`SELECT * FROM donors ${where} ORDER BY id DESC`).all(...params);
  res.json(rows.map((r) => ({ ...r, available: Boolean(r.available) })));
});

app.post("/api/donors", (req, res) => {
  const {
    name,
    blood_group,
    phone,
    alt_phone = "",
    district,
    upazila = "",
    address,
    age = null,
    weight = null,
    last_date = "",
    available = true,
    note = "",
  } = req.body;
  if (!name || !blood_group || !phone || !district || !address) {
    return res.status(400).json({ error: "নাম, রক্তের গ্রুপ, ফোন, জেলা এবং ঠিকানা আবশ্যক।" });
  }
  const result = db
    .prepare(
      `INSERT INTO donors (name, blood_group, phone, alt_phone, district, upazila, address, age, weight, last_date, available, note)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      name.trim(),
      blood_group,
      phone.trim(),
      String(alt_phone).trim(),
      district.trim(),
      String(upazila).trim(),
      address.trim(),
      age ? Number(age) : null,
      weight ? Number(weight) : null,
      last_date,
      available ? 1 : 0,
      note.trim()
    );

  const created = db.prepare("SELECT * FROM donors WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json({ ...created, available: Boolean(created.available) });
});

app.patch("/api/donors/:id/toggle", (req, res) => {
  const existing = db.prepare("SELECT * FROM donors WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "রক্তদাতা পাওয়া যায়নি।" });
  const next = existing.available ? 0 : 1;
  db.prepare("UPDATE donors SET available = ? WHERE id = ?").run(next, req.params.id);
  res.json({ ...existing, available: Boolean(next) });
});

app.delete("/api/donors/:id", (req, res) => {
  db.prepare("DELETE FROM donors WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

// Emergency Requests API
app.get("/api/requests", (_req, res) => {
  const rows = db.prepare("SELECT * FROM requests ORDER BY id DESC").all();
  res.json(rows);
});

app.post("/api/requests", (req, res) => {
  const { patient, blood_group, bags = 1, needed_date, hospital, district, phone, note = "" } = req.body;
  if (!patient || !blood_group || !needed_date || !hospital || !district || !phone) {
    return res.status(400).json({ error: "সকল আবশ্যক তথ্য পূরণ করুন।" });
  }
  const result = db
    .prepare(
      `INSERT INTO requests (patient, blood_group, bags, needed_date, hospital, district, phone, note)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(patient.trim(), blood_group, Number(bags) || 1, needed_date, hospital.trim(), district.trim(), phone.trim(), note.trim());

  const created = db.prepare("SELECT * FROM requests WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json(created);
});

app.delete("/api/requests/:id", (req, res) => {
  db.prepare("DELETE FROM requests WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`🩸 Raktadaan API running on http://localhost:${PORT}`);
});
