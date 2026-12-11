// src/components/pharmacy/PharmacyShell.tsx
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Lock,
  MessageCircle,
  Package,
  Phone,
  Pill,
  Search,
  ShieldCheck,
} from "lucide-react";
import {
  DEFAULT_PHARMACY_STATE,
  PHARMACY_UPDATE_EVENT,
  PharmacyStoreState,
  buildPharmacyWhatsAppUrl,
  loadPharmacyState,
} from "@/lib/pharmacyStore";

const NAV_LINKS = [
  { label: "Home", href: "/pharmacy-demo" },
  { label: "Weekly Stock & PTR/PTC", href: "/pharmacy-demo/stock" },
  { label: "Licences & Pharmacist", href: "/pharmacy-demo/licensing" },
];

export default function PharmacyShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [store, setStore] = useState<PharmacyStoreState>(
    DEFAULT_PHARMACY_STATE
  );
  const [headerQuery, setHeaderQuery] = useState("");

  useEffect(() => {
    const sync = () => setStore(loadPharmacyState());
    sync();
    window.addEventListener(PHARMACY_UPDATE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PHARMACY_UPDATE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const isActive = (href: string) =>
    href === "/pharmacy-demo"
      ? pathname === href
      : pathname?.startsWith(href);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = headerQuery.trim();
    router.push(
      q
        ? `/pharmacy-demo/stock?q=${encodeURIComponent(q)}`
        : "/pharmacy-demo/stock"
    );
  };

  const openWhatsAppRx = () => {
    const msg = `Namaste ${store.pharmacyName}, I would like to share my doctor's prescription to check medicine availability and bill estimate.`;
    window.open(
      buildPharmacyWhatsAppUrl(store, msg),
      "_blank",
      "noopener,noreferrer"
    );
  };

  const primaryDl = store.licences[0]?.number || "UP-EX-20-2025-004182";
  const telHref = `tel:+${store.phoneDigits.replace(/\D/g, "")}`;
  const isManageRoute = pathname?.startsWith("/pharmacy-demo/manage");

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7F6] text-slate-900 font-sans antialiased pb-20 md:pb-0">
      {/* Top Statutory Strip (Visible Publicly on Every Page) */}
      <div className="bg-[#006644] text-white text-[11px] py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 truncate">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
            <span className="truncate">
              Licensed Dispensary · Drug Licence{" "}
              <strong className="font-mono">{primaryDl}</strong>
              <span className="hidden md:inline text-emerald-100/90">
                {" "}
                · Pharmacist Reg: {store.pharmacist.regNumber}
              </span>
            </span>
          </div>
          <span className="hidden sm:inline text-emerald-100 shrink-0">
            {store.hours}
          </span>
        </div>
      </div>

      {/* Sticky Storefront Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between gap-4">
            {/* Brand */}
            <Link
              href="/pharmacy-demo"
              className="flex items-center gap-2.5 shrink-0"
            >
              <div className="w-10 h-10 rounded-xl bg-[#007A53] text-white flex items-center justify-center shadow-xs">
                <Pill className="w-5 h-5" />
              </div>
              <div className="leading-tight">
                <div className="text-[15px] sm:text-lg font-bold tracking-tight text-slate-950">
                  {store.pharmacyName}
                </div>
                <div className="text-[11px] text-slate-500">
                  {store.pharmacyType}
                </div>
              </div>
            </Link>

            {/* Desktop Search Form */}
            {!isManageRoute && (
              <form
                onSubmit={handleSearchSubmit}
                className="hidden lg:flex flex-1 max-w-md"
              >
                <div className="relative w-full">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={headerQuery}
                    onChange={(e) => setHeaderQuery(e.target.value)}
                    placeholder="Search medicine, generic salt, or brand..."
                    className="w-full bg-slate-100/90 focus:bg-white border border-slate-200 focus:border-[#007A53] rounded-full pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none transition-colors"
                  />
                </div>
              </form>
            )}

            {/* Desktop Nav & Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <nav className="hidden md:flex items-center gap-1 mr-1">
                {NAV_LINKS.map((link) => {
                  const active = isActive(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`px-3 py-2 rounded-full text-xs font-semibold transition-colors ${
                        active
                          ? "bg-emerald-50 text-[#007A53]"
                          : "text-slate-600 hover:text-[#007A53] hover:bg-slate-50"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>

              <Link
                href="/pharmacy-demo/manage"
                className={`px-3 py-2 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  isManageRoute
                    ? "bg-amber-950 text-amber-100 border-amber-900"
                    : "bg-amber-50/80 border-amber-200/90 text-amber-950 hover:bg-amber-100"
                }`}
                title="Staff Information Management Facility"
              >
                <Lock className="w-3.5 h-3.5 text-amber-600" />
                <span className="hidden sm:inline">Staff Manage</span>
              </Link>

              <a
                href={telHref}
                className="px-3.5 py-2 rounded-full bg-[#007A53] hover:bg-[#006242] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call</span>
              </a>
            </div>
          </div>

          {/* Mobile Search Bar (Shown on Public Pages) */}
          {!isManageRoute && (
            <form onSubmit={handleSearchSubmit} className="lg:hidden pb-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={headerQuery}
                  onChange={(e) => setHeaderQuery(e.target.value)}
                  placeholder="Search medicines, generic salt, or company..."
                  className="w-full bg-slate-100 focus:bg-white border border-slate-200 focus:border-[#007A53] rounded-xl pl-10 pr-20 py-2.5 text-[15px] text-slate-900 placeholder:text-slate-500 focus:outline-none transition-colors"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-[#007A53] text-white text-xs font-semibold cursor-pointer"
                >
                  Find
                </button>
              </div>
            </form>
          )}
        </div>
      </header>

      {/* Active Page Body */}
      <div className="flex-1">{children}</div>

      {/* Storefront Footer */}
      <footer className="bg-white border-t border-slate-200 mt-10 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 text-xs text-slate-600">
            <div className="md:col-span-5 space-y-1.5">
              <div className="text-sm font-bold text-slate-950">
                {store.pharmacyName}
              </div>
              <p className="text-slate-500 leading-relaxed">{store.address}</p>
              <div className="font-mono text-slate-600">
                {store.phoneDisplay} · GSTIN: {store.gstin}
              </div>
            </div>

            <div className="md:col-span-4 space-y-1.5">
              <div className="font-bold text-slate-900">
                Public Statutory Pages
              </div>
              <div className="flex flex-col space-y-1">
                <Link
                  href="/pharmacy-demo"
                  className="hover:text-[#007A53] transition-colors"
                >
                  Pharmacy Home
                </Link>
                <Link
                  href="/pharmacy-demo/stock"
                  className="hover:text-[#007A53] transition-colors"
                >
                  Weekly Stock &amp; Hospital PTR / PTC Ledger
                </Link>
                <Link
                  href="/pharmacy-demo/licensing"
                  className="hover:text-[#007A53] transition-colors"
                >
                  Drug Licences &amp; Registered Pharmacist Details
                </Link>
              </div>
            </div>

            <div className="md:col-span-3 space-y-2 md:text-right">
              <Link
                href="/pharmacy-demo/manage"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 font-semibold hover:bg-amber-100 transition-colors"
              >
                <Lock className="w-3.5 h-3.5 text-amber-700" />
                Information Management Facility
              </Link>
              <div className="text-[11px] text-slate-400">
                Schedule H &amp; H1 medicines dispensed strictly against valid
                prescriptions.
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-400">
            <span>
              Public compliance portal built for retail &amp; hospital
              pharmacies (Example records shown).
            </span>
            <span>
              Demo by{" "}
              <a
                href="https://tapecut.info"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#007A53] underline underline-offset-2"
              >
                Tapecut Studios
              </a>
            </span>
          </div>
        </div>
      </footer>

      {/* Native Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 px-2 py-1.5 grid grid-cols-4 gap-1 shadow-[0_-4px_20px_rgba(15,23,42,0.06)]">
        <Link
          href="/pharmacy-demo"
          className={`py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] ${
            pathname === "/pharmacy-demo"
              ? "font-bold text-[#007A53] bg-emerald-50/70"
              : "font-semibold text-slate-600"
          }`}
        >
          <Home className="w-5 h-5" />
          Home
        </Link>

        <Link
          href="/pharmacy-demo/stock"
          className={`py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] ${
            isActive("/pharmacy-demo/stock")
              ? "font-bold text-[#007A53] bg-emerald-50/70"
              : "font-semibold text-slate-600"
          }`}
        >
          <Package className="w-5 h-5" />
          Stock
        </Link>

        <Link
          href="/pharmacy-demo/licensing"
          className={`py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] ${
            isActive("/pharmacy-demo/licensing")
              ? "font-bold text-[#007A53] bg-emerald-50/70"
              : "font-semibold text-slate-600"
          }`}
        >
          <ShieldCheck className="w-5 h-5" />
          Licences
        </Link>

        <button
          type="button"
          onClick={openWhatsAppRx}
          className="py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-slate-600 cursor-pointer"
        >
          <MessageCircle className="w-5 h-5 text-[#007A53]" />
          Send Rx
        </button>
      </nav>
    </div>
  );
}