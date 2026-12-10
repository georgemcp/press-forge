import { z } from "zod";
import { after, NextResponse } from "next/server";
import { createServiceSupabaseClient } from "@/lib/db/supabase";
import { sendServerAnalyticsEvent } from "@/lib/analytics/server-events";
import { getAppUrl } from "@/lib/billing/stripe";
import { getAdminSignupRecipients, sendTransactionalEmail } from "@/lib/email/transactional";
import {
  hasTriggeredHoneypot,
  isBotDisposableEmailDomain,
  verifyTurnstileIfConfigured
} from "@/lib/security/bot-defense";
import { checkDistributedRateLimit, getRequestIp, rateLimitResponse } from "@/lib/security/request";
import { describeServerError } from "@/lib/security/server-error";

const analyticsSchema = z
  .object({
    gaClientId: z.string().min(1).max(120).optional(),
    gaSessionId: z.string().min(1).max(120).optional(),
    pagePath: z.string().min(1).max(240).optional(),
    trafficSource: z.string().min(1).max(80).optional()
  })
  .optional();

const emailSignupSchema = z.object({
  email: z.string().email(),
  source: z.string().min(1).max(80).default("unknown"),
  analytics: analyticsSchema
});

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function numericSessionId(value?: string) {
  const sessionId = Number(value);
  return Number.isFinite(sessionId) && sessionId > 0 ? sessionId : undefined;
}

function confirmationEmail(email: string) {
  const safeEmail = escapeHtml(email);
  const signupUrl = `${getAppUrl() ?? "https://trimproof.com"}/signup`;
  const safeSignupUrl = escapeHtml(signupUrl);
  const text = [
    "You're on the Trim Proof product updates list.",
    "",
    "Trim Proof turns plain-English print briefs into checked PDF/X-1a proofs with 0.125 in bleed, crop marks, embedded vector text, CMYK output profiles, 300 DPI checks, and preflight validation.",
    "",
    `Create a free account at ${signupUrl} to run a watermarked demo proof, or unlock clean production PDF/X exports starting at $12.`,
    "",
    "Trim Proof"
  ].join("\n");

  return {
    to: email,
    subject: "You're on the Trim Proof updates list",
    text,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2937">
        <h1 style="font-size:22px;margin:0 0 12px">You're on the Trim Proof updates list.</h1>
        <p>Trim Proof turns plain-English print briefs into checked PDF/X-1a proofs with 0.125 in bleed, crop marks, embedded vector text, CMYK output profiles, 300 DPI checks, and preflight validation.</p>
        <p><a href="${safeSignupUrl}">Create a free account</a> to run a watermarked demo proof, or unlock clean production PDF/X exports starting at $12.</p>
        <p style="font-size:13px;color:#6b7280">Signup email: ${safeEmail}</p>
        <p>Trim Proof</p>
      </div>
    `
  };
}

function adminNotificationEmail(email: string, source: string, recipients: string[]) {
  const timestamp = new Date().toISOString();
  const text = [`New Trim Proof signup`, `Email: ${email}`, `Source: ${source}`, `Time: ${timestamp}`].join("\n");

  return {
    to: recipients,
    subject: "New Trim Proof launch signup",
    text,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2937">
        <h1 style="font-size:20px;margin:0 0 12px">New Trim Proof signup</h1>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Source:</strong> ${escapeHtml(source)}</p>
        <p><strong>Time:</strong> ${timestamp}</p>
      </div>
    `
  };
}

export async function POST(request: Request) {
  const requestIp = getRequestIp(request);
  const ipLimit = await checkDistributedRateLimit({
    namespace: "email-signup-ip",
    key: requestIp,
    limit: 5,
    windowMs: 60 * 60 * 1000
  });
  if (!ipLimit.allowed) {
    return rateLimitResponse(ipLimit, "Too many signup requests. Try again later.");
  }

  const payload = await request.json().catch(() => undefined);
  if (hasTriggeredHoneypot(payload)) {
    return NextResponse.json({ error: "Invalid email signup payload." }, { status: 400 });
  }
  const rawTurnstile =
    payload && typeof payload === "object"
      ? String((payload as Record<string, unknown>).turnstileToken ?? "")
      : "";
  const turnstile = await verifyTurnstileIfConfigured(rawTurnstile || undefined, requestIp);
  if (!turnstile.ok) {
    return NextResponse.json({ error: "Complete the security check and try again." }, { status: 400 });
  }
  const parsed = emailSignupSchema.safeParse(payload);
  if (!parsed.success || isBotDisposableEmailDomain(parsed.data.email)) {
    return NextResponse.json({ error: "Invalid email signup payload." }, { status: 400 });
  }

  const email = parsed.data.email.trim().toLowerCase();
  const emailLimit = await checkDistributedRateLimit({
    namespace: "email-signup-address",
    key: email,
    limit: 1,
    windowMs: 24 * 60 * 60 * 1000
  });
  if (!emailLimit.allowed) {
    return rateLimitResponse(emailLimit, "This email was already submitted recently.");
  }

  const supabase = createServiceSupabaseClient();
  let isNewSignup = true;
  if (supabase) {
    // One conditional insert for every address, so a new and a known address cost the same database round trip.
    // ignoreDuplicates returns a row only when this call created it.
    const { data, error } = await supabase
      .from("email_signups")
      .upsert({ email, source: parsed.data.source }, { onConflict: "email", ignoreDuplicates: true })
      .select("id");
    if (error) {
      return NextResponse.json({ error: "Signup could not be saved." }, { status: 503 });
    }
    isNewSignup = Boolean(data && data.length > 0);
  }

  // Same status and body whether or not the address was already on the list; the emails and the analytics
  // event go out after the response so the work they add does not show up in the timing.
  if (isNewSignup) {
    after(() => notifyNewSignup(email, parsed.data.source, parsed.data.analytics));
  }
  return NextResponse.json({ ok: true, message: "Thanks. You're on the list." }, { status: 202 });
}

async function notifyNewSignup(email: string, source: string, attribution: z.infer<typeof analyticsSchema>) {
  try {
    const confirmation = await sendTransactionalEmail(confirmationEmail(email));
    const adminRecipients = getAdminSignupRecipients();
    const adminNotification = adminRecipients?.length
      ? await sendTransactionalEmail(adminNotificationEmail(email, source, adminRecipients))
      : {
          status: "skipped" as const,
          configured: false,
          reason: "Admin notification recipient is not configured."
        };

    if (confirmation.status === "failed" || adminNotification.status === "failed") {
      console.error("Trim Proof email signup notification failed", {
        confirmationStatus: confirmation.status,
        confirmationProvider: confirmation.provider,
        confirmationReason: confirmation.status === "failed" ? describeServerError(confirmation.reason) : undefined,
        adminStatus: adminNotification.status,
        adminProvider: adminNotification.provider,
        adminReason: adminNotification.status === "failed" ? describeServerError(adminNotification.reason) : undefined
      });
    }

    const analytics = await sendServerAnalyticsEvent({
      name: "generate_lead",
      clientId: attribution?.gaClientId,
      params: {
        source,
        page_path: attribution?.pagePath,
        traffic_origin: attribution?.trafficSource,
        session_id: numericSessionId(attribution?.gaSessionId),
        currency: "USD",
        value: 0
      }
    });
    if (analytics.status === "failed") {
      console.error("Trim Proof server analytics event failed", {
        event: "generate_lead",
        provider: analytics.provider,
        reason: describeServerError(analytics.reason)
      });
    }
  } catch (error) {
    console.error("Trim Proof email signup follow-up failed", { error: describeServerError(error) });
  }
}
