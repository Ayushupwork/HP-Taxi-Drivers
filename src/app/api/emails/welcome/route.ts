import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendEmail } from "@/lib/email";
import { welcomeEmail } from "@/lib/emailTemplates";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_IP = 10;
const hits = new Map<string, number[]>();
const sentTo = new Map<string, number>();

function rateLimited(ip: string, recipient: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  const last = sentTo.get(recipient);
  if (last && now - last < WINDOW_MS) return true;
  return recent.length > MAX_PER_IP;
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin") || "";
  if (!origin) return true;
  try {
    const { host, hostname } = new URL(origin);
    return (
      host === request.headers.get("host") ||
      hostname === "taxihub.in" ||
      hostname === "www.taxihub.in" ||
      (process.env.NODE_ENV !== "production" && (hostname === "localhost" || hostname === "127.0.0.1"))
    );
  } catch {
    return false;
  }
}

async function callerEmail(request: Request): Promise<string | null> {
  const auth = request.headers.get("authorization") || "";
  const token = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!token || !url || !key) return null;
  const sb = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data, error } = await sb.auth.getUser(token);
  return error || !data.user?.email ? null : data.user.email.toLowerCase();
}

export async function POST(request: Request) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden origin." }, { status: 403 });
  }

  let body: { to?: string; name?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  const to = (body.to || "").trim().toLowerCase().slice(0, 254);
  if (!EMAIL_REGEX.test(to)) {
    return NextResponse.json({ ok: false, error: "Invalid recipient." }, { status: 400 });
  }

  // If the caller has a session, it must match the recipient.
  const caller = await callerEmail(request);
  if (caller && caller !== to) {
    return NextResponse.json({ ok: false, error: "Forbidden recipient." }, { status: 403 });
  }

  const ip = (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  if (rateLimited(ip, to)) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
  }
  sentTo.set(to, Date.now());

  const { subject, html, text } = welcomeEmail(body.name);
  const result = await sendEmail({ to, subject, html, text });

  // Email is best-effort: never surface a 5xx that could confuse the signup flow.
  return NextResponse.json({ ok: result.ok, skipped: !result.ok && !!result.skipped });
}
