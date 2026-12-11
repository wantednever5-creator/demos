// src/app/hotel-demo/layout.tsx
import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import Link from "next/link";
import { Calendar, Phone } from "lucide-react";
import Navbar from "@/components/hotel-demo/Navbar";
import Footer from "@/components/hotel-demo/Footer";
import { HOTEL_BRAND } from "@/lib/hotelDemoData";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-hd-serif",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hd-sans",
});

export const metadata: Metadata = {
  title: "Your Hotel Name | Luxury Boutique Hotel & Direct Booking Demo",
  description:
    "Multi-page boutique hotel website prototype featuring direct zero-commission reservations, suites showcase, dining & spa, events, guest concierge portal, and private owner PMS.",
};

export default function HotelDemoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${cormorant.variable} ${dmSans.variable} [--font-serif:var(--font-hd-serif)] [--font-sans:var(--font-hd-sans)] min-h-screen flex flex-col bg-[#F7F4EE] text-[#1B241E] font-sans antialiased selection:bg-[#1B241E] selection:text-[#F7F4EE]`}
    >
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />

      {/* Mobile Sticky Conversion Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E6DFD3] px-4 py-3 grid grid-cols-2 gap-3 shadow-[0_-10px_30px_rgba(27,36,30,0.08)]">
        <a
          href={HOTEL_BRAND.telHref}
          className="py-2.5 rounded-full border border-[#D8CFC0] text-[#1B241E] text-xs font-semibold flex items-center justify-center gap-1.5"
        >
          <Phone className="w-3.5 h-3.5 text-[#9E7B4F]" />
          Call Desk
        </a>
        <Link
          href="/hotel-demo/book"
          className="py-2.5 rounded-full bg-[#1B241E] text-[#F7F4EE] text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs"
        >
          <Calendar className="w-3.5 h-3.5 text-[#DFC092]" />
          Reserve Direct
        </Link>
      </div>
    </div>
  );
}