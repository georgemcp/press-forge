import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import { getToolPage, inferProductForToolSlug } from "@/lib/seo/tool-pages";

describe("2026-12 SEO, AEO, CSP & brand makeover invariants", () => {
  const newSlugs = [
    "what-is-bleed-in-printing",
    "rich-black-cmyk-print-guide",
    "vistaprint-and-moo-business-card-size-bleed",
    "embed-fonts-in-pdf-for-print",
    "print-resolution-300-dpi-guide",
    "eddm-direct-mail-postcard-size-guide",
    "rack-card-size-and-bleed-guide",
    "door-hanger-size-and-bleed-guide",
    "figma-to-cmyk-print-ready-pdf",
    "word-and-powerpoint-to-print-ready-pdf"
  ] as const;

  it("registers all 10 DataForSEO-backed high-intent pillars with spec tables and bounded claims", () => {
    for (const slug of newSlugs) {
      const page = getToolPage(slug);
      expect(page, slug).toBeDefined();
      expect(page?.pageType).toBe("guide");
      expect(page?.faq.length).toBeGreaterThanOrEqual(3);
    }
    expect(getToolPage("what-is-bleed-in-printing")?.specTable?.rows.length).toBe(6);
    expect(getToolPage("rich-black-cmyk-print-guide")?.specTable?.rows.length).toBe(5);
    expect(getToolPage("vistaprint-and-moo-business-card-size-bleed")?.specTable?.rows.length).toBe(4);
    expect(getToolPage("print-resolution-300-dpi-guide")?.specTable?.rows.length).toBe(6);
    expect(getToolPage("eddm-direct-mail-postcard-size-guide")?.specTable?.rows.length).toBe(5);
    expect(getToolPage("rack-card-size-and-bleed-guide")?.specTable?.rows.length).toBe(5);
    expect(getToolPage("door-hanger-size-and-bleed-guide")?.specTable?.rows.length).toBe(4);
    expect(getToolPage("figma-to-cmyk-print-ready-pdf")?.specTable?.rows.length).toBe(5);
    expect(getToolPage("word-and-powerpoint-to-print-ready-pdf")?.specTable?.rows.length).toBe(5);

    // Top GSC impression leaders enriched with extractable HTML specTables & direct query answers
    const trifold = getToolPage("tri-fold-brochure-template");
    expect(trifold?.specTable?.rows.length).toBe(5);
    expect(trifold?.answer).toContain("3.6875");
    expect(trifold?.answer).toContain("3.625");
    expect(trifold?.answer).toContain("12 x 9");

    const letterhead = getToolPage("letterhead-format-guide");
    expect(letterhead?.specTable?.rows.length).toBe(5);
    expect(letterhead?.answer).toContain("210 x 297 mm");
    expect(letterhead?.answer).toContain("216 x 303 mm");
    expect(letterhead?.keywords).toContain("letterhead size in illustrator");

    const pdfx4 = getToolPage("pdfx-4-print-ready-pdf");
    expect(pdfx4?.specTable?.rows.length).toBe(7);
    expect(pdfx4?.keywords).toContain("pdf x1a vs x4");
    expect(pdfx4?.answer).toContain("transparency");

    expect(getToolPage("brochure-size-guide")?.specTable?.rows.length).toBe(5);
    expect(getToolPage("postcard-size-guide")?.specTable?.rows.length).toBe(5);
  });

  it("maps format-specific tool slugs onto all 9 deep-linked workspace product profiles", () => {
    expect(inferProductForToolSlug("vistaprint-and-moo-business-card-size-bleed")).toBe("business_card");
    expect(inferProductForToolSlug("gotprint-and-uprinting-bleed-guide")).toBe("business_card");
    expect(inferProductForToolSlug("poster-maker")).toBe("poster");
    expect(inferProductForToolSlug("tri-fold-brochure-template")).toBe("brochure");
    expect(inferProductForToolSlug("eddm-direct-mail-postcard-size-guide")).toBe("eddm_flat");
    expect(inferProductForToolSlug("eddm-postcard-maker")).toBe("eddm_flat");
    expect(inferProductForToolSlug("rack-card-maker")).toBe("rack_card");
    expect(inferProductForToolSlug("door-hanger-maker")).toBe("door_hanger");
    expect(inferProductForToolSlug("letterhead-format-guide")).toBe("letterhead");
    expect(inferProductForToolSlug("ai-flyer-generator")).toBe("flyer");
    expect(inferProductForToolSlug("rich-black-cmyk-print-guide")).toBeUndefined();
  });

  it("registers all 8 V3 commercial pillars including 1-Click PDF Repair and QR makers", () => {
    const v3Slugs = [
      "fix-pdf-for-print",
      "qr-code-business-card-maker",
      "double-sided-business-card-maker",
      "door-hanger-maker",
      "rack-card-maker",
      "eddm-postcard-maker",
      "qr-code-flyer-maker",
      "gotprint-and-uprinting-bleed-guide"
    ] as const;
    for (const slug of v3Slugs) {
      const page = getToolPage(slug);
      expect(page, slug).toBeDefined();
      expect(page?.specTable?.rows.length).toBeGreaterThanOrEqual(3);
      expect(page?.faq.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("explicitly allows all major AI answer-engine crawlers and avoids blocking linked noindex /login in robots.txt", () => {
    const config = robots();
    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    const defaultRule = rules.find((r) => r.userAgent === "*");
    expect(defaultRule?.disallow).toEqual(["/admin", "/api"]);
    const aiRule = rules.find((r) => Array.isArray(r.userAgent));
    expect(aiRule?.disallow).toEqual(["/admin", "/api"]);
    expect(aiRule?.userAgent).toEqual(
      expect.arrayContaining([
        "GPTBot",
        "OAI-SearchBot",
        "ChatGPT-User",
        "PerplexityBot",
        "ClaudeBot",
        "Claude-Web",
        "Google-Extended",
        "Applebot-Extended"
      ])
    );
  });

  it("ships favicon.ico, icon.svg, apple-touch-icon.png, and llms-full.txt with entity disambiguation", () => {
    expect(existsSync("public/favicon.ico")).toBe(true);
    expect(existsSync("public/apple-touch-icon.png")).toBe(true);
    expect(existsSync("src/app/icon.svg")).toBe(true);
    expect(existsSync("public/llms-full.txt")).toBe(true);

    const llmsFull = readFileSync("public/llms-full.txt", "utf8");
    expect(llmsFull).toContain("Trimproof Limited");
    expect(llmsFull).toContain("$12");
    expect(llmsFull).toContain("$49/month");
    expect(llmsFull).toContain("PDF/X-1a:2001");
  });

  it("eliminates dead pressforge.com links from email-signup and enables Stripe CSP form-action + HTTP/2", () => {
    const emailRoute = readFileSync("src/app/api/email-signup/route.ts", "utf8");
    expect(emailRoute).not.toContain("pressforge.com");
    expect(emailRoute).toContain("Trim Proof");

    const nextConfig = readFileSync("next.config.ts", "utf8");
    const nginxConfig = readFileSync("deploy/nginx.trimproof.conf", "utf8");
    expect(nextConfig).toContain("https://billing.stripe.com");
    expect(nextConfig).toContain("https://checkout.stripe.com");
    expect(nextConfig).toContain("htmlLimitedBots");
    expect(nginxConfig).toContain("https://billing.stripe.com");
    expect(nginxConfig).toContain("listen 443 ssl http2;");
    expect(existsSync("src/app/not-found.tsx")).toBe(true);
    expect(existsSync("src/app/terms/page.tsx")).toBe(true);

    // Ensure PdfPreflightInspector lazy-loads client-pdf-inspector dynamically rather than statically importing pdf-lib
    const inspectorComponent = readFileSync("src/components/pdf-preflight-inspector.tsx", "utf8");
    expect(inspectorComponent).not.toMatch(/from\s+["']pdf-lib["']/);
    expect(inspectorComponent).toContain('await import("@/lib/print/client-pdf-inspector")');
  });
});
