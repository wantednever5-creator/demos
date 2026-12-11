// src/components/hotel-demo/Footer.tsx
"use client";

import React from "react";
import Link from "next/link";
import {
  Clock,
  ExternalLink,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { HOTEL_BRAND } from "@/lib/hotelDemoData";

export default function Footer() {
  const agencyWhatsApp = `https://wa.me/${HOTEL_BRAND.agency.whatsapp}?text=${encodeURIComponent(
    "Hi Tapecut Studios, I explored the luxury hotel website demo and would like to customize this for my property."
  )}`;

  return (
    <footer className="bg-[#12110F] text-[#ECE6DA] border-t border-[#AD8B3A]/30 pt-16 pb-28 md:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Crest & Contact */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3.5">
              <div
                className="w-11 h-11 border border-[#AD8B3A] text-[#D4AF63] flex items-center justify-center text-base font-semibold tracking-widest"
                style={{ fontFamily: "var(--font-hd-display), serif" }}
              >
                {HOTEL_BRAND.monogram}
              </div>
              <div>
                <div
                  className="text-lg sm:text-xl uppercase tracking-[0.16em] text-white"
                  style={{ fontFamily: "var(--font-hd-display), serif" }}
                >
                  {HOTEL_BRAND.name}
                </div>
                <div className="text-[10px] uppercase tracking-[0.24em] text-[#D4AF63]">
                  {HOTEL_BRAND.tagline}
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-white/65 leading-relaxed max-w-md">
              {HOTEL_BRAND.address}
            </p>

            <div className="space-y-2 pt-1 text-xs text-white/80">
              <div className="flex items-center gap-2.5">
                <Phone className="w-3.5 h-3.5 text-[#D4AF63]" />
                <span>{HOTEL_BRAND.phoneDisplay}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-3.5 h-3.5 text-[#D4AF63]" />
                <span>{HOTEL_BRAND.email}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-3.5 h-3.5 text-[#D4AF63]" />
                <span>
                  Check-In {HOTEL_BRAND.checkInTime} • Check-Out{" "}
                  {HOTEL_BRAND.checkOutTime}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-4">
            <div className="text-[10px] uppercase tracking-[0.26em] font-semibold text-[#D4AF63]">
              Quick Links
            </div>
            <ul className="space-y-2.5 text-xs uppercase tracking-[0.14em] text-white/70">
              <li>
                <Link
                  href="/hotel-demo"
                  className="hover:text-[#E5C987] transition-colors"
                >
                  Home & Overview
                </Link>
              </li>
              <li>
                <Link
                  href="/hotel-demo/rooms"
                  className="hover:text-[#E5C987] transition-colors"
                >
                  Suites & Villas
                </Link>
              </li>
              <li>
                <Link
                  href="/hotel-demo/dining"
                  className="hover:text-[#E5C987] transition-colors"
                >
                  Dining & Wellness
                </Link>
              </li>
              <li>
                <Link
                  href="/hotel-demo/events"
                  className="hover:text-[#E5C987] transition-colors"
                >
                  Weddings & Events
                </Link>
              </li>
            </ul>
          </div>

          {/* Portals */}
          <div className="md:col-span-4 space-y-4">
            <div className="text-[10px] uppercase tracking-[0.26em] font-semibold text-[#D4AF63]">
              Reservations & Portals
            </div>
            <ul className="space-y-2.5 text-xs uppercase tracking-[0.14em] text-white/70">
              <li>
                <Link
                  href="/hotel-demo/book"
                  className="hover:text-[#E5C987] transition-colors"
                >
                  Direct Booking Engine (Best Rate)
                </Link>
              </li>
              <li>
                <Link
                  href="/hotel-demo/guest"
                  className="hover:text-[#E5C987] transition-colors"
                >
                  Guest Stay & Concierge Portal
                </Link>
              </li>
              <li>
                <Link
                  href="/hotel-demo/admin"
                  className="inline-flex items-center gap-1.5 text-[#E5C987] hover:text-white transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Owner / Front Desk PMS (Staff Only)
                </Link>
              </li>
              <li className="pt-2 normal-case tracking-normal text-xs text-white/50 inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#D4AF63] shrink-0" />
                {HOTEL_BRAND.landmark}
              </li>
            </ul>
          </div>
        </div>

        {/* White-Label Agency Bar */}
        <div className="border border-[#AD8B3A]/30 bg-white/[0.03] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[10px] uppercase tracking-[0.26em] text-[#D4AF63] font-semibold">
              White-Label Hospitality Showcase
            </div>
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
              Every name, room rate, address, and phone shown is an{" "}
              <strong className="text-white">Example Placeholder</strong> ready
              to be tailored to your hotel by{" "}
              <a
                href={HOTEL_BRAND.agency.site}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#E5C987] underline underline-offset-4 hover:text-white"
              >
                {HOTEL_BRAND.agency.name}
              </a>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={agencyWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 bg-[#AD8B3A] hover:bg-[#C49F4A] text-[#12110F] text-[11px] uppercase tracking-[0.16em] font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp {HOTEL_BRAND.agency.name}
            </a>
            <a
              href={HOTEL_BRAND.agency.site}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 border border-white/25 hover:border-[#D4AF63] text-[11px] uppercase tracking-[0.16em] font-medium text-white inline-flex items-center gap-1.5 transition-colors"
            >
              {HOTEL_BRAND.agency.siteDisplay}
              <ExternalLink className="w-3.5 h-3.5 text-[#D4AF63]" />
            </a>
          </div>
        </div>

        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-white/45">
          <span>
            © {new Date().getFullYear()} {HOTEL_BRAND.name} (Example Prototype).
          </span>
          <span>
            Crafted by{" "}
            <a
              href={HOTEL_BRAND.agency.site}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#D4AF63] hover:text-white transition-colors"
            >
              {HOTEL_BRAND.agency.name}
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}