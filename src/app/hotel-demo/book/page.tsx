// src/app/hotel-demo/book/page.tsx
"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  BedDouble,
  Calendar,
  Check,
  CheckCircle2,
  Lock,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import {
  DEMO_ROOMS,
  HOTEL_BRAND,
  MEAL_PLANS,
  STAY_ADDONS,
  applyHotelFallback,
  buildHotelWhatsAppUrl,
} from "@/lib/hotelDemoData";
import {
  HotelPMSState,
  HotelReservation,
  computeNights,
  formatDisplayDate,
  getInitialHotelPMS,
  getOffsetDate,
  loadHotelPMS,
  saveHotelPMS,
} from "@/lib/hotelDemoStore";

function BookingEngineContent() {
  const searchParams = useSearchParams();
  const initialRoomParam = searchParams.get("room") || DEMO_ROOMS[0].id;
  const initialCheckIn = searchParams.get("checkIn") || getOffsetDate(1);
  const initialCheckOut = searchParams.get("checkOut") || getOffsetDate(3);
  const initialGuests = Number(searchParams.get("guests") || 2);

  const [pms, setPms] = useState<HotelPMSState>(() => getInitialHotelPMS());
  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    DEMO_ROOMS.some((r) => r.id === initialRoomParam)
      ? initialRoomParam
      : DEMO_ROOMS[0].id
  );
  const [checkIn, setCheckIn] = useState<string>(initialCheckIn);
  const [checkOut, setCheckOut] = useState<string>(initialCheckOut);
  const [guests, setGuests] = useState<number>(
    initialGuests >= 1 && initialGuests <= 4 ? initialGuests : 2
  );
  const [mealPlan, setMealPlan] = useState<"CP" | "MAP" | "AP">("CP");
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);

  // Guest info
  const [guestName, setGuestName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [error, setError] = useState("");
  const [voucher, setVoucher] = useState<HotelReservation | null>(null);

  useEffect(() => {
    const loaded = loadHotelPMS();
    setPms(loaded);
    if (loaded.roomControls[selectedRoomId]?.paused) {
      const firstOpen = DEMO_ROOMS.find(
        (r) => !loaded.roomControls[r.id]?.paused
      );
      if (firstOpen) setSelectedRoomId(firstOpen.id);
    }
  }, [selectedRoomId]);

  const activeRoom =
    DEMO_ROOMS.find((r) => r.id === selectedRoomId) || DEMO_ROOMS[0];
  const activeCtrl = pms.roomControls[activeRoom.id];
  const isRoomPaused = activeCtrl?.paused ?? false;
  const directRate = activeCtrl?.directRate ?? activeRoom.baseDirectRate;

  const nights = useMemo(
    () => computeNights(checkIn, checkOut),
    [checkIn, checkOut]
  );

  const activeMeal =
    MEAL_PLANS.find((m) => m.id === mealPlan) || MEAL_PLANS[0];

  const pricing = useMemo(() => {
    const roomSubtotal = directRate * nights;
    const mealSubtotal = activeMeal.perNightPerGuest * guests * nights;
    const addOnItems = STAY_ADDONS.filter((a) =>
      selectedAddOnIds.includes(a.id)
    );
    const addOnsSubtotal = addOnItems.reduce((sum, a) => sum + a.price, 0);
    const preTax = roomSubtotal + mealSubtotal + addOnsSubtotal;
    const gstPct = directRate > 7500 ? 18 : 12;
    const taxes = Math.round((preTax * gstPct) / 100);
    const grandTotal = preTax + taxes;
    const otaEquivalent = Math.round(
      grandTotal * (1 + activeRoom.otaMarkupPct / 100)
    );
    const otaCommissionSaved = otaEquivalent - grandTotal;

    return {
      roomSubtotal,
      mealSubtotal,
      addOnsSubtotal,
      addOnNames: addOnItems.map((a) => a.name),
      gstPct,
      taxes,
      grandTotal,
      otaEquivalent,
      otaCommissionSaved,
    };
  }, [
    directRate,
    nights,
    activeMeal,
    guests,
    selectedAddOnIds,
    activeRoom.otaMarkupPct,
  ]);

  const toggleAddOn = (id: string) => {
    setSelectedAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (isRoomPaused) {
      setError(
        "This room category is currently paused by Front Desk. Please pick another available room."
      );
      return;
    }
    if (!guestName.trim()) {
      setError("Please enter the primary guest's full name.");
      return;
    }
    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    const latest = loadHotelPMS();
    const nextCode = 806 + latest.reservations.length;
    const prefix =
      activeRoom.category === "Villas"
        ? "Villa"
        : activeRoom.category === "Suites"
        ? "Suite"
        : "Room";
    const roomNum = `${prefix} ${100 + latest.reservations.length + 1}`;

    const newReservation: HotelReservation = {
      id: `YH-${nextCode}`,
      guestName: guestName.trim(),
      phone: cleanPhone.slice(-10),
      email: email.trim() || "guest@example.com",
      roomId: activeRoom.id,
      roomName: activeRoom.name,
      roomNumber: roomNum,
      checkIn,
      checkOut,
      nights,
      guests,
      mealPlan,
      addOns: pricing.addOnNames,
      totalAmount: pricing.grandTotal,
      otaCommissionSaved: pricing.otaCommissionSaved,
      specialRequests:
        specialRequests.trim() || "Standard direct reservation check-in.",
      status: "Confirmed",
      createdAt: "Just now",
    };

    const updated: HotelPMSState = {
      ...latest,
      reservations: [newReservation, ...latest.reservations],
    };
    saveHotelPMS(updated);
    setPms(updated);
    setVoucher(newReservation);
  };

  const handleSendWhatsAppVoucher = (res: HotelReservation) => {
    const msg = [
      `Hello ${HOTEL_BRAND.name} Reservations Team,`,
      ``,
      `I have completed a direct website booking (Voucher: *${res.id}*):`,
      `• Guest: ${res.guestName}`,
      `• Phone: ${res.phone}`,
      `• Room: ${res.roomName}`,
      `• Dates: ${formatDisplayDate(res.checkIn)} to ${formatDisplayDate(
        res.checkOut
      )} (${res.nights} night${res.nights > 1 ? "s" : ""})`,
      `• Guests: ${res.guests} • Meal Plan: ${res.mealPlan}`,
      ...(res.addOns.length > 0 ? [`• Add-Ons: ${res.addOns.join(", ")}`] : []),
      `• Total Direct Payable: ₹${res.totalAmount.toLocaleString("en-IN")}`,
      ...(res.specialRequests ? [`• Note: ${res.specialRequests}`] : []),
      ``,
      `Please confirm my direct reservation.`,
    ].join("\n");

    window.open(buildHotelWhatsAppUrl(msg), "_blank", "noopener,noreferrer");
  };

  return (
    <div className="bg-[#F7F4EE] text-[#1B241E] pb-24">
      {/* Header */}
      <section className="bg-white border-b border-[#EAE3D7] py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] font-semibold text-[#9E7B4F]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Direct Zero-Commission Reservation Engine
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#1B241E]">
            Reserve Your Stay at{" "}
            <span className="italic text-[#9E7B4F]">{HOTEL_BRAND.name}</span>
          </h1>
          <p className="text-sm sm:text-base text-[#5C645E] max-w-2xl">
            Customize your dates, meal plan, and arrival preferences. Your
            voucher syncs instantly to the Guest Concierge Portal and Private
            Front-Desk PMS.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {voucher ? (
          /* ============================================================ */
          /* DIGITAL RESERVATION VOUCHER                                  */
          /* ============================================================ */
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-2xl mx-auto rounded-3xl bg-white border-2 border-[#9E7B4F]/60 p-7 sm:p-10 shadow-xl space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4" />
                Direct Reservation Confirmed
              </span>
              <span className="font-mono text-sm font-bold px-3.5 py-1.5 rounded-full bg-[#1B241E] text-[#DFC092]">
                Voucher #{voucher.id}
              </span>
            </div>

            <div>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1B241E]">
                We Look Forward to Welcoming You, {voucher.guestName}.
              </h2>
              <p className="text-xs sm:text-sm text-[#6B716C] mt-1">
                You saved approximately{" "}
                <strong className="text-emerald-700">
                  ₹{voucher.otaCommissionSaved.toLocaleString("en-IN")}
                </strong>{" "}
                compared to booking portals.
              </p>
            </div>

            <div className="rounded-2xl bg-[#F7F4EE] border border-[#E6DFD3] p-5 space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-[#6B716C]">Accommodation</span>
                <span className="font-bold text-[#1B241E] text-right">
                  {voucher.roomName} ({voucher.roomNumber})
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#6B716C]">Stay Dates</span>
                <span className="font-semibold text-[#1B241E] text-right">
                  {formatDisplayDate(voucher.checkIn)} →{" "}
                  {formatDisplayDate(voucher.checkOut)} ({voucher.nights}N)
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#6B716C]">Guests & Meal Plan</span>
                <span className="font-semibold text-[#1B241E]">
                  {voucher.guests} Guests • {voucher.mealPlan}
                </span>
              </div>
              {voucher.addOns.length > 0 && (
                <div className="flex justify-between gap-3">
                  <span className="text-[#6B716C]">Add-Ons</span>
                  <span className="text-xs font-medium text-[#3E4741] text-right max-w-[260px]">
                    {voucher.addOns.join(", ")}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-3 pt-3 border-t border-[#E2DACE]">
                <span className="font-bold text-[#1B241E]">
                  Total Direct Payable (Incl. GST)
                </span>
                <span className="font-serif text-2xl font-semibold text-[#1B241E]">
                  ₹{voucher.totalAmount.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSendWhatsAppVoucher(voucher)}
                className="py-3.5 px-5 rounded-full bg-[#25D366] hover:bg-[#2CE070] text-[#081C10] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Send Voucher on WhatsApp
              </button>

              <Link
                href={`/hotel-demo/guest?voucher=${encodeURIComponent(
                  voucher.id
                )}`}
                className="py-3.5 px-5 rounded-full bg-[#1B241E] hover:bg-[#111813] text-[#F7F4EE] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <User className="w-4 h-4 text-[#DFC092]" />
                Open Guest Concierge Portal
              </Link>
            </div>

            <div className="pt-3 border-t border-[#EFE9DF] flex flex-wrap items-center justify-between gap-3 text-xs">
              <Link
                href="/hotel-demo/admin"
                className="inline-flex items-center gap-1.5 font-bold text-amber-900 hover:underline"
              >
                <Lock className="w-3.5 h-3.5" />
                Preview This Reservation in Owner PMS →
              </Link>
              <button
                type="button"
                onClick={() => {
                  setVoucher(null);
                  setGuestName("");
                  setSpecialRequests("");
                }}
                className="text-[#6B716C] hover:text-[#1B241E] font-semibold cursor-pointer"
              >
                Make Another Booking
              </button>
            </div>
          </motion.div>
        ) : (
          /* ============================================================ */
          /* INTERACTIVE RESERVATION FORM + LIVE SUMMARY RECEIPT          */
          /* ============================================================ */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleConfirmBooking}
              className="lg:col-span-8 space-y-6"
            >
              {/* 1. Dates & Guests */}
              <div className="rounded-3xl bg-white border border-[#E8E2D6] p-6 sm:p-8 space-y-5 shadow-xs">
                <div className="text-xs uppercase tracking-[0.2em] font-semibold text-[#9E7B4F]">
                  Step 1 — Stay Dates & Guests
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#5C645E] mb-1.5">
                      Check-In ({HOTEL_BRAND.checkInTime})
                    </label>
                    <input
                      type="date"
                      required
                      min={getOffsetDate(0)}
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] rounded-xl px-3.5 py-3 text-sm focus:outline-none [color-scheme:light]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5C645E] mb-1.5">
                      Check-Out ({HOTEL_BRAND.checkOutTime})
                    </label>
                    <input
                      type="date"
                      required
                      min={checkIn || getOffsetDate(1)}
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] rounded-xl px-3.5 py-3 text-sm focus:outline-none [color-scheme:light]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5C645E] mb-1.5">
                      Total Guests
                    </label>
                    <div className="relative">
                      <Users className="w-4 h-4 text-[#9E7B4F] pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <select
                        value={guests}
                        onChange={(e) => setGuests(Number(e.target.value))}
                        className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none cursor-pointer"
                      >
                        {[1, 2, 3, 4].map((g) => (
                          <option key={g} value={g}>
                            {g} {g === 1 ? "Guest" : "Guests"}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Room Category Selection (Synced With Admin PMS) */}
              <div className="rounded-3xl bg-white border border-[#E8E2D6] p-6 sm:p-8 space-y-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs uppercase tracking-[0.2em] font-semibold text-[#9E7B4F]">
                    Step 2 — Select Suite or Villa
                  </div>
                  <span className="text-[11px] text-[#7B7468]">
                    Rates & availability sync live with Owner PMS
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {DEMO_ROOMS.map((room) => {
                    const ctrl = pms.roomControls[room.id];
                    const paused = ctrl?.paused ?? false;
                    const rate = ctrl?.directRate ?? room.baseDirectRate;
                    const active = selectedRoomId === room.id && !paused;

                    return (
                      <button
                        key={room.id}
                        type="button"
                        disabled={paused}
                        onClick={() => setSelectedRoomId(room.id)}
                        className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between gap-3 ${
                          paused
                            ? "bg-stone-100 border-stone-200 opacity-60 cursor-not-allowed"
                            : active
                            ? "bg-[#F4EFE6] border-[#1B241E] shadow-xs cursor-pointer"
                            : "bg-[#FAF8F4] border-[#E6DFD3] hover:border-[#9E7B4F] cursor-pointer"
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] uppercase tracking-wider font-bold text-[#9E7B4F]">
                              {room.category} • {room.sizeSqFt}
                            </span>
                            {paused ? (
                              <span className="text-[10px] font-bold text-rose-700">
                                Sold Out
                              </span>
                            ) : (
                              active && (
                                <CheckCircle2 className="w-4 h-4 text-[#1B241E]" />
                              )
                            )}
                          </div>
                          <div className="font-serif text-xl font-semibold text-[#1B241E]">
                            {room.name}
                          </div>
                          <div className="text-xs text-[#6B716C] inline-flex items-center gap-1">
                            <BedDouble className="w-3.5 h-3.5" />
                            {room.bedType} • Max {room.maxGuests}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[#E8E2D6] flex items-baseline justify-between">
                          <span className="font-serif text-xl font-semibold text-[#1B241E]">
                            ₹{rate.toLocaleString("en-IN")}
                            <span className="font-sans text-[11px] font-normal text-[#7B7468]">
                              /night
                            </span>
                          </span>
                          <span className="text-[10px] font-bold text-emerald-700">
                            Save {room.otaMarkupPct}%
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Meal Plan & Stay Upsell Add-Ons */}
              <div className="rounded-3xl bg-white border border-[#E8E2D6] p-6 sm:p-8 space-y-6 shadow-xs">
                <div className="space-y-3">
                  <div className="text-xs uppercase tracking-[0.2em] font-semibold text-[#9E7B4F]">
                    Step 3 — Meal Plan & Curated Experiences
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {MEAL_PLANS.map((plan) => {
                      const active = mealPlan === plan.id;
                      return (
                        <button
                          key={plan.id}
                          type="button"
                          onClick={() => setMealPlan(plan.id)}
                          className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-1.5 ${
                            active
                              ? "bg-[#1B241E] text-white border-[#1B241E]"
                              : "bg-[#FAF8F4] text-[#1B241E] border-[#E6DFD3] hover:border-[#9E7B4F]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider ${
                                active ? "text-[#DFC092]" : "text-[#9E7B4F]"
                              }`}
                            >
                              {plan.badge}
                            </span>
                            <span className="text-xs font-bold">
                              {plan.perNightPerGuest === 0
                                ? "Included"
                                : `+₹${plan.perNightPerGuest}/guest`}
                            </span>
                          </div>
                          <div className="text-xs sm:text-sm font-bold">
                            {plan.name}
                          </div>
                          <p
                            className={`text-[11px] leading-relaxed ${
                              active ? "text-white/75" : "text-[#6B716C]"
                            }`}
                          >
                            {plan.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Add-On Upsells */}
                <div className="space-y-2.5 pt-2 border-t border-[#F1ECE2]">
                  <div className="text-xs font-semibold text-[#5C645E]">
                    Enhance Your Stay (Optional Direct Add-Ons)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {STAY_ADDONS.map((addon) => {
                      const selected = selectedAddOnIds.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddOn(addon.id)}
                          className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-start justify-between gap-3 ${
                            selected
                              ? "bg-[#F4EFE6] border-[#9E7B4F]"
                              : "bg-[#FAF8F4] border-[#E6DFD3] hover:border-[#CFC5B4]"
                          }`}
                        >
                          <div className="space-y-0.5">
                            <div className="text-xs font-bold text-[#1B241E]">
                              {addon.name}
                            </div>
                            <div className="text-[11px] text-[#6B716C]">
                              {addon.desc}
                            </div>
                          </div>
                          <div className="text-right shrink-0 space-y-1">
                            <div className="text-xs font-bold text-[#9E7B4F]">
                              +₹{addon.price.toLocaleString("en-IN")}
                            </div>
                            {selected && (
                              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#1B241E] text-[#DFC092]">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 4. Primary Guest Contact */}
              <div className="rounded-3xl bg-white border border-[#E8E2D6] p-6 sm:p-8 space-y-5 shadow-xs">
                <div className="text-xs uppercase tracking-[0.2em] font-semibold text-[#9E7B4F]">
                  Step 4 — Guest Details
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#5C645E] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="e.g. Kabir Sharma"
                      className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] focus:bg-white rounded-xl px-4 py-3 text-sm focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5C645E] mb-1.5">
                      Mobile / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit number"
                      className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] focus:bg-white rounded-xl px-4 py-3 text-sm focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5C645E] mb-1.5">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] focus:bg-white rounded-xl px-4 py-3 text-sm focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5C645E] mb-1.5">
                    Special Requests (Optional)
                  </label>
                  <input
                    type="text"
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="e.g. Anniversary setup, extra feather pillows, dietary notes, arrival time..."
                    className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] focus:bg-white rounded-xl px-4 py-3 text-sm focus:outline-none"
                  />
                </div>

                {error && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-700">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-4 rounded-full bg-[#1B241E] hover:bg-[#111813] text-[#F7F4EE] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-lg"
                >
                  <Calendar className="w-4 h-4 text-[#DFC092]" />
                  Confirm Direct Reservation — ₹
                  {pricing.grandTotal.toLocaleString("en-IN")}
                </button>
              </div>
            </form>

            {/* Right Sticky Live Itemized Receipt */}
            <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
              <div className="rounded-3xl bg-white border border-[#E8E2D6] overflow-hidden shadow-sm">
                <div className="relative h-40 bg-[#ECE6DB]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeRoom.image}
                    alt={activeRoom.name}
                    onError={(e) =>
                      applyHotelFallback(e, activeRoom.fallbackImage)
                    }
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#151D18]/85 via-transparent to-transparent" />
                  <div className="absolute bottom-3.5 left-4 right-4 text-white">
                    <div className="text-[10px] uppercase tracking-widest font-bold text-[#DFC092]">
                      Selected Accommodation
                    </div>
                    <div className="font-serif text-xl font-medium">
                      {activeRoom.name}
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div className="space-y-2.5 text-xs sm:text-sm">
                    <div className="flex justify-between text-[#5C645E]">
                      <span>
                        ₹{directRate.toLocaleString("en-IN")} × {nights} night
                        {nights > 1 ? "s" : ""}
                      </span>
                      <span className="font-semibold text-[#1B241E]">
                        ₹{pricing.roomSubtotal.toLocaleString("en-IN")}
                      </span>
                    </div>

                    <div className="flex justify-between text-[#5C645E]">
                      <span>Meal Plan ({mealPlan})</span>
                      <span className="font-semibold text-[#1B241E]">
                        {pricing.mealSubtotal === 0
                          ? "Free Direct"
                          : `₹${pricing.mealSubtotal.toLocaleString("en-IN")}`}
                      </span>
                    </div>

                    {pricing.addOnsSubtotal > 0 && (
                      <div className="flex justify-between text-[#5C645E]">
                        <span>
                          Stay Add-Ons ({pricing.addOnNames.length})
                        </span>
                        <span className="font-semibold text-[#1B241E]">
                          ₹{pricing.addOnsSubtotal.toLocaleString("en-IN")}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between text-[#5C645E]">
                      <span>Estimated GST ({pricing.gstPct}%)</span>
                      <span className="font-semibold text-[#1B241E]">
                        ₹{pricing.taxes.toLocaleString("en-IN")}
                      </span>
                    </div>

                    <div className="pt-3 border-t border-[#EFE9DF] flex items-baseline justify-between">
                      <span className="font-bold text-[#1B241E]">
                        Direct Total
                      </span>
                      <span className="font-serif text-3xl font-semibold text-[#1B241E]">
                        ₹{pricing.grandTotal.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  {/* Direct Savings Box */}
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-900 space-y-1">
                    <div className="flex items-center justify-between font-bold">
                      <span className="inline-flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                        Direct Booking Savings
                      </span>
                      <span>
                        ₹{pricing.otaCommissionSaved.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <p className="text-[11px] text-emerald-800/80">
                      Typical OTA Portal Total: ~₹
                      {pricing.otaEquivalent.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-amber-50/90 border border-amber-200 p-5 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider font-extrabold text-amber-900">
                  <Lock className="w-3.5 h-3.5" /> Live PMS Sync Demo
                </div>
                <p className="text-xs text-amber-950/80 leading-relaxed">
                  Complete a test booking here, then open{" "}
                  <strong>Owner PMS</strong>—both the reservation and your OTA
                  commission savings appear immediately.
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default function HotelBookPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-sm text-[#6B716C]">
          Loading direct reservation engine...
        </div>
      }
    >
      <BookingEngineContent />
    </Suspense>
  );
}