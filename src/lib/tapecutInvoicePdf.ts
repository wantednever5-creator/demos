// src/lib/tapecutInvoicePdf.ts
import { jsPDF } from "jspdf";
import QRCode from "qrcode";

export const TAPECUT_UPI_ID = "manasnegi261-2@oksbi";
export const TAPECUT_EMAIL = "workplace4568@gmail.com";

export const SERVICE_TIERS = [
  {
    id: "1",
    label: "Custom Web Layout & Design",
    subtitle: "Tier 1 • Bespoke UI/UX architecture & responsive front-end",
  },
  {
    id: "2",
    label: "E-Commerce & CMS Setup",
    subtitle: "Tier 2 • Dynamic catalog, database & management dashboard",
  },
  {
    id: "3",
    label: "Premium Full-Stack Architecture",
    subtitle: "Tier 3 • End-to-end Next.js application, auth & deployment",
  },
] as const;

export type DocumentMode =
  | "advance_invoice"
  | "final_invoice"
  | "advance_receipt"
  | "full_receipt";

export interface TapecutDocPayload {
  mode: DocumentMode;
  invoiceNumber: string;
  issueDate: string;
  clientName: string;
  clientEmail?: string;
  serviceLabel: string;
  serviceSubtitle: string;
  totalAmount: number;
  currentAmount: number; // 50% advance or 50% final (or 100% if full receipt)
  remainingAmount: number;
  utrReference?: string;
}

export function isReceiptMode(mode: DocumentMode): boolean {
  return mode === "advance_receipt" || mode === "full_receipt";
}

export function formatInr(amount: number): string {
  return `INR ${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatRupee(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

// Uses strict %20 encoding (never '+') so GPay, PhonePe & Paytm parse it cleanly
export function buildUpiDeepLink(params: {
  amount: number;
  invoiceNumber: string;
  mode: DocumentMode;
}): string {
  const amt = Number.isInteger(params.amount)
    ? String(params.amount)
    : params.amount.toFixed(2);
  const tag =
    params.mode === "final_invoice" ? "Final Balance" : "50pct Advance";
  const cleanInv = params.invoiceNumber.replace(/[^A-Za-z0-9]/g, "");
  const note = `Tapecut ${cleanInv} ${tag}`;

  return (
    `upi://pay?pa=${encodeURIComponent(TAPECUT_UPI_ID)}` +
    `&pn=${encodeURIComponent("Tapecut Studios")}` +
    `&am=${encodeURIComponent(amt)}` +
    `&cu=INR` +
    `&tn=${encodeURIComponent(note)}`
  );
}

export async function generateUpiQrDataUrl(upiLink: string): Promise<string> {
  return QRCode.toDataURL(upiLink, {
    errorCorrectionLevel: "H",
    margin: 2,
    width: 360,
    color: {
      dark: "#000000",
      light: "#ffffff",
    },
  });
}

export function buildGmailComposeUrl(payload: TapecutDocPayload): string {
  const receipt = isReceiptMode(payload.mode);
  const client = payload.clientName.trim() || "Client";

  let subject = "";
  let bodyLines: string[] = [];

  if (payload.mode === "advance_invoice") {
    subject = `Invoice ${payload.invoiceNumber} — 50% Advance Payment | Tapecut Studios`;
    bodyLines = [
      `Hi ${client},`,
      ``,
      `Thank you for partnering with Tapecut Studios. Please find attached your official invoice (${payload.invoiceNumber}) for ${payload.serviceLabel}.`,
      ``,
      `Billing Summary:`,
      `• Total Project Fee: ${formatInr(payload.totalAmount)}`,
      `• 50% Advance Due Now: ${formatInr(payload.currentAmount)}`,
      `• Remaining 50% Balance (Due on Completion): ${formatInr(payload.remainingAmount)}`,
      ``,
      `How to Pay:`,
      `Scan the UPI QR code included inside the attached PDF, or transfer directly to our UPI ID: ${TAPECUT_UPI_ID}`,
      ``,
      `Once completed, simply reply with a screenshot or UTR reference and we will share your official payment receipt and kick off production immediately.`,
      ``,
      `Best regards,`,
      `Tapecut Studios`,
      `tapecut.info | ${TAPECUT_EMAIL}`,
    ];
  } else if (payload.mode === "final_invoice") {
    subject = `Final Invoice ${payload.invoiceNumber} — Remaining 50% Balance | Tapecut Studios`;
    bodyLines = [
      `Hi ${client},`,
      ``,
      `Your project (${payload.serviceLabel}) is ready for final handover and live deployment. Please find attached your final balance invoice (${payload.invoiceNumber}).`,
      ``,
      `Settlement Summary:`,
      `• Total Project Fee: ${formatInr(payload.totalAmount)}`,
      `• Advance Already Received (50%): ${formatInr(payload.remainingAmount)}`,
      `• Final 50% Balance Due Now: ${formatInr(payload.currentAmount)}`,
      ``,
      `How to Pay:`,
      `Scan the UPI QR code inside the attached PDF, or pay via UPI ID: ${TAPECUT_UPI_ID}`,
      ``,
      `Upon settlement, we will send your final Paid Receipt and complete live deployment.`,
      ``,
      `Best regards,`,
      `Tapecut Studios`,
      `tapecut.info | ${TAPECUT_EMAIL}`,
    ];
  } else if (payload.mode === "advance_receipt") {
    subject = `Payment Receipt ${payload.invoiceNumber} — 50% Advance Confirmed | Tapecut Studios`;
    bodyLines = [
      `Hi ${client},`,
      ``,
      `We have received your 50% advance payment for ${payload.serviceLabel}. Your official Paid Receipt (${payload.invoiceNumber}) is attached for your records.`,
      ``,
      `Payment Confirmation:`,
      `• Status: PAID (50% Advance Confirmed)`,
      `• Amount Received: ${formatInr(payload.currentAmount)}`,
      `• Remaining Balance (Due on Handover): ${formatInr(payload.remainingAmount)}`,
      `• Payment Mode: UPI (${TAPECUT_UPI_ID})`,
      ...(payload.utrReference?.trim()
        ? [`• UTR / Reference: ${payload.utrReference.trim()}`]
        : []),
      `• Date: ${payload.issueDate}`,
      ``,
      `We are moving forward with your project and will keep you updated at every milestone.`,
      ``,
      `Best regards,`,
      `Tapecut Studios`,
      `tapecut.info | ${TAPECUT_EMAIL}`,
    ];
  } else {
    subject = `Final Payment Receipt ${payload.invoiceNumber} — Paid in Full | Tapecut Studios`;
    bodyLines = [
      `Hi ${client},`,
      ``,
      `Thank you! We confirm full settlement for ${payload.serviceLabel}. Your official Paid-in-Full Receipt (${payload.invoiceNumber}) is attached.`,
      ``,
      `Final Receipt Summary:`,
      `• Status: PAID IN FULL`,
      `• Total Project Fee Settled: ${formatInr(payload.totalAmount)}`,
      `• Balance Remaining: INR 0.00`,
      `• Payment Mode: UPI (${TAPECUT_UPI_ID})`,
      ...(payload.utrReference?.trim()
        ? [`• UTR / Reference: ${payload.utrReference.trim()}`]
        : []),
      `• Date: ${payload.issueDate}`,
      ``,
      `Thank you for trusting Tapecut Studios. Feel free to reach out anytime for future updates or support.`,
      ``,
      `Best regards,`,
      `Tapecut Studios`,
      `tapecut.info | ${TAPECUT_EMAIL}`,
    ];
  }

  const toParam = payload.clientEmail?.trim()
    ? `&to=${encodeURIComponent(payload.clientEmail.trim())}`
    : "";

  // Uses Gmail Web Compose with subject & body pre-filled; user just types/verifies recipient & attaches PDF
  return (
    `https://mail.google.com/mail/?view=cm&fs=1` +
    toParam +
    `&su=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(bodyLines.join("\n"))}`
  );
}

export async function downloadTapecutDocumentPdf(
  payload: TapecutDocPayload
): Promise<void> {
  const receipt = isReceiptMode(payload.mode);
  const upiLink = buildUpiDeepLink({
    amount: payload.currentAmount,
    invoiceNumber: payload.invoiceNumber,
    mode: payload.mode,
  });
  const qrDataUrl = receipt ? null : await generateUpiQrDataUrl(upiLink);

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "letter",
  });

  const W = 612;
  const H = 792;
  const M = 48;
  const R = W - M; // 564

  // 1. Pitch-Black Background (#050505) + Emerald Top Bar (#10b981)
  doc.setFillColor(5, 5, 5);
  doc.rect(0, 0, W, H, "F");

  doc.setFillColor(16, 185, 129);
  doc.rect(0, 0, W, 3.5, "F");

  // 2. Agency Header
  doc.setFillColor(16, 185, 129);
  doc.roundedRect(M, 44, 30, 30, 5, 5, "F");
  doc.setTextColor(5, 5, 5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("TC", M + 15, 63, { align: "center" });

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("TAPECUT STUDIOS", M + 40, 61);

  doc.setTextColor(136, 136, 136);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(`Delhi, India  •  tapecut.info  •  ${TAPECUT_EMAIL}`, M + 40, 75);

  // Right-Aligned Document Title
  doc.setTextColor(16, 185, 129);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.text(receipt ? "PAYMENT RECEIPT" : "INVOICE", R, 60, { align: "right" });

  const phaseBadgeText =
    payload.mode === "advance_invoice"
      ? "PHASE 1 • 50% ADVANCE DUE"
      : payload.mode === "final_invoice"
      ? "PHASE 2 • FINAL 50% BALANCE DUE"
      : payload.mode === "advance_receipt"
      ? "CONFIRMED • 50% ADVANCE PAID"
      : "SETTLED • PAID IN FULL";

  doc.setTextColor(163, 163, 163);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text(phaseBadgeText, R, 75, { align: "right" });

  doc.setDrawColor(38, 38, 38);
  doc.setLineWidth(1);
  doc.line(M, 102, R, 102);

  // 3. Billing Meta
  doc.setTextColor(136, 136, 136);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text(receipt ? "RECEIVED FROM" : "BILLED TO", M, 128);

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(payload.clientName || "Valued Client", M, 148);

  if (payload.clientEmail?.trim()) {
    doc.setTextColor(163, 163, 163);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.text(payload.clientEmail.trim(), M, 165);
  }

  doc.setTextColor(136, 136, 136);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text(receipt ? "RECEIPT / INVOICE NO." : "INVOICE NUMBER", R, 128, {
    align: "right",
  });
  doc.text(receipt ? "DATE PAID" : "DATE OF ISSUE", R, 164, { align: "right" });

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text(payload.invoiceNumber, R, 143, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(payload.issueDate, R, 179, { align: "right" });

  // 4. Deliverable Table
  const tableTop = 210;
  doc.setFillColor(15, 15, 15);
  doc.setDrawColor(38, 38, 38);
  doc.roundedRect(M, tableTop, R - M, 30, 4, 4, "FD");

  doc.setTextColor(136, 136, 136);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("DESCRIPTION / DELIVERABLE SCOPE", M + 14, tableTop + 18);
  doc.text("PROJECT FEE", R - 14, tableTop + 18, { align: "right" });

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.text(payload.serviceLabel, M + 14, tableTop + 56);

  doc.setTextColor(136, 136, 136);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(payload.serviceSubtitle, M + 14, tableTop + 73);

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.text(formatInr(payload.totalAmount), R - 14, tableTop + 58, {
    align: "right",
  });

  doc.setDrawColor(38, 38, 38);
  doc.line(M, tableTop + 92, R, tableTop + 92);

  // 5. Left Terms + Right Financial Summary Card
  const summaryTop = 326;

  doc.setTextColor(136, 136, 136);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text(
    receipt ? "SETTLEMENT VERIFICATION" : "MILESTONE TERMS (50 / 50)",
    M,
    summaryTop + 14
  );

  doc.setTextColor(163, 163, 163);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  if (receipt) {
    doc.text("• Payment verified by Tapecut Studios.", M, summaryTop + 34);
    doc.text(`• Payment Channel: UPI (${TAPECUT_UPI_ID})`, M, summaryTop + 50);
    doc.text(
      payload.mode === "full_receipt"
        ? "• Account Status: Settled in full (INR 0.00 due)."
        : "• Next Milestone: Remaining 50% due on handover.",
      M,
      summaryTop + 66
    );
    if (payload.utrReference?.trim()) {
      doc.setTextColor(255, 255, 255);
      doc.text(
        `• Reference / UTR: ${payload.utrReference.trim()}`,
        M,
        summaryTop + 84
      );
    }
  } else {
    doc.text("• 50% advance initiates design & build.", M, summaryTop + 34);
    doc.text("• Remaining 50% is payable upon completion,", M, summaryTop + 50);
    doc.text("  prior to source handover & deployment.", M, summaryTop + 64);
    doc.text("• Paid receipt issued immediately on transfer.", M, summaryTop + 82);
  }

  // Right Total Card
  const cardX = 296;
  const cardW = R - cardX;
  const cardH = 122;
  doc.setFillColor(15, 15, 15);
  doc.setDrawColor(38, 38, 38);
  doc.roundedRect(cardX, summaryTop, cardW, cardH, 6, 6, "FD");

  doc.setFillColor(16, 185, 129);
  doc.rect(cardX, summaryTop, 4, cardH, "F");

  doc.setTextColor(163, 163, 163);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text("Total Project Value", cardX + 18, summaryTop + 26);
  doc.setTextColor(255, 255, 255);
  doc.text(formatInr(payload.totalAmount), R - 16, summaryTop + 26, {
    align: "right",
  });

  doc.setTextColor(163, 163, 163);
  const secondRowLabel =
    payload.mode === "advance_invoice"
      ? "Balance on Handover (50%)"
      : payload.mode === "final_invoice"
      ? "Advance Paid Earlier (50%)"
      : payload.mode === "advance_receipt"
      ? "Remaining Balance (50%)"
      : "Remaining Balance";
  doc.text(secondRowLabel, cardX + 18, summaryTop + 48);
  doc.text(
    formatInr(
      payload.mode === "full_receipt" ? 0 : payload.remainingAmount
    ),
    R - 16,
    summaryTop + 48,
    { align: "right" }
  );

  doc.setDrawColor(38, 38, 38);
  doc.line(cardX + 16, summaryTop + 64, R - 16, summaryTop + 64);

  const highlightLabel =
    payload.mode === "advance_invoice"
      ? "50% ADVANCE DUE NOW"
      : payload.mode === "final_invoice"
      ? "FINAL 50% DUE NOW"
      : payload.mode === "advance_receipt"
      ? "AMOUNT PAID (50% ADVANCE)"
      : "TOTAL AMOUNT PAID";

  doc.setTextColor(16, 185, 129);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text(highlightLabel, cardX + 18, summaryTop + 86);

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(
    formatInr(
      payload.mode === "full_receipt"
        ? payload.totalAmount
        : payload.currentAmount
    ),
    R - 16,
    summaryTop + 108,
    { align: "right" }
  );

  // 6. Bottom Block: EITHER Payment Confirmed Box (Receipt) OR UPI QR Box (Invoice)
  const bottomTop = 482;
  const bottomH = 176;
  doc.setFillColor(15, 15, 15);
  doc.setDrawColor(receipt ? 16 : 38, receipt ? 185 : 38, receipt ? 129 : 38);
  doc.roundedRect(M, bottomTop, R - M, bottomH, 8, 8, "FD");

  if (receipt) {
    // Bold Emerald PAID Stamp Box
    doc.setFillColor(16, 185, 129);
    doc.roundedRect(M + 24, bottomTop + 26, 118, 34, 6, 6, "F");
    doc.setTextColor(5, 5, 5);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(
      payload.mode === "full_receipt" ? "PAID IN FULL" : "ADVANCE PAID",
      M + 83,
      bottomTop + 47,
      { align: "center" }
    );

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(
      "Payment Received & Confirmed",
      M + 160,
      bottomTop + 42
    );

    doc.setTextColor(163, 163, 163);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.text(
      "This document serves as an official digital payment receipt from Tapecut Studios.",
      M + 160,
      bottomTop + 58
    );

    doc.setDrawColor(38, 38, 38);
    doc.line(M + 24, bottomTop + 82, R - 24, bottomTop + 82);

    // Structured Receipt Grid
    doc.setFontSize(8.5);
    doc.setTextColor(136, 136, 136);
    doc.setFont("helvetica", "bold");
    doc.text("PAYMENT METHOD", M + 24, bottomTop + 106);
    doc.text("REFERENCE / UTR", M + 210, bottomTop + 106);
    doc.text("SETTLEMENT DATE", M + 385, bottomTop + 106);

    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "normal");
    doc.text(`UPI (${TAPECUT_UPI_ID})`, M + 24, bottomTop + 125);
    doc.text(
      payload.utrReference?.trim() || "Verified via UPI",
      M + 210,
      bottomTop + 125
    );
    doc.text(payload.issueDate, M + 385, bottomTop + 125);

    doc.setTextColor(16, 185, 129);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(
      payload.mode === "full_receipt"
        ? "Balance Due: INR 0.00  •  Thank you for your business."
        : `Remaining Balance Due on Completion: ${formatInr(payload.remainingAmount)}`,
      M + 24,
      bottomTop + 154
    );
  } else if (qrDataUrl) {
    // High-Contrast White Box for 100% Scannable QR Code
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(M + 20, bottomTop + 20, 136, 136, 6, 6, "F");
    doc.addImage(qrDataUrl, "PNG", M + 25, bottomTop + 25, 126, 126);

    const infoX = M + 178;
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12.5);
    doc.text(
      payload.mode === "final_invoice"
        ? "Pay Final 50% Balance via UPI"
        : "Pay 50% Advance via UPI",
      infoX,
      bottomTop + 38
    );

    doc.setTextColor(156, 163, 175);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(
      "Scan this QR code with GPay, PhonePe, Paytm, or BHIM",
      infoX,
      bottomTop + 56
    );
    doc.text(
      "to pay the exact milestone amount directly.",
      infoX,
      bottomTop + 69
    );

    doc.setTextColor(136, 136, 136);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text("UPI ID:", infoX, bottomTop + 95);
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(TAPECUT_UPI_ID, infoX + 42, bottomTop + 95);

    doc.setTextColor(136, 136, 136);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text("PAYABLE:", infoX, bottomTop + 114);
    doc.setTextColor(16, 185, 129);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.text(formatInr(payload.currentAmount), infoX + 52, bottomTop + 114);

    // Clickable Mobile UPI Button inside PDF (with proper %20 encoding)
    const btnX = infoX;
    const btnY = bottomTop + 128;
    const btnW = 190;
    const btnH = 28;
    doc.setFillColor(16, 185, 129);
    doc.roundedRect(btnX, btnY, btnW, btnH, 5, 5, "F");

    doc.setTextColor(5, 5, 5);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("PAY VIA UPI APP (MOBILE)", btnX + btnW / 2, btnY + 17.5, {
      align: "center",
    });
    doc.link(btnX, btnY, btnW, btnH, { url: upiLink });
  }

  // 7. Footer
  doc.setDrawColor(38, 38, 38);
  doc.line(M, 722, R, 722);

  doc.setTextColor(136, 136, 136);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(
    "Thank you for partnering with Tapecut Studios. We appreciate your business.",
    W / 2,
    744,
    { align: "center" }
  );

  doc.setTextColor(96, 96, 96);
  doc.setFontSize(8);
  doc.text(
    `tapecut.info  •  ${TAPECUT_EMAIL}  •  UPI: ${TAPECUT_UPI_ID}`,
    W / 2,
    759,
    { align: "center" }
  );

  const prefix = receipt ? "Receipt" : "Invoice";
  const safeClient = (payload.clientName || "Client")
    .trim()
    .replace(/[^A-Za-z0-9]+/g, "_");
  doc.save(`${prefix}_${payload.invoiceNumber}_${safeClient}.pdf`);
}