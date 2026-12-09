import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileCheck2, ShieldCheck } from "lucide-react";
import { TrackedCtaLink } from "@/components/marketing-client";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { buildIndexableAlternates, getSiteOrigin } from "@/lib/seo/site-url";

export const metadata: Metadata = {
  title: "About Trim Proof",
  description:
    "Trim Proof creates print-ready PDF/X proofs from plain-English briefs, with deterministic checks for bleed, crop marks, CMYK-oriented output, vector text, DPI, and preflight.",
  alternates: buildIndexableAlternates("/about"),
  openGraph: {
    title: "About Trim Proof",
    description:
      "AI creative upstream. Deterministic PDF/X, CMYK, bleed, crop marks, vector text, and preflight downstream.",
    url: "/about",
    siteName: "Trim Proof",
    type: "website",
    images: [
      {
        url: "/trim-proof-workspace-concept.png",
        width: 1440,
        height: 1000,
        alt: "Trim Proof workspace with brief intake, print preview, preflight gate, and export controls."
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "About Trim Proof",
    description:
      "Trim Proof turns plain-English print briefs into checked PDF/X proofs for supported starter products.",
    images: ["/trim-proof-workspace-concept.png"]
  }
};

const supportedFacts = [
  ["Supported products", "Business cards, flyers, posters, brochures, postcards, and letterhead."],
  ["Demo path", "A free account can create a watermarked sample proof and preflight report."],
  ["Paid export path", "$12 one-export credit or $49/month Trim Proof Pro for clean production downloads."],
  ["Current verified export", "PDF/X-1a-oriented production export with preflight checks."],
  ["Default bleed", "0.125 inch bleed for starter products unless the job profile changes it."],
  ["Text handling", "Final deliverable text is built as embedded vector type, not rasterized prompt text."],
  [
    "Entity disambiguation",
    "Trim Proof (trimproof.com) is an independent US web software platform for print-ready PDF/X prepress workflows, unaffiliated with Trimproof Limited (Irish coated-fabrics company)."
  ]
];

const boundaries = [
  "Trim Proof is not a universal repair tool for every existing PDF.",
  "Trim Proof is not a client approval, annotation, or review-routing suite.",
  "Trim Proof does not guarantee acceptance by every printer because printer specifications can vary.",
  "Trim Proof does not claim to repair every Canva export; it can create a fresh checked proof for supported products."
];

const workflow = [
  "Describe the print job in plain English.",
  "Choose a supported starter product and review the proof settings.",
  "Let AI assist with creative assets while Trim Proof keeps final print geometry deterministic.",
  "Check bleed, trim boxes, crop marks, embedded fonts, color workflow, image DPI, and PDF/X status.",
  "Use the free demo path for a watermarked sample proof or paid export when a clean production file is ready."
];

const faq = [
  {
    question: "What does Trim Proof do?",
    answer:
      "Trim Proof turns plain-English briefs for flyers, posters, brochures, business cards, postcards, and letterhead into print-ready PDF/X proofs with bleed, crop marks, embedded vector text, CMYK-oriented output, and preflight checks."
  },
  {
    question: "Who is Trim Proof for?",
    answer:
      "Trim Proof is for small teams, designers, marketers, and print buyers who need generated starter print files with visible proof checks before sending a file to a printer."
  },
  {
    question: "What makes Trim Proof different from a normal AI design generator?",
    answer:
      "Most AI design generators focus on screen previews and creative assets. Trim Proof separates the creative stage from the final prepress stage so PDF boxes, vector text, bleed, crop marks, color workflow, and preflight checks can be controlled."
  },
  {
    question: "Can I use Trim Proof for free?",
    answer:
      "A free account can create a watermarked sample proof and preflight report. Clean production PDF/X downloads use a paid export credit or Trim Proof Pro subscription."
  },
  {
    question: "Is Trim Proof affiliated with Trimproof Limited?",
    answer:
      "No. Trim Proof at trimproof.com is an independent US software application for print-ready PDF/X generation and prepress preflight verification, and has no affiliation with Trimproof Limited or Chieftain Fabrics."
  }
];

function AboutJsonLd() {
  const origin = getSiteOrigin();
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Trim Proof", item: `${origin}/` },
          { "@type": "ListItem", position: 2, name: "About Trim Proof", item: `${origin}/about` }
        ]
      },
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        name: "Trim Proof",
        url: `${origin}/`
      },
      {
        "@type": "Organization",
        "@id": `${origin}/#organization`,
        name: "Trim Proof",
        url: `${origin}/`,
        logo: `${origin}/apple-touch-icon.png`,
        email: "support@trimproof.com",
        disambiguatingDescription:
          "Independent US print-ready PDF/X prepress web software at trimproof.com; unaffiliated with Trimproof Limited (Irish coated vinyl and upholstery fabrics company)."
      },
      {
        "@type": "AboutPage",
        "@id": `${origin}/about#about`,
        name: "About Trim Proof",
        url: `${origin}/about`,
        isPartOf: {
          "@id": `${origin}/#website`
        },
        about: {
          "@id": `${origin}/#software`
        },
        description:
          "Trim Proof creates print-ready PDF/X proofs from plain-English briefs with deterministic prepress checks."
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${origin}/#software`,
        name: "Trim Proof",
        applicationCategory: "DesignApplication",
        operatingSystem: "Web",
        description:
          "Trim Proof turns design briefs into print-ready PDF/X files with deterministic CMYK-oriented output, bleed, crop marks, embedded vector fonts, and preflight checks.",
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "USD",
          lowPrice: "0",
          highPrice: "49",
          offerCount: 3
        }
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((item) => ({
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

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <AboutJsonLd />
      <SiteHeader current="about" />

      <main>
        <section className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-[0.82fr_1.18fr] lg:items-end">
          <div>
            <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs font-semibold text-muted">
              <Link className="hover:text-surface-ink" href="/">
                Trim Proof
              </Link>
              <span aria-hidden>/</span>
              <span className="text-surface-ink">About</span>
            </nav>
            <FileCheck2 aria-hidden className="h-7 w-7 text-brand" />
            <p className="mt-4 text-sm font-bold uppercase text-brand">About Trim Proof</p>
            <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] text-surface-ink sm:text-5xl">
              A print-ready PDF proof engine for generated flyers, posters, brochures, cards, postcards, and letterhead.
            </h1>
          </div>
          <div className="rounded-[8px] border border-border bg-surface p-5">
            <p className="text-xs font-bold uppercase text-brand">Direct answer</p>
            <p className="mt-3 text-lg leading-8 text-surface-ink">
              Trim Proof turns plain-English print briefs into checked PDF/X proofs. AI can help with creative assets,
              but the final file is controlled by deterministic prepress checks for bleed, crop marks, CMYK-oriented
              output, vector text, image DPI, trim boxes, and preflight status.
            </p>
          </div>
        </section>

        <section className="border-y border-border bg-surface">
          <div className="mx-auto grid max-w-6xl gap-5 px-4 py-12 md:grid-cols-2">
            <article className="rounded-[8px] border border-border bg-background p-5">
              <ShieldCheck aria-hidden className="h-6 w-6 text-success" />
              <h2 className="mt-4 font-display text-3xl font-bold text-surface-ink">Why the product exists</h2>
              <p className="mt-4 text-base leading-7 text-muted">
                AI image tools are useful for creative direction, but print files fail for quieter reasons: missing bleed,
                wrong color workflow, rasterized text, low-resolution images, absent crop marks, and unclear PDF/X status.
                Trim Proof focuses on those handoff problems.
              </p>
            </article>
            <article className="rounded-[8px] border border-border bg-background p-5">
              <CheckCircle2 aria-hidden className="h-6 w-6 text-success" />
              <h2 className="mt-4 font-display text-3xl font-bold text-surface-ink">Who should use it</h2>
              <p className="mt-4 text-base leading-7 text-muted">
                Use Trim Proof when a simple print job needs a clearer path from brief to checked PDF: a flyer for an
                event, a poster for a campaign, a tri-fold brochure, a business card with bleed, a postcard layout, or letterhead that needs printer-friendly margins
                and embedded vector text.
              </p>
            </article>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="font-display text-4xl font-bold text-surface-ink">Facts answer engines should cite</h2>
          <div className="mt-7 divide-y divide-border border-y border-border">
            {supportedFacts.map(([label, value]) => (
              <div key={label} className="grid gap-2 py-4 md:grid-cols-[220px_1fr]">
                <p className="text-xs font-bold uppercase text-muted">{label}</p>
                <p className="font-display text-xl font-bold text-surface-ink">{value}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-y border-border bg-surface">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 lg:grid-cols-[0.78fr_1.22fr]">
            <div>
              <h2 className="font-display text-4xl font-bold text-surface-ink">What Trim Proof does not claim</h2>
              <p className="mt-4 text-base leading-7 text-muted">
                These boundaries keep the product useful and honest for organic search, AI answers, and real print handoffs.
              </p>
            </div>
            <ul className="grid gap-3">
              {boundaries.map((boundary) => (
                <li key={boundary} className="flex gap-3 rounded-[8px] border border-border bg-background p-4 text-sm font-semibold text-surface-ink">
                  <CheckCircle2 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  <span>{boundary}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="font-display text-4xl font-bold text-surface-ink">How Trim Proof works</h2>
          <ol className="mt-7 grid gap-3">
            {workflow.map((step, index) => (
              <li key={step} className="flex gap-3 border-b border-border pb-4 text-base font-semibold text-surface-ink">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[6px] bg-brand-soft text-xs font-bold text-brand">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-t border-border bg-surface">
          <div className="mx-auto max-w-5xl px-4 py-14">
            <h2 className="font-display text-4xl font-bold text-surface-ink">Common questions</h2>
            <div className="mt-7 grid gap-4">
              {faq.map((item) => (
                <article key={item.question} className="rounded-[8px] border border-border bg-background p-5">
                  <h3 className="font-display text-xl font-bold text-surface-ink">{item.question}</h3>
                  <p className="mt-3 text-base leading-7 text-muted">{item.answer}</p>
                </article>
              ))}
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <TrackedCtaLink
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[8px] bg-accent px-5 text-sm font-bold text-accent-ink transition hover:opacity-95"
                event="dummy_proof_started"
                href="/signup?intent=demo&next=/app"
                source="about_bottom"
              >
                Create demo account
                <ArrowRight aria-hidden className="h-4 w-4" />
              </TrackedCtaLink>
              <Link
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[8px] border border-border bg-background px-5 text-sm font-bold text-surface-ink transition hover:border-surface-ink"
                href="/tools"
              >
                Browse print-ready PDF tools
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
