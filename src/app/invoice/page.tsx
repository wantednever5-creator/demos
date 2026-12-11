// src/app/invoice/page.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck2,
  FileText,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  QrCode,
  Smartphone,
} from "lucide-react";
import {
  DocumentMode,
  SERVICE_TIERS,
  TAPECUT_UPI_ID,
  TapecutDocPayload,
  buildGmailComposeUrl,
  buildUpiDeepLink,
  downloadTapecutDocumentPdf,
  formatRupee,
  generateUpiQrDataUrl,
  isReceiptMode,
} from "@/lib/tapecutInvoicePdf";

const ACCESS_PASSWORD = "Onegame@1503S";
const SESSION_KEY = "tapecut_internal_invoice_unlocked_v2";

const MODE_OPTIONS: {
  id: DocumentMode;
  label: string;
  shortDesc: string;
  badge: string;
}[] = [
  {
    id: "advance_invoice",
    label: "50% Advance Invoice",
    shortDesc: "Send upfront with UPI QR",
    badge: "DUE",
  },
  {
    id: "final_invoice",
    label: "Final 50% Invoice",
    shortDesc: "Collect remaining half",
    badge: "DUE",
  },
  {
    id: "advance_receipt",
    label: "50% Paid Receipt",
    shortDesc: "Confirm advance received",
    badge: "PAID",
  },
  {
    id: "full_receipt",
    label: "Paid in Full Receipt",
    shortDesc: "Final settled invoice",
    badge: "PAID",
  },
];

export default function TapecutInternalInvoiceDesk() {
  // Password Gate State
  const [unlocked, setUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");

  // Billing Form State
  const [mode, setMode] = useState<DocumentMode>("advance_invoice");
  const [clientName, setClientName] = useState("Ankit Sharma");
  const [clientEmail, setClientEmail] = useState("");
  const [totalAmountInput, setTotalAmountInput] = useState("15000");
  const [tierId, setTierId] = useState<string>("3");
  const [customService, setCustomService] = useState("");
  const [utrReference, setUtrReference] = useState("");

  // Live Preview & Export State
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [downloading, setDownloading] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "1") {
        setUnlocked(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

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
      serviceLabel,
      serviceSubtitle,
      totalAmount,
      currentAmount: mode === "full_receipt" ? totalAmount : halfAmount,
      remainingAmount: mode === "full_receipt" ? 0 : remainingHalf,
      utrReference: utrReference.trim(),
    }),
    [
      mode,
      invoiceNumber,
      issueDate,
      clientName,
      clientEmail,
      serviceLabel,
      serviceSubtitle,
      totalAmount,
      halfAmount,
      remainingHalf,
      utrReference,
    ]
  );

  const receipt = isReceiptMode(mode);

  const upiLink = useMemo(
    () =>
      buildUpiDeepLink({
        amount: payload.currentAmount,
        invoiceNumber: payload.invoiceNumber,
        mode: payload.mode,
      }),
    [payload.currentAmount, payload.invoiceNumber, payload.mode]
  );

  const gmailUrl = useMemo(() => buildGmailComposeUrl(payload), [payload]);

  // Regenerate live QR whenever amount/mode changes
  useEffect(() => {
    if (!unlocked || receipt || payload.currentAmount <= 0) {
      setQrDataUrl("");
      return;
    }
    let cancelled = false;
    generateUpiQrDataUrl(upiLink).then((url) => {
      if (!cancelled) setQrDataUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [unlocked, receipt, upiLink, payload.currentAmount]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === ACCESS_PASSWORD) {
      setUnlocked(true);
      setAuthError("");
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // ignore
      }
      return;
    }
    setAuthError("Incorrect password. Access restricted to Tapecut Studios.");
  };

  const handleLock = () => {
    setUnlocked(false);
    setPasswordInput("");
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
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

  const handleDownloadAndOpenGmail = async () => {
    if (totalAmount <= 0) return;
    await handleDownloadPdf();
    window.open(gmailUrl, "_blank", "noopener,noreferrer");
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

  /* ====================================================================== */
  /* PASSWORD LOCK SCREEN                                                   */
  /* ====================================================================== */
  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center px-4">
        <div className="w-full max-w-sm rounded-2xl bg-[#0c0c0c] border border-[#222222] p-7 space-y-6 shadow-2xl">
          <div className="text-center space-y-2.5">
            <div className="w-12 h-12 rounded-xl bg-[#10b981]/15 border border-[#10b981]/30 text-[#10b981] flex items-center justify-center mx-auto">
              <KeyRound className="w-5 h-5" />
            </div>
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#10b981] font-semibold">
              Tapecut Studios • Internal Only
            </div>
            <h1 className="text-xl font-bold text-white">
              Invoice & Receipt Desk
            </h1>
            <p className="text-xs text-[#808080]">
              Enter agency password to generate PDF invoices, paid receipts, and
              Gmail dispatches.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div className="relative">
              <Lock className="w-4 h-4 text-[#666666] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                autoFocus
                required
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  if (authError) setAuthError("");
                }}
                placeholder="Enter agency password"
                className="w-full bg-[#050505] border border-[#262626] focus:border-[#10b981] rounded-xl pl-10 pr-10 py-3 text-sm text-white placeholder:text-[#525252] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] hover:text-white cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            {authError && (
              <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-xs text-rose-400 text-center">
                {authError}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#10b981] hover:bg-[#0ea472] text-[#050505] text-sm font-bold cursor-pointer transition-colors"
            >
              Unlock Desk
            </button>
          </form>
        </div>
      </div>
    );
  }

  /* ====================================================================== */
  /* SIMPLE INTERNAL BILLING & RECEIPT CONSOLE                              */
  /* ====================================================================== */
  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#10b981] to-transparent" />

      {/* Top Bar */}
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
            {TAPECUT_UPI_ID}
          </span>
          <button
            type="button"
            onClick={handleLock}
            className="px-3 py-1.5 rounded-lg bg-[#121212] hover:bg-[#1c1c1c] border border-[#262626] text-xs font-semibold text-[#a3a3a3] hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Lock
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ============================================================== */}
          {/* LEFT 7 COLS: SIMPLE FORM CONTROLS                              */}
          {/* ============================================================== */}
          <section className="lg:col-span-7 rounded-2xl bg-[#0c0c0c] border border-[#222222] p-6 space-y-6">
            {/* 1. Document Mode Picker */}
            <div className="space-y-2.5">
              <label className="block text-[11px] font-mono uppercase tracking-widest text-[#888888]">
                1. Document Type
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {MODE_OPTIONS.map((opt) => {
                  const active = mode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setMode(opt.id)}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? "bg-[#10b981]/12 border-[#10b981] text-white"
                          : "bg-[#050505] border-[#222222] text-[#a3a3a3] hover:border-[#383838]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-bold">
                          {opt.label}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded font-mono text-[9px] font-bold ${
                            opt.badge === "PAID"
                              ? "bg-[#10b981] text-[#050505]"
                              : "bg-[#1f1f1f] text-[#a3a3a3]"
                          }`}
                        >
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

            {/* 2. Client & Amount */}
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

            {/* 3. Service Tier */}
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
                  placeholder="Enter custom service name (e.g. Pharmacy Portal + Admin Panel)"
                  className="w-full bg-[#050505] border border-[#262626] focus:border-[#10b981] rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none"
                />
              )}
            </div>

            {/* 4. Optional Email & UTR (for Receipts) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-[#888888] mb-1.5">
                  Client Email{" "}
                  <span className="normal-case text-[#5c5c5c]">(Optional)</span>
                </label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="Leave blank to enter in Gmail"
                  className="w-full bg-[#050505] border border-[#262626] focus:border-[#10b981] rounded-xl px-3.5 py-3 text-sm text-white placeholder:text-[#525252] focus:outline-none"
                />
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

            {/* Primary Action Buttons */}
            <div className="pt-2 space-y-3 border-t border-[#1e1e1e]">
              <button
                type="button"
                disabled={downloading || totalAmount <= 0}
                onClick={handleDownloadAndOpenGmail}
                className="w-full py-4 rounded-xl bg-[#10b981] hover:bg-[#0ea472] disabled:opacity-50 text-[#050505] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-[0_0_28px_rgba(16,185,129,0.22)]"
              >
                {downloading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating PDF...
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={downloading || totalAmount <= 0}
                  onClick={handleDownloadPdf}
                  className="py-3 px-4 rounded-xl bg-[#141414] hover:bg-[#1c1c1c] border border-[#2a2a2a] text-xs font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-50"
                >
                  <Download className="w-4 h-4 text-[#10b981]" />
                  Download PDF Only
                </button>

                <a
                  href={gmailUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-4 rounded-xl bg-[#141414] hover:bg-[#1c1c1c] border border-[#2a2a2a] text-xs font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#10b981]" />
                  Open Gmail Only
                </a>
              </div>

              <p className="text-[11px] text-[#737373] text-center">
                Gmail opens with Subject & full message ready — just enter
                the client's email and attach the downloaded PDF.
              </p>
            </div>
          </section>

          {/* ============================================================== */}
          {/* RIGHT 5 COLS: LIVE DOCUMENT & QR PREVIEW                       */}
          {/* ============================================================== */}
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
              {/* Summary Numbers */}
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
                    {mode === "full_receipt"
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

              {/* Either Paid Confirmation Box OR Live Scannable QR Box */}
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
                    PDF prints with an official emerald PAID stamp and UPI
                    settlement details.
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
                    <span className="font-mono text-white truncate">
                      {TAPECUT_UPI_ID}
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

                  {/* Direct Mobile UPI Link (Fixed %20 encoding; works on mobile devices with UPI apps) */}
                  <a
                    href={upiLink}
                    className="w-full py-2.5 rounded-lg bg-[#141414] hover:bg-[#1d1d1d] border border-[#2a2a2a] text-xs font-semibold text-[#10b981] inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    Test Mobile UPI Link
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