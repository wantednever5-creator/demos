// src/components/hotel-demo/PageCinemaHeader.tsx
"use client";

import React from "react";
import { motion } from "framer-motion";
import CinematicReel from "@/components/hotel-demo/CinematicReel";
import {
  HERO_CINEMA_SCENES,
  HOTEL_MEDIA,
} from "@/lib/hotelDemoData";

interface PageCinemaHeaderProps {
  eyebrow: string;
  title: string;
  italicAccent?: string;
  subtitle: string;
  children?: React.ReactNode;
}

const EASE_LUXURY = [0.22, 1, 0.36, 1] as const;

export default function PageCinemaHeader({
  eyebrow,
  title,
  italicAccent,
  subtitle,
  children,
}: PageCinemaHeaderProps) {
  return (
    <section className="relative min-h-[54vh] sm:min-h-[60vh] flex items-end pt-28 pb-12 sm:pb-16 overflow-hidden bg-[#12110F]">
      {/* Seamless Looped Video + Ken Burns Fallback */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, ease: EASE_LUXURY }}
        className="absolute inset-0"
      >
        <CinematicReel
          scenes={HERO_CINEMA_SCENES}
          videoSrc={HOTEL_MEDIA.heroVideo}
          intervalMs={6800}
        />
      </motion.div>

      {/* Soft Bottom Fade Into Warm Ivory (#FAF8F5) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#FAF8F5] via-[#FAF8F5]/35 to-transparent" />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-5">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE_LUXURY }}
          className="max-w-3xl space-y-3"
        >
          <div className="flex items-center gap-3">
            <span className="w-8 h-[1px] bg-[#D4AF63]" />
            <span className="text-[10px] sm:text-xs uppercase tracking-[0.28em] font-semibold text-[#E5C987]">
              {eyebrow}
            </span>
          </div>

          <h1
            className="text-3xl sm:text-5xl lg:text-6xl uppercase tracking-[0.06em] text-white leading-[1.08] drop-shadow-xs"
            style={{ fontFamily: "var(--font-hd-display), serif" }}
          >
            {title}{" "}
            {italicAccent && (
              <span className="font-serif italic normal-case tracking-normal text-[#E5C987]">
                {italicAccent}
              </span>
            )}
          </h1>

          <p className="text-xs sm:text-base text-white/85 max-w-2xl leading-relaxed font-light">
            {subtitle}
          </p>
        </motion.div>

        {children && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: EASE_LUXURY }}
            className="pt-2"
          >
            {children}
          </motion.div>
        )}
      </div>
    </section>
  );
}