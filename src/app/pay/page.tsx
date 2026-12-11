// src/app/pay/page.tsx
"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  QrCode,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import {
  TAPECUT_EMAIL,
  TAPECUT_UPI_ID,
  buildUpiLinks,
  formatRupee,
  generateUpiQrDataUrl,
} from "@/lib/tapecutInvoicePdf";

function PayBridgeContent() {
  const searchParams = useSearchParams();
  const rawAmt = Number((searchParams.get("a") || "0").replace(/[^0-9.]/g, ""));
  const amount = Number.isFinite(rawAmt) && rawAmt > 0 ? rawAmt : 0;
  const invoiceNumber = searchParams.get("i") || "TS-2026";
  const clientName = searchParams.get("c") || "Valued Client";
  const phase = searchParams.get("p") === "final" ? "final" : "advance";

  const [isAndroid, setIsAndroid] = useState(false);
  const [qrUrl, setQrUrl] = useState("");
  const [copiedField, setCopiedField] = useState<"upi" | "amt" | null>(null);

  useEffect(() => {
    setIsAndroid(/android/i.test(navigator.userAgent));
  }, []);

  const links = useMemo(
    () =>
      buildUpiLinks({
        amount,
        invoiceNumber,
        noteLabel: phase === "final" ? "Final Balance" : "50pct Advance",
      }),
    [amount, invoiceNumber, phase]
  );

  // Fallback link without locked amount (in case a bank/app blocks P2P pre-filled amounts)
  const openAmountLinks = useMemo(
    () =>
      buildUpiLinks({
        amount,
        invoiceNumber,
        noteLabel: phase === "final" ? "Final Balance" : "50pct Advance",
        includeAmount: false,
      }),
    [amount, invoiceNumber, phase]
  );

  useEffect(() => {
    let cancelled = false;
    generateUpiQrDataUrl(links.standard).then((url) => {
      if (!cancelled) setQrUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [links.standard]);

  const copyText = async (val: string, field: "upi" | "amt") => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-[#0c0c0c] border border-[#222222] overflow-hidden shadow-2xl">
        <div className="h-[3px] w-full bg-[#10b981]" />

        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#1d1d1d]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#10b981] text-[#050505] font-bold text-xs flex items-center justify-center">
                TC
              </div>
              <div className="leading-tight">
                <div className="text-xs font-bold tracking-[0.14em] uppercase">
                  Tapecut Studios
                </div>
                <div className="text-[11px] text-[#737373]">
                  Official UPI Payment
                </div>
              </div>
            </div>
            <span className="font-mono text-[11px] font-semibold text-[#10b981] bg-[#10b981]/10 border border-[#10b981]/25 px-2.5 py-1 rounded-md">
              {invoiceNumber}
            </span>
          </div>

          {/* Amount Block */}
          <div className="rounded-xl bg-[#050505] border border-[#1f1f1f] p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#10b981] font-semibold">
                {phase === "final"
                  ? "Final 50% Balance"
                  : "50% Advance Milestone"}
              </div>
              <div className="text-xs text-[#888888] mt-0.5">{clientName}</div>
            </div>
            <div className="text-right">
              <div className="font-mono text-2xl font-bold text-white">
                {amount > 0 ? formatRupee(amount) : "Enter Amount"}
              </div>
              {amount > 0 && (
                <button
                  type="button"
                  onClick={() => copyText(String(amount), "amt")}
                  className="text-[10px] text-[#10b981] hover:underline cursor-pointer"
                >
                  {copiedField === "amt" ? "Amount Copied" : "Copy Amount"}
                </button>
              )}
            </div>
          </div>

          {/* Scannable QR + Save to Gallery (100% Reliable on Every Phone) */}
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="p-3 rounded-xl bg-white shadow-lg">
              {qrUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrUrl}
                  alt="Tapecut Studios UPI QR Code"
                  className="w-48 h-48 block"
                />
              ) : (
                <div className="w-48 h-48 flex items-center justify-center text-neutral-400">
                  <QrCode className="w-10 h-10" />
                </div>
              )}
            </div>

            {qrUrl && (
              <a
                href={qrUrl}
                download={`Tapecut_UPI_${invoiceNumber}.png`}
                className="text-xs font-semibold text-[#10b981] hover:underline inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Save QR to Gallery (Scan inside GPay / PhonePe)
              </a>
            )}
          </div>

          {/* Direct Mobile App Launch Buttons */}
          <div className="space-y-2.5">
            <a
              href={isAndroid ? links.androidIntent : links.standard}
              className="w-full py-3.5 rounded-xl bg-[#10b981] hover:bg-[#0ea472] text-[#050505] text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Smartphone className="w-4 h-4" />
              Open UPI App on Mobile
              <ExternalLink className="w-4 h-4" />
            </a>

            <div className="grid grid-cols-3 gap-2">
              <a
                href={links.gpay}
                className="py-2.5 rounded-lg bg-[#141414] hover:bg-[#1d1d1d] border border-[#262626] text-xs font-semibold text-white text-center transition-colors"
              >
                Google Pay
              </a>
              <a
                href={links.phonepe}
                className="py-2.5 rounded-lg bg-[#141414] hover:bg-[#1d1d1d] border border-[#262626] text-xs font-semibold text-white text-center transition-colors"
              >
                PhonePe
              </a>
              <a
                href={links.paytm}
                className="py-2.5 rounded-lg bg-[#141414] hover:bg-[#1d1d1d] border border-[#262626] text-xs font-semibold text-white text-center transition-colors"
              >
                Paytm
              </a>
            </div>
          </div>

          {/* 1-Tap Copy UPI ID + P2P Fallback */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between gap-2 bg-[#050505] border border-[#222222] rounded-xl px-3.5 py-2.5 text-xs">
              <span className="font-mono font-semibold text-white truncate">
                {TAPECUT_UPI_ID}
              </span>
              <button
                type="button"
                onClick={() => copyText(TAPECUT_UPI_ID, "upi")}
                className="px-2.5 py-1 rounded-md bg-[#161616] text-[#10b981] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                {copiedField === "upi" ? (
                  <>
                    <Check className="w-3 h-3" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" /> Copy UPI ID
                  </>
                )}
              </button>
            </div>

            <div className="text-[11px] text-[#737373] text-center leading-relaxed">
              If your UPI app declines the pre-filled link,{" "}
              <a
                href={
                  isAndroid
                    ? openAmountLinks.androidIntent
                    : openAmountLinks.standard
                }
                className="text-[#a3a3a3] underline"
              >
                open without pre-filled amount
              </a>{" "}
              or save the QR above and scan from your gallery.
            </div>
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-[#1c1c1c] flex items-center justify-between text-[11px] text-[#666666]">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10b981]" />
              Tapecut Studios
            </span>
            <span>{TAPECUT_EMAIL}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TapecutPayPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#050505] flex items-center justify-center text-xs font-mono text-[#10b981]">
          LOADING PAYMENT DETAILS...
        </div>
      }
    >
      <PayBridgeContent />
    </Suspense>
  );
}