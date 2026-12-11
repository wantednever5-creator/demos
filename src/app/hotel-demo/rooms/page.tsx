// src/app/hotel-demo/rooms/page.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BedDouble,
  CheckCircle2,
  Eye,
  Maximize2,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import {
  DEMO_ROOMS,
  DemoHotelRoom,
  HOTEL_BRAND,
  applyHotelFallback,
} from "@/lib/hotelDemoData";
import {
  HotelPMSState,
  getInitialHotelPMS,
  loadHotelPMS,
} from "@/lib/hotelDemoStore";

const CATEGORIES = ["All", "Rooms", "Suites", "Villas"] as const;

export default function HotelRoomsPage() {
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof CATEGORIES)[number]>("All");
  const [pms, setPms] = useState<HotelPMSState>(() => getInitialHotelPMS());
  const [lightboxRoom, setLightboxRoom] = useState<DemoHotelRoom | null>(null);

  useEffect(() => {
    setPms(loadHotelPMS());
  }, []);

  const visibleRooms = useMemo(() => {
    if (selectedCategory === "All") return DEMO_ROOMS;
    return DEMO_ROOMS.filter((r) => r.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="bg-[#FAF8F5] text-[#1A1816] pb-24">
      {/* Architectural Header */}
      <section className="bg-[#12110F] text-[#FAF8F5] border-b border-[#AD8B3A]/30 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-3xl space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-[1px] bg-[#D4AF63]" />
              <span className="text-[10px] uppercase tracking-[0.28em] font-semibold text-[#E5C987]">
                Accommodations • {HOTEL_BRAND.name}
              </span>
            </div>
            <h1
              className="text-3xl sm:text-5xl lg:text-6xl uppercase tracking-[0.06em] text-white leading-tight"
              style={{ fontFamily: "var(--font-hd-display), serif" }}
            >
              Rooms, Suites &{" "}
              <span className="font-serif italic normal-case tracking-normal text-[#E5C987]">
                Private Villas
              </span>
            </h1>
            <p className="text-xs sm:text-base text-white/75 leading-relaxed max-w-2xl">
              Every direct reservation includes complimentary artisanal breakfast
              and guaranteed lower nightly tariffs than third-party booking
              portals.
            </p>
          </div>

          {/* Sharp Luxury Category Switcher */}
          <div className="inline-flex flex-wrap border border-white/20 bg-white/[0.04] p-1">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] font-semibold transition-colors cursor-pointer ${
                    active
                      ? "text-[#12110F]"
                      : "text-white/75 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hd-room-cat"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 34,
                      }}
                      className="absolute inset-0 bg-[#AD8B3A]"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Suites Stack */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <AnimatePresence mode="popLayout">
          {visibleRooms.map((room) => {
            const ctrl = pms.roomControls[room.id];
            const directRate = ctrl?.directRate ?? room.baseDirectRate;
            const isPaused = ctrl?.paused ?? false;
            const otaRate = Math.round(
              directRate * (1 + room.otaMarkupPct / 100)
            );
            const nightlySavings = otaRate - directRate;

            return (
              <motion.article
                layout
                key={room.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#E5DEC9] hover:border-[#AD8B3A] overflow-hidden shadow-[0_14px_40px_-28px_rgba(18,17,15,0.22)] transition-colors"
              >
                {/* Photo Side */}
                <div className="lg:col-span-6 relative min-h-[260px] sm:min-h-[380px] bg-[#1A1816] overflow-hidden group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={room.image}
                    alt={room.name}
                    onError={(e) => applyHotelFallback(e, room.fallbackImage)}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

                  <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                    <span className="px-3.5 py-1 bg-[#12110F]/85 backdrop-blur-sm text-[10px] uppercase tracking-[0.2em] font-semibold text-[#E5C987]">
                      {room.category}
                    </span>
                    {isPaused && (
                      <span className="px-3.5 py-1 bg-rose-700 text-white text-[10px] uppercase tracking-wider font-bold">
                        Paused in Owner PMS
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setLightboxRoom(room)}
                    className="absolute bottom-4 right-4 px-3.5 py-2 bg-[#12110F]/85 hover:bg-[#AD8B3A] text-white hover:text-[#12110F] text-[10px] uppercase tracking-[0.18em] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    Inspect Suite
                  </button>
                </div>

                {/* Details Side */}
                <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.14em] text-[#7D7466] font-medium">
                      <span className="inline-flex items-center gap-1.5">
                        <BedDouble className="w-3.5 h-3.5 text-[#AD8B3A]" />
                        {room.bedType}
                      </span>
                      <span>•</span>
                      <span>{room.sizeSqFt}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#AD8B3A]" />
                        Max {room.maxGuests}
                      </span>
                    </div>

                    <div>
                      <h2
                        className="text-2xl sm:text-3xl uppercase tracking-[0.04em] text-[#1A1816]"
                        style={{ fontFamily: "var(--font-hd-display), serif" }}
                      >
                        {room.name}
                      </h2>
                      <p className="font-serif italic text-base text-[#8C7A56] mt-1">
                        View: {room.view}
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm text-[#57524B] leading-relaxed">
                      {room.description}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                      {room.amenities.map((amenity) => (
                        <div
                          key={amenity}
                          className="flex items-center gap-2 text-xs text-[#2E2B27]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#AD8B3A] shrink-0" />
                          <span>{amenity}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Direct Pricing vs OTA Footer */}
                  <div className="pt-5 border-t border-[#EFE9DC] flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-[#8E8577] line-through">
                          ₹{otaRate.toLocaleString("en-IN")} Portals
                        </span>
                        <span className="text-[10px] uppercase tracking-wider font-bold text-[#0F6E4A]">
                          Save ₹{nightlySavings.toLocaleString("en-IN")}/night
                        </span>
                      </div>
                      <div className="font-serif text-3xl font-semibold text-[#1A1816] mt-0.5">
                        ₹{directRate.toLocaleString("en-IN")}
                        <span className="font-sans text-xs font-normal text-[#7B7468]">
                          {" "}
                          / night + taxes
                        </span>
                      </div>
                    </div>

                    {isPaused ? (
                      <span className="px-6 py-3 bg-stone-100 text-stone-400 text-[10px] uppercase tracking-[0.2em] font-bold">
                        Currently Unavailable
                      </span>
                    ) : (
                      <Link
                        href={`/hotel-demo/book?room=${room.id}`}
                        className="px-6 py-3.5 bg-[#12110F] hover:bg-[#AD8B3A] text-[#FAF8F5] hover:text-[#12110F] text-[11px] uppercase tracking-[0.2em] font-bold inline-flex items-center gap-2 transition-colors"
                      >
                        Reserve Direct
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>

        {/* Bottom Direct Guarantee Strip */}
        <div className="bg-white border border-[#E5DEC9] px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5C574F]">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#AD8B3A]" />
            Nightly rates sync live with the private Owner PMS. Adjust any rate
            there to see it update immediately here.
          </span>
          <Link
            href="/hotel-demo/admin"
            className="text-[11px] uppercase tracking-[0.16em] font-bold text-[#1A1816] hover:text-[#9A7A32] inline-flex items-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5 text-[#AD8B3A]" /> Test Owner PMS →
          </Link>
        </div>
      </section>

      {/* Editorial Full-Screen Lightbox */}
      <AnimatePresence>
        {lightboxRoom && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxRoom(null)}
            className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl bg-[#12110F] border border-[#AD8B3A]/40 overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxRoom(null)}
                className="absolute top-4 right-4 z-10 p-2.5 bg-black/70 hover:bg-[#AD8B3A] text-white hover:text-[#12110F] cursor-pointer transition-colors"
                aria-label="Close suite preview"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="aspect-[16/10] bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={lightboxRoom.image}
                  alt={lightboxRoom.name}
                  onError={(e) =>
                    applyHotelFallback(e, lightboxRoom.fallbackImage)
                  }
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="p-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 text-white">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.24em] text-[#E5C987] font-semibold">
                    {lightboxRoom.category} • {lightboxRoom.sizeSqFt}
                  </div>
                  <div
                    className="text-xl sm:text-2xl uppercase tracking-[0.05em] mt-1"
                    style={{ fontFamily: "var(--font-hd-display), serif" }}
                  >
                    {lightboxRoom.name}
                  </div>
                  <p className="text-xs text-white/65 mt-0.5">
                    {lightboxRoom.tagline}
                  </p>
                </div>
                <Link
                  href={`/hotel-demo/book?room=${lightboxRoom.id}`}
                  className="px-6 py-3 bg-[#AD8B3A] hover:bg-[#C6A24C] text-[#12110F] text-[11px] uppercase tracking-[0.2em] font-bold"
                >
                  Reserve Suite
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}