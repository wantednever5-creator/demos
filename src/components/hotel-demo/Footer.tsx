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
  Sparkles,
} from "lucide-react";
import { HOTEL_BRAND } from "@/lib/hotelDemoData";

export default function Footer() {
  const agencyWhatsApp = `https://wa.me/${HOTEL_BRAND.agency.whatsapp}?text=${encodeURIComponent(
    "Hi Tapecut Studios team, I checked the Luxury Hotel & Direct Booking PMS website demo. Let's customize this for my hotel!"
  )}`;

  return (
    <footer className="bg-[#151D18] text-[#EFE9DD] pt-16 pb-24 md:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Hotel Identity */}
          <div className="md:col-span-5 space-y-3.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center font-serif text-lg font-semibold text-[#DFC092]">
                YH
              </div>
              <div>
                <div className="font-serif text-2xl font-semibold text-white">
                  {HOTEL_BRAND.name}
                </div>
                <div className="text-[11px] uppercase tracking-[0.18em] text-[#DFC092]">
                  {HOTEL_BRAND.tagline}
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-white/70 leading-relaxed max-w-md">
              {HOTEL_BRAND.address}
            </p>

            <div className="space-y-1.5 pt-1 text-xs text-white/85">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#DFC092]" />
                <span>{HOTEL_BRAND.phoneDisplay}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#DFC092]" />
                <span>{HOTEL_BRAND.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#DFC092]" />
                <span>
                  Check-In: {HOTEL_BRAND.checkInTime} • Check-Out:{" "}
                  {HOTEL_BRAND.checkOutTime}
                </span>
              </div>
            </div>
          </div>

          {/* Sitemap */}
          <div className="md:col-span-3 space-y-3">
            <div className="text-xs uppercase tracking-[0.18em] font-semibold text-[#DFC092]">
              Explore Property
            </div>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link href="/hotel-demo" className="hover:text-white transition-colors">
                  Home & Overview
                </Link>
              </li>
              <li>
                <Link href="/hotel-demo/rooms" className="hover:text-white transition-colors">
                  Rooms, Suites & Villas
                </Link>
              </li>
              <li>
                <Link href="/hotel-demo/dining" className="hover:text-white transition-colors">
                  Dining & Wellness Spa
                </Link>
              </li>
              <li>
                <Link href="/hotel-demo/events" className="hover:text-white transition-colors">
                  Meetings & Celebrations
                </Link>
              </li>
            </ul>
          </div>

          {/* Portals & Direct Booking */}
          <div className="md:col-span-4 space-y-3">
            <div className="text-xs uppercase tracking-[0.18em] font-semibold text-[#DFC092]">
              Guest & Management Portals
            </div>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link href="/hotel-demo/book" className="hover:text-white transition-colors">
                  Direct Reservation Engine (Save 18%)
                </Link>
              </li>
              <li>
                <Link href="/hotel-demo/guest" className="hover:text-white transition-colors">
                  Guest Stay & Pre-Arrival Concierge
                </Link>
              </li>
              <li>
                <Link
                  href="/hotel-demo/admin"
                  className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Owner / Front Desk PMS (Staff Only)
                </Link>
              </li>
              <li className="pt-1 text-xs text-white/55 inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#DFC092]" />
                {HOTEL_BRAND.landmark}
              </li>
            </ul>
          </div>
        </div>

        {/* White-Label Pitch Attribution */}
        <div className="rounded-2xl bg-white/[0.06] border border-white/15 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] font-semibold text-[#DFC092]">
              <Sparkles className="w-3.5 h-3.5" />
              White-Label Hospitality Prototype
            </div>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              Every name, room rate, photo, address, and phone number shown here
              is an <strong className="text-white">Example Placeholder</strong>{" "}
              ready to be branded for your hotel by{" "}
              <a
                href={HOTEL_BRAND.agency.site}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#DFC092] underline underline-offset-2 font-medium hover:text-white"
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
              className="px-4 py-2.5 rounded-full bg-[#25D366] hover:bg-[#2CE070] text-[#081C10] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Message {HOTEL_BRAND.agency.name}
            </a>
            <a
              href={HOTEL_BRAND.agency.site}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-full border border-white/25 hover:bg-white/10 text-xs font-medium text-white inline-flex items-center gap-1.5 transition-colors"
            >
              {HOTEL_BRAND.agency.siteDisplay}
              <ExternalLink className="w-3.5 h-3.5 text-[#DFC092]" />
            </a>
          </div>
        </div>

        <div className="text-center text-xs text-white/45">
          © {new Date().getFullYear()} {HOTEL_BRAND.name} (Example Prototype).
          Crafted by {HOTEL_BRAND.agency.name}.
        </div>
      </div>
    </footer>
  );
}