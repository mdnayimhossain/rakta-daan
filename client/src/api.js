const DONORS_KEY = "raktadaan_donors_store";
const REQUESTS_KEY = "raktadaan_requests_store";
const USERS_KEY = "raktadaan_users_store";
const TOKEN_KEY = "raktadaan_auth_token";

const SUPABASE_URL = (
  import.meta.env.VITE_SUPABASE_URL || "https://ubddlymvauhahzwzabff.supabase.co"
).replace(/\/+$/, "");
const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViZGRseW12YXVoYWh6d3phYmZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2MzAzMzIsImV4cCI6MjExNDIwNjMzMn0.ymUy75KRe8kTLUh1poj40VcSwycfk76O1l5mEDvWejU";
const HAS_SUPABASE = Boolean(SUPABASE_URL && SUPABASE_KEY);

function sbHeaders(extra = {}) {
  return {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    "Content-Type": "application/json",
    ...extra,
  };
}

async function sbFetch(path, options = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: sbHeaders(options.headers),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    throw new Error(data?.message || data?.error || "Supabase error");
  }
  return data;
}

function readStore(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

async function tryFetchJson(url, options = {}) {
  const res = await fetch(url, options);
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error("NO_API");
  }
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

export async function apiGetDonors() {
  if (HAS_SUPABASE) {
    try {
      return await sbFetch("donors?select=*&order=id.desc");
    } catch {
      return [];
    }
  }
  try {
    const r = await tryFetchJson("/api/donors");
    if (r.ok && Array.isArray(r.data)) {
      writeStore(DONORS_KEY, r.data);
      return r.data;
    }
  } catch {
    // Fallback to local storage when deployed without a backend
  }
  return readStore(DONORS_KEY, []);
}

export async function apiCreateDonor(payload) {
  const cleanPayload = {
    name: String(payload.name || "").trim(),
    blood_group: payload.blood_group,
    phone: String(payload.phone || "").trim(),
    alt_phone: String(payload.alt_phone || "").trim(),
    district: String(payload.district || "").trim(),
    upazila: String(payload.upazila || "").trim(),
    address: String(payload.address || "").trim(),
    age: payload.age ? Number(payload.age) : null,
    weight: payload.weight ? Number(payload.weight) : null,
    last_date: payload.last_date || "",
    available: Boolean(payload.available),
    note: String(payload.note || "").trim(),
  };

  if (HAS_SUPABASE) {
    try {
      const rows = await sbFetch("donors", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(cleanPayload),
      });
      return { ok: true, data: Array.isArray(rows) ? rows[0] : rows };
    } catch (err) {
      return { ok: false, error: err.message || "সংরক্ষণ করা যায়নি।" };
    }
  }

  try {
    const r = await tryFetchJson("/api/donors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cleanPayload),
    });
    if (r.ok) return { ok: true, data: r.data };
    return { ok: false, error: r.data?.error || "সংরক্ষণ করা যায়নি।" };
  } catch {
    const list = readStore(DONORS_KEY, []);
    const created = { ...cleanPayload, id: Date.now() };
    writeStore(DONORS_KEY, [created, ...list]);
    return { ok: true, data: created };
  }
}

export async function apiToggleDonor(id) {
  if (HAS_SUPABASE) {
    try {
      const existingRows = await sbFetch(`donors?id=eq.${encodeURIComponent(id)}&select=*`);
      const existing = existingRows?.[0];
      if (!existing) return { ok: false, data: null };
      const rows = await sbFetch(`donors?id=eq.${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({ available: !existing.available }),
      });
      return { ok: true, data: Array.isArray(rows) ? rows[0] : rows };
    } catch {
      return { ok: false, data: null };
    }
  }

  try {
    const r = await tryFetchJson(`/api/donors/${id}/toggle`, { method: "PATCH" });
    if (r.ok) return { ok: true, data: r.data };
  } catch {
    // fallback
  }
  const list = readStore(DONORS_KEY, []);
  let updated = null;
  const next = list.map((d) => {
    if (d.id === id) {
      updated = { ...d, available: !d.available };
      return updated;
    }
    return d;
  });
  writeStore(DONORS_KEY, next);
  return { ok: Boolean(updated), data: updated };
}

export async function apiDeleteDonor(id) {
  if (HAS_SUPABASE) {
    try {
      await sbFetch(`donors?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
      return { ok: true };
    } catch {
      return { ok: false };
    }
  }

  try {
    const r = await tryFetchJson(`/api/donors/${id}`, { method: "DELETE" });
    if (r.ok) return { ok: true };
  } catch {
    // fallback
  }
  const list = readStore(DONORS_KEY, []);
  writeStore(DONORS_KEY, list.filter((d) => d.id !== id));
  return { ok: true };
}

export async function apiUpdateDonor(id, payload) {
  const cleanPayload = {
    name: String(payload.name || "").trim(),
    blood_group: payload.blood_group,
    phone: String(payload.phone || "").trim(),
    alt_phone: String(payload.alt_phone || "").trim(),
    district: String(payload.district || "").trim(),
    upazila: String(payload.upazila || "").trim(),
    address: String(payload.address || "").trim(),
    age: payload.age ? Number(payload.age) : null,
    weight: payload.weight ? Number(payload.weight) : null,
    last_date: payload.last_date || "",
    available: Boolean(payload.available),
    note: String(payload.note || "").trim(),
  };

  if (HAS_SUPABASE) {
    try {
      const rows = await sbFetch(`donors?id=eq.${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(cleanPayload),
      });
      return { ok: true, data: Array.isArray(rows) ? rows[0] : rows };
    } catch (err) {
      return { ok: false, error: err.message || "আপডেট করা যায়নি।" };
    }
  }

  try {
    const r = await tryFetchJson(`/api/donors/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cleanPayload),
    });
    if (r.ok) return { ok: true, data: r.data };
  } catch {
    // fallback
  }
  const list = readStore(DONORS_KEY, []);
  let updated = null;
  const next = list.map((d) => {
    if (d.id === id) {
      updated = { ...d, ...cleanPayload };
      return updated;
    }
    return d;
  });
  writeStore(DONORS_KEY, next);
  return { ok: Boolean(updated), data: updated };
}

export async function apiGetRequests() {
  if (HAS_SUPABASE) {
    try {
      return await sbFetch("requests?select=*&order=id.desc");
    } catch {
      return [];
    }
  }
  try {
    const r = await tryFetchJson("/api/requests");
    if (r.ok && Array.isArray(r.data)) {
      writeStore(REQUESTS_KEY, r.data);
      return r.data;
    }
  } catch {
    // fallback
  }
  return readStore(REQUESTS_KEY, []);
}

export async function apiCreateRequest(payload) {
  const cleanPayload = {
    patient: String(payload.patient || "").trim(),
    blood_group: payload.blood_group,
    bags: Number(payload.bags) || 1,
    needed_date: payload.needed_date,
    hospital: String(payload.hospital || "").trim(),
    district: String(payload.district || "").trim(),
    phone: String(payload.phone || "").trim(),
    note: String(payload.note || "").trim(),
  };

  if (HAS_SUPABASE) {
    try {
      const rows = await sbFetch("requests", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(cleanPayload),
      });
      return { ok: true, data: Array.isArray(rows) ? rows[0] : rows };
    } catch (err) {
      return { ok: false, error: err.message || "অনুরোধ পোস্ট করা যায়নি।" };
    }
  }

  try {
    const r = await tryFetchJson("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cleanPayload),
    });
    if (r.ok) return { ok: true, data: r.data };
    return { ok: false, error: r.data?.error || "অনুরোধ পোস্ট করা যায়নি।" };
  } catch {
    const list = readStore(REQUESTS_KEY, []);
    const created = { ...cleanPayload, id: Date.now() };
    writeStore(REQUESTS_KEY, [created, ...list]);
    return { ok: true, data: created };
  }
}

export async function apiDeleteRequest(id) {
  if (HAS_SUPABASE) {
    try {
      await sbFetch(`requests?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
      return { ok: true };
    } catch {
      return { ok: false };
    }
  }
  try {
    const r = await tryFetchJson(`/api/requests/${id}`, { method: "DELETE" });
    if (r.ok) return { ok: true };
  } catch {
    // fallback
  }
  const list = readStore(REQUESTS_KEY, []);
  writeStore(REQUESTS_KEY, list.filter((x) => x.id !== id));
  return { ok: true };
}

export async function apiAuthSignup(payload) {
  if (HAS_SUPABASE) {
    try {
      const phone = String(payload.phone || "").trim();
      const existing = await sbFetch(`users?phone=eq.${encodeURIComponent(phone)}&select=id`);
      if (existing && existing.length > 0) {
        return { ok: false, error: "এই ফোন নম্বর দিয়ে আগেই অ্যাকাউন্ট খোলা আছে।" };
      }
      const rows = await sbFetch("users", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          name: String(payload.name || "").trim(),
          phone,
          blood_group: payload.blood_group,
          district: String(payload.district || "").trim(),
          password: String(payload.password || ""),
        }),
      });
      const u = Array.isArray(rows) ? rows[0] : rows;
      return {
        ok: true,
        data: {
          token: `sb_${u.id}`,
          user: { id: u.id, name: u.name, phone: u.phone, blood_group: u.blood_group, district: u.district },
        },
      };
    } catch (err) {
      return { ok: false, error: err.message || "সমস্যা হয়েছে, আবার চেষ্টা করুন।" };
    }
  }

  try {
    const r = await tryFetchJson("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (r.ok) return { ok: true, data: r.data };
    return { ok: false, error: r.data?.error || "সমস্যা হয়েছে, আবার চেষ্টা করুন।" };
  } catch {
    const users = readStore(USERS_KEY, []);
    const phone = String(payload.phone || "").trim();
    if (users.some((u) => u.phone === phone)) {
      return { ok: false, error: "এই ফোন নম্বর দিয়ে আগেই অ্যাকাউন্ট খোলা আছে।" };
    }
    const newUser = {
      id: Date.now(),
      name: String(payload.name || "").trim(),
      phone,
      blood_group: payload.blood_group,
      district: String(payload.district || "").trim(),
      password: String(payload.password || ""),
    };
    writeStore(USERS_KEY, [newUser, ...users]);
    return {
      ok: true,
      data: {
        token: `local_${newUser.id}`,
        user: { id: newUser.id, name: newUser.name, phone: newUser.phone, blood_group: newUser.blood_group, district: newUser.district },
      },
    };
  }
}

const ADMIN_EMAIL = "candy@gmail.com";
const ADMIN_PASS = "@candy";
const ADMIN_USER = {
  id: 0,
  name: "Admin",
  phone: ADMIN_EMAIL,
  blood_group: "ADMIN",
  district: "All",
  isAdmin: true,
};

export async function apiAuthLogin(payload) {
  const loginId = String(payload.phone || "").trim().toLowerCase();
  const password = String(payload.password || "");
  if (loginId === ADMIN_EMAIL && password === ADMIN_PASS) {
    return { ok: true, data: { token: "admin_session", user: ADMIN_USER } };
  }

  if (HAS_SUPABASE) {
    try {
      const phone = String(payload.phone || "").trim();
      const rows = await sbFetch(
        `users?phone=eq.${encodeURIComponent(phone)}&password=eq.${encodeURIComponent(password)}&select=id,name,phone,blood_group,district`
      );
      const u = rows?.[0];
      if (!u) return { ok: false, error: "ফোন নম্বর অথবা পাসওয়ার্ড সঠিক নয়।" };
      return { ok: true, data: { token: `sb_${u.id}`, user: u } };
    } catch (err) {
      return { ok: false, error: err.message || "ফোন নম্বর অথবা পাসওয়ার্ড সঠিক নয়।" };
    }
  }

  try {
    const r = await tryFetchJson("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (r.ok) return { ok: true, data: r.data };
    return { ok: false, error: r.data?.error || "ফোন নম্বর অথবা পাসওয়ার্ড সঠিক নয়।" };
  } catch {
    const users = readStore(USERS_KEY, []);
    const phone = String(payload.phone || "").trim();
    const password = String(payload.password || "");
    const found = users.find((u) => u.phone === phone && u.password === password);
    if (!found) {
      return { ok: false, error: "ফোন নম্বর অথবা পাসওয়ার্ড সঠিক নয়।" };
    }
    return {
      ok: true,
      data: {
        token: `local_${found.id}`,
        user: { id: found.id, name: found.name, phone: found.phone, blood_group: found.blood_group, district: found.district },
      },
    };
  }
}

export async function apiAuthMe(token) {
  if (!token) return null;
  if (token === "admin_session") return ADMIN_USER;
  if (HAS_SUPABASE && token.startsWith("sb_")) {
    try {
      const id = token.replace("sb_", "");
      const rows = await sbFetch(`users?id=eq.${encodeURIComponent(id)}&select=id,name,phone,blood_group,district`);
      return rows?.[0] || null;
    } catch {
      return null;
    }
  }
  if (token.startsWith("local_")) {
    const id = Number(token.replace("local_", ""));
    const users = readStore(USERS_KEY, []);
    const found = users.find((u) => u.id === id);
    if (!found) return null;
    return { id: found.id, name: found.name, phone: found.phone, blood_group: found.blood_group, district: found.district };
  }
  try {
    const r = await tryFetchJson("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (r.ok) return r.data.user;
  } catch {
    // ignore
  }
  return null;
}

export async function apiAuthLogout(token) {
  if (token && !token.startsWith("local_") && !token.startsWith("sb_") && token !== "admin_session") {
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});
  }
  localStorage.removeItem(TOKEN_KEY);
}

export async function apiGetUsers() {
  if (HAS_SUPABASE) {
    try {
      return await sbFetch("users?select=id,name,phone,blood_group,district,created_at&order=id.asc");
    } catch {
      return [];
    }
  }
  return readStore(USERS_KEY, [])
    .map(({ id, name, phone, blood_group, district, created_at }) => ({
      id,
      name,
      phone,
      blood_group,
      district,
      created_at: created_at || "",
    }))
    .sort((a, b) => a.id - b.id);
}
