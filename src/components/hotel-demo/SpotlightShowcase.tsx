// src/components/hotel-demo/SpotlightShowcase.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CuratedOffer, applyHotelFallback } from "@/lib/hotelDemoData";

interface SpotlightShowcaseProps {
  items: CuratedOffer[];
}

const EASE_LUXURY = [0.22, 1, 0.36, 1] as const;

export default function SpotlightShowcase({ items }: SpotlightShowcaseProps) {
  const [active, setActive] = useState(0);

  if (!items.length) return null;

  const total = items.length;
  const prevIdx = (active - 1 + total) % total;
  const nextIdx = (active + 1) % total;

  const current = items[active];
  const prevItem = items[prevIdx];
  const nextItem = items[nextIdx];

  const goPrev = () => setActive((i) => (i - 1 + total) % total);
  const goNext = () => setActive((i) => (i + 1) % total);

  return (
    <div className="relative w-full overflow-hidden bg-[#0E0D0B] py-14 sm:py-20">
      {/* Dynamic Blurred Atmospheric Backdrop */}
      <AnimatePresence mode="sync">
        <motion.div
          key={`bg-${current.id}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.34 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: EASE_LUXURY }}
          className="pointer-events-none absolute inset-0 scale-110"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.image}
            alt=""
            aria-hidden="true"
            onError={(e) => applyHotelFallback(e, current.fallback)}
            className="w-full h-full object-cover blur-2xl"
          />
        </motion.div>
      </AnimatePresence>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0E0D0B]/70 via-[#0E0D0B]/45 to-[#0E0D0B]/85" />

      {/* 3-Column Stage: Left Ghost | Center Crisp Card | Right Ghost */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Ghost Card (Desktop) */}
          <button
            type="button"
            onClick={goPrev}
            className="hidden lg:flex lg:col-span-3 h-[380px] relative border border-white/25 hover:border-[#D4AF63]/70 overflow-hidden text-left group cursor-pointer transition-colors"
            aria-label={`Previous: ${prevItem.title}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={prevItem.image}
              alt={prevItem.title}
              onError={(e) => applyHotelFallback(e, prevItem.fallback)}
              className="w-full h-full object-cover opacity-35 group-hover:opacity-50 group-hover:scale-105 transition-all duration-700"
            />
            <div className="absolute inset-0 bg-black/45" />
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 px-6 flex items-center gap-4">
              <span className="w-10 h-10 rounded-full border border-white/60 group-hover:border-[#D4AF63] group-hover:bg-[#AD8B3A] text-white group-hover:text-[#0E0D0B] flex items-center justify-center shrink-0 transition-all duration-300">
                <ChevronLeft className="w-4 h-4" />
              </span>
              <span
                className="text-xs uppercase tracking-[0.2em] text-white/90 leading-relaxed"
                style={{ fontFamily: "var(--font-hd-display), serif" }}
              >
                {prevItem.title}
              </span>
            </div>
          </button>

          {/* Center Featured Editorial Card (Razor-Sharp, Pure White Footer) */}
          <div className="lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.article
                key={current.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.45, ease: EASE_LUXURY }}
                className="bg-white shadow-[0_32px_90px_-20px_rgba(0,0,0,0.75)] overflow-hidden"
              >
                <div className="relative aspect-[16/10] bg-[#1A1816] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={current.image}
                    alt={current.title}
                    onError={(e) => applyHotelFallback(e, current.fallback)}
                    className="w-full h-full object-cover object-center"
                  />
                  <span className="absolute top-4 left-4 px-3 py-1 bg-[#0E0D0B]/80 backdrop-blur-xs text-[9px] uppercase tracking-[0.24em] text-[#E5C987] font-medium">
                    {current.perk}
                  </span>
                </div>

                <div className="px-6 sm:px-10 py-8 sm:py-9 text-center space-y-3.5 bg-white">
                  <div className="text-[10px] uppercase tracking-[0.28em] text-[#9A7A32] font-medium">
                    {current.tag}
                  </div>
                  <h3
                    className="text-xl sm:text-2xl uppercase tracking-[0.08em] text-[#1A1816] font-normal"
                    style={{ fontFamily: "var(--font-hd-display), serif" }}
                  >
                    {current.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C574F] leading-relaxed max-w-md mx-auto font-light">
                    {current.subtitle}
                  </p>
                  <div className="pt-2">
                    <Link
                      href={current.href}
                      className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] font-semibold text-[#9A7A32] hover:text-[#1A1816] border-b border-[#AD8B3A]/60 hover:border-[#1A1816] pb-1 transition-colors"
                    >
                      {current.ctaLabel}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>

          {/* Right Ghost Card (Desktop) */}
          <button
            type="button"
            onClick={goNext}
            className="hidden lg:flex lg:col-span-3 h-[380px] relative border border-white/25 hover:border-[#D4AF63]/70 overflow-hidden text-right group cursor-pointer transition-colors"
            aria-label={`Next: ${nextItem.title}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={nextItem.image}
              alt={nextItem.title}
              onError={(e) => applyHotelFallback(e, nextItem.fallback)}
              className="w-full h-full object-cover opacity-35 group-hover:opacity-50 group-hover:scale-105 transition-all duration-700"
            />
            <div className="absolute inset-0 bg-black/45" />
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 px-6 flex items-center justify-end gap-4">
              <span
                className="text-xs uppercase tracking-[0.2em] text-white/90 leading-relaxed"
                style={{ fontFamily: "var(--font-hd-display), serif" }}
              >
                {nextItem.title}
              </span>
              <span className="w-10 h-10 rounded-full border border-white/60 group-hover:border-[#D4AF63] group-hover:bg-[#AD8B3A] text-white group-hover:text-[#0E0D0B] flex items-center justify-center shrink-0 transition-all duration-300">
                <ChevronRight className="w-4 h-4" />
              </span>
            </div>
          </button>
        </div>

        {/* Mobile Controls + Minimal Progress Indicators */}
        <div className="mt-7 flex items-center justify-center gap-5">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous offer"
            className="lg:hidden w-9 h-9 rounded-full border border-white/35 text-white flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2.5">
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActive(idx)}
                aria-label={`Go to ${item.title}`}
                className="py-2 cursor-pointer"
              >
                <span
                  className={`block h-[2px] transition-all duration-500 ${
                    idx === active
                      ? "w-8 bg-[#D4AF63]"
                      : "w-4 bg-white/30 hover:bg-white/60"
                  }`}
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next offer"
            className="lg:hidden w-9 h-9 rounded-full border border-white/35 text-white flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}