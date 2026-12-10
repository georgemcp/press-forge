import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, CreditCard, FileCheck2, ShieldCheck, Sparkles, Wrench } from "lucide-react";
import { TrackedCtaLink } from "@/components/marketing-client";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { buildIndexableAlternates, getSiteOrigin } from "@/lib/seo/site-url";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Test the live print studio with zero signup and get 3 free native-4K AI previews. Unlock clean ISO PDF/X-1a:2001 studio exports or 1-Click PDF repairs for $12 one-time, or $49/month for 15 exports with Trim Proof Pro.",
  alternates: buildIndexableAlternates("/pricing"),
  openGraph: {
    title: "Trim Proof Pricing",
    description:
      "Free live studio & 3 watermarked 4K AI previews, $12 clean PDF/X-1a export credit (or PDF repair), and $49/month Trim Proof Pro with 14-day free typo re-exports.",
    url: "/pricing",
    siteName: "Trim Proof",
    type: "website",
    images: [
      {
        url: "/trim-proof-workspace-concept.png",
        width: 1440,
        height: 1000,
        alt: "Trim Proof pricing and PDF/X preflight export studio."
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Trim Proof Pricing",
    description:
      "Compare Free Studio ($0 + 3 free 4K previews), $12 single clean PDF/X-1a credit (including 1-Click PDF Repair), and $49/month Trim Proof Pro.",
    images: ["/trim-proof-workspace-concept.png"]
  }
};

const plans = [
  {
    id: "demo",
    name: "Free Studio & Demo",
    price: "$0",
    cadence: "no card required",
    body: "Open the interactive canvas with zero signup. Verify a free account for 3 watermarked native-4K AI previews across all 9 formats plus unlimited browser PDF preflight checks.",
    cta: "Open free studio (no signup)",
    href: "/app",
    highlighted: false,
    features: [
      "Live 1-sided & 2-sided canvas across all 9 formats",
      "3 free watermarked native-4K AI artwork previews (on account verification)",
      ".svg / .png logo placement + crisp 100% K vector QR codes",
      "Full 9-point preflight report + unlimited local PDF scans (watermarked output)"
    ]
  },
  {
    id: "export",
    name: "Single Clean Export",
    price: "$12",
    cadence: "one-time per job",
    body: "Use for one studio design package OR one 1-Click Fix My Existing PDF repair (up to 24 pages). Stored in your Export Vault with 14-day free copy/typo re-exports.",
    cta: "Buy 1 export credit ($12)",
    href: "/signup?intent=single_export&next=/app%3Fmode%3Dadvanced",
    highlighted: true,
    features: [
      "1 clean ISO PDF/X-1a:2001 (%PDF-1.3) package or repaired Canva/Figma PDF",
      "0.125 in bleed, exterior crop marks On/Off & SWOP/GRACoL/FOGRA39 CMYK",
      "Export Vault persistence + 14-day free typo, phone, URL, logo & QR re-exports",
      "Zero-risk lock: credit never spends if preflight checks fail"
    ]
  },
  {
    id: "pro",
    name: "Trim Proof Pro",
    price: "$49",
    cadence: "per month ($3.27/export)",
    body: "Built for print buyers, designers, agencies, and local shops shipping recurring flyers, cards, brochures, door hangers, rack cards, and EDDM flats.",
    cta: "Start Trim Proof Pro ($49/mo)",
    href: "/signup?intent=pro&next=/app%3Fmode%3Dadvanced",
    highlighted: false,
    features: [
      "15 exports per billing month across all 9 studio formats & PDF repairs",
      "CSV team business-card batching (Front + Back 2-sided PDF/X-1a)",
      "Shareable client proof sign-off links (/share/[token]) + Export Vault",
      "14-day free typo re-exports + self-serve Stripe Portal cancellation"
    ]
  }
] as const;

const matrixRows = [
  ["Interactive guest canvas (no signup)", "Included", "Included", "Included"],
  ["Supported print formats (1-sided & 2-sided)", "All 9 formats", "All 9 formats", "All 9 formats"],
  ["Browser-local PDF Inspector & scorecards", "Unlimited", "Unlimited", "Unlimited"],
  ["Watermarked native-4K AI previews", "3 free (verified)", "Unlimited*", "Unlimited"],
  ["Clean ISO PDF/X-1a:2001 (%PDF-1.3) exports", "Locked (demo)", "1 credit", "15 / billing month"],
  ["1-Click Fix My Existing PDF (up to 24 pp)", "Preview scan only", "1 credit", "Included in 15/mo"],
  ["24 static fonts + 100% K micro-text & QR", "Draft + demo", "Unwatermarked", "Unwatermarked"],
  ["CMYK ICC profiles (SWOP / GRACoL / FOGRA39)", "Preview", "Full PDF/X OutputIntent", "Full PDF/X OutputIntent"],
  ["Crop Marks On/Off (VistaPrint/MOO vs shop)", "Preview", "Included", "Included"],
  ["Export Vault + 14-day free typo re-exports", "—", "Included (studio)", "Included (studio)"],
  ["CSV Front+Back team card batching", "—", "—", "Included"],
  ["Shareable client sign-off links (/share/...)", "—", "—", "Included"]
] as const;

const facts = [
  [
    "Supported formats (9)",
    "Business cards, flyers, posters, 6-panel tri-fold brochures, postcards, letterhead, 4 x 9 rack cards, 4.25 x 11 door hangers, and 9 x 6.5 USPS EDDM flats."
  ],
  [
    "Export deliverables",
    "Unwatermarked ISO PDF/X-1a:2001 (%PDF-1.3), vector source PDF, self-contained SVG master, and downloadable JSON preflight certificate saved in your Export Vault."
  ],
  [
    "9-point preflight gate",
    "PDF file check, TrimBox, BleedBox (+0.125 in), MediaBox, ISO PDF/X-1a conformance, 100% embedded static fonts (pdffonts), pre-resize >= 300 DPI optical gate, and Ghostscript ICC conversion."
  ],
  [
    "14-day typo protection",
    "Need to fix a phone number, URL, title, QR destination, font, or logo after downloading? Studio exports include free copy/typo re-exports for 14 days inside your Export Vault."
  ],
  [
    "Before printing",
    "Trim Proof does not guarantee acceptance by every printer. Compare the final proof against your printer's or USPS vendor's specifications before ordering a press run."
  ]
];

const faq = [
  {
    question: "Can I test Trim Proof before creating an account or paying?",
    answer:
      "Yes. Click Open free studio to launch the live 1-sided and 2-sided canvas across all 9 formats with no signup required, or drop an existing PDF into our browser-local inspector for an instant issue count. Creating a free account unlocks 3 watermarked native-4K AI artwork previews and emailed prepress scorecards with zero card required."
  },
  {
    question: "What does the $12 Single Clean Export credit include?",
    answer:
      "One $12 credit unlocks either one clean unwatermarked ISO PDF/X-1a:2001 (%PDF-1.3) studio package (PDF/X-1a file, vector source PDF, self-contained SVG master, and JSON preflight certificate) OR one repaired multi-page PDF via 1-Click Fix My Existing PDF (adding 0.125 in bleed, exterior crop marks, and CMYK PDF/X-1a). Your credit is spent only when all preflight checks pass—and eligible studio exports include 14 days of free copy/typo re-exports."
  },
  {
    question: "What does Trim Proof Pro include?",
    answer:
      "Trim Proof Pro costs $49 per month and includes 15 exports per billing month ($3.27 per export—saving over 72% versus single credits) across all 9 formats and 1-Click PDF repairs, plus CSV team business-card batching (front + back), shareable client proof sign-off links (/share/[token]), Crop Marks On/Off, and 14-day free typo re-exports. Failed checks never consume an export."
  },
  {
    question: "What happens if I notice a typo right after exporting?",
    answer:
      "Paid studio exports saved in your Export Vault unlock a 14-day free typo re-export window. You can fix copy, phone numbers, email addresses, QR URLs, font choices, colors, or swapped logos and re-export a clean verified PDF/X-1a file without spending another credit (as long as you don't regenerate brand-new AI imagery)."
  },
  {
    question: "Does paying guarantee printer acceptance?",
    answer:
      "No. Trim Proof does not guarantee acceptance by every printer or postal vendor—individual print shops enforce vendor-specific upload dimensions (such as VistaPrint 3.61 x 2.11 in vs MOO 3.66 x 2.16 in), paper rules, and mark preferences. Always compare the final proof against your printer's own specification sheet before ordering."
  }
];

function PricingJsonLd() {
  const origin = getSiteOrigin();
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Trim Proof", item: `${origin}/` },
          { "@type": "ListItem", position: 2, name: "Pricing", item: `${origin}/pricing` }
        ]
      },
      {
        "@type": "WebPage",
        "@id": `${origin}/pricing#webpage`,
        name: "Trim Proof Pricing",
        url: `${origin}/pricing`,
        isPartOf: { "@id": `${origin}/#website` },
        description:
          "Trim Proof pricing for the free live studio & 3 watermarked 4K previews, one-time $12 clean PDF/X-1a export credits (including 1-Click PDF Repair), and $49/month Trim Proof Pro."
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${origin}/#software`,
        name: "Trim Proof",
        applicationCategory: "DesignApplication",
        operatingSystem: "Web",
        description:
          "Trim Proof creates 1- and 2-sided print proofs across 9 formats, repairs existing PDFs in 1 click, and verifies TrimBox, BleedBox, 24 static embedded fonts, pre-resize 300 DPI optical sharpness, and ISO PDF/X-1a:2001 compliance.",
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "USD",
          lowPrice: "0",
          highPrice: "49",
          offerCount: plans.length,
          offers: [
            { "@type": "Offer", name: "Free Studio & Demo", price: "0", priceCurrency: "USD", url: `${origin}/app` },
            {
              "@type": "Offer",
              name: "Single Clean Export (or 1-Click PDF Fix)",
              price: "12",
              priceCurrency: "USD",
              url: `${origin}/signup?intent=single_export&next=/app%3Fmode%3Dadvanced`
            },
            {
              "@type": "Offer",
              name: "Trim Proof Pro",
              price: "49",
              priceCurrency: "USD",
              url: `${origin}/signup?intent=pro&next=/app%3Fmode%3Dadvanced`
            }
          ]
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

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PricingJsonLd />
      <SiteHeader current="pricing" />

      <main>
        <section className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs font-semibold text-muted">
              <Link className="hover:text-surface-ink" href="/">
                Trim Proof
              </Link>
              <span aria-hidden>/</span>
              <span className="text-surface-ink">Pricing</span>
            </nav>
            <CreditCard aria-hidden className="h-7 w-7 text-brand" />
            <p className="mt-4 text-sm font-bold uppercase text-brand">Trim Proof pricing</p>
            <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] text-surface-ink sm:text-5xl">
              Design in the studio free. Pay only when preflight passes.
            </h1>
          </div>
          <div className="paper-card rounded-[10px] p-5 sm:p-6">
            <p className="text-xs font-bold uppercase text-brand">Direct pricing &amp; guarantee summary</p>
            <p className="mt-2 text-base leading-7 text-surface-ink sm:text-lg">
              Test the live studio canvas with zero signup and get <strong>3 free 4K AI previews</strong> with a free account. Buy a <strong>$12 credit</strong> for one clean studio export or <strong>1-Click PDF Repair</strong>, or start <strong>Trim Proof Pro at $49/month</strong> for 15 exports, CSV card batching, client sign-off links, and <strong>14-day free typo re-exports</strong>.
            </p>
          </div>
        </section>

        <section className="border-y border-border bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-12">
            <div className="grid gap-5 lg:grid-cols-3">
              {plans.map((plan) => (
                <article
                  key={plan.id}
                  className={`flex min-h-[440px] flex-col rounded-[10px] border p-6 ${
                    plan.highlighted
                      ? "border-brand bg-background shadow-[0_18px_44px_-12px_rgba(12,99,82,0.16)]"
                      : "paper-card"
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold uppercase text-brand">{plan.cadence}</p>
                      {plan.highlighted ? (
                        <span className="rounded-[6px] bg-brand-soft px-2.5 py-0.5 text-[11px] font-bold text-brand">
                          Single job · PDF Fix or Studio
                        </span>
                      ) : plan.id === "pro" ? (
                        <span className="rounded-[6px] bg-surface-strong px-2.5 py-0.5 text-[11px] font-bold text-surface-ink">
                          Save 72% · Teams &amp; Agencies
                        </span>
                      ) : null}
                    </div>
                    <h2 className="mt-2 font-display text-3xl font-bold text-surface-ink">{plan.name}</h2>
                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="font-display text-5xl font-bold text-surface-ink">{plan.price}</span>
                      {plan.id === "pro" ? <span className="text-sm font-semibold text-muted">/mo</span> : null}
                    </div>
                    <p className="mt-4 text-sm leading-6 text-muted">{plan.body}</p>
                    <ul className="mt-6 grid gap-3">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex gap-2 text-sm font-semibold text-surface-ink">
                          <CheckCircle2 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <TrackedCtaLink
                    className={`mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-[8px] px-4 text-sm font-bold transition ${
                      plan.highlighted
                        ? "bg-accent text-accent-ink hover:opacity-95"
                        : "bg-surface-ink text-white hover:opacity-92"
                    }`}
                    event={plan.id === "demo" ? "dummy_proof_started" : "advanced_mode_selected"}
                    href={plan.href}
                    source={`pricing_page_${plan.id}`}
                  >
                    {plan.cta}
                    <ArrowRight aria-hidden className="h-4 w-4" />
                  </TrackedCtaLink>
                </article>
              ))}
            </div>

            {/* Dual Quick Launch Banner */}
            <div className="mt-8 flex flex-col gap-4 rounded-[10px] border border-brand/30 bg-brand-soft/45 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-display text-lg font-bold text-surface-ink">
                  Already finished your layout in Canva, Figma, Illustrator, or Word?
                </p>
                <p className="mt-1 text-sm text-muted">
                  Inspect your PDF free right now or auto-repair missing bleed, RGB vectors, and Crop Marks into verified <code className="rounded bg-surface px-1.5 py-0.5 text-xs font-semibold text-surface-ink">PDF/X-1a:2001</code> for $12 one-time (or included in Pro).
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2.5">
                <TrackedCtaLink
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[8px] bg-accent px-4 text-xs font-bold text-accent-ink transition hover:opacity-95"
                  event="fix_pdf_bridge_clicked"
                  href="/app?tab=fix_pdf"
                  source="pricing_banner_fix_pdf"
                >
                  <Wrench aria-hidden className="h-3.5 w-3.5" />
                  1-Click Fix Existing PDF
                </TrackedCtaLink>
                <TrackedCtaLink
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[8px] border border-border bg-surface px-4 text-xs font-bold text-surface-ink transition hover:border-surface-ink"
                  event="dummy_proof_started"
                  href="/app"
                  source="pricing_banner_studio"
                >
                  <Sparkles aria-hidden className="h-3.5 w-3.5" />
                  Open Studio
                </TrackedCtaLink>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Comparison Matrix */}
        <section className="border-b border-border bg-background">
          <div className="mx-auto max-w-6xl px-4 py-14">
            <h2 className="font-display text-3xl font-bold text-surface-ink sm:text-4xl">Full plan &amp; capability comparison</h2>
            <div className="mt-6 overflow-x-auto rounded-[10px] border border-border bg-surface">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-strong/75 text-xs font-bold uppercase tracking-wider text-surface-ink">
                    <th className="px-4 py-3.5" scope="col">Capability</th>
                    <th className="px-4 py-3.5" scope="col">Free Studio ($0)</th>
                    <th className="px-4 py-3.5 text-brand" scope="col">Single Export ($12)</th>
                    <th className="px-4 py-3.5" scope="col">Trim Proof Pro ($49/mo)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {matrixRows.map(([feature, freeCol, singleCol, proCol]) => (
                    <tr key={feature} className="hover:bg-brand-soft/20">
                      <td className="px-4 py-3 font-semibold text-surface-ink">{feature}</td>
                      <td className="px-4 py-3 text-muted">{freeCol}</td>
                      <td className="bg-brand-soft/20 px-4 py-3 font-semibold text-surface-ink">{singleCol}</td>
                      <td className="px-4 py-3 font-semibold text-surface-ink">{proCol}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-muted">
              * Single Export includes watermarked preview drafting in Studio; credits are deducted only upon passing clean production export or PDF repair.
            </p>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-6 px-4 py-14 lg:grid-cols-[0.72fr_1.28fr]">
          <div>
            <FileCheck2 aria-hidden className="h-6 w-6 text-success" />
            <h2 className="mt-4 font-display text-4xl font-bold text-surface-ink">What every export includes</h2>
            <p className="mt-4 text-base leading-7 text-muted">
              Every clean studio package delivers an ISO <code className="rounded bg-surface px-1.5 py-0.5 text-xs font-semibold text-surface-ink">PDF/X-1a:2001</code> file (<code className="rounded bg-surface px-1.5 py-0.5 text-xs font-semibold text-surface-ink">%PDF-1.3</code>), vector source PDF, self-contained SVG master, and downloadable preflight certificate saved in your persistent Export Vault.
            </p>
          </div>
          <div className="divide-y divide-border border-y border-border">
            {facts.map(([label, value]) => (
              <div key={label} className="grid gap-2 py-4 md:grid-cols-[220px_1fr]">
                <p className="text-xs font-bold uppercase text-muted">{label}</p>
                <p className="font-display text-xl font-bold text-surface-ink">{value}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-border bg-surface">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 lg:grid-cols-[0.78fr_1.22fr]">
            <div>
              <ShieldCheck aria-hidden className="h-6 w-6 text-success" />
              <h2 className="mt-4 font-display text-4xl font-bold text-surface-ink">Pricing &amp; billing FAQ</h2>
              <p className="mt-4 text-base leading-7 text-muted">
                Test the canvas free before creating an account, then pick single-job credits or monthly Pro exports. Review full billing and preflight-protection terms in our{" "}
                <Link className="font-semibold text-surface-ink underline underline-offset-2" href="/terms">
                  Terms of Service
                </Link>
                .
              </p>
            </div>
            <div className="grid gap-4">
              {faq.map((item) => (
                <article key={item.question} className="rounded-[8px] border border-border bg-background p-5">
                  <h3 className="font-display text-xl font-bold text-surface-ink">{item.question}</h3>
                  <p className="mt-3 text-base leading-7 text-muted">{item.answer}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
