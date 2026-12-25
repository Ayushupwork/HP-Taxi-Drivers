import type { EmailNotificationPayload } from "@/app/api/send-email/route";

/**
 * Fire-and-forget client helper for `/api/send-email`.
 * Never throws or blocks UI transitions when Resend is unconfigured.
 */
export async function triggerNotificationEmail(
  payload: EmailNotificationPayload
): Promise<void> {
  try {
    await fetch("/api/send-email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    // Non-blocking notification stub
  }
}
