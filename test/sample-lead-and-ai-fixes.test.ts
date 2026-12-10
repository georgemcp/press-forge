import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildAdminAccountSummaries, type AdminEconomicsConfig } from "@/lib/admin/metrics";
import { normalizeDesignChatResponse } from "@/lib/ai/design-agent";
import type { BriefEnhancementResult } from "@/lib/ai/brief-enhancer";
import { sampleBusinessCardLayout } from "@/lib/print/sample-layout";
import { clearRateLimitState } from "@/lib/security/request";

const mocks = vi.hoisted(() => ({
  send: vi.fn(),
  analytics: vi.fn(),
  supabase: undefined as unknown,
  afterTasks: [] as Array<() => unknown>,
  openaiChatCreate: vi.fn(),
  openaiImagesGenerate: vi.fn(),
  geminiGenerateContent: vi.fn(),
  constructEvent: vi.fn()
}));

vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  after: (task: () => unknown) => mocks.afterTasks.push(task)
}));

vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "stripe-signature": "t=1,v1=sig" })
}));

vi.mock("@/lib/email/transactional", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/email/transactional")>()),
  sendTransactionalEmail: mocks.send,
  getAdminSignupRecipients: () => ["ops@trimproof.test"]
}));

vi.mock("@/lib/analytics/server-events", () => ({
  sendServerAnalyticsEvent: mocks.analytics
}));

vi.mock("@/lib/db/supabase", () => ({
  createServiceSupabaseClient: () => mocks.supabase
}));

vi.mock("@/lib/billing/stripe", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/billing/stripe")>()),
  getStripeClient: () => ({ webhooks: { constructEvent: mocks.constructEvent } })
}));

vi.mock("openai", () => ({
  default: class {
    chat = { completions: { create: mocks.openaiChatCreate } };
    images = { generate: mocks.openaiImagesGenerate };
  }
}));

vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    models = { generateContent: mocks.geminiGenerateContent };
  }
}));

import { POST as sampleLeadPost } from "@/app/api/sample-lead/route";
import { POST as webhookPost } from "@/app/api/billing/webhook/route";
import { generateDesignSpec } from "@/lib/ai/design-generator";
import { resolveLayoutAssets } from "@/lib/print/assets";
import { createFakeOrders } from "./helpers/fake-orders";

const economics: AdminEconomicsConfig = {
  exportPriceCents: 1200,
  subscriptionPriceCents: 4900,
  proMonthlyExportLimit: 15,
  stripeFeeBps: 290,
  stripeFixedFeeCents: 30,
  estimatedProofCostCents: 18
};

function createSampleLeadSupabase(options?: {
  isNewSignup?: boolean;
  signupError?: { message: string } | null;
  existingManagement?: { email: string; status: string; notes: string } | null;
}) {
  const emailUpserts: Array<{ row: unknown; opts: unknown }> = [];
  const auditInserts: unknown[] = [];
  const managementInserts: unknown[] = [];
  const managementUpdates: unknown[] = [];

  const supabase = {
    from: (table: string) => {
      if (table === "email_signups") {
        return {
          upsert: (row: unknown, opts: unknown) => {
            emailUpserts.push({ row, opts });
            return {
              select: async () => ({
                data: options?.signupError ? null : options?.isNewSignup === false ? [] : [{ id: "sig-1" }],
                error: options?.signupError ?? null
              })
            };
          }
        };
      }
      if (table === "admin_audit_events") {
        return {
          insert: async (row: unknown) => {
            auditInserts.push(row);
            return { error: null };
          }
        };
      }
      if (table === "account_management") {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: async () => ({
                data: options?.existingManagement ?? null,
                error: null
              })
            })
          }),
          insert: async (row: unknown) => {
            managementInserts.push(row);
            return { error: null };
          },
          update: (row: unknown) => ({
            eq: async () => {
              managementUpdates.push(row);
              return { error: null };
            }
          })
        };
      }
      throw new Error(`Unexpected table: ${table}`);
    }
  };

  return { supabase, emailUpserts, auditInserts, managementInserts, managementUpdates };
}

function sameOriginSampleRequest(body: unknown) {
  return new Request("https://trimproof.com/api/sample-lead", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: "https://trimproof.com",
      "Sec-Fetch-Site": "same-origin"
    },
    body: JSON.stringify(body)
  });
}

describe("sample contact collection (/api/sample-lead) & admin enrichment", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    clearRateLimitState();
    mocks.afterTasks.length = 0;
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://trimproof.com");
    mocks.send.mockResolvedValue({ status: "sent", configured: true });
    mocks.analytics.mockResolvedValue({ status: "sent", configured: true });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    clearRateLimitState();
  });

  it("rejects cross-site CSRF requests and invalid contact payloads without leaking raw validation internals", async () => {
    const crossSite = await sampleLeadPost(
      new Request("https://trimproof.com/api/sample-lead", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://evil.example",
          "Sec-Fetch-Site": "cross-site"
        },
        body: JSON.stringify({ fullName: "Mara Vale", email: "mara@acme.test" })
      })
    );
    expect(crossSite.status).toBe(403);

    const invalid = await sampleLeadPost(
      sameOriginSampleRequest({ fullName: "M", email: "not-an-email-secret-token" })
    );
    expect(invalid.status).toBe(400);
    const invalidText = await invalid.text();
    expect(invalidText).not.toContain("not-an-email-secret-token");
  });

  it("persists contact info across email_signups, admin_audit_events, and account_management while keeping responses neutral", async () => {
    const fakeNew = createSampleLeadSupabase({ isNewSignup: true, existingManagement: null });
    mocks.supabase = fakeNew.supabase;

    const freshRes = await sampleLeadPost(
      sameOriginSampleRequest({
        fullName: "Mara Vale",
        email: "MARA@Northstar.test",
        companyName: "Northstar Roastery",
        phone: "206-555-0148",
        source: "pdf-preflight-checker",
        sampleKind: "sample_no_bleed",
        matchedProduct: "flyer"
      })
    );
    const freshBody = await freshRes.text();
    expect(freshRes.status).toBe(202);
    expect(JSON.parse(freshBody)).toEqual({ ok: true, message: "Contact saved." });
    expect(fakeNew.emailUpserts[0]?.row).toEqual({
      email: "mara@northstar.test",
      source: "sample_pdf-preflight-checker"
    });
    expect(fakeNew.auditInserts).toHaveLength(1);
    expect(fakeNew.auditInserts[0]).toMatchObject({
      action: "sample.contact_captured",
      target_id: "mara@northstar.test",
      metadata: {
        fullName: "Mara Vale",
        companyName: "Northstar Roastery",
        phone: "206-555-0148",
        source: "pdf-preflight-checker",
        sampleKind: "sample_no_bleed",
        matchedProduct: "flyer"
      }
    });
    expect(fakeNew.managementInserts[0]).toMatchObject({
      email: "mara@northstar.test",
      status: "lead"
    });

    await Promise.all(mocks.afterTasks.splice(0).map((t) => t()));
    expect(mocks.send).toHaveBeenCalledTimes(2);
    expect(mocks.analytics).toHaveBeenCalledWith(
      expect.objectContaining({ name: "generate_lead" })
    );

    // Existing VIP account keeps VIP status and gets identical 202 body
    const fakeKnown = createSampleLeadSupabase({
      isNewSignup: false,
      existingManagement: { email: "vip@northstar.test", status: "vip", notes: "Existing VIP shop" }
    });
    mocks.supabase = fakeKnown.supabase;

    const knownRes = await sampleLeadPost(
      sameOriginSampleRequest({
        fullName: "Devon Hart",
        email: "vip@northstar.test",
        companyName: "Northstar Press",
        source: "homepage",
        sampleKind: "sample_pdfx_ready"
      })
    );
    expect(knownRes.status).toBe(202);
    expect(await knownRes.text()).toBe(freshBody);
    expect(fakeKnown.managementInserts).toHaveLength(0);
    expect(fakeKnown.managementUpdates).toHaveLength(1);
    expect(JSON.stringify(fakeKnown.managementUpdates[0])).toContain("Existing VIP shop");
    expect(JSON.stringify(fakeKnown.managementUpdates[0])).toContain("Devon Hart");
  });

  it("enriches AdminAccountSummary with sample contact name, company, phone, and sample sources", () => {
    const summaries = buildAdminAccountSummaries({
      economics,
      orders: [],
      users: [],
      signups: [
        {
          id: "s1",
          email: "mara@northstar.test",
          source: "sample_homepage",
          created_at: "2026-12-10T01:00:00Z",
          updated_at: "2026-12-10T01:00:00Z"
        }
      ],
      auditEvents: [
        {
          id: "a1",
          actor: "sample_gate",
          action: "sample.contact_captured",
          target_type: "sample_lead",
          target_id: "mara@northstar.test",
          metadata: {
            fullName: "Mara Vale",
            companyName: "Northstar Roastery",
            phone: "206-555-0148",
            source: "pdf-preflight-checker"
          },
          created_at: "2026-12-10T02:00:00Z"
        }
      ]
    });

    expect(summaries).toHaveLength(1);
    expect(summaries[0]).toMatchObject({
      email: "mara@northstar.test",
      fullName: "Mara Vale",
      companyName: "Northstar Roastery",
      phone: "206-555-0148",
      signupSources: ["sample_homepage", "sample_pdf-preflight-checker"]
    });
  });
});

describe("AI design generation, chat normalization, cross-provider image fallback & Stripe webhook product guard", () => {
  const tempDirs: string[] = [];

  afterEach(async () => {
    vi.unstubAllEnvs();
    await Promise.all(tempDirs.splice(0).map((dir) => fs.rm(dir, { recursive: true, force: true })));
  });

  it("recovers from foreground icon/logo overlap with text blocks after bounded retry without losing background art or copy", async () => {
    vi.stubEnv("OPENAI_API_KEY", "sk-test");
    vi.stubEnv("GEMINI_API_KEY", "");

    const briefWithAssets: BriefEnhancementResult = {
      enhancedBrief: "Roastery business card",
      brandName: "Northstar Roastery",
      tagline: "Small-batch coffee",
      styleDirection: "Warm Swiss card",
      colorPalette: {
        name: "Roast",
        primary: "#1e293b",
        secondary: "#334155",
        accent: "#0c6352",
        background: "#fcf9f3"
      },
      suggestedContent: {
        headline: "Northstar Roastery",
        subhead: "Small-batch coffee",
        body: "",
        contactInfo: "mara@northstar.coffee"
      },
      designNotes: ["Clean hierarchy"],
      assetSuggestions: [
        { kind: "background", description: "Warm cream paper grain", placement: "Full bleed" },
        { kind: "icon", description: "Small coffee bean mark", placement: "Bottom right" }
      ],
      productTypeHint: "business_card"
    };

    const overlappingSpec = {
      ...sampleBusinessCardLayout,
      assetSlots: [
        {
          id: "bg-01",
          kind: "background" as const,
          prompt: "Warm cream paper texture background without text",
          providerHint: "gemini" as const,
          x: 0,
          y: 0,
          width: 3.5,
          height: 2,
          minimumDpi: 300
        },
        {
          id: "icon-01",
          kind: "icon" as const,
          prompt: "Minimalist geometric coffee bean line mark",
          providerHint: "openai" as const,
          x: sampleBusinessCardLayout.textBlocks[0].x,
          y: sampleBusinessCardLayout.textBlocks[0].y - 0.1,
          width: 0.5,
          height: 0.5,
          minimumDpi: 300
        }
      ]
    };

    mocks.openaiChatCreate.mockReset();
    mocks.openaiChatCreate.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({
              layoutSpec: overlappingSpec,
              designRationale: "Swiss card",
              assetPrompts: [
                { slotId: "bg-01", prompt: "Warm cream paper texture background without text", providerHint: "gemini" },
                { slotId: "icon-01", prompt: "Minimalist geometric coffee bean line mark", providerHint: "openai" }
              ]
            })
          }
        }
      ]
    });

    const generated = await generateDesignSpec({
      enhancedBrief: briefWithAssets,
      productType: "business_card"
    });

    expect(mocks.openaiChatCreate).toHaveBeenCalledTimes(2);
    expect(generated.layoutSpec.assetSlots.map((s) => s.id)).toEqual(["bg-01"]);
    expect(generated.assetPrompts.map((p) => p.slotId)).toEqual(["bg-01"]);
    expect(generated.layoutSpec.textBlocks.length).toBe(sampleBusinessCardLayout.textBlocks.length);
  });

  it("normalizes partial textBlock patches and null optional keys in design chat responses", async () => {
    const firstBlockId = sampleBusinessCardLayout.textBlocks[0].id;
    const normalized = await normalizeDesignChatResponse(
      {
        message: "Updated the brand headline to NORTHSTAR ROASTERY at 14pt.",
        specChanges: {
          textBlocks: [
            {
              id: firstBlockId,
              content: "NORTHSTAR ROASTERY",
              fontSize: 13
            }
          ]
        },
        newAssetSlots: null,
        newTextBlocks: null,
        newStyleDirection: null,
        suggestedAction: "tweak"
      },
      sampleBusinessCardLayout
    );

    expect(normalized.newAssetSlots).toBeUndefined();
    expect(normalized.newStyleDirection).toBeUndefined();
    expect(normalized.newTextBlocks).toHaveLength(sampleBusinessCardLayout.textBlocks.length);
    const updatedFirst = normalized.newTextBlocks?.find((b) => b.id === firstBlockId);
    expect(updatedFirst?.content).toBe("NORTHSTAR ROASTERY");
    expect(updatedFirst?.fontSize).toBe(13);
    expect(updatedFirst?.role).toBe(sampleBusinessCardLayout.textBlocks[0].role);
  });

  it("falls back to the alternate configured image provider when the primary provider fails in required mode", async () => {
    vi.stubEnv("TRIMPROOF_IMAGE_PROVIDER_MODE", "required");
    vi.stubEnv("TRIMPROOF_ASSET_DPI", "300");
    vi.stubEnv("GEMINI_API_KEY", "gemini-key");
    vi.stubEnv("OPENAI_API_KEY", "openai-key");

    const pngBuffer = await sharp({
      create: { width: 64, height: 64, channels: 3, background: { r: 240, g: 236, b: 228 } }
    })
      .png()
      .toBuffer();

    mocks.geminiGenerateContent.mockReset();
    mocks.geminiGenerateContent.mockRejectedValueOnce(new Error("429 Resource exhausted"));
    mocks.openaiImagesGenerate.mockReset();
    mocks.openaiImagesGenerate.mockResolvedValueOnce({
      data: [{ b64_json: pngBuffer.toString("base64") }]
    });

    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "tp-fallback-asset-"));
    tempDirs.push(dir);

    const spec = {
      ...sampleBusinessCardLayout,
      assetSlots: [
        {
          id: "bg-art",
          kind: "background" as const,
          prompt: "Warm cream paper grain print background",
          providerHint: "gemini" as const,
          x: 0,
          y: 0,
          width: 1,
          height: 1,
          minimumDpi: 300
        }
      ]
    };

    const assets = await resolveLayoutAssets(spec, dir, {
      allowModelAssets: true,
      watermarkDemoArt: false
    });
    expect(mocks.geminiGenerateContent).toHaveBeenCalledTimes(1);
    expect(mocks.openaiImagesGenerate).toHaveBeenCalledTimes(1);
    expect(assets).toHaveLength(1);
    expect(assets[0].provider).toBe("openai");
  });

  it("ignores checkout.session.completed webhook deliveries belonging to other products in the shared Stripe account", async () => {
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_test");
    const fake = createFakeOrders();
    mocks.supabase = fake.supabase;
    mocks.analytics.mockReset();
    mocks.constructEvent.mockReturnValueOnce({
      id: "evt_other_app",
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_other_app",
          metadata: { product: "starseeker", entitlement: "subscription" },
          client_reference_id: "user_other",
          mode: "subscription",
          customer: "cus_other",
          amount_total: 1900,
          currency: "usd"
        }
      }
    });

    const res = await webhookPost(
      new Request("https://trimproof.com/api/billing/webhook", { method: "POST", body: "evt" })
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ received: true, ignored: true });
    expect(fake.rows).toHaveLength(0);
    expect(mocks.analytics).not.toHaveBeenCalled();
  });
});
