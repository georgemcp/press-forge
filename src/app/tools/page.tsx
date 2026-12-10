import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileCheck2, Layers3, SearchCheck } from "lucide-react";
import { TrackedCtaLink } from "@/components/marketing-client";
import { PdfPreflightInspector } from "@/components/pdf-preflight-inspector";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { buildIndexableAlternates, getSiteOrigin } from "@/lib/seo/site-url";
import { getToolPage, toolPages, type ToolPage } from "@/lib/seo/tool-pages";

export const metadata: Metadata = {
  title: "Print-Ready PDF Tools and Prepress Guides",
  description:
    "Browse Trim Proof tools and guides for print-ready PDFs, AI flyers, AI posters, AI brochures, AI business cards, postcard makers, letterhead makers, CMYK, rich black, 300 DPI, bleed, crop marks, PDF/X, VistaPrint/MOO specs, Canva exports, and preflight.",
  alternates: buildIndexableAlternates("/tools"),
  openGraph: {
    title: "Print-Ready PDF Tools and Prepress Guides",
    description:
      "A crawlable hub for Trim Proof's print-ready PDF tools, Canva guides, prepress checks, printer bleed specs, templates, and AI print-proof workflows.",
    url: "/tools",
    siteName: "Trim Proof",
    type: "website",
    images: [
      {
        url: "/trim-proof-workspace-concept.png",
        width: 1440,
        height: 1000,
        alt: "Trim Proof workspace showing brief intake, print geometry preview, and PDF/X preflight checks."
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Print-Ready PDF Tools and Prepress Guides",
    description:
      "Browse print-ready PDF tools and guides for CMYK, bleed, crop marks, 300 DPI, PDF/X, Canva exports, and preflight.",
    images: ["/trim-proof-workspace-concept.png"]
  }
};

const toolGroups = [
  {
    title: "Start a print-ready PDF",
    description: "Core paths for turning a brief or PDF question into a checked production handoff.",
    slugs: [
      "fix-pdf-for-print",
      "print-ready-pdf-generator",
      "ai-flyer-generator",
      "ai-business-card-generator",
      "double-sided-business-card-maker",
      "qr-code-business-card-maker",
      "qr-code-flyer-maker",
      "poster-maker",
      "brochure-maker",
      "postcard-maker",
      "rack-card-maker",
      "door-hanger-maker",
      "eddm-postcard-maker",
      "letterhead-maker",
      "free-ai-flyer-generator",
      "free-ai-business-card-generator",
      "free-poster-maker",
      "free-brochure-maker",
      "free-postcard-maker",
      "free-letterhead-maker"
    ]
  },
  {
    title: "Prepress checks, CMYK, fonts, and 300 DPI",
    description: "File-prep checks for print geometry, rich black CMYK formulas, embedded vector fonts, 300 DPI image math, PDF standards, and preflight evidence.",
    slugs: [
      "online-pdf-prepress-tools",
      "prepress-checklist",
      "prepress-automation-software",
      "pdf-preflight-checker",
      "print-ready-artwork",
      "rich-black-cmyk-print-guide",
      "print-resolution-300-dpi-guide",
      "embed-fonts-in-pdf-for-print",
      "pdf-to-cmyk-converter",
      "rgb-to-cmyk-pdf",
      "pdfx-1a-generator",
      "pdfx-4-print-ready-pdf"
    ]
  },
  {
    title: "Bleed, crop marks, and design-app exports",
    description:
      "Troubleshooting for 0.125 in & 3mm full-bleed artwork, Canva, Figma, Word & PowerPoint handoffs, printer uploaders, and export settings.",
    slugs: [
      "what-is-bleed-in-printing",
      "add-bleed-to-pdf-online",
      "add-crop-marks-to-pdf",
      "canva-print-ready-pdf",
      "canva-cmyk-print-quality",
      "canva-bleed-and-crop-marks",
      "figma-to-cmyk-print-ready-pdf",
      "word-and-powerpoint-to-print-ready-pdf"
    ]
  },
  {
    title: "Supported product templates",
    description: "Starter-product pages for formats Trim Proof currently supports.",
    slugs: [
      "business-card-pdf-template",
      "flyer-pdf-template",
      "poster-pdf-template",
      "tri-fold-brochure-template",
      "postcard-pdf-template",
      "letterhead-pdf-template"
    ]
  },
  {
    title: "Supported product size guides",
    description:
      "Dimension, format, bleed, pixel, margin, panel, VistaPrint/MOO, and USPS EDDM direct-mail guides for supported flyer, poster, brochure, card, postcard, and letterhead proofs.",
    slugs: [
      "flyer-size-guide",
      "poster-size-guide",
      "brochure-size-guide",
      "business-card-size-guide",
      "business-card-pixel-size",
      "business-card-bleed-size",
      "vistaprint-and-moo-business-card-size-bleed",
      "gotprint-and-uprinting-bleed-guide",
      "postcard-size-guide",
      "eddm-direct-mail-postcard-size-guide",
      "rack-card-size-and-bleed-guide",
      "door-hanger-size-and-bleed-guide",
      "letterhead-format-guide"
    ]
  },
  {
    title: "Proofing and software research",
    description: "Guides for separating print-production checks from approval, markup, and review-routing tools.",
    slugs: ["online-proofing-software"]
  }
] as const;

function getGroupPages(slugs: readonly string[]) {
  return slugs
    .map((slug) => getToolPage(slug))
    .filter((page): page is ToolPage => Boolean(page));
}

function ToolsJsonLd() {
  const origin = getSiteOrigin();
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Trim Proof", item: `${origin}/` },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${origin}/tools` }
        ]
      },
      {
        "@type": "CollectionPage",
        "@id": `${origin}/tools#collection`,
        name: "Print-Ready PDF Tools and Prepress Guides",
        url: `${origin}/tools`,
        isPartOf: {
          "@id": `${origin}/#website`
        },
        description:
          "A collection of Trim Proof tools and guides for print-ready PDFs, AI print proofs, CMYK, bleed, crop marks, 300 DPI, PDF/X, Canva exports, and preflight."
      },
      {
        "@type": "ItemList",
        "@id": `${origin}/tools#itemlist`,
        name: "Trim Proof tool pages",
        numberOfItems: toolPages.length,
        itemListElement: toolPages.map((page, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: page.title,
          url: `${origin}/tools/${page.slug}`
        }))
      }
    ]
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}

export default function ToolsIndexPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <ToolsJsonLd />
      <SiteHeader current="tools" />

      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-[0.72fr_0.28fr]">
          <div>
            <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs font-semibold text-muted">
              <Link className="hover:text-surface-ink" href="/">
                Trim Proof
              </Link>
              <span aria-hidden>/</span>
              <span className="text-surface-ink">Tools &amp; Prepress Guides</span>
            </nav>
            <SearchCheck aria-hidden className="h-7 w-7 text-brand" />
            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.06] text-surface-ink sm:text-5xl">
              Print-ready PDF tools and prepress guides
            </h1>
            <div className="paper-card mt-6 rounded-[8px] p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-brand">Direct answer</p>
              <p className="mt-2 text-lg leading-8 text-surface-ink">
                Trim Proof creates checked 1- and 2-sided ISO <code className="rounded bg-surface-strong px-1.5 py-0.5 text-sm font-semibold">PDF/X-1a:2001</code> proofs across all 9 commercial print formats, repairs uploaded Canva/Figma/Word PDFs via 1-Click Fix My Existing PDF, and lets you inspect bleed boxes, RGB vectors, fonts, and DPI locally for free.
              </p>
            </div>
            <p className="mt-5 max-w-3xl text-base leading-7 text-muted">
              Browse all {toolPages.length} guides and workflow tools below covering flyers, posters, 6-panel tri-fold brochures, 2-sided &amp; QR business cards, postcards, letterhead, 4 x 9 rack cards, 4.25 x 11 door hangers, and 9 x 6.5 USPS EDDM flats.
            </p>
          </div>
          <aside className="paper-card rounded-[10px] p-5">
            <FileCheck2 aria-hidden className="h-6 w-6 text-success" />
            <h2 className="mt-4 font-display text-2xl font-bold text-surface-ink">All {toolPages.length} tools &amp; guides</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              DataForSEO-backed print tools and prepress specifications covering ISO PDF/X-1a, CMYK ICC profiles, 300 DPI optical checks, QR codes, EDDM, GotPrint/VistaPrint/MOO, and 1-click PDF repair.
            </p>
            <div className="mt-5 grid gap-2.5">
              <TrackedCtaLink
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-accent px-4 text-sm font-bold text-accent-ink transition hover:opacity-95"
                event="dummy_proof_started"
                href="/app"
                source="tools_hub_studio"
              >
                Open studio (no signup)
                <ArrowRight aria-hidden className="h-4 w-4" />
              </TrackedCtaLink>
              <TrackedCtaLink
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-surface-ink px-4 text-xs font-bold text-white transition hover:opacity-92"
                event="fix_pdf_bridge_clicked"
                href="/app?tab=fix_pdf"
                source="tools_hub_fix_pdf"
              >
                1-Click Fix My Existing PDF
                <ArrowRight aria-hidden className="h-3.5 w-3.5" />
              </TrackedCtaLink>
            </div>
          </aside>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-12">
          <PdfPreflightInspector source="tools_hub" />
        </section>

        <section className="border-y border-border bg-surface">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12">
            {toolGroups.map((group) => {
              const pages = getGroupPages(group.slugs);
              const headingId = `${group.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-heading`;
              return (
                <section key={group.title} aria-labelledby={headingId}>
                  <div className="flex items-start gap-3">
                    <Layers3 aria-hidden className="mt-1 h-5 w-5 shrink-0 text-brand" />
                    <div>
                      <h2 id={headingId} className="font-display text-3xl font-bold text-surface-ink">
                        {group.title}
                      </h2>
                      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">{group.description}</p>
                    </div>
                  </div>
                  <div className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {pages.map((page) => (
                      <Link
                        key={page.slug}
                        className="group flex flex-col justify-between rounded-[8px] border border-border bg-background p-4 transition hover:border-brand"
                        href={`/tools/${page.slug}`}
                      >
                        <div>
                          <span className="inline-block rounded bg-surface px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-brand">
                            {page.pageType === "guide" ? "Prepress Guide" : "Proof Workflow"}
                          </span>
                          <span className="mt-2 block font-display text-lg font-bold text-surface-ink">{page.title}</span>
                          <span className="mt-2 block text-sm leading-6 text-muted">{page.metaDescription}</span>
                        </div>
                        <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand">
                          Open {page.pageType === "guide" ? "guide" : "tool"}
                          <ArrowRight aria-hidden className="h-4 w-4 transition group-hover:translate-x-1" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 py-14">
          <h2 className="font-display text-3xl font-bold text-surface-ink">What makes these pages different?</h2>
          <div className="mt-6 divide-y divide-border border-y border-border">
            <article className="grid gap-3 py-5 md:grid-cols-[0.35fr_0.65fr]">
              <h3 className="font-display text-xl font-bold text-surface-ink">AI creative upstream</h3>
              <p className="text-base leading-7 text-muted">
                AI assists with background artwork and layout direction, while deliverable typography and PDF boxes stay in deterministic code.
              </p>
            </article>
            <article className="grid gap-3 py-5 md:grid-cols-[0.35fr_0.65fr]">
              <h3 className="font-display text-xl font-bold text-surface-ink">Prepress downstream</h3>
              <p className="text-base leading-7 text-muted">
                Every proof checks TrimBox, BleedBox, optional crop marks, embedded vector fonts, CMYK ICC profiles, 300 DPI effective resolution, and PDF/X-1a compliance.
              </p>
            </article>
            <article className="grid gap-3 py-5 md:grid-cols-[0.35fr_0.65fr]">
              <h3 className="font-display text-xl font-bold text-surface-ink">Bounded claims</h3>
              <p className="text-base leading-7 text-muted">
                Every page clearly states Trim Proof&apos;s supported starter formats and free-watermarked versus paid-clean boundaries without claiming universal PDF repair or guaranteed printer acceptance.
              </p>
            </article>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
