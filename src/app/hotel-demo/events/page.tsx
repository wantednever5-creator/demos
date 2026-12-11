// src/app/hotel-demo/events/page.tsx
"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  MessageCircle,
  Sparkles,
  Users,
} from "lucide-react";
import {
  EVENT_SPACES,
  HOTEL_BRAND,
  HOTEL_MEDIA,
  applyHotelFallback,
  buildHotelWhatsAppUrl,
} from "@/lib/hotelDemoData";

export default function HotelEventsPage() {
  const [organizerName, setOrganizerName] = useState("");
  const [eventKind, setEventKind] = useState("Corporate Offsite & Boardroom");
  const [guestCount, setGuestCount] = useState("30 – 60 Guests");
  const [roomsNeeded, setRoomsNeeded] = useState("10 – 15 Rooms");
  const [preferredDate, setPreferredDate] = useState("");
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const handleInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedNotice(true);
    const msg = [
      `Hello ${HOTEL_BRAND.name} Events Team,`,
      ``,
      `I would like a proposal for a group event / room block (Example Demo):`,
      `• Contact: ${organizerName || "Event Organizer"}`,
      `• Event Type: ${eventKind}`,
      `• Expected Guests: ${guestCount}`,
      `• Room Block Needed: ${roomsNeeded}`,
      `• Target Date: ${preferredDate || "Flexible"}`,
      ``,
      `Please share space availability and custom banqueting options.`,
    ].join("\n");

    window.open(buildHotelWhatsAppUrl(msg), "_blank", "noopener,noreferrer");
  };

  return (
    <div className="bg-[#FAF8F5] text-[#1A1816] pb-24">
      {/* Editorial Header */}
      <section className="bg-[#12110F] text-[#FAF8F5] border-b border-[#AD8B3A]/30 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-8 h-[1px] bg-[#D4AF63]" />
            <span className="text-[10px] uppercase tracking-[0.28em] font-semibold text-[#E5C987] inline-flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" />
              Timeless Weddings, Meetings & Retreats
            </span>
          </div>
          <h1
            className="text-3xl sm:text-5xl lg:text-6xl uppercase tracking-[0.06em] text-white leading-tight max-w-3xl"
            style={{ fontFamily: "var(--font-hd-display), serif" }}
          >
            Architectural Spaces For{" "}
            <span className="font-serif italic normal-case tracking-normal text-[#E5C987]">
              Unforgettable
            </span>{" "}
            Occasions
          </h1>
          <p className="text-xs sm:text-base text-white/75 max-w-2xl leading-relaxed">
            Host executive leadership offsites, intimate destination weddings,
            or milestone evenings with dedicated planners, bespoke chef menus,
            and seamless room-block packages.
          </p>
        </div>
      </section>

      {/* Venues Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {EVENT_SPACES.map((space, idx) => (
            <motion.article
              key={space.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="bg-white border border-[#E5DEC9] hover:border-[#AD8B3A] overflow-hidden flex flex-col justify-between transition-colors group"
            >
              <div>
                <div className="relative aspect-[4/3] bg-[#1A1816] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={space.image}
                    alt={space.name}
                    onError={(e) =>
                      applyHotelFallback(e, HOTEL_MEDIA.heroFallback)
                    }
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-[#12110F]/85 backdrop-blur-sm text-[10px] uppercase tracking-[0.16em] font-semibold text-[#E5C987] inline-flex items-center gap-1.5">
                      <Users className="w-3 h-3" />
                      {space.capacity}
                    </span>
                    <span className="px-3 py-1 bg-black/55 backdrop-blur-sm text-[10px] uppercase tracking-wider text-white">
                      {space.area}
                    </span>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.22em] font-semibold text-[#9A7A32]">
                      {space.tag}
                    </div>
                    <h2
                      className="text-xl uppercase tracking-[0.04em] text-[#1A1816] mt-1"
                      style={{ fontFamily: "var(--font-hd-display), serif" }}
                    >
                      {space.name}
                    </h2>
                    <p className="text-xs text-[#6B645A] mt-1">
                      {space.idealFor}
                    </p>
                  </div>

                  <ul className="space-y-2.5 pt-2 border-t border-[#EFE9DC]">
                    {space.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-xs text-[#3C3833]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#AD8B3A] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Bespoke Event & Room-Block Proposal Form */}
        <div className="bg-white border border-[#E5DEC9] p-7 sm:p-11 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.26em] text-[#9A7A32] font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Dedicated Events Concierge
            </div>
            <h2
              className="text-2xl sm:text-3xl uppercase tracking-[0.05em] text-[#1A1816]"
              style={{ fontFamily: "var(--font-hd-display), serif" }}
            >
              Request A Bespoke Proposal
            </h2>
            <p className="font-serif text-lg text-[#5C574F] leading-relaxed">
              Share your expected headcount, preferred dates, and suite-block
              requirements to receive a tailored culinary and venue itinerary.
            </p>
          </div>

          <form
            onSubmit={handleInquiry}
            className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8C7A56] mb-1.5">
                Your Name / Company
              </label>
              <input
                type="text"
                required
                value={organizerName}
                onChange={(e) => setOrganizerName(e.target.value)}
                placeholder="e.g. Aarav / Horizon Group"
                className="w-full bg-[#FAF8F5] border border-[#DFD6C3] focus:border-[#1A1816] focus:bg-white px-4 py-3 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8C7A56] mb-1.5">
                Occasion Type
              </label>
              <select
                value={eventKind}
                onChange={(e) => setEventKind(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#DFD6C3] focus:border-[#1A1816] px-4 py-3 text-sm focus:outline-none cursor-pointer"
              >
                <option>Corporate Offsite & Boardroom</option>
                <option>Intimate Destination Wedding</option>
                <option>Anniversary / Private Buy-Out</option>
                <option>Wellness / Creative Retreat</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8C7A56] mb-1.5">
                Estimated Guests
              </label>
              <select
                value={guestCount}
                onChange={(e) => setGuestCount(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#DFD6C3] focus:border-[#1A1816] px-4 py-3 text-sm focus:outline-none cursor-pointer"
              >
                <option>15 – 30 Guests</option>
                <option>30 – 60 Guests</option>
                <option>60 – 150 Guests</option>
                <option>150 – 250 Guests</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8C7A56] mb-1.5">
                Room Block Needed
              </label>
              <select
                value={roomsNeeded}
                onChange={(e) => setRoomsNeeded(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#DFD6C3] focus:border-[#1A1816] px-4 py-3 text-sm focus:outline-none cursor-pointer"
              >
                <option>Day Event Only (0 Rooms)</option>
                <option>5 – 10 Rooms</option>
                <option>10 – 15 Rooms</option>
                <option>Full Sanctuary Buy-Out (28 Units)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8C7A56] mb-1.5">
                Preferred Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#AD8B3A] pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-[#DFD6C3] focus:border-[#1A1816] pl-10 pr-4 py-3 text-sm focus:outline-none [color-scheme:light]"
                />
              </div>
            </div>

            {submittedNotice && (
              <div className="sm:col-span-2 bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs text-emerald-900 font-medium">
                Proposal summary formatted and opened in WhatsApp.
              </div>
            )}

            <div className="sm:col-span-2 pt-1">
              <button
                type="submit"
                className="w-full py-4 bg-[#12110F] hover:bg-[#AD8B3A] text-[#FAF8F5] hover:text-[#12110F] text-[11px] uppercase tracking-[0.22em] font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Send Group Inquiry On WhatsApp
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}