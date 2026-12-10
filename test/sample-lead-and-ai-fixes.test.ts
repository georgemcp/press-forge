import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildAdminAccountSummaries, type AdminEconomicsConfig } from "@/lib/admin/metrics";
import { normalizeDesignChatResponse } from "@/lib/ai/design-agent";
import type { BriefEnhancementResult } from "@/lib/ai/brief-enhancer";
import { sampleBusinessCardLayout } from "@/lib/print/sample-layout";
import type { LayoutSpec } from "@/lib/print/layout-spec";
import { clearRateLimitState } from "@/lib/security/request";

const mocks = vi.hoisted(() => ({
  send: vi.fn(),
  analytics: vi.fn(),
  supabase: undefined as unknown,
  afterTasks: [] as Array<() => unknown>,
  openaiChatCreate: vi.fn(),
  openaiImagesGenerate: vi.fn(),
  geminiGenerateContent: vi.fn(),
  constructEvent: vi.fn(),
  stripeSessionsList: vi.fn(),
  stripeSessionsRetrieve: vi.fn(),
  stripeSubscriptionsRetrieve: vi.fn(),
  accountSession: {
    userId: "user_paid",
    email: "buyer@northstar.test"
  } as { userId: string; email: string } | undefined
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

vi.mock("@/lib/auth/account-server", () => ({
  getAccountSessionFromCookies: async () => mocks.accountSession
}));

vi.mock("@/lib/billing/stripe", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/billing/stripe")>()),
  getStripeClient: () => ({
    webhooks: { constructEvent: mocks.constructEvent },
    checkout: {
      sessions: {
        list: mocks.stripeSessionsList,
        retrieve: mocks.stripeSessionsRetrieve
      }
    },
    subscriptions: {
      retrieve: mocks.stripeSubscriptionsRetrieve
    }
  })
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
import { GET as billingSessionGet } from "@/app/api/billing/session/route";
import { POST as designChatPost } from "@/app/api/design/chat/route";
import { generateDesignSpec } from "@/lib/ai/design-generator";
import { resolveLayoutAssets } from "@/lib/print/assets";
import { validatePrintableText } from "@/lib/print/pdf-export";
import { workspaceReducer } from "@/lib/print/workspace-state";
import { deriveLayoutSpecFromBrief } from "@/lib/print/brief-layout";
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
      cacheDir: path.join(dir, "cache"),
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

  it("never injects Zod default assetSlots=[] / cropMarks=true into specChanges and preserves untouched blocks on 1-block complete patches", async () => {
    vi.stubEnv("OPENAI_API_KEY", "sk-test");
    mocks.accountSession = { userId: "user_paid", email: "buyer@northstar.test" };

    const cardWithAssetsAndCustomSpecs = {
      ...sampleBusinessCardLayout,
      printProfile: "FOGRA39" as const,
      cropMarks: false,
      assetSlots: [
        {
          id: "bg-01",
          kind: "background" as const,
          prompt: "Warm cream paper texture print background",
          providerHint: "gemini" as const,
          x: 0,
          y: 0,
          width: 3.5,
          height: 2,
          minimumDpi: 300
        }
      ]
    };

    const firstBlock = cardWithAssetsAndCustomSpecs.textBlocks[0];
    mocks.openaiChatCreate.mockReset();
    mocks.openaiChatCreate.mockResolvedValueOnce({
      choices: [
        {
          message: {
            content: JSON.stringify({
              message: "Updated the brand text to NORTHSTAR ROASTERY SEATTLE.",
              specChanges: [],
              newTextBlocks: [
                {
                  ...firstBlock,
                  content: "NORTHSTAR ROASTERY SEATTLE"
                }
              ],
              newAssetSlots: [],
              newStyleDirection: null,
              suggestedAction: "tweak"
            })
          }
        }
      ]
    });

    const chatRes = await designChatPost(
      new Request("https://trimproof.com/api/design/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: "Change ONLY the brand text to NORTHSTAR ROASTERY SEATTLE" }],
          context: {
            brief: "Northstar Roastery card",
            currentSpec: cardWithAssetsAndCustomSpecs,
            iteration: 1,
            productType: "business_card"
          }
        })
      })
    );

    expect(chatRes.status).toBe(200);
    const body = (await chatRes.json()) as {
      specChanges?: Record<string, unknown>;
      newTextBlocks?: typeof sampleBusinessCardLayout.textBlocks;
      newAssetSlots?: unknown;
    };

    // Must preserve all 6 text blocks instead of wiping out the other 5 blocks
    expect(body.newTextBlocks).toHaveLength(cardWithAssetsAndCustomSpecs.textBlocks.length);
    expect(body.newTextBlocks?.[0]?.content).toBe("NORTHSTAR ROASTERY SEATTLE");

    // Must NOT inject default assetSlots=[], cropMarks=true, or printProfile=USWebCoatedSWOP
    expect(body.newAssetSlots).toBeUndefined();
    expect(body.specChanges?.assetSlots).toBeUndefined();
    expect(body.specChanges?.cropMarks).toBeUndefined();
    expect(body.specChanges?.printProfile).toBeUndefined();

    const mergedSpec = {
      ...cardWithAssetsAndCustomSpecs,
      ...(body.specChanges ?? {}),
      ...(body.newTextBlocks ? { textBlocks: body.newTextBlocks } : {}),
      ...(body.newAssetSlots ? { assetSlots: body.newAssetSlots as typeof cardWithAssetsAndCustomSpecs.assetSlots } : {})
    };
    expect(mergedSpec.assetSlots).toHaveLength(1);
    expect(mergedSpec.cropMarks).toBe(false);
    expect(mergedSpec.printProfile).toBe("FOGRA39");
    await expect(validatePrintableText(mergedSpec)).resolves.toBeUndefined();
  });

  it("reflows multi-turn oversized 48pt+ chat edits and preserves background asset updates without silently dropping user copy", async () => {
    let spec: LayoutSpec = {
      ...sampleBusinessCardLayout,
      assetSlots: [
        {
          id: "bg-01",
          kind: "background" as const,
          prompt: "Warm cream paper texture print background",
          providerHint: "gemini" as const,
          x: 0,
          y: 0,
          width: 3.5,
          height: 2,
          minimumDpi: 300
        }
      ]
    };

    // Turn 1: Extreme 48pt headline + long uppercase copy on a 3.5 x 2 in card + new dark espresso background prompt
    const turn1 = await normalizeDesignChatResponse(
      {
        message: "Updated the headline to 48pt and switched the background to dark roasted espresso paper.",
        newTextBlocks: spec.textBlocks.map((b, idx) =>
          idx === 0
            ? {
                ...b,
                content: "ARTISAN SMALL-BATCH ESPRESSO & SINGLE ORIGIN COFFEE ROASTERS",
                fontSize: 48
              }
            : b
        ),
        newAssetSlots: [
          {
            id: "bg-01",
            kind: "background",
            prompt: "Rich dark roasted espresso craft paper texture without text",
            providerHint: "gemini",
            x: 0,
            y: 0,
            width: 3.5,
            height: 2,
            minimumDpi: 300
          }
        ],
        suggestedAction: "tweak"
      },
      spec,
      "Make the headline 48pt, change it to ARTISAN SMALL-BATCH ESPRESSO & SINGLE ORIGIN COFFEE ROASTERS, and change background to dark roasted espresso paper"
    );

    expect(turn1.newTextBlocks).toBeDefined();
    expect(turn1.newTextBlocks?.[0]?.content).toBe(
      "ARTISAN SMALL-BATCH ESPRESSO & SINGLE ORIGIN COFFEE ROASTERS"
    );
    expect(turn1.newTextBlocks![0].fontSize).toBeLessThan(48);
    expect(turn1.message).toContain("scaled to fit cleanly");
    expect(turn1.newAssetSlots?.[0]?.prompt).toContain("dark roasted espresso");

    spec = {
      ...spec,
      ...(turn1.specChanges ?? {}),
      ...(turn1.newTextBlocks ? { textBlocks: turn1.newTextBlocks } : {}),
      ...(turn1.newAssetSlots ? { assetSlots: turn1.newAssetSlots } : {})
    };
    await expect(validatePrintableText(spec)).resolves.toBeUndefined();

    // Turn 2: Add a foreground corner icon + 36pt subhead while preserving existing background art
    const turn2 = await normalizeDesignChatResponse(
      {
        message: "Added a coffee bean icon in the top right and increased the subhead.",
        newTextBlocks: spec.textBlocks.map((b, idx) => (idx === 1 ? { ...b, fontSize: 36 } : b)),
        newAssetSlots: [
          {
            id: "icon-bean",
            kind: "icon",
            prompt: "Minimalist geometric coffee bean line mark",
            providerHint: "openai",
            x: 1.0,
            y: 1.5,
            width: 0.9,
            height: 0.9,
            minimumDpi: 300
          }
        ]
      },
      spec,
      "Add a minimalist coffee bean icon in the top right corner and make the subhead 36pt"
    );

    expect(turn2.newTextBlocks).toBeDefined();
    expect(turn2.newAssetSlots?.some((s) => s.id === "bg-01")).toBe(true);
    spec = {
      ...spec,
      ...(turn2.specChanges ?? {}),
      ...(turn2.newTextBlocks ? { textBlocks: turn2.newTextBlocks } : {}),
      ...(turn2.newAssetSlots ? { assetSlots: turn2.newAssetSlots } : {})
    };
    await expect(validatePrintableText(spec)).resolves.toBeUndefined();
  });

  it("ignores charge.refunded events from foreign apps on the shared Stripe account without writing bogus refund tombstones", async () => {
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_test");
    const fake = createFakeOrders();
    mocks.supabase = fake.supabase;

    // Foreign app refund: Stripe Checkout lookup returns a non-trimproof session (or no session)
    mocks.stripeSessionsList.mockReset();
    mocks.stripeSessionsList.mockResolvedValueOnce({
      data: [{ id: "cs_foreign", metadata: { app: "djottanta", product_key: "academy_membership" } }]
    });
    mocks.constructEvent.mockReturnValueOnce({
      id: "evt_foreign_refund",
      type: "charge.refunded",
      data: {
        object: {
          id: "ch_foreign",
          refunded: true,
          payment_intent: "pi_foreign_app",
          metadata: {}
        }
      }
    });

    const foreignRes = await webhookPost(
      new Request("https://trimproof.com/api/billing/webhook", { method: "POST", body: "evt" })
    );
    expect(foreignRes.status).toBe(200);
    expect(fake.rows).toHaveLength(0);

    // Genuine Trim Proof early refund (arriving before checkout.session.completed): writes refund tombstone
    mocks.stripeSessionsList.mockResolvedValueOnce({
      data: [{ id: "cs_tp_real", metadata: { product: "trimproof", entitlement: "export_credit" } }]
    });
    mocks.constructEvent.mockReturnValueOnce({
      id: "evt_tp_early_refund",
      type: "charge.refunded",
      data: {
        object: {
          id: "ch_tp_real",
          refunded: true,
          payment_intent: "pi_tp_real",
          metadata: {}
        }
      }
    });

    const tpRes = await webhookPost(
      new Request("https://trimproof.com/api/billing/webhook", { method: "POST", body: "evt" })
    );
    expect(tpRes.status).toBe(200);
    expect(fake.rows).toHaveLength(1);
    expect(fake.rows[0]).toMatchObject({
      stripe_session_id: "refund-tombstone:pi_tp_real",
      status: "refunded"
    });
  });

  it("auto-unlocks active Pro subscriptions and unused export credits via GET /api/billing/session?active=1 and restores pre-checkout workspace drafts", async () => {
    mocks.accountSession = { userId: "user_paid", email: "buyer@northstar.test" };
    const fake = createFakeOrders([
      {
        stripe_session_id: "cs_pro_active",
        entitlement: "subscription",
        status: "paid",
        customer_email: "buyer@northstar.test"
      }
    ]);
    mocks.supabase = fake.supabase;
    mocks.stripeSessionsRetrieve.mockReset();
    mocks.stripeSessionsRetrieve.mockResolvedValueOnce({
      id: "cs_pro_active",
      metadata: { product: "trimproof", entitlement: "subscription", user_id: "user_paid" },
      client_reference_id: "user_paid",
      mode: "subscription",
      status: "complete",
      payment_status: "paid",
      customer: "cus_pro",
      subscription: "sub_pro",
      customer_details: { email: "buyer@northstar.test" }
    });
    mocks.stripeSubscriptionsRetrieve.mockReset();
    mocks.stripeSubscriptionsRetrieve.mockResolvedValueOnce({
      id: "sub_pro",
      status: "active",
      current_period_start: 1796000000,
      current_period_end: 1798600000
    });

    const activeRes = await billingSessionGet(
      new Request("https://trimproof.com/api/billing/session?active=1")
    );
    expect(activeRes.status).toBe(200);
    const activeBody = (await activeRes.json()) as { paid: boolean; session?: { id: string; entitlement: string } };
    expect(activeBody.paid).toBe(true);
    expect(activeBody.session?.id).toBe("cs_pro_active");
    expect(activeBody.session?.entitlement).toBe("subscription");

    // Also verify RESTORE_CHECKOUT_DRAFT preserves a custom flyer across Stripe Checkout return
    const flyerSpec = deriveLayoutSpecFromBrief({
      brief: "Grand opening flyer for Northstar Roastery Saturday",
      productType: "flyer",
      cropMarks: false
    });
    const restoredState = workspaceReducer(
      {
        mode: "advanced",
        brief: "Default card brief",
        enhancedBrief: null,
        productType: "business_card",
        printProfile: "USWebCoatedSWOP",
        pdfxLevel: "PDF/X-1a:2001",
        cropMarks: true,
        spec: sampleBusinessCardLayout,
        activeSide: "front",
        selectedBlockId: null,
        proof: undefined,
        error: undefined,
        authPromptReason: undefined,
        checkoutPending: undefined,
        accessPending: false,
        portalPending: false,
        accessMessage: undefined,
        paidSession: undefined,
        sessionPending: true,
        isPending: false,
        isEnhancing: false,
        isGenerating: false,
        uploadedFiles: [],
        designVariations: [],
        chatMessages: [],
        activeVariationId: null,
        designRationale: null,
        leftPanelTab: "brief",
        enhanceError: null,
        chatError: null,
        isChatPending: false,
        savedDesigns: [],
        currentDesignId: null,
        designName: "",
        clientName: "",
        jobName: "",
        isSaving: false,
        isLoadingDesigns: false,
        saveMessage: null,
        vaultExports: [],
        freeAiPreviewsRemaining: 3,
        shareUrl: null
      },
      {
        type: "RESTORE_CHECKOUT_DRAFT",
        spec: flyerSpec,
        brief: "Grand opening flyer for Northstar Roastery Saturday",
        enhancedBrief: null,
        designRationale: "Custom flyer rationale",
        currentDesignId: "design-flyer-1",
        chatMessages: [{ role: "user", content: "Make headline bold" }],
        designVariations: [],
        activeVariationId: null
      }
    );
    expect(restoredState.productType).toBe("flyer");
    expect(restoredState.spec.productType).toBe("flyer");
    expect(restoredState.cropMarks).toBe(false);
    expect(restoredState.currentDesignId).toBe("design-flyer-1");
  });
});
