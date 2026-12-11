// src/app/api/invoice-notify/route.ts
import { NextResponse } from "next/server";

const DESTINATION_EMAIL = "workplace4568@gmail.com";

interface NotifyBody {
  eventType: "email_captured" | "payment_initiated" | "utr_submitted";
  clientName: string;
  clientEmail: string;
  invoiceNumber: string;
  serviceLabel: string;
  totalAmount: number;
  payableAmount: number;
  phase: "advance" | "final";
  utr?: string;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as NotifyBody;

    if (!body?.clientEmail || !body?.invoiceNumber) {
      return NextResponse.json(
        { ok: false, error: "Missing required invoice fields" },
        { status: 400 }
      );
    }

    const brevoKey = process.env.BREVO_API_KEY;
    const senderEmail =
      process.env.BREVO_SENDER_EMAIL || "workplace4568@gmail.com";

    if (!brevoKey) {
      // No Brevo key configured yet — tell client to use instant FormSubmit fallback
      return NextResponse.json({
        ok: true,
        deliveredVia: "client_fallback",
      });
    }

    const phaseText =
      body.phase === "final" ? "Final 50% Balance" : "50% Advance";
    const subjectMap: Record<NotifyBody["eventType"], string> = {
      email_captured: `[Tapecut Invoice] Client Opened Payment — ${body.invoiceNumber} (${body.clientEmail})`,
      payment_initiated: `[Tapecut UPI] Client Clicked Pay (${phaseText}) — ${body.invoiceNumber}`,
      utr_submitted: `[Tapecut UTR Received] ${body.invoiceNumber} — UTR: ${body.utr || "Provided"}`,
    };

    const htmlContent = `
      <div style="background:#050505;color:#ffffff;font-family:Helvetica,Arial,sans-serif;padding:28px;border-radius:12px;max-width:560px;">
        <div style="color:#10b981;font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">
          TAPECUT STUDIOS // PAYMENT ALERT
        </div>
        <h2 style="margin:10px 0 18px;font-size:20px;color:#ffffff;">
          ${subjectMap[body.eventType]}
        </h2>
        <table style="width:100%;border-collapse:collapse;font-size:13px;color:#d4d4d4;">
          <tr><td style="padding:8px 0;color:#888;">Invoice ID</td><td style="padding:8px 0;text-align:right;font-weight:bold;color:#fff;">${body.invoiceNumber}</td></tr>
          <tr><td style="padding:8px 0;color:#888;">Client Name</td><td style="padding:8px 0;text-align:right;color:#fff;">${body.clientName}</td></tr>
          <tr><td style="padding:8px 0;color:#888;">Client Email</td><td style="padding:8px 0;text-align:right;color:#10b981;font-weight:bold;">${body.clientEmail}</td></tr>
          <tr><td style="padding:8px 0;color:#888;">Service</td><td style="padding:8px 0;text-align:right;color:#fff;">${body.serviceLabel}</td></tr>
          <tr><td style="padding:8px 0;color:#888;">Total Fee</td><td style="padding:8px 0;text-align:right;color:#fff;">INR ${body.totalAmount.toLocaleString("en-IN")}</td></tr>
          <tr><td style="padding:8px 0;color:#888;">Payable (${phaseText})</td><td style="padding:8px 0;text-align:right;color:#10b981;font-weight:bold;">INR ${body.payableAmount.toLocaleString("en-IN")}</td></tr>
          ${
            body.utr
              ? `<tr><td style="padding:8px 0;color:#888;">UPI Reference / UTR</td><td style="padding:8px 0;text-align:right;color:#fbbf24;font-weight:bold;">${body.utr}</td></tr>`
              : ""
          }
        </table>
      </div>
    `;

    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": brevoKey,
      },
      body: JSON.stringify({
        sender: { name: "Tapecut Studios Billing", email: senderEmail },
        to: [{ email: DESTINATION_EMAIL, name: "Tapecut Studios" }],
        replyTo: { email: body.clientEmail, name: body.clientName },
        subject: subjectMap[body.eventType],
        htmlContent,
      }),
    });

    if (!res.ok) {
      return NextResponse.json({
        ok: true,
        deliveredVia: "client_fallback",
      });
    }

    return NextResponse.json({ ok: true, deliveredVia: "brevo" });
  } catch {
    return NextResponse.json({
      ok: true,
      deliveredVia: "client_fallback",
    });
  }
}