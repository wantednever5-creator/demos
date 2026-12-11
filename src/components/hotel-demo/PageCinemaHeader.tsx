// src/components/hotel-demo/PageCinemaHeader.tsx
"use client";

import React from "react";
import { motion } from "framer-motion";
import CinematicReel from "@/components/hotel-demo/CinematicReel";
import { HERO_CINEMA_SCENES, HOTEL_MEDIA } from "@/lib/hotelDemoData";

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
    <section className="relative min-h-[48vh] sm:min-h-[56vh] flex items-end pt-28 pb-12 sm:pb-16 overflow-hidden bg-[#0E0D0B]">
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

      {/* Clean Dark Cinematic Gradient (No muddy beige fade) */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0D0B]/90 via-[#0E0D0B]/30 to-transparent" />

      <div className="relative z-10 max-w-[1360px] mx-auto w-full px-5 sm:px-6 lg:px-10 space-y-5">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE_LUXURY }}
          className="max-w-3xl space-y-3"
        >
          <div className="flex items-center gap-3">
            <span className="w-8 h-[1px] bg-[#D4AF63]" />
            <span className="text-[10px] uppercase tracking-[0.28em] font-medium text-[#E5C987]">
              {eyebrow}
            </span>
          </div>

          <h1
            className="text-3xl sm:text-5xl lg:text-[56px] font-normal uppercase tracking-[0.06em] text-white leading-[1.12]"
            style={{ fontFamily: "var(--font-hd-display), serif" }}
          >
            {title}
            {italicAccent && (
              <span className="block font-serif italic normal-case tracking-normal text-[#E5C987] text-3xl sm:text-5xl mt-1">
                {italicAccent}
              </span>
            )}
          </h1>

          <p className="text-xs sm:text-sm text-white/80 max-w-xl leading-relaxed font-light">
            {subtitle}
          </p>
        </motion.div>

        {children && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: EASE_LUXURY }}
            className="pt-2"
          >
            {children}
          </motion.div>
        )}
      </div>
    </section>
  );
}