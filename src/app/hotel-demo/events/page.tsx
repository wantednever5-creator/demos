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
      `Please share space availability and custom catering options.`,
    ].join("\n");

    window.open(buildHotelWhatsAppUrl(msg), "_blank", "noopener,noreferrer");
  };

  return (
    <div className="bg-[#F7F4EE] text-[#1B241E] pb-24">
      {/* Header */}
      <section className="bg-white border-b border-[#EAE3D7] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="text-xs uppercase tracking-[0.22em] font-semibold text-[#9E7B4F] inline-flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5" />
            Meetings, Retreats & Intimate Celebrations
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl font-medium text-[#1B241E] leading-[1.06] max-w-3xl">
            Thoughtful Spaces for{" "}
            <span className="italic text-[#9E7B4F]">Meaningful</span>{" "}
            Gatherings.
          </h1>
          <p className="text-sm sm:text-base text-[#5C645E] max-w-2xl leading-relaxed">
            Host executive leadership offsites, product launches, or intimate
            destination celebrations with seamless room-block packages and
            custom chef menus.
          </p>
        </div>
      </section>

      {/* Event Venues Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {EVENT_SPACES.map((space, idx) => (
            <motion.div
              key={space.name}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.08 }}
              className="rounded-3xl bg-white border border-[#E8E2D6] overflow-hidden shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/10] bg-[#ECE6DB] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={space.image}
                    alt={space.name}
                    onError={(e) =>
                      applyHotelFallback(e, HOTEL_MEDIA.heroFallback)
                    }
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
                    <span className="px-3.5 py-1.5 rounded-full bg-white/94 backdrop-blur-sm text-xs font-semibold text-[#1B241E] inline-flex items-center gap-1.5 shadow-xs">
                      <Users className="w-3.5 h-3.5 text-[#9E7B4F]" />
                      {space.capacity}
                    </span>
                    <span className="px-3.5 py-1.5 rounded-full bg-black/55 backdrop-blur-sm text-xs font-medium text-white">
                      {space.area}
                    </span>
                  </div>
                </div>

                <div className="p-7 space-y-4">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#9E7B4F]">
                      {space.idealFor}
                    </div>
                    <h2 className="font-serif text-3xl font-medium text-[#1B241E] mt-1">
                      {space.name}
                    </h2>
                  </div>

                  <ul className="space-y-2.5 pt-1">
                    {space.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-sm text-[#3E4741]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#9E7B4F] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Group & Room-Block Proposal Form */}
        <div className="rounded-3xl bg-white border border-[#E8E2D6] p-7 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4EFE6] text-[#9E7B4F] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Dedicated Events Desk
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1B241E]">
              Request a Custom Event & Room-Block Proposal
            </h2>
            <p className="text-sm text-[#5C645E] leading-relaxed">
              Corporate retreats and group buy-outs are a major off-season
              revenue engine for boutique hotels. Guests share headcount and
              room requirements in 20 seconds straight to your sales team.
            </p>
          </div>

          <form
            onSubmit={handleInquiry}
            className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-xs font-semibold text-[#5C645E] mb-1.5">
                Your Name / Company
              </label>
              <input
                type="text"
                required
                value={organizerName}
                onChange={(e) => setOrganizerName(e.target.value)}
                placeholder="e.g. Aarav / Horizon Tech"
                className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] focus:bg-white rounded-xl px-4 py-3 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5C645E] mb-1.5">
                Occasion Type
              </label>
              <select
                value={eventKind}
                onChange={(e) => setEventKind(e.target.value)}
                className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] rounded-xl px-4 py-3 text-sm focus:outline-none cursor-pointer"
              >
                <option>Corporate Offsite & Boardroom</option>
                <option>Intimate Destination Wedding</option>
                <option>Anniversary / Family Buy-Out</option>
                <option>Wellness / Creative Retreat</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5C645E] mb-1.5">
                Estimated Guests
              </label>
              <select
                value={guestCount}
                onChange={(e) => setGuestCount(e.target.value)}
                className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] rounded-xl px-4 py-3 text-sm focus:outline-none cursor-pointer"
              >
                <option>15 – 30 Guests</option>
                <option>30 – 60 Guests</option>
                <option>60 – 150 Guests</option>
                <option>150 – 250 Guests</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5C645E] mb-1.5">
                Room Block Needed
              </label>
              <select
                value={roomsNeeded}
                onChange={(e) => setRoomsNeeded(e.target.value)}
                className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] rounded-xl px-4 py-3 text-sm focus:outline-none cursor-pointer"
              >
                <option>Day Event Only (0 Rooms)</option>
                <option>5 – 10 Rooms</option>
                <option>10 – 15 Rooms</option>
                <option>Full Hotel Buy-Out (28 Units)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#5C645E] mb-1.5">
                Preferred Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#9E7B4F] pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full bg-[#F7F4EE] border border-[#E2DACE] focus:border-[#1B241E] rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none [color-scheme:light]"
                />
              </div>
            </div>

            {submittedNotice && (
              <div className="sm:col-span-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs text-emerald-800 font-medium">
                Proposal summary formatted and opened in WhatsApp!
              </div>
            )}

            <div className="sm:col-span-2 pt-1">
              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-[#1B241E] hover:bg-[#111813] text-[#F7F4EE] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm"
              >
                <MessageCircle className="w-4 h-4 text-[#DFC092]" />
                Send Group Inquiry on WhatsApp
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}