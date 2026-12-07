import "server-only";

/**
 * Optional email notifications through Resend (resend.com).
 * Set RESEND_API_KEY, and optionally MAIL_FROM (a sender on a domain verified in Resend).
 * Without a key, nothing is sent and the admin panel is the only place new leads and orders show up.
 */
export async function sendMail(to: string, subject: string, text: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key || !to) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.MAIL_FROM || "Face Cutout Studio <onboarding@resend.dev>", to: [to], subject, text }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function notifyAddress(): string {
  return process.env.NOTIFY_EMAIL || "facecutoutstudio@gmail.com";
}
