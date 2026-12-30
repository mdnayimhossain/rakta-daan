export const BD_DISTRICTS = [
  "Dhaka", "Gazipur", "Narayanganj", "Tangail", "Manikganj", "Munshiganj",
  "Narsingdi", "Faridpur", "Gopalganj", "Kishoreganj", "Madaripur", "Rajbari",
  "Shariatpur", "Chattogram", "Cox's Bazar", "Cumilla", "Feni", "Brahmanbaria",
  "Chandpur", "Lakshmipur", "Noakhali", "Rangamati", "Bandarban", "Khagrachhari",
  "Rajshahi", "Bogura", "Joypurhat", "Naogaon", "Natore", "Chapainawabganj",
  "Pabna", "Sirajganj", "Khulna", "Bagerhat", "Chuadanga", "Jashore",
  "Jhenaidah", "Kushtia", "Magura", "Meherpur", "Narail", "Satkhira",
  "Barishal", "Barguna", "Bhola", "Jhalokathi", "Patuakhali", "Pirojpur",
  "Sylhet", "Habiganj", "Moulvibazar", "Sunamganj", "Rangpur", "Dinajpur",
  "Gaibandha", "Kurigram", "Lalmonirhat", "Nilphamari", "Panchagarh", "Thakurgaon",
  "Mymensingh", "Jamalpur", "Netrokona", "Sherpur",
];

const BLOCKED_NAME_PATTERNS = [
  /johnny\s*sins/i,
  /jony\s*sins/i,
  /sins/i,
  /mia\s*khalifa/i,
  /sunny\s*leone/i,
  /dani\s*daniels/i,
  /lana\s*rhoades/i,
  /riley\s*reid/i,
  /eva\s*elfie/i,
  /leah\s*gotti/i,
  /angela\s*white/i,
  /abell[ae]\s*danger/i,
  /jordi/i,
  /jordey/i,
  /sweet[yi]\s*fox/i,
  /brazzers/i,
  /pornhub/i,
  /\bporn\b/i,
  /\bxxx\b/i,
  /\bsex\b/i,
  /\bfuck\b/i,
  /\bbitch\b/i,
  /\bmadarchod\b/i,
  /\bbainchod\b/i,
  /\bchoda\b/i,
  /\bkhanki\b/i,
  /\bmagi\b/i,
  /\bhag\b/i,
  /\bgudu\b/i,
  /^test$/i,
  /^asdf/i,
  /^abcd/i,
  /^qwer/i,
  /(.)\1{3,}/i,
];

export function isValidRealName(name) {
  const clean = String(name || "").trim();
  if (clean.length < 3 || clean.length > 60) return false;
  // Allow English letters, Bangla Unicode range, spaces, dots, hyphens
  if (!/^[A-Za-z\u0980-\u09FF][A-Za-z\u0980-\u09FF\s.-]{2,59}$/.test(clean)) return false;
  if (BLOCKED_NAME_PATTERNS.some((re) => re.test(clean))) return false;
  return true;
}

export function isValidBdDistrict(district) {
  const clean = String(district || "").trim().toLowerCase();
  return BD_DISTRICTS.some((d) => d.toLowerCase() === clean);
}

export function isValidBdPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  return /^01[3-9]\d{8}$/.test(digits);
}
