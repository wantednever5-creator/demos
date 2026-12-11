// src/app/api/invoice-auth/route.ts
import { NextResponse } from "next/server";
import {
  INVOICE_COOKIE_NAME,
  createSessionToken,
  verifyServerPassword,
} from "@/lib/invoiceAuth";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { password?: string };
    const password = body?.password ?? "";

    if (!verifyServerPassword(password)) {
      return NextResponse.json(
        { ok: false, error: "Access denied. Invalid password." },
        { status: 401 }
      );
    }

    const token = createSessionToken();
    const res = NextResponse.json({ ok: true });
    res.cookies.set(INVOICE_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 8 * 60 * 60,
    });
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(INVOICE_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return res;
}