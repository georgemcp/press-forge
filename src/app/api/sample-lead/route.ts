import { z } from "zod";
import { after, NextResponse } from "next/server";
import { normalizeOptionalText } from "@/lib/auth/account-profile";
import { sendServerAnalyticsEvent } from "@/lib/analytics/server-events";
import { getAppUrl } from "@/lib/billing/stripe";
import { createServiceSupabaseClient } from "@/lib/db/supabase";
import { getAdminSignupRecipients, sendTransactionalEmail } from "@/lib/email/transactional";
import { PRODUCT_TYPES } from "@/lib/print/constants";
import {
  hasTriggeredHoneypot,
  isGibberishBotSignupProfile,
  verifyTurnstileIfConfigured
} from "@/lib/security/bot-defense";
import {
  checkDistributedRateLimit,
  checkRateLimit,
  getRequestIp,
  isSameOriginMutation,
  rateLimitResponse
} from "@/lib/security/request";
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

const inspectionSummarySchema = z
  .object({
    fileName: z.string().trim().max(180).optional(),
    trimSizeLabel: z.string().trim().max(80).optional(),
    issueCount: z.number().int().min(0).max(20).optional(),
    failedCount: z.number().int().min(0).max(20).optional(),
    checks: z
      .array(
        z.object({
          label: z.string().trim().max(100),
          status: z.enum(["passed", "needs_attention", "failed"]),
          summary: z.string().trim().max(320)
        })
      )
      .max(8)
      .optional()
  })
  .optional();

const sampleLeadSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  companyName: z.string().trim().max(140).optional(),
  phone: z.string().trim().max(40).optional(),
  source: z.string().trim().min(1).max(80).default("pdf_inspector"),
  sampleKind: z.enum(["sample_no_bleed", "sample_pdfx_ready", "user_pdf"]).default("sample_no_bleed"),
  matchedProduct: z.enum(PRODUCT_TYPES).optional(),
  inspectionSummary: inspectionSummarySchema,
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
  inspectionSummary?: z.infer<typeof inspectionSummarySchema>;
}) {
  const appOrigin = getAppUrl() ?? "https://trimproof.com";
  const nextPath = input.matchedProduct ? `/app?product=${encodeURIComponent(input.matchedProduct)}` : "/app";
  const fixPath = input.matchedProduct
    ? `/app?tab=fix_pdf&product=${encodeURIComponent(input.matchedProduct)}`
    : "/app?tab=fix_pdf";
  const studioUrl = `${appOrigin}${nextPath}`;
  const fixUrl = `${appOrigin}${fixPath}`;
  const signupUrl = `${appOrigin}/signup?intent=demo&next=${encodeURIComponent(nextPath)}`;
  const safeName = escapeHtml(input.fullName);
  const safeEmail = escapeHtml(input.email);
  const safeSignupUrl = escapeHtml(signupUrl);
  const safeStudioUrl = escapeHtml(studioUrl);
  const safeFixUrl = escapeHtml(fixUrl);

  const summary = input.inspectionSummary;
  const checkRows =
    summary?.checks && summary.checks.length > 0
      ? summary.checks
      : [
          {
            label: "1. TrimBox & Page Geometry",
            status: "needs_attention" as const,
            summary: "Set explicit /TrimBox matching finished cut size (e.g. 3.5 x 2.0 in card, 6 x 4 in postcard, 8.5 x 11 in flyer)."
          },
          {
            label: "2. BleedBox & +0.125 in Bleed Margin",
            status: "needs_attention" as const,
            summary: "Extend background artwork 0.125 in (9 pt / 3 mm) past TrimBox on all four edges to prevent white cut slivers."
          },
          {
            label: "3. Exterior Crop Marks & Safe Margin",
            status: "needs_attention" as const,
            summary: "Place crop marks strictly outside BleedBox (>= 0.125 in offset) and keep live copy inside safe margins."
          },
          {
            label: "4. Embedded Static Fonts & 100% K Small Copy",
            status: "needs_attention" as const,
            summary: "Embed 100% of vector fonts and set body text under 12 pt to single-plate 100% K black."
          },
          {
            label: "5. 300+ Placed DPI & CMYK PDF/X-1a:2001 OutputIntent",
            status: "needs_attention" as const,
            summary: "Convert RGB vectors/images to profiled CMYK (SWOP v2, GRACoL2013, or FOGRA39) at >= 300 effective placed DPI."
          }
        ];

  const statusTag = (st: "passed" | "needs_attention" | "failed") =>
    st === "passed" ? "PASS" : st === "failed" ? "ACTION REQUIRED" : "CHECK";

  const fileHeading = summary?.fileName
    ? `Inspected file: ${summary.fileName}${summary.trimSizeLabel ? ` (${summary.trimSizeLabel})` : ""}${typeof summary.issueCount === "number" ? ` — ${summary.issueCount} issue${summary.issueCount === 1 ? "" : "s"} flagged` : ""}`
    : "5-Point Commercial Prepress Checklist";

  const text = [
    `Hi ${input.fullName},`,
    "",
    "Here is your Trim Proof prepress preflight checklist:",
    fileHeading,
    "",
    ...checkRows.map((c) => `- [${statusTag(c.status)}] ${c.label}: ${c.summary}`),
    "",
    `Already have a finished Canva, Figma, Illustrator, or Word PDF? Fix bleed, crop marks & CMYK PDF/X-1a in 1 click: ${fixUrl}`,
    `Or open the interactive 2-sided print studio (with SVG/PNG logo upload, vector 100% K QR codes & 3 free watermarked AI previews): ${studioUrl}`,
    `Create or verify your free account: ${signupUrl}`,
    "",
    "Trim Proof"
  ].join("\n");

  const htmlChecklist = checkRows
    .map((c) => {
      const badgeColor = c.status === "passed" ? "#0c6352" : c.status === "failed" ? "#b91c1c" : "#92400e";
      const badgeBg = c.status === "passed" ? "#e6f5f1" : c.status === "failed" ? "#fef2f2" : "#fffbeb";
      return `<li style="margin:0 0 10px;padding:10px 12px;border:1px solid #e5e7eb;border-radius:6px">
        <span style="display:inline-block;padding:2px 8px;border-radius:4px;font-size:11px;font-weight:700;background:${badgeBg};color:${badgeColor}">${statusTag(c.status)}</span>
        <strong style="margin-left:6px;color:#111827">${escapeHtml(c.label)}</strong>
        <div style="margin-top:4px;font-size:13px;color:#374151">${escapeHtml(c.summary)}</div>
      </li>`;
    })
    .join("");

  return {
    to: input.email,
    subject: summary?.fileName
      ? `Prepress checklist for ${summary.fileName.slice(0, 60)} — Trim Proof`
      : "Your Trim Proof sample preflight checklist & studio link",
    text,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2937;max-width:620px">
        <h1 style="font-size:21px;margin:0 0 8px">Hi ${safeName}, here is your Trim Proof prepress checklist.</h1>
        <p style="margin:0 0 14px;font-size:14px;color:#4b5563"><strong>${escapeHtml(fileHeading)}</strong></p>
        <ul style="list-style:none;padding:0;margin:0 0 18px">${htmlChecklist}</ul>
        <p style="margin:0 0 10px"><a href="${safeFixUrl}" style="font-weight:700;color:#0c6352">1-Click Fix My Existing PDF (Add 0.125 in Bleed + Crop Marks + CMYK PDF/X-1a)</a></p>
        <p style="margin:0 0 14px"><a href="${safeStudioUrl}" style="font-weight:700;color:#111827">Open Interactive Print Studio</a> or <a href="${safeSignupUrl}">create your free Trim Proof account</a> (includes 3 free watermarked 4K AI previews · $12 single clean PDF/X export · $49/mo Pro).</p>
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

  const requestIp = getRequestIp(request);
  const ipLimit = await checkDistributedRateLimit({
    namespace: "sample-lead-ip",
    key: requestIp,
    limit: 15,
    windowMs: 60 * 60 * 1000
  });
  if (!ipLimit.allowed) {
    return rateLimitResponse(ipLimit, "Too many sample requests. Try again later.");
  }

  const payload = await request.json().catch(() => undefined);
  if (hasTriggeredHoneypot(payload)) {
    return NextResponse.json(
      { error: "Enter your full name and a valid work email to unlock the sample preflight report." },
      { status: 400 }
    );
  }
  const rawTurnstile =
    payload && typeof payload === "object"
      ? String((payload as Record<string, unknown>).turnstileToken ?? "")
      : "";
  const turnstile = await verifyTurnstileIfConfigured(rawTurnstile || undefined, requestIp);
  if (!turnstile.ok) {
    return NextResponse.json(
      { error: "Complete the security check before unlocking the preflight report." },
      { status: 400 }
    );
  }
  const parsed = sampleLeadSchema.safeParse(payload);
  if (
    !parsed.success ||
    isGibberishBotSignupProfile({
      email: parsed.data.email,
      fullName: parsed.data.fullName,
      companyName: parsed.data.companyName
    })
  ) {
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
        inspectionSummary: parsed.data.inspectionSummary,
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
  inspectionSummary?: z.infer<typeof inspectionSummarySchema>;
  sendCustomerConfirmation: boolean;
  attribution: z.infer<typeof analyticsSchema>;
}) {
  try {
    const confirmation = input.sendCustomerConfirmation
      ? await sendTransactionalEmail(
          buildSampleFollowUpEmail({
            email: input.email,
            fullName: input.fullName,
            matchedProduct: input.matchedProduct,
            inspectionSummary: input.inspectionSummary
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
