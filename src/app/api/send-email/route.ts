import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const SUPER_ADMIN_ALERT_EMAIL = "ayushupwork09@gmail.com";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function escapeHtml(raw?: string | null): string {
  return (raw || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin") || "";
  const host = request.headers.get("host") || "";
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    if (host && parsed.host === host) return true;
    return (
      parsed.hostname === "hptaxihub.com" ||
      parsed.hostname === "www.hptaxihub.com" ||
      (process.env.NODE_ENV !== "production" &&
        (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1"))
    );
  } catch {
    return false;
  }
}

async function resolveCallerEmail(request: Request): Promise<string | null> {
  const authHeader = request.headers.get("authorization") || "";
  const accessToken = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";
  if (!accessToken) return null;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    "";
  if (!supabaseUrl || !key) return null;

  const client = createClient(supabaseUrl, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await client.auth.getUser(accessToken);
  if (error || !data?.user?.email) return null;
  return data.user.email.trim().toLowerCase();
}

export type EmailNotificationPayload =
  | {
      type: "welcome";
      to: string;
      driverName?: string;
    }
  | {
      type: "admin_new_driver";
      driverName: string;
      taxiNumber: string;
      district: string;
      phone: string;
      driverEmail?: string;
    }
  | {
      type: "status_update";
      to: string;
      driverName: string;
      taxiNumber: string;
      status: "verified" | "rejected" | "pending_verification";
    };

function buildEmailContent(payload: EmailNotificationPayload): {
  to: string;
  subject: string;
  html: string;
} | null {
  if (payload.type === "welcome") {
    const recipient = (payload.to || "").trim().slice(0, 254);
    if (!EMAIL_REGEX.test(recipient)) return null;
    const rawName = (payload.driverName || "Driver").trim().slice(0, 100);
    const safeName = escapeHtml(rawName);
    return {
      to: recipient,
      subject: "Welcome to HP Taxi Hub (hptaxihub.com)",
      html: `
        <div style="font-family: sans-serif; color: #0f172a; line-height: 1.6; max-width: 560px;">
          <h2 style="margin-bottom: 8px;">Welcome to HP Taxi Hub, ${safeName}!</h2>
          <p>Your Driver Account on <strong>hptaxihub.com</strong> is ready under our introductory launch offer.</p>
          <p>Next step: complete your yellow-plate commercial taxi profile from your Driver Dashboard so passengers across Himachal Pradesh can call or WhatsApp you directly with <strong>0% commission</strong>.</p>
          <p style="margin-top: 18px; color: #475569; font-size: 13px;">— Ayush Thakur, Founder • HP Taxi Hub</p>
        </div>
      `,
    };
  }

  if (payload.type === "admin_new_driver") {
    const rawPlate = (payload.taxiNumber || "").trim().toUpperCase().slice(0, 24);
    const rawName = (payload.driverName || "Unnamed Driver").trim().slice(0, 100);
    const safePlate = escapeHtml(rawPlate);
    const safeName = escapeHtml(rawName);
    const safeDistrict = escapeHtml((payload.district || "—").trim().slice(0, 60));
    const safePhone = escapeHtml((payload.phone || "—").trim().slice(0, 20));
    const safeEmail = escapeHtml((payload.driverEmail || "N/A").trim().slice(0, 254));
    return {
      to: SUPER_ADMIN_ALERT_EMAIL,
      subject: `[HP Taxi Hub Admin] New Driver Application: ${rawName} (${rawPlate})`,
      html: `
        <div style="font-family: sans-serif; color: #0f172a; line-height: 1.6; max-width: 560px;">
          <h2 style="margin-bottom: 8px;">New Driver Registration Submitted</h2>
          <ul style="padding-left: 18px;">
            <li><strong>Name:</strong> ${safeName}</li>
            <li><strong>Yellow Plate:</strong> ${safePlate}</li>
            <li><strong>District:</strong> ${safeDistrict}</li>
            <li><strong>Phone:</strong> +91-${safePhone}</li>
            <li><strong>Email:</strong> ${safeEmail}</li>
          </ul>
          <p>Open <strong>hptaxihub.com/admin</strong> to inspect the uploaded profile &amp; car front photos and approve or reject this listing.</p>
        </div>
      `,
    };
  }

  if (payload.type === "status_update") {
    const recipient = (payload.to || "").trim().slice(0, 254);
    if (!EMAIL_REGEX.test(recipient)) return null;
    const rawName = (payload.driverName || "Driver").trim().slice(0, 100);
    const rawPlate = (payload.taxiNumber || "").trim().toUpperCase().slice(0, 24);
    const safeName = escapeHtml(rawName);
    const safePlate = escapeHtml(rawPlate);

    if (payload.status === "verified") {
      return {
        to: recipient,
        subject: `Approved! Your Taxi (${rawPlate}) is Live on hptaxihub.com`,
        html: `
          <div style="font-family: sans-serif; color: #0f172a; line-height: 1.6; max-width: 560px;">
            <h2 style="color: #15803d; margin-bottom: 8px;">Your Taxi Profile is Now LIVE!</h2>
            <p>Namaste ${safeName} ji, your commercial yellow-plate taxi (<strong>${safePlate}</strong>) has been verified and published on <strong>hptaxihub.com</strong>.</p>
            <p>Passengers can now call and WhatsApp you directly with 0% commission. You can update your photos or phone number anytime in your Driver Dashboard.</p>
          </div>
        `,
      };
    }

    if (payload.status === "rejected") {
      return {
        to: recipient,
        subject: `Action Needed: Re-upload Clear Yellow-Plate Photo (${rawPlate})`,
        html: `
          <div style="font-family: sans-serif; color: #0f172a; line-height: 1.6; max-width: 560px;">
            <h2 style="color: #b91c1c; margin-bottom: 8px;">Clear Yellow-Plate Photo Required</h2>
            <p>Namaste ${safeName} ji, we reviewed your taxi application (<strong>${safePlate}</strong>) on <strong>hptaxihub.com</strong>, but the yellow commercial number plate was not clearly visible in the uploaded photos.</p>
            <p>Please sign in to your Driver Dashboard and re-upload clear front and back yellow-plate photos so we can approve your listing right away.</p>
          </div>
        `,
      };
    }

    return {
      to: recipient,
      subject: `Taxi Profile Moved to Pending Review (${rawPlate})`,
      html: `
        <div style="font-family: sans-serif; color: #0f172a; line-height: 1.6; max-width: 560px;">
          <h2>Application Under Pending Review</h2>
          <p>Namaste ${safeName} ji, your taxi profile (<strong>${safePlate}</strong>) is currently queued for verification on <strong>hptaxihub.com</strong>.</p>
        </div>
      `,
    };
  }

  return null;
}

export async function POST(request: Request) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json(
        { ok: false, error: "Forbidden origin." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as EmailNotificationPayload;

    // Enforce authorization per email event type to prevent open-relay abuse
    const callerEmail = await resolveCallerEmail(request);
    if (body.type === "status_update") {
      if (!callerEmail || callerEmail !== SUPER_ADMIN_ALERT_EMAIL) {
        return NextResponse.json(
          { ok: false, error: "Forbidden: Super Admin authorization required." },
          { status: 403 }
        );
      }
    } else if (body.type === "admin_new_driver") {
      if (!callerEmail) {
        return NextResponse.json(
          { ok: false, error: "Unauthorized." },
          { status: 401 }
        );
      }
    } else if (body.type === "welcome") {
      if (callerEmail && callerEmail !== (body.to || "").trim().toLowerCase()) {
        return NextResponse.json(
          { ok: false, error: "Forbidden recipient." },
          { status: 403 }
        );
      }
    }

    const message = buildEmailContent(body);

    if (!message) {
      return NextResponse.json(
        { ok: false, error: "Invalid email payload or missing recipient." },
        { status: 400 }
      );
    }

    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const fromAddress =
      process.env.RESEND_FROM_EMAIL?.trim() ||
      "HP Taxi Hub <noreply@hptaxihub.com>";

    // Safe no-op stub when RESEND_API_KEY is not configured yet
    if (!resendApiKey) {
      return NextResponse.json({
        ok: true,
        queued: false,
        mode: "stub",
        event: body.type,
      });
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [message.to],
        subject: message.subject,
        html: message.html,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      id?: string;
    };

    if (!res.ok) {
      return NextResponse.json(
        {
          ok: false,
          mode: "resend",
          error: "Email delivery service returned an error.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      queued: true,
      mode: "resend",
      id: data.id || null,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Malformed request payload." },
      { status: 400 }
    );
  }
}
