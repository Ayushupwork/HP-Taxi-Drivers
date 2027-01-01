import type { EmailNotificationPayload } from "@/app/api/send-email/route";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

/**
 * Fire-and-forget client helper for `/api/send-email`.
 * Automatically attaches the caller's Supabase Bearer token when available
 * and never throws or blocks UI transitions when Resend is unconfigured.
 */
export async function triggerNotificationEmail(
  payload: EmailNotificationPayload
): Promise<void> {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (isSupabaseConfigured) {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    await fetch("/api/send-email", {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
  } catch {
    // Non-blocking notification stub
  }
}

/**
 * Fire-and-forget welcome email via `/api/emails/welcome`.
 * Never throws and never blocks signup.
 */
export function sendWelcomeEmail(to: string, name?: string): void {
  try {
    void fetch("/api/emails/welcome", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to, name }),
    }).catch(() => {});
  } catch {
    // ignore
  }
}
