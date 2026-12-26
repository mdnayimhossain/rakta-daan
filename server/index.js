import express from "express";
import cors from "cors";
import db from "./db.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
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
  const { name, blood_group, phone, district, address, last_date = "", available = true, note = "" } = req.body;
  if (!name || !blood_group || !phone || !district || !address) {
    return res.status(400).json({ error: "নাম, রক্তের গ্রুপ, ফোন, জেলা এবং ঠিকানা আবশ্যক।" });
  }
  const result = db
    .prepare(
      `INSERT INTO donors (name, blood_group, phone, district, address, last_date, available, note)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(name.trim(), blood_group, phone.trim(), district.trim(), address.trim(), last_date, available ? 1 : 0, note.trim());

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
