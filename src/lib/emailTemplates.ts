const SITE = "https://taxihub.in";
const YELLOW = "#facc15";
const NAVY = "#0f172a";

export function escapeHtml(raw?: string | null): string {
  return (raw || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Shared branded, mobile-friendly, table-based layout (email-client safe). */
export function emailLayout(opts: {
  preheader: string;
  heading: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footnote?: string;
}): string {
  const cta =
    opts.ctaLabel && opts.ctaUrl
      ? `<tr><td align="center" style="padding:8px 0 24px;">
          <a href="${opts.ctaUrl}" style="display:inline-block;background:${YELLOW};color:${NAVY};font-weight:800;font-size:16px;text-decoration:none;padding:14px 28px;border-radius:12px;border:2px solid #eab308;">${opts.ctaLabel}</a>
        </td></tr>`
      : "";
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${opts.heading}</title></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${opts.preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:24px 12px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e2e8f0;">
<tr><td style="background:${NAVY};padding:20px 28px;">
<span style="color:${YELLOW};font-size:22px;font-weight:800;letter-spacing:0.3px;">Taxi Hub</span>
<span style="color:#94a3b8;font-size:12px;margin-left:8px;">taxihub.in</span></td></tr>
<tr><td style="height:4px;background:${YELLOW};line-height:4px;font-size:0;">&nbsp;</td></tr>
<tr><td style="padding:28px 28px 8px;color:${NAVY};">
<h1 style="margin:0 0 14px;font-size:22px;line-height:1.3;color:${NAVY};">${opts.heading}</h1>
<div style="font-size:15px;line-height:1.7;color:#334155;">${opts.bodyHtml}</div></td></tr>
<tr><td style="padding:18px 28px 0;"><table role="presentation" width="100%">${cta}</table></td></tr>
<tr><td style="padding:0 28px 28px;font-size:12px;line-height:1.6;color:#64748b;">
${opts.footnote ? `<p style="margin:0 0 10px;">${opts.footnote}</p>` : ""}
<p style="margin:0;">— Ayush Thakur, Founder, Taxi Hub<br>Himachal Pradesh, India · <a href="${SITE}" style="color:#a16207;">taxihub.in</a></p>
</td></tr></table></td></tr></table></body></html>`;
}

export function welcomeEmail(name?: string): { subject: string; html: string; text: string } {
  const safeName = escapeHtml((name || "").trim().slice(0, 100)) || "there";
  const html = emailLayout({
    preheader: "Your Taxi Hub account is ready. Find verified taxi drivers across Himachal.",
    heading: `Welcome to Taxi Hub, ${safeName}!`,
    bodyHtml: `<p style="margin:0 0 12px;">Your account on <strong>taxihub.in</strong> is ready.</p>
<p style="margin:0 0 12px;">Taxi Hub connects passengers directly with verified local taxi drivers across Himachal Pradesh, Chandigarh and beyond. Call or WhatsApp the driver yourself, with <strong>0% commission</strong> and no hidden charges.</p>
<p style="margin:0;">Browse drivers or check today's one-way and return cabs to get started.</p>`,
    ctaLabel: "Explore Taxi Drivers",
    ctaUrl: `${SITE}/drivers`,
    footnote: `Looking for a return or one-way ride? <a href="${SITE}/daily-cabs" style="color:#a16207;">See today's Daily Cabs</a>.`,
  });
  const text = `Welcome to Taxi Hub, ${(name || "there").trim()}!\n\nYour account on taxihub.in is ready. Browse verified drivers: ${SITE}/drivers\nDaily one-way/return cabs: ${SITE}/daily-cabs\n\n- Ayush Thakur, Founder, Taxi Hub`;
  return { subject: "Welcome to Taxi Hub (taxihub.in)", html, text };
}

/** Supabase Go-template variables are kept literal for pasting into the dashboard. */
export const SUPABASE_RESET_PASSWORD_HTML = emailLayout({
  preheader: "Reset your Taxi Hub password.",
  heading: "Reset your password",
  bodyHtml: `<p style="margin:0 0 12px;">We received a request to reset the password for your Taxi Hub account.</p>
<p style="margin:0;">Tap the button below to choose a new password. This link expires shortly for your security.</p>`,
  ctaLabel: "Reset Password",
  ctaUrl: "{{ .ConfirmationURL }}",
  footnote:
    "If you did not request this, you can safely ignore this email; your password will not change. Button not working? Copy this link: {{ .ConfirmationURL }}",
});

export const SUPABASE_CONFIRM_SIGNUP_HTML = emailLayout({
  preheader: "Confirm your email to activate your Taxi Hub account.",
  heading: "Confirm your email",
  bodyHtml: `<p style="margin:0 0 12px;">Thanks for joining <strong>Taxi Hub</strong>, Himachal's direct taxi directory.</p>
<p style="margin:0;">Please confirm your email address to activate your account.</p>`,
  ctaLabel: "Confirm Email",
  ctaUrl: "{{ .ConfirmationURL }}",
  footnote:
    "If you did not create a Taxi Hub account, you can ignore this email. Button not working? Copy this link: {{ .ConfirmationURL }}",
});
