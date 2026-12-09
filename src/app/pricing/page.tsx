import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, CreditCard, FileCheck2, ShieldCheck } from "lucide-react";
import { TrackedCtaLink } from "@/components/marketing-client";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { buildIndexableAlternates, getSiteOrigin } from "@/lib/seo/site-url";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Try a free watermarked demo with a Trim Proof account. Clean PDF/X-1a exports cost $12 each, or $49/month for 15 exports with Trim Proof Pro.",
  alternates: buildIndexableAlternates("/pricing"),
  openGraph: {
    title: "Trim Proof Pricing",
    description:
      "Free watermarked demo proof, $12 export credit, and $49/month Trim Proof Pro for recurring print-ready PDF/X-1a work.",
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
      "Compare the free watermarked demo, $12 single-export credit, and $49/month Trim Proof Pro plan for checked PDF/X proofs.",
    images: ["/trim-proof-workspace-concept.png"]
  }
};

const plans = [
  {
    id: "demo",
    name: "Free demo",
    price: "$0",
    cadence: "with a free account",
    body: "See how a sample proof looks across all 6 formats and review its preflight checks before buying an export.",
    cta: "Try the free demo",
    href: "/signup?intent=demo&next=/app",
    highlighted: false,
    features: [
      "Watermarked sample artwork across all 6 formats",
      "Full 6-point file-check report included",
      "Visible trim, 0.125 in bleed, and safe-area guides",
      "No clean production download"
    ]
  },
  {
    id: "export",
    name: "Export credit",
    price: "$12",
    cadence: "per export",
    body: "For a single print job. Buy one credit to generate and download one clean PDF/X-1a proof package.",
    cta: "Choose one export ($12)",
    href: "/signup?intent=single_export&next=/app%3Fmode%3Dadvanced",
    highlighted: true,
    features: [
      "One clean PDF/X-1a export + source PDF & SVG master",
      "File checks and CMYK ICC conversion (SWOP, GRACoL, FOGRA)",
      "Credit used only after checks pass",
      "No subscription"
    ]
  },
  {
    id: "pro",
    name: "Trim Proof Pro",
    price: "$49",
    cadence: "per month ($3.27/export)",
    body: "For recurring print work. Get 15 clean PDF/X-1a exports each billing month across flyers, cards, posters, brochures, postcards, and letterhead.",
    cta: "Choose Pro ($49/mo)",
    href: "/signup?intent=pro&next=/app%3Fmode%3Dadvanced",
    highlighted: false,
    features: [
      "15 exports per billing month",
      "Same file checks as single exports + Crop Marks On/Off",
      "Monthly subscription — failed checks never spend an export",
      "Manage your subscription online via Stripe Customer Portal"
    ]
  }
] as const;

const facts = [
  ["Supported products", "Flyers, posters, brochures, business cards, postcards, and letterhead."],
  ["Export deliverables", "Clean PDF/X-1a:2001 proof, vector source PDF, SVG master, and JSON preflight report after checks pass."],
  ["File checks", "TrimBox, BleedBox, MediaBox, embedded vector fonts (pdffonts), 300 DPI effective resolution, and PDF/X subtype."],
  [
    "Before printing",
    "Trim Proof does not guarantee acceptance by every printer. Compare the proof with your printer's specifications before ordering."
  ]
];

const faq = [
  {
    question: "Can I use Trim Proof for free?",
    answer:
      "Yes. A free account can create a watermarked sample proof and preflight report across all 6 supported print formats with no payment card required. Clean production PDF/X-1a downloads require a $12 export credit or Trim Proof Pro."
  },
  {
    question: "What does the $12 export credit include?",
    answer:
      "One credit pays for one clean PDF/X-1a export package (PDF/X-1a file, source PDF, SVG master, and downloadable JSON preflight report). The credit is consumed only when the proof passes all preflight checks and is generated. If generation fails or checks need attention, your credit stays available."
  },
  {
    question: "What does Trim Proof Pro include?",
    answer:
      "Pro costs $49 per month and includes 15 clean PDF/X-1a exports per billing month ($3.27 per export at full utilization—saving over 72% versus single credits) for flyers, posters, brochures, business cards, postcards, and letterhead. Failed checks never deduct from your monthly allowance."
  },
  {
    question: "When does Pro make more sense than single $12 export credits?",
    answer:
      "As soon as you export 5 or more print-ready proofs in a month (5 x $12 = $60), Trim Proof Pro at $49/month costs less and covers up to 15 clean production exports per billing cycle."
  },
  {
    question: "Does paying guarantee printer acceptance?",
    answer:
      "No. Trim Proof verifies core file-structure requirements (boxes, embedded fonts, 300 DPI, CMYK PDF/X-1a), but individual print vendors enforce specific upload templates, paper rules, and mark preferences. Always compare the final proof against your printer's own specifications."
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
        isPartOf: {
          "@id": `${origin}/#website`
        },
        description:
          "Trim Proof pricing for free watermarked demo proofs, one-time $12 export credits, and $49/month Trim Proof Pro."
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${origin}/#software`,
        name: "Trim Proof",
        applicationCategory: "DesignApplication",
        operatingSystem: "Web",
        description:
          "Trim Proof helps create print designs and checks size, bleed, embedded fonts, image resolution, and PDF/X format before paid export.",
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "USD",
          lowPrice: "0",
          highPrice: "49",
          offerCount: plans.length,
          offers: [
            { "@type": "Offer", name: "Free demo", price: "0", priceCurrency: "USD", url: `${origin}/signup?intent=demo&next=/app` },
            { "@type": "Offer", name: "Export credit", price: "12", priceCurrency: "USD", url: `${origin}/signup?intent=single_export&next=/app%3Fmode%3Dadvanced` },
            { "@type": "Offer", name: "Trim Proof Pro", price: "49", priceCurrency: "USD", url: `${origin}/signup?intent=pro&next=/app%3Fmode%3Dadvanced` }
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
        <section className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-[0.78fr_1.22fr] lg:items-end">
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
              Try the demo free. Pay only when preflight passes.
            </h1>
          </div>
          <div className="rounded-[8px] border border-border bg-surface p-5">
            <p className="text-xs font-bold uppercase text-brand">Direct pricing summary</p>
            <p className="mt-2 text-lg leading-8 text-surface-ink">
              Start with a free account and a watermarked sample proof. Choose a <strong>$12 credit</strong> for one clean PDF/X-1a export, or{" "}
              <strong>$49 per month</strong> for 15 exports with Trim Proof Pro. Failed preflight checks never consume a credit or monthly export.
            </p>
          </div>
        </section>

        <section className="border-y border-border bg-surface">
          <div className="mx-auto grid max-w-6xl gap-4 px-4 py-12 lg:grid-cols-3">
            {plans.map((plan) => (
              <article
                key={plan.id}
                className={`flex min-h-[420px] flex-col rounded-[8px] border p-6 ${
                  plan.highlighted
                    ? "border-brand bg-background shadow-[0_14px_40px_rgba(12,99,82,0.10)]"
                    : "border-border bg-background"
                }`}
              >
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase text-brand">{plan.cadence}</p>
                    {plan.highlighted ? (
                      <span className="rounded-[6px] bg-brand-soft px-2.5 py-0.5 text-[11px] font-bold text-brand">
                        One-time job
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
        </section>

        <section className="mx-auto grid max-w-6xl gap-6 px-4 py-14 lg:grid-cols-[0.72fr_1.28fr]">
          <div>
            <FileCheck2 aria-hidden className="h-6 w-6 text-success" />
            <h2 className="mt-4 font-display text-4xl font-bold text-surface-ink">What your export includes</h2>
            <p className="mt-4 text-base leading-7 text-muted">
              Every paid export delivers an unwatermarked PDF/X-1a file, source vector PDF, SVG master, and downloadable preflight report. Match settings to your printer before ordering a press run.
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
                Start with the sample proof to inspect the workspace and file-check report, then pick the export volume that fits your print schedule. Review full billing and preflight-protection terms in our{" "}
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
