import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/billing/webhook/route";
import { createFakeOrders } from "./helpers/fake-orders";

const mocks = vi.hoisted(() => ({
  constructEvent: vi.fn(),
  analytics: vi.fn(),
  supabase: undefined as unknown
}));

vi.mock("next/headers", () => ({ headers: async () => new Headers({ "stripe-signature": "test-signature" }) }));
vi.mock("@/lib/billing/stripe", () => ({ getStripeClient: () => ({ webhooks: { constructEvent: mocks.constructEvent } }) }));
vi.mock("@/lib/analytics/server-events", () => ({ sendServerAnalyticsEvent: mocks.analytics }));
vi.mock("@/lib/db/supabase", () => ({ createServiceSupabaseClient: () => mocks.supabase }));

describe("Stripe subscription lifecycle sync onto public.users", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "test-secret");
    mocks.analytics.mockResolvedValue({ status: "skipped" });
  });

  afterEach(() => vi.unstubAllEnvs());

  it("marks public.users.subscription_status as canceled when customer.subscription.deleted fires", async () => {
    const fake = createFakeOrders([
      { stripe_session_id: "cs_sub", stripe_subscription_id: "sub_123", status: "paid", entitlement: "subscription" }
    ]);
    const userEq = vi.fn(async () => ({ error: null }));
    const userUpdate = vi.fn(() => ({ eq: userEq }));
    const origFrom = fake.supabase.from;
    fake.supabase.from = vi.fn((table: string) => {
      if (table === "users") return { update: userUpdate } as never;
      return origFrom(table);
    });
    mocks.supabase = fake.supabase;

    mocks.constructEvent.mockReturnValue({
      type: "customer.subscription.deleted",
      data: {
        object: {
          id: "sub_123",
          customer: "cus_abc",
          status: "canceled"
        }
      }
    });

    const response = await POST(new Request("https://trimproof.com/api/billing/webhook", { method: "POST", body: "evt" }));
    expect(response.status).toBe(200);
    expect(fake.rows[0]?.status).toBe("expired");
    expect(userUpdate).toHaveBeenCalledWith({ subscription_status: "canceled" });
    expect(userEq).toHaveBeenCalledWith("stripe_customer_id", "cus_abc");
  });

  it("marks public.users.subscription_status as past_due on invoice.payment_failed and active on invoice.paid", async () => {
    const fake = createFakeOrders([
      { stripe_session_id: "cs_sub", stripe_subscription_id: "sub_123", status: "paid", entitlement: "subscription" }
    ]);
    const userEq = vi.fn(async () => ({ error: null }));
    const userUpdate = vi.fn(() => ({ eq: userEq }));
    const origFrom = fake.supabase.from;
    fake.supabase.from = vi.fn((table: string) => {
      if (table === "users") return { update: userUpdate } as never;
      return origFrom(table);
    });
    mocks.supabase = fake.supabase;

    mocks.constructEvent.mockReturnValue({
      type: "invoice.payment_failed",
      data: {
        object: {
          customer: "cus_abc",
          subscription: "sub_123"
        }
      }
    });
    const failedRes = await POST(new Request("https://trimproof.com/api/billing/webhook", { method: "POST", body: "evt" }));
    expect(failedRes.status).toBe(200);
    expect(userUpdate).toHaveBeenCalledWith({ subscription_status: "past_due" });

    mocks.constructEvent.mockReturnValue({
      type: "invoice.paid",
      data: {
        object: {
          customer: "cus_abc",
          subscription: "sub_123"
        }
      }
    });
    const paidRes = await POST(new Request("https://trimproof.com/api/billing/webhook", { method: "POST", body: "evt" }));
    expect(paidRes.status).toBe(200);
    expect(userUpdate).toHaveBeenLastCalledWith({ subscription_status: "active" });
  });
});
