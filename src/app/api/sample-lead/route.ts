import { z } from "zod";
import { after, NextResponse } from "next/server";
import { normalizeOptionalText } from "@/lib/auth/account-profile";
import { sendServerAnalyticsEvent } from "@/lib/analytics/server-events";
import { getAppUrl } from "@/lib/billing/stripe";
import { createServiceSupabaseClient } from "@/lib/db/supabase";
import { getAdminSignupRecipients, sendTransactionalEmail } from "@/lib/email/transactional";
import { checkRateLimit, getRequestIp, isSameOriginMutation, rateLimitResponse } from "@/lib/security/request";
import { describeServerError } from "@/lib/security/server-error";

export const runtime = "nodejs";

const analyticsSchema = z
  .object({
    gaClientId: z.string().min(1).max(120).optional(),
    gaSessionId: z.string().min(1).max(120).optional(),
    pagePath: z.string().min(1).max(240).optional(),
    trafficSource: z.string().min(1).max(80).optional()
  })
  .optional();

const sampleLeadSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  companyName: z.string().trim().max(140).optional(),
  phone: z.string().trim().max(40).optional(),
  source: z.string().trim().min(1).max(80).default("pdf_inspector"),
  sampleKind: z.enum(["sample_no_bleed", "sample_pdfx_ready", "user_pdf"]).default("sample_no_bleed"),
  matchedProduct: z.enum(["business_card", "postcard", "flyer", "poster", "brochure", "letterhead"]).optional(),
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

function normalizeSampleSource(source: string) {
  const clean = source
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return `sample_${clean || "pdf_inspector"}`.slice(0, 80);
}

function buildSampleFollowUpEmail(input: {
  email: string;
  fullName: string;
  matchedProduct?: string;
}) {
  const appOrigin = getAppUrl() ?? "https://trimproof.com";
  const nextPath = input.matchedProduct ? `/app?product=${encodeURIComponent(input.matchedProduct)}` : "/app";
  const signupUrl = `${appOrigin}/signup?intent=demo&next=${encodeURIComponent(nextPath)}`;
  const safeName = escapeHtml(input.fullName);
  const safeEmail = escapeHtml(input.email);
  const safeSignupUrl = escapeHtml(signupUrl);

  const text = [
    `Hi ${input.fullName},`,
    "",
    "Thanks for running a sample preflight check on Trim Proof.",
    "",
    "Trim Proof generates print-ready PDF/X-1a proofs from plain-English briefs with explicit 0.125 in BleedBox and TrimBox metadata, embedded vector fonts, CMYK ICC color profiles (SWOP v2, GRACoL2013, FOGRA39), and automated 300 DPI preflight verification.",
    "",
    `Create a free demo account to generate watermarked proofs across all 6 commercial print formats, or unlock clean PDF/X-1a downloads starting at $12: ${signupUrl}`,
    "",
    "Trim Proof"
  ].join("\n");

  return {
    to: input.email,
    subject: "Your Trim Proof sample preflight checklist & studio link",
    text,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2937">
        <h1 style="font-size:22px;margin:0 0 12px">Hi ${safeName}, thanks for trying a Trim Proof sample.</h1>
        <p>Trim Proof turns plain-English print briefs into checked PDF/X-1a proofs with explicit 0.125 in BleedBox and TrimBox metadata, embedded vector typography, CMYK ICC profiles, and 300 DPI preflight verification.</p>
        <p><a href="${safeSignupUrl}">Create your free Trim Proof account</a> to build watermarked sample proofs across flyers, posters, tri-fold brochures, business cards, postcards, and letterhead—or unlock clean production PDF/X-1a downloads starting at $12.</p>
        <p style="font-size:13px;color:#6b7280">Contact email: ${safeEmail}</p>
        <p>Trim Proof</p>
      </div>
    `
  };
}

function buildAdminSampleLeadEmail(
  input: {
    email: string;
    fullName: string;
    companyName: string | null;
    phone: string | null;
    source: string;
    sampleKind: string;
  },
  recipients: string[]
) {
  const timestamp = new Date().toISOString();
  const lines = [
    "New Trim Proof sample contact",
    `Name: ${input.fullName}`,
    `Email: ${input.email}`,
    `Company: ${input.companyName ?? "n/a"}`,
    `Phone: ${input.phone ?? "n/a"}`,
    `Sample: ${input.sampleKind}`,
    `Page source: ${input.source}`,
    `Time: ${timestamp}`
  ];

  return {
    to: recipients,
    subject: `New Trim Proof sample lead: ${input.fullName}`,
    text: lines.join("\n"),
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2937">
        <h1 style="font-size:20px;margin:0 0 12px">New Trim Proof sample contact</h1>
        <p><strong>Name:</strong> ${escapeHtml(input.fullName)}</p>
        <p><strong>Email:</strong> ${escapeHtml(input.email)}</p>
        <p><strong>Company:</strong> ${escapeHtml(input.companyName ?? "n/a")}</p>
        <p><strong>Phone:</strong> ${escapeHtml(input.phone ?? "n/a")}</p>
        <p><strong>Sample:</strong> ${escapeHtml(input.sampleKind)}</p>
        <p><strong>Page source:</strong> ${escapeHtml(input.source)}</p>
        <p><strong>Time:</strong> ${timestamp}</p>
      </div>
    `
  };
}

async function persistSampleContactDetails(
  supabase: NonNullable<ReturnType<typeof createServiceSupabaseClient>>,
  input: {
    email: string;
    fullName: string;
    companyName: string | null;
    phone: string | null;
    source: string;
    sampleKind: string;
    matchedProduct?: string;
  }
) {
  const auditAllowance = checkRateLimit({
    namespace: "sample-lead-audit",
    key: `${input.email}:${input.source}:${input.sampleKind}`,
    limit: 2,
    windowMs: 60 * 60 * 1000
  });
  if (!auditAllowance.allowed) {
    return;
  }

  const nowIso = new Date().toISOString();
  try {
    const { error: auditError } = await supabase.from("admin_audit_events").insert({
      actor: "sample_gate",
      action: "sample.contact_captured",
      target_type: "sample_lead",
      target_id: input.email,
      metadata: {
        fullName: input.fullName,
        companyName: input.companyName,
        phone: input.phone,
        source: input.source,
        sampleKind: input.sampleKind,
        matchedProduct: input.matchedProduct ?? null
      }
    });
    if (auditError) {
      console.error("Trim Proof sample contact audit write failed", {
        error: describeServerError(auditError.message)
      });
    }
  } catch (error) {
    console.error("Trim Proof sample contact audit write failed", {
      error: describeServerError(error)
    });
  }

  try {
    const noteSummary = `Sample contact (${nowIso.slice(0, 10)}): ${[
      input.fullName,
      input.companyName,
      input.phone,
      `${input.source} (${input.sampleKind})`
    ]
      .filter(Boolean)
      .join(" · ")}`;

    const { data: existing, error: readError } = await supabase
      .from("account_management")
      .select("email, status, notes")
      .eq("email", input.email)
      .maybeSingle();

    if (readError) {
      console.error("Trim Proof sample contact management lookup failed", {
        error: describeServerError(readError.message)
      });
      return;
    }

    if (!existing) {
      const { error: insertError } = await supabase.from("account_management").insert({
        email: input.email,
        status: "lead",
        notes: noteSummary,
        last_contact_at: nowIso
      });
      if (insertError) {
        console.error("Trim Proof sample contact management write failed", {
          error: describeServerError(insertError.message)
        });
      }
      return;
    }

    const existingNotes = existing.notes?.trim() ?? "";
    const marker = `${input.source} (${input.sampleKind})`;
    const nextNotes = existingNotes.includes(marker)
      ? existingNotes
      : [existingNotes, noteSummary].filter(Boolean).join("\n").slice(0, 4000);

    if (nextNotes !== existingNotes) {
      const { error: updateError } = await supabase
        .from("account_management")
        .update({ notes: nextNotes })
        .eq("email", input.email);
      if (updateError) {
        console.error("Trim Proof sample contact management update failed", {
          error: describeServerError(updateError.message)
        });
      }
    }
  } catch (error) {
    console.error("Trim Proof sample contact management write failed", {
      error: describeServerError(error)
    });
  }
}

function isAllowedSampleOrigin(request: Request) {
  if (isSameOriginMutation(request)) {
    return true;
  }
  const fetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
  if (fetchSite === "cross-site") {
    return false;
  }
  const origin = request.headers.get("origin");
  const runtimeAppUrl = process.env.APP_URL?.trim();
  if (!origin || !runtimeAppUrl) {
    return false;
  }
  try {
    return new URL(origin).origin === new URL(runtimeAppUrl).origin;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!isAllowedSampleOrigin(request)) {
    return NextResponse.json({ error: "Cross-site sample requests are not allowed." }, { status: 403 });
  }

  const ipLimit = checkRateLimit({
    namespace: "sample-lead-ip",
    key: getRequestIp(request),
    limit: 15,
    windowMs: 60 * 60 * 1000
  });
  if (!ipLimit.allowed) {
    return rateLimitResponse(ipLimit, "Too many sample requests. Try again later.");
  }

  const payload = await request.json().catch(() => undefined);
  const parsed = sampleLeadSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter your full name and a valid work email to unlock the sample preflight report." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  const fullName = parsed.data.fullName.trim();
  const companyName = normalizeOptionalText(parsed.data.companyName);
  const phone = normalizeOptionalText(parsed.data.phone);
  const signupSource = normalizeSampleSource(parsed.data.source);

  const supabase = createServiceSupabaseClient();
  let isNewSignup = true;
  if (supabase) {
    const { data, error } = await supabase
      .from("email_signups")
      .upsert({ email, source: signupSource }, { onConflict: "email", ignoreDuplicates: true })
      .select("id");
    if (error) {
      console.error("Trim Proof sample contact signup save failed", {
        error: describeServerError(error.message)
      });
      return NextResponse.json(
        { error: "Contact details could not be saved right now. Try again in a moment." },
        { status: 503 }
      );
    }
    isNewSignup = Boolean(data && data.length > 0);
    await persistSampleContactDetails(supabase, {
      email,
      fullName,
      companyName,
      phone,
      source: parsed.data.source,
      sampleKind: parsed.data.sampleKind,
      matchedProduct: parsed.data.matchedProduct
    });
  }

  const notifyLimit = checkRateLimit({
    namespace: "sample-lead-notify",
    key: email,
    limit: 1,
    windowMs: 24 * 60 * 60 * 1000
  });
  if (notifyLimit.allowed) {
    after(() =>
      notifySampleLead({
        email,
        fullName,
        companyName,
        phone,
        source: parsed.data.source,
        sampleKind: parsed.data.sampleKind,
        matchedProduct: parsed.data.matchedProduct,
        sendCustomerConfirmation: isNewSignup,
        attribution: parsed.data.analytics
      })
    );
  }

  return NextResponse.json({ ok: true, message: "Contact saved." }, { status: 202 });
}

async function notifySampleLead(input: {
  email: string;
  fullName: string;
  companyName: string | null;
  phone: string | null;
  source: string;
  sampleKind: string;
  matchedProduct?: string;
  sendCustomerConfirmation: boolean;
  attribution: z.infer<typeof analyticsSchema>;
}) {
  try {
    const confirmation = input.sendCustomerConfirmation
      ? await sendTransactionalEmail(
          buildSampleFollowUpEmail({
            email: input.email,
            fullName: input.fullName,
            matchedProduct: input.matchedProduct
          })
        )
      : ({ status: "skipped", configured: true } as const);

    const adminRecipients = getAdminSignupRecipients();
    const adminNotification = adminRecipients?.length
      ? await sendTransactionalEmail(
          buildAdminSampleLeadEmail(
            {
              email: input.email,
              fullName: input.fullName,
              companyName: input.companyName,
              phone: input.phone,
              source: input.source,
              sampleKind: input.sampleKind
            },
            adminRecipients
          )
        )
      : ({ status: "skipped", configured: false } as const);

    if (confirmation.status === "failed" || adminNotification.status === "failed") {
      console.error("Trim Proof sample contact email notification failed", {
        confirmationStatus: confirmation.status,
        confirmationReason: confirmation.status === "failed" ? describeServerError(confirmation.reason) : undefined,
        adminStatus: adminNotification.status,
        adminReason: adminNotification.status === "failed" ? describeServerError(adminNotification.reason) : undefined
      });
    }

    const analytics = await sendServerAnalyticsEvent({
      name: "generate_lead",
      clientId: input.attribution?.gaClientId,
      params: {
        source: `sample_${input.source}`,
        sample_kind: input.sampleKind,
        page_path: input.attribution?.pagePath,
        traffic_origin: input.attribution?.trafficSource,
        session_id: numericSessionId(input.attribution?.gaSessionId),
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
    console.error("Trim Proof sample contact follow-up failed", {
      error: describeServerError(error)
    });
  }
}
