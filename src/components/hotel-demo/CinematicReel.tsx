// src/components/hotel-demo/CinematicReel.tsx
"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { CinemaScene, applyHotelFallback } from "@/lib/hotelDemoData";

interface CinematicReelProps {
  scenes: CinemaScene[];
  videoSrc?: string;
  intervalMs?: number;
  showSceneBar?: boolean;
  className?: string;
}

export default function CinematicReel({
  scenes,
  videoSrc,
  intervalMs = 6500,
  showSceneBar = false,
  className = "",
}: CinematicReelProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const usingVideo = Boolean(videoSrc && videoReady && !videoError);

  useEffect(() => {
    if (paused || usingVideo || scenes.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % scenes.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [paused, usingVideo, scenes.length, intervalMs]);

  const currentScene = scenes[activeIndex] || scenes[0];

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#12110F] ${className}`}>
      {/* Layer 1: Guaranteed 60fps Ken Burns Multi-Scene Architectural Film */}
      <AnimatePresence mode="sync">
        <motion.div
          key={currentScene.id}
          initial={{ opacity: 0, scale: 1.09 }}
          animate={{
            opacity: 1,
            scale: paused ? 1.04 : 1.01,
          }}
          exit={{ opacity: 0 }}
          transition={{
            opacity: { duration: 1.35, ease: [0.22, 1, 0.36, 1] },
            scale: { duration: intervalMs / 1000 + 1.2, ease: "linear" },
          }}
          className="absolute inset-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={currentScene.image}
            alt={currentScene.caption}
            onError={(e) => applyHotelFallback(e, currentScene.fallback)}
            className="w-full h-full object-cover object-center will-change-transform"
          />
        </motion.div>
      </AnimatePresence>

      {/* Layer 2: Ambient Muted Inline Video (Crossfades in smoothly when ready) */}
      {videoSrc && !videoError && (
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={scenes[0]?.image}
          onCanPlay={() => setVideoReady(true)}
          onError={() => setVideoError(true)}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 pointer-events-none ${
            videoReady && !paused ? "opacity-100" : "opacity-0"
          }`}
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
      )}

      {/* Subtle Editorial Vignette for Crisp Typography Legibility */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0E0D0B]/60 via-[#0E0D0B]/20 to-[#0E0D0B]/85" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0E0D0B]/65 via-transparent to-[#0E0D0B]/30" />

      {/* Optional Minimal Scene Switcher & Pause Control (Bottom Right on Desktop) */}
      {showSceneBar && (
        <div className="hidden md:flex items-center gap-3 absolute bottom-8 right-8 z-20">
          {!usingVideo && (
            <div className="flex items-center gap-2">
              {scenes.map((scene, i) => {
                const active = i === activeIndex;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => setActiveIndex(i)}
                    aria-label={`View scene: ${scene.eyebrow}`}
                    className="group py-2 cursor-pointer"
                  >
                    <span
                      className={`block h-[2px] transition-all duration-500 ${
                        active
                          ? "w-10 bg-[#D4AF63]"
                          : "w-5 bg-white/35 group-hover:bg-white/65"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Resume ambient reel" : "Pause ambient reel"}
            className="w-8 h-8 border border-white/30 hover:border-[#D4AF63] bg-black/30 backdrop-blur-md text-white/90 hover:text-[#D4AF63] flex items-center justify-center transition-colors cursor-pointer"
          >
            {paused ? (
              <Play className="w-3 h-3 fill-current" />
            ) : (
              <Pause className="w-3 h-3 fill-current" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}