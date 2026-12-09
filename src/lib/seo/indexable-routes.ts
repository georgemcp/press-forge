import type { MetadataRoute } from "next";
import { getSiteOrigin } from "@/lib/seo/site-url";
import { shouldShowPdfInspector, toolPages } from "@/lib/seo/tool-pages";

export type SitemapChangeFrequency = NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;

export interface IndexableRouteEntry {
  path: string;
  url: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  changeFrequency: SitemapChangeFrequency;
  priority: number;
  categories: string[];
}

const NEW_2026_12_PILLAR_SLUGS = new Set<string>([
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
]);

const SPEC_TABLE_UPGRADED_2026_12_SLUGS = new Set<string>([
  "tri-fold-brochure-template",
  "brochure-size-guide",
  "postcard-size-guide",
  "letterhead-format-guide",
  "pdfx-4-print-ready-pdf",
  "rgb-to-cmyk-pdf"
]);

export function getToolPageTimestamps(slug: string): { publishedAt: string; updatedAt: string } {
  if (NEW_2026_12_PILLAR_SLUGS.has(slug)) {
    return {
      publishedAt: "2026-12-09T20:08:36Z",
      updatedAt: "2026-12-09T20:08:36Z"
    };
  }

  if (SPEC_TABLE_UPGRADED_2026_12_SLUGS.has(slug)) {
    return {
      publishedAt: "2026-06-07T00:00:00Z",
      updatedAt: "2026-12-09T19:30:00Z"
    };
  }

  if (shouldShowPdfInspector(slug)) {
    return {
      publishedAt: "2026-06-07T00:00:00Z",
      updatedAt: "2026-12-09T18:30:00Z"
    };
  }

  return {
    publishedAt: "2026-06-07T00:00:00Z",
    updatedAt: "2026-12-09T17:00:00Z"
  };
}

export function getIndexableRoutes(origin = getSiteOrigin()): IndexableRouteEntry[] {
  const normalizedOrigin = origin.replace(/\/+$/, "");

  const coreRoutes: IndexableRouteEntry[] = [
    {
      path: "/",
      url: `${normalizedOrigin}/`,
      title: "Trim Proof | Print-Ready PDF/X Generator & Prepress Preflight Studio",
      description:
        "Create flyers, posters, brochures, business cards, postcards, and letterhead with AI-assisted artwork and deterministic PDF/X-1a preflight checks for bleed, crop marks, CMYK, 300 DPI, and embedded vector fonts.",
      publishedAt: "2026-06-04T00:00:00Z",
      updatedAt: "2026-12-09T22:30:00Z",
      changeFrequency: "weekly",
      priority: 1,
      categories: ["Print-Ready PDF/X", "PDF Preflight", "Prepress Studio"]
    },
    {
      path: "/about",
      url: `${normalizedOrigin}/about`,
      title: "About Trim Proof",
      description:
        "Trim Proof creates print-ready PDF/X proofs from plain-English briefs, with deterministic checks for bleed, crop marks, CMYK-oriented output, vector text, DPI, and preflight.",
      publishedAt: "2026-06-06T00:00:00Z",
      updatedAt: "2026-12-09T20:08:36Z",
      changeFrequency: "monthly",
      priority: 0.65,
      categories: ["About Trim Proof", "Prepress Architecture"]
    },
    {
      path: "/tools",
      url: `${normalizedOrigin}/tools`,
      title: "Print-Ready PDF Tools and Prepress Guides",
      description:
        "Browse Trim Proof tools and guides for print-ready PDFs, AI flyers, AI posters, AI brochures, AI business cards, postcard makers, letterhead makers, CMYK, rich black, 300 DPI, bleed, crop marks, PDF/X, VistaPrint/MOO specs, Canva exports, and preflight.",
      publishedAt: "2026-06-06T00:00:00Z",
      updatedAt: "2026-12-09T20:08:36Z",
      changeFrequency: "weekly",
      priority: 0.85,
      categories: ["Prepress Guides", "Print Tools Directory"]
    },
    {
      path: "/pricing",
      url: `${normalizedOrigin}/pricing`,
      title: "Trim Proof Pricing — Free Demo, $12 Single Export Credit, $49/mo Pro",
      description:
        "Try a free watermarked demo proof with full 6-point PDF/X preflight checks, buy one $12 clean PDF/X-1a export credit, or use Trim Proof Pro at $49/month for 15 clean exports.",
      publishedAt: "2026-06-06T00:00:00Z",
      updatedAt: "2026-12-09T20:08:36Z",
      changeFrequency: "monthly",
      priority: 0.7,
      categories: ["Pricing", "PDF/X Export Credits"]
    },
    {
      path: "/privacy",
      url: `${normalizedOrigin}/privacy`,
      title: "Trim Proof Privacy Policy",
      description:
        "How Trim Proof handles analytics, email signups, billing, AI-generated assets, and print proof data.",
      publishedAt: "2026-06-05T00:00:00Z",
      updatedAt: "2026-12-09T20:08:36Z",
      changeFrequency: "yearly",
      priority: 0.3,
      categories: ["Privacy Policy", "Trust & Legal"]
    },
    {
      path: "/terms",
      url: `${normalizedOrigin}/terms`,
      title: "Trim Proof Terms of Service",
      description:
        "Terms governing Trim Proof accounts, free watermarked demo proofs, $12 export credits, $49/month Trim Proof Pro subscriptions, preflight credit protection, and print-handoff responsibilities.",
      publishedAt: "2026-12-09T20:08:36Z",
      updatedAt: "2026-12-09T20:08:36Z",
      changeFrequency: "yearly",
      priority: 0.3,
      categories: ["Terms of Service", "Trust & Legal"]
    }
  ];

  const toolRoutes: IndexableRouteEntry[] = toolPages.map((page) => {
    const { publishedAt, updatedAt } = getToolPageTimestamps(page.slug);
    const isNewOrUpgradedPillar =
      NEW_2026_12_PILLAR_SLUGS.has(page.slug) || SPEC_TABLE_UPGRADED_2026_12_SLUGS.has(page.slug);
    return {
      path: `/tools/${page.slug}`,
      url: `${normalizedOrigin}/tools/${page.slug}`,
      title: page.title,
      description: page.answer,
      publishedAt,
      updatedAt,
      changeFrequency: "monthly",
      priority: isNewOrUpgradedPillar ? 0.8 : 0.75,
      categories: page.keywords.slice(0, 3)
    };
  });

  return [...coreRoutes, ...toolRoutes];
}
