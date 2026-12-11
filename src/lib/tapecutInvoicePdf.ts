// src/lib/tapecutInvoicePdf.ts
import { jsPDF } from "jspdf";
import QRCode from "qrcode";

export const TAPECUT_UPI_ID = "manasnegi261-2@oksbi";
export const TAPECUT_NOTIFY_EMAIL = "workplace4568@gmail.com";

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

export interface TapecutInvoicePayload {
  invoiceNumber: string;
  issueDate: string;
  clientName: string;
  clientEmail: string;
  serviceLabel: string;
  serviceSubtitle: string;
  totalAmount: number;
  payableAmount: number;
  remainingAmount: number;
  phase: "advance" | "final";
}

export function formatInr(amount: number): string {
  const hasDecimals = !Number.isInteger(amount);
  return `INR ${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: hasDecimals ? 2 : 2,
  })}`;
}

export function formatRupeeSymbol(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function buildUpiDeepLink(params: {
  amount: number;
  invoiceNumber: string;
  phase: "advance" | "final";
}): string {
  const cleanAmount = Number.isInteger(params.amount)
    ? String(params.amount)
    : params.amount.toFixed(2);
  const phaseTag =
    params.phase === "final" ? "Final 50pct Balance" : "50pct Advance";
  // Keep note strictly alphanumeric + spaces for maximum UPI app compatibility
  const cleanInvoice = params.invoiceNumber.replace(/[^A-Za-z0-9]/g, "");
  const note = `Tapecut ${cleanInvoice} ${phaseTag}`;

  const query = new URLSearchParams({
    pa: TAPECUT_UPI_ID,
    pn: "Tapecut Studios",
    am: cleanAmount,
    cu: "INR",
    tn: note,
  });

  return `upi://pay?${query.toString()}`;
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

export async function downloadTapecutInvoicePdf(
  payload: TapecutInvoicePayload
): Promise<void> {
  const upiLink = buildUpiDeepLink({
    amount: payload.payableAmount,
    invoiceNumber: payload.invoiceNumber,
    phase: payload.phase,
  });
  const qrDataUrl = await generateUpiQrDataUrl(upiLink);

  // Letter size in points (612 x 792) matching the original Tapecut layout
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "letter",
  });

  const W = 612;
  const H = 792;
  const M = 48;
  const R = W - M; // 564

  // 1. Pitch Black Canvas (#050505) + Top Emerald Hairline (#10b981)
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
  doc.text("Delhi, India  •  tapecut.info  •  workplace4568@gmail.com", M + 40, 75);

  // Right-aligned Invoice Badge
  doc.setTextColor(16, 185, 129);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.text("INVOICE", R, 60, { align: "right" });

  doc.setTextColor(163, 163, 163);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text(
    payload.phase === "final"
      ? "PHASE 2 • FINAL 50% SETTLEMENT"
      : "PHASE 1 • 50% ADVANCE MILESTONE",
    R,
    75,
    { align: "right" }
  );

  // Header Divider
  doc.setDrawColor(38, 38, 38);
  doc.setLineWidth(1);
  doc.line(M, 102, R, 102);

  // 3. Billing Details
  doc.setTextColor(136, 136, 136);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("BILLED TO", M, 128);

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12.5);
  doc.text(payload.clientName, M, 147);

  doc.setTextColor(163, 163, 163);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(payload.clientEmail || "Client email verified on portal", M, 164);

  // Right Meta
  doc.setTextColor(136, 136, 136);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("INVOICE NUMBER", R, 128, { align: "right" });
  doc.text("DATE OF ISSUE", R, 164, { align: "right" });

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text(payload.invoiceNumber, R, 143, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(payload.issueDate, R, 179, { align: "right" });

  // 4. Scope Table
  const tableTop = 210;
  doc.setFillColor(15, 15, 15);
  doc.setDrawColor(38, 38, 38);
  doc.roundedRect(M, tableTop, R - M, 30, 4, 4, "FD");

  doc.setTextColor(136, 136, 136);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("DESCRIPTION / DELIVERABLE SCOPE", M + 14, tableTop + 18);
  doc.text("PROJECT FEE", R - 14, tableTop + 18, { align: "right" });

  // Service Line Item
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

  // 5. Payment Schedule Terms (Left) + 50/50 Totals Card (Right)
  const summaryTop = 326;

  doc.setTextColor(136, 136, 136);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("MILESTONE STRUCTURE (50 / 50)", M, summaryTop + 14);

  doc.setTextColor(163, 163, 163);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("• 50% advance initiates design & development.", M, summaryTop + 34);
  doc.text("• Remaining 50% is due upon final approval,", M, summaryTop + 50);
  doc.text("  prior to source handover & live deployment.", M, summaryTop + 64);
  doc.text("• Digital receipt emailed upon verification.", M, summaryTop + 82);

  // Right Total Card
  const cardX = 296;
  const cardW = R - cardX; // 268
  const cardH = 122;
  doc.setFillColor(15, 15, 15);
  doc.setDrawColor(38, 38, 38);
  doc.roundedRect(cardX, summaryTop, cardW, cardH, 6, 6, "FD");

  // Left emerald accent strip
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
  doc.text(
    payload.phase === "final"
      ? "Advance Already Paid (50%)"
      : "Balance Due on Completion (50%)",
    cardX + 18,
    summaryTop + 48
  );
  doc.text(formatInr(payload.remainingAmount), R - 16, summaryTop + 48, {
    align: "right",
  });

  doc.setDrawColor(38, 38, 38);
  doc.line(cardX + 16, summaryTop + 64, R - 16, summaryTop + 64);

  doc.setTextColor(16, 185, 129);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text(
    payload.phase === "final" ? "FINAL BALANCE DUE NOW" : "50% ADVANCE DUE NOW",
    cardX + 18,
    summaryTop + 86
  );

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(formatInr(payload.payableAmount), R - 16, summaryTop + 108, {
    align: "right",
  });

  // 6. UPI QR & Mobile Payment Box
  const payTop = 482;
  const payH = 176;
  doc.setFillColor(15, 15, 15);
  doc.setDrawColor(38, 38, 38);
  doc.roundedRect(M, payTop, R - M, payH, 8, 8, "FD");

  // Crisp White QR Backing for 100% Camera Scannability
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(M + 20, payTop + 20, 136, 136, 6, 6, "F");
  doc.addImage(qrDataUrl, "PNG", M + 25, payTop + 25, 126, 126);

  // Payment Instructions
  const infoX = M + 178;
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12.5);
  doc.text(
    payload.phase === "final"
      ? "Settle Final Balance via UPI"
      : "Pay 50% Advance via UPI",
    infoX,
    payTop + 38
  );

  doc.setTextColor(156, 163, 175);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    "Scan with GPay, PhonePe, Paytm, or BHIM to pay the exact",
    infoX,
    payTop + 56
  );
  doc.text(
    "amount below, or tap the button directly on your mobile device.",
    infoX,
    payTop + 69
  );

  doc.setTextColor(136, 136, 136);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("UPI ID:", infoX, payTop + 95);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text(TAPECUT_UPI_ID, infoX + 42, payTop + 95);

  doc.setTextColor(136, 136, 136);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("PAYABLE:", infoX, payTop + 112);
  doc.setTextColor(16, 185, 129);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(formatInr(payload.payableAmount), infoX + 52, payTop + 112);

  // Clickable Mobile Payment Button inside the PDF
  const btnX = infoX;
  const btnY = payTop + 126;
  const btnW = 190;
  const btnH = 30;
  doc.setFillColor(16, 185, 129);
  doc.roundedRect(btnX, btnY, btnW, btnH, 5, 5, "F");

  doc.setTextColor(5, 5, 5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text("PAY NOW VIA UPI APP", btnX + btnW / 2, btnY + 18.5, {
    align: "center",
  });
  doc.link(btnX, btnY, btnW, btnH, { url: upiLink });

  // 7. Footer
  doc.setDrawColor(38, 38, 38);
  doc.line(M, 722, R, 722);

  doc.setTextColor(136, 136, 136);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(
    "Thank you for partnering with Tapecut Studios. We appreciate your trust in our craft.",
    W / 2,
    744,
    { align: "center" }
  );

  doc.setTextColor(96, 96, 96);
  doc.setFontSize(8);
  doc.text(
    `tapecut.info  •  ${TAPECUT_NOTIFY_EMAIL}  •  UPI: ${TAPECUT_UPI_ID}`,
    W / 2,
    759,
    { align: "center" }
  );

  doc.save(`Invoice_${payload.invoiceNumber}.pdf`);
}