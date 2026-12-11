// src/app/invoice/layout.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Restricted Workspace",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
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