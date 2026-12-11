// src/app/hotel-demo/layout.tsx
import type { Metadata } from "next";
import {
  Cinzel,
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
} from "next/font/google";
import Link from "next/link";
import { BedDouble, Calendar, Sparkles } from "lucide-react";
import Navbar from "@/components/hotel-demo/Navbar";
import Footer from "@/components/hotel-demo/Footer";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hd-display",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-hd-serif",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hd-sans",
});

export const metadata: Metadata = {
  title: "Your Hotel Name | Luxury Boutique Hotel & Direct Reservations",
  description:
    "Architectural luxury hospitality website featuring ambient motion hero, suites & villas, fine dining, wellness sanctuary, direct zero-commission booking, guest concierge, and owner PMS.",
};

export default function HotelDemoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${cinzel.variable} ${cormorant.variable} ${jakarta.variable} [--font-serif:var(--font-hd-serif)] [--font-sans:var(--font-hd-sans)] min-h-screen flex flex-col bg-white text-[#1A1816] font-sans antialiased selection:bg-[#AD8B3A] selection:text-white`}
    >
      <style>{`
        .hd-no-scrollbar::-webkit-scrollbar { display: none; }
        .hd-no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />

      {/* Minimal Architectural Mobile Bottom Bar */}
      <nav
        aria-label="Mobile quick actions"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0E0D0B]/95 backdrop-blur-md border-t border-white/15 grid grid-cols-3"
      >
        <Link
          href="/hotel-demo/rooms"
          className="py-3 flex flex-col items-center justify-center gap-1 text-[9px] tracking-[0.22em] uppercase text-white/80 hover:text-[#E5C987] border-r border-white/10 transition-colors"
        >
          <BedDouble className="w-3.5 h-3.5 text-[#D4AF63] stroke-[1.5]" />
          Suites
        </Link>
        <Link
          href="/hotel-demo/dining"
          className="py-3 flex flex-col items-center justify-center gap-1 text-[9px] tracking-[0.22em] uppercase text-white/80 hover:text-[#E5C987] border-r border-white/10 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#D4AF63] stroke-[1.5]" />
          Dining
        </Link>
        <Link
          href="/hotel-demo/book"
          className="py-3 bg-[#AD8B3A] active:bg-[#96762C] flex flex-col items-center justify-center gap-1 text-[9px] font-semibold tracking-[0.22em] uppercase text-white transition-colors"
        >
          <Calendar className="w-3.5 h-3.5 stroke-[1.75]" />
          Book A Stay
        </Link>
      </nav>
    </div>
  );
}