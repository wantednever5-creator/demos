// src/lib/invoiceAuth.ts
import crypto from "crypto";
import { cookies } from "next/headers";

export const INVOICE_COOKIE_NAME = "tc_inv_vault";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

function getServerPassword(): string {
  // Set INVOICE_PASSWORD in Vercel Environment Variables to change anytime without editing code
  return process.env.INVOICE_PASSWORD || "Onegame@1503S";
}

function getSigningSecret(): string {
  if (process.env.INVOICE_SESSION_SECRET) {
    return process.env.INVOICE_SESSION_SECRET;
  }
  return crypto
    .createHash("sha256")
    .update(`${getServerPassword()}::tapecut-invoice-vault-v2`)
    .digest("hex");
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash("sha256").update(value).digest();
}

export function verifyServerPassword(candidate: string): boolean {
  if (!candidate || typeof candidate !== "string") return false;
  return crypto.timingSafeEqual(
    sha256Buffer(candidate),
    sha256Buffer(getServerPassword())
  );
}

export function createSessionToken(): string {
  const expiresAt = String(Date.now() + SESSION_TTL_MS);
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(expiresAt)
    .digest("hex");
  return `${expiresAt}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [expiresAt, providedSig] = parts;
  const expiryMs = Number(expiresAt);
  if (!Number.isFinite(expiryMs) || Date.now() > expiryMs) return false;

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(expiresAt)
    .digest("hex");

  return crypto.timingSafeEqual(
    sha256Buffer(providedSig),
    sha256Buffer(expectedSig)
  );
}

export async function isInvoiceSessionValid(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(INVOICE_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}