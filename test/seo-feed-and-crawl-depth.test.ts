import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as getFeedRoute } from "@/app/feed.xml/route";
import sitemap from "@/app/sitemap";
import { getIndexableRoutes, getToolPageTimestamps } from "@/lib/seo/indexable-routes";
import { buildRssFeedXml, escapeXml, toRfc822Utc, WEBSUB_HUB_URL } from "@/lib/seo/rss-feed";
import { toolPages } from "@/lib/seo/tool-pages";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("SEO sitemap determinism, RSS 2.0 WebSub feed & Crawl-Depth-1 discovery", () => {
  const new202612Slugs = [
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

  it("emits deterministic, non-drifting lastModified ISO timestamps across all 58 sitemap URLs", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-09T23:00:00Z"));
    const firstSnapshot = sitemap();

    vi.setSystemTime(new Date("2027-06-15T10:30:00Z"));
    const secondSnapshot = sitemap();

    expect(firstSnapshot).toHaveLength(58);
    expect(secondSnapshot).toEqual(firstSnapshot);

    const urls = firstSnapshot.map((entry) => entry.url);
    expect(new Set(urls).size).toBe(58);

    for (const entry of firstSnapshot) {
      expect(typeof entry.lastModified).toBe("string");
      expect(Number.isFinite(Date.parse(String(entry.lastModified)))).toBe(true);
    }

    // Newly published 2026-12 DataForSEO pillars carry their true December 2026 publish date,
    // while June 2026 guides preserve their June 2026 publish date and December 2026 modified date
    for (const slug of new202612Slugs) {
      const timestamps = getToolPageTimestamps(slug);
      expect(timestamps.publishedAt).toBe("2026-12-09T20:08:36Z");
      expect(timestamps.updatedAt).toBe("2026-12-09T20:08:36Z");
    }
    const juneGuideTimestamps = getToolPageTimestamps("tri-fold-brochure-template");
    expect(juneGuideTimestamps.publishedAt).toBe("2026-06-07T00:00:00Z");
    expect(juneGuideTimestamps.updatedAt).toBe("2026-12-09T19:30:00Z");
  });

  it("serves a standards-compliant RSS 2.0 + Atom WebSub feed covering all 58 indexable URLs", async () => {
    const response = getFeedRoute();
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("application/rss+xml; charset=utf-8");
    expect(response.headers.get("Cache-Control")).toContain("public");

    const linkHeader = response.headers.get("Link") ?? "";
    expect(linkHeader).toContain(`<${WEBSUB_HUB_URL}>; rel="hub"`);
    expect(linkHeader).toContain('<https://trimproof.com/feed.xml>; rel="self"');

    const xml = await response.text();
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">');
    expect(xml).toContain('<atom:link href="https://trimproof.com/feed.xml" rel="self" type="application/rss+xml" />');
    expect(xml).toContain(`<atom:link href="${WEBSUB_HUB_URL}" rel="hub" />`);

    // Must not contain any raw unescaped ampersands
    const unescapedAmpersands = xml.match(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g);
    expect(unescapedAmpersands).toBeNull();

    const itemBlocks = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
    expect(itemBlocks).toHaveLength(58);

    const itemLinks = itemBlocks.map((block) => block.match(/<link>([^<]+)<\/link>/)?.[1] ?? "");
    const itemGuids = itemBlocks.map(
      (block) => block.match(/<guid isPermaLink="true">([^<]+)<\/guid>/)?.[1] ?? ""
    );
    expect(itemLinks).toEqual(itemGuids);

    const sitemapUrls = sitemap().map((entry) => entry.url);
    expect(new Set(itemLinks)).toEqual(new Set(sitemapUrls));

    // Excluded non-indexable routes must never leak into the feed
    for (const blocked of ["/app", "/login", "/signup", "/admin", "/api"]) {
      expect(itemLinks.some((u) => new URL(u).pathname.startsWith(blocked))).toBe(false);
    }

    // Items must be ordered reverse-chronologically by pubDate and atom:updated
    const updatedTimestamps = itemBlocks.map((block) => {
      const updated = block.match(/<atom:updated>([^<]+)<\/atom:updated>/)?.[1] ?? "";
      const pubDate = block.match(/<pubDate>([^<]+)<\/pubDate>/)?.[1] ?? "";
      const parsedIso = Date.parse(updated);
      const parsedRfc = Date.parse(pubDate);
      expect(Number.isFinite(parsedIso)).toBe(true);
      expect(parsedRfc).toBe(parsedIso);
      return parsedIso;
    });

    for (let i = 1; i < updatedTimestamps.length; i += 1) {
      expect(updatedTimestamps[i]).toBeLessThanOrEqual(updatedTimestamps[i - 1]);
    }
  });

  it("handles XML escaping, custom origins with trailing slashes, and invalid date edge cases", () => {
    expect(escapeXml("")).toBe("");
    expect(escapeXml(`A & B <tag attr="x" single='y'>]]>`)).toBe(
      "A &amp; B &lt;tag attr=&quot;x&quot; single=&apos;y&apos;&gt;]]&gt;"
    );

    expect(toRfc822Utc("2026-12-09T20:08:36Z")).toBe("Wed, 09 Dec 2026 20:08:36 GMT");
    expect(() => toRfc822Utc("not-a-valid-date")).toThrow(/Invalid ISO timestamp/);

    const customXml = buildRssFeedXml("https://preview.trimproof.com///");
    expect(customXml).toContain('<link>https://preview.trimproof.com/</link>');
    expect(customXml).toContain(
      '<atom:link href="https://preview.trimproof.com/feed.xml" rel="self" type="application/rss+xml" />'
    );
    expect(customXml).not.toContain("preview.trimproof.com//");

    const customRoutes = getIndexableRoutes("https://preview.trimproof.com/");
    expect(customRoutes[0]?.url).toBe("https://preview.trimproof.com/");
    expect(customRoutes[1]?.url).toBe("https://preview.trimproof.com/about");
  });

  it("exposes <link rel='alternate' type='application/rss+xml'> in RootLayout <head> and keeps all 58 URLs visible at Crawl Depth = 1 from /", () => {
    const layoutSrc = readFileSync("src/app/layout.tsx", "utf8");
    expect(layoutSrc).toContain("<head>");
    expect(layoutSrc).toContain('rel="alternate"');
    expect(layoutSrc).toContain('type="application/rss+xml"');
    expect(layoutSrc).toContain("/feed.xml");

    const marketingSrc = readFileSync("src/components/marketing-site.tsx", "utf8");
    const chromeSrc = readFileSync("src/components/site-chrome.tsx", "utf8");

    // Ensure printGuides on the homepage is NOT trapped inside a collapsed <details> element
    const marketingJsx = marketingSrc.slice(marketingSrc.indexOf("export function MarketingSite()"));
    expect(marketingJsx).not.toContain("<details");

    // Verify all 58 indexable paths are linked in visible (non-<details>) homepage + chrome JSX/data
    const chromeOutsideDetails = chromeSrc.replace(/<details[\s\S]*?<\/details>/g, "");
    const visibleCombined = `${marketingSrc}\n${chromeOutsideDetails}`;

    const expectedPaths = [
      "/",
      "/about",
      "/tools",
      "/pricing",
      "/privacy",
      "/terms",
      ...toolPages.map((p) => `/tools/${p.slug}`)
    ];
    expect(expectedPaths).toHaveLength(58);

    for (const routePath of expectedPaths) {
      const escaped = routePath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      expect(new RegExp(`["']${escaped}["']`).test(visibleCombined), `Visible Crawl-Depth-1 link for ${routePath}`).toBe(
        true
      );
    }

    // Verify all 10 newly shipped DataForSEO guides + /terms + /sitemap.xml + /feed.xml are also in SiteFooter
    for (const slug of new202612Slugs) {
      expect(chromeOutsideDetails, `SiteFooter link for /tools/${slug}`).toContain(`/tools/${slug}`);
    }
    expect(chromeOutsideDetails).toContain('href="/terms"');
    expect(chromeOutsideDetails).toContain('href="/sitemap.xml"');
    expect(chromeOutsideDetails).toContain('href="/feed.xml"');
  });
});
