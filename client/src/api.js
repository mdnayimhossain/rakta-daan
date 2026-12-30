const DONORS_KEY = "raktadaan_donors_store";
const REQUESTS_KEY = "raktadaan_requests_store";
const USERS_KEY = "raktadaan_users_store";
const TOKEN_KEY = "raktadaan_auth_token";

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
  try {
    const r = await tryFetchJson("/api/donors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (r.ok) return { ok: true, data: r.data };
    return { ok: false, error: r.data?.error || "সংরক্ষণ করা যায়নি।" };
  } catch {
    const list = readStore(DONORS_KEY, []);
    const created = {
      ...payload,
      id: Date.now(),
      age: payload.age ? Number(payload.age) : null,
      weight: payload.weight ? Number(payload.weight) : null,
      available: Boolean(payload.available),
    };
    const next = [created, ...list];
    writeStore(DONORS_KEY, next);
    return { ok: true, data: created };
  }
}

export async function apiToggleDonor(id) {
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

export async function apiGetRequests() {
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
  try {
    const r = await tryFetchJson("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (r.ok) return { ok: true, data: r.data };
    return { ok: false, error: r.data?.error || "অনুরোধ পোস্ট করা যায়নি।" };
  } catch {
    const list = readStore(REQUESTS_KEY, []);
    const created = {
      ...payload,
      id: Date.now(),
      bags: Number(payload.bags) || 1,
    };
    const next = [created, ...list];
    writeStore(REQUESTS_KEY, next);
    return { ok: true, data: created };
  }
}

export async function apiDeleteRequest(id) {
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
    const token = `local_${newUser.id}`;
    const publicUser = {
      id: newUser.id,
      name: newUser.name,
      phone: newUser.phone,
      blood_group: newUser.blood_group,
      district: newUser.district,
    };
    return { ok: true, data: { token, user: publicUser } };
  }
}

export async function apiAuthLogin(payload) {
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
    const token = `local_${found.id}`;
    const publicUser = {
      id: found.id,
      name: found.name,
      phone: found.phone,
      blood_group: found.blood_group,
      district: found.district,
    };
    return { ok: true, data: { token, user: publicUser } };
  }
}

export async function apiAuthMe(token) {
  if (!token) return null;
  if (token.startsWith("local_")) {
    const id = Number(token.replace("local_", ""));
    const users = readStore(USERS_KEY, []);
    const found = users.find((u) => u.id === id);
    if (!found) return null;
    return {
      id: found.id,
      name: found.name,
      phone: found.phone,
      blood_group: found.blood_group,
      district: found.district,
    };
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
  if (token && !token.startsWith("local_")) {
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});
  }
  localStorage.removeItem(TOKEN_KEY);
}
