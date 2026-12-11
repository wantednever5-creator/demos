// src/components/hotel-demo/Navbar.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  KeyRound,
  Lock,
  Menu,
  Sparkles,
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

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showRibbon, setShowRibbon] = useState(true);

  const isActive = (href: string) =>
    href === "/hotel-demo" ? pathname === href : pathname?.startsWith(href);

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Collapsible Anonymous Agency Ribbon */}
      <AnimatePresence initial={false}>
        {showRibbon && (
          <motion.div
            initial={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden bg-[#1B241E] text-[#EFE9DD]"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-3 text-[11px] sm:text-xs">
              <div className="flex items-center gap-2 truncate">
                <Sparkles className="w-3.5 h-3.5 text-[#DFC092] shrink-0" />
                <span className="truncate">
                  <strong className="text-white font-semibold">
                    White-Label Luxury Hotel & Direct Booking Demo
                  </strong>{" "}
                  — crafted by{" "}
                  <a
                    href={HOTEL_BRAND.agency.site}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 text-[#DFC092] hover:text-white font-medium"
                  >
                    {HOTEL_BRAND.agency.name}
                  </a>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowRibbon(false)}
                className="p-1 rounded-full hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                aria-label="Hide demo ribbon"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Editorial Navigation */}
      <div className="bg-white/92 backdrop-blur-lg border-b border-[#E8E2D6] shadow-[0_4px_24px_-14px_rgba(27,36,30,0.12)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
          {/* Hotel Monogram */}
          <Link
            href="/hotel-demo"
            className="flex items-center gap-3 group shrink-0"
          >
            <div className="w-10 h-10 rounded-full bg-[#1B241E] text-[#DFC092] flex items-center justify-center font-serif text-lg font-semibold tracking-wide group-hover:scale-105 transition-transform">
              YH
            </div>
            <div className="leading-tight">
              <div className="font-serif text-xl sm:text-2xl font-semibold tracking-wide text-[#1B241E]">
                {HOTEL_BRAND.name}
              </div>
              <div className="text-[10px] uppercase tracking-[0.2em] font-medium text-[#9E7B4F]">
                Example Location • {HOTEL_BRAND.rating} ★
              </div>
            </div>
          </Link>

          {/* Desktop Sliding Pill Nav */}
          <nav className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-[#F5F1E9] border border-[#E7E0D3]">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative px-3.5 py-2 rounded-full text-xs font-medium transition-colors ${
                    active
                      ? "text-[#1B241E] font-semibold"
                      : "text-[#5C645E] hover:text-[#1B241E]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hd-nav-active"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-full bg-white shadow-xs border border-[#E5DDD0]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Desktop Utility CTAs */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <Link
              href="/hotel-demo/admin"
              className={`px-3.5 py-2 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 transition-all ${
                isActive("/hotel-demo/admin")
                  ? "bg-[#1B241E] text-[#F1D5A7] border-[#1B241E]"
                  : "bg-amber-50/90 text-amber-950 border-amber-200 hover:bg-amber-100"
              }`}
              title="Owner & Front Desk PMS (Private)"
            >
              <Lock className="w-3.5 h-3.5 text-amber-700" />
              Owner PMS
            </Link>

            <Link
              href="/hotel-demo/book"
              className="px-5 py-2.5 rounded-full bg-[#1B241E] hover:bg-[#111813] text-[#F7F4EE] text-xs font-semibold tracking-wide inline-flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Calendar className="w-3.5 h-3.5 text-[#DFC092]" />
              Reserve Direct
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-full border border-[#DFD7C8] text-[#1B241E] cursor-pointer"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Animated Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden overflow-hidden bg-white border-t border-[#E8E2D6] shadow-xl"
            >
              <div className="px-4 py-4 space-y-2">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block px-4 py-2.5 rounded-xl text-sm font-medium ${
                      isActive(item.href)
                        ? "bg-[#F4EFE6] text-[#1B241E] font-semibold"
                        : "text-[#5C645E] hover:bg-[#FAF7F2]"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}

                <Link
                  href="/hotel-demo/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-sm font-semibold text-amber-950"
                >
                  <span className="inline-flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-amber-700" />
                    Owner / Front Desk PMS
                  </span>
                  <span className="text-[10px] uppercase font-bold text-amber-700">
                    Admin Only
                  </span>
                </Link>

                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <Link
                    href="/hotel-demo/guest"
                    onClick={() => setMobileOpen(false)}
                    className="py-2.5 rounded-full border border-[#D8CFC0] text-center text-xs font-semibold text-[#1B241E] inline-flex items-center justify-center gap-1.5"
                  >
                    <User className="w-3.5 h-3.5" /> Guest Login
                  </Link>
                  <Link
                    href="/hotel-demo/book"
                    onClick={() => setMobileOpen(false)}
                    className="py-2.5 rounded-full bg-[#1B241E] text-center text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#DFC092]" /> Book Stay
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}