// src/app/hotel-demo/admin/page.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BedDouble,
  Bell,
  Calendar,
  CheckCircle2,
  EyeOff,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  Minus,
  PauseCircle,
  Phone,
  PlayCircle,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { DEMO_ROOMS, HOTEL_BRAND } from "@/lib/hotelDemoData";
import {
  HOTEL_ADMIN_DEMO_CREDS,
  HotelPMSState,
  HotelReservation,
  StayStatus,
  formatDisplayDate,
  getInitialHotelPMS,
  loadHotelPMS,
  saveHotelPMS,
} from "@/lib/hotelDemoStore";

const STAY_STATUSES: StayStatus[] = [
  "Confirmed",
  "Checked In",
  "Checked Out",
  "Cancelled",
];

export default function HotelAdminPMSPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [staffId, setStaffId] = useState("");
  const [pin, setPin] = useState("");
  const [loginError, setLoginError] = useState("");

  const [pms, setPms] = useState<HotelPMSState>(() => getInitialHotelPMS());
  const [activeTab, setActiveTab] = useState<
    "reservations" | "concierge" | "inventory"
  >("reservations");
  const [statusFilter, setStatusFilter] = useState<"All" | StayStatus>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setPms(loadHotelPMS());
  }, [authenticated]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const commit = (next: HotelPMSState) => {
    setPms(next);
    saveHotelPMS(next);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (
      staffId.trim().toLowerCase() === HOTEL_ADMIN_DEMO_CREDS.staffId &&
      pin.trim() === HOTEL_ADMIN_DEMO_CREDS.pin
    ) {
      setAuthenticated(true);
      setPms(loadHotelPMS());
      return;
    }
    setLoginError(
      `Invalid credentials. Use ID "${HOTEL_ADMIN_DEMO_CREDS.staffId}" and PIN "${HOTEL_ADMIN_DEMO_CREDS.pin}" for demo preview.`
    );
  };

  const updateReservationStatus = (id: string, status: StayStatus) => {
    const next: HotelPMSState = {
      ...pms,
      reservations: pms.reservations.map((r) =>
        r.id === id ? { ...r, status } : r
      ),
    };
    commit(next);
    notify(`Reservation ${id} marked "${status}"`);
  };

  const toggleConciergeTicket = (id: string) => {
    const next: HotelPMSState = {
      ...pms,
      conciergeTickets: pms.conciergeTickets.map((t) =>
        t.id === id
          ? {
              ...t,
              status: t.status === "Pending" ? "Completed" : "Pending",
            }
          : t
      ),
    };
    commit(next);
    notify(`Concierge ticket ${id} updated (synced to Guest Portal)`);
  };

  const adjustRoomRate = (roomId: string, delta: number) => {
    const current = pms.roomControls[roomId];
    if (!current) return;
    const nextRate = Math.max(2500, current.directRate + delta);
    const next: HotelPMSState = {
      ...pms,
      roomControls: {
        ...pms.roomControls,
        [roomId]: { ...current, directRate: nextRate },
      },
    };
    commit(next);
    notify(`Updated live website rate to ₹${nextRate.toLocaleString("en-IN")}`);
  };

  const toggleRoomPaused = (roomId: string, roomName: string) => {
    const current = pms.roomControls[roomId];
    if (!current) return;
    const nextPaused = !current.paused;
    const next: HotelPMSState = {
      ...pms,
      roomControls: {
        ...pms.roomControls,
        [roomId]: { ...current, paused: nextPaused },
      },
    };
    commit(next);
    notify(
      nextPaused
        ? `${roomName} paused on public booking engine`
        : `${roomName} reopened for direct bookings`
    );
  };

  const sendWhatsAppWelcome = (res: HotelReservation) => {
    const msg = [
      `Hello ${res.guestName},`,
      ``,
      `Warm greetings from *${HOTEL_BRAND.name}*!`,
      `Your direct reservation *${res.id}* (${res.roomName} — ${res.roomNumber}) is confirmed for ${formatDisplayDate(
        res.checkIn
      )} to ${formatDisplayDate(res.checkOut)}.`,
      `Check-In begins at ${HOTEL_BRAND.checkInTime}. Let us know if you need airport/station pickup.`,
    ].join("\n");

    const digits = res.phone.replace(/\D/g, "").slice(-10);
    window.open(
      `https://wa.me/91${digits}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const kpis = useMemo(() => {
    const activeRes = pms.reservations.filter((r) => r.status !== "Cancelled");
    const directRevenue = activeRes.reduce((sum, r) => sum + r.totalAmount, 0);
    const otaSaved = activeRes.reduce(
      (sum, r) => sum + r.otaCommissionSaved,
      0
    );
    const inHouse = pms.reservations.filter(
      (r) => r.status === "Checked In"
    ).length;
    const pendingTickets = pms.conciergeTickets.filter(
      (t) => t.status === "Pending"
    ).length;
    return { directRevenue, otaSaved, inHouse, pendingTickets };
  }, [pms]);

  const filteredReservations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pms.reservations.filter((r) => {
      if (statusFilter !== "All" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.guestName.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        r.roomName.toLowerCase().includes(q) ||
        r.phone.includes(q)
      );
    });
  }, [pms.reservations, statusFilter, searchQuery]);

  /* ====================================================================== */
  /* PRIVATE OWNER / FRONT DESK LOGIN GATE                                  */
  /* ====================================================================== */
  if (!authenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-14 bg-[#F7F4EE]">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md rounded-3xl bg-white border-2 border-amber-300/90 p-7 sm:p-9 shadow-xl space-y-6"
        >
          <div className="text-center space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-950 text-[10px] font-extrabold uppercase tracking-widest">
              <Lock className="w-3.5 h-3.5 text-amber-700" />
              Owner & Front Desk Only • Hidden From Guests
            </div>

            <div className="w-12 h-12 rounded-2xl bg-[#1B241E] text-[#DFC092] flex items-center justify-center mx-auto">
              <KeyRound className="w-6 h-6" />
            </div>

            <h1 className="font-serif text-3xl font-medium text-[#1B241E]">
              Hotel Owner PMS Login
            </h1>
            <p className="text-xs sm:text-sm text-[#6B716C]">
              Strictly inaccessible to public visitors on your live website.
              Sign in to manage bookings, concierge requests, and live nightly
              tariffs.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#5C645E] mb-1.5">
                Manager ID
              </label>
              <input
                type="text"
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                placeholder="manager"
                className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] rounded-xl px-4 py-3 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5C645E] mb-1.5">
                Private PMS PIN
              </label>
              <input
                type="password"
                inputMode="numeric"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
                className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] rounded-xl px-4 py-3 text-sm font-mono tracking-[0.25em] focus:outline-none"
              />
            </div>

            {loginError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700 font-medium">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-[#1B241E] hover:bg-[#111813] text-[#F7F4EE] text-sm font-semibold cursor-pointer transition-colors"
            >
              Unlock Owner PMS
            </button>
          </form>

          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2.5 text-center">
            <div className="text-[11px] font-bold text-amber-950">
              Demo Credentials: ID{" "}
              <span className="font-mono">{HOTEL_ADMIN_DEMO_CREDS.staffId}</span>{" "}
              • PIN{" "}
              <span className="font-mono">{HOTEL_ADMIN_DEMO_CREDS.pin}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setStaffId(HOTEL_ADMIN_DEMO_CREDS.staffId);
                setPin(HOTEL_ADMIN_DEMO_CREDS.pin);
                setAuthenticated(true);
              }}
              className="w-full py-2.5 rounded-full bg-[#1B241E] hover:bg-black text-[#DFC092] text-xs font-bold cursor-pointer transition-colors"
            >
              1-Click Preview Owner PMS
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  /* ====================================================================== */
  /* AUTHENTICATED OWNER & FRONT DESK PMS DASHBOARD                         */
  /* ====================================================================== */
  return (
    <div className="bg-[#F7F4EE] text-[#1B241E] py-8 sm:py-12 relative">
      {/* Live Feedback Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-20 md:bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-[#1B241E] text-white text-xs font-semibold shadow-xl flex items-center gap-2 border border-white/15"
          >
            <CheckCircle2 className="w-4 h-4 text-[#DFC092] shrink-0" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Unmistakable Private Admin Notice */}
        <div className="rounded-3xl bg-[#151D18] text-[#EFE9DD] p-6 sm:p-7 border border-amber-500/35 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-lg">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/15 border border-amber-400/35 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-amber-300" />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-[#151D18] text-[10px] font-extrabold uppercase tracking-wider">
                  OWNER / ADMIN ONLY
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-200/90">
                  <EyeOff className="w-3.5 h-3.5" />
                  Hidden From Public Guests
                </span>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-medium text-white">
                {HOTEL_BRAND.name} — Property Management Console
              </h1>
              <p className="text-xs text-white/75 max-w-2xl leading-relaxed">
                Every rate adjustment, paused room, check-in status, and
                concierge update here syncs immediately across the public
                booking engine and Guest Portal.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                commit(getInitialHotelPMS());
                notify("Sample hotel data reset");
              }}
              className="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/18 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo
            </button>
            <button
              type="button"
              onClick={() => setAuthenticated(false)}
              className="px-4 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-[#151D18] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Lock PMS
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white border border-[#E8E2D6] p-5 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#6B716C]">
              <span>Direct Revenue</span>
              <TrendingUp className="w-4 h-4 text-[#9E7B4F]" />
            </div>
            <div className="font-serif text-3xl font-semibold text-[#1B241E]">
              ₹{kpis.directRevenue.toLocaleString("en-IN")}
            </div>
            <div className="text-[11px] text-[#8A7D6B]">
              {pms.reservations.length} website reservations
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-50/75 border border-emerald-200 p-5 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-800">
              <span>OTA Commission Saved</span>
              <Sparkles className="w-4 h-4 text-emerald-700" />
            </div>
            <div className="font-serif text-3xl font-semibold text-emerald-950">
              ₹{kpis.otaSaved.toLocaleString("en-IN")}
            </div>
            <div className="text-[11px] text-emerald-800/80">
              Saved vs 18–22% portal fees
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#E8E2D6] p-5 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#6B716C]">
              <span>Currently Checked In</span>
              <BedDouble className="w-4 h-4 text-[#1B241E]" />
            </div>
            <div className="font-serif text-3xl font-semibold text-[#1B241E]">
              {kpis.inHouse}
            </div>
            <div className="text-[11px] text-[#8A7D6B]">In-house suites</div>
          </div>

          <div className="rounded-2xl bg-white border border-[#E8E2D6] p-5 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#6B716C]">
              <span>Pending Concierge</span>
              <Bell className="w-4 h-4 text-amber-700" />
            </div>
            <div className="font-serif text-3xl font-semibold text-[#1B241E]">
              {kpis.pendingTickets}
            </div>
            <div className="text-[11px] text-[#8A7D6B]">
              From Guest Portal
            </div>
          </div>
        </div>

        {/* Sliding Tab Switcher */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="inline-flex flex-wrap p-1 rounded-full bg-white border border-[#E6DFD3] shadow-xs w-fit">
            {[
              {
                id: "reservations" as const,
                label: `Reservations (${pms.reservations.length})`,
                icon: LayoutDashboard,
              },
              {
                id: "concierge" as const,
                label: `Concierge Queue (${kpis.pendingTickets})`,
                icon: Bell,
              },
              {
                id: "inventory" as const,
                label: "Live Rates & Inventory",
                icon: BedDouble,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    active
                      ? "text-[#F7F4EE]"
                      : "text-[#5C645E] hover:text-[#1B241E]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hd-admin-tab"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-full bg-[#1B241E]"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab === "reservations" && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#8A7D6B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search guest, voucher, room..."
                  className="w-56 bg-white border border-[#E2DACE] focus:border-[#1B241E] rounded-full pl-9 pr-3.5 py-2 text-xs focus:outline-none"
                />
              </div>

              {(["All", "Confirmed", "Checked In", "Checked Out"] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                      statusFilter === st
                        ? "bg-[#1B241E] text-white border-[#1B241E]"
                        : "bg-white text-[#5C645E] border-[#E2DACE]"
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>
          )}
        </div>

        {/* ================================================================ */}
        {/* TAB 1: RESERVATIONS & FRONT DESK                                 */}
        {/* ================================================================ */}
        <AnimatePresence mode="wait">
          {activeTab === "reservations" && (
            <motion.div
              key="res-tab"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {filteredReservations.map((res) => (
                <div
                  key={res.id}
                  className="rounded-3xl bg-white border border-[#E8E2D6] p-5 sm:p-6 space-y-4 shadow-xs"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#1B241E] text-[#DFC092]">
                          {res.id}
                        </span>
                        <span className="text-base font-bold text-[#1B241E]">
                          {res.guestName}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F4EFE6] text-[#9E7B4F] text-[11px] font-bold">
                          {res.roomNumber}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold">
                          Saved ₹{res.otaCommissionSaved.toLocaleString("en-IN")}{" "}
                          OTA Fee
                        </span>
                      </div>

                      <div className="text-sm font-semibold text-[#3E4741]">
                        {res.roomName} • {res.guests} Guests • Plan:{" "}
                        {res.mealPlan}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6B716C]">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#1B241E]">
                          <Calendar className="w-3.5 h-3.5 text-[#9E7B4F]" />
                          {formatDisplayDate(res.checkIn)} →{" "}
                          {formatDisplayDate(res.checkOut)} ({res.nights}N)
                        </span>
                        <span>
                          Total: ₹{res.totalAmount.toLocaleString("en-IN")}
                        </span>
                        <span>Booked: {res.createdAt}</span>
                      </div>

                      {res.addOns.length > 0 && (
                        <div className="text-xs text-[#5C645E] pt-1">
                          <strong>Upsells:</strong> {res.addOns.join(", ")}
                        </div>
                      )}
                      {res.specialRequests && (
                        <div className="text-xs text-[#5C645E] bg-[#F7F4EE] border border-[#EAE3D7] rounded-xl px-3.5 py-2 mt-1">
                          <strong>Guest Note:</strong> {res.specialRequests}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={res.status}
                        onChange={(e) =>
                          updateReservationStatus(
                            res.id,
                            e.target.value as StayStatus
                          )
                        }
                        className={`rounded-xl px-3.5 py-2 text-xs font-bold border focus:outline-none cursor-pointer ${
                          res.status === "Checked In"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                            : res.status === "Checked Out"
                            ? "bg-stone-100 text-stone-600 border-stone-300"
                            : res.status === "Cancelled"
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : "bg-[#F4EFE6] text-[#1B241E] border-[#9E7B4F]/40"
                        }`}
                      >
                        {STAY_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#F1ECE2] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <span className="font-mono font-semibold text-[#5C645E] inline-flex items-center gap-1.5">
                      <Lock className="w-3 h-3 text-amber-700" />
                      +91 {res.phone} • {res.email}
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={`tel:+91${res.phone}`}
                        className="px-3.5 py-1.5 rounded-full bg-white border border-[#DFD7C8] hover:border-[#1B241E] text-[#1B241E] font-semibold inline-flex items-center gap-1.5"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        Call Guest
                      </a>
                      <button
                        type="button"
                        onClick={() => sendWhatsAppWelcome(res)}
                        className="px-3.5 py-1.5 rounded-full bg-[#1C7C46] hover:bg-[#166639] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp Check-In Guide
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {/* ================================================================ */}
          {/* TAB 2: GUEST CONCIERGE TICKET QUEUE                              */}
          {/* ================================================================ */}
          {activeTab === "concierge" && (
            <motion.div
              key="concierge-tab"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {pms.conciergeTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="rounded-3xl bg-white border border-[#E8E2D6] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#F4EFE6] text-[#9E7B4F]">
                        {ticket.id}
                      </span>
                      <span className="text-sm font-bold text-[#1B241E]">
                        {ticket.category}
                      </span>
                      <span className="text-xs text-[#6B716C]">
                        • {ticket.guestName} ({ticket.roomNumber} /{" "}
                        {ticket.reservationId})
                      </span>
                    </div>
                    <p className="text-sm text-[#3E4741]">{ticket.note}</p>
                    <div className="text-[11px] text-[#8A7D6B]">
                      Received: {ticket.createdAt}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleConciergeTicket(ticket.id)}
                    className={`px-4 py-2.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
                      ticket.status === "Completed"
                        ? "bg-emerald-100 text-emerald-900 hover:bg-emerald-200"
                        : "bg-[#1B241E] text-[#DFC092] hover:bg-black"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {ticket.status === "Completed"
                      ? "Completed (Undo)"
                      : "Mark Fulfilled"}
                  </button>
                </div>
              ))}
            </motion.div>
          )}

          {/* ================================================================ */}
          {/* TAB 3: LIVE ROOM RATE & INVENTORY MANAGER                        */}
          {/* ================================================================ */}
          {activeTab === "inventory" && (
            <motion.div
              key="inventory-tab"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="rounded-3xl bg-white border border-amber-200 p-6 sm:p-8 space-y-6 shadow-xs"
            >
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 text-[10px] font-extrabold uppercase tracking-wider mb-1.5">
                  <Lock className="w-3 h-3" /> Owner Revenue Control
                </div>
                <h2 className="font-serif text-3xl font-medium text-[#1B241E]">
                  Live Room Rates & Availability Switch
                </h2>
                <p className="text-xs sm:text-sm text-[#6B716C] mt-0.5">
                  Adjust weekend/seasonal tariffs or pause sold-out categories
                  here—changes reflect immediately on Overview, Suites, and
                  Reserve Direct pages.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {DEMO_ROOMS.map((room) => {
                  const ctrl = pms.roomControls[room.id] || {
                    paused: false,
                    directRate: room.baseDirectRate,
                  };

                  return (
                    <div
                      key={room.id}
                      className={`rounded-2xl border p-5 space-y-4 transition-colors ${
                        ctrl.paused
                          ? "bg-rose-50/60 border-rose-200"
                          : "bg-[#F7F4EE] border-[#E6DFD3]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-[11px] uppercase tracking-wider font-semibold text-[#9E7B4F]">
                            {room.category} • {room.totalUnits} Units
                          </div>
                          <h3 className="font-serif text-2xl font-medium text-[#1B241E]">
                            {room.name}
                          </h3>
                        </div>

                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                            ctrl.paused
                              ? "bg-rose-200 text-rose-900"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {ctrl.paused ? "Paused" : "Live Online"}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6DFD3]">
                        <div>
                          <div className="text-[10px] uppercase tracking-wider text-[#8A7D6B] font-semibold">
                            Live Direct Rate
                          </div>
                          <div className="font-serif text-2xl font-semibold text-[#1B241E]">
                            ₹{ctrl.directRate.toLocaleString("en-IN")}
                            <span className="font-sans text-xs font-normal text-[#6B716C]">
                              /night
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => adjustRoomRate(room.id, -500)}
                            className="p-2 rounded-full bg-white border border-[#DFD7C8] hover:border-[#1B241E] text-[#1B241E] cursor-pointer"
                            title="Decrease by ₹500"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustRoomRate(room.id, 500)}
                            className="p-2 rounded-full bg-white border border-[#DFD7C8] hover:border-[#1B241E] text-[#1B241E] cursor-pointer"
                            title="Increase by ₹500"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleRoomPaused(room.id, room.name)}
                            className={`ml-1 px-3.5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                              ctrl.paused
                                ? "bg-emerald-700 hover:bg-emerald-800 text-white"
                                : "bg-rose-600 hover:bg-rose-700 text-white"
                            }`}
                          >
                            {ctrl.paused ? (
                              <>
                                <PlayCircle className="w-3.5 h-3.5" /> Resume
                              </>
                            ) : (
                              <>
                                <PauseCircle className="w-3.5 h-3.5" /> Pause
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}