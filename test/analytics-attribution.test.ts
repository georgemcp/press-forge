import { afterEach, describe, expect, it, vi } from "vitest";
import {
  classifyReferrerSource,
  getAnalyticsAttribution,
  isAdminAnalyticsBlockedPath,
  parseGaClientId,
  parseGaSessionId,
  sanitizeAnalyticsPath
} from "@/lib/analytics/attribution";
import { trackEvent, trackEventAndFlush } from "@/lib/analytics/events";

describe("GA4 attribution & PII firewall", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("blocks /admin and /admin/* paths from GA4 tracking while allowing public routes", () => {
    expect(isAdminAnalyticsBlockedPath("/admin")).toBe(true);
    expect(isAdminAnalyticsBlockedPath("/admin/login")).toBe(true);
    expect(isAdminAnalyticsBlockedPath("/admin/accounts/buyer%40acme.com")).toBe(true);
    expect(isAdminAnalyticsBlockedPath("/")).toBe(false);
    expect(isAdminAnalyticsBlockedPath("/app")).toBe(false);
    expect(isAdminAnalyticsBlockedPath("/tools/pdf-preflight-checker")).toBe(false);
  });

  it("scrubs tokens, session_ids, and email addresses without injecting fake query params into canonical paths", () => {
    expect(sanitizeAnalyticsPath("/admin/accounts/buyer@acme.com", "?saved=1")).toBeUndefined();

    expect(
      sanitizeAnalyticsPath(
        "/app",
        "?mode=advanced&checkout=success&session_id=cs_live_secret123&email=buyer@acme.com&product=poster"
      )
    ).toBe("/app?mode=advanced&checkout=success&product=poster");

    expect(
      sanitizeAnalyticsPath(
        "/tools/what-is-bleed-in-printing",
        "?utm_source=google&utm_medium=organic&secret_token=abc"
      )
    ).toBe("/tools/what-is-bleed-in-printing?utm_source=google&utm_medium=organic");

    // Must never pollute clean landing URLs with synthetic ?ref= query strings.
    expect(sanitizeAnalyticsPath("/pricing", "")).toBe("/pricing");
  });

  it("classifies AI answer engines and search referrers while ignoring self-referrals, Stripe, and non-search Google subdomains", () => {
    expect(classifyReferrerSource("https://chatgpt.com/c/123")).toBe("chatgpt.com");
    expect(classifyReferrerSource("https://www.perplexity.ai/search/bleed")).toBe("perplexity.ai");
    expect(classifyReferrerSource("https://claude.ai/chat/abc")).toBe("claude.ai");
    expect(classifyReferrerSource("https://gemini.google.com/app")).toBe("gemini.google.com");
    expect(classifyReferrerSource("https://www.google.com/search?q=trim+proof")).toBe("google_organic");
    expect(classifyReferrerSource("https://mail.google.com/mail/u/0/")).toBe("mail.google.com");
    expect(classifyReferrerSource("https://checkout.stripe.com/c/pay/cs_live_123")).toBeUndefined();
    expect(classifyReferrerSource("https://billing.stripe.com/p/session/123")).toBeUndefined();
    expect(classifyReferrerSource("https://trimproof.com/tools")).toBeUndefined();
    expect(classifyReferrerSource("not-a-valid-url")).toBeUndefined();
  });

  it("exposes first-touch trafficSource separately from pure pagePath in getAnalyticsAttribution", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("document", {
      referrer: "https://www.perplexity.ai/search/what-is-bleed",
      cookie: "_ga=GA1.1.192837465.1700000000"
    });
    vi.stubGlobal("window", {
      location: { pathname: "/tools/what-is-bleed-in-printing", search: "" },
      sessionStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        }
      }
    });

    const attr = getAnalyticsAttribution();
    expect(attr).toEqual({
      gaClientId: "192837465.1700000000",
      gaSessionId: undefined,
      pagePath: "/tools/what-is-bleed-in-printing",
      trafficSource: "perplexity.ai"
    });
  });

  it("parses both legacy GS1 and modern GS2 GA4 cookies safely", () => {
    expect(parseGaClientId("GA1.1.192837465.1700000000")).toBe("192837465.1700000000");
    expect(parseGaClientId("%E0%A4%A")).toBeUndefined();
    expect(parseGaSessionId("GS1.1.1712345678.2.1.1712345999.0.0.0")).toBe("1712345678");
    expect(parseGaSessionId("GS2.1.s1712345678$o2$g1$t1712345999$j60$l0$h0")).toBe("1712345678");
  });

  it("deduplicates gtag calls when skipGtag is set, flushes pre-redirect events, and blocks /admin events", async () => {
    const loadVendor = vi.fn();
    const gtag = vi.fn((_cmd: string, _evt: string, params?: { event_callback?: () => void }) => {
      params?.event_callback?.();
    });
    const dataLayer: unknown[] = [];
    vi.stubGlobal("window", {
      location: { pathname: "/app" },
      dataLayer,
      gtag,
      __trimproofLoadVendorScripts: loadVendor,
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis)
    });

    trackEvent("proof_export_completed", { mode: "advanced", leaked_email: "user@acme.com" }, { skipGtag: true });
    expect(dataLayer).toEqual([{ event: "proof_export_completed", mode: "advanced" }]);
    expect(gtag).not.toHaveBeenCalled();
    expect(loadVendor).not.toHaveBeenCalled();

    trackEvent("sign_up", { method: "email", plan_interest: "pro" });
    expect(loadVendor).toHaveBeenCalledTimes(1);
    expect(gtag).toHaveBeenCalledWith("event", "sign_up", { method: "email", plan_interest: "pro" });

    await trackEventAndFlush("login", { method: "email" });
    expect(loadVendor).toHaveBeenCalledTimes(2);

    // When ad-blocked (script dataset.error === "1"), trackEventAndFlush resolves immediately without waiting for timeout
    const stubGtagNeverCallback = vi.fn();
    vi.stubGlobal("document", {
      getElementById: (id: string) =>
        id === "trimproof-gtag-js" ? { dataset: { error: "1" }, addEventListener: vi.fn(), removeEventListener: vi.fn() } : null
    });
    vi.stubGlobal("window", {
      location: { pathname: "/login" },
      dataLayer,
      gtag: stubGtagNeverCallback,
      __trimproofLoadVendorScripts: loadVendor,
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis)
    });
    const t0 = Date.now();
    await trackEventAndFlush("login", { method: "email" }, { timeoutMs: 750 });
    expect(Date.now() - t0).toBeLessThan(100);
    expect(stubGtagNeverCallback).toHaveBeenCalledTimes(1);

    gtag.mockClear();
    dataLayer.length = 0;
    vi.stubGlobal("window", {
      location: { pathname: "/admin/accounts/user@acme.com" },
      dataLayer,
      gtag
    });
    trackEvent("login", { method: "email" });
    expect(dataLayer).toHaveLength(0);
    expect(gtag).not.toHaveBeenCalled();
  });
});
