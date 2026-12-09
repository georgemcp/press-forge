import { getIndexableRoutes } from "@/lib/seo/indexable-routes";
import { getSiteOrigin, RSS_FEED_TITLE } from "@/lib/seo/site-url";

export const WEBSUB_HUB_URL = "https://pubsubhubbub.appspot.com/";

// W3C XML 1.0 Section 2.2 valid Char excludes C0 controls (except \t, \n, \r), lone UTF-16 surrogates, and \uFFFE/\uFFFF.
const INVALID_XML_10_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;
const LONE_SURROGATE_RE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;

export function escapeXml(value: string): string {
  return value
    .replace(LONE_SURROGATE_RE, "\uFFFD")
    .replace(INVALID_XML_10_CHARS_RE, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function toRfc822Utc(isoTimestamp: string): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid ISO timestamp for RSS feed: ${isoTimestamp}`);
  }
  return parsed.toUTCString();
}

export function buildRssFeedXml(origin = getSiteOrigin()): string {
  const normalizedOrigin = origin.replace(/\/+$/, "");
  const feedUrl = `${normalizedOrigin}/feed.xml`;
  const routes = getIndexableRoutes(normalizedOrigin);

  const sortedRoutes = [...routes].sort((a, b) => {
    const updatedDiff = Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
    if (updatedDiff !== 0) {
      return updatedDiff;
    }
    const publishedDiff = Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
    if (publishedDiff !== 0) {
      return publishedDiff;
    }
    return a.url.localeCompare(b.url);
  });

  const latestUpdatedAt = sortedRoutes[0]?.updatedAt ?? "2026-12-09T20:08:36Z";

  const itemsXml = sortedRoutes
    .map((entry) => {
      const categoriesXml = entry.categories
        .map((category) => `      <category>${escapeXml(category)}</category>`)
        .join("\n");

      return [
        "    <item>",
        `      <title>${escapeXml(entry.title)}</title>`,
        `      <link>${escapeXml(entry.url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(entry.url)}</guid>`,
        `      <description>${escapeXml(entry.description)}</description>`,
        `      <pubDate>${escapeXml(toRfc822Utc(entry.updatedAt))}</pubDate>`,
        `      <atom:updated>${escapeXml(entry.updatedAt)}</atom:updated>`,
        ...(categoriesXml ? [categoriesXml] : []),
        "    </item>"
      ].join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(RSS_FEED_TITLE)}</title>`,
    `    <link>${escapeXml(`${normalizedOrigin}/`)}</link>`,
    `    <description>${escapeXml(
      "Print-ready PDF/X-1a workflow tools, 300 DPI dimension charts, 0.125 in bleed guides, CMYK ICC specifications, and deterministic prepress preflight checks from Trim Proof."
    )}</description>`,
    "    <language>en-us</language>",
    `    <lastBuildDate>${escapeXml(toRfc822Utc(latestUpdatedAt))}</lastBuildDate>`,
    "    <ttl>60</ttl>",
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    `    <atom:link href="${escapeXml(WEBSUB_HUB_URL)}" rel="hub" />`,
    itemsXml,
    "  </channel>",
    "</rss>",
    ""
  ].join("\n");
}
