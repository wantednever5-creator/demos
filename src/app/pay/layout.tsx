// src/app/pay/layout.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tapecut Studios // Official UPI Payment",
  description:
    "Secure direct UPI settlement page for Tapecut Studios client invoices.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PayLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#050505] text-white antialiased">
      {children}
    </div>
  );
}