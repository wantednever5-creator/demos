// src/app/hotel-demo/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BedDouble,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Coffee,
  Compass,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  User,
  Users,
  Utensils,
} from "lucide-react";
import {
  DEMO_ROOMS,
  HOTEL_BRAND,
  HOTEL_FAQS,
  HOTEL_MEDIA,
  HOTEL_REVIEWS,
  OWNER_ROI_HIGHLIGHTS,
  applyHotelFallback,
} from "@/lib/hotelDemoData";
import {
  HotelPMSState,
  getInitialHotelPMS,
  getOffsetDate,
  loadHotelPMS,
} from "@/lib/hotelDemoStore";

export default function HotelDemoHomePage() {
  const router = useRouter();
  const [checkIn, setCheckIn] = useState(() => getOffsetDate(1));
  const [checkOut, setCheckOut] = useState(() => getOffsetDate(3));
  const [guests, setGuests] = useState(2);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [pms, setPms] = useState<HotelPMSState>(() => getInitialHotelPMS());

  useEffect(() => {
    setPms(loadHotelPMS());
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      checkIn,
      checkOut,
      guests: String(guests),
    });
    router.push(`/hotel-demo/book?${params.toString()}`);
  };

  return (
    <div className="bg-[#F7F4EE] text-[#1B241E]">
      {/* ================================================================ */}
      {/* 1. EDITORIAL HERO + FLOATING DIRECT BOOKING BAR                  */}
      {/* ================================================================ */}
      <section className="relative">
        <div className="relative min-h-[82vh] flex items-end pt-20 pb-28 sm:pb-32 overflow-hidden">
          <div className="absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={HOTEL_MEDIA.hero}
              alt="Your Hotel Name architectural sanctuary and luxury suites"
              onError={(e) => applyHotelFallback(e, HOTEL_MEDIA.heroFallback)}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#121914]/90 via-[#121914]/45 to-[#121914]/25" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#121914]/75 via-[#121914]/20 to-transparent" />
          </div>

          <div className="relative max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="max-w-3xl space-y-5"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/14 backdrop-blur-md border border-white/25 text-xs text-white font-medium">
                  <Star className="w-3.5 h-3.5 fill-[#DFC092] text-[#DFC092]" />
                  <strong className="text-[#DFC092]">
                    {HOTEL_BRAND.rating}
                  </strong>
                  <span className="text-white/85">
                    ({HOTEL_BRAND.reviewCount} Example Reviews)
                  </span>
                </span>

                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/30 backdrop-blur-sm border border-white/15 text-xs text-white/95 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[#DFC092]" />
                  Example Location • Scenic District
                </span>
              </div>

              <h1 className="font-serif text-4xl sm:text-6xl lg:text-[70px] font-medium leading-[1.04] tracking-tight text-white">
                Quiet Architecture,{" "}
                <span className="italic text-[#DFC092]">Unrushed</span>{" "}
                Hospitality.
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-white/85 max-w-2xl leading-relaxed">
                A serene boutique sanctuary designed for restorative stays,
                seasonal dining, and effortless direct reservations—saving
                15–20% over third-party booking portals.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/hotel-demo/rooms"
                  className="px-6 py-3 rounded-full bg-white hover:bg-[#F7F4EE] text-[#1B241E] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors shadow-lg"
                >
                  Explore Suites & Villas
                  <ArrowRight className="w-4 h-4 text-[#9E7B4F]" />
                </Link>
                <Link
                  href="/hotel-demo/guest"
                  className="px-6 py-3 rounded-full bg-white/12 hover:bg-white/22 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors"
                >
                  <User className="w-4 h-4 text-[#DFC092]" />
                  Guest Concierge Portal
                </Link>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Floating Open Booking Bar */}
        <div className="relative z-10 -mt-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.form
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            onSubmit={handleHeroSearch}
            className="rounded-3xl bg-white border border-[#E6DFD3] shadow-[0_24px_60px_-20px_rgba(27,36,30,0.16)] p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end"
          >
            <div className="lg:col-span-3">
              <label className="block text-[11px] uppercase tracking-[0.16em] font-semibold text-[#8A7D6B] mb-1.5">
                Check-In
              </label>
              <input
                type="date"
                min={getOffsetDate(0)}
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] rounded-xl px-3.5 py-3 text-sm font-medium text-[#1B241E] focus:outline-none [color-scheme:light]"
              />
            </div>

            <div className="lg:col-span-3">
              <label className="block text-[11px] uppercase tracking-[0.16em] font-semibold text-[#8A7D6B] mb-1.5">
                Check-Out
              </label>
              <input
                type="date"
                min={checkIn || getOffsetDate(1)}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] rounded-xl px-3.5 py-3 text-sm font-medium text-[#1B241E] focus:outline-none [color-scheme:light]"
              />
            </div>

            <div className="lg:col-span-3">
              <label className="block text-[11px] uppercase tracking-[0.16em] font-semibold text-[#8A7D6B] mb-1.5">
                Guests
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-[#9E7B4F] pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] rounded-xl pl-10 pr-4 py-3 text-sm font-medium text-[#1B241E] focus:outline-none cursor-pointer"
                >
                  {[1, 2, 3, 4].map((g) => (
                    <option key={g} value={g}>
                      {g} {g === 1 ? "Adult Guest" : "Guests"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="lg:col-span-3">
              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-xl bg-[#1B241E] hover:bg-[#111813] text-[#F7F4EE] text-xs sm:text-sm font-semibold tracking-wide inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
              >
                <Calendar className="w-4 h-4 text-[#DFC092]" />
                Check Direct Rates
              </button>
            </div>
          </motion.form>

          {/* Direct Booking Benefits Micro-Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#5C645E]">
            {HOTEL_BRAND.directBenefits.map((perk) => (
              <span key={perk} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#9E7B4F]" />
                {perk}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* 2. SIGNATURE ACCOMMODATIONS PREVIEW (LIVE ADMIN RATE SYNC)       */}
      {/* ================================================================ */}
      <section className="py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs uppercase tracking-[0.22em] font-semibold text-[#9E7B4F]">
                Accommodations
              </div>
              <h2 className="font-serif text-3xl sm:text-5xl font-medium text-[#1B241E] leading-tight">
                Spaces Crafted for Deep Rest
              </h2>
              <p className="text-sm sm:text-base text-[#5C645E]">
                Compare our guaranteed direct nightly tariffs against typical
                third-party booking portals.
              </p>
            </div>

            <Link
              href="/hotel-demo/rooms"
              className="self-start md:self-auto px-5 py-2.5 rounded-full bg-white border border-[#DED7C9] hover:border-[#1B241E] text-xs sm:text-sm font-semibold text-[#1B241E] inline-flex items-center gap-2 transition-colors"
            >
              View All Rooms & Villas
              <ArrowRight className="w-4 h-4 text-[#9E7B4F]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {DEMO_ROOMS.map((room, idx) => {
              const liveCtrl = pms.roomControls[room.id];
              const directRate = liveCtrl?.directRate ?? room.baseDirectRate;
              const isPaused = liveCtrl?.paused ?? false;
              const otaRate = Math.round(
                directRate * (1 + room.otaMarkupPct / 100)
              );

              return (
                <motion.div
                  key={room.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className="group rounded-3xl bg-white border border-[#E8E2D6] overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-[#ECE6DB] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={room.image}
                        alt={room.name}
                        onError={(e) =>
                          applyHotelFallback(e, room.fallbackImage)
                        }
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

                      <div className="absolute top-4 left-4 flex items-center gap-2">
                        <span className="px-3 py-1 rounded-full bg-white/92 backdrop-blur-sm text-[11px] font-semibold text-[#1B241E]">
                          {room.category}
                        </span>
                        {isPaused && (
                          <span className="px-3 py-1 rounded-full bg-rose-600 text-white text-[11px] font-bold">
                            Paused by Front Desk
                          </span>
                        )}
                      </div>

                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white/95">
                        <span className="inline-flex items-center gap-1.5">
                          <BedDouble className="w-3.5 h-3.5 text-[#DFC092]" />
                          {room.bedType} • {room.sizeSqFt}
                        </span>
                        <span>Up to {room.maxGuests} Guests</span>
                      </div>
                    </div>

                    <div className="p-6 sm:p-7 space-y-3">
                      <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#1B241E]">
                        {room.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5C645E] leading-relaxed">
                        {room.tagline}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 sm:px-7 pb-6 sm:pb-7 pt-4 border-t border-[#F1ECE2] flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#8A7D6B] line-through">
                          ₹{otaRate.toLocaleString("en-IN")} OTA
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold">
                          Save {room.otaMarkupPct}% Direct
                        </span>
                      </div>
                      <div className="font-serif text-2xl font-semibold text-[#1B241E] mt-0.5">
                        ₹{directRate.toLocaleString("en-IN")}
                        <span className="font-sans text-xs font-normal text-[#7B7468]">
                          {" "}
                          / night
                        </span>
                      </div>
                    </div>

                    {isPaused ? (
                      <span className="px-5 py-2.5 rounded-full bg-stone-100 text-stone-400 text-xs font-semibold cursor-not-allowed">
                        Sold Out
                      </span>
                    ) : (
                      <Link
                        href={`/hotel-demo/book?room=${room.id}`}
                        className="px-5 py-2.5 rounded-full bg-[#1B241E] hover:bg-[#111813] text-[#F7F4EE] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                      >
                        Reserve Direct
                        <ArrowRight className="w-3.5 h-3.5 text-[#DFC092]" />
                      </Link>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* 3. DINING, SPA & EVENTS — MULTI-PAGE EXPERIENCE STRIP            */}
      {/* ================================================================ */}
      <section className="py-20 sm:py-24 bg-white border-y border-[#EAE3D7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs uppercase tracking-[0.22em] font-semibold text-[#9E7B4F]">
              Life at {HOTEL_BRAND.name}
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-medium text-[#1B241E]">
              Culinary Craft, Stillness & Gatherings
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "Seasonal Dining & Roastery",
                tag: "The Courtyard Kitchen",
                desc: "Heirloom regional dishes, slow-fermented sourdough, and candlelit terrace tastings.",
                href: "/hotel-demo/dining",
                image: HOTEL_MEDIA.dining,
                icon: Utensils,
              },
              {
                title: "Botanical Spa & Sound Bath",
                tag: "Wellness Sanctuary",
                desc: "Warm basalt stone rituals, cedarwood therapies, and complimentary sunrise breathwork.",
                href: "/hotel-demo/dining#wellness",
                image: HOTEL_MEDIA.spa,
                icon: Sparkles,
              },
              {
                title: "Boardrooms & Celebrations",
                tag: "Meetings & Retreats",
                desc: "4K executive boardrooms and limestone courtyard pavilions with curated room blocks.",
                href: "/hotel-demo/events",
                image: HOTEL_MEDIA.conference,
                icon: Compass,
              },
            ].map((exp) => {
              const Icon = exp.icon;
              return (
                <Link
                  key={exp.title}
                  href={exp.href}
                  className="group rounded-3xl overflow-hidden bg-[#F7F4EE] border border-[#E8E2D6] hover:border-[#9E7B4F] transition-all flex flex-col justify-between shadow-xs hover:shadow-lg"
                >
                  <div>
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#E5DEC9]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={exp.image}
                        alt={exp.title}
                        onError={(e) =>
                          applyHotelFallback(e, HOTEL_MEDIA.heroFallback)
                        }
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-6 space-y-2">
                      <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] font-semibold text-[#9E7B4F]">
                        <Icon className="w-3.5 h-3.5" />
                        {exp.tag}
                      </div>
                      <h3 className="font-serif text-2xl font-medium text-[#1B241E]">
                        {exp.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5C645E] leading-relaxed">
                        {exp.desc}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-3 text-xs font-semibold text-[#1B241E] group-hover:text-[#9E7B4F] inline-flex items-center gap-1.5 transition-colors">
                    Discover More
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* 4. DIRECT-VS-OTA OWNER ROI & PORTAL LAUNCHER                     */}
      {/* ================================================================ */}
      <section className="py-20 sm:py-24 bg-[#F7F4EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1B241E]/10 text-[#1B241E] text-xs font-semibold">
                <TrendingUp className="w-3.5 h-3.5 text-[#9E7B4F]" />
                Built for Hoteliers & Direct Revenue
              </div>
              <h2 className="font-serif text-3xl sm:text-5xl font-medium text-[#1B241E] leading-[1.08]">
                Turn Website Visitors Into Zero-Commission Bookings.
              </h2>
              <p className="text-sm sm:text-base text-[#5C645E] leading-relaxed">
                Every stay reserved here feeds into a private Front-Desk PMS
                while giving guests their own pre-arrival concierge login—zero
                OTA commissions, higher upsell revenue.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <Link
                  href="/hotel-demo/guest"
                  className="p-4 rounded-2xl bg-white border border-[#E6DFD3] hover:border-[#1B241E] shadow-xs transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <Coffee className="w-5 h-5 text-[#9E7B4F]" />
                    <ArrowRight className="w-4 h-4 text-[#8A7D6B] group-hover:text-[#1B241E] group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <div className="text-sm font-bold text-[#1B241E] mt-3">
                    Guest Portal
                  </div>
                  <div className="text-[11px] text-[#6B716C] mt-0.5">
                    Voucher status & live concierge requests
                  </div>
                </Link>

                <Link
                  href="/hotel-demo/admin"
                  className="p-4 rounded-2xl bg-amber-50/90 border border-amber-300/80 hover:border-amber-500 shadow-xs transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <Lock className="w-5 h-5 text-amber-800" />
                    <span className="px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-950 text-[9px] font-extrabold uppercase">
                      Owner Only
                    </span>
                  </div>
                  <div className="text-sm font-bold text-amber-950 mt-3">
                    Owner / Front Desk PMS
                  </div>
                  <div className="text-[11px] text-amber-900/75 mt-0.5">
                    Live rates, check-ins & OTA savings
                  </div>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {OWNER_ROI_HIGHLIGHTS.map((item, idx) => (
                <div
                  key={item.title}
                  className="rounded-3xl bg-white border border-[#E8E2D6] p-6 space-y-2.5 shadow-xs"
                >
                  <div className="w-8 h-8 rounded-full bg-[#F4EFE6] text-[#9E7B4F] font-semibold text-xs flex items-center justify-center">
                    0{idx + 1}
                  </div>
                  <h3 className="text-base font-bold text-[#1B241E]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C645E] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* 5. REVIEWS & ANIMATED FAQS                                       */}
      {/* ================================================================ */}
      <section className="py-20 sm:py-24 bg-white border-y border-[#EAE3D7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <div className="text-xs uppercase tracking-[0.22em] font-semibold text-[#9E7B4F]">
                Guest Impressions (Example)
              </div>
              <h2 className="font-serif text-3xl sm:text-5xl font-medium text-[#1B241E]">
                Words From Recent Stays
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {HOTEL_REVIEWS.map((review) => (
                <div
                  key={review.author}
                  className="rounded-3xl bg-[#F7F4EE] border border-[#E8E2D6] p-7 flex flex-col justify-between space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-4 h-4 fill-[#C59B5F] text-[#C59B5F]"
                        />
                      ))}
                    </div>
                    <p className="text-sm text-[#3E4741] leading-relaxed">
                      “{review.quote}”
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#E6DFD3]">
                    <div className="text-sm font-bold text-[#1B241E]">
                      {review.author}
                    </div>
                    <div className="text-xs text-[#7B7468] mt-0.5">
                      {review.stayType} • Verified Direct Stay
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Animated FAQ Accordion */}
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center space-y-1.5">
              <div className="text-xs uppercase tracking-[0.2em] font-semibold text-[#9E7B4F]">
                Before You Arrive
              </div>
              <h3 className="font-serif text-3xl font-medium text-[#1B241E]">
                Frequently Asked Questions
              </h3>
            </div>

            <div className="space-y-3">
              {HOTEL_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.q}
                    className={`rounded-2xl border transition-colors ${
                      isOpen
                        ? "bg-[#F7F4EE] border-[#9E7B4F]/50"
                        : "bg-white border-[#E8E2D6] hover:border-[#CFC5B4]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <span className="text-sm sm:text-base font-semibold text-[#1B241E]">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#9E7B4F] shrink-0 transition-transform duration-200 ${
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
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-4 text-xs sm:text-sm text-[#5C645E] leading-relaxed">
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

      {/* ================================================================ */}
      {/* 6. NEUTRAL EXAMPLE LOCATION & CONTACT CARD                       */}
      {/* ================================================================ */}
      <section className="py-20 bg-[#F7F4EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl bg-white border border-[#E8E2D6] overflow-hidden shadow-sm">
            <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4EFE6] text-[#9E7B4F] text-[11px] uppercase tracking-[0.18em] font-semibold">
                  <MapPin className="w-3.5 h-3.5" />
                  Example Location Placeholder
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1B241E]">
                  Easily Customized to Your Property's Exact Address.
                </h2>
                <p className="text-sm text-[#5C645E] leading-relaxed">
                  On your live deployment, this section displays your
                  hotel's verified Google Maps pin, airport/railway driving
                  distances, and direct reception hotline.
                </p>

                <div className="space-y-3 pt-1 text-sm">
                  <div className="flex items-start gap-3 text-[#2E3832]">
                    <MapPin className="w-4 h-4 text-[#9E7B4F] shrink-0 mt-1" />
                    <span>{HOTEL_BRAND.address}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[#6B716C]">
                    <Clock className="w-4 h-4 text-[#9E7B4F] shrink-0" />
                    <span>
                      Check-In {HOTEL_BRAND.checkInTime} • Check-Out{" "}
                      {HOTEL_BRAND.checkOutTime}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm font-semibold text-[#1B241E]">
                    <Phone className="w-4 h-4 text-[#9E7B4F] shrink-0" />
                    <span>{HOTEL_BRAND.phoneDisplay}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[#5C645E]">
                    <Mail className="w-4 h-4 text-[#9E7B4F] shrink-0" />
                    <span>{HOTEL_BRAND.email}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/hotel-demo/book"
                  className="px-6 py-3 rounded-full bg-[#1B241E] hover:bg-[#111813] text-[#F7F4EE] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  Reserve Your Stay
                  <ArrowRight className="w-3.5 h-3.5 text-[#DFC092]" />
                </Link>
                <span className="px-4 py-3 rounded-full bg-[#F7F4EE] border border-[#E6DFD3] text-xs text-[#6B716C] inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#9E7B4F]" />
                  Best Direct Rate Guaranteed
                </span>
              </div>
            </div>

            {/* Clean Neutral Visual Location Preview */}
            <div className="lg:col-span-6 relative min-h-[320px] bg-[#ECE6DB] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={HOTEL_MEDIA.lobby}
                alt="Example Hotel arrival courtyard"
                onError={(e) => applyHotelFallback(e, HOTEL_MEDIA.heroFallback)}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#151D18]/85 via-[#151D18]/25 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-white/95 backdrop-blur-md p-4 border border-[#E8E2D6] flex flex-wrap items-center justify-between gap-3 shadow-lg">
                <div>
                  <div className="text-[10px] uppercase tracking-widest font-bold text-[#9E7B4F]">
                    Live Map Embed Slot (Example)
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-[#1B241E] mt-0.5">
                    {HOTEL_BRAND.shortAddress}
                  </div>
                  <div className="text-[11px] text-[#6B716C]">
                    {HOTEL_BRAND.landmark}
                  </div>
                </div>
                <span className="px-3 py-1.5 rounded-full bg-[#1B241E] text-[#DFC092] text-[11px] font-semibold">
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