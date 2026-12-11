// src/app/invoice/layout.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tapecut Studios // Client Invoice & UPI Settlement",
  description:
    "Official Tapecut Studios client billing portal with 50% advance UPI payment, instant PDF invoice download, and automated receipt confirmation.",
};

export default function InvoiceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#050505] text-white antialiased selection:bg-[#10b981] selection:text-[#050505]">
      {children}
    </div>
  );
}