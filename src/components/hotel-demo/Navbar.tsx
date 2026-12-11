// src/components/hotel-demo/Navbar.tsx
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  KeyRound,
  Lock,
  Menu,
  Phone,
  User,
  X,
} from "lucide-react";
import { HOTEL_BRAND } from "@/lib/hotelDemoData";

const NAV_LINKS = [
  { label: "Overview", href: "/hotel-demo" },
  { label: "Suites & Villas", href: "/hotel-demo/rooms" },
  { label: "Dining & Spa", href: "/hotel-demo/dining" },
  { label: "Events", href: "/hotel-demo/events" },
  { label: "Guest Portal", href: "/hotel-demo/guest" },
];

const HERO_VIDEO_ROUTES = [
  "/hotel-demo",
  "/hotel-demo/rooms",
  "/hotel-demo/dining",
  "/hotel-demo/events",
  "/hotel-demo/guest",
];

export default function Navbar() {
  const pathname = usePathname();
  const hasVideoHero = HERO_VIDEO_ROUTES.includes(pathname || "");
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const transparent = hasVideoHero && !scrolled && !drawerOpen;

  const isActive = (href: string) =>
    href === "/hotel-demo" ? pathname === href : pathname?.startsWith(href);

  return (
    <>
      <header
        className={`${
          hasVideoHero ? "fixed" : "sticky"
        } top-0 inset-x-0 z-50 transition-all duration-500 ease-out ${
          transparent
            ? "bg-gradient-to-b from-black/60 via-black/20 to-transparent text-white"
            : "bg-white/95 backdrop-blur-md border-b border-[#EAE4D7] text-[#1A1816] shadow-[0_4px_24px_-16px_rgba(0,0,0,0.12)]"
        }`}
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 h-[64px] sm:h-[76px] flex items-center justify-between gap-4">
          {/* Clean Serif Wordmark (No chunky circle) */}
          <Link href="/hotel-demo" className="group shrink-0 leading-none">
            <div
              className={`text-base sm:text-xl tracking-[0.22em] uppercase font-normal transition-colors ${
                transparent ? "text-[#E5C987]" : "text-[#9A7A32]"
              }`}
              style={{ fontFamily: "var(--font-hd-display), serif" }}
            >
              {HOTEL_BRAND.name}
            </div>
            <div
              className={`text-[8px] sm:text-[9px] uppercase tracking-[0.32em] mt-1 transition-colors ${
                transparent ? "text-white/75" : "text-[#7A7368]"
              }`}
            >
              Example Location
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-2 text-[11px] uppercase tracking-[0.2em] font-medium transition-colors duration-300 ${
                    transparent
                      ? active
                        ? "text-[#E5C987]"
                        : "text-white/90 hover:text-[#E5C987]"
                      : active
                      ? "text-[#9A7A32]"
                      : "text-[#6D6558] hover:text-[#9A7A32]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="hd-nav-line"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                      className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] ${
                        transparent ? "bg-[#E5C987]" : "bg-[#AD8B3A]"
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right Actions — Crisp Rectangular Luxury Style */}
          <div className="hidden md:flex items-center gap-5 shrink-0">
            <Link
              href="/hotel-demo/admin"
              className={`text-[10px] uppercase tracking-[0.22em] font-semibold inline-flex items-center gap-1.5 transition-colors ${
                transparent
                  ? "text-white/85 hover:text-[#E5C987]"
                  : "text-[#8A6D2B] hover:text-[#1A1816]"
              }`}
            >
              <Lock className="w-3 h-3" />
              Owner PMS
            </Link>

            <Link
              href="/hotel-demo/book"
              className="px-6 py-3 bg-[#AD8B3A] hover:bg-[#96762C] text-white text-[10px] uppercase tracking-[0.24em] font-semibold transition-colors duration-300"
            >
              Book A Stay
            </Link>
          </div>

          {/* Mobile Minimal Header Controls */}
          <div className="flex lg:hidden items-center gap-3">
            <Link
              href="/hotel-demo/book"
              className="md:hidden px-3.5 py-2 bg-[#AD8B3A] text-white text-[9px] uppercase tracking-[0.22em] font-semibold"
            >
              Book
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className={`p-1.5 transition-colors cursor-pointer ${
                transparent ? "text-white" : "text-[#1A1816]"
              }`}
            >
              <Menu className="w-5 h-5 stroke-[1.5]" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Obsidian Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 z-[60] bg-[#0E0D0B] text-white flex flex-col justify-between overflow-y-auto"
          >
            <div className="px-5 h-[64px] flex items-center justify-between border-b border-white/10 shrink-0">
              <span
                className="text-sm uppercase tracking-[0.24em] text-[#E5C987]"
                style={{ fontFamily: "var(--font-hd-display), serif" }}
              >
                {HOTEL_BRAND.name}
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="p-2 text-white/80 hover:text-[#E5C987] cursor-pointer"
              >
                <X className="w-5 h-5 stroke-[1.5]" />
              </button>
            </div>

            <div className="px-6 py-8 space-y-1 flex-1">
              <div className="text-[9px] uppercase tracking-[0.32em] text-[#AD8B3A] mb-5">
                Navigation
              </div>
              {NAV_LINKS.map((item, idx) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 + idx * 0.04, duration: 0.3 }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`py-4 border-b border-white/10 flex items-center justify-between font-serif text-3xl font-light transition-colors ${
                      isActive(item.href)
                        ? "text-[#E5C987] italic"
                        : "text-white/90 hover:text-[#E5C987]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-4 h-4 text-[#AD8B3A]" />
                  </Link>
                </motion.div>
              ))}

              <div className="pt-7">
                <Link
                  href="/hotel-demo/admin"
                  onClick={() => setDrawerOpen(false)}
                  className="p-4 border border-[#AD8B3A]/40 bg-white/[0.03] flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <KeyRound className="w-4 h-4 text-[#E5C987]" />
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.2em] text-[#E5C987]">
                        Owner / Front Desk PMS
                      </div>
                      <div className="text-[11px] text-white/50 mt-0.5">
                        Private hotel management console
                      </div>
                    </div>
                  </div>
                  <span className="text-[9px] uppercase tracking-[0.2em] px-2 py-1 bg-[#AD8B3A] text-[#0E0D0B] font-bold">
                    Staff
                  </span>
                </Link>
              </div>
            </div>

            <div className="p-6 border-t border-white/10 space-y-3 bg-black/40">
              <div className="grid grid-cols-2 gap-3">
                <a
                  href={HOTEL_BRAND.telHref}
                  className="py-3 border border-white/20 text-center text-[10px] uppercase tracking-[0.22em] text-white/90 inline-flex items-center justify-center gap-2"
                >
                  <Phone className="w-3.5 h-3.5 text-[#D4AF63]" />
                  Call Desk
                </a>
                <Link
                  href="/hotel-demo/guest"
                  onClick={() => setDrawerOpen(false)}
                  className="py-3 border border-white/20 text-center text-[10px] uppercase tracking-[0.22em] text-white/90 inline-flex items-center justify-center gap-2"
                >
                  <User className="w-3.5 h-3.5 text-[#D4AF63]" />
                  Guest Login
                </Link>
              </div>
              <Link
                href="/hotel-demo/book"
                onClick={() => setDrawerOpen(false)}
                className="w-full py-3.5 bg-[#AD8B3A] text-white text-[11px] uppercase tracking-[0.24em] font-semibold flex items-center justify-center"
              >
                Book A Stay
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}