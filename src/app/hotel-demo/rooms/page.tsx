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
    <div className="bg-[#F7F4EE] text-[#1B241E] pb-24">
      {/* Header */}
      <section className="bg-white border-b border-[#EAE3D7] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-3xl space-y-3">
            <div className="text-xs uppercase tracking-[0.22em] font-semibold text-[#9E7B4F]">
              Accommodations • {HOTEL_BRAND.name}
            </div>
            <h1 className="font-serif text-4xl sm:text-6xl font-medium text-[#1B241E] leading-[1.06]">
              Rooms, Suites &{" "}
              <span className="italic text-[#9E7B4F]">Private Villas.</span>
            </h1>
            <p className="text-sm sm:text-base text-[#5C645E] leading-relaxed">
              Every direct reservation includes complimentary artisanal
              breakfast and guaranteed lower nightly rates than third-party
              travel apps.
            </p>
          </div>

          {/* Sliding Category Pills */}
          <div className="inline-flex flex-wrap gap-1 p-1.5 rounded-full bg-[#F5F1E9] border border-[#E7E0D3]">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? "text-white"
                      : "text-[#5C645E] hover:text-[#1B241E]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hd-room-cat"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-full bg-[#1B241E]"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Room Cards Stack */}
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
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl bg-white border border-[#E8E2D6] overflow-hidden shadow-xs hover:shadow-xl transition-shadow"
              >
                {/* Photo Side */}
                <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[380px] bg-[#ECE6DB] overflow-hidden group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={room.image}
                    alt={room.name}
                    onError={(e) => applyHotelFallback(e, room.fallbackImage)}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

                  <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                    <span className="px-3.5 py-1 rounded-full bg-white/92 backdrop-blur-sm text-xs font-semibold text-[#1B241E]">
                      {room.category}
                    </span>
                    {isPaused && (
                      <span className="px-3.5 py-1 rounded-full bg-rose-600 text-white text-xs font-bold">
                        Sold Out / Paused in Admin
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setLightboxRoom(room)}
                    className="absolute bottom-4 right-4 px-3.5 py-2 rounded-full bg-white/90 hover:bg-white text-[#1B241E] text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    Inspect Room
                  </button>
                </div>

                {/* Details Side */}
                <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#7B7468] font-medium">
                      <span className="inline-flex items-center gap-1">
                        <BedDouble className="w-3.5 h-3.5 text-[#9E7B4F]" />
                        {room.bedType}
                      </span>
                      <span>•</span>
                      <span>{room.sizeSqFt}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#9E7B4F]" />
                        Max {room.maxGuests} Guests
                      </span>
                    </div>

                    <div>
                      <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1B241E]">
                        {room.name}
                      </h2>
                      <p className="text-xs sm:text-sm italic text-[#8A7D6B] mt-1">
                        View: {room.view}
                      </p>
                    </div>

                    <p className="text-sm text-[#4F5852] leading-relaxed">
                      {room.description}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                      {room.amenities.map((amenity) => (
                        <div
                          key={amenity}
                          className="flex items-center gap-2 text-xs sm:text-sm text-[#2E3832]"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#9E7B4F] shrink-0" />
                          <span>{amenity}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Direct Pricing vs OTA Comparison Footer */}
                  <div className="pt-5 border-t border-[#F1ECE2] flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-[#8A7D6B] line-through">
                          ₹{otaRate.toLocaleString("en-IN")} on Portals
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                          Save ₹{nightlySavings.toLocaleString("en-IN")}/night
                        </span>
                      </div>
                      <div className="font-serif text-3xl font-semibold text-[#1B241E] mt-1">
                        ₹{directRate.toLocaleString("en-IN")}
                        <span className="font-sans text-xs font-normal text-[#7B7468]">
                          {" "}
                          / night + taxes
                        </span>
                      </div>
                    </div>

                    {isPaused ? (
                      <span className="px-6 py-3 rounded-full bg-stone-100 text-stone-400 text-xs font-bold">
                        Currently Unavailable
                      </span>
                    ) : (
                      <Link
                        href={`/hotel-demo/book?room=${room.id}`}
                        className="px-6 py-3.5 rounded-full bg-[#1B241E] hover:bg-[#111813] text-[#F7F4EE] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors shadow-sm"
                      >
                        Select & Book Direct
                        <ArrowRight className="w-4 h-4 text-[#DFC092]" />
                      </Link>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>

        {/* Bottom Direct Guarantee Strip */}
        <div className="rounded-2xl bg-white border border-[#E8E2D6] px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5C645E]">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#9E7B4F]" />
            Nightly rates sync live with the private Owner PMS. Adjust any rate
            in Owner PMS to see it update immediately here.
          </span>
          <Link
            href="/hotel-demo/admin"
            className="font-bold text-[#1B241E] hover:text-[#9E7B4F] inline-flex items-center gap-1"
          >
            <Eye className="w-3.5 h-3.5" /> Test Rate Control in Owner PMS →
          </Link>
        </div>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxRoom && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxRoom(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl bg-white rounded-3xl overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxRoom(null)}
                className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-white/90 hover:bg-white text-[#1B241E] shadow-md cursor-pointer"
                aria-label="Close room view"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="aspect-[16/10] bg-[#141A16]">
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
              <div className="p-6 flex flex-wrap items-center justify-between gap-4 bg-white">
                <div>
                  <div className="text-[11px] uppercase tracking-widest font-semibold text-[#9E7B4F]">
                    {lightboxRoom.category} • {lightboxRoom.sizeSqFt}
                  </div>
                  <div className="font-serif text-2xl font-medium text-[#1B241E]">
                    {lightboxRoom.name}
                  </div>
                  <p className="text-xs text-[#5C645E] mt-0.5">
                    {lightboxRoom.tagline}
                  </p>
                </div>
                <Link
                  href={`/hotel-demo/book?room=${lightboxRoom.id}`}
                  className="px-5 py-2.5 rounded-full bg-[#1B241E] text-[#F7F4EE] text-xs font-semibold"
                >
                  Reserve This Room
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}