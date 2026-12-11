// src/lib/pharmacyStore.ts

export type MedicineCategory =
  | "Antibiotics"
  | "Heart & BP"
  | "Diabetes Care"
  | "Fever & Pain"
  | "Hospital / IV"
  | "General Care";

export interface PharmacyMedicine {
  id: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  packSize: string;
  category: MedicineCategory;
  schedule: "OTC" | "Rx (Sch. H)" | "Rx (Sch. H1)";
  mrp: number;
  ptr: number; // Price to Retailer
  ptc: number; // Price to Chemist / Hospital Institutional Rate
  weeklyQty: number;
  batchNo: string;
  expiry: string;
  storage: string;
  coldChain: boolean;
}

export interface PharmacyLicence {
  id: string;
  form: string;
  title: string;
  number: string;
  issuedOn: string;
  validUntil: string;
  authority: string;
  scope: string;
}

export interface PharmacistInfo {
  name: string;
  qualification: string;
  regNumber: string;
  council: string;
  validThru: string;
  shift: string;
  relieverName: string;
  relieverReg: string;
  relieverShift: string;
  photo: string;
}

export interface PharmacyStoreState {
  pharmacyName: string;
  pharmacyType: "Retail & Hospital Pharmacy" | "Retail Pharmacy" | "Hospital Pharmacy";
  isHospitalPharmacy: boolean; // Shows PTR & PTC by default when true
  address: string;
  shortAddress: string;
  landmark: string;
  phoneDisplay: string;
  phoneDigits: string;
  hours: string;
  gstin: string;
  weekStamp: string;
  coldChainTemp: string;
  mapsQuery: string;
  pharmacist: PharmacistInfo;
  licences: PharmacyLicence[];
  medicines: PharmacyMedicine[];
}

export const PHARMACY_STORAGE_KEY = "tapecut_up_compliant_pharmacy_v1";
export const PHARMACY_STAFF_PIN = "1234";
export const PHARMACY_UPDATE_EVENT = "tapecut-pharmacy-updated";

export const PHARMACY_MEDIA = {
  heroBanner:
    "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=1400&q=85",
  heroFallback:
    "https://images.unsplash.com/photo-1576602976047-174e57a47881?auto=format&fit=crop&w=1400&q=85",
  pharmacistFallback:
    "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=500&q=80",
} as const;

export const DEFAULT_PHARMACY_STATE: PharmacyStoreState = {
  pharmacyName: "Your Pharmacy Name",
  pharmacyType: "Retail & Hospital Pharmacy",
  isHospitalPharmacy: true,
  address:
    "Shop No. 14, Hospital Road, Civil Lines, Example City, Uttar Pradesh — 000000 (Example Location)",
  shortAddress: "Hospital Road, Civil Lines, Example City",
  landmark: "Opposite District Hospital Main Gate (Example)",
  phoneDisplay: "+91 00000 00000",
  phoneDigits: "910000000000",
  hours: "Open Daily: 8:00 AM – 10:30 PM",
  gstin: "09AAAAA0000A1Z5 (Example)",
  weekStamp: "Week 50 Stock · Updated Mon 8:30 AM",
  coldChainTemp: "4.2°C (Logged Today)",
  mapsQuery: "Civil Lines, Uttar Pradesh, India",
  pharmacist: {
    name: "Rajesh Kumar Sharma",
    qualification: "B.Pharm, M.Pharm (Clinical Pharmacy)",
    regNumber: "UPPC-EX-048291",
    council: "State Pharmacy Council (Example State)",
    validThru: "31 Dec 2028",
    shift: "Mon – Sat · 8:30 AM – 5:30 PM",
    relieverName: "Ankit Verma (D.Pharm)",
    relieverReg: "UPPC-EX-051904",
    relieverShift: "Evening Shift · 5:30 PM – 10:30 PM",
    photo:
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=500&q=80",
  },
  licences: [
    {
      id: "lic-20",
      form: "Form 20",
      title: "Retail Sale of Non-Schedule & Schedule H Drugs",
      number: "UP-EX-20-2025-004182",
      issuedOn: "01 Jan 2025",
      validUntil: "31 Dec 2029",
      authority: "Food Safety & Drug Administration (FSDA) — Example District",
      scope:
        "Authorised to stock and dispense retail allopathic medicines strictly under registered pharmacist supervision.",
    },
    {
      id: "lic-21",
      form: "Form 21",
      title: "Schedule C & C(1) Biologicals & Cold-Chain Drugs",
      number: "UP-EX-21-2025-004183",
      issuedOn: "01 Jan 2025",
      validUntil: "31 Dec 2029",
      authority: "Food Safety & Drug Administration (FSDA) — Example District",
      scope:
        "Authorised for insulin, vaccines, and biological formulations stored in dedicated 2°C – 8°C medical refrigeration.",
    },
    {
      id: "lic-20b",
      form: "Form 20B / 21B",
      title: "Hospital Pharmacy & Institutional Supply Disclosure",
      number: "UP-EX-20B-2025-001109",
      issuedOn: "01 Jan 2025",
      validUntil: "31 Dec 2029",
      authority: "Food Safety & Drug Administration (FSDA) — Example District",
      scope:
        "Applicable for hospital pharmacies and institutional dispensaries maintaining transparent Generic, PTR & PTC pricing.",
    },
  ],
  medicines: [
    {
      id: "M-101",
      brandName: "Augmentin 625 Duo",
      genericName: "Amoxicillin 500mg + Clavulanic Acid 125mg",
      manufacturer: "GlaxoSmithKline (GSK)",
      packSize: "Strip of 10 Tablets",
      category: "Antibiotics",
      schedule: "Rx (Sch. H1)",
      mrp: 223.1,
      ptr: 158.4,
      ptc: 146.2,
      weeklyQty: 140,
      batchNo: "AG4029B",
      expiry: "Oct 2028",
      storage: "Dry place below 25°C",
      coldChain: false,
    },
    {
      id: "M-102",
      brandName: "Dolo 650",
      genericName: "Paracetamol IP 650mg",
      manufacturer: "Micro Labs Ltd.",
      packSize: "Strip of 15 Tablets",
      category: "Fever & Pain",
      schedule: "OTC",
      mrp: 33.76,
      ptr: 23.8,
      ptc: 21.9,
      weeklyQty: 420,
      batchNo: "DL8821A",
      expiry: "Jan 2029",
      storage: "Room temperature (<30°C)",
      coldChain: false,
    },
    {
      id: "M-103",
      brandName: "Telma-AM",
      genericName: "Telmisartan 40mg + Amlodipine 5mg",
      manufacturer: "Glenmark Pharmaceuticals",
      packSize: "Strip of 15 Tablets",
      category: "Heart & BP",
      schedule: "Rx (Sch. H)",
      mrp: 286.5,
      ptr: 204.5,
      ptc: 189.0,
      weeklyQty: 86,
      batchNo: "TM1194K",
      expiry: "Aug 2028",
      storage: "Protect from moisture (<25°C)",
      coldChain: false,
    },
    {
      id: "M-104",
      brandName: "Lantus SoloStar",
      genericName: "Insulin Glargine 100 IU/mL Prefilled Pen",
      manufacturer: "Sanofi India Ltd.",
      packSize: "1 × 3mL Disposable Pen",
      category: "Diabetes Care",
      schedule: "Rx (Sch. H)",
      mrp: 614.0,
      ptr: 448.0,
      ptc: 416.5,
      weeklyQty: 14,
      batchNo: "LN9032C",
      expiry: "Jun 2028",
      storage: "Refrigerated 2°C – 8°C (Cold-Chain)",
      coldChain: true,
    },
    {
      id: "M-105",
      brandName: "Pantocid IV 40mg",
      genericName: "Pantoprazole Sodium 40mg IV Injection",
      manufacturer: "Sun Pharmaceutical Ind.",
      packSize: "1 Vial (40mg)",
      category: "Hospital / IV",
      schedule: "Rx (Sch. H)",
      mrp: 54.8,
      ptr: 36.2,
      ptc: 32.5,
      weeklyQty: 95,
      batchNo: "PN6631D",
      expiry: "Dec 2028",
      storage: "Below 25°C, away from light",
      coldChain: false,
    },
    {
      id: "M-106",
      brandName: "Glycomet-GP 1",
      genericName: "Metformin 500mg SR + Glimepiride 1mg",
      manufacturer: "USV Pvt. Ltd.",
      packSize: "Strip of 15 Tablets",
      category: "Diabetes Care",
      schedule: "Rx (Sch. H)",
      mrp: 144.2,
      ptr: 102.6,
      ptc: 94.8,
      weeklyQty: 62,
      batchNo: "GP7740E",
      expiry: "Sep 2028",
      storage: "Cool, dry place (<25°C)",
      coldChain: false,
    },
    {
      id: "M-107",
      brandName: "Monocef 1g",
      genericName: "Ceftriaxone Sodium IP 1000mg Injection",
      manufacturer: "Aristo Pharmaceuticals",
      packSize: "1 Vial + Sterile Water",
      category: "Hospital / IV",
      schedule: "Rx (Sch. H1)",
      mrp: 68.2,
      ptr: 44.8,
      ptc: 40.5,
      weeklyQty: 110,
      batchNo: "MC3108F",
      expiry: "Nov 2028",
      storage: "Dry place below 25°C",
      coldChain: false,
    },
    {
      id: "M-108",
      brandName: "Azithral 500",
      genericName: "Azithromycin IP 500mg",
      manufacturer: "Alembic Pharmaceuticals",
      packSize: "Strip of 5 Tablets",
      category: "Antibiotics",
      schedule: "Rx (Sch. H)",
      mrp: 131.9,
      ptr: 89.5,
      ptc: 82.0,
      weeklyQty: 18,
      batchNo: "AZ2055H",
      expiry: "Jul 2028",
      storage: "Room temperature (<30°C)",
      coldChain: false,
    },
    {
      id: "M-109",
      brandName: "Lipvas 20",
      genericName: "Atorvastatin Calcium IP 20mg",
      manufacturer: "Cipla Ltd.",
      packSize: "Strip of 15 Tablets",
      category: "Heart & BP",
      schedule: "Rx (Sch. H)",
      mrp: 194.4,
      ptr: 138.0,
      ptc: 126.5,
      weeklyQty: 0,
      batchNo: "Restocking Thu",
      expiry: "Incoming Batch",
      storage: "Dry place below 25°C",
      coldChain: false,
    },
    {
      id: "M-110",
      brandName: "Pan-D Capsule",
      genericName: "Pantoprazole 40mg + Domperidone 30mg SR",
      manufacturer: "Alkem Laboratories",
      packSize: "Strip of 15 Capsules",
      category: "General Care",
      schedule: "Rx (Sch. H)",
      mrp: 199.0,
      ptr: 141.5,
      ptc: 129.0,
      weeklyQty: 175,
      batchNo: "PD9041M",
      expiry: "Mar 2029",
      storage: "Cool, dry place (<25°C)",
      coldChain: false,
    },
  ],
};

export function loadPharmacyState(): PharmacyStoreState {
  if (typeof window === "undefined") return DEFAULT_PHARMACY_STATE;
  try {
    const raw = localStorage.getItem(PHARMACY_STORAGE_KEY);
    if (!raw) return DEFAULT_PHARMACY_STATE;
    const parsed = JSON.parse(raw) as Partial<PharmacyStoreState>;
    return {
      ...DEFAULT_PHARMACY_STATE,
      ...parsed,
      pharmacist: {
        ...DEFAULT_PHARMACY_STATE.pharmacist,
        ...(parsed.pharmacist || {}),
      },
      licences:
        Array.isArray(parsed.licences) && parsed.licences.length > 0
          ? parsed.licences
          : DEFAULT_PHARMACY_STATE.licences,
      medicines: Array.isArray(parsed.medicines)
        ? parsed.medicines
        : DEFAULT_PHARMACY_STATE.medicines,
    };
  } catch {
    return DEFAULT_PHARMACY_STATE;
  }
}

export function savePharmacyState(state: PharmacyStoreState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PHARMACY_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new Event(PHARMACY_UPDATE_EVENT));
  } catch {
    // ignore storage quota errors
  }
}

export function buildPharmacyWhatsAppUrl(
  state: PharmacyStoreState,
  message: string
): string {
  const digits = state.phoneDigits.replace(/\D/g, "") || "910000000000";
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}