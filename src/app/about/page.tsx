import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileCheck2, ShieldCheck } from "lucide-react";
import { TrackedCtaLink } from "@/components/marketing-client";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { buildIndexableAlternates, getSiteOrigin } from "@/lib/seo/site-url";

export const metadata: Metadata = {
  title: "About Trim Proof",
  description:
    "Trim Proof creates 1-sided and 2-sided print-ready PDF/X-1a:2001 proofs across 9 formats and repairs existing Canva, Figma, Illustrator, or Word PDFs in 1 click with 0.125 in bleed, CMYK ICC profiles, 24 static print fonts, and automated preflight verification.",
  alternates: buildIndexableAlternates("/about"),
  openGraph: {
    title: "About Trim Proof",
    description:
      "AI creative upstream (native 4K). Deterministic ISO PDF/X-1a:2001 (%PDF-1.3), CMYK ICC profiles, 0.125 in bleed, exterior crop marks, vector text, and 1-Click PDF Repair downstream.",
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
      "Trim Proof turns briefs into 1- or 2-sided ISO PDF/X-1a proofs across 9 print formats and repairs existing Canva/Figma/Word PDFs in 1 click.",
    images: ["/trim-proof-workspace-concept.png"]
  }
};

const supportedFacts = [
  [
    "Supported products (9)",
    "Business cards, flyers, posters, 6-panel tri-fold brochures, postcards, letterhead, 4 x 9 rack cards, 4.25 x 11 door hangers, and 9 x 6.5 USPS EDDM flats (1-sided & 2-sided Front+Back)."
  ],
  [
    "1-Click PDF Repair",
    "Fix My Existing PDF accepts multi-page Canva, Figma, Illustrator, or Word PDFs (up to 24 pages), preserves 1:1 TrimBox geometry, adds 0.125 in mirrored/extended bleed, converts RGB vectors & rasters to CMYK, and outputs ISO PDF/X-1a:2001."
  ],
  [
    "Demo & trial path",
    "Test the live studio canvas without signup; verified free accounts receive 3 watermarked native-4K AI previews, .svg/.png logo upload, 100% K vector QR codes, and full preflight reports."
  ],
  [
    "Paid export path",
    "$12 one-export credit or $49/month Trim Proof Pro (15 exports/mo) with private Export Vault storage, 14-day free copy/typo re-exports, CSV team card batching, and shareable client proof links."
  ],
  ["Verified output standard", "ISO 15930-1 PDF/X-1a:2001 (%PDF-1.3) with /GTS_PDFXConformance and SWOP v2, GRACoL2013, or FOGRA39 ICC OutputIntent."],
  ["Default bleed & crop marks", "0.125 in (9 pt) BleedBox outside TrimBox; 0.45 pt exterior crop marks strictly outside BleedBox in the 0.25 in slug area (toggleable On/Off)."],
  ["Text & fonts", "24 static TrueType font faces across 6 families; micro body copy defaults to pure 100% K single-plate ink rather than 4-plate rich black."],
  [
    "Entity disambiguation",
    "Trim Proof (trimproof.com) is an independent US web software platform for print-ready PDF/X prepress workflows, unaffiliated with Trimproof Limited (Irish coated-fabrics company)."
  ]
];

const boundaries = [
  "Trim Proof is software only—not a physical print shop, folding vendor, die-cutter, or USPS mailing house.",
  "Trim Proof does not accept raw .docx, .pptx, .fig, or .indd files or fabricate optical detail inside blurry 72 DPI rasterized exports (1-Click Fix My Existing PDF repairs exported .pdf files up to 24 pages).",
  "Trim Proof's client share links (/share/[token]) provide lightweight read-only preview and approval sign-off rather than a full enterprise markup, version-tree, or print-ERP workflow.",
  "Trim Proof does not guarantee acceptance by every commercial printer or postal facility because vendor upload templates, paper stock rules, and postal calipers still control the final press run."
];

const workflow = [
  "Start immediately in the live canvas with no signup—or upload an existing Canva/Figma/Word PDF for 1-click inspection and repair.",
  "Select any of 9 commercial print formats (1-sided or 2-sided Front + Back), upload your .svg or .png logo, and add crisp 100% K vector QR codes.",
  "Generate native 4K AI background artwork upstream (3 free watermarked previews on a verified account) while keeping final print geometry deterministic.",
  "Pass all 9 automated prepress checks (TrimBox, BleedBox, MediaBox, ISO PDF/X-1a %PDF-1.3, 100% embedded fonts, pre-resize 300 DPI optical gate, and ICC CMYK conversion).",
  "Download clean production files from your private Export Vault—protected by credit-lock on failed checks and 14-day free copy/typo re-exports."
];

const faq = [
  {
    question: "What does Trim Proof do?",
    answer:
      "Trim Proof creates 1-sided and 2-sided print-ready ISO PDF/X-1a:2001 proofs across 9 commercial formats from plain-English briefs, and repairs existing Canva, Figma, Illustrator, or Word PDFs in 1 click with 0.125 in bleed, exterior crop marks, CMYK ICC profiles, embedded vector typography, and automated preflight verification."
  },
  {
    question: "Who is Trim Proof for?",
    answer:
      "Trim Proof is built for small businesses, marketing teams, agencies, designers, and local print buyers shipping flyers, brochures, posters, postcards, rack cards, door hangers, EDDM mailers, or team business-card batches without risking costly press reprints."
  },
  {
    question: "What makes Trim Proof different from Canva, Figma, or raw AI image generators?",
    answer:
      "Screen-first tools and raw AI image generators often export unprofiled sRGB colors, omit /BleedBox and /TrimBox metadata, rasterize small body copy, or use 4-plate black on 7 pt text. Trim Proof pairs upstream 4K AI visuals with deterministic code that stamps %PDF-1.3 PDF/X-1a boxes, embeds static vector fonts with 100% K body type, and verifies raw optical >= 300 DPI before download."
  },
  {
    question: "Can I use Trim Proof for free?",
    answer:
      "Yes. You can test the interactive workspace canvas without signing up, run unlimited free browser-local PDF preflight scans, and claim 3 free watermarked native-4K AI previews with a free account. Unwatermarked PDF/X-1a downloads and 1-Click PDF repairs use a $12 single credit or $49/month Trim Proof Pro (15 exports/month)."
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
              Print-ready ISO PDF/X-1a studio &amp; 1-click prepress repair across 9 formats.
            </h1>
          </div>
          <div className="paper-card rounded-[8px] p-5">
            <p className="text-xs font-bold uppercase text-brand">Direct answer</p>
            <p className="mt-3 text-lg leading-8 text-surface-ink">
              Trim Proof turns plain-English briefs into checked 1- or 2-sided <code className="rounded bg-surface-strong px-1.5 py-0.5 text-sm font-semibold">PDF/X-1a:2001</code> proofs across 9 formats and repairs existing Canva, Figma, Illustrator, or Word PDFs in 1 click—enforcing 0.125 in bleed, exterior crop marks, CMYK ICC profiles, 24 static print fonts, and pre-resize 300 DPI verification.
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
