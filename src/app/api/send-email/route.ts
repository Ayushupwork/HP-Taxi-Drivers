import { NextResponse } from "next/server";

const SUPER_ADMIN_ALERT_EMAIL = "ayushupwork09@gmail.com";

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
    const recipient = payload.to?.trim();
    if (!recipient) return null;
    const name = payload.driverName?.trim() || "Driver";
    return {
      to: recipient,
      subject: "Welcome to HP Taxi Drivers (hptaxidriver.com)",
      html: `
        <div style="font-family: sans-serif; color: #0f172a; line-height: 1.6; max-width: 560px;">
          <h2 style="margin-bottom: 8px;">Welcome to HP Taxi Drivers, ${name}!</h2>
          <p>Your free Driver Account on <strong>hptaxidriver.com</strong> is ready.</p>
          <p>Next step: complete your yellow-plate commercial taxi profile from your Driver Dashboard so passengers across Himachal Pradesh can call or WhatsApp you directly with <strong>0% commission</strong>.</p>
          <p style="margin-top: 18px; color: #475569; font-size: 13px;">— Ayush Thakur, Founder • HP Taxi Drivers</p>
        </div>
      `,
    };
  }

  if (payload.type === "admin_new_driver") {
    const plate = (payload.taxiNumber || "").toUpperCase();
    const name = payload.driverName?.trim() || "Unnamed Driver";
    return {
      to: SUPER_ADMIN_ALERT_EMAIL,
      subject: `[HP Taxi Admin] New Driver Application: ${name} (${plate})`,
      html: `
        <div style="font-family: sans-serif; color: #0f172a; line-height: 1.6; max-width: 560px;">
          <h2 style="margin-bottom: 8px;">New Driver Registration Submitted</h2>
          <ul style="padding-left: 18px;">
            <li><strong>Name:</strong> ${name}</li>
            <li><strong>Yellow Plate:</strong> ${plate}</li>
            <li><strong>District:</strong> ${payload.district || "—"}</li>
            <li><strong>Phone:</strong> +91-${payload.phone || "—"}</li>
            <li><strong>Email:</strong> ${payload.driverEmail || "N/A"}</li>
          </ul>
          <p>Open <strong>hptaxidriver.com/admin</strong> to inspect the uploaded profile &amp; car front photos and approve or reject this listing.</p>
        </div>
      `,
    };
  }

  if (payload.type === "status_update") {
    const recipient = payload.to?.trim();
    if (!recipient) return null;
    const name = payload.driverName?.trim() || "Driver";
    const plate = (payload.taxiNumber || "").toUpperCase();

    if (payload.status === "verified") {
      return {
        to: recipient,
        subject: `Approved! Your Taxi (${plate}) is Live on hptaxidriver.com`,
        html: `
          <div style="font-family: sans-serif; color: #0f172a; line-height: 1.6; max-width: 560px;">
            <h2 style="color: #15803d; margin-bottom: 8px;">Your Taxi Profile is Now LIVE!</h2>
            <p>Namaste ${name} ji, your commercial yellow-plate taxi (<strong>${plate}</strong>) has been verified and published on <strong>hptaxidriver.com</strong>.</p>
            <p>Passengers can now call and WhatsApp you directly with 0% commission. You can update your photos or phone number anytime in your Driver Dashboard.</p>
          </div>
        `,
      };
    }

    if (payload.status === "rejected") {
      return {
        to: recipient,
        subject: `Action Needed: Re-upload Clear Yellow-Plate Photo (${plate})`,
        html: `
          <div style="font-family: sans-serif; color: #0f172a; line-height: 1.6; max-width: 560px;">
            <h2 style="color: #b91c1c; margin-bottom: 8px;">Clear Yellow-Plate Photo Required</h2>
            <p>Namaste ${name} ji, we reviewed your taxi application (<strong>${plate}</strong>) on <strong>hptaxidriver.com</strong>, but the yellow commercial number plate was not clearly visible in the uploaded photos.</p>
            <p>Please sign in to your Driver Dashboard and re-upload clear front and back yellow-plate photos so we can approve your listing right away.</p>
          </div>
        `,
      };
    }

    return {
      to: recipient,
      subject: `Taxi Profile Moved to Pending Review (${plate})`,
      html: `
        <div style="font-family: sans-serif; color: #0f172a; line-height: 1.6; max-width: 560px;">
          <h2>Application Under Pending Review</h2>
          <p>Namaste ${name} ji, your taxi profile (<strong>${plate}</strong>) is currently queued for verification on <strong>hptaxidriver.com</strong>.</p>
        </div>
      `,
    };
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as EmailNotificationPayload;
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
      "HP Taxi Drivers <noreply@hptaxidriver.com>";

    // Safe no-op stub when RESEND_API_KEY is not configured yet
    if (!resendApiKey) {
      console.info(
        `[send-email stub] RESEND_API_KEY not configured — skipped live email for type="${body.type}" to="${message.to}"`
      );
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
      message?: string;
    };

    if (!res.ok) {
      return NextResponse.json(
        {
          ok: false,
          mode: "resend",
          error: data.message || "Resend API returned an error.",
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
