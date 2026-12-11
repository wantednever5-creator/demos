// src/components/invoice/InvoiceDeskClient.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileCheck2,
  FileText,
  Loader2,
  LogOut,
  Mail,
  MessageCircle,
  Phone,
  QrCode,
  Smartphone,
} from "lucide-react";
import {
  DocumentMode,
  SERVICE_TIERS,
  TAPECUT_UPI_ID,
  TapecutDocPayload,
  buildGmailComposeUrl,
  buildPayBridgeUrl,
  buildUpiLinks,
  buildWhatsAppDispatchUrl,
  downloadTapecutDocumentPdf,
  formatRupee,
  generateUpiQrDataUrl,
  isReceiptMode,
} from "@/lib/tapecutInvoicePdf";

const INVOICE_MODES: {
  id: DocumentMode;
  label: string;
  shortDesc: string;
  badge: string;
}[] = [
  {
    id: "advance_invoice",
    label: "50% Advance",
    shortDesc: "Upfront half + QR",
    badge: "50%",
  },
  {
    id: "final_invoice",
    label: "Final 50%",
    shortDesc: "Remaining half + QR",
    badge: "50%",
  },
  {
    id: "full_invoice",
    label: "100% Full Invoice",
    shortDesc: "Pay full at once + QR",
    badge: "100%",
  },
];

const RECEIPT_MODES: {
  id: DocumentMode;
  label: string;
  shortDesc: string;
  badge: string;
}[] = [
  {
    id: "advance_receipt",
    label: "50% Paid Receipt",
    shortDesc: "Confirm advance received",
    badge: "PAID",
  },
  {
    id: "full_receipt",
    label: "Paid in Full Receipt",
    shortDesc: "Final 100% settled",
    badge: "PAID",
  },
];

export default function InvoiceDeskClient() {
  const router = useRouter();
  const [mode, setMode] = useState<DocumentMode>("advance_invoice");
  const [channel, setChannel] = useState<"whatsapp" | "gmail">("whatsapp");
  const [clientName, setClientName] = useState("Ankit Sharma");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [totalAmountInput, setTotalAmountInput] = useState("15000");
  const [tierId, setTierId] = useState<string>("3");
  const [customService, setCustomService] = useState("");
  const [utrReference, setUtrReference] = useState("");

  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [downloading, setDownloading] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [locking, setLocking] = useState(false);

  const totalAmount = useMemo(() => {
    const cleaned = Number(totalAmountInput.replace(/[^0-9.]/g, ""));
    return Number.isFinite(cleaned) && cleaned > 0 ? cleaned : 0;
  }, [totalAmountInput]);

  const halfAmount = useMemo(
    () => Math.round((totalAmount / 2) * 100) / 100,
    [totalAmount]
  );
  const remainingHalf = useMemo(
    () => Math.round((totalAmount - halfAmount) * 100) / 100,
    [totalAmount, halfAmount]
  );

  const isFullAmountMode = mode === "full_invoice" || mode === "full_receipt";

  const selectedTier =
    SERVICE_TIERS.find((t) => t.id === tierId) || SERVICE_TIERS[2];

  const serviceLabel =
    tierId === "custom"
      ? customService.trim() || "Custom Digital Development"
      : selectedTier.label;

  const serviceSubtitle =
    tierId === "custom"
      ? "Custom scoped project deliverables • Tapecut Studios"
      : selectedTier.subtitle;

  const issueDate = useMemo(
    () =>
      new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    []
  );

  const invoiceNumber = useMemo(() => {
    const code = Math.round(totalAmount) || 0;
    const suffixMap: Record<DocumentMode, string> = {
      advance_invoice: "A",
      final_invoice: "F",
      full_invoice: "100",
      advance_receipt: "RA",
      full_receipt: "RF",
    };
    return `TS-2026-${String(code).slice(0, 4).padStart(3, "0")}-${suffixMap[mode]}`;
  }, [totalAmount, mode]);

  const payload: TapecutDocPayload = useMemo(
    () => ({
      mode,
      invoiceNumber,
      issueDate,
      clientName: clientName.trim() || "Valued Client",
      clientEmail: clientEmail.trim(),
      clientPhone: clientPhone.trim(),
      serviceLabel,
      serviceSubtitle,
      totalAmount,
      currentAmount: isFullAmountMode ? totalAmount : halfAmount,
      remainingAmount: isFullAmountMode ? 0 : remainingHalf,
      utrReference: utrReference.trim(),
    }),
    [
      mode,
      invoiceNumber,
      issueDate,
      clientName,
      clientEmail,
      clientPhone,
      serviceLabel,
      serviceSubtitle,
      totalAmount,
      isFullAmountMode,
      halfAmount,
      remainingHalf,
      utrReference,
    ]
  );

  const receipt = isReceiptMode(mode);

  const upiLinks = useMemo(
    () =>
      buildUpiLinks({
        amount: payload.currentAmount,
        invoiceNumber: payload.invoiceNumber,
        noteLabel:
          payload.mode === "final_invoice"
            ? "Final Balance"
            : payload.mode === "full_invoice"
            ? "Full Payment"
            : "50pct Advance",
      }),
    [payload.currentAmount, payload.invoiceNumber, payload.mode]
  );

  const payBridgeUrl = useMemo(() => buildPayBridgeUrl(payload), [payload]);
  const gmailUrl = useMemo(() => buildGmailComposeUrl(payload), [payload]);
  const whatsappUrl = useMemo(
    () => buildWhatsAppDispatchUrl(payload),
    [payload]
  );

  useEffect(() => {
    if (receipt || payload.currentAmount <= 0) {
      setQrDataUrl("");
      return;
    }
    let cancelled = false;
    generateUpiQrDataUrl(upiLinks.standard).then((url) => {
      if (!cancelled) setQrDataUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [receipt, upiLinks.standard, payload.currentAmount]);

  const handleLock = async () => {
    setLocking(true);
    try {
      await fetch("/api/invoice-auth", { method: "DELETE" });
    } finally {
      router.refresh();
    }
  };

  const handleDownloadPdf = async () => {
    if (totalAmount <= 0) return;
    setDownloading(true);
    try {
      await downloadTapecutDocumentPdf(payload);
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadAndDispatch = async () => {
    if (totalAmount <= 0) return;
    await handleDownloadPdf();
    const targetUrl = channel === "whatsapp" ? whatsappUrl : gmailUrl;
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(TAPECUT_UPI_ID);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#10b981] to-transparent" />

      <header className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between border-b border-[#1c1c1c]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#10b981] text-[#050505] font-bold text-sm flex items-center justify-center">
            TC
          </div>
          <div className="leading-tight">
            <div className="text-sm font-bold tracking-[0.14em] uppercase">
              Tapecut Studios
            </div>
            <div className="text-[11px] text-[#737373]">
              Internal Invoice & Receipt Generator
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden sm:inline-block px-2.5 py-1 rounded-md bg-[#10b981]/10 border border-[#10b981]/25 font-mono text-[11px] text-[#10b981]">
            {invoiceNumber}
          </span>
          <button
            type="button"
            disabled={locking}
            onClick={handleLock}
            className="px-3 py-1.5 rounded-lg bg-[#121212] hover:bg-[#1c1c1c] border border-[#262626] text-xs font-semibold text-[#a3a3a3] hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            {locking ? "Locking..." : "Lock"}
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Form */}
          <section className="lg:col-span-7 rounded-2xl bg-[#0c0c0c] border border-[#222222] p-6 space-y-6">
            {/* 1. Document Type: Invoices vs Receipts */}
            <div className="space-y-3">
              <label className="block text-[11px] font-mono uppercase tracking-widest text-[#888888]">
                1. Request Payment (Invoices)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {INVOICE_MODES.map((opt) => {
                  const active = mode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setMode(opt.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? "bg-[#10b981]/12 border-[#10b981] text-white"
                          : "bg-[#050505] border-[#222222] text-[#a3a3a3] hover:border-[#383838]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-bold">{opt.label}</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#1f1f1f] text-[#a3a3a3] font-mono text-[9px] font-bold">
                          {opt.badge}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#737373] mt-1">
                        {opt.shortDesc}
                      </div>
                    </button>
                  );
                })}
              </div>

              <label className="block text-[11px] font-mono uppercase tracking-widest text-[#888888] pt-1">
                Payment Confirmed (Paid Receipts)
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {RECEIPT_MODES.map((opt) => {
                  const active = mode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setMode(opt.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? "bg-[#10b981]/12 border-[#10b981] text-white"
                          : "bg-[#050505] border-[#222222] text-[#a3a3a3] hover:border-[#383838]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold">{opt.label}</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#10b981] text-[#050505] font-mono text-[9px] font-bold">
                          {opt.badge}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#737373] mt-1">
                        {opt.shortDesc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Client & Fee */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-[#888888] mb-1.5">
                  Client Name *
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Ankit Sharma"
                  className="w-full bg-[#050505] border border-[#262626] focus:border-[#10b981] rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-[#888888] mb-1.5">
                  Total Project Fee (₹) *
                </label>
                <input
                  type="number"
                  min={1}
                  value={totalAmountInput}
                  onChange={(e) => setTotalAmountInput(e.target.value)}
                  placeholder="15000"
                  className="w-full bg-[#050505] border border-[#262626] focus:border-[#10b981] rounded-xl px-3.5 py-3 text-sm font-mono font-bold text-white focus:outline-none"
                />
              </div>
            </div>

            {/* 3. Service Scope */}
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-[#888888] mb-1.5">
                  Service Provided
                </label>
                <select
                  value={tierId}
                  onChange={(e) => setTierId(e.target.value)}
                  className="w-full bg-[#050505] border border-[#262626] focus:border-[#10b981] rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none cursor-pointer"
                >
                  {SERVICE_TIERS.map((t) => (
                    <option key={t.id} value={t.id}>
                      Tier {t.id}: {t.label}
                    </option>
                  ))}
                  <option value="custom">Custom Service Title...</option>
                </select>
              </div>

              {tierId === "custom" && (
                <input
                  type="text"
                  value={customService}
                  onChange={(e) => setCustomService(e.target.value)}
                  placeholder="Enter custom service name"
                  className="w-full bg-[#050505] border border-[#262626] focus:border-[#10b981] rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none"
                />
              )}
            </div>

            {/* 4. Delivery Channel Switcher + Contact Inputs */}
            <div className="space-y-4 pt-2 border-t border-[#1e1e1e]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <label className="text-[11px] font-mono uppercase tracking-widest text-[#888888]">
                  2. Send Via
                </label>
                <div className="inline-flex p-1 rounded-xl bg-[#050505] border border-[#222222]">
                  <button
                    type="button"
                    onClick={() => setChannel("whatsapp")}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      channel === "whatsapp"
                        ? "bg-[#10b981] text-[#050505]"
                        : "text-[#888888] hover:text-white"
                    }`}
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={() => setChannel("gmail")}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      channel === "gmail"
                        ? "bg-[#10b981] text-[#050505]"
                        : "text-[#888888] hover:text-white"
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Gmail
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-widest text-[#888888] mb-1.5">
                    WhatsApp Number{" "}
                    <span className="normal-case text-[#5c5c5c]">
                      (10 digits or +code)
                    </span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#666666] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className={`w-full bg-[#050505] border rounded-xl pl-10 pr-3.5 py-3 text-sm font-mono text-white placeholder:text-[#525252] focus:outline-none ${
                        channel === "whatsapp"
                          ? "border-[#10b981]/60 focus:border-[#10b981]"
                          : "border-[#262626] focus:border-[#10b981]"
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-widest text-[#888888] mb-1.5">
                    Client Email{" "}
                    <span className="normal-case text-[#5c5c5c]">
                      (Optional)
                    </span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#666666] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="Leave blank to enter in Gmail"
                      className={`w-full bg-[#050505] border rounded-xl pl-10 pr-3.5 py-3 text-sm text-white placeholder:text-[#525252] focus:outline-none ${
                        channel === "gmail"
                          ? "border-[#10b981]/60 focus:border-[#10b981]"
                          : "border-[#262626] focus:border-[#10b981]"
                      }`}
                    />
                  </div>
                </div>
              </div>

              {receipt && (
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-widest text-[#10b981] mb-1.5">
                    UTR / Payment Ref{" "}
                    <span className="normal-case text-[#5c5c5c]">
                      (Optional)
                    </span>
                  </label>
                  <input
                    type="text"
                    value={utrReference}
                    onChange={(e) => setUtrReference(e.target.value)}
                    placeholder="e.g. 634512894012"
                    className="w-full bg-[#050505] border border-[#262626] focus:border-[#10b981] rounded-xl px-3.5 py-3 text-sm font-mono text-white placeholder:text-[#525252] focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="pt-2 space-y-3 border-t border-[#1e1e1e]">
              <button
                type="button"
                disabled={downloading || totalAmount <= 0}
                onClick={handleDownloadAndDispatch}
                className="w-full py-4 rounded-xl bg-[#10b981] hover:bg-[#0ea472] disabled:opacity-50 text-[#050505] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-[0_0_28px_rgba(16,185,129,0.22)]"
              >
                {downloading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating PDF...
                  </>
                ) : channel === "whatsapp" ? (
                  <>
                    <MessageCircle className="w-4 h-4" />
                    Download {receipt ? "Paid Receipt" : "Invoice"} PDF &
                    Open WhatsApp
                    <ExternalLink className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4" />
                    Download {receipt ? "Paid Receipt" : "Invoice"} PDF &
                    Open Gmail
                    <ExternalLink className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  disabled={downloading || totalAmount <= 0}
                  onClick={handleDownloadPdf}
                  className="py-3 px-3 rounded-xl bg-[#141414] hover:bg-[#1c1c1c] border border-[#2a2a2a] text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5 text-[#10b981]" />
                  PDF Only
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-3 rounded-xl bg-[#141414] hover:bg-[#1c1c1c] border border-[#2a2a2a] text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#10b981]" />
                  WhatsApp Only
                </a>

                <a
                  href={gmailUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-3 rounded-xl bg-[#141414] hover:bg-[#1c1c1c] border border-[#2a2a2a] text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#10b981]" />
                  Gmail Only
                </a>
              </div>

              <p className="text-[11px] text-[#737373] text-center">
                {channel === "whatsapp"
                  ? "WhatsApp opens directly to the client's chat with the message & payment link ready — just attach the downloaded PDF."
                  : "Gmail opens with Subject & full message ready — just verify the client's email and attach the downloaded PDF."}
              </p>
            </div>
          </section>

          {/* Right Live Preview */}
          <aside className="lg:col-span-5 rounded-2xl bg-[#0c0c0c] border border-[#222222] overflow-hidden">
            <div className="px-5 py-3.5 bg-[#111111] border-b border-[#222222] flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#10b981]">
                {receipt ? (
                  <>
                    <FileCheck2 className="w-3.5 h-3.5" /> Paid Receipt Preview
                  </>
                ) : (
                  <>
                    <FileText className="w-3.5 h-3.5" /> Invoice Preview
                  </>
                )}
              </span>
              <span className="font-mono text-[11px] text-[#888888]">
                {invoiceNumber}
              </span>
            </div>

            <div className="p-5 space-y-5">
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-xs text-[#888888]">
                  <span>Client</span>
                  <span className="font-semibold text-white">
                    {payload.clientName}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[#888888]">
                  <span>Total Project Fee</span>
                  <span className="font-mono text-white">
                    {formatRupee(totalAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[#888888]">
                  <span>
                    {isFullAmountMode
                      ? "Remaining Balance"
                      : "Other 50% Milestone"}
                  </span>
                  <span className="font-mono text-[#a3a3a3]">
                    {formatRupee(payload.remainingAmount)}
                  </span>
                </div>

                <div className="mt-2 rounded-xl bg-[#050505] border border-[#222222] border-l-4 border-l-[#10b981] p-4 flex items-center justify-between">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#10b981] font-bold">
                      {mode === "advance_invoice"
                        ? "50% Advance Due"
                        : mode === "final_invoice"
                        ? "Final 50% Due"
                        : mode === "full_invoice"
                        ? "100% Full Due"
                        : mode === "advance_receipt"
                        ? "50% Advance Paid"
                        : "Paid In Full"}
                    </div>
                    <div className="text-[11px] text-[#737373] mt-0.5">
                      {issueDate}
                    </div>
                  </div>
                  <div className="font-mono text-2xl font-bold text-white">
                    {formatRupee(payload.currentAmount)}
                  </div>
                </div>
              </div>

              {receipt ? (
                <div className="rounded-xl bg-[#10b981]/10 border border-[#10b981]/30 p-5 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-[#10b981] mx-auto" />
                  <div className="text-sm font-bold text-white">
                    {mode === "full_receipt"
                      ? "PAID IN FULL — ₹0 REMAINING"
                      : `ADVANCE PAID — ${formatRupee(
                          payload.remainingAmount
                        )} REMAINING`}
                  </div>
                  <p className="text-xs text-[#a7f3d0]">
                    PDF prints with an official emerald PAID stamp and clean
                    Tapecut Studios branding.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl bg-[#050505] border border-[#222222] p-5 flex flex-col items-center text-center space-y-3.5">
                  <div className="p-2.5 rounded-xl bg-white">
                    {qrDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={qrDataUrl}
                        alt="UPI Payment QR"
                        className="w-40 h-40 block"
                      />
                    ) : (
                      <div className="w-40 h-40 flex items-center justify-center text-neutral-400">
                        <QrCode className="w-10 h-10" />
                      </div>
                    )}
                  </div>

                  <div className="w-full flex items-center justify-between gap-2 bg-[#0f0f0f] border border-[#262626] rounded-lg px-3 py-2 text-xs">
                    <span className="font-mono text-[#a3a3a3] truncate">
                      Internal UPI: {TAPECUT_UPI_ID}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="text-[11px] font-semibold text-[#10b981] inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      {copiedUpi ? (
                        <>
                          <Check className="w-3 h-3" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" /> Copy
                        </>
                      )}
                    </button>
                  </div>

                  <a
                    href={payBridgeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 rounded-lg bg-[#141414] hover:bg-[#1d1d1d] border border-[#2a2a2a] text-xs font-semibold text-[#10b981] inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    Preview Client Payment Page (/pay)
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}