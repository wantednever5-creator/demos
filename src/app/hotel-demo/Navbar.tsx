// src/components/hotel-demo/Navbar.tsx
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Calendar,
  KeyRound,
  Lock,
  Menu,
  Phone,
  User,
  X,
} from "lucide-react";
import { HOTEL_BRAND } from "@/lib/hotelDemoData";

const NAV_LINKS = [
  { label: "Home", href: "/hotel-demo" },
  { label: "Suites & Villas", href: "/hotel-demo/rooms" },
  { label: "Dining & Spa", href: "/hotel-demo/dining" },
  { label: "Events", href: "/hotel-demo/events" },
  { label: "Guest Portal", href: "/hotel-demo/guest" },
];

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/hotel-demo";
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 44);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Prevent body scroll when mobile editorial drawer is open
  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const transparent = isHome && !scrolled && !drawerOpen;

  const isActive = (href: string) =>
    href === "/hotel-demo" ? pathname === href : pathname?.startsWith(href);

  return (
    <>
      <header
        className={`${
          isHome ? "fixed" : "sticky"
        } top-0 inset-x-0 z-50 transition-all duration-500 ${
          transparent
            ? "bg-gradient-to-b from-black/60 via-black/25 to-transparent border-b border-white/10 text-white"
            : "bg-[#FAF8F5]/95 backdrop-blur-xl border-b border-[#E5DEC9] text-[#1A1816] shadow-[0_6px_30px_-18px_rgba(18,17,15,0.2)]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] sm:h-[80px] flex items-center justify-between gap-4">
          {/* Hotel Monogram & Wordmark */}
          <Link
            href="/hotel-demo"
            className="flex items-center gap-3 group shrink-0"
          >
            <div
              className={`w-10 h-10 border flex items-center justify-center text-sm font-semibold tracking-[0.14em] transition-colors ${
                transparent
                  ? "border-[#D4AF63]/80 text-[#D4AF63] bg-black/25"
                  : "border-[#AD8B3A] text-[#AD8B3A] bg-[#12110F]"
              }`}
              style={{ fontFamily: "var(--font-hd-display), serif" }}
            >
              {HOTEL_BRAND.monogram}
            </div>
            <div className="leading-tight">
              <div
                className={`text-base sm:text-lg tracking-[0.14em] uppercase font-medium transition-colors ${
                  transparent ? "text-white" : "text-[#1A1816]"
                }`}
                style={{ fontFamily: "var(--font-hd-display), serif" }}
              >
                {HOTEL_BRAND.name}
              </div>
              <div
                className={`text-[9px] sm:text-[10px] uppercase tracking-[0.26em] font-medium ${
                  transparent ? "text-[#E5C987]" : "text-[#9A7A32]"
                }`}
              >
                Example Location • Luxury Sanctuary
              </div>
            </div>
          </Link>

          {/* Desktop Navigation with Gold Hairline Active Underline */}
          <nav className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-2 text-[11px] uppercase tracking-[0.2em] font-medium transition-colors ${
                    transparent
                      ? active
                        ? "text-[#E5C987]"
                        : "text-white/85 hover:text-white"
                      : active
                      ? "text-[#9A7A32] font-semibold"
                      : "text-[#57524B] hover:text-[#1A1816]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="hd-gold-underline"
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

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <Link
              href="/hotel-demo/admin"
              className={`px-3.5 py-2 border text-[10px] uppercase tracking-[0.18em] font-semibold inline-flex items-center gap-1.5 transition-all ${
                transparent
                  ? "border-white/30 text-white/90 hover:border-[#D4AF63] hover:text-[#E5C987] bg-black/20"
                  : isActive("/hotel-demo/admin")
                  ? "border-[#1A1816] bg-[#1A1816] text-[#E5C987]"
                  : "border-[#D6C7A1] bg-[#F5EFE0] text-[#6B531D] hover:border-[#AD8B3A]"
              }`}
              title="Private Owner & Front Desk PMS"
            >
              <Lock className="w-3 h-3" />
              Owner PMS
            </Link>

            <Link
              href="/hotel-demo/book"
              className={`px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] font-semibold transition-all inline-flex items-center gap-2 ${
                transparent
                  ? "bg-[#AD8B3A] hover:bg-[#C19E4B] text-[#12110F]"
                  : "bg-[#12110F] hover:bg-[#AD8B3A] text-[#FAF8F5] hover:text-[#12110F]"
              }`}
            >
              Book A Stay
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              href="/hotel-demo/book"
              className={`md:hidden px-3 py-2 text-[10px] uppercase tracking-[0.18em] font-bold transition-colors ${
                transparent
                  ? "bg-[#AD8B3A] text-[#12110F]"
                  : "bg-[#12110F] text-[#FAF8F5]"
              }`}
            >
              Book
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className={`p-2.5 border transition-colors cursor-pointer ${
                transparent
                  ? "border-white/35 text-white bg-black/25"
                  : "border-[#D9D0BE] text-[#1A1816] bg-white"
              }`}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Luxury Obsidian Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 z-[60] bg-[#12110F] text-[#FAF8F5] flex flex-col justify-between overflow-y-auto"
          >
            {/* Drawer Header */}
            <div className="px-5 h-[72px] flex items-center justify-between border-b border-white/10 shrink-0">
              <div className="flex items-center gap-3">
                <span
                  className="w-9 h-9 border border-[#D4AF63] text-[#D4AF63] flex items-center justify-center text-xs font-semibold tracking-widest"
                  style={{ fontFamily: "var(--font-hd-display), serif" }}
                >
                  {HOTEL_BRAND.monogram}
                </span>
                <span
                  className="text-sm uppercase tracking-[0.18em] text-white"
                  style={{ fontFamily: "var(--font-hd-display), serif" }}
                >
                  {HOTEL_BRAND.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="p-2.5 border border-white/20 text-white hover:border-[#D4AF63] hover:text-[#D4AF63] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Staggered Editorial Navigation Links */}
            <div className="px-6 py-8 space-y-1 flex-1">
              <div className="text-[10px] uppercase tracking-[0.28em] text-[#D4AF63] mb-4">
                Discover The Sanctuary
              </div>
              {NAV_LINKS.map((item, idx) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: -18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + idx * 0.05, duration: 0.3 }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`py-3.5 border-b border-white/10 flex items-center justify-between font-serif text-3xl font-normal transition-colors ${
                      isActive(item.href)
                        ? "text-[#E5C987] italic"
                        : "text-white/90 hover:text-[#E5C987]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-5 h-5 text-[#D4AF63]/70" />
                  </Link>
                </motion.div>
              ))}

              {/* Private Owner PMS Entry */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.32 }}
                className="pt-6"
              >
                <Link
                  href="/hotel-demo/admin"
                  onClick={() => setDrawerOpen(false)}
                  className="p-4 border border-[#AD8B3A]/45 bg-[#AD8B3A]/10 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <KeyRound className="w-4 h-4 text-[#E5C987]" />
                    <div>
                      <div className="text-xs uppercase tracking-[0.16em] font-semibold text-[#E5C987]">
                        Owner / Front Desk PMS
                      </div>
                      <div className="text-[11px] text-white/60 mt-0.5">
                        Private hotel management console
                      </div>
                    </div>
                  </div>
                  <span className="text-[9px] uppercase tracking-widest px-2 py-1 bg-[#AD8B3A] text-[#12110F] font-bold">
                    Staff
                  </span>
                </Link>
              </motion.div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-6 border-t border-white/10 space-y-3 bg-black/30">
              <div className="grid grid-cols-2 gap-3">
                <a
                  href={HOTEL_BRAND.telHref}
                  className="py-3 border border-white/25 text-center text-[11px] uppercase tracking-[0.18em] font-semibold text-white inline-flex items-center justify-center gap-2"
                >
                  <Phone className="w-3.5 h-3.5 text-[#D4AF63]" />
                  Call Desk
                </a>
                <Link
                  href="/hotel-demo/guest"
                  onClick={() => setDrawerOpen(false)}
                  className="py-3 border border-white/25 text-center text-[11px] uppercase tracking-[0.18em] font-semibold text-white inline-flex items-center justify-center gap-2"
                >
                  <User className="w-3.5 h-3.5 text-[#D4AF63]" />
                  Guest Login
                </Link>
              </div>
              <Link
                href="/hotel-demo/book"
                onClick={() => setDrawerOpen(false)}
                className="w-full py-3.5 bg-[#AD8B3A] text-[#12110F] text-xs uppercase tracking-[0.22em] font-bold flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                Book Your Stay Direct
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}