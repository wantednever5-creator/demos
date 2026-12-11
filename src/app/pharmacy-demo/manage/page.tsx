// src/app/pharmacy-demo/manage/page.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  Check,
  CheckCircle2,
  Edit3,
  EyeOff,
  FilePlus2,
  KeyRound,
  Lock,
  LogOut,
  Minus,
  Package,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  X,
} from "lucide-react";
import {
  DEFAULT_PHARMACY_STATE,
  MedicineCategory,
  PHARMACY_MEDIA,
  PHARMACY_STAFF_PIN,
  PharmacyLicence,
  PharmacyMedicine,
  PharmacyStoreState,
  loadPharmacyState,
  savePharmacyState,
} from "@/lib/pharmacyStore";

const AUTH_SESSION_KEY = "tapecut_pharmacy_staff_authed_v1";

const CATEGORY_OPTIONS: MedicineCategory[] = [
  "Antibiotics",
  "Heart & BP",
  "Diabetes Care",
  "Fever & Pain",
  "Hospital / IV",
  "General Care",
];

const SCHEDULE_OPTIONS: PharmacyMedicine["schedule"][] = [
  "OTC",
  "Rx (Sch. H)",
  "Rx (Sch. H1)",
];

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 360;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => reject(new Error("Image load failed"));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("File read failed"));
    reader.readAsDataURL(file);
  });
}

export default function PharmacyManagePage() {
  const [authed, setAuthed] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  const [store, setStore] = useState<PharmacyStoreState>(
    DEFAULT_PHARMACY_STATE
  );
  const [activeTab, setActiveTab] = useState<
    "stock" | "add" | "compliance" | "settings"
  >("stock");
  const [stockSearch, setStockSearch] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  // Inline Edit Medicine State
  const [editingMed, setEditingMed] = useState<PharmacyMedicine | null>(null);

  // Add Medicine Form State
  const [newBrand, setNewBrand] = useState("");
  const [newGeneric, setNewGeneric] = useState("");
  const [newManufacturer, setNewManufacturer] = useState("");
  const [newPack, setNewPack] = useState("Strip of 10 Tablets");
  const [newCategory, setNewCategory] =
    useState<MedicineCategory>("Antibiotics");
  const [newSchedule, setNewSchedule] =
    useState<PharmacyMedicine["schedule"]>("Rx (Sch. H)");
  const [newPtr, setNewPtr] = useState("112.00");
  const [newPtc, setNewPtc] = useState("102.50");
  const [newMrp, setNewMrp] = useState("158.00");
  const [newQty, setNewQty] = useState("60");
  const [newBatch, setNewBatch] = useState("EX-2026A");
  const [newExpiry, setNewExpiry] = useState("Dec 2028");
  const [newStorage, setNewStorage] = useState("Dry place below 25°C");
  const [newColdChain, setNewColdChain] = useState(false);

  // Add New Drug Licence Form State
  const [showAddLicence, setShowAddLicence] = useState(false);
  const [licForm, setLicForm] = useState("Form 20C");
  const [licTitle, setLicTitle] = useState("");
  const [licNumber, setLicNumber] = useState("");
  const [licValidUntil, setLicValidUntil] = useState("31 Dec 2029");
  const [licAuthority, setLicAuthority] = useState(
    "Food Safety & Drug Administration (FSDA) — Example District"
  );

  useEffect(() => {
    setStore(loadPharmacyState());
    try {
      if (sessionStorage.getItem(AUTH_SESSION_KEY) === "1") {
        setAuthed(true);
      }
    } catch {
      // ignore sessionStorage issues
    }
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const commit = (next: PharmacyStoreState, msg?: string) => {
    setStore(next);
    savePharmacyState(next);
    if (msg) notify(msg);
  };

  const unlockWithPin = (pin: string) => {
    if (pin.trim() === PHARMACY_STAFF_PIN) {
      setAuthed(true);
      setPinError("");
      setStore(loadPharmacyState());
      try {
        sessionStorage.setItem(AUTH_SESSION_KEY, "1");
      } catch {
        // ignore
      }
      return;
    }
    setPinError(
      `Invalid Staff PIN. Use "${PHARMACY_STAFF_PIN}" for demo access.`
    );
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    unlockWithPin(pinInput);
  };

  const handleLock = () => {
    setAuthed(false);
    setPinInput("");
    try {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const filteredStock = useMemo(() => {
    const q = stockSearch.trim().toLowerCase();
    if (!q) return store.medicines;
    return store.medicines.filter(
      (m) =>
        m.brandName.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q) ||
        m.batchNo.toLowerCase().includes(q)
    );
  }, [store.medicines, stockSearch]);

  const adjustQty = (id: string, delta: number) => {
    const nextMeds = store.medicines.map((m) =>
      m.id === id ? { ...m, weeklyQty: Math.max(0, m.weeklyQty + delta) } : m
    );
    commit({ ...store, medicines: nextMeds }, "Weekly stock quantity updated");
  };

  const setOutOfStock = (id: string) => {
    const nextMeds = store.medicines.map((m) =>
      m.id === id ? { ...m, weeklyQty: 0 } : m
    );
    commit({ ...store, medicines: nextMeds }, "Marked as Restocking (0 units)");
  };

  const deleteMedicine = (id: string, brand: string) => {
    const nextMeds = store.medicines.filter((m) => m.id !== id);
    commit(
      { ...store, medicines: nextMeds },
      `Removed ${brand} from weekly stock`
    );
  };

  const saveEditedMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMed) return;
    const nextMeds = store.medicines.map((m) =>
      m.id === editingMed.id ? editingMed : m
    );
    commit(
      { ...store, medicines: nextMeds },
      `Saved updates for ${editingMed.brandName}`
    );
    setEditingMed(null);
  };

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrand.trim() || !newGeneric.trim()) return;

    const newItem: PharmacyMedicine = {
      id: `M-${101 + store.medicines.length + Math.floor(Math.random() * 90)}`,
      brandName: newBrand.trim(),
      genericName: newGeneric.trim(),
      manufacturer: newManufacturer.trim() || "Authorised Pharma Ltd.",
      packSize: newPack.trim() || "Strip of 10 Tablets",
      category: newCategory,
      schedule: newSchedule,
      ptr: Math.max(0, Number(newPtr) || 0),
      ptc: Math.max(0, Number(newPtc) || 0),
      mrp: Math.max(0, Number(newMrp) || 0),
      weeklyQty: Math.max(0, Math.round(Number(newQty) || 0)),
      batchNo: newBatch.trim() || "NEW-BATCH",
      expiry: newExpiry.trim() || "Dec 2028",
      storage: newColdChain
        ? "Refrigerated 2°C – 8°C (Cold-Chain)"
        : newStorage.trim() || "Dry place below 25°C",
      coldChain: newColdChain,
    };

    commit(
      { ...store, medicines: [newItem, ...store.medicines] },
      `${newItem.brandName} published to live stock`
    );

    setNewBrand("");
    setNewGeneric("");
    setNewManufacturer("");
    setNewColdChain(false);
    setActiveTab("stock");
  };

  const stampWeeklyRefresh = () => {
    const now = new Date();
    const formatted = now.toLocaleString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
    commit(
      { ...store, weekStamp: `Weekly Stock Verified · Updated ${formatted}` },
      "Weekly stock timestamp refreshed live"
    );
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      commit(
        {
          ...store,
          pharmacist: { ...store.pharmacist, photo: dataUrl },
        },
        "Pharmacist photograph updated across site"
      );
    } catch {
      notify("Could not read selected image file");
    }
  };

  const updateLicenceField = (
    id: string,
    field: keyof PharmacyLicence,
    value: string
  ) => {
    const nextLicences = store.licences.map((lic) =>
      lic.id === id ? { ...lic, [field]: value } : lic
    );
    commit({ ...store, licences: nextLicences });
  };

  const handleAddLicence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!licForm.trim() || !licNumber.trim()) return;
    const created: PharmacyLicence = {
      id: `lic-${Date.now()}`,
      form: licForm.trim(),
      title: licTitle.trim() || "Additional Drug Supply Licence",
      number: licNumber.trim(),
      issuedOn: "01 Jan 2025",
      validUntil: licValidUntil.trim() || "31 Dec 2029",
      authority: licAuthority.trim() || "FSDA State Authority",
      scope: "Authorised dispensary compliance licence displayed publicly.",
    };
    commit(
      { ...store, licences: [...store.licences, created] },
      `${created.form} added to public Licences page`
    );
    setLicTitle("");
    setLicNumber("");
    setShowAddLicence(false);
  };

  const removeLicence = (id: string) => {
    if (store.licences.length <= 1) {
      notify("At least one active drug licence must remain listed");
      return;
    }
    commit(
      { ...store, licences: store.licences.filter((l) => l.id !== id) },
      "Licence removed"
    );
  };

  /* ====================================================================== */
  /* STAFF PIN LOGIN GATE                                                   */
  /* ====================================================================== */
  if (!authed) {
    return (
      <main className="max-w-md mx-auto px-4 py-12 sm:py-16">
        <div className="bg-white rounded-3xl border-2 border-amber-300/90 p-7 sm:p-8 shadow-lg space-y-6">
          <div className="text-center space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-950 text-[10px] font-extrabold uppercase tracking-widest">
              <Lock className="w-3.5 h-3.5 text-amber-700" />
              Staff & Owner Only · Hidden From Customers
            </div>

            <div className="w-12 h-12 rounded-2xl bg-[#007A53] text-white flex items-center justify-center mx-auto shadow-xs">
              <KeyRound className="w-6 h-6" />
            </div>

            <h1 className="text-2xl font-bold text-slate-950">
              Information Management Facility
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Sign in with your Pharmacy Staff PIN to add medicines, update
              weekly stock & PTR/PTC pricing, or manage pharmacist photos
              and drug licences.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                4-Digit Pharmacy Staff PIN
              </label>
              <input
                type="password"
                inputMode="numeric"
                autoComplete="off"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="••••"
                className="w-full text-center font-mono text-lg tracking-[0.4em] bg-slate-50 border border-slate-300 focus:border-[#007A53] focus:bg-white rounded-xl px-4 py-3 focus:outline-none"
              />
            </div>

            {pinError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700 text-center">
                {pinError}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#007A53] hover:bg-[#006242] text-white text-sm font-bold cursor-pointer transition-colors shadow-xs"
            >
              Unlock Management Panel
            </button>
          </form>

          {/* 1-Tap Pitch Unlock */}
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2.5 text-center">
            <div className="text-xs font-semibold text-amber-950">
              Demo Staff PIN:{" "}
              <span className="font-mono font-bold px-1.5 py-0.5 rounded bg-white border border-amber-200">
                {PHARMACY_STAFF_PIN}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setPinInput(PHARMACY_STAFF_PIN);
                unlockWithPin(PHARMACY_STAFF_PIN);
              }}
              className="w-full py-2.5 rounded-xl bg-amber-950 hover:bg-black text-amber-100 text-xs font-bold cursor-pointer transition-colors"
            >
              1-Click Demo Staff Login
            </button>
          </div>
        </div>
      </main>
    );
  }

  /* ====================================================================== */
  /* AUTHENTICATED INFORMATION MANAGEMENT CONSOLE                           */
  /* ====================================================================== */
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 relative">
      {/* Live Save Toast */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 px-4 py-3 rounded-2xl bg-slate-950 text-white text-xs font-semibold shadow-xl flex items-center gap-2 border border-white/10">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          {toast}
        </div>
      )}

      {/* Unmistakable Private Admin Banner */}
      <section className="rounded-3xl bg-slate-950 text-white p-5 sm:p-6 border border-amber-500/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-md">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-400/15 border border-amber-400/35 flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5 text-amber-300" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold uppercase tracking-wider">
                STAFF / OWNER ONLY
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-200">
                <EyeOff className="w-3.5 h-3.5" />
                Not Accessible to Public Customers
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-white">
              {store.pharmacyName} — Information Management Facility
            </h1>
            <p className="text-xs text-slate-300 max-w-2xl">
              Every medicine added, quantity changed, PTR/PTC edit, or
              pharmacist update syncs instantaneously to the public Homepage,
              Weekly Stock Ledger, and Licences page.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/pharmacy-demo/stock"
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors"
          >
            View Live Site
          </Link>
          <button
            type="button"
            onClick={stampWeeklyRefresh}
            className="px-3.5 py-2 rounded-xl bg-[#007A53] hover:bg-[#006242] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <CalendarClock className="w-3.5 h-3.5" />
            Stamp Week Updated
          </button>
          <button
            type="button"
            onClick={handleLock}
            className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Lock
          </button>
        </div>
      </section>

      {/* Mobile-Friendly Management Tab Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {[
          {
            id: "stock" as const,
            label: `Manage Stock (${store.medicines.length})`,
            icon: Package,
          },
          {
            id: "add" as const,
            label: "Add Medicine",
            icon: Plus,
          },
          {
            id: "compliance" as const,
            label: "Pharmacist & Licences",
            icon: UserCheck,
          },
          {
            id: "settings" as const,
            label: "Store & Location",
            icon: Settings,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold border inline-flex items-center gap-2 cursor-pointer transition-all ${
                active
                  ? "bg-[#007A53] text-white border-[#007A53] shadow-xs"
                  : "bg-white text-slate-700 border-slate-200 hover:border-[#007A53]"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ================================================================== */}
      {/* TAB 1: LIVE WEEKLY STOCK & PTR / PTC MANAGER                       */}
      {/* ================================================================== */}
      {activeTab === "stock" && (
        <section className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={stockSearch}
                onChange={(e) => setStockSearch(e.target.value)}
                placeholder="Search medicine to edit qty or PTR/PTC..."
                className="w-full bg-slate-100 focus:bg-white border border-slate-200 focus:border-[#007A53] rounded-xl pl-10 pr-3 py-2 text-sm focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 text-xs">
              <span className="text-slate-500 font-mono">
                {store.weekStamp}
              </span>
              <button
                type="button"
                onClick={() => setActiveTab("add")}
                className="px-3.5 py-2 rounded-xl bg-[#007A53] text-white font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> Add New
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {filteredStock.map((med) => (
              <div
                key={med.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {med.id}
                    </span>
                    <span className="text-sm sm:text-base font-bold text-slate-950">
                      {med.brandName}
                    </span>
                    <span className="text-xs text-slate-500">
                      · {med.manufacturer}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-[#007A53]">
                    {med.genericName} ({med.packSize})
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-slate-600 pt-0.5">
                    <span>PTR: ₹{med.ptr.toFixed(2)}</span>
                    <span className="font-bold text-[#007A53]">
                      PTC: ₹{med.ptc.toFixed(2)}
                    </span>
                    <span className="font-bold text-slate-900">
                      MRP: ₹{med.mrp.toFixed(2)}
                    </span>
                    <span className="text-slate-400">
                      Batch: {med.batchNo} · Exp: {med.expiry}
                    </span>
                  </div>
                </div>

                {/* Quick Controls */}
                <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                  {/* Qty Stepper */}
                  <div className="inline-flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => adjustQty(med.id, -10)}
                      className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:border-slate-400 flex items-center justify-center cursor-pointer"
                      title="Decrease by 10"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-12 text-center font-mono text-xs font-bold text-slate-950">
                      {med.weeklyQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustQty(med.id, 10)}
                      className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:border-[#007A53] flex items-center justify-center cursor-pointer"
                      title="Increase by 10"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setOutOfStock(med.id)}
                      className="px-2.5 py-2 rounded-xl border border-slate-200 hover:border-amber-400 text-[11px] font-semibold text-slate-600 cursor-pointer"
                    >
                      Set 0
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingMed({ ...med })}
                      className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#007A53] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMedicine(med.id, med.brandName)}
                      className="p-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                      title="Remove medicine"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ================================================================== */}
      {/* TAB 2: ADD NEW MEDICINE (WITH GENERIC, MANUFACTURER, PTR & PTC)    */}
      {/* ================================================================== */}
      {activeTab === "add" && (
        <form
          onSubmit={handleAddMedicine}
          className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 max-w-3xl space-y-5 shadow-2xs"
        >
          <div>
            <h2 className="text-xl font-bold text-slate-950">
              Add Medicine to Weekly Stock
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Immediately appears on the Homepage and full Weekly Stock Ledger
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Brand Name *
              </label>
              <input
                type="text"
                required
                value={newBrand}
                onChange={(e) => setNewBrand(e.target.value)}
                placeholder="e.g. Shelcal 500"
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#007A53] focus:bg-white rounded-xl px-4 py-2.5 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Manufacturer / Company *
              </label>
              <input
                type="text"
                required
                value={newManufacturer}
                onChange={(e) => setNewManufacturer(e.target.value)}
                placeholder="e.g. Torrent Pharmaceuticals"
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#007A53] focus:bg-white rounded-xl px-4 py-2.5 text-sm focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Generic Composition (Salt Name) *
            </label>
            <input
              type="text"
              required
              value={newGeneric}
              onChange={(e) => setNewGeneric(e.target.value)}
              placeholder="e.g. Elemental Calcium 500mg + Vitamin D3 250 IU"
              className="w-full bg-slate-50 border border-slate-200 focus:border-[#007A53] focus:bg-white rounded-xl px-4 py-2.5 text-sm focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Category
              </label>
              <select
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as MedicineCategory)
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Drug Schedule
              </label>
              <select
                value={newSchedule}
                onChange={(e) =>
                  setNewSchedule(
                    e.target.value as PharmacyMedicine["schedule"]
                  )
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
              >
                {SCHEDULE_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Pack Size
              </label>
              <input
                type="text"
                value={newPack}
                onChange={(e) => setNewPack(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>
          </div>

          {/* Pricing & Weekly Quantity */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                PTR (₹)
              </label>
              <input
                type="number"
                step="0.01"
                value={newPtr}
                onChange={(e) => setNewPtr(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:border-[#007A53]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#007A53] mb-1.5">
                PTC / Hospital (₹)
              </label>
              <input
                type="number"
                step="0.01"
                value={newPtc}
                onChange={(e) => setNewPtc(e.target.value)}
                className="w-full bg-emerald-50/70 border border-emerald-200 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-[#007A53] focus:outline-none focus:border-[#007A53]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Retail MRP (₹)
              </label>
              <input
                type="number"
                step="0.01"
                value={newMrp}
                onChange={(e) => setNewMrp(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold focus:outline-none focus:border-[#007A53]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Weekly Qty
              </label>
              <input
                type="number"
                value={newQty}
                onChange={(e) => setNewQty(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:border-[#007A53]"
              />
            </div>
          </div>

          {/* Batch, Expiry, Storage */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Batch Number
              </label>
              <input
                type="text"
                value={newBatch}
                onChange={(e) => setNewBatch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Expiry Date
              </label>
              <input
                type="text"
                value={newExpiry}
                onChange={(e) => setNewExpiry(e.target.value)}
                placeholder="e.g. Nov 2028"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Storage Condition
              </label>
              <input
                type="text"
                value={newStorage}
                onChange={(e) => setNewStorage(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-sky-900 cursor-pointer">
            <input
              type="checkbox"
              checked={newColdChain}
              onChange={(e) => setNewColdChain(e.target.checked)}
              className="w-4 h-4 accent-[#007A53]"
            />
            Requires 2°C – 8°C Cold-Chain Refrigeration (Insulin / Vaccine /
            Biological)
          </label>

          <button
            type="submit"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#007A53] hover:bg-[#006242] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            Publish Medicine to Weekly Stock
          </button>
        </form>
      )}

      {/* ================================================================== */}
      {/* TAB 3: PHARMACIST PHOTO, REGISTRATION & DRUG LICENCES EDITOR       */}
      {/* ================================================================== */}
      {activeTab === "compliance" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Pharmacist Credentials & Photo Upload */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-6 space-y-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-950 inline-flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-[#007A53]" />
                Registered Pharmacist Details
              </h2>
              <span className="text-[11px] font-semibold text-[#007A53]">
                Auto-Saves Live
              </span>
            </div>

            {/* Pharmacist Photo Preview & Device Upload */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="w-20 h-24 rounded-xl overflow-hidden border border-slate-200 bg-white shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={store.pharmacist.photo}
                  alt={store.pharmacist.name}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.dataset.fb === "1") return;
                    img.dataset.fb = "1";
                    img.src = PHARMACY_MEDIA.pharmacistFallback;
                  }}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div className="space-y-2 flex-1">
                <div className="text-xs font-bold text-slate-900">
                  Pharmacist Official Photograph
                </div>
                <p className="text-[11px] text-slate-500">
                  Upload from phone gallery or computer (auto-resized for fast
                  loading).
                </p>
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#007A53] hover:bg-[#006242] text-white text-xs font-bold cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  Upload New Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Pharmacist Full Name
                </label>
                <input
                  type="text"
                  value={store.pharmacist.name}
                  onChange={(e) =>
                    commit({
                      ...store,
                      pharmacist: { ...store.pharmacist, name: e.target.value },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Registration Number
                </label>
                <input
                  type="text"
                  value={store.pharmacist.regNumber}
                  onChange={(e) =>
                    commit({
                      ...store,
                      pharmacist: {
                        ...store.pharmacist,
                        regNumber: e.target.value,
                      },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Qualification
                </label>
                <input
                  type="text"
                  value={store.pharmacist.qualification}
                  onChange={(e) =>
                    commit({
                      ...store,
                      pharmacist: {
                        ...store.pharmacist,
                        qualification: e.target.value,
                      },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Valid Until
                </label>
                <input
                  type="text"
                  value={store.pharmacist.validThru}
                  onChange={(e) =>
                    commit({
                      ...store,
                      pharmacist: {
                        ...store.pharmacist,
                        validThru: e.target.value,
                      },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  State Pharmacy Council
                </label>
                <input
                  type="text"
                  value={store.pharmacist.council}
                  onChange={(e) =>
                    commit({
                      ...store,
                      pharmacist: {
                        ...store.pharmacist,
                        council: e.target.value,
                      },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            {/* Evening Shift Reliever */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Evening / Reliever Pharmacist
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={store.pharmacist.relieverName}
                  onChange={(e) =>
                    commit({
                      ...store,
                      pharmacist: {
                        ...store.pharmacist,
                        relieverName: e.target.value,
                      },
                    })
                  }
                  placeholder="Reliever Name"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs"
                />
                <input
                  type="text"
                  value={store.pharmacist.relieverReg}
                  onChange={(e) =>
                    commit({
                      ...store,
                      pharmacist: {
                        ...store.pharmacist,
                        relieverReg: e.target.value,
                      },
                    })
                  }
                  placeholder="Reliever Reg. No."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* Drug Licences Editor */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-6 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-950 inline-flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#007A53]" />
                Pharmacy Drug Licences
              </h2>
              <button
                type="button"
                onClick={() => setShowAddLicence((v) => !v)}
                className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#007A53] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                Add Licence
              </button>
            </div>

            {showAddLicence && (
              <form
                onSubmit={handleAddLicence}
                className="rounded-2xl bg-emerald-50/60 border border-emerald-200 p-4 space-y-3"
              >
                <div className="text-xs font-bold text-[#007A53]">
                  New Statutory Licence Entry
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={licForm}
                    onChange={(e) => setLicForm(e.target.value)}
                    placeholder="Form (e.g. Form 20C)"
                    className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono"
                  />
                  <input
                    type="text"
                    required
                    value={licNumber}
                    onChange={(e) => setLicNumber(e.target.value)}
                    placeholder="Licence Number *"
                    className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono"
                  />
                  <input
                    type="text"
                    value={licTitle}
                    onChange={(e) => setLicTitle(e.target.value)}
                    placeholder="Title / Scope"
                    className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={licValidUntil}
                    onChange={(e) => setLicValidUntil(e.target.value)}
                    placeholder="Valid Until"
                    className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono"
                  />
                </div>
                <input
                  type="text"
                  value={licAuthority}
                  onChange={(e) => setLicAuthority(e.target.value)}
                  placeholder="Issuing Authority"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddLicence(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-[#007A53] text-white text-xs font-bold cursor-pointer"
                  >
                    Save Licence
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {store.licences.map((lic) => (
                <div
                  key={lic.id}
                  className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#007A53] bg-white border border-slate-200 px-2.5 py-0.5 rounded-lg">
                      {lic.form}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeLicence(lic.id)}
                      className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                      title="Delete licence"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                        Licence Number
                      </label>
                      <input
                        type="text"
                        value={lic.number}
                        onChange={(e) =>
                          updateLicenceField(lic.id, "number", e.target.value)
                        }
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                        Valid Until
                      </label>
                      <input
                        type="text"
                        value={lic.validUntil}
                        onChange={(e) =>
                          updateLicenceField(
                            lic.id,
                            "validUntil",
                            e.target.value
                          )
                        }
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                      Description
                    </label>
                    <input
                      type="text"
                      value={lic.title}
                      onChange={(e) =>
                        updateLicenceField(lic.id, "title", e.target.value)
                      }
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 4: STORE PROFILE, HOSPITAL MODE & LOCATION SETTINGS            */}
      {/* ================================================================== */}
      {activeTab === "settings" && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 max-w-3xl space-y-5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-slate-950">
                Pharmacy Details & Location Settings
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                All fields update live across the Homepage, Header, Map, and
                Licences page
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#007A53]">
              <Check className="w-3.5 h-3.5" /> Auto-Saved
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Pharmacy Name
              </label>
              <input
                type="text"
                value={store.pharmacyName}
                onChange={(e) =>
                  commit({ ...store, pharmacyName: e.target.value })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Pharmacy Classification
              </label>
              <select
                value={store.pharmacyType}
                onChange={(e) => {
                  const val = e.target
                    .value as PharmacyStoreState["pharmacyType"];
                  commit({
                    ...store,
                    pharmacyType: val,
                    isHospitalPharmacy: val !== "Retail Pharmacy",
                  });
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
              >
                <option value="Retail & Hospital Pharmacy">
                  Retail & Hospital Pharmacy
                </option>
                <option value="Hospital Pharmacy">Hospital Pharmacy</option>
                <option value="Retail Pharmacy">Retail Pharmacy</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Display Phone Number
              </label>
              <input
                type="text"
                value={store.phoneDisplay}
                onChange={(e) =>
                  commit({
                    ...store,
                    phoneDisplay: e.target.value,
                    phoneDigits: e.target.value.replace(/\D/g, "") || "910000000000",
                  })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Opening Hours
              </label>
              <input
                type="text"
                value={store.hours}
                onChange={(e) => commit({ ...store, hours: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                GSTIN
              </label>
              <input
                type="text"
                value={store.gstin}
                onChange={(e) => commit({ ...store, gstin: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Cold-Chain Fridge Log (2°C – 8°C)
              </label>
              <input
                type="text"
                value={store.coldChainTemp}
                onChange={(e) =>
                  commit({ ...store, coldChainTemp: e.target.value })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Full Store Address
            </label>
            <input
              type="text"
              value={store.address}
              onChange={(e) => commit({ ...store, address: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Nearby Landmark
              </label>
              <input
                type="text"
                value={store.landmark}
                onChange={(e) => commit({ ...store, landmark: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Google Maps Search Location
              </label>
              <input
                type="text"
                value={store.mapsQuery}
                onChange={(e) =>
                  commit({ ...store, mapsQuery: e.target.value })
                }
                placeholder="City, Area, State"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <label className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 cursor-pointer">
            <input
              type="checkbox"
              checked={store.isHospitalPharmacy}
              onChange={(e) =>
                commit(
                  { ...store, isHospitalPharmacy: e.target.checked },
                  e.target.checked
                    ? "Hospital PTR & PTC columns enabled by default"
                    : "Switched default view to Retail MRP"
                )
              }
              className="mt-0.5 w-4 h-4 accent-[#007A53]"
            />
            <div>
              <div className="text-xs sm:text-sm font-bold text-slate-900">
                Enable Hospital Pharmacy Mode (Default PTR & PTC View)
              </div>
              <div className="text-xs text-slate-600 mt-0.5">
                Displays Generic Name, PTR & PTC rates by default on the
                public Homepage and Weekly Stock page as applicable for hospital
                pharmacies.
              </div>
            </div>
          </label>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              Need to restore the original example records?
            </span>
            <button
              type="button"
              onClick={() =>
                commit(DEFAULT_PHARMACY_STATE, "All pharmacy demo data reset")
              }
              className="px-4 py-2 rounded-xl border border-slate-300 hover:border-slate-500 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* MODAL: INLINE MEDICINE EDITOR (PTR / PTC / MRP / BATCH / EXPIRY)   */}
      {/* ================================================================== */}
      {editingMed && (
        <div
          onClick={() => setEditingMed(null)}
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
        >
          <form
            onSubmit={saveEditedMedicine}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl p-6 space-y-4 shadow-2xl max-h-[90dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-950">
                  Edit Medicine Details
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  {editingMed.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingMed(null)}
                className="p-2 rounded-full bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Brand Name
                </label>
                <input
                  type="text"
                  required
                  value={editingMed.brandName}
                  onChange={(e) =>
                    setEditingMed({ ...editingMed, brandName: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Manufacturer
                </label>
                <input
                  type="text"
                  value={editingMed.manufacturer}
                  onChange={(e) =>
                    setEditingMed({
                      ...editingMed,
                      manufacturer: e.target.value,
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Generic Salt Composition
              </label>
              <input
                type="text"
                required
                value={editingMed.genericName}
                onChange={(e) =>
                  setEditingMed({ ...editingMed, genericName: e.target.value })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                  PTR (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={editingMed.ptr}
                  onChange={(e) =>
                    setEditingMed({
                      ...editingMed,
                      ptr: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-[#007A53] mb-1">
                  PTC (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={editingMed.ptc}
                  onChange={(e) =>
                    setEditingMed({
                      ...editingMed,
                      ptc: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full bg-emerald-50 border border-emerald-200 rounded-xl px-2.5 py-2 text-xs font-mono font-bold text-[#007A53]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                  MRP (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={editingMed.mrp}
                  onChange={(e) =>
                    setEditingMed({
                      ...editingMed,
                      mrp: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                  Weekly Qty
                </label>
                <input
                  type="number"
                  value={editingMed.weeklyQty}
                  onChange={(e) =>
                    setEditingMed({
                      ...editingMed,
                      weeklyQty: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-mono font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Batch Number
                </label>
                <input
                  type="text"
                  value={editingMed.batchNo}
                  onChange={(e) =>
                    setEditingMed({ ...editingMed, batchNo: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Expiry Date
                </label>
                <input
                  type="text"
                  value={editingMed.expiry}
                  onChange={(e) =>
                    setEditingMed({ ...editingMed, expiry: e.target.value })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingMed(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#007A53] hover:bg-[#006242] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}