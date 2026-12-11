// src/app/hotel-demo/guest/page.tsx
"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  BedDouble,
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  LogOut,
  MapPin,
  Send,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { HOTEL_BRAND } from "@/lib/hotelDemoData";
import {
  GuestConciergeTicket,
  HOTEL_GUEST_DEMO_SAMPLE,
  HotelPMSState,
  HotelReservation,
  formatDisplayDate,
  getInitialHotelPMS,
  loadHotelPMS,
  saveHotelPMS,
} from "@/lib/hotelDemoStore";

const CONCIERGE_CATEGORIES: GuestConciergeTicket["category"][] = [
  "Airport / Station Pickup",
  "Dining & Candlelight",
  "Housekeeping & Pillows",
  "Spa & Wellness",
  "Late Check-Out",
];

const STAY_STAGES = ["Confirmed", "Checked In", "Checked Out"] as const;

function GuestPortalContent() {
  const searchParams = useSearchParams();
  const initialVoucher = searchParams.get("voucher") || "";

  const [pms, setPms] = useState<HotelPMSState>(() => getInitialHotelPMS());
  const [lookupInput, setLookupInput] = useState(initialVoucher);
  const [activeReservationId, setActiveReservationId] = useState<string | null>(
    null
  );
  const [lookupError, setLookupError] = useState("");

  // Concierge ticket form
  const [reqCategory, setReqCategory] = useState<
    GuestConciergeTicket["category"]
  >(CONCIERGE_CATEGORIES[0]);
  const [reqNote, setReqNote] = useState("");
  const [ticketSuccess, setTicketSuccess] = useState(false);

  useEffect(() => {
    const loaded = loadHotelPMS();
    setPms(loaded);
    if (initialVoucher) {
      const hit = loaded.reservations.find(
        (r) => r.id.toLowerCase() === initialVoucher.trim().toLowerCase()
      );
      if (hit) setActiveReservationId(hit.id);
    }
  }, [initialVoucher]);

  const activeReservation = useMemo<HotelReservation | null>(() => {
    if (!activeReservationId) return null;
    return (
      pms.reservations.find((r) => r.id === activeReservationId) || null
    );
  }, [pms.reservations, activeReservationId]);

  const guestTickets = useMemo(() => {
    if (!activeReservation) return [];
    return pms.conciergeTickets.filter(
      (t) => t.reservationId === activeReservation.id
    );
  }, [pms.conciergeTickets, activeReservation]);

  const performLookup = (raw: string) => {
    setLookupError("");
    const q = raw.trim().toLowerCase();
    const digits = raw.replace(/\D/g, "");
    if (!q) {
      setLookupError("Enter your Voucher ID (e.g. YH-804) or mobile number.");
      return;
    }

    const latest = loadHotelPMS();
    setPms(latest);
    const match = latest.reservations.find(
      (r) =>
        r.id.toLowerCase() === q ||
        (digits.length >= 6 && r.phone.includes(digits.slice(-10)))
    );

    if (!match) {
      setLookupError(
        `No reservation found. Try sample guest "${HOTEL_GUEST_DEMO_SAMPLE.voucherId}" or book a new stay first.`
      );
      return;
    }
    setActiveReservationId(match.id);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(lookupInput);
  };

  const handleSubmitConcierge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReservation || !reqNote.trim()) return;

    const latest = loadHotelPMS();
    const ticket: GuestConciergeTicket = {
      id: `CQ-${103 + latest.conciergeTickets.length}`,
      reservationId: activeReservation.id,
      guestName: activeReservation.guestName,
      roomNumber: activeReservation.roomNumber,
      category: reqCategory,
      note: reqNote.trim(),
      status: "Pending",
      createdAt: "Just now",
    };

    const next: HotelPMSState = {
      ...latest,
      conciergeTickets: [ticket, ...latest.conciergeTickets],
    };
    saveHotelPMS(next);
    setPms(next);
    setReqNote("");
    setTicketSuccess(true);
    setTimeout(() => setTicketSuccess(false), 3000);
  };

  if (!activeReservation) {
    return (
      <div className="min-h-[78vh] flex items-center justify-center px-4 py-14 bg-[#F7F4EE]">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md rounded-3xl bg-white border border-[#E8E2D6] p-7 sm:p-9 shadow-lg space-y-6"
        >
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-[#F4EFE6] text-[#9E7B4F] flex items-center justify-center mx-auto">
              <User className="w-5 h-5" />
            </div>
            <div className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#9E7B4F]">
              Guest Concierge Portal
            </div>
            <h1 className="font-serif text-3xl font-medium text-[#1B241E]">
              Manage Your Upcoming Stay
            </h1>
            <p className="text-xs sm:text-sm text-[#6B716C]">
              Sign in with your booking voucher ID or mobile number to check
              room readiness and request concierge services.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#5C645E] mb-1.5">
                Voucher ID or Mobile Number
              </label>
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="e.g. YH-804 or 9811000804"
                className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] focus:bg-white rounded-xl px-4 py-3 text-sm focus:outline-none"
              />
            </div>

            {lookupError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700 font-medium">
                {lookupError}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-[#1B241E] hover:bg-[#111813] text-[#F7F4EE] text-sm font-semibold cursor-pointer transition-colors"
            >
              Open My Stay Dashboard
            </button>
          </form>

          <div className="pt-4 border-t border-[#EFE9DF] space-y-2.5">
            <div className="text-[11px] text-center text-[#8A7D6B]">
              Testing the demo? Load a sample confirmed reservation:
            </div>
            <button
              type="button"
              onClick={() => {
                setLookupInput(HOTEL_GUEST_DEMO_SAMPLE.voucherId);
                performLookup(HOTEL_GUEST_DEMO_SAMPLE.voucherId);
              }}
              className="w-full py-2.5 px-4 rounded-full bg-[#F7F4EE] hover:bg-[#EFE9DD] border border-[#E2DACE] text-xs font-semibold text-[#1B241E] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#9E7B4F]" />
              Load Sample Guest (Aditi Verma •{" "}
              {HOTEL_GUEST_DEMO_SAMPLE.voucherId})
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const stageIdx = STAY_STAGES.indexOf(
    activeReservation.status as (typeof STAY_STAGES)[number]
  );

  return (
    <div className="bg-[#F7F4EE] text-[#1B241E] py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Welcome Header */}
        <div className="rounded-3xl bg-white border border-[#E8E2D6] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 shadow-xs">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-[#1B241E] text-[#DFC092]">
                {activeReservation.id}
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold">
                {activeReservation.status}
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1B241E] pt-1">
              Welcome, {activeReservation.guestName}
            </h1>
            <p className="text-xs sm:text-sm text-[#6B716C]">
              {activeReservation.roomName} • Assigned{" "}
              <strong>{activeReservation.roomNumber}</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveReservationId(null);
              setLookupInput("");
            }}
            className="px-4 py-2.5 rounded-full border border-[#DFD7C8] hover:border-rose-300 text-xs font-semibold text-[#5C645E] hover:text-rose-700 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>

        {/* Stay Status & Details */}
        <div className="rounded-3xl bg-white border border-[#E8E2D6] p-6 sm:p-8 space-y-6 shadow-xs">
          {activeReservation.status !== "Cancelled" && (
            <div className="grid grid-cols-3 gap-3">
              {STAY_STAGES.map((stage, idx) => {
                const reached = stageIdx >= idx;
                return (
                  <div
                    key={stage}
                    className={`rounded-2xl px-4 py-3 border text-xs font-semibold flex items-center gap-2 ${
                      reached
                        ? "bg-[#F4EFE6] border-[#9E7B4F]/50 text-[#1B241E]"
                        : "bg-[#FAF8F4] border-[#ECE6DB] text-[#9E978B]"
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        reached ? "text-[#9E7B4F]" : "text-[#CFC8BC]"
                      }`}
                    />
                    {stage}
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="rounded-2xl bg-[#F7F4EE] p-4 border border-[#EAE3D7]">
              <div className="text-[11px] uppercase tracking-wider text-[#8A7D6B] font-semibold inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Stay Dates
              </div>
              <div className="font-semibold text-[#1B241E] mt-1">
                {formatDisplayDate(activeReservation.checkIn)} →{" "}
                {formatDisplayDate(activeReservation.checkOut)}
              </div>
              <div className="text-xs text-[#6B716C] mt-0.5">
                {activeReservation.nights} Night(s) • {activeReservation.guests}{" "}
                Guest(s)
              </div>
            </div>

            <div className="rounded-2xl bg-[#F7F4EE] p-4 border border-[#EAE3D7]">
              <div className="text-[11px] uppercase tracking-wider text-[#8A7D6B] font-semibold inline-flex items-center gap-1">
                <BedDouble className="w-3.5 h-3.5" /> Room & Dining
              </div>
              <div className="font-semibold text-[#1B241E] mt-1">
                {activeReservation.roomNumber}
              </div>
              <div className="text-xs text-[#6B716C] mt-0.5">
                Meal Plan: {activeReservation.mealPlan} • Direct Tariff
              </div>
            </div>

            <div className="rounded-2xl bg-[#F7F4EE] p-4 border border-[#EAE3D7]">
              <div className="text-[11px] uppercase tracking-wider text-[#8A7D6B] font-semibold inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Check-In Info
              </div>
              <div className="font-semibold text-[#1B241E] mt-1">
                {HOTEL_BRAND.checkInTime} / {HOTEL_BRAND.checkOutTime}
              </div>
              <div className="text-xs text-[#6B716C] mt-0.5 inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" /> Example Location
              </div>
            </div>
          </div>
        </div>

        {/* Live Pre-Arrival & In-Stay Concierge Desk */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSubmitConcierge}
            className="lg:col-span-6 rounded-3xl bg-white border border-[#E8E2D6] p-6 sm:p-7 space-y-5 shadow-xs"
          >
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] font-semibold text-[#9E7B4F]">
                <Bell className="w-3.5 h-3.5" />
                Direct Concierge Desk
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1B241E]">
                Send a Request to Front Desk
              </h2>
              <p className="text-xs text-[#6B716C]">
                Requests appear immediately inside the private Owner / Front
                Desk PMS.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {CONCIERGE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setReqCategory(cat)}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                    reqCategory === cat
                      ? "bg-[#1B241E] text-white border-[#1B241E]"
                      : "bg-[#F7F4EE] text-[#5C645E] border-[#E2DACE] hover:border-[#9E7B4F]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5C645E] mb-1.5">
                Request Details
              </label>
              <textarea
                rows={3}
                required
                value={reqNote}
                onChange={(e) => setReqNote(e.target.value)}
                placeholder="e.g. Arrange airport cab for 4 PM, send 2 extra feather pillows, or book a 7:30 PM terrace table..."
                className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] focus:bg-white rounded-xl px-4 py-3 text-sm focus:outline-none resize-none"
              />
            </div>

            {ticketSuccess && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs text-emerald-800 font-semibold">
                Request sent straight to Front Desk! Check Owner PMS to mark it
                completed.
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-[#1B241E] hover:bg-[#111813] text-[#F7F4EE] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Send className="w-4 h-4 text-[#DFC092]" />
              Submit Concierge Request
            </button>
          </form>

          {/* Active Requests Status List */}
          <div className="lg:col-span-6 rounded-3xl bg-white border border-[#E8E2D6] p-6 sm:p-7 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-medium text-[#1B241E]">
                Your Concierge Requests
              </h2>
              <span className="text-xs font-semibold text-[#8A7D6B]">
                {guestTickets.length} Total
              </span>
            </div>

            {guestTickets.length === 0 ? (
              <div className="rounded-2xl bg-[#F7F4EE] border border-[#EAE3D7] p-6 text-center text-xs text-[#6B716C]">
                No requests yet. Use the form to schedule pickup, dining, spa,
                or room preferences before arrival.
              </div>
            ) : (
              <div className="space-y-3">
                {guestTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="rounded-2xl bg-[#F7F4EE] border border-[#EAE3D7] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#9E7B4F]">
                        {ticket.category}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          ticket.status === "Completed"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {ticket.status}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#2E3832]">
                      {ticket.note}
                    </p>
                    <div className="text-[11px] text-[#8A7D6B]">
                      Ref {ticket.id} • {ticket.createdAt}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-[#F1ECE2] flex items-center justify-between text-xs text-[#6B716C]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#9E7B4F]" />
                Private guest view only
              </span>
              <Link
                href="/hotel-demo/admin"
                className="font-bold text-amber-900 hover:underline"
              >
                Open Front Desk PMS →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HotelGuestPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-sm text-[#6B716C]">
          Loading guest concierge portal...
        </div>
      }
    >
      <GuestPortalContent />
    </Suspense>
  );
}