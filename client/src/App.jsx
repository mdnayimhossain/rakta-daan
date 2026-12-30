import { useEffect, useMemo, useState } from "react";
import {
  apiAuthLogin,
  apiAuthLogout,
  apiAuthMe,
  apiAuthSignup,
  apiCreateDonor,
  apiCreateRequest,
  apiDeleteDonor,
  apiDeleteRequest,
  apiGetDonors,
  apiGetRequests,
  apiGetUsers,
  apiToggleDonor,
  apiUpdateDonor,
} from "./api.js";
import { BD_DISTRICTS, isValidBdDistrict, isValidBdPhone, isValidRealName } from "./bdData.js";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const COMPATIBILITY_BY_LANG = {
  bn: [
    ["A+", "A+, AB+", "A+, A-, O+, O-"],
    ["A-", "A+, A-, AB+, AB-", "A-, O-"],
    ["B+", "B+, AB+", "B+, B-, O+, O-"],
    ["B-", "B+, B-, AB+, AB-", "B-, O-"],
    ["AB+", "AB+ (শুধু)", "সকল গ্রুপ (Universal Receiver)"],
    ["AB-", "AB+, AB-", "AB-, A-, B-, O-"],
    ["O+", "O+, A+, B+, AB+", "O+, O-"],
    ["O-", "সকল গ্রুপ (Universal Donor)", "O- (শুধু)"],
  ],
  en: [
    ["A+", "A+, AB+", "A+, A-, O+, O-"],
    ["A-", "A+, A-, AB+, AB-", "A-, O-"],
    ["B+", "B+, AB+", "B+, B-, O+, O-"],
    ["B-", "B+, B-, AB+, AB-", "B-, O-"],
    ["AB+", "AB+ only", "All groups (Universal Receiver)"],
    ["AB-", "AB+, AB-", "AB-, A-, B-, O-"],
    ["O+", "O+, A+, B+, AB+", "O+, O-"],
    ["O-", "All groups (Universal Donor)", "O- only"],
  ],
};

const EMPTY_DONOR = {
  name: "",
  blood_group: "",
  phone: "",
  alt_phone: "",
  district: "",
  upazila: "",
  address: "",
  age: "",
  weight: "",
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

const TOKEN_KEY = "raktadaan_auth_token";
const LANG_KEY = "raktadaan_lang";

const COPY = {
  bn: {
    brand: "রক্তদান",
    tagline: "এক ফোঁটা রক্ত, একটি জীবন",
    donorPanel: "ডোনার প্যানেল",
    userPanel: "ইউজার প্যানেল",
    requests: "জরুরি অনুরোধ",
    compatibility: "সামঞ্জস্য তালিকা",
    login: "লগইন",
    signup: "সাইন আপ",
    logout: "লগআউট",
    pill: "জীবন বাঁচানোর মানবিক প্ল্যাটফর্ম",
    heroTitle1: "জরুরি মুহূর্তে",
    heroHighlight: "রক্তদাতা খুঁজুন",
    heroTitle2: "কয়েক সেকেন্ডে",
    heroSub: "নাম, রক্তের গ্রুপ, ঠিকানা এবং ফোন নম্বরসহ রক্তদাতাদের সম্পূর্ণ তালিকা। নিজেও সাইন আপ করে রক্ত দিতে ও প্রয়োজনে রক্ত নিতে পারবেন।",
    becomeDonor: "+ রক্তদাতা হন",
    emergencyReq: "জরুরি রক্তের অনুরোধ",
    totalDonors: "মোট রক্তদাতা",
    availableNow: "এখন প্রস্তুত",
    activeReq: "জরুরি অনুরোধ",
    quickFind: "দ্রুত রক্ত খুঁজুন",
    quickHint: "যেকোনো রক্তের গ্রুপে ক্লিক করলে নিচে সেই গ্রুপের রক্তদাতাদের তালিকা দেখাবে।",
    donorsTitle: "রক্তদাতাদের তালিকা",
    donorsSub: "রক্তের গ্রুপ, জেলা/এলাকা, নাম বা ফোন নম্বর দিয়ে খুঁজুন",
    addDonor: "+ নতুন রক্তদাতা যোগ করুন",
    reqTitle: "জরুরি রক্তের অনুরোধ",
    reqSub: "যাদের এখনই রক্ত প্রয়োজন, সরাসরি ফোন করে সাহায্য করুন",
    postReq: "+ জরুরি অনুরোধ পোস্ট করুন",
    compatTitle: "রক্তের গ্রুপ সামঞ্জস্য তালিকা",
    compatSub: "কোন রক্তের গ্রুপ কাকে দিতে পারবে এবং কার কাছ থেকে নিতে পারবে",
    searchPlaceholder: "নাম, ঠিকানা বা ফোন নম্বর লিখুন...",
    allGroups: "সব রক্তের গ্রুপ",
    allDistricts: "সব জেলা / এলাকা",
    availableOnly: "শুধু এখন প্রস্তুত",
    reset: "রিসেট",
    noDonors: "কোনো রক্তদাতা পাওয়া যায়নি।",
    noRequests: "বর্তমানে কোনো জরুরি রক্তের অনুরোধ নেই।",
    loading: "লোড হচ্ছে...",
    call: "কল করুন",
    copyPhone: "নম্বর কপি",
    markUnavailable: "অনুপলব্ধ করুন",
    markAvailable: "প্রস্তুত করুন",
    del: "মুছুন",
    doneDel: "সম্পন্ন / মুছুন",
    phoneLabel: "ফোন:",
    altPhoneLabel: "বিকল্প / WhatsApp:",
    districtLabel: "জেলা:",
    addressLabel: "ঠিকানা:",
    infoLabel: "তথ্য:",
    lastDateLabel: "সর্বশেষ রক্তদান:",
    notMentioned: "উল্লেখ নেই",
    noteLabel: "নোট:",
    hospitalLabel: "হাসপাতাল:",
    dateLabel: "তারিখ:",
    contactLabel: "যোগাযোগ:",
    detailsLabel: "বিস্তারিত:",
    thGroup: "রক্তের গ্রুপ",
    thDonateTo: "কাকে দিতে পারবেন",
    thReceiveFrom: "কার কাছ থেকে নিতে পারবেন",
    adminTitle: "অ্যাডমিন প্যানেল — নিবন্ধিত ইউজার",
    adminSub: "সাইন আপের সিরিয়াল অনুযায়ী সকল ইউজারের সম্পূর্ণ তথ্য",
    refresh: "রিফ্রেশ",
    noUsers: "এখনো কোনো ইউজার সাইন আপ করেনি।",
    thSerial: "সিরিয়াল",
    thName: "নাম",
    thPhone: "ফোন নম্বর",
    thDistrict: "জেলা",
    thTime: "সাইন আপ সময়",
    statusAvailable: "● এখন প্রস্তুত",
    statusUnavailable: "● আপাতত অনুপলব্ধ",
  },
  en: {
    brand: "Rakta Daan",
    tagline: "One Drop of Blood, One Life",
    donorPanel: "Donor Panel",
    userPanel: "User Panel",
    requests: "Emergency Requests",
    compatibility: "Compatibility",
    login: "Log In",
    signup: "Sign Up",
    logout: "Log Out",
    pill: "Humanitarian Blood Donation Platform",
    heroTitle1: "Find a",
    heroHighlight: "Blood Donor",
    heroTitle2: "in Seconds",
    heroSub: "Verified directory of donors with name, blood group, district, address, and phone number. Sign up to donate or request blood anytime.",
    becomeDonor: "+ Become a Donor",
    emergencyReq: "Emergency Request",
    totalDonors: "Total Donors",
    availableNow: "Available Now",
    activeReq: "Active Requests",
    quickFind: "Quick Blood Search",
    quickHint: "Click any blood group below to filter matching donors instantly.",
    donorsTitle: "Blood Donors Directory",
    donorsSub: "Search by blood group, district, name, or phone number",
    addDonor: "+ Add New Donor",
    reqTitle: "Emergency Blood Requests",
    reqSub: "Reach out directly to help patients who urgently need blood",
    postReq: "+ Post Emergency Request",
    compatTitle: "Blood Group Compatibility Chart",
    compatSub: "See who can donate to and receive from each blood group",
    searchPlaceholder: "Search by name, address, or phone...",
    allGroups: "All Blood Groups",
    allDistricts: "All Districts",
    availableOnly: "Available only",
    reset: "Reset",
    noDonors: "No donors found.",
    noRequests: "No active emergency blood requests right now.",
    loading: "Loading...",
    call: "Call",
    copyPhone: "Copy",
    markUnavailable: "Set Unavailable",
    markAvailable: "Set Available",
    del: "Delete",
    doneDel: "Done / Delete",
    phoneLabel: "Phone:",
    altPhoneLabel: "Alt / WhatsApp:",
    districtLabel: "District:",
    addressLabel: "Address:",
    infoLabel: "Details:",
    lastDateLabel: "Last Donation:",
    notMentioned: "Not specified",
    noteLabel: "Note:",
    hospitalLabel: "Hospital:",
    dateLabel: "Date:",
    contactLabel: "Contact:",
    detailsLabel: "Details:",
    thGroup: "Blood Group",
    thDonateTo: "Can Donate To",
    thReceiveFrom: "Can Receive From",
    adminTitle: "Admin Panel — Registered Users",
    adminSub: "All signed-up users listed in serial order",
    refresh: "Refresh",
    noUsers: "No users have signed up yet.",
    thSerial: "Serial",
    thName: "Name",
    thPhone: "Phone",
    thDistrict: "District",
    thTime: "Sign-up Time",
    statusAvailable: "● Available",
    statusUnavailable: "● Unavailable",
  },
};

function getDonationStatus(lastDate) {
  if (!lastDate) return { eligible: true, daysAgo: null, nextDate: null };
  const last = new Date(lastDate);
  if (Number.isNaN(last.getTime())) return { eligible: true, daysAgo: null, nextDate: null };
  const now = new Date();
  const daysAgo = Math.floor((now - last) / (1000 * 60 * 60 * 24));
  const next = new Date(last);
  next.setDate(next.getDate() + 90);
  const nextDate = next.toISOString().slice(0, 10);
  return { eligible: daysAgo >= 90, daysAgo, nextDate };
}

export default function App() {
  const [lang, setLang] = useState(() => localStorage.getItem(LANG_KEY) || "bn");
  const t = COPY[lang] || COPY.bn;

  const [donors, setDonors] = useState([]);
  const [requests, setRequests] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const [user, setUser] = useState(null);
  const [authModal, setAuthModal] = useState(null); // "login" | "signup" | null
  const [authForm, setAuthForm] = useState({
    name: "",
    phone: "",
    blood_group: "",
    district: "",
    password: "",
  });

  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("ALL");
  const [district, setDistrict] = useState("ALL");
  const [availableOnly, setAvailableOnly] = useState(false);

  const [showDonorModal, setShowDonorModal] = useState(false);
  const [editingDonorId, setEditingDonorId] = useState(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [donorForm, setDonorForm] = useState(EMPTY_DONOR);
  const [requestForm, setRequestForm] = useState(EMPTY_REQUEST);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  async function loadAll() {
    try {
      const [donorsData, requestsData] = await Promise.all([apiGetDonors(), apiGetRequests()]);
      setDonors(donorsData);
      setRequests(requestsData);
    } finally {
      setLoading(false);
    }
  }

  async function restoreSession() {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    const restoredUser = await apiAuthMe(token);
    if (restoredUser) {
      setUser(restoredUser);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem(LANG_KEY, lang);
  }, [lang]);

  useEffect(() => {
    loadAll();
    restoreSession();
  }, []);

  useEffect(() => {
    if (user?.isAdmin) {
      apiGetUsers().then((list) => setAdminUsers(Array.isArray(list) ? list : []));
    } else {
      setAdminUsers([]);
    }
  }, [user]);

  const eligibleReminders = useMemo(() => {
    return donors.filter((d) => {
      if (!d.last_date) return false;
      const st = getDonationStatus(d.last_date);
      return st.eligible;
    });
  }, [donors]);

  useEffect(() => {
    if (eligibleReminders.length === 0) return;
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      new Notification("রক্তদান রিমাইন্ডার", {
        body: `${eligibleReminders.length} জন রক্তদাতার ৩ মাস পূর্ণ হয়েছে—আবার রক্ত দিতে ইচ্ছুক কি না জিজ্ঞাসা করুন!`,
        icon: "/favicon.svg",
      });
    }
  }, [eligibleReminders.length]);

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

  function openDonorForm() {
    setEditingDonorId(null);
    if (user) {
      setDonorForm({
        ...EMPTY_DONOR,
        name: user.name,
        phone: user.phone,
        blood_group: user.blood_group,
        district: user.district,
      });
    } else {
      setDonorForm(EMPTY_DONOR);
    }
    setShowDonorModal(true);
  }

  function openEditDonor(donor) {
    setEditingDonorId(donor.id);
    setDonorForm({
      name: donor.name || "",
      blood_group: donor.blood_group || "",
      phone: donor.phone || "",
      alt_phone: donor.alt_phone || "",
      district: donor.district || "",
      upazila: donor.upazila || "",
      address: donor.address || "",
      age: donor.age ?? "",
      weight: donor.weight ?? "",
      last_date: donor.last_date || "",
      available: Boolean(donor.available),
      note: donor.note || "",
    });
    setShowDonorModal(true);
  }

  function openRequestForm() {
    if (user) {
      setRequestForm({
        ...EMPTY_REQUEST,
        phone: user.phone,
        district: user.district,
      });
    } else {
      setRequestForm(EMPTY_REQUEST);
    }
    setShowRequestModal(true);
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    const isSignup = authModal === "signup";
    if (isSignup) {
      if (!isValidRealName(authForm.name)) {
        notify("অনুগ্রহ করে আসল পূর্ণ নাম লিখুন (শুধু অক্ষর, কমপক্ষে ৩টি)।");
        return;
      }
      if (!isValidBdPhone(authForm.phone)) {
        notify("সঠিক বাংলাদেশী ফোন নম্বর দিন (যেমন: 01XXXXXXXXX)।");
        return;
      }
      if (!isValidBdDistrict(authForm.district)) {
        notify("শুধু বাংলাদেশের ৬৪টি জেলার যেকোনো একটি নির্বাচন করুন।");
        return;
      }
    }
    const result = isSignup
      ? await apiAuthSignup(authForm)
      : await apiAuthLogin({ phone: authForm.phone, password: authForm.password });

    if (!result.ok) {
      notify(result.error || "সমস্যা হয়েছে, আবার চেষ্টা করুন।");
      return;
    }
    localStorage.setItem(TOKEN_KEY, result.data.token);
    setUser(result.data.user);
    setAuthModal(null);
    setAuthForm({ name: "", phone: "", blood_group: "", district: "", password: "" });
    notify(isSignup ? `স্বাগতম, ${result.data.user.name}! অ্যাকাউন্ট তৈরি হয়েছে।` : `স্বাগতম, ${result.data.user.name}! লগইন সফল হয়েছে।`);
  }

  async function handleLogout() {
    const token = localStorage.getItem(TOKEN_KEY);
    await apiAuthLogout(token);
    setUser(null);
    setQuery("");
    setGroup("ALL");
    setDistrict("ALL");
    setAvailableOnly(false);
    setAuthModal(null);
    setShowDonorModal(false);
    setShowRequestModal(false);
    setEditingDonorId(null);
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    notify(lang === "en" ? "Logged out successfully." : "সফলভাবে লগআউট হয়েছেন।");
  }

  async function submitDonor(e) {
    e.preventDefault();
    if (!isValidRealName(donorForm.name)) {
      notify("অনুগ্রহ করে আসল পূর্ণ নাম লিখুন (শুধু অক্ষর, কমপক্ষে ৩টি)।");
      return;
    }
    if (!isValidBdPhone(donorForm.phone)) {
      notify("সঠিক বাংলাদেশী ফোন নম্বর দিন (যেমন: 01XXXXXXXXX)।");
      return;
    }
    if (!isValidBdDistrict(donorForm.district)) {
      notify("শুধু বাংলাদেশের ৬৪টি জেলার যেকোনো একটি নির্বাচন করুন।");
      return;
    }
    const result = editingDonorId
      ? await apiUpdateDonor(editingDonorId, donorForm)
      : await apiCreateDonor(donorForm);
    if (!result.ok) {
      notify(result.error || "সংরক্ষণ করা যায়নি।");
      return;
    }
    if (editingDonorId) {
      setDonors((prev) => prev.map((d) => (d.id === editingDonorId ? result.data : d)));
    } else {
      setDonors((prev) => [result.data, ...prev]);
    }
    const wasEditing = Boolean(editingDonorId);
    setEditingDonorId(null);
    setDonorForm(EMPTY_DONOR);
    setQuery("");
    setGroup("ALL");
    setDistrict("ALL");
    setAvailableOnly(false);
    setShowDonorModal(false);
    notify(wasEditing ? (lang === "en" ? "Donor updated!" : "রক্তদাতার তথ্য আপডেট হয়েছে!") : (lang === "en" ? "Donor saved!" : "রক্তদাতার তথ্য সফলভাবে সংরক্ষিত হয়েছে!"));
    document.getElementById("donors")?.scrollIntoView({ behavior: "smooth" });
  }

  async function toggleDonor(id) {
    const result = await apiToggleDonor(id);
    if (!result.ok || !result.data) return;
    setDonors((prev) => prev.map((d) => (d.id === id ? result.data : d)));
    notify("অবস্থা আপডেট হয়েছে।");
  }

  async function deleteDonor(id) {
    const result = await apiDeleteDonor(id);
    if (!result.ok) return;
    setDonors((prev) => prev.filter((d) => d.id !== id));
    notify("রক্তদাতার তথ্য মুছে ফেলা হয়েছে।");
  }

  async function submitRequest(e) {
    e.preventDefault();
    if (!isValidRealName(requestForm.patient)) {
      notify("রোগীর আসল নাম লিখুন (শুধু অক্ষর, কমপক্ষে ৩টি)।");
      return;
    }
    if (!isValidBdPhone(requestForm.phone)) {
      notify("সঠিক বাংলাদেশী ফোন নম্বর দিন (যেমন: 01XXXXXXXXX)।");
      return;
    }
    if (!isValidBdDistrict(requestForm.district)) {
      notify("শুধু বাংলাদেশের ৬৪টি জেলার যেকোনো একটি নির্বাচন করুন।");
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    if (requestForm.needed_date && requestForm.needed_date < today) {
      notify(lang === "en" ? "Needed date cannot be in the past." : "অতীতের তারিখ দেওয়া যাবে না — আজ বা পরের তারিখ দিন।");
      return;
    }
    const result = await apiCreateRequest(requestForm);
    if (!result.ok) {
      notify(result.error || "অনুরোধ পোস্ট করা যায়নি।");
      return;
    }
    setRequests((prev) => [result.data, ...prev]);
    setRequestForm(EMPTY_REQUEST);
    setShowRequestModal(false);
    notify("জরুরি রক্তের অনুরোধ পোস্ট করা হয়েছে!");
    document.getElementById("requests")?.scrollIntoView({ behavior: "smooth" });
  }

  async function deleteRequest(id) {
    const result = await apiDeleteRequest(id);
    if (!result.ok) return;
    setRequests((prev) => prev.filter((r) => r.id !== id));
    notify("অনুরোধটি সম্পন্ন হিসেবে মুছে ফেলা হয়েছে।");
  }

  function canManage(item) {
    if (!user) return false;
    if (user.isAdmin) return true;
    const uPhone = String(user.phone || "").replace(/\D/g, "");
    const iPhone = String(item?.phone || "").replace(/\D/g, "");
    return Boolean(uPhone && iPhone && uPhone === iPhone);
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
            <img src="/favicon.svg" alt="রক্তদান লোগো" className="brand-logo float-anim" />
            <div>
              <span className="brand-name">{t.brand}</span>
              <span className="brand-tagline">{t.tagline}</span>
            </div>
          </a>

          <nav className="nav-links">
            <a href="#donors">{t.donorPanel}</a>
            {user?.isAdmin && <a href="#admin-panel">{t.userPanel}</a>}
            <a href="#requests">{t.requests}</a>
            <a href="#compatibility">{t.compatibility}</a>
            <button
              type="button"
              className="lang-btn"
              onClick={() => setLang((prev) => (prev === "bn" ? "en" : "bn"))}
              title="Switch Language"
            >
              {lang === "bn" ? "EN" : "বাংলা"}
            </button>

            {user ? (
              <div className="user-bar">
                <span className="user-chip">
                  <span className="group-badge badge-sm">{user.blood_group}</span>
                  <span>{user.name}</span>
                </span>
                <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                  {t.logout}
                </button>
              </div>
            ) : (
              <div className="auth-btns">
                <button className="btn btn-outline btn-sm" onClick={() => setAuthModal("login")}>
                  {t.login}
                </button>
                <button className="btn btn-primary btn-sm" onClick={() => setAuthModal("signup")}>
                  {t.signup}
                </button>
              </div>
            )}
          </nav>
        </div>
      </header>

      <section className="hero">
        <div className="container hero-grid">
          <div className="fade-up">
            <span className="pill">{t.pill}</span>
            <h1>
              {t.heroTitle1} <span className="highlight">{t.heroHighlight}</span> {t.heroTitle2}
            </h1>
            <p className="hero-sub">
              {t.heroSub}
            </p>
            <div className="hero-actions">
              <button className="btn btn-primary btn-lg" onClick={openDonorForm}>
                {t.becomeDonor}
              </button>
              <button className="btn btn-outline btn-lg" onClick={openRequestForm}>
                {t.emergencyReq}
              </button>
            </div>
            <div className="stats-row">
              <div
                className="stat-card"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setQuery("");
                  setGroup("ALL");
                  setDistrict("ALL");
                  setAvailableOnly(false);
                  document.getElementById("donors")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <strong>{donors.length}</strong>
                <span>{t.totalDonors}</span>
              </div>
              <div
                className="stat-card"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setAvailableOnly(true);
                  document.getElementById("donors")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <strong>{donors.filter((d) => d.available).length}</strong>
                <span>{t.availableNow}</span>
              </div>
              <div
                className="stat-card"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  document.getElementById("requests")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <strong>{requests.length}</strong>
                <span>{t.activeReq}</span>
              </div>
            </div>
          </div>

          <div className="hero-card fade-up delay-1">
            <h3>{t.quickFind}</h3>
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
            <p className="helper-text">{t.quickHint}</p>
          </div>
        </div>
      </section>

      <section id="donors" className="section">
        <div className="container">
          {eligibleReminders.length > 0 && (
            <div className="reminder-banner fade-up">
              <div>
                <strong>৩ মাস পূর্ণ হয়েছে!</strong>{" "}
                {eligibleReminders.length} জন রক্তদাতা ({eligibleReminders.map((x) => x.name).slice(0, 3).join(", ")}) আবার রক্তদানের জন্য প্রস্তুত আছেন কি না জানতে পারেন।
              </div>
              {typeof Notification !== "undefined" && Notification.permission !== "granted" && (
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => Notification.requestPermission().then(() => notify("ওয়েব নোটিফিকেশন চালু হয়েছে!"))}
                >
                  নোটিফিকেশন চালু করুন
                </button>
              )}
            </div>
          )}

          <div className="section-header fade-up">
            <div>
              <h2>{t.donorsTitle}</h2>
              <p>{t.donorsSub}</p>
            </div>
            <button className="btn btn-primary" onClick={openDonorForm}>
              {t.addDonor}
            </button>
          </div>

          <div className="filter-bar fade-up">
            <input
              type="text"
              className="input"
              placeholder={t.searchPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select className="select" value={group} onChange={(e) => setGroup(e.target.value)}>
              <option value="ALL">{t.allGroups}</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
            <select className="select" value={district} onChange={(e) => setDistrict(e.target.value)}>
              <option value="ALL">{t.allDistricts}</option>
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
              <span>{t.availableOnly}</span>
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
              {t.reset}
            </button>
          </div>

          {loading ? (
            <div className="empty-state">{t.loading}</div>
          ) : filteredDonors.length === 0 ? (
            <div className="empty-state">{t.noDonors}</div>
          ) : (
            <div className="card-grid">
              {filteredDonors.map((d, idx) => (
                <article key={d.id} className="donor-card fade-up" style={{ animationDelay: `${Math.min(idx * 50, 300)}ms` }}>
                  <div className="card-top">
                    <div>
                      <h3 className="card-title">{d.name}</h3>
                      <span className={`status-pill ${d.available ? "status-available pulse-soft" : "status-unavailable"}`}>
                        {d.available ? t.statusAvailable : t.statusUnavailable}
                      </span>
                    </div>
                    <span className="group-badge">{d.blood_group}</span>
                  </div>
                  <ul className="info-list">
                    <li><strong>{t.phoneLabel}</strong> {d.phone}</li>
                    {d.alt_phone && <li><strong>{t.altPhoneLabel}</strong> {d.alt_phone}</li>}
                    <li><strong>{t.districtLabel}</strong> {d.district}{d.upazila ? `, ${d.upazila}` : ""}</li>
                    <li><strong>{t.addressLabel}</strong> {d.address}</li>
                    {(d.age || d.weight) && (
                      <li>
                        <strong>{t.infoLabel}</strong>{" "}
                        {d.age ? (lang === "en" ? `Age ${d.age} yrs` : `বয়স ${d.age} বছর`) : ""}
                        {d.age && d.weight ? " • " : ""}
                        {d.weight ? (lang === "en" ? `Weight ${d.weight} kg` : `ওজন ${d.weight} কেজি`) : ""}
                      </li>
                    )}
                    <li><strong>{t.lastDateLabel}</strong> {d.last_date || t.notMentioned}</li>
                    {d.last_date && (() => {
                      const st = getDonationStatus(d.last_date);
                      return st.eligible ? (
                        <li style={{ color: "#15803d", fontWeight: 600 }}>
                          {lang === "en"
                            ? `3 months completed (${st.daysAgo} days) — eligible to donate again`
                            : `৩ মাস পূর্ণ (${st.daysAgo} দিন) — আবার দিতে পারবেন`}
                        </li>
                      ) : (
                        <li style={{ color: "#b45309", fontWeight: 500 }}>
                          {lang === "en"
                            ? `Next eligible date: ${st.nextDate} (${Math.max(0, 90 - st.daysAgo)} days left)`
                            : `পরবর্তী সম্ভাব্য তারিখ: ${st.nextDate} (${Math.max(0, 90 - st.daysAgo)} দিন বাকি)`}
                        </li>
                      );
                    })()}
                    {d.note && <li><strong>{t.noteLabel}</strong> {d.note}</li>}
                  </ul>
                  <div className="card-actions">
                    <a href={`tel:${d.phone}`} className="btn btn-primary btn-sm">{t.call}</a>
                    <button className="btn btn-outline btn-sm" onClick={() => copyPhone(d.phone)}>{t.copyPhone}</button>
                    {canManage(d) && (
                      <>
                        <button className="btn btn-outline btn-sm" onClick={() => openEditDonor(d)}>
                          {lang === "en" ? "Edit" : "এডিট"}
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={() => toggleDonor(d.id)}>
                          {d.available ? t.markUnavailable : t.markAvailable}
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={() => deleteDonor(d.id)}>{t.del}</button>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="requests" className="section section-alt">
        <div className="container">
          <div className="section-header fade-up">
            <div>
              <h2>{t.reqTitle}</h2>
              <p>{t.reqSub}</p>
            </div>
            <button className="btn btn-danger" onClick={openRequestForm}>
              {t.postReq}
            </button>
          </div>
          {requests.length === 0 ? (
            <div className="empty-state">{t.noRequests}</div>
          ) : (
            <div className="card-grid">
              {requests.map((r, idx) => (
                <article key={r.id} className="request-card fade-up" style={{ animationDelay: `${Math.min(idx * 50, 300)}ms` }}>
                  <div className="card-top">
                    <div>
                      <h3 className="card-title">{r.patient}</h3>
                      <span className="status-pill urgent-pill pulse-soft">
                        {lang === "en" ? `Urgent • ${r.bags} bag(s) needed` : `জরুরি • ${r.bags} ব্যাগ প্রয়োজন`}
                      </span>
                    </div>
                    <span className="group-badge">{r.blood_group}</span>
                  </div>
                  <ul className="info-list">
                    <li><strong>{t.hospitalLabel}</strong> {r.hospital}</li>
                    <li><strong>{t.districtLabel}</strong> {r.district}</li>
                    <li><strong>{t.dateLabel}</strong> {r.needed_date}</li>
                    <li><strong>{t.contactLabel}</strong> {r.phone}</li>
                    {r.note && <li><strong>{t.detailsLabel}</strong> {r.note}</li>}
                  </ul>
                  <div className="card-actions">
                    <a href={`tel:${r.phone}`} className="btn btn-danger btn-sm">{t.call}</a>
                    <button className="btn btn-outline btn-sm" onClick={() => copyPhone(r.phone)}>{t.copyPhone}</button>
                    {canManage(r) && (
                      <button className="btn btn-ghost btn-sm" onClick={() => deleteRequest(r.id)}>{t.doneDel}</button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="compatibility" className="section">
        <div className="container">
          <div className="section-header fade-up">
            <div>
              <h2>{t.compatTitle}</h2>
              <p>{t.compatSub}</p>
            </div>
          </div>
          <div className="table-wrap fade-up">
            <table className="compat-table">
              <thead>
                <tr>
                  <th>{t.thGroup}</th>
                  <th>{t.thDonateTo}</th>
                  <th>{t.thReceiveFrom}</th>
                </tr>
              </thead>
              <tbody>
                {(COMPATIBILITY_BY_LANG[lang] || COMPATIBILITY_BY_LANG.bn).map(([bg, donateTo, receiveFrom]) => (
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

      {user?.isAdmin && (
        <section id="admin-panel" className="section section-alt">
          <div className="container">
            <div className="section-header fade-up">
              <div>
                <h2>{t.adminTitle} ({adminUsers.length})</h2>
                <p>{t.adminSub}</p>
              </div>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => apiGetUsers().then((list) => setAdminUsers(Array.isArray(list) ? list : []))}
              >
                {t.refresh}
              </button>
            </div>
            {adminUsers.length === 0 ? (
              <div className="empty-state">{t.noUsers}</div>
            ) : (
              <div className="card-grid fade-up">
                {adminUsers.map((u, idx) => {
                  const uDigits = String(u.phone || "").replace(/\D/g, "");
                  const d = donors.find(
                    (donor) => String(donor.phone || "").replace(/\D/g, "") === uDigits
                  );
                  return (
                    <article key={u.id} className="donor-card">
                      <div className="card-top">
                        <div>
                          <h3 className="card-title">{d?.name || u.name}</h3>
                          <span className={`status-pill ${d ? (d.available ? "status-available" : "status-unavailable") : "status-available"}`}>
                            {t.thSerial} #{idx + 1}{d ? ` • ${d.available ? (lang === "en" ? "Available" : "প্রস্তুত") : (lang === "en" ? "Unavailable" : "অনুপলব্ধ")}` : ""}
                          </span>
                        </div>
                        <span className="group-badge">{d?.blood_group || u.blood_group}</span>
                      </div>
                      <ul className="info-list">
                        <li><strong>{t.phoneLabel}</strong> {u.phone}</li>
                        {d?.alt_phone && <li><strong>{t.altPhoneLabel}</strong> {d.alt_phone}</li>}
                        <li><strong>{t.districtLabel}</strong> {d?.district || u.district}{d?.upazila ? `, ${d.upazila}` : ""}</li>
                        {d?.address && <li><strong>{t.addressLabel}</strong> {d.address}</li>}
                        {(d?.age || d?.weight) && (
                          <li>
                            <strong>{t.infoLabel}</strong>{" "}
                            {d.age ? (lang === "en" ? `Age ${d.age} yrs` : `বয়স ${d.age} বছর`) : ""}
                            {d.age && d.weight ? " • " : ""}
                            {d.weight ? (lang === "en" ? `Weight ${d.weight} kg` : `ওজন ${d.weight} কেজি`) : ""}
                          </li>
                        )}
                        {d && (
                          <li><strong>{t.lastDateLabel}</strong> {d.last_date || t.notMentioned}</li>
                        )}
                        {d?.last_date && (() => {
                          const st = getDonationStatus(d.last_date);
                          return st.eligible ? (
                            <li style={{ color: "#15803d", fontWeight: 600 }}>
                              {lang === "en"
                                ? `3 months completed (${st.daysAgo} days) — eligible to donate again`
                                : `৩ মাস পূর্ণ (${st.daysAgo} দিন) — আবার দিতে পারবেন`}
                            </li>
                          ) : (
                            <li style={{ color: "#b45309", fontWeight: 500 }}>
                              {lang === "en"
                                ? `Next eligible date: ${st.nextDate} (${Math.max(0, 90 - st.daysAgo)} days left)`
                                : `পরবর্তী সম্ভাব্য তারিখ: ${st.nextDate} (${Math.max(0, 90 - st.daysAgo)} দিন বাকি)`}
                            </li>
                          );
                        })()}
                        {d?.note && <li><strong>{t.noteLabel}</strong> {d.note}</li>}
                        <li>
                          <strong>{t.thTime}:</strong>{" "}
                          {u.created_at
                            ? new Date(u.created_at).toLocaleString(lang === "en" ? "en-US" : "bn-BD")
                            : "—"}
                        </li>
                      </ul>
                      <div className="card-actions">
                        <a href={`tel:${u.phone}`} className="btn btn-primary btn-sm">{t.call}</a>
                        <button className="btn btn-outline btn-sm" onClick={() => copyPhone(u.phone)}>{t.copyPhone}</button>
                        {d && (
                          <>
                            <button className="btn btn-outline btn-sm" onClick={() => openEditDonor(d)}>
                              {lang === "en" ? "Edit" : "এডিট"}
                            </button>
                            <button className="btn btn-ghost btn-sm" onClick={() => toggleDonor(d.id)}>
                              {d.available ? t.markUnavailable : t.markAvailable}
                            </button>
                            <button className="btn btn-ghost btn-sm" onClick={() => deleteDonor(d.id)}>{t.del}</button>
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      <footer className="footer">
        <div className="container">
          <p>
            <strong>{t.brand}</strong> — {t.tagline} • © MD. Nayim Hossain
          </p>
        </div>
      </footer>

      {/* Auth Modal (Login / Sign Up) */}
      {authModal && (
        <div className="modal-backdrop">
          <div className="modal modal-sm modal-pop">
            <div className="modal-header">
              <h3>
                {authModal === "signup"
                  ? lang === "en" ? "Create New Account" : "নতুন অ্যাকাউন্ট তৈরি করুন"
                  : lang === "en" ? "Log In" : "লগইন করুন"}
              </h3>
              <button className="close-btn" onClick={() => setAuthModal(null)}>&times;</button>
            </div>
            <div className="auth-tabs">
              <button
                type="button"
                className={`tab-btn ${authModal === "login" ? "active" : ""}`}
                onClick={() => setAuthModal("login")}
              >
                {t.login}
              </button>
              <button
                type="button"
                className={`tab-btn ${authModal === "signup" ? "active" : ""}`}
                onClick={() => setAuthModal("signup")}
              >
                {t.signup}
              </button>
            </div>
            <form className="form-grid" onSubmit={handleAuthSubmit}>
              {authModal === "signup" && (
                <>
                  <div className="field full">
                    <label>{lang === "en" ? "Full Name *" : "পূর্ণ নাম *"}</label>
                    <input
                      className="input"
                      required
                      value={authForm.name}
                      onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                      placeholder={lang === "en" ? "Enter your full name" : "আপনার নাম লিখুন"}
                    />
                  </div>
                  <div className="field">
                    <label>{lang === "en" ? "Blood Group *" : "রক্তের গ্রুপ *"}</label>
                    <select className="select" required value={authForm.blood_group} onChange={(e) => setAuthForm({ ...authForm, blood_group: e.target.value })}>
                      <option value="">{lang === "en" ? "Select" : "নির্বাচন করুন"}</option>
                      {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>{lang === "en" ? "District (Bangladesh) *" : "জেলা (বাংলাদেশ) *"}</label>
                    <select className="select" required value={authForm.district} onChange={(e) => setAuthForm({ ...authForm, district: e.target.value })}>
                      <option value="">{lang === "en" ? "Select district" : "জেলা নির্বাচন করুন"}</option>
                      {BD_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </>
              )}
              <div className="field full">
                <label>
                  {authModal === "signup"
                    ? lang === "en" ? "Phone Number *" : "ফোন নম্বর *"
                    : lang === "en" ? "Phone Number or Admin Email *" : "ফোন নম্বর বা অ্যাডমিন ইমেইল *"}
                </label>
                <input
                  className="input"
                  required
                  value={authForm.phone}
                  onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                  placeholder={authModal === "signup" ? "01XXXXXXXXX" : lang === "en" ? "01XXXXXXXXX or email" : "01XXXXXXXXX বা ইমেইল"}
                />
              </div>
              <div className="field full">
                <label>{lang === "en" ? "Password *" : "পাসওয়ার্ড *"}</label>
                <input
                  type="password"
                  className="input"
                  required
                  minLength={6}
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  placeholder={lang === "en" ? "Minimum 6 characters" : "কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড"}
                />
              </div>
              <div className="modal-actions full">
                <button type="button" className="btn btn-ghost" onClick={() => setAuthModal(null)}>
                  {lang === "en" ? "Cancel" : "বাতিল"}
                </button>
                <button type="submit" className="btn btn-primary">
                  {authModal === "signup"
                    ? lang === "en" ? "Sign Up" : "সাইন আপ করুন"
                    : lang === "en" ? "Log In" : "লগইন করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Donor Registration Modal */}
      {showDonorModal && (
        <div className="modal-backdrop">
          <div className="modal modal-pop">
            <div className="modal-header">
              <h3>
                {editingDonorId
                  ? lang === "en" ? "Edit Donor Information" : "রক্তদাতার তথ্য এডিট করুন"
                  : lang === "en" ? "Register as a Blood Donor" : "রক্তদাতা হিসেবে নিবন্ধন করুন"}
              </h3>
              <button className="close-btn" onClick={() => { setShowDonorModal(false); setEditingDonorId(null); }}>&times;</button>
            </div>
            <form className="form-grid" onSubmit={submitDonor}>
              <div className="field">
                <label>{lang === "en" ? "Full Name *" : "পূর্ণ নাম *"}</label>
                <input className="input" required value={donorForm.name} onChange={(e) => setDonorForm({ ...donorForm, name: e.target.value })} />
              </div>
              <div className="field">
                <label>{lang === "en" ? "Blood Group *" : "রক্তের গ্রুপ *"}</label>
                <select className="select" required value={donorForm.blood_group} onChange={(e) => setDonorForm({ ...donorForm, blood_group: e.target.value })}>
                  <option value="">{lang === "en" ? "Select" : "নির্বাচন করুন"}</option>
                  {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              <div className="field">
                <label>{lang === "en" ? "Phone Number *" : "ফোন নম্বর *"}</label>
                <input className="input" required value={donorForm.phone} onChange={(e) => setDonorForm({ ...donorForm, phone: e.target.value })} placeholder="01XXXXXXXXX" />
              </div>
              <div className="field">
                <label>{lang === "en" ? "Alternate / WhatsApp Number" : "বিকল্প / WhatsApp নম্বর"}</label>
                <input className="input" value={donorForm.alt_phone} onChange={(e) => setDonorForm({ ...donorForm, alt_phone: e.target.value })} placeholder={lang === "en" ? "Optional" : "ঐচ্ছিক"} />
              </div>
              <div className="field">
                <label>{lang === "en" ? "District (Bangladesh) *" : "জেলা (বাংলাদেশ) *"}</label>
                <select className="select" required value={donorForm.district} onChange={(e) => setDonorForm({ ...donorForm, district: e.target.value })}>
                  <option value="">{lang === "en" ? "Select district" : "জেলা নির্বাচন করুন"}</option>
                  {BD_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="field">
                <label>{lang === "en" ? "Thana / Upazila" : "থানা / উপজেলা"}</label>
                <input className="input" value={donorForm.upazila} onChange={(e) => setDonorForm({ ...donorForm, upazila: e.target.value })} placeholder={lang === "en" ? "e.g. Dhanmondi" : "যেমন: ধানমন্ডি"} />
              </div>
              <div className="field">
                <label>{lang === "en" ? "Age (years)" : "বয়স (বছর)"}</label>
                <input type="number" min="18" max="65" className="input" value={donorForm.age} onChange={(e) => setDonorForm({ ...donorForm, age: e.target.value })} placeholder={lang === "en" ? "18 - 60" : "১৮ - ৬০"} />
              </div>
              <div className="field">
                <label>{lang === "en" ? "Weight (kg)" : "ওজন (কেজি)"}</label>
                <input type="number" min="40" max="200" className="input" value={donorForm.weight} onChange={(e) => setDonorForm({ ...donorForm, weight: e.target.value })} placeholder={lang === "en" ? "50+" : "৫০+"} />
              </div>
              <div className="field full">
                <label>{lang === "en" ? "Full Address / Area *" : "পূর্ণ ঠিকানা / এলাকা *"}</label>
                <input className="input" required value={donorForm.address} onChange={(e) => setDonorForm({ ...donorForm, address: e.target.value })} placeholder={lang === "en" ? "House/Road, Area" : "বাড়ি/রোড, এলাকা"} />
              </div>
              <div className="field">
                <label>{lang === "en" ? "Last Donation Date" : "সর্বশেষ রক্তদানের তারিখ"}</label>
                <input type="date" className="input" value={donorForm.last_date} onChange={(e) => setDonorForm({ ...donorForm, last_date: e.target.value })} />
              </div>
              <div className="field checkbox-field">
                <label className="checkbox-wrap">
                  <input type="checkbox" checked={donorForm.available} onChange={(e) => setDonorForm({ ...donorForm, available: e.target.checked })} />
                  <span>{lang === "en" ? "I am available to donate now" : "আমি এখন রক্ত দিতে প্রস্তুত"}</span>
                </label>
              </div>
              <div className="field full">
                <label>{lang === "en" ? "Additional Note (optional)" : "অতিরিক্ত তথ্য (ঐচ্ছিক)"}</label>
                <textarea className="input" rows="2" value={donorForm.note} onChange={(e) => setDonorForm({ ...donorForm, note: e.target.value })} />
              </div>
              <div className="modal-actions full">
                <button type="button" className="btn btn-ghost" onClick={() => { setShowDonorModal(false); setEditingDonorId(null); }}>
                  {lang === "en" ? "Cancel" : "বাতিল"}
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingDonorId
                    ? lang === "en" ? "Update Information" : "তথ্য আপডেট করুন"
                    : lang === "en" ? "Save Information" : "তথ্য সংরক্ষণ করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Emergency Request Modal */}
      {showRequestModal && (
        <div className="modal-backdrop">
          <div className="modal modal-pop">
            <div className="modal-header">
              <h3>{lang === "en" ? "Post Emergency Blood Request" : "জরুরি রক্তের অনুরোধ পোস্ট করুন"}</h3>
              <button className="close-btn" onClick={() => setShowRequestModal(false)}>&times;</button>
            </div>
            <form className="form-grid" onSubmit={submitRequest}>
              <div className="field">
                <label>{lang === "en" ? "Patient Name *" : "রোগীর নাম *"}</label>
                <input className="input" required value={requestForm.patient} onChange={(e) => setRequestForm({ ...requestForm, patient: e.target.value })} />
              </div>
              <div className="field">
                <label>{lang === "en" ? "Required Blood Group *" : "প্রয়োজনীয় রক্তের গ্রুপ *"}</label>
                <select className="select" required value={requestForm.blood_group} onChange={(e) => setRequestForm({ ...requestForm, blood_group: e.target.value })}>
                  <option value="">{lang === "en" ? "Select" : "নির্বাচন করুন"}</option>
                  {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              <div className="field">
                <label>{lang === "en" ? "Bags Needed *" : "কত ব্যাগ প্রয়োজন *"}</label>
                <input type="number" min="1" max="20" className="input" required value={requestForm.bags} onChange={(e) => setRequestForm({ ...requestForm, bags: Number(e.target.value) })} />
              </div>
              <div className="field">
                <label>{lang === "en" ? "Needed Date *" : "কবে প্রয়োজন *"}</label>
                <input type="date" className="input" required value={requestForm.needed_date} onChange={(e) => setRequestForm({ ...requestForm, needed_date: e.target.value })} />
              </div>
              <div className="field full">
                <label>{lang === "en" ? "Hospital / Address *" : "হাসপাতাল / ঠিকানা *"}</label>
                <input className="input" required value={requestForm.hospital} onChange={(e) => setRequestForm({ ...requestForm, hospital: e.target.value })} />
              </div>
              <div className="field">
                <label>{lang === "en" ? "Contact Phone Number *" : "যোগাযোগের ফোন নম্বর *"}</label>
                <input className="input" required value={requestForm.phone} onChange={(e) => setRequestForm({ ...requestForm, phone: e.target.value })} />
              </div>
              <div className="field">
                <label>{lang === "en" ? "District (Bangladesh) *" : "জেলা (বাংলাদেশ) *"}</label>
                <select className="select" required value={requestForm.district} onChange={(e) => setRequestForm({ ...requestForm, district: e.target.value })}>
                  <option value="">{lang === "en" ? "Select district" : "জেলা নির্বাচন করুন"}</option>
                  {BD_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="field full">
                <label>{lang === "en" ? "Details (optional)" : "বিস্তারিত তথ্য (ঐচ্ছিক)"}</label>
                <textarea className="input" rows="2" value={requestForm.note} onChange={(e) => setRequestForm({ ...requestForm, note: e.target.value })} />
              </div>
              <div className="modal-actions full">
                <button type="button" className="btn btn-ghost" onClick={() => setShowRequestModal(false)}>
                  {lang === "en" ? "Cancel" : "বাতিল"}
                </button>
                <button type="submit" className="btn btn-danger">
                  {lang === "en" ? "Post Request" : "অনুরোধ পোস্ট করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
