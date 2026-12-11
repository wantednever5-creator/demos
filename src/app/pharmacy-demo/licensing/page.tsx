// src/app/pharmacy-demo/licensing/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  Lock,
  MapPin,
  Phone,
  Printer,
  ShieldCheck,
  Thermometer,
  UserCheck,
} from "lucide-react";
import {
  DEFAULT_PHARMACY_STATE,
  PHARMACY_MEDIA,
  PHARMACY_UPDATE_EVENT,
  PharmacyStoreState,
  loadPharmacyState,
} from "@/lib/pharmacyStore";

export default function PharmacyLicensingPage() {
  const [store, setStore] = useState<PharmacyStoreState>(
    DEFAULT_PHARMACY_STATE
  );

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

  const telHref = `tel:+${store.phoneDigits.replace(/\D/g, "")}`;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6">
      {/* Header Banner */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#007A53]">
            <ShieldCheck className="w-4 h-4" />
            Public Regulatory & FSDA Compliance Record
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-950">
            Pharmacy Licences & Registered Pharmacist
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            Publicly verifiable drug licence certificates, supervising
            pharmacist photograph, State Pharmacy Council registration number,
            and premises cold-chain records for{" "}
            <strong className="text-slate-900">{store.pharmacyName}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-xl border border-slate-200 hover:border-[#007A53] bg-white text-xs font-semibold text-slate-700 hover:text-[#007A53] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Compliance Sheet
          </button>
          <Link
            href="/pharmacy-demo/manage"
            className="px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100 text-xs font-bold text-amber-950 inline-flex items-center gap-1.5 transition-colors"
          >
            <Lock className="w-3.5 h-3.5 text-amber-700" />
            Edit Records (Staff)
          </Link>
        </div>
      </section>

      {/* Registered Pharmacist Full Identity Block */}
      <section className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-2xs">
        <div className="px-6 py-4 bg-[#EDF7F3] border-b border-emerald-200/70 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#007A53]">
            <UserCheck className="w-4 h-4" />
            Registered Pharmacist-in-Charge
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-white text-[#007A53] border border-emerald-200 text-[11px] font-bold">
            Active Registration
          </span>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Portrait + Core Info */}
          <div className="lg:col-span-7 flex flex-col sm:flex-row items-start gap-6">
            <div className="w-32 h-40 rounded-2xl overflow-hidden border-2 border-slate-200 bg-slate-100 shrink-0 shadow-xs">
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

            <div className="space-y-3 flex-1">
              <div>
                <h2 className="text-2xl font-bold text-slate-950 flex items-center gap-2">
                  {store.pharmacist.name}
                  <BadgeCheck className="w-5 h-5 text-[#007A53] shrink-0" />
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  {store.pharmacist.qualification}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">
                    Registration Number
                  </div>
                  <div className="font-mono text-base font-bold text-slate-950 mt-0.5">
                    {store.pharmacist.regNumber}
                  </div>
                </div>
                <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 p-3.5">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-[#007A53]">
                    Registration Valid Thru
                  </div>
                  <div className="font-mono text-base font-bold text-[#007A53] mt-0.5">
                    {store.pharmacist.validThru}
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-600 space-y-1 pt-1">
                <div>
                  <strong className="text-slate-900">Pharmacy Council:</strong>{" "}
                  {store.pharmacist.council}
                </div>
                <div>
                  <strong className="text-slate-900">Supervision Hours:</strong>{" "}
                  {store.pharmacist.shift}
                </div>
              </div>
            </div>
          </div>

          {/* Reliever / Evening Pharmacist + Counter Supervision */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Second / Evening Shift Pharmacist
              </div>
              <div className="text-base font-bold text-slate-950">
                {store.pharmacist.relieverName}
              </div>
              <div className="inline-block font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-900">
                Reg. No: {store.pharmacist.relieverReg}
              </div>
              <div className="text-xs text-slate-600">
                {store.pharmacist.relieverShift}
              </div>
            </div>

            <div className="rounded-2xl bg-emerald-50/60 border border-emerald-200/80 p-4 text-xs text-slate-700 leading-relaxed">
              <strong className="text-[#007A53]">Dispensing Policy:</strong> All
              Schedule H & H1 prescription medicines are verified and
              dispensed strictly in the presence of a registered pharmacist.
            </div>
          </div>
        </div>
      </section>

      {/* Active Drug Licences Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950">
              Active Drug Licences ({store.licences.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Issued under Drugs & Cosmetics Act & Rules
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {store.licences.map((lic) => (
            <div
              key={lic.id}
              className="bg-white rounded-3xl border border-slate-200/90 p-6 flex flex-col justify-between space-y-5 shadow-2xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 text-[#007A53] font-mono text-xs font-bold">
                    <FileText className="w-3.5 h-3.5" />
                    {lic.form}
                  </span>
                  <span className="text-[11px] font-semibold text-[#007A53]">
                    ACTIVE
                  </span>
                </div>

                <div>
                  <div className="text-xs text-slate-500">Licence Number</div>
                  <div className="font-mono text-base font-bold text-slate-950 mt-0.5 break-all">
                    {lic.number}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {lic.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {lic.scope}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Issued On</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {lic.issuedOn}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Valid Until</span>
                  <span className="font-mono font-bold text-[#007A53]">
                    {lic.validUntil}
                  </span>
                </div>
                <div className="pt-1 text-[11px] text-slate-500">
                  Authority: {lic.authority}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Cold-Chain, Store Premises & Public Disclosure Checklist */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#007A53]">
            <Thermometer className="w-4 h-4" />
            Premises & Storage Verification
          </div>

          <div className="rounded-2xl bg-[#EDF7F3] border border-emerald-200/70 p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-slate-900">
                Medical Refrigerator (2°C – 8°C)
              </div>
              <div className="text-[11px] text-slate-600 mt-0.5">
                Dedicated cold storage for insulin, vaccines & Schedule C
                items
              </div>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-white border border-emerald-200 font-mono text-xs font-bold text-[#007A53] shrink-0">
              {store.coldChainTemp}
            </div>
          </div>

          <div className="space-y-2.5 text-xs sm:text-sm text-slate-600 pt-1">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#007A53] shrink-0 mt-0.5" />
              <span>{store.address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#007A53] shrink-0" />
              <span>{store.hours}</span>
            </div>
            <div className="flex items-center gap-2.5 font-semibold text-slate-900">
              <Phone className="w-4 h-4 text-[#007A53] shrink-0" />
              <a href={telHref} className="hover:text-[#007A53]">
                {store.phoneDisplay}
              </a>
            </div>
            <div className="font-mono text-xs text-slate-500 pt-1">
              GSTIN: {store.gstin}
            </div>
          </div>
        </div>

        {/* Mandatory Public Disclosure Checklist */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#007A53]">
            <FileCheck2 className="w-4 h-4" />
            Mandatory Public Disclosure Checklist
          </div>

          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
            {[
              "Pharmacy Drug Licence Details (Form 20, 21 & 20B/21B) publicly displayed",
              "Registered Pharmacist Name, Qualification & Council Registration Number",
              "Official Registered Pharmacist Photograph on Homepage & Registry",
              "Weekly Medicine Stock Availability updated regularly by staff",
              "Medicine Manufacturer, Brand Name, Batch & Expiry transparency",
              "Generic Composition, PTR & PTC pricing enabled for hospital pharmacies",
              "Mobile-friendly public website with private PIN-locked Staff Manager",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#007A53] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="pt-2 flex flex-wrap gap-2">
            <Link
              href="/pharmacy-demo/stock"
              className="px-4 py-2 rounded-xl bg-[#007A53] hover:bg-[#006242] text-white text-xs font-bold transition-colors"
            >
              Inspect Weekly Stock →
            </Link>
            <Link
              href="/pharmacy-demo/manage"
              className="px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5 text-amber-700" />
              Staff Management
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}