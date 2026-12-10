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

const V3_2026_12_COMMERCIAL_SLUGS = new Set<string>([
  "fix-pdf-for-print",
  "qr-code-business-card-maker",
  "double-sided-business-card-maker",
  "door-hanger-maker",
  "rack-card-maker",
  "eddm-postcard-maker",
  "qr-code-flyer-maker",
  "gotprint-and-uprinting-bleed-guide"
]);

export function getToolPageTimestamps(slug: string): { publishedAt: string; updatedAt: string } {
  if (V3_2026_12_COMMERCIAL_SLUGS.has(slug)) {
    return {
      publishedAt: "2026-12-10T21:00:00Z",
      updatedAt: "2026-12-10T21:00:00Z"
    };
  }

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
      title: "Trim Proof | Print-Ready PDF/X-1a Studio & 1-Click PDF Prepress Fixer",
      description:
        "Create 1- or 2-sided flyers, posters, brochures, business cards, postcards, letterhead, rack cards, door hangers, and USPS EDDM flats—or repair Canva, Figma, and Word PDFs in 1 click into verified ISO PDF/X-1a:2001 (%PDF-1.3).",
      publishedAt: "2026-06-04T00:00:00Z",
      updatedAt: "2026-12-10T21:00:00Z",
      changeFrequency: "weekly",
      priority: 1,
      categories: ["Print-Ready PDF/X", "1-Click PDF Repair", "Prepress Studio"]
    },
    {
      path: "/about",
      url: `${normalizedOrigin}/about`,
      title: "About Trim Proof",
      description:
        "Trim Proof creates 1- and 2-sided ISO PDF/X-1a:2001 proofs across 9 formats and repairs existing Canva, Figma, and Word PDFs with 0.125 in bleed, CMYK ICC profiles, 24 static print fonts, and automated preflight verification.",
      publishedAt: "2026-06-06T00:00:00Z",
      updatedAt: "2026-12-10T21:00:00Z",
      changeFrequency: "monthly",
      priority: 0.65,
      categories: ["About Trim Proof", "Prepress Architecture"]
    },
    {
      path: "/tools",
      url: `${normalizedOrigin}/tools`,
      title: "Print-Ready PDF Tools and Prepress Guides",
      description:
        "Browse 60 Trim Proof tools and prepress guides covering 1-click PDF repair, QR business cards, 2-sided cards, rack cards, door hangers, EDDM flats, GotPrint/VistaPrint/MOO specs, CMYK, 300 DPI, bleed, and PDF/X-1a.",
      publishedAt: "2026-06-06T00:00:00Z",
      updatedAt: "2026-12-10T21:00:00Z",
      changeFrequency: "weekly",
      priority: 0.85,
      categories: ["Prepress Guides", "Print Tools Directory"]
    },
    {
      path: "/pricing",
      url: `${normalizedOrigin}/pricing`,
      title: "Trim Proof Pricing — Free Studio, $12 Export Credit, $49/mo Pro",
      description:
        "Test the live studio free with zero signup + 3 watermarked 4K previews, buy one $12 clean ISO PDF/X-1a credit (or 1-Click PDF Repair), or upgrade to Trim Proof Pro ($49/month for 15 exports, CSV cards & client links).",
      publishedAt: "2026-06-06T00:00:00Z",
      updatedAt: "2026-12-10T21:00:00Z",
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
        "Terms governing Trim Proof accounts, free studio previews, $12 export credits & PDF repair, $49/month Pro subscriptions, Export Vault 14-day typo re-exports, and print-handoff responsibilities.",
      publishedAt: "2026-12-09T20:08:36Z",
      updatedAt: "2026-12-10T21:00:00Z",
      changeFrequency: "yearly",
      priority: 0.3,
      categories: ["Terms of Service", "Trust & Legal"]
    }
  ];

  const toolRoutes: IndexableRouteEntry[] = toolPages.map((page) => {
    const { publishedAt, updatedAt } = getToolPageTimestamps(page.slug);
    const isNewOrUpgradedPillar =
      V3_2026_12_COMMERCIAL_SLUGS.has(page.slug) ||
      NEW_2026_12_PILLAR_SLUGS.has(page.slug) ||
      SPEC_TABLE_UPGRADED_2026_12_SLUGS.has(page.slug);
    return {
      path: `/tools/${page.slug}`,
      url: `${normalizedOrigin}/tools/${page.slug}`,
      title: page.title,
      description: page.answer,
      publishedAt,
      updatedAt,
      changeFrequency: "monthly",
      priority: V3_2026_12_COMMERCIAL_SLUGS.has(page.slug) ? 0.82 : isNewOrUpgradedPillar ? 0.8 : 0.75,
      categories: page.keywords.slice(0, 3)
    };
  });

  return [...coreRoutes, ...toolRoutes];
}
