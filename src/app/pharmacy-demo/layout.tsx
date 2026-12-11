// src/app/pharmacy-demo/layout.tsx
import type { Metadata } from "next";
import PharmacyShell from "@/components/pharmacy/PharmacyShell";

export const metadata: Metadata = {
  title: "Your Pharmacy Name | Licensed Retail & Hospital Pharmacy Portal",
  description:
    "Mobile-friendly public pharmacy website featuring Drug Licence details, Registered Pharmacist photo & registration number, Weekly Stock, Generic/PTR/PTC rates, and Staff Information Management.",
};

export default function PharmacyDemoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PharmacyShell>{children}</PharmacyShell>;
}