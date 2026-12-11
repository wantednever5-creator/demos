// src/app/invoice/page.tsx
"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Link2,
  Loader2,
  Lock,
  Mail,
  QrCode,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  X,
} from "lucide-react";
import {
  SERVICE_TIERS,
  TAPECUT_NOTIFY_EMAIL,
  TAPECUT_UPI_ID,
  TapecutInvoicePayload,
  buildUpiDeepLink,
  downloadTapecutInvoicePdf,
  formatRupeeSymbol,
  generateUpiQrDataUrl,
} from "@/lib/tapecutInvoicePdf";

type Step = "email" | "generating" | "pay" | "verifying";

async function notifyWorkspaceEmail(data: {
  eventType: "email_captured" | "payment_initiated" | "utr_submitted";
  clientName: string;
  clientEmail: string;
  invoiceNumber: string;
  serviceLabel: string;
  totalAmount: number;
  payableAmount: number;
  phase: "advance" | "final";
  utr?: string;
}) {
  try {
    const res = await fetch("/api/invoice-notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = (await res.json()) as { deliveredVia?: string };

    // If Brevo key isn't configured on the server yet, send via FormSubmit AJAX directly to workplace4568@gmail.com
    if (json?.deliveredVia === "client_fallback") {
      const subjectMap = {
        email_captured: `Tapecut Invoice Email Captured — ${data.invoiceNumber}`,
        payment_initiated: `Tapecut UPI Payment Initiated — ${data.invoiceNumber}`,
        utr_submitted: `Tapecut UTR Reference Received — ${data.invoiceNumber}`,
      };
      await fetch(`https://formsubmit.co/ajax/${TAPECUT_NOTIFY_EMAIL}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: subjectMap[data.eventType],
          _template: "table",
          _captcha: "false",
          Event: data.eventType,
          Invoice_Number: data.invoiceNumber,
          Client_Name: data.clientName,
          Client_Email: data.clientEmail,
          Service: data.serviceLabel,
          Total_Project_Fee: `INR ${data.totalAmount.toLocaleString("en-IN")}`,
          Payable_Now_50pct: `INR ${data.payableAmount.toLocaleString("en-IN")}`,
          Payment_Phase:
            data.phase === "final" ? "Final 50% Balance" : "50% Advance",
          UPI_ID: TAPECUT_UPI_ID,
          ...(data.utr ? { UPI_UTR_Reference: data.utr } : {}),
        }),
      });
    }
  } catch {
    // Non-blocking notification — never interrupt client payment flow
  }
}

function InvoicePortalContent() {
  const searchParams = useSearchParams();

  // Read URL params so Pranay & Manas can share personalized links per client
  const urlClient = searchParams.get("client") || "Ankit Sharma";
  const rawAmount = Number(
    (searchParams.get("amount") || "15000").replace(/[^0-9.]/g, "")
  );
  const urlAmount =
    Number.isFinite(rawAmount) && rawAmount > 0 ? rawAmount : 15000;
  const urlTier = searchParams.get("tier") || "3";
  const urlCustomService = searchParams.get("service") || "";
  const urlPhase: "advance" | "final" =
    searchParams.get("phase") === "final" ? "final" : "advance";

  const matchedTier =
    SERVICE_TIERS.find((t) => t.id === urlTier) || SERVICE_TIERS[2];

  const [clientName, setClientName] = useState(urlClient);
  const [totalAmount, setTotalAmount] = useState(urlAmount);
  const [serviceLabel, setServiceLabel] = useState(
    urlCustomService || matchedTier.label
  );
  const [serviceSubtitle, setServiceSubtitle] = useState(
    urlCustomService
      ? "Bespoke digital architecture & engineering deliverables"
      : matchedTier.subtitle
  );
  const [phase, setPhase] = useState<"advance" | "final">(urlPhase);

  // Client interactive state
  const [step, setStep] = useState<Step>("email");
  const [clientEmail, setClientEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  // Post-payment verification state
  const [utrInput, setUtrInput] = useState("");
  const [utrSubmitted, setUtrSubmitted] = useState(false);
  const [submittingUtr, setSubmittingUtr] = useState(false);

  // Agency Link Builder Drawer
  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderTierId, setBuilderTierId] = useState(urlTier);
  const [copiedLink, setCopiedLink] = useState(false);

  const payableAmount = useMemo(
    () => Math.round((totalAmount / 2) * 100) / 100,
    [totalAmount]
  );
  const remainingAmount = useMemo(
    () => Math.round((totalAmount - payableAmount) * 100) / 100,
    [totalAmount, payableAmount]
  );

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
    const cleanAmt = Math.round(totalAmount);
    const suffix = phase === "final" ? "F" : "A";
    return `TS-2026-${String(cleanAmt).slice(0, 4)}-${suffix}`;
  }, [totalAmount, phase]);

  const upiLink = useMemo(
    () =>
      buildUpiDeepLink({
        amount: payableAmount,
        invoiceNumber,
        phase,
      }),
    [payableAmount, invoiceNumber, phase]
  );

  const buildPayload = (): TapecutInvoicePayload => ({
    invoiceNumber,
    issueDate,
    clientName: clientName.trim() || "Valued Client",
    clientEmail: clientEmail.trim(),
    serviceLabel,
    serviceSubtitle,
    totalAmount,
    payableAmount,
    remainingAmount,
    phase,
  });

  // STEP 1 -> STEP 2 -> STEP 3: Capture email, alert workplace4568@gmail.com, generate QR
  const handleEmailContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError("");
    const email = clientEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError("Please enter a valid email address for your receipt.");
      return;
    }

    setStep("generating");

    // Fire email notification to workplace4568@gmail.com + generate QR simultaneously
    const [qrUrl] = await Promise.all([
      generateUpiQrDataUrl(upiLink),
      notifyWorkspaceEmail({
        eventType: "email_captured",
        clientName: clientName.trim() || "Valued Client",
        clientEmail: email,
        invoiceNumber,
        serviceLabel,
        totalAmount,
        payableAmount,
        phase,
      }),
      new Promise((resolve) => setTimeout(resolve, 1350)),
    ]);

    setQrDataUrl(qrUrl);
    setStep("pay");
  };

  // Triggered when clicking "Pay Now via UPI App"
  const handlePayNowClick = () => {
    // Notify workplace4568@gmail.com that payment was initiated
    notifyWorkspaceEmail({
      eventType: "payment_initiated",
      clientName: clientName.trim() || "Valued Client",
      clientEmail: clientEmail.trim(),
      invoiceNumber,
      serviceLabel,
      totalAmount,
      payableAmount,
      phase,
    });

    // Redirect to UPI payment app on mobile
    window.location.href = upiLink;

    // Immediately transition UI to the verification/notification screen
    setTimeout(() => {
      setStep("verifying");
    }, 500);
  };

  const handleManualPaidConfirm = () => {
    notifyWorkspaceEmail({
      eventType: "payment_initiated",
      clientName: clientName.trim() || "Valued Client",
      clientEmail: clientEmail.trim(),
      invoiceNumber,
      serviceLabel,
      totalAmount,
      payableAmount,
      phase,
    });
    setStep("verifying");
  };

  const handleSubmitUtr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!utrInput.trim()) return;
    setSubmittingUtr(true);
    await notifyWorkspaceEmail({
      eventType: "utr_submitted",
      clientName: clientName.trim() || "Valued Client",
      clientEmail: clientEmail.trim(),
      invoiceNumber,
      serviceLabel,
      totalAmount,
      payableAmount,
      phase,
      utr: utrInput.trim(),
    });
    setSubmittingUtr(false);
    setUtrSubmitted(true);
  };

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(TAPECUT_UPI_ID);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      await downloadTapecutInvoicePdf(buildPayload());
    } finally {
      setDownloadingPdf(false);
    }
  };

  const shareableClientLink = useMemo(() => {
    if (typeof window === "undefined") return "";
    const params = new URLSearchParams({
      client: clientName.trim() || "Client",
      amount: String(totalAmount),
      tier: builderTierId,
      phase,
    });
    return `${window.location.origin}/invoice?${params.toString()}`;
  }, [clientName, totalAmount, builderTierId, phase]);

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareableClientLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white relative overflow-hidden">
      {/* Subtle Top Emerald Accent Line */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#10b981] to-transparent" />

      {/* Subtle Ambient Emerald Glow */}
      <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[720px] h-[300px] bg-[#10b981]/[0.06] blur-[120px] rounded-full" />

      {/* Minimal Header */}
      <header className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between border-b border-[#1c1c1c]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#10b981] text-[#050505] font-bold text-sm tracking-tight flex items-center justify-center shadow-[0_0_24px_rgba(16,185,129,0.28)]">
            TC
          </div>
          <div className="leading-tight">
            <div className="text-sm sm:text-base font-bold tracking-[0.14em] uppercase text-white">
              Tapecut Studios
            </div>
            <div className="text-[11px] text-[#737373]">
              Delhi, India • tapecut.info
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setBuilderOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-[#0f0f0f] hover:bg-[#171717] border border-[#262626] text-[11px] font-medium text-[#a3a3a3] hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            title="Generate custom invoice link for a client"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#10b981]" />
            <span className="hidden sm:inline">Customize Link</span>
          </button>

          <span className="px-3 py-1.5 rounded-lg bg-[#10b981]/10 border border-[#10b981]/25 font-mono text-[11px] font-semibold text-[#10b981]">
            {invoiceNumber}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* ============================================================== */}
          {/* LEFT 5 COLS: PERMANENT INVOICE & 50/50 MILESTONE SUMMARY       */}
          {/* ============================================================== */}
          <aside className="lg:col-span-5 rounded-2xl bg-[#0c0c0c] border border-[#222222] overflow-hidden">
            <div className="px-6 py-4 bg-[#111111] border-b border-[#222222] flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#10b981] font-semibold">
                Official Invoice
              </span>
              <span className="text-[11px] text-[#737373] font-mono">
                {issueDate}
              </span>
            </div>

            <div className="p-6 space-y-6">
              {/* Client & Scope */}
              <div className="space-y-4">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[#737373]">
                    Billed To
                  </div>
                  <div className="text-lg font-semibold text-white mt-0.5">
                    {clientName}
                  </div>
                  {clientEmail && step !== "email" && (
                    <div className="text-xs text-[#10b981] mt-0.5 font-mono truncate">
                      {clientEmail}
                    </div>
                  )}
                </div>

                <div className="rounded-xl bg-[#050505] border border-[#1f1f1f] p-4 space-y-1">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[#737373]">
                    Deliverable Scope
                  </div>
                  <div className="text-sm font-semibold text-white">
                    {serviceLabel}
                  </div>
                  <div className="text-xs text-[#888888] leading-relaxed">
                    {serviceSubtitle}
                  </div>
                </div>
              </div>

              {/* 50 / 50 Milestone Breakdown */}
              <div className="space-y-3 text-sm pt-1">
                <div className="flex items-center justify-between text-[#a3a3a3]">
                  <span>Total Project Fee</span>
                  <span className="font-mono font-medium text-white">
                    {formatRupeeSymbol(totalAmount)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-[#737373]">
                  <span>
                    {phase === "final"
                      ? "Phase 1 Advance (50% Paid)"
                      : "Phase 2 Balance (Due on Handover)"}
                  </span>
                  <span className="font-mono">
                    {formatRupeeSymbol(remainingAmount)}
                  </span>
                </div>

                {/* Highlighted Due Now Card */}
                <div className="mt-3 rounded-xl bg-[#111111] border border-[#262626] border-l-4 border-l-[#10b981] p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-widest text-[#10b981] font-semibold">
                      {phase === "final"
                        ? "Final 50% Due Now"
                        : "50% Advance Due Now"}
                    </div>
                    <div className="text-[11px] text-[#737373] mt-0.5">
                      {phase === "final"
                        ? "Completes full project settlement"
                        : "Initiates production & scheduling"}
                    </div>
                  </div>
                  <div className="font-mono text-2xl font-bold text-white tracking-tight shrink-0">
                    {formatRupeeSymbol(payableAmount)}
                  </div>
                </div>
              </div>

              {/* Download PDF Button */}
              <div className="pt-2 border-t border-[#1e1e1e] space-y-2.5">
                <button
                  type="button"
                  disabled={downloadingPdf}
                  onClick={handleDownloadPdf}
                  className="w-full py-3 px-4 rounded-xl bg-[#141414] hover:bg-[#1c1c1c] border border-[#2a2a2a] hover:border-[#3a3a3a] text-xs font-semibold text-white flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-60"
                >
                  {downloadingPdf ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#10b981]" />
                      Building Invoice PDF...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 text-[#10b981]" />
                      Download Official Invoice PDF
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#666666]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#10b981]" />
                  <span>Direct Zero-Fee UPI Settlement • Tapecut Studios</span>
                </div>
              </div>
            </div>
          </aside>

          {/* ============================================================== */}
          {/* RIGHT 7 COLS: 4-STAGE INTERACTIVE PAYMENT FLOW                 */}
          {/* ============================================================== */}
          <section className="lg:col-span-7 rounded-2xl bg-[#0c0c0c] border border-[#222222] p-6 sm:p-8 min-h-[470px] flex flex-col justify-between">
            {/* Step Progress Header */}
            <div className="flex items-center justify-between pb-6 mb-6 border-b border-[#1c1c1c]">
              <div className="flex items-center gap-2 text-xs font-mono">
                {[
                  { id: "email", num: "01", label: "Verify Email" },
                  { id: "pay", num: "02", label: "50% UPI Pay" },
                  { id: "verifying", num: "03", label: "Confirmation" },
                ].map((s, idx) => {
                  const isCurrent =
                    step === s.id || (step === "generating" && s.id === "pay");
                  const isDone =
                    (s.id === "email" && step !== "email") ||
                    (s.id === "pay" && step === "verifying");
                  return (
                    <React.Fragment key={s.id}>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold ${
                          isCurrent
                            ? "bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30"
                            : isDone
                            ? "text-white"
                            : "text-[#555555]"
                        }`}
                      >
                        {isDone ? (
                          <Check className="w-3 h-3 text-[#10b981]" />
                        ) : (
                          <span>{s.num}</span>
                        )}
                        <span className="hidden xs:inline">{s.label}</span>
                      </span>
                      {idx < 2 && <span className="text-[#2a2a2a]">/</span>}
                    </React.Fragment>
                  );
                })}
              </div>

              <span className="inline-flex items-center gap-1 text-[11px] text-[#737373]">
                <Lock className="w-3 h-3 text-[#10b981]" />
                Encrypted
              </span>
            </div>

            {/* Animated Stage Body */}
            <div className="flex-1 flex flex-col justify-center">
              <AnimatePresence mode="wait">
                {/* ======================================================== */}
                {/* STAGE 1: EMAIL VERIFICATION GATE                         */}
                {/* ======================================================== */}
                {step === "email" && (
                  <motion.form
                    key="stage-email"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    onSubmit={handleEmailContinue}
                    className="space-y-6"
                  >
                    <div className="space-y-2">
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-[#10b981]">
                        <Mail className="w-3.5 h-3.5" />
                        Receipt & Onboarding Verification
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                        Enter your email to generate your payment QR.
                      </h1>
                      <p className="text-sm text-[#888888] leading-relaxed">
                        Your official payment confirmation, PDF receipt, and
                        milestone updates for the{" "}
                        <strong className="text-white">
                          50% advance ({formatRupeeSymbol(payableAmount)})
                        </strong>{" "}
                        will be dispatched to this email.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-[#888888] mb-2">
                          Client Name
                        </label>
                        <input
                          type="text"
                          required
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          placeholder="Your Full Name or Company"
                          className="w-full bg-[#050505] border border-[#262626] focus:border-[#10b981] rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-[#525252] focus:outline-none transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-[#888888] mb-2">
                          Email Address *
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-[#666666] absolute left-4 top-1/2 -translate-y-1/2" />
                          <input
                            type="email"
                            required
                            autoFocus
                            value={clientEmail}
                            onChange={(e) => {
                              setClientEmail(e.target.value);
                              if (emailError) setEmailError("");
                            }}
                            placeholder="name@company.com"
                            className="w-full bg-[#050505] border border-[#262626] focus:border-[#10b981] rounded-xl pl-11 pr-4 py-3.5 text-sm text-white placeholder:text-[#525252] focus:outline-none transition-colors"
                          />
                        </div>
                        {emailError && (
                          <p className="text-xs text-rose-400 mt-2">
                            {emailError}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#080808] border border-[#1d1d1d] p-4 text-xs text-[#888888] space-y-1.5">
                      <div className="text-white font-semibold">
                        50 / 50 Payment Policy
                      </div>
                      <p className="leading-relaxed">
                        You are only paying{" "}
                        <strong className="text-[#10b981]">
                          {formatRupeeSymbol(payableAmount)} (50%)
                        </strong>{" "}
                        now. The remaining{" "}
                        <strong className="text-white">
                          {formatRupeeSymbol(remainingAmount)}
                        </strong>{" "}
                        is settled only after project completion.
                      </p>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-4 rounded-xl bg-[#10b981] hover:bg-[#0ea472] text-[#050505] text-sm font-bold tracking-wide inline-flex items-center justify-center gap-2 cursor-pointer transition-all shadow-[0_0_30px_rgba(16,185,129,0.2)]"
                    >
                      Generate UPI Payment QR
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </motion.form>
                )}

                {/* ======================================================== */}
                {/* STAGE 2: GENERATING QR TRANSITION SCREEN                 */}
                {/* ======================================================== */}
                {step === "generating" && (
                  <motion.div
                    key="stage-generating"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.25 }}
                    className="py-16 flex flex-col items-center justify-center text-center space-y-6"
                  >
                    <div className="relative w-24 h-24 rounded-2xl bg-[#111111] border border-[#10b981]/40 flex items-center justify-center overflow-hidden">
                      <QrCode className="w-11 h-11 text-[#10b981]" />
                      <motion.div
                        initial={{ top: "-10%" }}
                        animate={{ top: "110%" }}
                        transition={{
                          repeat: Infinity,
                          duration: 1.1,
                          ease: "linear",
                        }}
                        className="absolute inset-x-0 h-0.5 bg-[#10b981] shadow-[0_0_12px_#10b981]"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="text-lg font-bold text-white tracking-tight">
                        Generating Encrypted UPI QR...
                      </div>
                      <p className="text-xs text-[#888888] font-mono">
                        Binding {formatRupeeSymbol(payableAmount)} (50%) •{" "}
                        {invoiceNumber}
                      </p>
                      <p className="text-[11px] text-[#10b981]">
                        Registering receipt email {clientEmail}
                      </p>
                    </div>
                  </motion.div>
                )}

                {/* ======================================================== */}
                {/* STAGE 3: QR CODE + DIRECT UPI APP REDIRECT               */}
                {/* ======================================================== */}
                {step === "pay" && (
                  <motion.div
                    key="stage-pay"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-6"
                  >
                    <div className="space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-[#10b981]">
                        <QrCode className="w-3.5 h-3.5" />
                        Ready for Settlement
                      </div>
                      <h2 className="text-2xl font-bold text-white">
                        Pay {formatRupeeSymbol(payableAmount)} (
                        {phase === "final" ? "Final 50%" : "50% Advance"})
                      </h2>
                      <p className="text-xs sm:text-sm text-[#888888]">
                        Scan the code with any UPI app, or tap{" "}
                        <strong className="text-white">Pay Now</strong> below to
                        open GPay, PhonePe, Paytm, or BHIM directly.
                      </p>
                    </div>

                    {/* QR + UPI ID Box */}
                    <div className="rounded-2xl bg-[#050505] border border-[#222222] p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6">
                      {/* Crisp High-Contrast White QR Container */}
                      <div className="p-3 rounded-xl bg-white shadow-lg shrink-0">
                        {qrDataUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={qrDataUrl}
                            alt={`UPI QR Code for ${formatRupeeSymbol(
                              payableAmount
                            )}`}
                            className="w-44 h-44 block"
                          />
                        )}
                      </div>

                      <div className="flex-1 w-full space-y-4 text-center sm:text-left">
                        <div>
                          <div className="text-[10px] font-mono uppercase tracking-widest text-[#737373]">
                            Official Merchant UPI ID
                          </div>
                          <div className="mt-1.5 flex items-center justify-between gap-2 bg-[#0f0f0f] border border-[#262626] rounded-xl px-3.5 py-2.5">
                            <span className="font-mono text-xs sm:text-sm font-semibold text-white truncate">
                              {TAPECUT_UPI_ID}
                            </span>
                            <button
                              type="button"
                              onClick={handleCopyUpi}
                              className="px-2.5 py-1 rounded-md bg-[#1a1a1a] hover:bg-[#252525] text-[11px] font-semibold text-[#10b981] inline-flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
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
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 text-left">
                          <div className="rounded-xl bg-[#0f0f0f] border border-[#1f1f1f] p-3">
                            <div className="text-[10px] font-mono text-[#737373]">
                              AMOUNT LOCKED
                            </div>
                            <div className="font-mono text-sm font-bold text-[#10b981] mt-0.5">
                              {formatRupeeSymbol(payableAmount)}
                            </div>
                          </div>
                          <div className="rounded-xl bg-[#0f0f0f] border border-[#1f1f1f] p-3">
                            <div className="text-[10px] font-mono text-[#737373]">
                              RECEIPT EMAIL
                            </div>
                            <div className="text-xs font-medium text-white mt-0.5 truncate">
                              {clientEmail}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Primary Redirect CTA + Manual Confirmation */}
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={handlePayNowClick}
                        className="w-full py-4 rounded-xl bg-[#10b981] hover:bg-[#0ea472] text-[#050505] text-sm font-bold tracking-wide inline-flex items-center justify-center gap-2 cursor-pointer transition-all shadow-[0_0_30px_rgba(16,185,129,0.25)]"
                      >
                        <Smartphone className="w-4 h-4" />
                        Pay {formatRupeeSymbol(payableAmount)} Now via UPI App
                        <ExternalLink className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={handleManualPaidConfirm}
                        className="w-full py-3 rounded-xl bg-[#111111] hover:bg-[#191919] border border-[#262626] text-xs font-semibold text-[#d4d4d4] hover:text-white inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#10b981]" />
                        Already Scanned & Paid? Confirm Payment
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* ======================================================== */}
                {/* STAGE 4: POST-CLICK PAYMENT VERIFICATION SCREEN          */}
                {/* ======================================================== */}
                {step === "verifying" && (
                  <motion.div
                    key="stage-verifying"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-6"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-[#10b981]/15 border border-[#10b981]/35 flex items-center justify-center shrink-0">
                        {utrSubmitted ? (
                          <CheckCircle2 className="w-6 h-6 text-[#10b981]" />
                        ) : (
                          <Clock className="w-6 h-6 text-[#10b981]" />
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#10b981]/15 text-[#10b981] font-mono text-[10px] font-bold uppercase tracking-wider">
                          {utrSubmitted
                            ? "UTR Logged • Priority Verification"
                            : "Payment Initiated • Verification Pending"}
                        </span>
                        <h2 className="text-2xl font-bold text-white tracking-tight">
                          {utrSubmitted
                            ? "Thank you — your reference has been received."
                            : "Thank you. We will notify you once payment clears."}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#999999] leading-relaxed">
                          Our billing desk has been notified. As soon as your{" "}
                          <strong className="text-white">
                            {formatRupeeSymbol(payableAmount)}
                          </strong>{" "}
                          transfer to{" "}
                          <span className="font-mono text-white">
                            {TAPECUT_UPI_ID}
                          </span>{" "}
                          is confirmed, we will send your official receipt and
                          onboarding timeline to{" "}
                          <strong className="text-[#10b981]">
                            {clientEmail}
                          </strong>
                          .
                        </p>
                      </div>
                    </div>

                    {/* Optional UTR / Reference Submission for Instant Reconciliation */}
                    {!utrSubmitted ? (
                      <form
                        onSubmit={handleSubmitUtr}
                        className="rounded-2xl bg-[#050505] border border-[#222222] p-5 space-y-3.5"
                      >
                        <div>
                          <div className="text-xs font-semibold text-white">
                            Speed up confirmation (Optional)
                          </div>
                          <p className="text-[11px] text-[#737373] mt-0.5">
                            Paste your 12-digit UPI Reference / UTR Number from
                            your payment app for immediate verification.
                          </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2.5">
                          <input
                            type="text"
                            value={utrInput}
                            onChange={(e) => setUtrInput(e.target.value)}
                            placeholder="e.g. 634512894012"
                            maxLength={24}
                            className="flex-1 bg-[#0f0f0f] border border-[#262626] focus:border-[#10b981] rounded-xl px-4 py-2.5 text-sm font-mono text-white placeholder:text-[#525252] focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={submittingUtr || !utrInput.trim()}
                            className="px-5 py-2.5 rounded-xl bg-[#10b981] hover:bg-[#0ea472] disabled:opacity-50 text-[#050505] text-xs font-bold cursor-pointer transition-colors shrink-0"
                          >
                            {submittingUtr ? "Sending..." : "Submit UTR"}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="rounded-2xl bg-[#10b981]/10 border border-[#10b981]/30 p-4 text-xs text-[#a7f3d0] flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-[#10b981] shrink-0" />
                        <span>
                          Reference{" "}
                          <strong className="font-mono text-white">
                            {utrInput}
                          </strong>{" "}
                          sent to Tapecut Studios billing. Expect your confirmed
                          receipt shortly at <strong>{clientEmail}</strong>.
                        </span>
                      </div>
                    )}

                    {/* Next-Step Actions */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <button
                        type="button"
                        onClick={handleDownloadPdf}
                        className="py-3 px-4 rounded-xl bg-[#141414] hover:bg-[#1d1d1d] border border-[#2a2a2a] text-xs font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                      >
                        <FileText className="w-4 h-4 text-[#10b981]" />
                        Download PDF Copy
                      </button>

                      <button
                        type="button"
                        onClick={() => setStep("pay")}
                        className="py-3 px-4 rounded-xl bg-transparent hover:bg-[#141414] border border-[#262626] text-xs font-semibold text-[#a3a3a3] hover:text-white inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                      >
                        <QrCode className="w-4 h-4" />
                        Reopen QR / Retry App
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Panel Footer */}
            <div className="pt-6 mt-6 border-t border-[#1c1c1c] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#666666]">
              <span>
                Balance remaining after this payment:{" "}
                <strong className="text-[#a3a3a3] font-mono">
                  {phase === "final"
                    ? "₹0 (Settled)"
                    : formatRupeeSymbol(remainingAmount)}
                </strong>
              </span>
              <a
                href="https://tapecut.info"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#888888] hover:text-[#10b981] transition-colors"
              >
                tapecut.info
              </a>
            </div>
          </section>
        </div>
      </main>

      {/* ================================================================== */}
      {/* INTERNAL CLIENT LINK BUILDER MODAL (FOR TAPECUT STUDIOS TEAM)      */}
      {/* ================================================================== */}
      <AnimatePresence>
        {builderOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setBuilderOpen(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-[#0f0f0f] border border-[#262626] p-6 space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#222222] pb-3.5">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[#10b981]">
                    Tapecut Internal Tool
                  </div>
                  <h3 className="text-base font-bold text-white mt-0.5">
                    Generate Client Invoice Link
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setBuilderOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-[#1c1c1c] text-[#888888] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-[#888888] mb-1">
                    Client Name
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full bg-[#050505] border border-[#262626] focus:border-[#10b981] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#888888] mb-1">
                      Total Project Fee (₹)
                    </label>
                    <input
                      type="number"
                      min={100}
                      value={totalAmount}
                      onChange={(e) =>
                        setTotalAmount(Math.max(100, Number(e.target.value) || 0))
                      }
                      className="w-full bg-[#050505] border border-[#262626] focus:border-[#10b981] rounded-xl px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[#888888] mb-1">
                      Milestone Phase
                    </label>
                    <select
                      value={phase}
                      onChange={(e) =>
                        setPhase(e.target.value as "advance" | "final")
                      }
                      className="w-full bg-[#050505] border border-[#262626] rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none"
                    >
                      <option value="advance">50% Advance</option>
                      <option value="final">Final 50%</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[#888888] mb-1">
                    Service Tier
                  </label>
                  <select
                    value={builderTierId}
                    onChange={(e) => {
                      const found = SERVICE_TIERS.find(
                        (t) => t.id === e.target.value
                      );
                      setBuilderTierId(e.target.value);
                      if (found) {
                        setServiceLabel(found.label);
                        setServiceSubtitle(found.subtitle);
                      }
                    }}
                    className="w-full bg-[#050505] border border-[#262626] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                  >
                    {SERVICE_TIERS.map((t) => (
                      <option key={t.id} value={t.id}>
                        Tier {t.id}: {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="rounded-xl bg-[#050505] border border-[#222222] p-3 space-y-1.5">
                  <div className="text-[10px] font-mono text-[#737373] uppercase">
                    Ready-to-Send Client URL
                  </div>
                  <div className="font-mono text-[11px] text-[#10b981] break-all">
                    {shareableClientLink}
                  </div>
                </div>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="flex-1 py-3 rounded-xl bg-[#10b981] hover:bg-[#0ea472] text-[#050505] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-4 h-4" /> Link Copied!
                    </>
                  ) : (
                    <>
                      <Link2 className="w-4 h-4" /> Copy Client Link
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
                    setBuilderOpen(false);
                  }}
                  className="px-4 py-3 rounded-xl bg-[#1a1a1a] hover:bg-[#242424] text-xs font-semibold text-white cursor-pointer"
                >
                  Apply
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function TapecutInvoicePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#050505] flex items-center justify-center text-xs font-mono text-[#10b981]">
          LOADING TAPECUT INVOICE PORTAL...
        </div>
      }
    >
      <InvoicePortalContent />
    </Suspense>
  );
}