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
import SpotlightShowcase from "@/components/hotel-demo/SpotlightShowcase";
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
  const suitesScrollRef = useRef<HTMLDivElement | null>(null);

  const [checkIn, setCheckIn] = useState(() => getOffsetDate(1));
  const [checkOut, setCheckOut] = useState(() => getOffsetDate(3));
  const [guests, setGuests] = useState(2);
  const [mobileBookingOpen, setMobileBookingOpen] = useState(false);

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

  const scrollSuites = (dir: "prev" | "next") => {
    const el = suitesScrollRef.current;
    if (!el) return;
    const step = Math.min(el.clientWidth * 0.85, 560);
    el.scrollBy({ left: dir === "next" ? step : -step, behavior: "smooth" });
  };

  return (
    <div className="bg-white text-[#1A1816] overflow-x-clip">
      {/* ================================================================= */}
      {/* 1. FULL-VIEWPORT LOOPED VIDEO HERO                                */}
      {/* ================================================================= */}
      <section className="relative min-h-[100svh] flex flex-col justify-between pt-24 pb-10 sm:pb-12 bg-[#0E0D0B]">
        <div className="absolute inset-0">
          <CinematicReel
            scenes={HERO_CINEMA_SCENES}
            videoSrc={HOTEL_MEDIA.heroVideo}
            intervalMs={6800}
            showSceneBar
          />
        </div>

        {/* Center Editorial Title */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-5 sm:px-8 max-w-4xl mx-auto py-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE_LUXURY }}
            className="flex items-center gap-3 mb-5"
          >
            <span className="w-8 sm:w-12 h-[1px] bg-[#D4AF63]" />
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.34em] text-[#E5C987] font-medium">
              Example Location • {HOTEL_BRAND.rating} ★ Sanctuary
            </span>
            <span className="w-8 sm:w-12 h-[1px] bg-[#D4AF63]" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.08, ease: EASE_LUXURY }}
            className="text-4xl sm:text-6xl lg:text-[72px] font-normal tracking-[0.08em] uppercase leading-[1.08] text-white"
            style={{ fontFamily: "var(--font-hd-display), serif" }}
          >
            Timeless Grace,
            <span className="block font-serif italic normal-case tracking-normal text-[#E5C987] text-4xl sm:text-6xl lg:text-[74px] mt-1 font-normal">
              Quietly Unrushed.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: EASE_LUXURY }}
            className="mt-5 text-xs sm:text-base text-white/85 max-w-xl leading-relaxed font-light"
          >
            An architectural sanctuary of private courtyard villas, heirloom
            dining, and restorative wellness—with guaranteed best direct rates.
          </motion.p>

          {/* Crisp Rectangular Luxury CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.3, ease: EASE_LUXURY }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
          >
            <button
              type="button"
              onClick={() => setMobileBookingOpen(true)}
              className="md:hidden px-7 py-3.5 bg-[#AD8B3A] hover:bg-[#96762C] text-white text-[10px] uppercase tracking-[0.24em] font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Calendar className="w-3.5 h-3.5" />
              Check Availability
            </button>

            <Link
              href="/hotel-demo/rooms"
              className="group px-7 py-3.5 border border-white/50 hover:border-[#AD8B3A] bg-black/25 hover:bg-[#AD8B3A] backdrop-blur-sm text-white text-[10px] uppercase tracking-[0.24em] font-semibold inline-flex items-center gap-2.5 transition-all duration-300"
            >
              Explore Suites
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>

            <Link
              href="/hotel-demo/guest"
              className="hidden sm:inline-flex px-7 py-3.5 border border-white/25 hover:border-white/70 bg-white/10 backdrop-blur-sm text-white text-[10px] uppercase tracking-[0.24em] font-medium items-center gap-2 transition-all duration-300"
            >
              Guest Concierge
            </Link>
          </motion.div>
        </div>

        {/* Desktop Razor-Sharp Booking Bar */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.38, ease: EASE_LUXURY }}
          className="relative z-10 hidden md:block max-w-5xl w-full mx-auto px-6"
        >
          <form
            onSubmit={handleBookingSearch}
            className="bg-white/95 backdrop-blur-md border border-white/40 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] grid grid-cols-12 items-stretch"
          >
            <div className="col-span-3 px-5 py-4 border-r border-[#EAE4D7]">
              <label className="block text-[9px] uppercase tracking-[0.26em] font-semibold text-[#8C7A56] mb-1">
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

            <div className="col-span-3 px-5 py-4 border-r border-[#EAE4D7]">
              <label className="block text-[9px] uppercase tracking-[0.26em] font-semibold text-[#8C7A56] mb-1">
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

            <div className="col-span-3 px-5 py-4 border-r border-[#EAE4D7]">
              <label className="block text-[9px] uppercase tracking-[0.26em] font-semibold text-[#8C7A56] mb-1">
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
              className="group col-span-3 bg-[#AD8B3A] hover:bg-[#12110F] text-white text-[10px] uppercase tracking-[0.24em] font-semibold flex items-center justify-center gap-2 transition-colors duration-300 cursor-pointer"
            >
              Check Rates
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-300" />
            </button>
          </form>

          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-[10px] uppercase tracking-[0.16em] text-white/75">
            {HOTEL_BRAND.directBenefits.map((perk) => (
              <span key={perk} className="inline-flex items-center gap-2">
                <span className="w-1 h-1 bg-[#D4AF63]" />
                {perk}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Mobile Scroll Cue */}
        <div className="relative z-10 md:hidden flex flex-col items-center gap-1.5 pb-2">
          <span className="text-[9px] uppercase tracking-[0.3em] text-white/70">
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
            className="md:hidden fixed inset-0 z-[70] bg-black/75 backdrop-blur-xs flex items-end"
          >
            <motion.form
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 36 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleBookingSearch}
              className="w-full bg-white border-t-2 border-[#AD8B3A] p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[#EAE4D7] pb-3.5">
                <div>
                  <div className="text-[9px] uppercase tracking-[0.28em] text-[#9A7A32] font-semibold">
                    Direct Reservation
                  </div>
                  <div
                    className="text-xl uppercase tracking-[0.06em] text-[#1A1816] mt-0.5"
                    style={{ fontFamily: "var(--font-hd-display), serif" }}
                  >
                    Select Your Dates
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileBookingOpen(false)}
                  className="p-2 text-[#1A1816] cursor-pointer"
                  aria-label="Close booking sheet"
                >
                  <X className="w-5 h-5 stroke-[1.5]" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="border border-[#E5DEC9] p-3">
                  <label className="block text-[9px] uppercase tracking-[0.22em] font-semibold text-[#8C7A56] mb-1">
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
                <div className="border border-[#E5DEC9] p-3">
                  <label className="block text-[9px] uppercase tracking-[0.22em] font-semibold text-[#8C7A56] mb-1">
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

              <div className="border border-[#E5DEC9] p-3">
                <label className="block text-[9px] uppercase tracking-[0.22em] font-semibold text-[#8C7A56] mb-1">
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
                className="w-full py-4 bg-[#AD8B3A] text-white text-[11px] uppercase tracking-[0.24em] font-semibold"
              >
                View Guaranteed Direct Rates
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================================================================= */}
      {/* 2. EXCLUSIVELY FOR YOU — TAJ-INSPIRED SPOTLIGHT CAROUSEL          */}
      {/* ================================================================= */}
      <section className="bg-white pt-16 sm:pt-24">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10 pb-10 sm:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-6 flex items-start gap-4">
            <span className="w-10 sm:w-14 h-[1px] bg-[#1A1816] mt-4 sm:mt-5 shrink-0" />
            <h2
              className="text-3xl sm:text-4xl lg:text-[44px] font-normal uppercase tracking-[0.06em] leading-[1.15] text-[#1A1816]"
              style={{ fontFamily: "var(--font-hd-display), serif" }}
            >
              Exclusively
              <span className="block">For You</span>
            </h2>
          </div>
          <div className="lg:col-span-6 lg:pl-8">
            <p className="text-xs sm:text-sm text-[#5C574F] leading-relaxed font-light max-w-lg">
              Refinement and stillness intertwine with curated direct-stay
              privileges, complimentary artisanal breakfast, and unhurried
              moments on every sojourn.
            </p>
          </div>
        </div>

        <SpotlightShowcase items={CURATED_OFFERS} />
      </section>

      {/* ================================================================= */}
      {/* 3. SUITES & PRIVATE VILLAS (VERTICAL GOLD BAR EDITORIAL CARDS)    */}
      {/* ================================================================= */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10 space-y-12">
          {/* Taj-Style 2-Column Editorial Header */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-6 flex items-start gap-4">
              <span className="w-10 sm:w-14 h-[1px] bg-[#1A1816] mt-4 sm:mt-5 shrink-0" />
              <h2
                className="text-3xl sm:text-4xl lg:text-[44px] font-normal uppercase tracking-[0.06em] leading-[1.15] text-[#1A1816]"
                style={{ fontFamily: "var(--font-hd-display), serif" }}
              >
                Suites &
                <span className="block">Private Villas</span>
              </h2>
            </div>

            <div className="lg:col-span-6 lg:pl-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <p className="text-xs sm:text-sm text-[#5C574F] leading-relaxed font-light max-w-md">
                Guaranteed direct nightly tariffs—live-synced with our property
                desk and 18–22% lower than travel aggregators.
              </p>
              <Link
                href="/hotel-demo/rooms"
                className="shrink-0 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] font-semibold text-[#9A7A32] hover:text-[#1A1816] border-b border-[#AD8B3A] pb-1 transition-colors w-fit"
              >
                Explore All
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Horizontal Editorial Carousel with Circular Edge Arrows */}
          <div className="relative">
            <button
              type="button"
              onClick={() => scrollSuites("prev")}
              aria-label="Previous suite"
              className="hidden lg:flex absolute -left-5 top-[38%] -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white border border-[#E2DACB] shadow-md hover:border-[#AD8B3A] hover:text-[#9A7A32] items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollSuites("next")}
              aria-label="Next suite"
              className="hidden lg:flex absolute -right-5 top-[38%] -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white border border-[#E2DACB] shadow-md hover:border-[#AD8B3A] hover:text-[#9A7A32] items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div
              ref={suitesScrollRef}
              className="flex gap-6 lg:gap-8 overflow-x-auto overflow-y-hidden snap-x snap-mandatory pb-2 -mx-5 px-5 sm:mx-0 sm:px-0 hd-no-scrollbar"
            >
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
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{
                      duration: 0.6,
                      delay: idx * 0.06,
                      ease: EASE_LUXURY,
                    }}
                    className="snap-start shrink-0 w-[84vw] sm:w-[440px] lg:w-[490px] group bg-white flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[16/10] overflow-hidden bg-[#1A1816]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={room.image}
                          alt={room.name}
                          onError={(e) =>
                            applyHotelFallback(e, room.fallbackImage)
                          }
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                        <div className="absolute top-4 left-4 flex items-center gap-2">
                          <span className="px-3 py-1 bg-[#0E0D0B]/80 backdrop-blur-xs text-[9px] uppercase tracking-[0.22em] text-[#E5C987] font-medium">
                            {room.category}
                          </span>
                          {isPaused && (
                            <span className="px-3 py-1 bg-rose-700 text-white text-[9px] uppercase tracking-widest font-semibold">
                              Paused
                            </span>
                          )}
                        </div>

                        <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-[11px] text-white/90">
                          <span className="inline-flex items-center gap-1.5">
                            <BedDouble className="w-3.5 h-3.5 text-[#D4AF63]" />
                            {room.bedType} • {room.sizeSqFt}
                          </span>
                          <span>Max {room.maxGuests}</span>
                        </div>
                      </div>

                      {/* Signature Vertical Gold Bar Title Block */}
                      <div className="pt-6 pb-5 pr-2">
                        <div className="border-l-2 border-[#AD8B3A] pl-4 space-y-2">
                          <h3
                            className="text-lg sm:text-xl uppercase tracking-[0.06em] text-[#1A1816] font-normal"
                            style={{
                              fontFamily: "var(--font-hd-display), serif",
                            }}
                          >
                            {room.name}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#5C574F] leading-relaxed font-light line-clamp-2">
                            {room.tagline}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#EFECE6] flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="text-[#9A9285] line-through">
                            ₹{otaRate.toLocaleString("en-IN")}
                          </span>
                          <span className="text-[#0F6E4A] font-medium">
                            Save {room.otaMarkupPct}% Direct
                          </span>
                        </div>
                        <div className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1816]">
                          ₹{directRate.toLocaleString("en-IN")}
                          <span className="font-sans text-[11px] font-light text-[#7B7468]">
                            {" "}
                            / night
                          </span>
                        </div>
                      </div>

                      {isPaused ? (
                        <span className="text-[10px] uppercase tracking-[0.22em] text-stone-400 font-semibold">
                          Sold Out
                        </span>
                      ) : (
                        <Link
                          href={`/hotel-demo/book?room=${room.id}`}
                          className="px-5 py-2.5 bg-[#AD8B3A] hover:bg-[#12110F] text-white text-[10px] uppercase tracking-[0.22em] font-semibold transition-colors duration-300"
                        >
                          Reserve
                        </Link>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. SIGNATURE CULINARY DESTINATIONS (SIDE-BY-SIDE EDITORIAL)       */}
      {/* ================================================================= */}
      <section className="py-16 sm:py-24 bg-[#FAF9F6] border-y border-[#EFECE6]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-6 flex items-start gap-4">
              <span className="w-10 sm:w-14 h-[1px] bg-[#1A1816] mt-4 sm:mt-5 shrink-0" />
              <h2
                className="text-3xl sm:text-4xl lg:text-[44px] font-normal uppercase tracking-[0.06em] leading-[1.15] text-[#1A1816]"
                style={{ fontFamily: "var(--font-hd-display), serif" }}
              >
                Our Signature
                <span className="block">Culinary Venues</span>
              </h2>
            </div>

            <div className="lg:col-span-6 lg:pl-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <p className="text-xs sm:text-sm text-[#5C574F] leading-relaxed font-light max-w-md">
                Step into heirloom regional kitchens and sunlit terrace lounges
                where slow-simmered craft meets unhurried hospitality.
              </p>
              <Link
                href="/hotel-demo/dining"
                className="shrink-0 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] font-semibold text-[#9A7A32] hover:text-[#1A1816] border-b border-[#AD8B3A] pb-1 transition-colors w-fit"
              >
                Explore Menus
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
            {DINING_VENUES.map((venue, idx) => (
              <motion.article
                key={venue.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.08,
                  ease: EASE_LUXURY,
                }}
                className="group bg-white border border-[#EFECE6]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#1A1816]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={venue.image}
                    alt={venue.name}
                    onError={(e) =>
                      applyHotelFallback(e, HOTEL_MEDIA.heroFallback)
                    }
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                </div>

                <div className="p-6 sm:p-8 space-y-5">
                  <div className="border-l-2 border-[#AD8B3A] pl-4 space-y-2">
                    <div className="text-[10px] uppercase tracking-[0.24em] text-[#9A7A32] font-medium">
                      {venue.cuisine} • {venue.hours}
                    </div>
                    <h3
                      className="text-xl sm:text-2xl uppercase tracking-[0.06em] text-[#1A1816] font-normal"
                      style={{ fontFamily: "var(--font-hd-display), serif" }}
                    >
                      {venue.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5C574F] leading-relaxed font-light">
                      {venue.subtitle}
                    </p>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-[#EFECE6]">
                    <span className="text-xs text-[#7A7368]">
                      Signature: {venue.dishes[0]?.name}
                    </span>
                    <Link
                      href="/hotel-demo/dining"
                      className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.22em] font-semibold text-[#9A7A32] hover:text-[#1A1816] shrink-0 transition-colors"
                    >
                      More
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 5. EVENTS, CONFERENCES & TIMELESS WEDDINGS                        */}
      {/* ================================================================= */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-6 flex items-start gap-4">
              <span className="w-10 sm:w-14 h-[1px] bg-[#1A1816] mt-4 sm:mt-5 shrink-0" />
              <h2
                className="text-3xl sm:text-4xl lg:text-[44px] font-normal uppercase tracking-[0.06em] leading-[1.15] text-[#1A1816]"
                style={{ fontFamily: "var(--font-hd-display), serif" }}
              >
                Events And
                <span className="block">Conferences</span>
              </h2>
            </div>
            <div className="lg:col-span-6 lg:pl-8">
              <p className="text-xs sm:text-sm text-[#5C574F] leading-relaxed font-light max-w-lg">
                Elevate every occasion—from executive leadership summits to
                lantern-lit destination weddings—into an experience to cherish.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {EVENT_SPACES.map((space, idx) => (
              <motion.div
                key={space.id}
                initial={{ opacity: 0, y: 18 }}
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
                  className="group relative block aspect-[4/5] overflow-hidden bg-[#0E0D0B]"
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
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7 space-y-2 text-white">
                    <div className="text-[9px] uppercase tracking-[0.26em] text-[#E5C987] font-medium">
                      {space.tag} • {space.capacity}
                    </div>
                    <h3
                      className="text-lg sm:text-xl uppercase tracking-[0.06em] font-normal"
                      style={{ fontFamily: "var(--font-hd-display), serif" }}
                    >
                      {space.name}
                    </h3>
                    <div className="pt-2 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-white/80 group-hover:text-[#E5C987] transition-colors">
                      Discover Venue
                      <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 6. DARK OBSIDIAN WELLNESS SANCTUARY                               */}
      {/* ================================================================= */}
      <section className="relative bg-[#0E0D0B] text-white overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 relative min-h-[320px] sm:min-h-[460px]">
            <CinematicReel
              scenes={WELLNESS_SCENES}
              videoSrc={HOTEL_MEDIA.wellnessVideo}
              intervalMs={6000}
            />
          </div>

          <div className="lg:col-span-6 p-7 sm:p-12 lg:p-16 flex flex-col justify-center space-y-7">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-8 h-[1px] bg-[#D4AF63]" />
                <span className="text-[10px] uppercase tracking-[0.3em] text-[#E5C987] font-medium">
                  The Wellness Circle
                </span>
              </div>
              <h2
                className="text-3xl sm:text-4xl lg:text-[44px] font-normal uppercase tracking-[0.06em] text-white leading-[1.15]"
                style={{ fontFamily: "var(--font-hd-display), serif" }}
              >
                Sanctuary For Mind, Body & Soul
              </h2>
              <p className="text-xs sm:text-sm text-white/70 leading-relaxed font-light max-w-lg">
                Welcome to a sanctuary that seamlessly blends Indian heritage
                healing with serene contemporary comforts—warm basalt stone
                therapies, rose hydrosols, and sunrise breathwork.
              </p>
            </div>

            <div className="divide-y divide-white/10 border-y border-white/10">
              {SPA_RITUALS.map((ritual) => (
                <div
                  key={ritual.name}
                  className="py-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-sm font-normal text-white">
                      {ritual.name}
                    </div>
                    <div className="text-[11px] text-white/50 mt-0.5">
                      {ritual.duration}
                    </div>
                  </div>
                  <span className="font-serif text-lg text-[#E5C987] shrink-0">
                    {ritual.price}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3.5 pt-1">
              <Link
                href="/hotel-demo/dining#wellness"
                className="px-7 py-3.5 bg-[#AD8B3A] hover:bg-[#96762C] text-white text-[10px] uppercase tracking-[0.24em] font-semibold inline-flex items-center gap-2 transition-colors"
              >
                Explore Wellness
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/hotel-demo/book"
                className="px-6 py-3.5 border border-white/25 hover:border-[#D4AF63] text-white hover:text-[#E5C987] text-[10px] uppercase tracking-[0.24em] font-medium transition-colors"
              >
                Add To Stay
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 7. DIRECT REVENUE ENGINE & PORTALS                                */}
      {/* ================================================================= */}
      <section className="py-16 sm:py-24 bg-[#FAF9F6] border-b border-[#EFECE6]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-8 h-[1px] bg-[#AD8B3A]" />
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#9A7A32] font-semibold">
                Zero-Commission Platform
              </span>
            </div>

            <h2
              className="text-2xl sm:text-4xl font-normal uppercase tracking-[0.06em] text-[#1A1816] leading-snug"
              style={{ fontFamily: "var(--font-hd-display), serif" }}
            >
              Built For Guests & Hoteliers Alike
            </h2>

            <p className="text-xs sm:text-sm text-[#5C574F] leading-relaxed font-light">
              Every reservation placed on this website syncs directly into your
              private Front-Desk PMS and unlocks a personalised pre-arrival
              concierge portal for each guest.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              <Link
                href="/hotel-demo/guest"
                className="p-5 bg-white border border-[#E6E0D4] hover:border-[#AD8B3A] transition-colors group"
              >
                <div className="flex items-center justify-between">
                  <Coffee className="w-4 h-4 text-[#AD8B3A]" />
                  <ArrowRight className="w-4 h-4 text-[#8C7A56] group-hover:translate-x-1 transition-transform" />
                </div>
                <div className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#1A1816] mt-3.5">
                  Guest Portal
                </div>
                <div className="text-[11px] text-[#6B645A] mt-1 font-light">
                  Stay voucher & live concierge
                </div>
              </Link>

              <Link
                href="/hotel-demo/admin"
                className="p-5 bg-[#0E0D0B] text-white border border-[#AD8B3A]/60 hover:bg-[#1A1816] transition-colors group"
              >
                <div className="flex items-center justify-between">
                  <Lock className="w-4 h-4 text-[#E5C987]" />
                  <span className="text-[9px] uppercase tracking-[0.2em] px-2 py-0.5 bg-[#AD8B3A] text-white font-semibold">
                    Staff
                  </span>
                </div>
                <div className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#E5C987] mt-3.5">
                  Owner PMS
                </div>
                <div className="text-[11px] text-white/60 mt-1 font-light">
                  Live tariffs & OTA savings
                </div>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {OWNER_ROI_HIGHLIGHTS.map((item, idx) => (
              <div
                key={item.title}
                className="bg-white border border-[#EFECE6] p-6 space-y-2.5"
              >
                <div className="font-serif text-2xl italic text-[#AD8B3A]">
                  0{idx + 1}
                </div>
                <h3 className="text-xs uppercase tracking-[0.16em] font-semibold text-[#1A1816]">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#5C574F] leading-relaxed font-light">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 8. GUEST IMPRESSIONS & FAQS                                       */}
      {/* ================================================================= */}
      <section className="py-16 sm:py-24 bg-white border-b border-[#EFECE6]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10 space-y-16">
          <div className="space-y-10">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <div className="text-[10px] uppercase tracking-[0.3em] text-[#9A7A32] font-medium">
                Guest Impressions (Example)
              </div>
              <h2
                className="text-2xl sm:text-4xl font-normal uppercase tracking-[0.06em] text-[#1A1816]"
                style={{ fontFamily: "var(--font-hd-display), serif" }}
              >
                Words From Recent Stays
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {HOTEL_REVIEWS.map((review) => (
                <div
                  key={review.author}
                  className="bg-[#FAF9F6] border border-[#EFECE6] p-7 flex flex-col justify-between space-y-6"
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
                  <div className="pt-4 border-t border-[#E6E0D4]">
                    <div className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#1A1816]">
                      {review.author}
                    </div>
                    <div className="text-[11px] text-[#7B7468] mt-1 font-light">
                      {review.stayType} • Verified Direct Stay
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center space-y-2">
              <div className="text-[10px] uppercase tracking-[0.3em] text-[#9A7A32] font-medium">
                Before You Arrive
              </div>
              <h3
                className="text-2xl sm:text-3xl font-normal uppercase tracking-[0.06em] text-[#1A1816]"
                style={{ fontFamily: "var(--font-hd-display), serif" }}
              >
                Frequently Asked Questions
              </h3>
            </div>

            <div className="divide-y divide-[#EAE4D7] border-y border-[#EAE4D7]">
              {HOTEL_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full py-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <span className="text-sm sm:text-base font-normal text-[#1A1816]">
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
                          <div className="pb-5 text-xs sm:text-sm text-[#5C574F] leading-relaxed font-light">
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
      {/* 9. ARRIVAL & DIRECTIONS                                           */}
      {/* ================================================================= */}
      <section className="py-16 sm:py-24 bg-[#FAF9F6]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#EAE4D7] overflow-hidden">
            <div className="lg:col-span-6 p-7 sm:p-12 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-[1px] bg-[#AD8B3A]" />
                  <span className="text-[10px] uppercase tracking-[0.26em] font-medium text-[#9A7A32]">
                    Example Location Placeholder
                  </span>
                </div>
                <h2
                  className="text-2xl sm:text-3xl font-normal uppercase tracking-[0.06em] text-[#1A1816]"
                  style={{ fontFamily: "var(--font-hd-display), serif" }}
                >
                  Arrival & Directions
                </h2>
                <p className="text-xs sm:text-sm text-[#5C574F] leading-relaxed font-light">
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
                  <div className="flex items-center gap-3 font-medium text-[#1A1816]">
                    <Phone className="w-4 h-4 text-[#AD8B3A] shrink-0" />
                    <span>{HOTEL_BRAND.phoneDisplay}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[#5C574F]">
                    <Mail className="w-4 h-4 text-[#AD8B3A] shrink-0" />
                    <span>{HOTEL_BRAND.email}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/hotel-demo/book"
                  className="group px-7 py-3.5 bg-[#AD8B3A] hover:bg-[#12110F] text-white text-[10px] uppercase tracking-[0.22em] font-semibold inline-flex items-center gap-2 transition-colors duration-300"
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

            <div className="lg:col-span-6 relative min-h-[300px] bg-[#0E0D0B]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={HOTEL_MEDIA.lobby}
                alt="Your Hotel Name grand arrival lobby (Example)"
                onError={(e) => applyHotelFallback(e, HOTEL_MEDIA.heroFallback)}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 bg-[#0E0D0B]/90 backdrop-blur-md border border-white/15 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[9px] uppercase tracking-[0.26em] text-[#E5C987] font-medium">
                    Live Map Embed Slot (Example)
                  </div>
                  <div className="text-xs sm:text-sm font-normal text-white mt-0.5">
                    {HOTEL_BRAND.shortAddress}
                  </div>
                  <div className="text-[11px] text-white/60">
                    {HOTEL_BRAND.landmark}
                  </div>
                </div>
                <span className="px-3.5 py-1.5 bg-[#AD8B3A] text-white text-[9px] uppercase tracking-[0.2em] font-semibold">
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