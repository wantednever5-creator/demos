// src/app/hotel-demo/dining/page.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  Coffee,
  MessageCircle,
  Sparkles,
  Utensils,
} from "lucide-react";
import CinematicReel from "@/components/hotel-demo/CinematicReel";
import {
  CinemaScene,
  DINING_VENUES,
  HOTEL_BRAND,
  HOTEL_MEDIA,
  SPA_RITUALS,
  applyHotelFallback,
  buildHotelWhatsAppUrl,
} from "@/lib/hotelDemoData";

const SPA_SCENES: CinemaScene[] = [
  {
    id: "dining-spa-1",
    image: HOTEL_MEDIA.spa,
    fallback: HOTEL_MEDIA.spaCandle,
    eyebrow: "Wellness Sanctuary",
    caption: "Warm stone and cedarwood therapy",
  },
  {
    id: "dining-spa-2",
    image: HOTEL_MEDIA.spaCandle,
    fallback: HOTEL_MEDIA.spa,
    eyebrow: "Botanical Calm",
    caption: "Evening aromatherapy sanctuary",
  },
];

export default function HotelDiningAndSpaPage() {
  const [activeVenueId, setActiveVenueId] = useState<string>(
    DINING_VENUES[0].id
  );

  const activeVenue =
    DINING_VENUES.find((v) => v.id === activeVenueId) || DINING_VENUES[0];

  const handleReserveTable = () => {
    const msg = [
      `Hello ${HOTEL_BRAND.name} team,`,
      `I would like to reserve a dining table at *${activeVenue.name}* (Example Inquiry).`,
      `Please share available evening seating timings.`,
    ].join("\n");
    window.open(buildHotelWhatsAppUrl(msg), "_blank", "noopener,noreferrer");
  };

  return (
    <div className="bg-[#FAF8F5] text-[#1A1816] pb-24">
      {/* Dark Obsidian Editorial Header */}
      <section className="bg-[#12110F] text-[#FAF8F5] border-b border-[#AD8B3A]/30 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-8 h-[1px] bg-[#D4AF63]" />
            <span className="text-[10px] uppercase tracking-[0.28em] font-semibold text-[#E5C987]">
              Culinary & Wellness • {HOTEL_BRAND.name}
            </span>
          </div>
          <h1
            className="text-3xl sm:text-5xl lg:text-6xl uppercase tracking-[0.06em] text-white leading-tight max-w-3xl"
            style={{ fontFamily: "var(--font-hd-display), serif" }}
          >
            Heirloom Kitchens &{" "}
            <span className="font-serif italic normal-case tracking-normal text-[#E5C987]">
              Restorative
            </span>{" "}
            Rituals
          </h1>
          <p className="text-xs sm:text-base text-white/75 max-w-2xl leading-relaxed">
            Slow-simmered regional craft, estate pour-overs, and botanical
            wellness therapies curated to elevate every hour of your stay.
          </p>
        </div>
      </section>

      {/* Interactive Restaurant Menu Switcher */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="inline-flex border border-[#DFD6C3] bg-white p-1 w-fit">
            {DINING_VENUES.map((venue) => {
              const active = venue.id === activeVenue.id;
              return (
                <button
                  key={venue.id}
                  type="button"
                  onClick={() => setActiveVenueId(venue.id)}
                  className={`relative px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 ${
                    active
                      ? "text-[#12110F]"
                      : "text-[#6D665C] hover:text-[#1A1816]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hd-dining-tab"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 34,
                      }}
                      className="absolute inset-0 bg-[#AD8B3A]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {venue.id === "kitchen" ? (
                      <Utensils className="w-3.5 h-3.5" />
                    ) : (
                      <Coffee className="w-3.5 h-3.5" />
                    )}
                    {venue.name}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleReserveTable}
            className="self-start sm:self-auto px-6 py-3 bg-[#12110F] hover:bg-[#AD8B3A] text-[#FAF8F5] hover:text-[#12110F] text-[11px] uppercase tracking-[0.2em] font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Reserve Table (WhatsApp)
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeVenue.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#E5DEC9] overflow-hidden"
          >
            <div className="lg:col-span-5 relative min-h-[280px] bg-[#1A1816]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeVenue.image}
                alt={activeVenue.name}
                onError={(e) => applyHotelFallback(e, HOTEL_MEDIA.heroFallback)}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.24em] text-[#E5C987] font-semibold">
                  <Clock className="w-3.5 h-3.5" />
                  {activeVenue.hours}
                </div>
                <h2
                  className="text-2xl sm:text-3xl uppercase tracking-[0.05em]"
                  style={{ fontFamily: "var(--font-hd-display), serif" }}
                >
                  {activeVenue.name}
                </h2>
                <p className="font-serif text-base text-white/80">
                  {activeVenue.subtitle}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 p-6 sm:p-10 space-y-6">
              <div className="flex items-center justify-between border-b border-[#EFE9DC] pb-4">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.24em] font-semibold text-[#9A7A32]">
                    Signature Highlights (Example Menu)
                  </div>
                  <h3
                    className="text-2xl uppercase tracking-[0.04em] text-[#1A1816] mt-1"
                    style={{ fontFamily: "var(--font-hd-display), serif" }}
                  >
                    From The Chef's Table
                  </h3>
                </div>
                <span className="text-[11px] uppercase tracking-widest text-[#8C7A56] hidden sm:inline">
                  In-Suite Dining Available
                </span>
              </div>

              <div className="divide-y divide-[#EFE9DC]">
                {activeVenue.dishes.map((dish) => (
                  <div
                    key={dish.name}
                    className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
                  >
                    <div>
                      <div className="text-sm sm:text-base font-semibold text-[#1A1816]">
                        {dish.name}
                      </div>
                      <p className="text-xs text-[#6B645A] mt-1">{dish.note}</p>
                    </div>
                    <span className="font-serif text-xl font-semibold text-[#9A7A32] shrink-0">
                      {dish.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Wellness Sanctuary Motion Block */}
      <section
        id="wellness"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-[#12110F] text-[#FAF8F5] border border-[#AD8B3A]/35 overflow-hidden">
          <div className="lg:col-span-7 p-7 sm:p-12 space-y-6">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] font-semibold text-[#E5C987]">
                <Sparkles className="w-3.5 h-3.5" />
                The Wellness Sanctuary
              </div>
              <h2
                className="text-3xl sm:text-4xl uppercase tracking-[0.06em] text-white"
                style={{ fontFamily: "var(--font-hd-display), serif" }}
              >
                Unhurried Stillness & Botanical Therapies
              </h2>
              <p className="font-serif text-lg text-white/75 leading-relaxed max-w-xl">
                Reserve a spa ritual alongside your direct room booking or
                schedule a session anytime inside the Guest Concierge Portal.
              </p>
            </div>

            <div className="divide-y divide-white/10 border-y border-white/10">
              {SPA_RITUALS.map((ritual) => (
                <div
                  key={ritual.name}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="text-sm sm:text-base font-medium text-white">
                      {ritual.name}
                    </div>
                    <p className="text-xs text-white/65 max-w-md leading-relaxed">
                      {ritual.detail}
                    </p>
                  </div>
                  <div className="sm:text-right shrink-0">
                    <div className="font-serif text-xl text-[#E5C987]">
                      {ritual.price}
                    </div>
                    <div className="text-[11px] text-white/55">
                      {ritual.duration}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/hotel-demo/book"
                className="px-6 py-3.5 bg-[#AD8B3A] hover:bg-[#C6A24C] text-[#12110F] text-[11px] uppercase tracking-[0.2em] font-bold inline-flex items-center gap-2 transition-colors"
              >
                Add Spa To Stay
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/hotel-demo/guest"
                className="px-6 py-3.5 border border-white/25 hover:border-[#D4AF63] text-white hover:text-[#E5C987] text-[11px] uppercase tracking-[0.2em] font-medium transition-colors"
              >
                Book Via Guest Portal
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[320px]">
            <CinematicReel
              scenes={SPA_SCENES}
              videoSrc={HOTEL_MEDIA.wellnessVideo}
              intervalMs={6000}
            />
          </div>
        </div>
      </section>
    </div>
  );
}