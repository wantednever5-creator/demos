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
import {
  DINING_VENUES,
  HOTEL_BRAND,
  HOTEL_MEDIA,
  SPA_RITUALS,
  applyHotelFallback,
  buildHotelWhatsAppUrl,
} from "@/lib/hotelDemoData";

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
    <div className="bg-[#F7F4EE] text-[#1B241E] pb-24">
      {/* Header */}
      <section className="bg-white border-b border-[#EAE3D7] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="text-xs uppercase tracking-[0.22em] font-semibold text-[#9E7B4F]">
            Culinary & Wellness • {HOTEL_BRAND.name}
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl font-medium text-[#1B241E] leading-[1.06] max-w-3xl">
            Seasonal Kitchens &{" "}
            <span className="italic text-[#9E7B4F]">Restorative</span> Rituals.
          </h1>
          <p className="text-sm sm:text-base text-[#5C645E] max-w-2xl leading-relaxed">
            Slow-cooked regional flavors, single-origin pour-overs, and
            botanical spa therapies designed to elevate every day of your stay.
          </p>
        </div>
      </section>

      {/* Interactive Restaurant Menu Switcher */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="inline-flex p-1.5 rounded-full bg-white border border-[#E6DFD3] shadow-xs w-fit">
            {DINING_VENUES.map((venue) => {
              const active = venue.id === activeVenue.id;
              return (
                <button
                  key={venue.id}
                  type="button"
                  onClick={() => setActiveVenueId(venue.id)}
                  className={`relative px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 ${
                    active
                      ? "text-white"
                      : "text-[#5C645E] hover:text-[#1B241E]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hd-dining-tab"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-full bg-[#1B241E]"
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
            className="self-start sm:self-auto px-5 py-2.5 rounded-full bg-[#1B241E] hover:bg-[#111813] text-[#F7F4EE] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#DFC092]" />
            Reserve a Table (WhatsApp)
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeVenue.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl bg-white border border-[#E8E2D6] overflow-hidden shadow-sm"
          >
            {/* Venue Photo */}
            <div className="lg:col-span-5 relative min-h-[280px] bg-[#ECE6DB]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeVenue.image}
                alt={activeVenue.name}
                onError={(e) => applyHotelFallback(e, HOTEL_MEDIA.heroFallback)}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#151D18]/80 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-[#DFC092] font-semibold">
                  <Clock className="w-3.5 h-3.5" />
                  {activeVenue.hours}
                </div>
                <h2 className="font-serif text-3xl font-medium">
                  {activeVenue.name}
                </h2>
                <p className="text-xs text-white/80">{activeVenue.subtitle}</p>
              </div>
            </div>

            {/* Curated Sample Menu */}
            <div className="lg:col-span-7 p-6 sm:p-10 space-y-6">
              <div className="flex items-center justify-between border-b border-[#EFE9DF] pb-4">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#9E7B4F]">
                    Signature Highlights (Example Menu)
                  </div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#1B241E] mt-0.5">
                    From the Chef's Table
                  </h3>
                </div>
                <span className="text-xs text-[#8A7D6B] hidden sm:inline">
                  In-Room Dining Available
                </span>
              </div>

              <div className="divide-y divide-[#F2ECE2]">
                {activeVenue.dishes.map((dish) => (
                  <div
                    key={dish.name}
                    className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
                  >
                    <div>
                      <div className="text-sm sm:text-base font-semibold text-[#1B241E]">
                        {dish.name}
                      </div>
                      <p className="text-xs text-[#6B716C] mt-1">{dish.note}</p>
                    </div>
                    <span className="font-serif text-xl font-semibold text-[#9E7B4F] shrink-0">
                      {dish.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Wellness Sanctuary & Spa Rituals */}
      <section
        id="wellness"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl bg-[#1B241E] text-[#F7F4EE] overflow-hidden shadow-lg">
          <div className="lg:col-span-7 p-7 sm:p-11 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] font-semibold text-[#DFC092]">
                <Sparkles className="w-3.5 h-3.5" />
                The Wellness Sanctuary
              </div>
              <h2 className="font-serif text-3xl sm:text-5xl font-medium text-white">
                Unhurried Stillness & Botanical Therapies
              </h2>
              <p className="text-sm text-white/75 leading-relaxed max-w-xl">
                Pre-book any spa ritual during your direct room reservation or
                schedule a session anytime inside the Guest Concierge Portal.
              </p>
            </div>

            <div className="space-y-3.5">
              {SPA_RITUALS.map((ritual) => (
                <div
                  key={ritual.name}
                  className="rounded-2xl bg-white/[0.06] border border-white/12 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="text-sm sm:text-base font-semibold text-white">
                      {ritual.name}
                    </div>
                    <p className="text-xs text-white/70 max-w-md leading-relaxed">
                      {ritual.detail}
                    </p>
                  </div>
                  <div className="sm:text-right shrink-0">
                    <div className="font-serif text-xl font-semibold text-[#DFC092]">
                      {ritual.price}
                    </div>
                    <div className="text-[11px] text-white/60">
                      {ritual.duration}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/hotel-demo/book"
                className="px-6 py-3 rounded-full bg-white hover:bg-[#F7F4EE] text-[#1B241E] text-xs font-bold inline-flex items-center gap-2 transition-colors"
              >
                Add Spa to Your Stay
                <ArrowRight className="w-3.5 h-3.5 text-[#9E7B4F]" />
              </Link>
              <Link
                href="/hotel-demo/guest"
                className="px-5 py-3 rounded-full border border-white/25 hover:bg-white/10 text-white text-xs font-semibold transition-colors"
              >
                Book via Guest Portal
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 h-full min-h-[300px] bg-[#121814]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={HOTEL_MEDIA.spa}
              alt="Wellness Sanctuary spa room"
              onError={(e) => applyHotelFallback(e, HOTEL_MEDIA.heroFallback)}
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </section>
    </div>
  );
}