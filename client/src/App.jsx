import { useEffect, useMemo, useState } from "react";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const COMPATIBILITY = [
  ["A+", "A+, AB+", "A+, A-, O+, O-"],
  ["A-", "A+, A-, AB+, AB-", "A-, O-"],
  ["B+", "B+, AB+", "B+, B-, O+, O-"],
  ["B-", "B+, B-, AB+, AB-", "B-, O-"],
  ["AB+", "AB+ (শুধু)", "সকল গ্রুপ (Universal Receiver)"],
  ["AB-", "AB+, AB-", "AB-, A-, B-, O-"],
  ["O+", "O+, A+, B+, AB+", "O+, O-"],
  ["O-", "সকল গ্রুপ (Universal Donor)", "O- (শুধু)"],
];

const EMPTY_DONOR = {
  name: "",
  blood_group: "",
  phone: "",
  district: "",
  address: "",
  last_date: "",
  available: true,
  note: "",
};

const EMPTY_REQUEST = {
  patient: "",
  blood_group: "",
  bags: 1,
  needed_date: "",
  hospital: "",
  district: "",
  phone: "",
  note: "",
};

export default function App() {
  const [donors, setDonors] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("ALL");
  const [district, setDistrict] = useState("ALL");
  const [availableOnly, setAvailableOnly] = useState(false);

  const [showDonorModal, setShowDonorModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [donorForm, setDonorForm] = useState(EMPTY_DONOR);
  const [requestForm, setRequestForm] = useState(EMPTY_REQUEST);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  async function loadAll() {
    try {
      const [dRes, rRes] = await Promise.all([fetch("/api/donors"), fetch("/api/requests")]);
      setDonors(await dRes.json());
      setRequests(await rRes.json());
    } catch {
      notify("সার্ভারের সাথে সংযোগ করা যাচ্ছে না।");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const districts = useMemo(
    () => [...new Set(donors.map((d) => d.district).filter(Boolean))].sort(),
    [donors]
  );

  const filteredDonors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return donors.filter((d) => {
      if (group !== "ALL" && d.blood_group !== group) return false;
      if (district !== "ALL" && d.district !== district) return false;
      if (availableOnly && !d.available) return false;
      if (q) {
        const hay = `${d.name} ${d.phone} ${d.district} ${d.address} ${d.blood_group}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [donors, query, group, district, availableOnly]);

  async function submitDonor(e) {
    e.preventDefault();
    const res = await fetch("/api/donors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(donorForm),
    });
    if (!res.ok) {
      const err = await res.json();
      notify(err.error || "সংরক্ষণ করা যায়নি।");
      return;
    }
    const created = await res.json();
    setDonors((prev) => [created, ...prev]);
    setDonorForm(EMPTY_DONOR);
    setShowDonorModal(false);
    notify("রক্তদাতার তথ্য ডাটাবেসে সংরক্ষিত হয়েছে!");
  }

  async function toggleDonor(id) {
    const res = await fetch(`/api/donors/${id}/toggle`, { method: "PATCH" });
    if (!res.ok) return;
    const updated = await res.json();
    setDonors((prev) => prev.map((d) => (d.id === id ? updated : d)));
    notify("অবস্থা আপডেট হয়েছে।");
  }

  async function deleteDonor(id) {
    const res = await fetch(`/api/donors/${id}`, { method: "DELETE" });
    if (!res.ok) return;
    setDonors((prev) => prev.filter((d) => d.id !== id));
    notify("রক্তদাতার তথ্য মুছে ফেলা হয়েছে।");
  }

  async function submitRequest(e) {
    e.preventDefault();
    const res = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestForm),
    });
    if (!res.ok) {
      const err = await res.json();
      notify(err.error || "অনুরোধ পোস্ট করা যায়নি।");
      return;
    }
    const created = await res.json();
    setRequests((prev) => [created, ...prev]);
    setRequestForm(EMPTY_REQUEST);
    setShowRequestModal(false);
    notify("জরুরি রক্তের অনুরোধ ডাটাবেসে যুক্ত হয়েছে!");
    document.getElementById("requests")?.scrollIntoView({ behavior: "smooth" });
  }

  async function deleteRequest(id) {
    const res = await fetch(`/api/requests/${id}`, { method: "DELETE" });
    if (!res.ok) return;
    setRequests((prev) => prev.filter((r) => r.id !== id));
    notify("অনুরোধটি সম্পন্ন হিসেবে মুছে ফেলা হয়েছে।");
  }

  function copyPhone(phone) {
    navigator.clipboard?.writeText(phone);
    notify(`নম্বর কপি হয়েছে: ${phone}`);
  }

  return (
    <>
      <header className="navbar">
        <div className="container nav-inner">
          <a href="#" className="brand">
            <span className="brand-drop">🩸</span>
            <div>
              <span className="brand-name">রক্তদান</span>
              <span className="brand-tagline">React + Express + SQLite</span>
            </div>
          </a>
          <nav className="nav-links">
            <a href="#donors">রক্তদাতা খুঁজুন</a>
            <a href="#requests">জরুরি অনুরোধ</a>
            <a href="#compatibility">সামঞ্জস্য তালিকা</a>
            <button className="btn btn-primary" onClick={() => setShowDonorModal(true)}>
              + দাতা হন
            </button>
          </nav>
        </div>
      </header>

      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="pill">ফুল-স্ট্যাক জীবন বাঁচানোর প্ল্যাটফর্ম</span>
            <h1>
              জরুরি মুহূর্তে <span className="highlight">রক্তদাতা খুঁজুন</span> কয়েক সেকেন্ডে
            </h1>
            <p className="hero-sub">
              নাম, রক্তের গ্রুপ, ঠিকানা এবং ফোন নম্বরসহ সকল তথ্য এখন সরাসরি Express API ও SQLite ডাটাবেসে সংরক্ষিত হয়।
            </p>
            <div className="hero-actions">
              <a href="#donors" className="btn btn-primary btn-lg">রক্তদাতা খুঁজুন</a>
              <button className="btn btn-outline btn-lg" onClick={() => setShowRequestModal(true)}>
                জরুরি রক্তের অনুরোধ
              </button>
            </div>
            <div className="stats-row">
              <div className="stat-card">
                <strong>{donors.length}</strong>
                <span>মোট রক্তদাতা</span>
              </div>
              <div className="stat-card">
                <strong>{donors.filter((d) => d.available).length}</strong>
                <span>এখন প্রস্তুত</span>
              </div>
              <div className="stat-card">
                <strong>{requests.length}</strong>
                <span>জরুরি অনুরোধ</span>
              </div>
            </div>
          </div>

          <div className="hero-card">
            <h3>দ্রুত রক্ত খুঁজুন</h3>
            <div className="blood-grid">
              {BLOOD_GROUPS.map((bg) => (
                <button
                  key={bg}
                  className="blood-chip"
                  onClick={() => {
                    setGroup(bg);
                    document.getElementById("donors")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  {bg}
                </button>
              ))}
            </div>
            <p className="helper-text">যেকোনো রক্তের গ্রুপে ক্লিক করলে নিচে সেই গ্রুপের রক্তদাতাদের তালিকা দেখাবে।</p>
          </div>
        </div>
      </section>

      <section id="donors" className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>রক্তদাতাদের তালিকা</h2>
              <p>রক্তের গ্রুপ, জেলা/এলাকা, নাম বা ফোন নম্বর দিয়ে খুঁজুন</p>
            </div>
            <button className="btn btn-primary" onClick={() => setShowDonorModal(true)}>
              + নতুন রক্তদাতা যোগ করুন
            </button>
          </div>

          <div className="filter-bar">
            <input
              type="text"
              className="input"
              placeholder="নাম, ঠিকানা বা ফোন নম্বর লিখুন..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select className="select" value={group} onChange={(e) => setGroup(e.target.value)}>
              <option value="ALL">সব রক্তের গ্রুপ</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
            <select className="select" value={district} onChange={(e) => setDistrict(e.target.value)}>
              <option value="ALL">সব জেলা / এলাকা</option>
              {districts.map((dist) => (
                <option key={dist} value={dist}>{dist}</option>
              ))}
            </select>
            <label className="checkbox-wrap">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
              />
              <span>শুধু এখন প্রস্তুত</span>
            </label>
            <button
              className="btn btn-ghost"
              onClick={() => {
                setQuery("");
                setGroup("ALL");
                setDistrict("ALL");
                setAvailableOnly(false);
              }}
            >
              রিসেট
            </button>
          </div>

          {loading ? (
            <div className="empty-state">লোড হচ্ছে...</div>
          ) : filteredDonors.length === 0 ? (
            <div className="empty-state">কোনো রক্তদাতা পাওয়া যায়নি।</div>
          ) : (
            <div className="card-grid">
              {filteredDonors.map((d) => (
                <article key={d.id} className="donor-card">
                  <div className="card-top">
                    <div>
                      <h3 className="card-title">{d.name}</h3>
                      <span className={`status-pill ${d.available ? "status-available" : "status-unavailable"}`}>
                        {d.available ? "● এখন প্রস্তুত" : "● আপাতত অনুপলব্ধ"}
                      </span>
                    </div>
                    <span className="group-badge">{d.blood_group}</span>
                  </div>
                  <ul className="info-list">
                    <li><strong>📞 ফোন:</strong> {d.phone}</li>
                    <li><strong>📍 জেলা:</strong> {d.district}</li>
                    <li><strong>🏠 ঠিকানা:</strong> {d.address}</li>
                    <li><strong>📅 সর্বশেষ রক্তদান:</strong> {d.last_date || "উল্লেখ নেই"}</li>
                    {d.note && <li><strong>📝 নোট:</strong> {d.note}</li>}
                  </ul>
                  <div className="card-actions">
                    <a href={`tel:${d.phone}`} className="btn btn-primary btn-sm">কল করুন</a>
                    <button className="btn btn-outline btn-sm" onClick={() => copyPhone(d.phone)}>নম্বর কপি</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => toggleDonor(d.id)}>
                      {d.available ? "অনুপলব্ধ করুন" : "প্রস্তুত করুন"}
                    </button>
                    <button className="btn btn-ghost btn-sm" onClick={() => deleteDonor(d.id)}>মুছুন</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="requests" className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>জরুরি রক্তের অনুরোধ</h2>
              <p>যাদের এখনই রক্ত প্রয়োজন, সরাসরি ফোন করে সাহায্য করুন</p>
            </div>
            <button className="btn btn-danger" onClick={() => setShowRequestModal(true)}>
              + জরুরি অনুরোধ পোস্ট করুন
            </button>
          </div>
          {requests.length === 0 ? (
            <div className="empty-state">বর্তমানে কোনো জরুরি রক্তের অনুরোধ নেই।</div>
          ) : (
            <div className="card-grid">
              {requests.map((r) => (
                <article key={r.id} className="request-card">
                  <div className="card-top">
                    <div>
                      <h3 className="card-title">{r.patient}</h3>
                      <span className="status-pill status-unavailable">জরুরি • {r.bags} ব্যাগ প্রয়োজন</span>
                    </div>
                    <span className="group-badge">{r.blood_group}</span>
                  </div>
                  <ul className="info-list">
                    <li><strong>🏥 হাসপাতাল:</strong> {r.hospital}</li>
                    <li><strong>📍 জেলা:</strong> {r.district}</li>
                    <li><strong>📅 তারিখ:</strong> {r.needed_date}</li>
                    <li><strong>📞 যোগাযোগ:</strong> {r.phone}</li>
                    {r.note && <li><strong>📝 বিস্তারিত:</strong> {r.note}</li>}
                  </ul>
                  <div className="card-actions">
                    <a href={`tel:${r.phone}`} className="btn btn-danger btn-sm">কল করুন</a>
                    <button className="btn btn-outline btn-sm" onClick={() => copyPhone(r.phone)}>নম্বর কপি</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => deleteRequest(r.id)}>সম্পন্ন / মুছুন</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="compatibility" className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>রক্তের গ্রুপ সামঞ্জস্য তালিকা</h2>
              <p>কোন রক্তের গ্রুপ কাকে দিতে পারবে এবং কার কাছ থেকে নিতে পারবে</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="compat-table">
              <thead>
                <tr>
                  <th>রক্তের গ্রুপ</th>
                  <th>কাকে দিতে পারবেন (Donate To)</th>
                  <th>কার কাছ থেকে নিতে পারবেন (Receive From)</th>
                </tr>
              </thead>
              <tbody>
                {COMPATIBILITY.map(([bg, donateTo, receiveFrom]) => (
                  <tr key={bg}>
                    <td><span className="group-badge">{bg}</span></td>
                    <td>{donateTo}</td>
                    <td>{receiveFrom}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container">
          <p>🩸 <strong>রক্তদান</strong> — React (Vite) + Express + SQLite ফুল-স্ট্যাক সংস্করণ</p>
        </div>
      </footer>

      {showDonorModal && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setShowDonorModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3>রক্তদাতা হিসেবে নিবন্ধন করুন</h3>
              <button className="close-btn" onClick={() => setShowDonorModal(false)}>&times;</button>
            </div>
            <form className="form-grid" onSubmit={submitDonor}>
              <div className="field">
                <label>পূর্ণ নাম *</label>
                <input className="input" required value={donorForm.name} onChange={(e) => setDonorForm({ ...donorForm, name: e.target.value })} />
              </div>
              <div className="field">
                <label>রক্তের গ্রুপ *</label>
                <select className="select" required value={donorForm.blood_group} onChange={(e) => setDonorForm({ ...donorForm, blood_group: e.target.value })}>
                  <option value="">নির্বাচন করুন</option>
                  {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              <div className="field">
                <label>ফোন নম্বর *</label>
                <input className="input" required value={donorForm.phone} onChange={(e) => setDonorForm({ ...donorForm, phone: e.target.value })} />
              </div>
              <div className="field">
                <label>জেলা *</label>
                <input className="input" required value={donorForm.district} onChange={(e) => setDonorForm({ ...donorForm, district: e.target.value })} />
              </div>
              <div className="field full">
                <label>পূর্ণ ঠিকানা / এলাকা *</label>
                <input className="input" required value={donorForm.address} onChange={(e) => setDonorForm({ ...donorForm, address: e.target.value })} />
              </div>
              <div className="field">
                <label>সর্বশেষ রক্তদানের তারিখ</label>
                <input type="date" className="input" value={donorForm.last_date} onChange={(e) => setDonorForm({ ...donorForm, last_date: e.target.value })} />
              </div>
              <div className="field checkbox-field">
                <label className="checkbox-wrap">
                  <input type="checkbox" checked={donorForm.available} onChange={(e) => setDonorForm({ ...donorForm, available: e.target.checked })} />
                  <span>আমি এখন রক্ত দিতে প্রস্তুত</span>
                </label>
              </div>
              <div className="field full">
                <label>অতিরিক্ত তথ্য (ঐচ্ছিক)</label>
                <textarea className="input" rows="2" value={donorForm.note} onChange={(e) => setDonorForm({ ...donorForm, note: e.target.value })} />
              </div>
              <div className="modal-actions full">
                <button type="button" className="btn btn-ghost" onClick={() => setShowDonorModal(false)}>বাতিল</button>
                <button type="submit" className="btn btn-primary">তথ্য সংরক্ষণ করুন</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showRequestModal && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setShowRequestModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3>জরুরি রক্তের অনুরোধ পোস্ট করুন</h3>
              <button className="close-btn" onClick={() => setShowRequestModal(false)}>&times;</button>
            </div>
            <form className="form-grid" onSubmit={submitRequest}>
              <div className="field">
                <label>রোগীর নাম *</label>
                <input className="input" required value={requestForm.patient} onChange={(e) => setRequestForm({ ...requestForm, patient: e.target.value })} />
              </div>
              <div className="field">
                <label>প্রয়োজনীয় রক্তের গ্রুপ *</label>
                <select className="select" required value={requestForm.blood_group} onChange={(e) => setRequestForm({ ...requestForm, blood_group: e.target.value })}>
                  <option value="">নির্বাচন করুন</option>
                  {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              <div className="field">
                <label>কত ব্যাগ প্রয়োজন *</label>
                <input type="number" min="1" max="20" className="input" required value={requestForm.bags} onChange={(e) => setRequestForm({ ...requestForm, bags: Number(e.target.value) })} />
              </div>
              <div className="field">
                <label>কবে প্রয়োজন *</label>
                <input type="date" className="input" required value={requestForm.needed_date} onChange={(e) => setRequestForm({ ...requestForm, needed_date: e.target.value })} />
              </div>
              <div className="field full">
                <label>হাসপাতাল / ঠিকানা *</label>
                <input className="input" required value={requestForm.hospital} onChange={(e) => setRequestForm({ ...requestForm, hospital: e.target.value })} />
              </div>
              <div className="field">
                <label>যোগাযোগের ফোন নম্বর *</label>
                <input className="input" required value={requestForm.phone} onChange={(e) => setRequestForm({ ...requestForm, phone: e.target.value })} />
              </div>
              <div className="field">
                <label>জেলা *</label>
                <input className="input" required value={requestForm.district} onChange={(e) => setRequestForm({ ...requestForm, district: e.target.value })} />
              </div>
              <div className="field full">
                <label>বিস্তারিত তথ্য (ঐচ্ছিক)</label>
                <textarea className="input" rows="2" value={requestForm.note} onChange={(e) => setRequestForm({ ...requestForm, note: e.target.value })} />
              </div>
              <div className="modal-actions full">
                <button type="button" className="btn btn-ghost" onClick={() => setShowRequestModal(false)}>বাতিল</button>
                <button type="submit" className="btn btn-danger">অনুরোধ পোস্ট করুন</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
