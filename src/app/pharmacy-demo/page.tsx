// src/app/pharmacy-demo/page.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  ExternalLink,
  FileCheck2,
  FileText,
  HeartPulse,
  Lock,
  MapPin,
  MessageCircle,
  Navigation,
  Package,
  Phone,
  Pill,
  Snowflake,
  Syringe,
  Thermometer,
  Upload,
  UserCheck,
  X,
} from "lucide-react";
import {
  DEFAULT_PHARMACY_STATE,
  PHARMACY_MEDIA,
  PHARMACY_UPDATE_EVENT,
  PharmacyLicence,
  PharmacyMedicine,
  PharmacyStoreState,
  buildPharmacyWhatsAppUrl,
  loadPharmacyState,
} from "@/lib/pharmacyStore";

const CATEGORY_CARDS = [
  {
    name: "Antibiotics",
    icon: Pill,
    bg: "bg-emerald-50",
    color: "text-emerald-700",
  },
  {
    name: "Heart & BP",
    icon: HeartPulse,
    bg: "bg-rose-50",
    color: "text-rose-600",
  },
  {
    name: "Diabetes Care",
    icon: Activity,
    bg: "bg-sky-50",
    color: "text-sky-700",
  },
  {
    name: "Fever & Pain",
    icon: Thermometer,
    bg: "bg-amber-50",
    color: "text-amber-700",
  },
  {
    name: "Hospital / IV",
    icon: Syringe,
    bg: "bg-indigo-50",
    color: "text-indigo-700",
  },
  {
    name: "Cold-Chain",
    icon: Snowflake,
    bg: "bg-cyan-50",
    color: "text-cyan-700",
  },
] as const;

const MANUFACTURERS = [
  "Sun Pharmaceutical",
  "Cipla",
  "GSK",
  "Sanofi",
  "Glenmark",
  "Micro Labs",
  "USV",
  "Alkem",
] as const;

export default function PharmacyHomePage() {
  const [store, setStore] = useState<PharmacyStoreState>(
    DEFAULT_PHARMACY_STATE
  );
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [hospitalPricing, setHospitalPricing] = useState<boolean>(true);
  const [inspectMed, setInspectMed] = useState<PharmacyMedicine | null>(null);
  const [inspectLicence, setInspectLicence] = useState<PharmacyLicence | null>(
    null
  );

  useEffect(() => {
    const sync = () => {
      const loaded = loadPharmacyState();
      setStore(loaded);
      setHospitalPricing(loaded.isHospitalPharmacy);
    };
    sync();
    window.addEventListener(PHARMACY_UPDATE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PHARMACY_UPDATE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const featuredStock = useMemo(() => {
    const filtered = store.medicines.filter((m) => {
      if (activeCategory === "Cold-Chain") return m.coldChain;
      if (activeCategory !== "All") return m.category === activeCategory;
      return true;
    });
    return filtered.slice(0, 6);
  }, [store.medicines, activeCategory]);

  const openWhatsAppRx = (medicine?: PharmacyMedicine) => {
    const text = medicine
      ? `Namaste ${store.pharmacyName}, please confirm availability for ${medicine.brandName} (${medicine.genericName}) — ${medicine.packSize}. I have the prescription ready.`
      : `Namaste ${store.pharmacyName}, I would like to share my doctor's prescription to check medicine availability and bill estimate.`;
    window.open(
      buildPharmacyWhatsAppUrl(store, text),
      "_blank",
      "noopener,noreferrer"
    );
  };

  const telHref = `tel:+${store.phoneDigits.replace(/\D/g, "")}`;
  const mapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    store.mapsQuery
  )}&t=&z=13&ie=UTF8&iwloc=&output=embed`;
  const mapsExternalUrl = `https://maps.google.com/?q=${encodeURIComponent(
    store.mapsQuery
  )}`;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12 py-4 sm:py-8">
      {/* ================================================================= */}
      {/* 1. STOREFRONT HERO BANNER                                         */}
      {/* ================================================================= */}
      <section className="rounded-3xl overflow-hidden bg-gradient-to-br from-[#006847] via-[#007A53] to-[#0B8E67] text-white shadow-md">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-[11px] sm:text-xs font-semibold text-emerald-50">
              <span className="w-2 h-2 rounded-full bg-emerald-300" />
              Open Now · {store.pharmacyType}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1]">
              Genuine Medicines.
              <br />
              Transparent Weekly Stock &amp; Rates.
            </h1>

            <p className="text-sm sm:text-base text-emerald-50/90 max-w-xl leading-relaxed">
              Check this week&apos;s available brands, generic compositions, and
              hospital PTR/PTC rates—or send your prescription directly to our
              registered pharmacist on WhatsApp.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={() => openWhatsAppRx()}
                className="px-6 py-3.5 rounded-xl bg-white hover:bg-emerald-50 text-[#006644] text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
              >
                <Upload className="w-4 h-4" />
                Send Prescription on WhatsApp
              </button>

              <Link
                href="/pharmacy-demo/stock"
                className="px-6 py-3.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                Open Full Weekly Stock
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-emerald-100/90">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                Pharmacist On Duty
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                2°C–8°C Cold-Chain
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                Public Drug Licences &amp; PTR/PTC
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 relative h-52 sm:h-64 lg:h-full min-h-[220px] bg-emerald-950/30">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={PHARMACY_MEDIA.heroBanner}
              alt={`${store.pharmacyName} medicine shelves`}
              onError={(e) => {
                const img = e.currentTarget;
                if (img.dataset.fb === "1") return;
                img.dataset.fb = "1";
                img.src = PHARMACY_MEDIA.heroFallback;
              }}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#005238]/75 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#0B8E67] lg:via-transparent lg:to-transparent" />

            {/* On-Duty Pharmacist Quick Card */}
            <Link
              href="/pharmacy-demo/licensing"
              className="absolute bottom-3.5 left-3.5 right-3.5 sm:left-4 sm:right-4 rounded-2xl bg-white/95 backdrop-blur-md p-3 flex items-center justify-between gap-3 text-slate-900 shadow-lg hover:bg-white transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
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
                <div className="min-w-0 leading-tight">
                  <div className="text-xs font-bold text-slate-950 truncate">
                    {store.pharmacist.name}
                  </div>
                  <div className="text-[11px] text-[#007A53] font-medium truncate">
                    Reg. Pharmacist · {store.pharmacist.regNumber}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </Link>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. MOBILE-FIRST QUICK ACTION SHORTCUTS                            */}
      {/* ================================================================= */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => openWhatsAppRx()}
          className="bg-white hover:border-[#007A53] border border-slate-200/90 rounded-2xl p-4 text-left flex items-center gap-3 shadow-2xs transition-all cursor-pointer"
        >
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#007A53] flex items-center justify-center shrink-0">
            <MessageCircle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold text-slate-950 truncate">
              Order via Rx
            </div>
            <div className="text-[11px] text-slate-500 truncate">
              WhatsApp counter
            </div>
          </div>
        </button>

        <Link
          href="/pharmacy-demo/stock"
          className="bg-white hover:border-[#007A53] border border-slate-200/90 rounded-2xl p-4 text-left flex items-center gap-3 shadow-2xs transition-all"
        >
          <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold text-slate-950 truncate">
              Weekly Stock
            </div>
            <div className="text-[11px] text-slate-500 truncate">
              {store.medicines.length} medicines
            </div>
          </div>
        </Link>

        <Link
          href="/pharmacy-demo/stock?view=hospital"
          className="bg-white hover:border-[#007A53] border border-slate-200/90 rounded-2xl p-4 text-left flex items-center gap-3 shadow-2xs transition-all"
        >
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold text-slate-950 truncate">
              PTR &amp; PTC Rates
            </div>
            <div className="text-[11px] text-slate-500 truncate">
              Hospital pricing
            </div>
          </div>
        </Link>

        <Link
          href="/pharmacy-demo/licensing"
          className="bg-white hover:border-[#007A53] border border-slate-200/90 rounded-2xl p-4 text-left flex items-center gap-3 shadow-2xs transition-all"
        >
          <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold text-slate-950 truncate">
              Drug Licences
            </div>
            <div className="text-[11px] text-slate-500 truncate">
              Form 20, 21 &amp; ID
            </div>
          </div>
        </Link>
      </section>

      {/* ================================================================= */}
      {/* 3. BROWSE BY HEALTH CATEGORY                                      */}
      {/* ================================================================= */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-2xl font-bold text-slate-950">
              Browse by Health Category
            </h2>
            <p className="text-xs text-slate-500">
              Tap a category to filter featured weekly stock below
            </p>
          </div>
          {activeCategory !== "All" && (
            <button
              type="button"
              onClick={() => setActiveCategory("All")}
              className="text-xs font-semibold text-[#007A53] hover:underline cursor-pointer"
            >
              Show All
            </button>
          )}
        </div>

        <div className="flex sm:grid sm:grid-cols-3 lg:grid-cols-6 gap-3 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORY_CARDS.map((cat) => {
            const Icon = cat.icon;
            const selected = activeCategory === cat.name;
            const count = store.medicines.filter((m) =>
              cat.name === "Cold-Chain" ? m.coldChain : m.category === cat.name
            ).length;

            return (
              <button
                key={cat.name}
                type="button"
                onClick={() =>
                  setActiveCategory(selected ? "All" : cat.name)
                }
                className={`shrink-0 w-32 sm:w-auto rounded-2xl p-4 border text-left transition-all cursor-pointer flex flex-col gap-3 ${
                  selected
                    ? "bg-[#007A53] text-white border-[#007A53] shadow-sm"
                    : "bg-white border-slate-200/90 hover:border-[#007A53]/50 text-slate-900"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    selected
                      ? "bg-white/20 text-white"
                      : `${cat.bg} ${cat.color}`
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold leading-snug">
                    {cat.name}
                  </div>
                  <div
                    className={`text-[11px] mt-0.5 ${
                      selected ? "text-emerald-100" : "text-slate-500"
                    }`}
                  >
                    {count} {count === 1 ? "item" : "items"}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. FEATURED WEEKLY STOCK SHOWCASE                                 */}
      {/* ================================================================= */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#007A53]">
              {store.weekStamp}
            </div>
            <h2 className="text-lg sm:text-2xl font-bold text-slate-950 mt-0.5">
              {activeCategory === "All"
                ? "This Week's Available Medicines"
                : `${activeCategory} — Weekly Stock`}
            </h2>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <div className="inline-flex p-0.5 rounded-xl bg-slate-200/80 border border-slate-200">
              <button
                type="button"
                onClick={() => setHospitalPricing(false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  !hospitalPricing
                    ? "bg-white text-slate-950 shadow-2xs"
                    : "text-slate-600"
                }`}
              >
                Retail MRP
              </button>
              <button
                type="button"
                onClick={() => setHospitalPricing(true)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  hospitalPricing
                    ? "bg-[#007A53] text-white shadow-2xs"
                    : "text-slate-600"
                }`}
              >
                Hospital (PTR / PTC)
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {featuredStock.map((med) => {
            const outOfStock = med.weeklyQty <= 0;
            const isLow = med.weeklyQty > 0 && med.weeklyQty <= 20;

            return (
              <div
                key={med.id}
                className="bg-white rounded-2xl border border-slate-200/90 hover:border-[#007A53]/50 hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
              >
                <div
                  onClick={() => setInspectMed(med)}
                  className="p-4 sm:p-5 space-y-3 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-semibold text-slate-700">
                        {med.schedule}
                      </span>
                      {med.coldChain && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 text-[10px] font-semibold">
                          <Snowflake className="w-3 h-3" /> 2–8°C
                        </span>
                      )}
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        outOfStock
                          ? "bg-slate-100 text-slate-600"
                          : isLow
                          ? "bg-amber-50 text-amber-800"
                          : "bg-emerald-50 text-[#007A53]"
                      }`}
                    >
                      {outOfStock
                        ? "Restocking"
                        : isLow
                        ? `Low Stock (${med.weeklyQty})`
                        : `In Stock (${med.weeklyQty})`}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-950 leading-snug">
                      {med.brandName}
                    </h3>
                    <p className="text-xs font-medium text-[#007A53] mt-0.5">
                      {med.genericName}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                    <span className="inline-flex items-center gap-1 truncate">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{med.manufacturer}</span>
                    </span>
                    <span className="shrink-0 ml-2">{med.packSize}</span>
                  </div>
                </div>

                <div className="px-4 sm:px-5 py-3.5 bg-slate-50/90 border-t border-slate-100 flex items-center justify-between gap-3">
                  {hospitalPricing ? (
                    <div className="flex items-center gap-3 text-xs font-mono">
                      <div>
                        <div className="text-[9px] text-slate-400 font-sans">
                          PTR
                        </div>
                        <div className="font-semibold text-slate-800">
                          ₹{med.ptr.toFixed(2)}
                        </div>
                      </div>
                      <div className="h-5 w-px bg-slate-200" />
                      <div>
                        <div className="text-[9px] text-[#007A53] font-sans font-semibold">
                          PTC
                        </div>
                        <div className="font-bold text-[#007A53]">
                          ₹{med.ptc.toFixed(2)}
                        </div>
                      </div>
                      <div className="h-5 w-px bg-slate-200" />
                      <div>
                        <div className="text-[9px] text-slate-400 font-sans">
                          MRP
                        </div>
                        <div className="font-bold text-slate-950">
                          ₹{med.mrp.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="text-[10px] text-slate-500">
                        Retail MRP
                      </div>
                      <div className="text-base font-bold text-slate-950 font-mono leading-tight">
                        ₹{med.mrp.toFixed(2)}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setInspectMed(med)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-slate-400 text-xs font-semibold text-slate-700 cursor-pointer transition-colors"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => openWhatsAppRx(med)}
                      className="px-3 py-1.5 rounded-lg bg-[#007A53] hover:bg-[#006242] text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Enquire
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Link to Full Weekly Stock Ledger */}
        <div className="bg-white rounded-2xl border border-slate-200/90 px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-600">
            Showing {featuredStock.length} featured medicines. View the complete
            searchable weekly stock register with Generic Salt, Manufacturer,
            PTR, PTC &amp; printable inspection list.
          </div>
          <Link
            href="/pharmacy-demo/stock"
            className="self-start sm:self-auto px-4 py-2 rounded-xl bg-[#007A53] hover:bg-[#006242] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors shrink-0"
          >
            View All {store.medicines.length} Medicines
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 5. TRUSTED MANUFACTURERS WE STOCK                                 */}
      {/* ================================================================= */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-bold text-slate-950">
            Trusted Manufacturers &amp; Brands We Stock
          </h2>
          <span className="text-xs text-slate-500">
            Tap a manufacturer to filter weekly stock
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {MANUFACTURERS.map((maker) => (
            <Link
              key={maker}
              href={`/pharmacy-demo/stock?q=${encodeURIComponent(maker)}`}
              className="py-3 px-2 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200/80 hover:border-emerald-300 text-xs font-bold text-slate-700 hover:text-[#007A53] text-center transition-colors"
            >
              {maker.replace(" Pharmaceutical", " Pharma")}
            </Link>
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 6. REGISTERED PHARMACIST & STATUTORY LICENCES (PUBLIC DISCLOSURE) */}
      {/* ================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Registered Pharmacist Card */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#007A53]">
              <UserCheck className="w-4 h-4" />
              Registered Pharmacist Supervision
            </div>
            <Link
              href="/pharmacy-demo/licensing"
              className="text-xs font-semibold text-[#007A53] hover:underline"
            >
              Full Registry →
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row items-start gap-5">
            <div className="w-24 h-28 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={store.pharmacist.photo}
                alt={`Registered Pharmacist ${store.pharmacist.name}`}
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
              <div>
                <h3 className="text-lg font-bold text-slate-950 flex items-center gap-1.5">
                  {store.pharmacist.name}
                  <BadgeCheck className="w-4 h-4 text-[#007A53]" />
                </h3>
                <p className="text-xs text-slate-600">
                  {store.pharmacist.qualification}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <span className="text-slate-500">Reg. No: </span>
                  <strong className="font-mono text-slate-950">
                    {store.pharmacist.regNumber}
                  </strong>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-emerald-50/70 border border-emerald-200/70 text-xs">
                  <span className="text-slate-600">Valid thru: </span>
                  <strong className="text-[#007A53]">
                    {store.pharmacist.validThru}
                  </strong>
                </div>
              </div>

              <p className="text-xs text-slate-500 pt-1">
                {store.pharmacist.council} · {store.pharmacist.shift}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 text-xs text-slate-600">
            <strong className="text-slate-900">Evening Counter:</strong>{" "}
            {store.pharmacist.relieverName} (Reg: {store.pharmacist.relieverReg}) ·{" "}
            {store.pharmacist.relieverShift}
          </div>
        </div>

        {/* Pharmacy Drug Licences Card */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#007A53]">
              <FileCheck2 className="w-4 h-4" />
              Public Pharmacy Drug Licences
            </div>
            <Link
              href="/pharmacy-demo/licensing"
              className="text-xs font-semibold text-[#007A53] hover:underline"
            >
              View Certificates →
            </Link>
          </div>

          <div className="space-y-2.5">
            {store.licences.map((lic) => (
              <button
                key={lic.id}
                type="button"
                onClick={() => setInspectLicence(lic)}
                className="w-full text-left p-3.5 rounded-2xl bg-slate-50 hover:bg-emerald-50/60 border border-slate-200/80 hover:border-[#007A53]/50 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-mono font-bold text-[#007A53]">
                      {lic.form}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-900 truncate">
                      {lic.number}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 mt-1 truncate">
                    {lic.title}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#007A53] shrink-0" />
              </button>
            ))}
          </div>

          <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
            <span>GSTIN: {store.gstin}</span>
            <span className="font-semibold text-[#007A53]">
              Cold-Chain: {store.coldChainTemp}
            </span>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 7. PRESCRIPTION ORDER BANNER                                      */}
      {/* ================================================================= */}
      <section className="rounded-3xl bg-[#EDF7F3] border border-emerald-200/80 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-bold uppercase tracking-wider text-[#007A53]">
            Skip the Counter Queue
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-950">
            Have a Doctor&apos;s Prescription?
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Send a clear photo of your prescription on WhatsApp. Our registered
            pharmacist verifies availability, shares the exact bill estimate,
            and keeps your medicines ready for fast pickup.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <button
            type="button"
            onClick={() => openWhatsAppRx()}
            className="px-6 py-3.5 rounded-xl bg-[#007A53] hover:bg-[#006242] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-xs"
          >
            <MessageCircle className="w-4 h-4" />
            Send Prescription on WhatsApp
          </button>
          <a
            href={telHref}
            className="px-5 py-3.5 rounded-xl bg-white border border-emerald-200 hover:border-[#007A53] text-slate-900 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Phone className="w-4 h-4 text-[#007A53]" />
            {store.phoneDisplay}
          </a>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 8. VISIT YOUR PHARMACY NAME — LOCATION, DIRECTIONS & MAP EMBED    */}
      {/* ================================================================= */}
      <section
        id="location"
        className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Store Address, Landmark, Timings & Staff Management Link */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#007A53]">
                  Store Location &amp; Directions
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 mt-1">
                  Visit {store.pharmacyName}
                </h2>
              </div>

              <div className="space-y-3 text-sm text-slate-600">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#007A53] shrink-0 mt-1" />
                  <div>
                    <div className="text-xs sm:text-sm font-medium text-slate-800 leading-relaxed">
                      {store.address}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Landmark: {store.landmark}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs sm:text-sm">
                  <Clock className="w-4 h-4 text-[#007A53] shrink-0" />
                  <span>{store.hours}</span>
                </div>

                <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold text-slate-900">
                  <Phone className="w-4 h-4 text-[#007A53] shrink-0" />
                  <a href={telHref} className="hover:text-[#007A53]">
                    {store.phoneDisplay} (Example)
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <a
                  href={mapsExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl bg-[#007A53] hover:bg-[#006242] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  Get Google Directions
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={telHref}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 hover:border-[#007A53] text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#007A53]" />
                  Call Store
                </a>
              </div>
            </div>

            {/* Staff Information Management Entry */}
            <Link
              href="/pharmacy-demo/manage"
              className="w-full p-3.5 rounded-2xl bg-amber-50/80 hover:bg-amber-100/70 border border-amber-200/90 flex items-center justify-between gap-3 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Lock className="w-4 h-4 text-amber-700 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-amber-950 truncate">
                    Information Management Facility (Staff Only)
                  </div>
                  <div className="text-[11px] text-amber-900/75 truncate">
                    Update weekly stock, PTR/PTC, pharmacist &amp; licences
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-amber-700 shrink-0" />
            </Link>
          </div>

          {/* Embedded Google Map */}
          <div className="lg:col-span-7 relative min-h-[300px] lg:min-h-[400px] bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200">
            <iframe
              title={`${store.pharmacyName} Location Map`}
              src={mapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full min-h-[300px] lg:min-h-[400px] border-0"
            />
            <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm border border-slate-200 rounded-xl px-3 py-1.5 text-[11px] font-semibold text-slate-700 shadow-sm">
              Example Map Pin — Replaced with your pharmacy&apos;s exact Google
              Maps location
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* MODAL: MEDICINE DETAILS (GENERIC, BATCH, EXPIRY, PTR / PTC / MRP) */}
      {/* ================================================================= */}
      {inspectMed && (
        <div
          onClick={() => setInspectMed(null)}
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-6 space-y-5 shadow-2xl max-h-[88dvh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-[#007A53] text-[11px] font-semibold">
                  {inspectMed.category} · {inspectMed.schedule}
                </span>
                <h3 className="text-xl font-bold text-slate-950 mt-1.5">
                  {inspectMed.brandName}
                </h3>
                <p className="text-xs text-slate-500">
                  {inspectMed.manufacturer} · {inspectMed.packSize}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectMed(null)}
                className="p-2 rounded-full bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
              <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">
                Generic Composition (Salt)
              </div>
              <div className="text-sm font-bold text-slate-950 mt-0.5">
                {inspectMed.genericName}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 font-mono text-center">
              <div className="rounded-xl border border-slate-200 p-3">
                <div className="text-[10px] font-sans text-slate-500">PTR</div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  ₹{inspectMed.ptr.toFixed(2)}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                <div className="text-[10px] font-sans font-semibold text-[#007A53]">
                  PTC (Hosp.)
                </div>
                <div className="text-sm font-bold text-[#007A53] mt-0.5">
                  ₹{inspectMed.ptc.toFixed(2)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <div className="text-[10px] font-sans text-slate-500">MRP</div>
                <div className="text-sm font-bold text-slate-950 mt-0.5">
                  ₹{inspectMed.mrp.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl px-4 text-xs">
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Weekly Available Qty</span>
                <span className="font-mono font-bold text-slate-900">
                  {inspectMed.weeklyQty} units
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Batch Number</span>
                <span className="font-mono font-semibold text-slate-900">
                  {inspectMed.batchNo}
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Expiry</span>
                <span className="font-mono font-semibold text-slate-900">
                  {inspectMed.expiry}
                </span>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <span className="text-slate-500">Storage</span>
                <span className="font-medium text-slate-900 text-right">
                  {inspectMed.storage}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openWhatsAppRx(inspectMed)}
              className="w-full py-3.5 rounded-xl bg-[#007A53] hover:bg-[#006242] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Enquire on WhatsApp
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL: STATUTORY LICENCE DETAILS                                  */}
      {/* ================================================================= */}
      {inspectLicence && (
        <div
          onClick={() => setInspectLicence(null)}
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-emerald-50 text-[#007A53] font-mono text-xs font-bold">
                  <FileText className="w-3.5 h-3.5" />
                  {inspectLicence.form} · ACTIVE
                </span>
                <h3 className="text-lg font-bold text-slate-950 mt-2">
                  {inspectLicence.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectLicence(null)}
                className="p-2 rounded-full bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {inspectLicence.scope}
            </p>

            <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 divide-y divide-slate-200/70 text-xs">
              <div className="py-2.5 flex justify-between gap-3">
                <span className="text-slate-500">Licence Number</span>
                <span className="font-mono font-bold text-slate-950">
                  {inspectLicence.number}
                </span>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <span className="text-slate-500">Valid Until</span>
                <span className="font-mono font-semibold text-[#007A53]">
                  {inspectLicence.validUntil}
                </span>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <span className="text-slate-500">Pharmacist</span>
                <span className="font-semibold text-slate-900">
                  {store.pharmacist.name}
                </span>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <span className="text-slate-500">Authority</span>
                <span className="text-slate-800 text-right">
                  {inspectLicence.authority}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}