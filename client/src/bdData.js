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

export function isValidRealName(name) {
  const clean = String(name || "").trim();
  if (clean.length < 3 || clean.length > 60) return false;
  // Allow English letters, Bangla Unicode range, spaces, dots, hyphens
  return /^[A-Za-z\u0980-\u09FF][A-Za-z\u0980-\u09FF\s.-]{2,59}$/.test(clean);
}

export function isValidBdDistrict(district) {
  const clean = String(district || "").trim().toLowerCase();
  return BD_DISTRICTS.some((d) => d.toLowerCase() === clean);
}

export function isValidBdPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  return /^01[3-9]\d{8}$/.test(digits);
}
