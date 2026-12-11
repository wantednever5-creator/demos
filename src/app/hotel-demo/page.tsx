// src/app/hotel-demo/page.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BedDouble,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  Users,
  X,
} from "lucide-react";
import CinematicReel from "@/components/hotel-demo/CinematicReel";
import {
  CURATED_OFFERS,
  CinemaScene,
  DEMO_ROOMS,
  DINING_VENUES,
  EVENT_SPACES,
  HERO_CINEMA_SCENES,
  HOTEL_BRAND,
  HOTEL_FAQS,
  HOTEL_MEDIA,
  HOTEL_REVIEWS,
  OWNER_ROI_HIGHLIGHTS,
  SPA_RITUALS,
  applyHotelFallback,
} from "@/lib/hotelDemoData";
import {
  HotelPMSState,
  getInitialHotelPMS,
  getOffsetDate,
  loadHotelPMS,
} from "@/lib/hotelDemoStore";

const WELLNESS_SCENES: CinemaScene[] = [
  {
    id: "spa-stone",
    image: HOTEL_MEDIA.spa,
    fallback: HOTEL_MEDIA.spaCandle,
    eyebrow: "Wellness Sanctuary",
    caption: "Warm basalt stone & cedarwood rituals",
  },
  {
    id: "spa-candle",
    image: HOTEL_MEDIA.spaCandle,
    fallback: HOTEL_MEDIA.spa,
    eyebrow: "Botanical Stillness",
    caption: "Candlelit heritage therapies for mind and body",
  },
];

const EASE_LUXURY = [0.22, 1, 0.36, 1] as const;

export default function HotelDemoHomePage() {
  const router = useRouter();
  const offersScrollRef = useRef<HTMLDivElement | null>(null);

  const [checkIn, setCheckIn] = useState(() => getOffsetDate(1));
  const [checkOut, setCheckOut] = useState(() => getOffsetDate(3));
  const [guests, setGuests] = useState(2);
  const [mobileBookingOpen, setMobileBookingOpen] = useState(false);

  const [activeVenueIdx, setActiveVenueIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [pms, setPms] = useState<HotelPMSState>(() => getInitialHotelPMS());

  useEffect(() => {
    setPms(loadHotelPMS());
  }, []);

  const handleBookingSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      checkIn,
      checkOut,
      guests: String(guests),
    });
    setMobileBookingOpen(false);
    router.push(`/hotel-demo/book?${params.toString()}`);
  };

  const scrollOffers = (direction: "prev" | "next") => {
    const el = offersScrollRef.current;
    if (!el) return;
    const distance = Math.min(el.clientWidth * 0.82, 420);
    el.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: "smooth",
    });
  };

  const activeVenue = DINING_VENUES[activeVenueIdx] || DINING_VENUES[0];

  return (
    <div className="bg-[#FAF8F5] text-[#1A1816] overflow-x-clip">
      {/* ================================================================= */}
      {/* 1. FULL-VIEWPORT LOOPED VIDEO HERO                                */}
      {/* ================================================================= */}
      <section className="relative min-h-[100svh] flex flex-col justify-between pt-24 pb-8 sm:pb-12">
        <div className="absolute inset-0">
          <CinematicReel
            scenes={HERO_CINEMA_SCENES}
            videoSrc={HOTEL_MEDIA.heroVideo}
            intervalMs={6800}
            showSceneBar
          />
        </div>

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-5 sm:px-8 max-w-4xl mx-auto py-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE_LUXURY }}
            className="flex items-center gap-3 mb-5"
          >
            <span className="w-8 sm:w-12 h-[1px] bg-[#D4AF63]" />
            <span className="text-[10px] sm:text-xs uppercase tracking-[0.32em] text-[#E5C987] font-medium">
              Example Location • {HOTEL_BRAND.rating} ★ Sanctuary
            </span>
            <span className="w-8 sm:w-12 h-[1px] bg-[#D4AF63]" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.1, ease: EASE_LUXURY }}
            className="text-4xl sm:text-6xl lg:text-[72px] font-normal tracking-[0.06em] uppercase leading-[1.08] text-white drop-shadow-sm"
            style={{ fontFamily: "var(--font-hd-display), serif" }}
          >
            Timeless Grace,
            <span className="block font-serif italic normal-case tracking-normal text-[#E5C987] text-4xl sm:text-6xl lg:text-[74px] mt-1">
              Quietly Unrushed.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.22, ease: EASE_LUXURY }}
            className="mt-5 text-sm sm:text-base text-white/85 max-w-xl leading-relaxed font-light"
          >
            An architectural sanctuary of private courtyard villas, heirloom
            dining, and restorative wellness—with guaranteed best direct rates.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.34, ease: EASE_LUXURY }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
          >
            <button
              type="button"
              onClick={() => setMobileBookingOpen(true)}
              className="md:hidden px-7 py-3.5 rounded-full bg-[#AD8B3A] hover:bg-[#C6A24C] text-[#12110F] text-[11px] uppercase tracking-[0.22em] font-bold inline-flex items-center gap-2 cursor-pointer transition-all duration-300 shadow-lg"
            >
              <Calendar className="w-3.5 h-3.5" />
              Check Availability
            </button>

            <Link
              href="/hotel-demo/rooms"
              className="group px-7 py-3.5 rounded-full border border-white/40 hover:border-[#D4AF63] bg-black/30 hover:bg-[#AD8B3A] backdrop-blur-md text-white hover:text-[#12110F] text-[11px] uppercase tracking-[0.22em] font-semibold inline-flex items-center gap-2 transition-all duration-500 hover:-translate-y-0.5"
            >
              Explore Suites
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>

            <Link
              href="/hotel-demo/guest"
              className="hidden sm:inline-flex px-7 py-3.5 rounded-full border border-white/25 hover:border-white/60 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white text-[11px] uppercase tracking-[0.22em] font-medium items-center gap-2 transition-all duration-300 hover:-translate-y-0.5"
            >
              Guest Concierge
            </Link>
          </motion.div>
        </div>

        {/* Desktop Glass Booking Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.42, ease: EASE_LUXURY }}
          className="relative z-10 hidden md:block max-w-5xl w-full mx-auto px-6"
        >
          <form
            onSubmit={handleBookingSearch}
            className="rounded-2xl overflow-hidden bg-[#FAF8F5]/95 backdrop-blur-xl border border-[#D9CEB8] shadow-[0_28px_70px_-20px_rgba(0,0,0,0.55)] grid grid-cols-12 items-stretch"
          >
            <div className="col-span-3 px-5 py-4 border-r border-[#E6DEC9]">
              <label className="block text-[9px] uppercase tracking-[0.24em] font-semibold text-[#8C7A56] mb-1">
                Check-In
              </label>
              <input
                type="date"
                min={getOffsetDate(0)}
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full bg-transparent text-sm font-medium text-[#1A1816] focus:outline-none [color-scheme:light]"
              />
            </div>

            <div className="col-span-3 px-5 py-4 border-r border-[#E6DEC9]">
              <label className="block text-[9px] uppercase tracking-[0.24em] font-semibold text-[#8C7A56] mb-1">
                Check-Out
              </label>
              <input
                type="date"
                min={checkIn || getOffsetDate(1)}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full bg-transparent text-sm font-medium text-[#1A1816] focus:outline-none [color-scheme:light]"
              />
            </div>

            <div className="col-span-3 px-5 py-4 border-r border-[#E6DEC9]">
              <label className="block text-[9px] uppercase tracking-[0.24em] font-semibold text-[#8C7A56] mb-1">
                Guests
              </label>
              <div className="relative flex items-center">
                <Users className="w-3.5 h-3.5 text-[#AD8B3A] mr-2 shrink-0" />
                <select
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full bg-transparent text-sm font-medium text-[#1A1816] focus:outline-none cursor-pointer"
                >
                  {[1, 2, 3, 4].map((g) => (
                    <option key={g} value={g}>
                      {g} {g === 1 ? "Adult Guest" : "Guests"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="group col-span-3 bg-[#12110F] hover:bg-[#AD8B3A] text-[#FAF8F5] hover:text-[#12110F] text-[11px] uppercase tracking-[0.22em] font-bold flex items-center justify-center gap-2 transition-all duration-500 cursor-pointer"
            >
              Check Rates
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-300" />
            </button>
          </form>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-[11px] text-white/80 tracking-wide">
            {HOTEL_BRAND.directBenefits.map((perk) => (
              <span key={perk} className="inline-flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-[#D4AF63]" />
                {perk}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Mobile Scroll Cue */}
        <div className="relative z-10 md:hidden flex flex-col items-center gap-1.5 pb-1">
          <span className="text-[9px] uppercase tracking-[0.28em] text-white/70">
            Scroll To Explore
          </span>
          <motion.div
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          >
            <ChevronDown className="w-4 h-4 text-[#D4AF63]" />
          </motion.div>
        </div>
      </section>

      {/* Mobile Slide-Up Reservation Sheet */}
      <AnimatePresence>
        {mobileBookingOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileBookingOpen(false)}
            className="md:hidden fixed inset-0 z-[70] bg-black/70 backdrop-blur-xs flex items-end"
          >
            <motion.form
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 36 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleBookingSearch}
              className="w-full rounded-t-3xl bg-[#FAF8F5] border-t-2 border-[#AD8B3A] p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[#E5DEC9] pb-3.5">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.24em] text-[#9A7A32] font-semibold">
                    Direct Reservation
                  </div>
                  <div className="font-serif text-2xl text-[#1A1816]">
                    Select Your Dates
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileBookingOpen(false)}
                  className="p-2 rounded-full border border-[#DCD2BE] text-[#1A1816] cursor-pointer"
                  aria-label="Close booking sheet"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#DED5C3] bg-white p-3">
                  <label className="block text-[9px] uppercase tracking-[0.2em] font-semibold text-[#8C7A56] mb-1">
                    Check-In
                  </label>
                  <input
                    type="date"
                    min={getOffsetDate(0)}
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full text-sm font-medium bg-transparent focus:outline-none [color-scheme:light]"
                  />
                </div>
                <div className="rounded-xl border border-[#DED5C3] bg-white p-3">
                  <label className="block text-[9px] uppercase tracking-[0.2em] font-semibold text-[#8C7A56] mb-1">
                    Check-Out
                  </label>
                  <input
                    type="date"
                    min={checkIn || getOffsetDate(1)}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full text-sm font-medium bg-transparent focus:outline-none [color-scheme:light]"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#DED5C3] bg-white p-3">
                <label className="block text-[9px] uppercase tracking-[0.2em] font-semibold text-[#8C7A56] mb-1">
                  Guests
                </label>
                <select
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full text-sm font-medium bg-transparent focus:outline-none"
                >
                  {[1, 2, 3, 4].map((g) => (
                    <option key={g} value={g}>
                      {g} {g === 1 ? "Adult Guest" : "Guests"}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-full bg-[#12110F] text-[#E5C987] text-xs uppercase tracking-[0.24em] font-bold"
              >
                View Guaranteed Direct Rates
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================================================================= */}
      {/* 2. EDITORIAL OPENING STATEMENT                                    */}
      {/* ================================================================= */}
      <section className="py-16 sm:py-24 border-b border-[#EAE3D4]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, ease: EASE_LUXURY }}
          className="max-w-3xl mx-auto px-5 sm:px-8 text-center space-y-5"
        >
          <div className="flex items-center justify-center gap-4">
            <span className="w-10 h-[1px] bg-[#AD8B3A]" />
            <span className="text-[10px] uppercase tracking-[0.3em] text-[#9A7A32] font-semibold">
              The Sanctuary
            </span>
            <span className="w-10 h-[1px] bg-[#AD8B3A]" />
          </div>

          <h2
            className="text-2xl sm:text-4xl lg:text-[42px] font-normal uppercase tracking-[0.06em] leading-snug text-[#1A1816]"
            style={{ fontFamily: "var(--font-hd-display), serif" }}
          >
            Where Heritage Warmth Meets Contemporary Stillness
          </h2>

          <p className="font-serif text-lg sm:text-xl text-[#57524B] leading-relaxed">
            Crafted around sunlit limestone courtyards, private plunge pools,
            and unhurried service—{HOTEL_BRAND.name} welcomes discerning
            travellers with direct-stay privileges found nowhere on third-party
            portals.
          </p>
        </motion.div>
      </section>

      {/* ================================================================= */}
      {/* 3. EXCLUSIVELY FOR YOU — SCROLLBAR-FREE SWIPE CAROUSEL            */}
      {/* ================================================================= */}
      <section className="py-16 sm:py-24 bg-white border-b border-[#EAE3D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
            <div className="space-y-2.5">
              <div className="flex items-center gap-3">
                <span className="w-8 h-[1px] bg-[#AD8B3A]" />
                <span className="text-[10px] uppercase tracking-[0.28em] text-[#9A7A32] font-semibold">
                  Exclusively For You
                </span>
              </div>
              <h2
                className="text-2xl sm:text-4xl uppercase tracking-[0.06em] text-[#1A1816]"
                style={{ fontFamily: "var(--font-hd-display), serif" }}
              >
                Curated Stays & Privileges
              </h2>
            </div>

            <div className="hidden sm:flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => scrollOffers("prev")}
                aria-label="Previous offer"
                className="w-11 h-11 rounded-full border border-[#D8CEBA] hover:border-[#AD8B3A] hover:bg-[#12110F] hover:text-[#E5C987] flex items-center justify-center transition-all duration-300 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollOffers("next")}
                aria-label="Next offer"
                className="w-11 h-11 rounded-full border border-[#D8CEBA] hover:border-[#AD8B3A] hover:bg-[#12110F] hover:text-[#E5C987] flex items-center justify-center transition-all duration-300 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={offersScrollRef}
            className="flex gap-5 sm:gap-6 overflow-x-auto overflow-y-hidden snap-x snap-mandatory pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 hd-no-scrollbar"
          >
            {CURATED_OFFERS.map((offer, idx) => (
              <motion.article
                key={offer.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.08,
                  ease: EASE_LUXURY,
                }}
                className="snap-start shrink-0 w-[82vw] sm:w-[370px] lg:w-[390px] group rounded-2xl overflow-hidden bg-[#FAF8F5] border border-[#E6DEC9] hover:border-[#AD8B3A] transition-all duration-500 hover:shadow-[0_18px_45px_-22px_rgba(18,17,15,0.22)] flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#1D1B18]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={offer.image}
                      alt={offer.title}
                      onError={(e) => applyHotelFallback(e, offer.fallback)}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    <span className="absolute top-4 left-4 px-3.5 py-1 rounded-full bg-[#12110F]/85 backdrop-blur-sm border border-[#D4AF63]/40 text-[10px] uppercase tracking-[0.2em] text-[#E5C987] font-semibold">
                      {offer.perk}
                    </span>
                  </div>

                  <div className="p-6 space-y-3">
                    <div className="text-[10px] uppercase tracking-[0.24em] text-[#9A7A32] font-semibold">
                      {offer.tag}
                    </div>
                    <h3
                      className="text-xl uppercase tracking-[0.04em] text-[#1A1816]"
                      style={{ fontFamily: "var(--font-hd-display), serif" }}
                    >
                      {offer.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5C574F] leading-relaxed">
                      {offer.subtitle}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 border-t border-[#EAE3D4] flex items-center justify-between">
                  <Link
                    href={offer.href}
                    className="text-[11px] uppercase tracking-[0.22em] font-bold text-[#1A1816] group-hover:text-[#9A7A32] inline-flex items-center gap-2 transition-colors duration-300"
                  >
                    {offer.ctaLabel}
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform duration-300" />
                  </Link>
                  <span className="w-6 h-[1px] bg-[#AD8B3A]/60 group-hover:w-12 transition-all duration-500" />
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. SUITES & PRIVATE VILLAS (LIVE-SYNCED TO OWNER PMS)             */}
      {/* ================================================================= */}
      <section className="py-16 sm:py-24 bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="w-8 h-[1px] bg-[#AD8B3A]" />
                <span className="text-[10px] uppercase tracking-[0.28em] text-[#9A7A32] font-semibold">
                  Accommodations
                </span>
              </div>
              <h2
                className="text-2xl sm:text-4xl uppercase tracking-[0.06em] text-[#1A1816]"
                style={{ fontFamily: "var(--font-hd-display), serif" }}
              >
                Suites & Private Villas
              </h2>
              <p className="text-xs sm:text-sm text-[#5C574F] leading-relaxed">
                Guaranteed direct nightly tariffs—live-synced with our property
                desk and 18–22% lower than travel aggregators.
              </p>
            </div>

            <Link
              href="/hotel-demo/rooms"
              className="group self-start md:self-auto px-7 py-3.5 rounded-full bg-[#12110F] hover:bg-[#AD8B3A] text-[#FAF8F5] hover:text-[#12110F] text-[11px] uppercase tracking-[0.2em] font-semibold inline-flex items-center gap-2.5 transition-all duration-500 hover:-translate-y-0.5 shadow-sm hover:shadow-lg"
            >
              Explore All Suites
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </div>

          <div className="flex md:grid md:grid-cols-2 gap-5 lg:gap-8 overflow-x-auto md:overflow-visible overflow-y-hidden snap-x snap-mandatory pb-2 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0 hd-no-scrollbar">
            {DEMO_ROOMS.map((room, idx) => {
              const liveCtrl = pms.roomControls[room.id];
              const directRate = liveCtrl?.directRate ?? room.baseDirectRate;
              const isPaused = liveCtrl?.paused ?? false;
              const otaRate = Math.round(
                directRate * (1 + room.otaMarkupPct / 100)
              );

              return (
                <motion.article
                  key={room.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{
                    duration: 0.6,
                    delay: idx * 0.07,
                    ease: EASE_LUXURY,
                  }}
                  className="snap-start shrink-0 w-[85vw] md:w-auto group rounded-2xl overflow-hidden bg-white border border-[#E6DEC9] hover:border-[#AD8B3A] transition-all duration-500 flex flex-col justify-between shadow-[0_12px_36px_-26px_rgba(18,17,15,0.22)] hover:shadow-[0_24px_50px_-24px_rgba(18,17,15,0.28)]"
                >
                  <div>
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#1D1B18]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={room.image}
                        alt={room.name}
                        onError={(e) =>
                          applyHotelFallback(e, room.fallbackImage)
                        }
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

                      <div className="absolute top-4 left-4 flex items-center gap-2">
                        <span className="px-3.5 py-1 rounded-full bg-[#12110F]/80 backdrop-blur-sm text-[10px] uppercase tracking-[0.2em] text-[#E5C987] font-semibold">
                          {room.category}
                        </span>
                        {isPaused && (
                          <span className="px-3 py-1 rounded-full bg-rose-700 text-white text-[10px] uppercase tracking-wider font-bold">
                            Paused by Desk
                          </span>
                        )}
                      </div>

                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] text-white/90 tracking-wide">
                        <span className="inline-flex items-center gap-1.5">
                          <BedDouble className="w-3.5 h-3.5 text-[#D4AF63]" />
                          {room.bedType} • {room.sizeSqFt}
                        </span>
                        <span>Up to {room.maxGuests} Guests</span>
                      </div>
                    </div>

                    <div className="p-6 sm:p-7 space-y-2.5">
                      <h3
                        className="text-xl sm:text-2xl uppercase tracking-[0.04em] text-[#1A1816]"
                        style={{ fontFamily: "var(--font-hd-display), serif" }}
                      >
                        {room.name}
                      </h3>
                      <p className="font-serif text-base sm:text-lg text-[#5C574F] leading-relaxed">
                        {room.tagline}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 sm:px-7 pb-6 sm:pb-7 pt-4 border-t border-[#EFE9DC] flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-[#8E8577] line-through">
                          ₹{otaRate.toLocaleString("en-IN")} OTA
                        </span>
                        <span className="text-[10px] uppercase tracking-wider font-bold text-[#0F6E4A]">
                          Save {room.otaMarkupPct}% Direct
                        </span>
                      </div>
                      <div className="font-serif text-2xl sm:text-3xl font-semibold text-[#1A1816]">
                        ₹{directRate.toLocaleString("en-IN")}
                        <span className="font-sans text-[11px] font-normal text-[#7B7468]">
                          {" "}
                          / night
                        </span>
                      </div>
                    </div>

                    {isPaused ? (
                      <span className="px-5 py-2.5 rounded-full bg-stone-100 text-stone-400 text-[10px] uppercase tracking-[0.2em] font-bold">
                        Sold Out
                      </span>
                    ) : (
                      <Link
                        href={`/hotel-demo/book?room=${room.id}`}
                        className="group/btn px-6 py-3 rounded-full bg-[#12110F] hover:bg-[#AD8B3A] text-[#FAF8F5] hover:text-[#12110F] text-[10px] uppercase tracking-[0.22em] font-bold inline-flex items-center gap-2 transition-all duration-500 hover:-translate-y-0.5 shadow-xs"
                      >
                        Reserve
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform duration-300" />
                      </Link>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 5. SIGNATURE CULINARY SHOWCASE                                    */}
      {/* ================================================================= */}
      <section className="py-16 sm:py-24 bg-white border-y border-[#EAE3D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="w-8 h-[1px] bg-[#AD8B3A]" />
                <span className="text-[10px] uppercase tracking-[0.28em] text-[#9A7A32] font-semibold">
                  Signature Dining
                </span>
              </div>
              <h2
                className="text-2xl sm:text-4xl uppercase tracking-[0.06em] text-[#1A1816]"
                style={{ fontFamily: "var(--font-hd-display), serif" }}
              >
                Our Culinary Destinations
              </h2>
            </div>

            <div className="flex rounded-full border border-[#DFD6C3] bg-[#FAF8F5] p-1 w-fit">
              {DINING_VENUES.map((venue, idx) => {
                const active = activeVenueIdx === idx;
                return (
                  <button
                    key={venue.id}
                    type="button"
                    onClick={() => setActiveVenueIdx(idx)}
                    className={`relative px-4 sm:px-5 py-2 rounded-full text-[10px] sm:text-[11px] uppercase tracking-[0.18em] font-semibold transition-colors cursor-pointer ${
                      active
                        ? "text-[#12110F]"
                        : "text-[#6D665C] hover:text-[#1A1816]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hd-home-dining-tab"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-[#AD8B3A]"
                      />
                    )}
                    <span className="relative z-10">{venue.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeVenue.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: EASE_LUXURY }}
              className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-[#E6DEC9] bg-[#FAF8F5] overflow-hidden"
            >
              <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[380px] bg-[#1A1816] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeVenue.image}
                  alt={activeVenue.name}
                  onError={(e) =>
                    applyHotelFallback(e, HOTEL_MEDIA.heroFallback)
                  }
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <div className="text-[10px] uppercase tracking-[0.24em] text-[#E5C987] font-semibold">
                    {activeVenue.cuisine} • {activeVenue.hours}
                  </div>
                  <h3
                    className="text-2xl sm:text-3xl uppercase tracking-[0.06em] mt-1"
                    style={{ fontFamily: "var(--font-hd-display), serif" }}
                  >
                    {activeVenue.name}
                  </h3>
                </div>
              </div>

              <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  <p className="font-serif text-lg sm:text-xl text-[#4E4942] leading-relaxed">
                    {activeVenue.subtitle}
                  </p>

                  <div className="divide-y divide-[#E7E0D0]">
                    {activeVenue.dishes.slice(0, 3).map((dish) => (
                      <div
                        key={dish.name}
                        className="py-3.5 first:pt-0 flex items-start justify-between gap-4"
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#1A1816]">
                            {dish.name}
                          </div>
                          <div className="text-xs text-[#6B645A] mt-0.5">
                            {dish.note}
                          </div>
                        </div>
                        <span className="font-serif text-lg font-semibold text-[#9A7A32] shrink-0">
                          {dish.price}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/hotel-demo/dining"
                    className="group inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.22em] font-bold text-[#1A1816] hover:text-[#9A7A32] transition-colors"
                  >
                    Explore Full Menus & Reserve Table
                    <ArrowRight className="w-4 h-4 text-[#AD8B3A] group-hover:translate-x-1 transition-transform duration-300" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 6. EVENTS, CONFERENCES & TIMELESS WEDDINGS TRIPTYCH               */}
      {/* ================================================================= */}
      <section className="py-16 sm:py-24 bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <div className="flex items-center justify-center gap-3">
              <span className="w-8 h-[1px] bg-[#AD8B3A]" />
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#9A7A32] font-semibold">
                Events & Celebrations
              </span>
              <span className="w-8 h-[1px] bg-[#AD8B3A]" />
            </div>
            <h2
              className="text-2xl sm:text-4xl uppercase tracking-[0.06em] text-[#1A1816]"
              style={{ fontFamily: "var(--font-hd-display), serif" }}
            >
              Timeless Gatherings & Conferences
            </h2>
            <p className="font-serif text-lg text-[#5C574F]">
              From intimate lantern-lit weddings to executive boardroom retreats
              tailored down to the finest detail.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
            {EVENT_SPACES.map((space, idx) => (
              <motion.div
                key={space.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.08,
                  ease: EASE_LUXURY,
                }}
              >
                <Link
                  href="/hotel-demo/events"
                  className="group relative block rounded-2xl aspect-[4/5] sm:aspect-[3/4] overflow-hidden bg-[#1A1816] border border-[#E5DEC9]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={space.image}
                    alt={space.name}
                    onError={(e) =>
                      applyHotelFallback(e, HOTEL_MEDIA.heroFallback)
                    }
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F0E0C]/90 via-[#0F0E0C]/25 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 p-6 space-y-2 text-white">
                    <div className="text-[10px] uppercase tracking-[0.24em] text-[#E5C987] font-semibold">
                      {space.tag} • {space.capacity}
                    </div>
                    <h3
                      className="text-xl uppercase tracking-[0.05em]"
                      style={{ fontFamily: "var(--font-hd-display), serif" }}
                    >
                      {space.name}
                    </h3>
                    <div className="pt-2 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-white/85 group-hover:text-[#E5C987] transition-colors">
                      Discover Venue
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-300" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 7. DARK OBSIDIAN WELLNESS SANCTUARY                               */}
      {/* ================================================================= */}
      <section className="relative bg-[#12110F] text-[#FAF8F5] overflow-hidden border-y border-[#AD8B3A]/30">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 relative min-h-[340px] sm:min-h-[460px]">
            <CinematicReel
              scenes={WELLNESS_SCENES}
              videoSrc={HOTEL_MEDIA.wellnessVideo}
              intervalMs={6000}
            />
            <div className="absolute bottom-6 left-6 z-10 px-4 py-2 rounded-full bg-black/55 backdrop-blur-md border border-[#D4AF63]/40 text-[10px] uppercase tracking-[0.26em] text-[#E5C987]">
              Heritage Healing & Botanicals
            </div>
          </div>

          <div className="lg:col-span-6 p-7 sm:p-12 lg:p-16 flex flex-col justify-center space-y-7">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-8 h-[1px] bg-[#D4AF63]" />
                <span className="text-[10px] uppercase tracking-[0.3em] text-[#D4AF63] font-semibold">
                  The Wellness Circle
                </span>
              </div>
              <h2
                className="text-3xl sm:text-4xl lg:text-5xl uppercase tracking-[0.06em] text-white leading-tight"
                style={{ fontFamily: "var(--font-hd-display), serif" }}
              >
                Sanctuary For Mind, Body & Soul
              </h2>
              <p className="font-serif text-lg sm:text-xl text-white/75 leading-relaxed">
                Blending timeless Indian botanical traditions with serene
                contemporary therapies—warm stone rituals, rose hydrosols, and
                sunrise garden breathwork.
              </p>
            </div>

            <div className="divide-y divide-white/10 border-y border-white/10">
              {SPA_RITUALS.map((ritual) => (
                <div
                  key={ritual.name}
                  className="py-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-sm font-medium text-white">
                      {ritual.name}
                    </div>
                    <div className="text-[11px] text-white/55 mt-0.5">
                      {ritual.duration}
                    </div>
                  </div>
                  <span className="font-serif text-lg text-[#E5C987] shrink-0">
                    {ritual.price}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/hotel-demo/dining#wellness"
                className="group px-7 py-3.5 rounded-full bg-[#AD8B3A] hover:bg-[#C6A24C] text-[#12110F] text-[11px] uppercase tracking-[0.22em] font-bold inline-flex items-center gap-2 transition-all duration-300 hover:-translate-y-0.5"
              >
                Explore Wellness
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/hotel-demo/book"
                className="px-6 py-3.5 rounded-full border border-white/25 hover:border-[#D4AF63] text-white hover:text-[#E5C987] text-[11px] uppercase tracking-[0.22em] font-medium transition-all duration-300"
              >
                Add To Stay
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 8. DIRECT REVENUE ENGINE & PORTALS                                */}
      {/* ================================================================= */}
      <section className="py-16 sm:py-24 bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-8 h-[1px] bg-[#AD8B3A]" />
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#9A7A32] font-semibold">
                Zero-Commission Platform
              </span>
            </div>

            <h2
              className="text-2xl sm:text-4xl uppercase tracking-[0.05em] text-[#1A1816] leading-snug"
              style={{ fontFamily: "var(--font-hd-display), serif" }}
            >
              Crafted For Luxury Guests & Hoteliers Alike
            </h2>

            <p className="text-sm text-[#5C574F] leading-relaxed">
              Every reservation placed on this website syncs directly into your
              private Front-Desk PMS and unlocks a personalised pre-arrival
              concierge portal for each guest.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              <Link
                href="/hotel-demo/guest"
                className="p-5 rounded-2xl bg-white border border-[#E5DEC9] hover:border-[#AD8B3A] transition-all duration-300 hover:-translate-y-0.5 group"
              >
                <div className="flex items-center justify-between">
                  <Coffee className="w-4 h-4 text-[#AD8B3A]" />
                  <ArrowRight className="w-4 h-4 text-[#8C7A56] group-hover:translate-x-1 transition-transform" />
                </div>
                <div className="text-xs uppercase tracking-[0.18em] font-bold text-[#1A1816] mt-3.5">
                  Guest Portal
                </div>
                <div className="text-[11px] text-[#6B645A] mt-1">
                  Stay voucher & live concierge
                </div>
              </Link>

              <Link
                href="/hotel-demo/admin"
                className="p-5 rounded-2xl bg-[#12110F] text-white border border-[#AD8B3A]/60 hover:bg-[#1E1C18] transition-all duration-300 hover:-translate-y-0.5 group"
              >
                <div className="flex items-center justify-between">
                  <Lock className="w-4 h-4 text-[#E5C987]" />
                  <span className="text-[9px] uppercase tracking-[0.2em] px-2.5 py-0.5 rounded-full bg-[#AD8B3A] text-[#12110F] font-bold">
                    Staff Only
                  </span>
                </div>
                <div className="text-xs uppercase tracking-[0.18em] font-bold text-[#E5C987] mt-3.5">
                  Owner PMS
                </div>
                <div className="text-[11px] text-white/65 mt-1">
                  Live tariffs & OTA savings
                </div>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {OWNER_ROI_HIGHLIGHTS.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                className="rounded-2xl bg-white border border-[#E6DEC9] p-6 space-y-2.5"
              >
                <div className="font-serif text-2xl italic text-[#AD8B3A]">
                  0{idx + 1}
                </div>
                <h3 className="text-sm uppercase tracking-[0.12em] font-bold text-[#1A1816]">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#5C574F] leading-relaxed">
                  {item.detail}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 9. GUEST IMPRESSIONS & FAQS                                       */}
      {/* ================================================================= */}
      <section className="py-16 sm:py-24 bg-white border-y border-[#EAE3D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="space-y-8">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <div className="text-[10px] uppercase tracking-[0.28em] text-[#9A7A32] font-semibold">
                Guest Impressions (Example)
              </div>
              <h2
                className="text-2xl sm:text-4xl uppercase tracking-[0.06em] text-[#1A1816]"
                style={{ fontFamily: "var(--font-hd-display), serif" }}
              >
                Words From Recent Stays
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {HOTEL_REVIEWS.map((review) => (
                <div
                  key={review.author}
                  className="rounded-2xl bg-[#FAF8F5] border border-[#E6DEC9] p-7 flex flex-col justify-between space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-3.5 h-3.5 fill-[#AD8B3A] text-[#AD8B3A]"
                        />
                      ))}
                    </div>
                    <p className="font-serif text-lg text-[#35312C] leading-relaxed">
                      “{review.quote}”
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#E6DEC9]">
                    <div className="text-xs uppercase tracking-[0.16em] font-bold text-[#1A1816]">
                      {review.author}
                    </div>
                    <div className="text-[11px] text-[#7B7468] mt-1">
                      {review.stayType} • Verified Direct Stay
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center space-y-2">
              <div className="text-[10px] uppercase tracking-[0.28em] text-[#9A7A32] font-semibold">
                Before You Arrive
              </div>
              <h3
                className="text-2xl sm:text-3xl uppercase tracking-[0.06em] text-[#1A1816]"
                style={{ fontFamily: "var(--font-hd-display), serif" }}
              >
                Frequently Asked Questions
              </h3>
            </div>

            <div className="divide-y divide-[#E5DEC9] border-y border-[#E5DEC9]">
              {HOTEL_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full py-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <span className="text-sm sm:text-base font-medium text-[#1A1816]">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#AD8B3A] shrink-0 transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <div className="pb-5 text-xs sm:text-sm text-[#5C574F] leading-relaxed">
                            {faq.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 10. EXAMPLE LOCATION & ARRIVAL                                    */}
      {/* ================================================================= */}
      <section className="py-16 sm:py-24 bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl bg-white border border-[#E5DEC9] overflow-hidden">
            <div className="lg:col-span-6 p-7 sm:p-11 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-[1px] bg-[#AD8B3A]" />
                  <span className="text-[10px] uppercase tracking-[0.26em] font-semibold text-[#9A7A32]">
                    Example Location Placeholder
                  </span>
                </div>
                <h2
                  className="text-2xl sm:text-3xl uppercase tracking-[0.05em] text-[#1A1816]"
                  style={{ fontFamily: "var(--font-hd-display), serif" }}
                >
                  Arrival & Directions
                </h2>
                <p className="text-xs sm:text-sm text-[#5C574F] leading-relaxed">
                  Easily tailored with your property's verified Google Maps
                  pin, airport chauffeur timings, and direct reception desk.
                </p>

                <div className="space-y-3 pt-2 text-xs sm:text-sm">
                  <div className="flex items-start gap-3 text-[#2B2825]">
                    <MapPin className="w-4 h-4 text-[#AD8B3A] shrink-0 mt-0.5" />
                    <span>{HOTEL_BRAND.address}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[#6B645A]">
                    <Clock className="w-4 h-4 text-[#AD8B3A] shrink-0" />
                    <span>
                      Check-In {HOTEL_BRAND.checkInTime} • Check-Out{" "}
                      {HOTEL_BRAND.checkOutTime}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 font-semibold text-[#1A1816]">
                    <Phone className="w-4 h-4 text-[#AD8B3A] shrink-0" />
                    <span>{HOTEL_BRAND.phoneDisplay}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[#5C574F]">
                    <Mail className="w-4 h-4 text-[#AD8B3A] shrink-0" />
                    <span>{HOTEL_BRAND.email}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/hotel-demo/book"
                  className="group px-7 py-3.5 rounded-full bg-[#12110F] hover:bg-[#AD8B3A] text-[#FAF8F5] hover:text-[#12110F] text-[11px] uppercase tracking-[0.2em] font-bold inline-flex items-center gap-2 transition-all duration-500 hover:-translate-y-0.5"
                >
                  Reserve Direct
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[#6B645A]">
                  <ShieldCheck className="w-4 h-4 text-[#AD8B3A]" />
                  Best Direct Rate Guaranteed
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[300px] bg-[#1A1816]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={HOTEL_MEDIA.lobby}
                alt="Your Hotel Name grand arrival lobby (Example)"
                onError={(e) => applyHotelFallback(e, HOTEL_MEDIA.heroFallback)}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 rounded-xl bg-[#12110F]/90 backdrop-blur-md border border-[#AD8B3A]/40 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[9px] uppercase tracking-[0.26em] text-[#E5C987] font-semibold">
                    Live Map Embed Slot (Example)
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-white mt-0.5">
                    {HOTEL_BRAND.shortAddress}
                  </div>
                  <div className="text-[11px] text-white/60">
                    {HOTEL_BRAND.landmark}
                  </div>
                </div>
                <span className="px-3.5 py-1.5 rounded-full bg-[#AD8B3A] text-[#12110F] text-[10px] uppercase tracking-[0.18em] font-bold">
                  Google Maps Ready
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}