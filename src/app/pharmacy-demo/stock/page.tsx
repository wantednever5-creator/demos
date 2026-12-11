// src/app/pharmacy-demo/stock/page.tsx
"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Building2,
  CalendarClock,
  Download,
  Lock,
  MessageCircle,
  Package,
  Printer,
  Search,
  Snowflake,
  X,
} from "lucide-react";
import {
  DEFAULT_PHARMACY_STATE,
  PHARMACY_UPDATE_EVENT,
  PharmacyMedicine,
  PharmacyStoreState,
  buildPharmacyWhatsAppUrl,
  loadPharmacyState,
} from "@/lib/pharmacyStore";

const STOCK_CATEGORIES = [
  "All",
  "Antibiotics",
  "Heart & BP",
  "Diabetes Care",
  "Fever & Pain",
  "Hospital / IV",
  "General Care",
  "Cold-Chain",
] as const;

function StockLedgerContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialView = searchParams.get("view");

  const [store, setStore] = useState<PharmacyStoreState>(
    DEFAULT_PHARMACY_STATE
  );
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<string>("All");
  const [manufacturer, setManufacturer] = useState<string>("All");
  const [availability, setAvailability] = useState<
    "All" | "In Stock" | "Low Stock" | "Restocking"
  >("All");
  const [hospitalView, setHospitalView] = useState<boolean>(
    initialView === "retail" ? false : true
  );
  const [inspectMed, setInspectMed] = useState<PharmacyMedicine | null>(null);

  useEffect(() => {
    const sync = () => {
      const loaded = loadPharmacyState();
      setStore(loaded);
      if (!initialView) {
        setHospitalView(loaded.isHospitalPharmacy);
      }
    };
    sync();
    window.addEventListener(PHARMACY_UPDATE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PHARMACY_UPDATE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [initialView]);

  useEffect(() => {
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  const manufacturers = useMemo(() => {
    const unique = Array.from(
      new Set(store.medicines.map((m) => m.manufacturer))
    ).sort();
    return ["All", ...unique];
  }, [store.medicines]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.medicines.filter((m) => {
      if (category === "Cold-Chain" && !m.coldChain) return false;
      if (
        category !== "All" &&
        category !== "Cold-Chain" &&
        m.category !== category
      ) {
        return false;
      }
      if (manufacturer !== "All" && m.manufacturer !== manufacturer) {
        return false;
      }
      if (availability === "In Stock" && m.weeklyQty <= 20) return false;
      if (
        availability === "Low Stock" &&
        (m.weeklyQty <= 0 || m.weeklyQty > 20)
      ) {
        return false;
      }
      if (availability === "Restocking" && m.weeklyQty > 0) return false;

      if (!q) return true;
      return (
        m.brandName.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q) ||
        m.batchNo.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q)
      );
    });
  }, [store.medicines, query, category, manufacturer, availability]);

  const stats = useMemo(() => {
    const total = store.medicines.length;
    const inStock = store.medicines.filter((m) => m.weeklyQty > 20).length;
    const lowStock = store.medicines.filter(
      (m) => m.weeklyQty > 0 && m.weeklyQty <= 20
    ).length;
    const restocking = store.medicines.filter((m) => m.weeklyQty <= 0).length;
    return { total, inStock, lowStock, restocking };
  }, [store.medicines]);

  const openWhatsAppEnquiry = (med: PharmacyMedicine) => {
    const msg = `Namaste ${store.pharmacyName}, please confirm stock availability for ${med.brandName} (${med.genericName}) — ${med.packSize} (Batch: ${med.batchNo}).`;
    window.open(
      buildPharmacyWhatsAppUrl(store, msg),
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleDownloadCsv = () => {
    const headers = [
      "SKU ID",
      "Brand Name",
      "Generic Composition",
      "Manufacturer",
      "Pack Size",
      "Category",
      "Schedule",
      "PTR (INR)",
      "PTC (INR)",
      "MRP (INR)",
      "Weekly Qty",
      "Batch No",
      "Expiry",
      "Storage",
    ];
    const rows = filtered.map((m) => [
      m.id,
      m.brandName,
      m.genericName,
      m.manufacturer,
      m.packSize,
      m.category,
      m.schedule,
      m.ptr.toFixed(2),
      m.ptc.toFixed(2),
      m.mrp.toFixed(2),
      String(m.weeklyQty),
      m.batchNo,
      m.expiry,
      m.storage,
    ]);
    const csv = [headers, ...rows]
      .map((cols) =>
        cols.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `weekly-pharmacy-stock.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6">
      {/* Header Banner */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 space-y-5 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#007A53]">
              <CalendarClock className="w-4 h-4" />
              {store.weekStamp}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-950">
              Weekly Medicine Stock & Pricing Ledger
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
              Public weekly inventory showing Brand Name, Generic Salt,
              Manufacturer, Batch/Expiry, Retail MRP, and applicable Hospital
              Pharmacy PTR & PTC disclosures.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-[#007A53] bg-white text-xs font-semibold text-slate-700 hover:text-[#007A53] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-[#007A53] bg-white text-xs font-semibold text-slate-700 hover:text-[#007A53] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Sheet
            </button>
            <Link
              href="/pharmacy-demo/manage"
              className="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100 text-xs font-bold text-amber-950 inline-flex items-center gap-1.5 transition-colors"
            >
              <Lock className="w-3.5 h-3.5 text-amber-700" />
              Update Stock (Staff)
            </Link>
          </div>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
            <div className="text-[11px] text-slate-500 font-medium">
              Total Weekly SKUs
            </div>
            <div className="text-xl font-bold font-mono text-slate-950 mt-0.5">
              {stats.total}
            </div>
          </div>
          <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 p-3.5">
            <div className="text-[11px] text-[#007A53] font-medium">
              Readily In Stock
            </div>
            <div className="text-xl font-bold font-mono text-[#007A53] mt-0.5">
              {stats.inStock}
            </div>
          </div>
          <div className="rounded-2xl bg-amber-50/70 border border-amber-200/80 p-3.5">
            <div className="text-[11px] text-amber-800 font-medium">
              Low Stock Alerts
            </div>
            <div className="text-xl font-bold font-mono text-amber-900 mt-0.5">
              {stats.lowStock}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
            <div className="text-[11px] text-slate-500 font-medium">
              Restocking Soon
            </div>
            <div className="text-xl font-bold font-mono text-slate-700 mt-0.5">
              {stats.restocking}
            </div>
          </div>
        </div>
      </section>

      {/* Search, Filters & Hospital View Switcher */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 space-y-4 shadow-2xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search generic salt, brand, manufacturer, batch..."
              className="w-full bg-slate-100/90 focus:bg-white border border-slate-200 focus:border-[#007A53] rounded-xl pl-10 pr-9 py-2.5 text-[15px] sm:text-sm text-slate-900 focus:outline-none transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Manufacturer Dropdown */}
          <div className="md:col-span-3">
            <select
              value={manufacturer}
              onChange={(e) => setManufacturer(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-[#007A53] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-800 focus:outline-none cursor-pointer"
            >
              {manufacturers.map((m) => (
                <option key={m} value={m}>
                  {m === "All" ? "All Manufacturers" : m}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="md:col-span-2">
            <select
              value={availability}
              onChange={(e) =>
                setAvailability(
                  e.target.value as
                    | "All"
                    | "In Stock"
                    | "Low Stock"
                    | "Restocking"
                )
              }
              className="w-full bg-slate-50 border border-slate-200 focus:border-[#007A53] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="All">All Stock Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Restocking">Restocking</option>
            </select>
          </div>

          {/* Retail vs Hospital PTR/PTC Toggle */}
          <div className="md:col-span-2 flex md:justify-end">
            <div className="w-full md:w-auto inline-flex p-0.5 rounded-xl bg-slate-200/80 border border-slate-200">
              <button
                type="button"
                onClick={() => setHospitalView(false)}
                className={`flex-1 md:flex-none px-2.5 py-2 rounded-lg text-[11px] font-semibold cursor-pointer transition-all ${
                  !hospitalView
                    ? "bg-white text-slate-950 shadow-2xs"
                    : "text-slate-600"
                }`}
              >
                MRP
              </button>
              <button
                type="button"
                onClick={() => setHospitalView(true)}
                className={`flex-1 md:flex-none px-2.5 py-2 rounded-lg text-[11px] font-semibold cursor-pointer transition-all ${
                  hospitalView
                    ? "bg-[#007A53] text-white shadow-2xs"
                    : "text-slate-600"
                }`}
              >
                PTR / PTC
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Scroll Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {STOCK_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  active
                    ? "bg-[#007A53] text-white border-[#007A53]"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:border-[#007A53]/50"
                }`}
              >
                {cat === "Cold-Chain" && (
                  <Snowflake
                    className={`w-3.5 h-3.5 ${
                      active ? "text-emerald-100" : "text-sky-600"
                    }`}
                  />
                )}
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Results Count & Hospital Pricing Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-600">
        <span className="font-semibold text-slate-800">
          Showing {filtered.length} of {store.medicines.length} medicines
        </span>
        {hospitalView && (
          <span>
            <strong className="text-slate-800">PTR:</strong> Price to Retailer ·{" "}
            <strong className="text-[#007A53]">PTC:</strong> Price to Chemist /
            Hospital Institutional Rate
          </span>
        )}
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-3">
          <Package className="w-8 h-8 text-slate-300 mx-auto" />
          <div className="text-sm font-bold text-slate-900">
            No matching medicines found
          </div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Try clearing your search or category filter, or contact the
            dispensing desk on WhatsApp to arrange special hospital orders.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All");
              setManufacturer("All");
              setAvailability("All");
            }}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <>
          {/* DESKTOP TABLE VIEW */}
          <div className="hidden md:block bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4">Brand & Generic Salt</th>
                    <th className="py-3.5 px-4">Manufacturer & Pack</th>
                    <th className="py-3.5 px-4">Batch / Expiry</th>
                    {hospitalView && (
                      <>
                        <th className="py-3.5 px-4 text-right">PTR (₹)</th>
                        <th className="py-3.5 px-4 text-right">PTC (₹)</th>
                      </>
                    )}
                    <th className="py-3.5 px-4 text-right">MRP (₹)</th>
                    <th className="py-3.5 px-4 text-right">Weekly Stock</th>
                    <th className="py-3.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filtered.map((med) => {
                    const out = med.weeklyQty <= 0;
                    const low = med.weeklyQty > 0 && med.weeklyQty <= 20;
                    return (
                      <tr
                        key={med.id}
                        className="hover:bg-emerald-50/30 transition-colors"
                      >
                        <td className="py-3.5 px-4 align-top">
                          <button
                            type="button"
                            onClick={() => setInspectMed(med)}
                            className="text-left group cursor-pointer"
                          >
                            <div className="font-bold text-slate-950 group-hover:text-[#007A53] transition-colors">
                              {med.brandName}
                            </div>
                            <div className="text-xs font-medium text-[#007A53] mt-0.5">
                              {med.genericName}
                            </div>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-600">
                                {med.schedule}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {med.category}
                              </span>
                              {med.coldChain && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 text-[10px] font-semibold">
                                  <Snowflake className="w-2.5 h-2.5" /> 2–8°C
                                </span>
                              )}
                            </div>
                          </button>
                        </td>
                        <td className="py-3.5 px-4 align-top text-xs">
                          <div className="font-semibold text-slate-800 inline-flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            {med.manufacturer}
                          </div>
                          <div className="text-slate-500 mt-1">
                            {med.packSize}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 align-top font-mono text-xs">
                          <div className="font-semibold text-slate-800">
                            {med.batchNo}
                          </div>
                          <div className="text-slate-500 mt-0.5">
                            Exp: {med.expiry}
                          </div>
                        </td>
                        {hospitalView && (
                          <>
                            <td className="py-3.5 px-4 align-top text-right font-mono tabular-nums text-slate-700">
                              {med.ptr.toFixed(2)}
                            </td>
                            <td className="py-3.5 px-4 align-top text-right font-mono tabular-nums font-bold text-[#007A53]">
                              {med.ptc.toFixed(2)}
                            </td>
                          </>
                        )}
                        <td className="py-3.5 px-4 align-top text-right font-mono tabular-nums font-bold text-slate-950">
                          {med.mrp.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 align-top text-right">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                              out
                                ? "bg-slate-100 text-slate-600"
                                : low
                                ? "bg-amber-50 text-amber-800"
                                : "bg-emerald-50 text-[#007A53]"
                            }`}
                          >
                            {out
                              ? "Restocking"
                              : low
                              ? `Low (${med.weeklyQty})`
                              : `In Stock (${med.weeklyQty})`}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 align-top text-right">
                          <button
                            type="button"
                            onClick={() => openWhatsAppEnquiry(med)}
                            className="px-3 py-1.5 rounded-lg bg-[#007A53] hover:bg-[#006242] text-white text-xs font-semibold cursor-pointer transition-colors"
                          >
                            Enquire
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* MOBILE CARD VIEW */}
          <div className="md:hidden space-y-3">
            {filtered.map((med) => {
              const out = med.weeklyQty <= 0;
              const low = med.weeklyQty > 0 && med.weeklyQty <= 20;
              return (
                <div
                  key={med.id}
                  className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs"
                >
                  <div
                    onClick={() => setInspectMed(med)}
                    className="p-4 space-y-2.5 cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-700">
                          {med.schedule}
                        </span>
                        {med.coldChain && (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-sky-50 text-sky-700 text-[10px] font-semibold">
                            <Snowflake className="w-3 h-3" /> 2–8°C
                          </span>
                        )}
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                          out
                            ? "bg-slate-100 text-slate-600"
                            : low
                            ? "bg-amber-50 text-amber-800"
                            : "bg-emerald-50 text-[#007A53]"
                        }`}
                      >
                        {out
                          ? "Restocking"
                          : low
                          ? `Low (${med.weeklyQty})`
                          : `In Stock (${med.weeklyQty})`}
                      </span>
                    </div>

                    <div>
                      <div className="text-base font-bold text-slate-950">
                        {med.brandName}
                      </div>
                      <div className="text-xs font-medium text-[#007A53] mt-0.5">
                        {med.genericName}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="truncate">{med.manufacturer}</span>
                      <span className="font-mono shrink-0 ml-2">
                        Exp: {med.expiry}
                      </span>
                    </div>
                  </div>

                  <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
                    {hospitalView ? (
                      <div className="flex items-center gap-3 font-mono text-xs">
                        <div>
                          <div className="text-[9px] font-sans text-slate-400">
                            PTR
                          </div>
                          <div className="font-semibold text-slate-800">
                            ₹{med.ptr.toFixed(2)}
                          </div>
                        </div>
                        <div className="h-5 w-px bg-slate-200" />
                        <div>
                          <div className="text-[9px] font-sans font-semibold text-[#007A53]">
                            PTC
                          </div>
                          <div className="font-bold text-[#007A53]">
                            ₹{med.ptc.toFixed(2)}
                          </div>
                        </div>
                        <div className="h-5 w-px bg-slate-200" />
                        <div>
                          <div className="text-[9px] font-sans text-slate-400">
                            MRP
                          </div>
                          <div className="font-bold text-slate-950">
                            ₹{med.mrp.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="font-mono">
                        <span className="text-[10px] font-sans text-slate-500 mr-1">
                          MRP
                        </span>
                        <span className="text-sm font-bold text-slate-950">
                          ₹{med.mrp.toFixed(2)}
                        </span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => openWhatsAppEnquiry(med)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#007A53] text-white text-xs font-semibold cursor-pointer shrink-0"
                    >
                      Enquire
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Medicine Details Modal */}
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
              onClick={() => openWhatsAppEnquiry(inspectMed)}
              className="w-full py-3.5 rounded-xl bg-[#007A53] hover:bg-[#006242] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Enquire on WhatsApp
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default function PharmacyStockPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
          Loading weekly stock ledger...
        </div>
      }
    >
      <StockLedgerContent />
    </Suspense>
  );
}