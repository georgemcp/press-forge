import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Sparkles, TableProperties, Wrench } from "lucide-react";
import { TrackedCtaLink } from "@/components/marketing-client";
import { PdfPreflightInspector } from "@/components/pdf-preflight-inspector";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { PRODUCT_PROFILES } from "@/lib/print/constants";
import { getToolPageTimestamps } from "@/lib/seo/indexable-routes";
import { getSiteOrigin } from "@/lib/seo/site-url";
import { getToolPageMetadata } from "@/lib/seo/tool-page-metadata";
import {
  getToolPage,
  inferProductForToolSlug,
  shouldShowPdfInspector,
  toolPages,
  type ToolPage
} from "@/lib/seo/tool-pages";

function buildConversionPaths(inferredProduct?: string) {
  const demoHref = inferredProduct
    ? `/signup?intent=demo&next=${encodeURIComponent(`/app?product=${inferredProduct}`)}`
    : "/signup?intent=demo&next=/app";
  const singleExportHref = inferredProduct
    ? `/signup?intent=single_export&next=/app%3Fmode%3Dadvanced%26product%3D${encodeURIComponent(inferredProduct)}`
    : "/signup?intent=single_export&next=/app%3Fmode%3Dadvanced";
  const proHref = inferredProduct
    ? `/signup?intent=pro&next=/app%3Fmode%3Dadvanced%26product%3D${encodeURIComponent(inferredProduct)}`
    : "/signup?intent=pro&next=/app%3Fmode%3Dadvanced";

  return [
    {
      id: "demo" as const,
      name: "Create a demo account",
      price: "$0",
      body: "Test the canvas with no signup, or create a free account for 3 watermarked 4K AI previews, .svg/.png logos, 100% K QR codes, and full preflight checks.",
      href: demoHref,
      cta: "Create demo account",
      event: "dummy_proof_started" as const
    },
    {
      id: "export" as const,
      name: "Buy one export credit",
      price: "$12",
      body: "Unlock 1 clean ISO PDF/X-1a:2001 (%PDF-1.3) export OR 1-Click Fix My Existing PDF (up to 24 pages), with 14-day free typo re-exports in your Vault.",
      href: singleExportHref,
      cta: "Buy export credit",
      event: "advanced_mode_selected" as const
    },
    {
      id: "pro" as const,
      name: "Use Trim Proof Pro",
      price: "$49/mo",
      body: "Get 15 monthly exports across all 9 formats & PDF repairs, plus CSV Front+Back business-card batching and shareable client proof links.",
      href: proHref,
      cta: "Start Pro",
      event: "advanced_mode_selected" as const
    }
  ];
}

interface ToolPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams() {
  return toolPages.map((page) => ({
    slug: page.slug
  }));
}

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getToolPage(slug);
  if (!page) {
    return {};
  }
  return getToolPageMetadata(page);
}

export default async function ToolLandingPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const page = getToolPage(slug);
  if (!page) {
    notFound();
  }
  const origin = getSiteOrigin();
  const isGuide = page.pageType === "guide";
  const { publishedAt, updatedAt } = getToolPageTimestamps(page.slug);
  const inferredProduct = inferProductForToolSlug(page.slug);
  const inferredProfile = inferredProduct ? PRODUCT_PROFILES[inferredProduct] : undefined;
  const conversionPaths = buildConversionPaths(inferredProduct);
  const formatDemoHref = conversionPaths[0].href;
  const formatSingleExportHref = conversionPaths[1].href;
  const instantStudioHref = inferredProduct ? `/app?product=${encodeURIComponent(inferredProduct)}` : "/app";
  const instantFixPdfHref = inferredProduct
    ? `/app?tab=fix_pdf&product=${encodeURIComponent(inferredProduct)}`
    : "/app?tab=fix_pdf";

  const faqSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Trim Proof", item: `${origin}/` },
          { "@type": "ListItem", position: 2, name: "Tools & Guides", item: `${origin}/tools` },
          { "@type": "ListItem", position: 3, name: page.title, item: `${origin}/tools/${page.slug}` }
        ]
      },
      isGuide
        ? {
            "@type": "Article",
            "@id": `${origin}/tools/${page.slug}#article`,
            headline: page.title,
            description: page.answer,
            inLanguage: "en-US",
            datePublished: publishedAt,
            dateModified: updatedAt,
            mainEntityOfPage: `${origin}/tools/${page.slug}`,
            speakable: {
              "@type": "SpeakableSpecification",
              cssSelector: [".direct-answer"]
            },
            image: `${origin}/trim-proof-workspace-concept.png`,
            keywords: page.keywords.join(", "),
            author: {
              "@type": "Organization",
              "@id": `${origin}/#organization`,
              name: "Trim Proof",
              url: `${origin}/`
            },
            publisher: {
              "@type": "Organization",
              "@id": `${origin}/#organization`,
              name: "Trim Proof",
              logo: {
                "@type": "ImageObject",
                url: `${origin}/apple-touch-icon.png`
              }
            }
          }
        : {
            "@type": "SoftwareApplication",
            "@id": `${origin}/tools/${page.slug}#software`,
            name: page.title,
            applicationCategory: "DesignApplication",
            operatingSystem: "Web",
            url: `${origin}/tools/${page.slug}`,
            description: page.answer,
            publisher: {
              "@id": `${origin}/#organization`
            },
            offers: {
              "@type": "AggregateOffer",
              priceCurrency: "USD",
              lowPrice: "0",
              highPrice: "49",
              offerCount: 3
            }
          },
      {
        "@type": "HowTo",
        name: `How to use ${page.title}`,
        step: page.steps.map((step, index) => ({
          "@type": "HowToStep",
          position: index + 1,
          name: step,
          text: step
        }))
      },
      {
        "@type": "FAQPage",
        mainEntity: page.faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer
          }
        }))
      }
    ]
  };
  const relatedPages = page.relatedSlugs
    .map((relatedSlug) => getToolPage(relatedSlug))
    .filter((relatedPage): relatedPage is ToolPage => Boolean(relatedPage));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <SiteHeader current="tools" />

      <main>
        <section className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted">
            <Link className="hover:text-surface-ink" href="/">
              Trim Proof
            </Link>
            <span aria-hidden>/</span>
            <Link className="hover:text-surface-ink" href="/tools">
              Tools &amp; Guides
            </Link>
            <span aria-hidden>/</span>
            <span className="text-surface-ink">{page.title}</span>
          </nav>

          <span className="inline-block rounded-[6px] border border-brand/30 bg-brand-soft px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-brand">
            {isGuide ? "Prepress Specification Guide" : "Print-Ready PDF/X Workflow"}
          </span>

          <h1 className="mt-4 font-display text-4xl font-bold leading-[1.06] text-surface-ink sm:text-5xl">{page.h1}</h1>

          <div className="direct-summary direct-answer paper-card mt-6 rounded-[10px] p-5 sm:p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-brand">Direct answer</p>
            <p className="mt-2 text-lg leading-8 text-surface-ink">{page.answer}</p>
          </div>

          <p className="mt-5 text-base leading-7 text-muted">{page.intent}</p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <TrackedCtaLink
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[8px] bg-accent px-5 text-sm font-bold text-accent-ink shadow-sm transition hover:opacity-95"
              event="dummy_proof_started"
              href={instantStudioHref}
              source={`tool_instant_studio_${page.slug}`}
            >
              <Sparkles aria-hidden className="h-4 w-4" />
              {inferredProfile
                ? `Open ${inferredProfile.label} Studio — No Signup`
                : "Open Live Studio — No Signup"}
              <ArrowRight aria-hidden className="h-4 w-4" />
            </TrackedCtaLink>
            <TrackedCtaLink
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[8px] border border-border bg-surface px-5 text-sm font-bold text-surface-ink transition hover:border-surface-ink"
              event="fix_pdf_bridge_clicked"
              href={instantFixPdfHref}
              source={`tool_instant_fix_${page.slug}`}
            >
              <Wrench aria-hidden className="h-4 w-4 text-brand" />
              1-Click Fix My Existing PDF
            </TrackedCtaLink>
          </div>

          {inferredProfile ? (
            <div className="mt-6 flex flex-col gap-3 rounded-[8px] border border-brand/30 bg-brand-soft/45 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm">
                <p className="font-display font-bold text-surface-ink">
                  Supported {inferredProfile.label} profile: {inferredProfile.trimWidthIn} x {inferredProfile.trimHeightIn} in trim · +{inferredProfile.bleedIn} in bleed · {inferredProfile.safeMarginIn} in safe margin
                </p>
                <p className="text-xs font-medium text-muted">
                  Open the Trim Proof workspace pre-selected for {inferredProfile.label.toLowerCase()} geometry with 1- &amp; 2-sided editing and free preflight checks.
                </p>
              </div>
              <TrackedCtaLink
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[8px] bg-surface-ink px-4 text-xs font-bold text-white transition hover:opacity-92"
                event="dummy_proof_started"
                href={formatDemoHref}
                source={`tool_banner_${page.slug}`}
              >
                Try {inferredProfile.label.toLowerCase()} demo
                <ArrowRight aria-hidden className="h-3.5 w-3.5" />
              </TrackedCtaLink>
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-2">
            {page.keywords.map((keyword) => (
              <span key={keyword} className="rounded-[6px] border border-border bg-surface px-3 py-1 text-xs font-semibold text-muted">
                {keyword}
              </span>
            ))}
          </div>

          {shouldShowPdfInspector(page.slug) ? (
            <div className="mt-8">
              <PdfPreflightInspector defaultProduct={inferredProduct} source={page.slug} />
            </div>
          ) : null}

          <div className="mt-10 overflow-hidden rounded-[8px] border border-border bg-surface">
            <div className="grid gap-0 md:grid-cols-3">
              {conversionPaths.map((path) => (
                <article
                  key={path.name}
                  className="flex min-h-[220px] flex-col border-b border-border p-5 last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0"
                >
                  <div className="flex-1">
                    <p className="text-xs font-bold uppercase text-brand">{path.price}</p>
                    <h2 className="mt-2 font-display text-xl font-bold text-surface-ink">{path.name}</h2>
                    <p className="mt-3 text-sm leading-6 text-muted">{path.body}</p>
                  </div>
                  <TrackedCtaLink
                    className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-[8px] bg-surface-ink px-4 text-sm font-bold text-white transition hover:opacity-92"
                    event={path.event}
                    href={path.href}
                    source={`tool_${path.id}_${page.slug}`}
                  >
                    {path.cta}
                    <ArrowRight aria-hidden className="h-4 w-4" />
                  </TrackedCtaLink>
                </article>
              ))}
            </div>
          </div>
        </section>

        {page.specTable ? (
          <section className="border-t border-border bg-background">
            <div className="mx-auto max-w-6xl px-4 py-12">
              <div className="flex items-center gap-2.5">
                <TableProperties aria-hidden className="h-5 w-5 text-brand" />
                <h2 className="font-display text-2xl font-bold text-surface-ink">{page.specTable.caption}</h2>
              </div>
              <div className="mt-5 overflow-x-auto rounded-[8px] border border-border bg-surface">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <caption className="sr-only">{page.specTable.caption}</caption>
                  <thead>
                    <tr className="border-b border-border bg-surface-strong/75 text-xs font-bold uppercase tracking-wider text-surface-ink">
                      {page.specTable.headers.map((header) => (
                        <th key={header} className="px-4 py-3" scope="col">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {page.specTable.rows.map((row) => (
                      <tr key={row[0]} className="hover:bg-brand-soft/25">
                        {row.map((cell, idx) => (
                          <td
                            key={`${row[0]}-${idx}`}
                            className={`px-4 py-3 ${idx === 0 ? "font-display font-bold text-surface-ink" : "text-muted"}`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        ) : null}

        <section className="border-y border-border bg-surface">
          <div className="mx-auto grid max-w-6xl gap-5 px-4 py-12 lg:grid-cols-2">
            <article className="rounded-[8px] border border-border bg-background p-5">
              <h2 className="font-display text-2xl font-bold text-surface-ink">
                {isGuide ? "What this page covers" : "What Trim Proof checks"}
              </h2>
              <ul className="mt-5 grid gap-3 text-sm font-semibold text-surface-ink">
                {page.checks.map((check) => (
                  <li key={check} className="flex gap-2">
                    <CheckCircle2 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span>{check}</span>
                  </li>
                ))}
              </ul>
            </article>
            <article className="rounded-[8px] border border-border bg-background p-5">
              <h2 className="font-display text-2xl font-bold text-surface-ink">
                {isGuide ? "How to use this guidance" : "How the workflow runs"}
              </h2>
              <ol className="mt-5 grid gap-3 text-sm font-semibold text-surface-ink">
                {page.steps.map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-[6px] bg-brand-soft text-xs font-bold text-brand">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </article>
          </div>
        </section>

        <section className="border-b border-border bg-surface">
          <div className="mx-auto grid max-w-6xl gap-5 px-4 py-12 md:grid-cols-2">
            {page.sections.map((section) => (
              <article key={section.heading} className="rounded-[8px] border border-border bg-background p-5">
                <CheckCircle2 aria-hidden className="h-5 w-5 text-success" />
                <h2 className="mt-4 font-display text-2xl font-bold text-surface-ink">{section.heading}</h2>
                <p className="mt-3 text-base leading-7 text-muted">{section.body}</p>
              </article>
            ))}
          </div>
        </section>

        {relatedPages.length > 0 ? (
          <section className="border-b border-border bg-background">
            <div className="mx-auto max-w-6xl px-4 py-12">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-3xl font-bold text-surface-ink">Related print-ready tools &amp; guides</h2>
                <Link className="text-sm font-bold text-brand underline underline-offset-4" href="/tools">
                  View all {toolPages.length} tools
                </Link>
              </div>
              <div className="mt-6 grid gap-3 md:grid-cols-3">
                {relatedPages.map((relatedPage) => (
                  <Link
                    key={relatedPage.slug}
                    className="rounded-[8px] border border-border bg-surface p-4 transition hover:border-brand"
                    href={`/tools/${relatedPage.slug}`}
                  >
                    <span className="font-display text-lg font-bold text-surface-ink">{relatedPage.title}</span>
                    <span className="mt-2 block text-sm leading-6 text-muted">{relatedPage.metaDescription}</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className="mx-auto max-w-4xl px-4 py-14">
          <h2 className="font-display text-3xl font-bold text-surface-ink">Common questions</h2>
          <div className="mt-6 space-y-4">
            {page.faq.map((item) => (
              <article key={item.question} className="rounded-[8px] border border-border bg-surface p-5">
                <h3 className="font-display text-xl font-bold text-surface-ink">{item.question}</h3>
                <p className="mt-3 text-base leading-7 text-muted">{item.answer}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <TrackedCtaLink
              className="inline-flex h-12 items-center justify-center gap-2 rounded-[8px] bg-accent px-5 text-sm font-bold text-accent-ink transition hover:opacity-95"
              event="dummy_proof_started"
              href={formatDemoHref}
              source={`tool_footer_demo_${page.slug}`}
            >
              Create demo account
              <ArrowRight aria-hidden className="h-4 w-4" />
            </TrackedCtaLink>
            <TrackedCtaLink
              className="inline-flex h-12 items-center justify-center gap-2 rounded-[8px] border border-border bg-surface px-5 text-sm font-bold text-surface-ink transition hover:border-surface-ink"
              event="advanced_mode_selected"
              href={formatSingleExportHref}
              source={`tool_footer_export_${page.slug}`}
            >
              Buy one export credit ($12)
            </TrackedCtaLink>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
