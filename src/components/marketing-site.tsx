import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Layers3,
  Mail,
  Ruler,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  TableProperties,
  WalletCards
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { EmailCapture, TrackedCtaLink } from "@/components/marketing-client";
import { PdfPreflightInspector } from "@/components/pdf-preflight-inspector";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

const answerBlocks = [
  {
    question: "What does Trim Proof do?",
    answer:
      "Trim Proof turns plain-English briefs for flyers, posters, brochures, business cards, postcards, and letterhead into print-ready PDF/X-1a proofs. AI can assist with background artwork upstream, while deterministic prepress code sets exact TrimBox and BleedBox dimensions, embeds vector typography, converts colors through CMYK ICC profiles, verifies a 300 DPI raster floor, and generates a preflight report before export."
  },
  {
    question: "What can I try for free?",
    answer:
      "Create a free account to run watermarked demo proofs across all 6 supported print formats and inspect the full preflight report, visible trim line, 0.125 inch bleed margin, and safe-area guides. No credit card is required for demo mode. Unwatermarked production PDF/X-1a downloads require a $12 single export credit or Trim Proof Pro."
  },
  {
    question: "What does Trim Proof Pro include versus a $12 export credit?",
    answer:
      "A single export credit costs $12 one-time with no subscription and unlocks one clean PDF/X-1a proof package (PDF/X-1a file, source PDF, SVG master, and preflight report). Trim Proof Pro costs $49 per month and includes 15 clean PDF/X-1a exports per billing month across all supported products. In both tiers, your allowance is spent only after all preflight checks pass."
  },
  {
    question: "How is Trim Proof different from Canva, Figma, or raw AI image generators?",
    answer:
      "Screen-first design tools and raw AI image models often flatten small contact text into blurry pixels, omit explicit PDF BleedBox/TrimBox metadata, or export unprofiled RGB colors. Trim Proof keeps final deliverable text as real embedded vector fonts and enforces PDF/X-1a, CMYK output profiles (US Web Coated SWOP v2, GRACoL2013, FOGRA39), optional exterior crop marks, and 300 DPI checks in code."
  },
  {
    question: "Will my commercial printer accept the exported PDF?",
    answer:
      "Trim Proof verifies core ISO PDF/X-1a file-structure checks—page boxes, embedded fonts, CMYK conversion, and 300 DPI placed resolution—and lets you toggle crop marks On for local offset shops or Off for online uploaders such as VistaPrint and MOO. Because individual printers enforce vendor-specific templates and paper rules, always compare the proof against your printer's specifications before ordering a press run."
  },
  {
    question: "Does Trim Proof sell physical printing or repair third-party PDFs?",
    answer:
      "No. Trim Proof is software for generating and preflight-checking new print-ready PDF/X-1a files for supported starter products—not a physical print shop, mailing house, client-annotation suite, or universal repair tool for arbitrary existing PDFs."
  }
];

const printGuides = [
  { label: "AI flyer generator", href: "/tools/ai-flyer-generator" },
  { label: "AI flyer maker", href: "/tools/ai-flyer-generator" },
  { label: "Flyer maker", href: "/tools/ai-flyer-generator" },
  { label: "Free flyer maker", href: "/tools/free-ai-flyer-generator" },
  { label: "Free AI flyer generator", href: "/tools/free-ai-flyer-generator" },
  { label: "Business card maker", href: "/tools/ai-business-card-generator" },
  { label: "Free business card maker", href: "/tools/free-ai-business-card-generator" },
  { label: "AI business card generator", href: "/tools/ai-business-card-generator" },
  { label: "Poster maker", href: "/tools/poster-maker" },
  { label: "Free poster maker", href: "/tools/free-poster-maker" },
  { label: "AI poster generator", href: "/tools/poster-maker" },
  { label: "Poster size", href: "/tools/poster-size-guide" },
  { label: "Poster template", href: "/tools/poster-pdf-template" },
  { label: "Brochure maker", href: "/tools/brochure-maker" },
  { label: "Free brochure maker", href: "/tools/free-brochure-maker" },
  { label: "Tri-fold brochure template", href: "/tools/tri-fold-brochure-template" },
  { label: "Brochure size", href: "/tools/brochure-size-guide" },
  { label: "What is bleed in printing", href: "/tools/what-is-bleed-in-printing" },
  { label: "Rich black CMYK guide", href: "/tools/rich-black-cmyk-print-guide" },
  { label: "VistaPrint & MOO card bleed", href: "/tools/vistaprint-and-moo-business-card-size-bleed" },
  { label: "Embed fonts in PDF", href: "/tools/embed-fonts-in-pdf-for-print" },
  { label: "300 DPI print resolution", href: "/tools/print-resolution-300-dpi-guide" },
  { label: "EDDM & direct mail postcard size", href: "/tools/eddm-direct-mail-postcard-size-guide" },
  { label: "Rack card size & bleed (4 x 9)", href: "/tools/rack-card-size-and-bleed-guide" },
  { label: "Door hanger size & bleed", href: "/tools/door-hanger-size-and-bleed-guide" },
  { label: "Figma to CMYK print-ready PDF", href: "/tools/figma-to-cmyk-print-ready-pdf" },
  { label: "Word & PowerPoint to print PDF", href: "/tools/word-and-powerpoint-to-print-ready-pdf" },
  { label: "Print ready PDF", href: "/tools/print-ready-pdf-generator" },
  { label: "Print-ready artwork", href: "/tools/print-ready-artwork" },
  { label: "Convert PDF to CMYK", href: "/tools/pdf-to-cmyk-converter" },
  { label: "RGB to CMYK PDF", href: "/tools/rgb-to-cmyk-pdf" },
  { label: "Add bleed to PDF online", href: "/tools/add-bleed-to-pdf-online" },
  { label: "Add crop marks to PDF", href: "/tools/add-crop-marks-to-pdf" },
  { label: "PDF preflight checker", href: "/tools/pdf-preflight-checker" },
  { label: "PDF/X-1a generator", href: "/tools/pdfx-1a-generator" },
  { label: "PDF/X-4", href: "/tools/pdfx-4-print-ready-pdf" },
  { label: "Canva print quality", href: "/tools/canva-cmyk-print-quality" },
  { label: "Canva print ready PDF", href: "/tools/canva-print-ready-pdf" },
  { label: "Canva bleed and crop marks", href: "/tools/canva-bleed-and-crop-marks" },
  { label: "Online prepress tools", href: "/tools/online-pdf-prepress-tools" },
  { label: "Prepress checklist", href: "/tools/prepress-checklist" },
  { label: "Prepress software", href: "/tools/prepress-automation-software" },
  { label: "Proofing software", href: "/tools/online-proofing-software" },
  { label: "Flyer size", href: "/tools/flyer-size-guide" },
  { label: "Business card size", href: "/tools/business-card-size-guide" },
  { label: "Business card pixel size", href: "/tools/business-card-pixel-size" },
  { label: "Business card bleed size", href: "/tools/business-card-bleed-size" },
  { label: "Business card PDF template", href: "/tools/business-card-pdf-template" },
  { label: "Flyer PDF template", href: "/tools/flyer-pdf-template" },
  { label: "Postcard maker", href: "/tools/postcard-maker" },
  { label: "Free postcard maker", href: "/tools/free-postcard-maker" },
  { label: "Postcard template", href: "/tools/postcard-pdf-template" },
  { label: "Postcard size", href: "/tools/postcard-size-guide" },
  { label: "Letterhead maker", href: "/tools/letterhead-maker" },
  { label: "Free letterhead maker", href: "/tools/free-letterhead-maker" },
  { label: "Letterhead format", href: "/tools/letterhead-format-guide" },
  { label: "Letterhead template", href: "/tools/letterhead-pdf-template" }
];

const formatSpecs = [
  {
    id: "business_card",
    name: "Business Cards",
    trim: "3.5 x 2.0 in",
    bleed: "3.75 x 2.25 in",
    pixels: "1125 x 675 px",
    safe: "0.125 in",
    guideHref: "/tools/ai-business-card-generator",
    demoHref: "/signup?intent=demo&next=%2Fapp%3Fproduct%3Dbusiness_card"
  },
  {
    id: "flyer",
    name: "US Letter Flyers",
    trim: "8.5 x 11.0 in",
    bleed: "8.75 x 11.25 in",
    pixels: "2625 x 3375 px",
    safe: "0.25 in",
    guideHref: "/tools/ai-flyer-generator",
    demoHref: "/signup?intent=demo&next=%2Fapp%3Fproduct%3Dflyer"
  },
  {
    id: "poster",
    name: "Tabloid Posters",
    trim: "11.0 x 17.0 in",
    bleed: "11.25 x 17.25 in",
    pixels: "3375 x 5175 px",
    safe: "0.50 in",
    guideHref: "/tools/poster-maker",
    demoHref: "/signup?intent=demo&next=%2Fapp%3Fproduct%3Dposter"
  },
  {
    id: "brochure",
    name: "Tri-Fold Brochures",
    trim: "11.0 x 8.5 in",
    bleed: "11.25 x 8.75 in",
    pixels: "3375 x 2625 px",
    safe: "0.25 in + folds",
    guideHref: "/tools/brochure-maker",
    demoHref: "/signup?intent=demo&next=%2Fapp%3Fproduct%3Dbrochure"
  },
  {
    id: "postcard",
    name: "Direct-Mail Postcards",
    trim: "6.0 x 4.0 in",
    bleed: "6.25 x 4.25 in",
    pixels: "1875 x 1275 px",
    safe: "0.125 in",
    guideHref: "/tools/postcard-maker",
    demoHref: "/signup?intent=demo&next=%2Fapp%3Fproduct%3Dpostcard"
  },
  {
    id: "letterhead",
    name: "Corporate Letterhead",
    trim: "8.5 x 11.0 in",
    bleed: "8.75 x 11.25 in",
    pixels: "2625 x 3375 px",
    safe: "0.25 in",
    guideHref: "/tools/letterhead-maker",
    demoHref: "/signup?intent=demo&next=%2Fapp%3Fproduct%3Dletterhead"
  }
] as const;

const comparisonRows = [
  [
    "Deliverable text quality",
    "Often rasterized into pixels by raw AI image tools or unembedded on export",
    "Crisp vector fonts, but requires licensed desktop fonts & manual setup",
    "100% embedded vector fonts verified via automated pdffonts preflight"
  ],
  [
    "BleedBox & TrimBox metadata",
    "Frequently missing or exported as a flat single-box PDF",
    "Manual document bleed & PDF preset configuration",
    "Deterministic 0.125 in BleedBox, TrimBox & MediaBox verified via pdfinfo"
  ],
  [
    "CMYK & ICC output profiles",
    "Screen RGB by default or limited paid CMYK export",
    "Full ICC profile control with steep prepress learning curve",
    "Ghostscript CMYK PDF/X-1a conversion (SWOP v2, GRACoL2013, FOGRA39)"
  ],
  [
    "Placed 300 DPI image gate",
    "Allows low-res web graphics to export silently",
    "Manual Links / Preflight panel inspection required",
    "Blocks below-300-DPI production exports & preserves your paid credit"
  ],
  [
    "Crop marks for shop vs uploader",
    "All-or-nothing marks that can print on VistaPrint/MOO corners",
    "Manual Marks & Bleeds dialog per vendor",
    "1-click Crop Marks On/Off toggle keeping 0.45 pt marks outside TrimBox"
  ]
] as const;

const workflowCards: Array<[string, string, LucideIcon]> = [
  [
    "01 Describe & Select Format",
    "Pick business cards, flyers, posters, tri-fold brochures, postcards, or letterhead and describe your brand, copy, and visual tone.",
    Sparkles
  ],
  [
    "02 Compose Vector + Art",
    "AI assists with creative background imagery while deterministic code places crisp vector headlines, contact details, and safe margins.",
    Layers3
  ],
  [
    "03 Verify 6-Point Preflight",
    "Inspect TrimBox, BleedBox, PDF/X-1a subtype, pdffonts embedding, CMYK ICC conversion, and 300 DPI effective resolution.",
    Ruler
  ],
  [
    "04 Download Clean PDF/X-1a",
    "Unlock an unwatermarked PDF/X-1a, source PDF, SVG master, and JSON preflight report—credits spend only after checks pass.",
    ShieldCheck
  ]
];

const pricingPlans = [
  {
    id: "dummy",
    name: "Free demo",
    price: "$0",
    cadence: "with a free account",
    body: "Generate watermarked sample proofs across all 6 formats and inspect the full preflight report before buying an export.",
    cta: "Try the free demo",
    href: "/signup?intent=demo&next=/app",
    highlighted: false,
    features: [
      "Watermarked sample artwork across 6 print formats",
      "Visible trim, 0.125 in bleed & safe-zone overlays",
      "Full 6-point PDF/X preflight report included",
      "Production PDF/X download remains locked"
    ]
  },
  {
    id: "export",
    name: "Export credit",
    price: "$12",
    cadence: "one-time per export",
    body: "Ideal for a single print run. Buy one credit to unlock one clean, unwatermarked PDF/X-1a production package.",
    cta: "Choose one export ($12)",
    href: "/signup?intent=single_export&next=/app%3Fmode%3Dadvanced",
    highlighted: true,
    features: [
      "1 clean unwatermarked PDF/X-1a:2001 export",
      "Includes source PDF, SVG master & JSON preflight report",
      "SWOP v2, GRACoL2013, or FOGRA39 CMYK conversion",
      "Credit spent only after all preflight checks pass"
    ]
  },
  {
    id: "pro",
    name: "Trim Proof Pro",
    price: "$49",
    cadence: "per month ($3.27/export)",
    body: "Built for teams, marketers, and agencies shipping recurring flyers, cards, posters, brochures, and mailers.",
    cta: "Start Trim Proof Pro",
    href: "/signup?intent=pro&next=/app%3Fmode%3Dadvanced",
    highlighted: false,
    features: [
      "15 clean PDF/X-1a exports per billing month",
      "All 6 starter formats + Crop Marks On/Off control",
      "Failed preflight checks never consume an export",
      "Self-serve Stripe Customer Portal management"
    ]
  }
] as const;

const livePreflightRows = [
  ["TrimBox & BleedBox", "252 x 144 pt · 270 x 162 pt (+0.125 in)", "PASS"],
  ["PDF/X Compliance", "ISO 15930-1 (PDF/X-1a:2001)", "PASS"],
  ["Font Embedding", "BricolageGrotesque, InstrumentSans (emb=yes)", "PASS"],
  ["Effective Raster DPI", "600 DPI placed (floor >= 300 DPI)", "PASS"],
  ["CMYK Output Intent", "US Web Coated (SWOP) v2 ICC", "PASS"],
  ["Allowance Protection", "Credit locked until preflight passes", "READY"]
] as const;

function JsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://trimproof.com/#website",
        name: "Trim Proof",
        url: "https://trimproof.com/",
        inLanguage: "en-US",
        description:
          "Print-ready PDF/X-1a generator and deterministic prepress preflight studio for flyers, posters, brochures, business cards, postcards, and letterhead.",
        publisher: {
          "@id": "https://trimproof.com/#organization"
        }
      },
      {
        "@type": "Organization",
        "@id": "https://trimproof.com/#organization",
        name: "Trim Proof",
        url: "https://trimproof.com/",
        logo: "https://trimproof.com/apple-touch-icon.png",
        email: "support@trimproof.com",
        description:
          "Trim Proof is an independent US web software platform for creating print-ready PDF/X-1a proofs with deterministic bleed, crop marks, CMYK ICC profiles, embedded vector typography, and preflight checks.",
        disambiguatingDescription:
          "Independent US print-ready PDF/X prepress web software at trimproof.com; unaffiliated with Trimproof Limited (Irish coated vinyl and upholstery fabrics company).",
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "customer support",
            email: "support@trimproof.com",
            availableLanguage: ["English"]
          }
        ],
        knowsAbout: [
          "Print-ready PDF/X-1a generation",
          "PDF preflight verification",
          "CMYK ICC color profiles",
          "Print bleed and crop marks",
          "Embedded vector typography",
          "300 DPI print resolution"
        ]
      },
      {
        "@type": "SoftwareApplication",
        "@id": "https://trimproof.com/#software",
        name: "Trim Proof",
        applicationCategory: "DesignApplication",
        operatingSystem: "Web",
        url: "https://trimproof.com/",
        publisher: {
          "@id": "https://trimproof.com/#organization"
        },
        description:
          "Trim Proof creates print designs from plain-English briefs and deterministically verifies TrimBox, BleedBox, embedded vector fonts, 300 DPI image resolution, CMYK ICC profiles, and PDF/X-1a compliance before paid export.",
        featureList: [
          "0.125 inch full-bleed TrimBox and BleedBox PDF generation",
          "Embedded TrueType/OpenType vector typography (never rasterized prompt text)",
          "Ghostscript CMYK PDF/X-1a conversion with USWebCoatedSWOP, GRACoL2013, and FOGRA39 ICC profiles",
          "Automated pdfinfo, pdffonts, and 300 DPI placed raster preflight gate",
          "6 starter commercial formats: business cards, flyers, 11x17 posters, tri-fold brochures, 6x4 postcards, and letterhead"
        ],
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "USD",
          lowPrice: "0",
          highPrice: "49",
          offerCount: 3,
          offers: [
            { "@type": "Offer", name: "Free demo", price: "0", priceCurrency: "USD", url: "https://trimproof.com/signup?intent=demo&next=/app" },
            { "@type": "Offer", name: "Export credit", price: "12", priceCurrency: "USD", url: "https://trimproof.com/signup?intent=single_export&next=/app%3Fmode%3Dadvanced" },
            { "@type": "Offer", name: "Trim Proof Pro", price: "49", priceCurrency: "USD", url: "https://trimproof.com/signup?intent=pro&next=/app%3Fmode%3Dadvanced" }
          ]
        }
      },
      {
        "@type": "FAQPage",
        "@id": "https://trimproof.com/#faq",
        mainEntity: answerBlocks.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer
          }
        }))
      },
      {
        "@type": "HowTo",
        "@id": "https://trimproof.com/#howto",
        name: "How to create a print-ready PDF/X-1a file with Trim Proof",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Write a print brief",
            text: "Choose business cards, flyers, posters, tri-fold brochures, postcards, or letterhead and describe your brand and copy."
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Inspect the watermarked proof",
            text: "Create a free account to preview watermarked artwork with visible bleed, trim, and safe-zone overlays."
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Verify the 6-point preflight report",
            text: "Confirm TrimBox, BleedBox, embedded vector fonts, 300 DPI image resolution, CMYK profile, and PDF/X-1a status."
          },
          {
            "@type": "HowToStep",
            position: 4,
            name: "Export clean PDF/X-1a for your printer",
            text: "Use a $12 export credit or $49/month Pro plan to download the clean PDF/X-1a proof after all checks pass, then verify against your printer's spec sheet."
          }
        ]
      }
    ]
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}

export function MarketingSite() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <JsonLd />
      <SiteHeader current="home" />

      <main>
        {/* HERO — Zero-network-wait Swiss Prepress Proofing Sheet + Category H1 */}
        <section className="border-b border-border bg-[linear-gradient(180deg,#121822_0%,#182230_100%)] text-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:py-16 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:py-20">
            <div className="min-w-0">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-[6px] border border-white/20 bg-white/8 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white/90">
                <span className="inline-block h-2 w-2 rounded-full bg-[#34d399]" />
                <span>AI Creative Upstream · Deterministic PDF/X-1a Downstream</span>
              </div>

              <h1 className="mt-5 font-display text-[clamp(2.35rem,5.4vw,4.6rem)] font-bold leading-[0.98] tracking-tight text-white">
                Print-ready PDF/X generator &amp; prepress preflight studio.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-7 text-white/88 md:text-lg md:leading-8">
                Turn plain-English briefs for <strong>flyers, posters, tri-fold brochures, business cards, postcards, and letterhead</strong> into checked{" "}
                <strong>PDF/X-1a</strong> files with <strong>0.125 in bleed</strong>, <strong>embedded vector text</strong>, <strong>CMYK ICC profiles</strong>, and{" "}
                <strong>300 DPI verification</strong>.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <TrackedCtaLink
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-[8px] bg-accent px-6 text-sm font-bold text-accent-ink shadow-lg transition hover:opacity-95"
                  event="dummy_proof_started"
                  href="/signup?intent=demo&next=/app"
                  source="hero"
                >
                  Try the free watermarked demo
                  <ArrowRight aria-hidden className="h-4 w-4" />
                </TrackedCtaLink>
                <Link
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-[8px] border border-white/30 bg-white/10 px-5 text-sm font-bold text-white transition hover:bg-white/16"
                  href="/pricing"
                >
                  See pricing ($0 / $12 / $49)
                </Link>
              </div>

              <p className="mt-4 text-xs font-semibold tracking-wide text-white/80 sm:text-sm">
                Free demo account · $12 single clean PDF/X-1a export · $49/mo Pro (15 exports) · Credits spent only when preflight passes
              </p>

              {/* Above-the-fold extractable AEO Direct Answer */}
              <div className="mt-7 rounded-[8px] border border-white/18 bg-white/6 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5eead4]">Direct summary for print buyers</p>
                <p className="mt-1.5 text-sm leading-6 text-white/88">
                  Unlike screen-first tools that rasterize small type or omit bleed boxes, Trim Proof separates AI artwork from deterministic PDF composition—verifying{" "}
                  <code className="rounded bg-white/12 px-1.5 py-0.5 text-xs text-white">TrimBox</code>,{" "}
                  <code className="rounded bg-white/12 px-1.5 py-0.5 text-xs text-white">BleedBox</code>,{" "}
                  <code className="rounded bg-white/12 px-1.5 py-0.5 text-xs text-white">pdffonts</code>, and{" "}
                  <code className="rounded bg-white/12 px-1.5 py-0.5 text-xs text-white">300 DPI</code> before you send files to a commercial printer.
                </p>
              </div>
            </div>

            {/* Right: Tactile Vector Prepress Proof Sheet & Preflight Gate Specimen */}
            <aside aria-label="Sample PDF/X-1a preflight proof specimen" className="min-w-0 rounded-[10px] border border-white/20 bg-[#0d131c] p-4 shadow-2xl sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center rounded bg-[#065f46] px-2 py-0.5 text-[11px] font-bold uppercase text-[#a7f3d0]">
                    PDF/X-1a PASSED
                  </span>
                  <span className="text-xs font-semibold text-white/80">trimproof-business-card.pdfx.pdf</span>
                </div>
                <div className="flex items-center gap-1" title="CMYK process control bars">
                  <span className="h-3 w-3 rounded-[2px] bg-[#00aeef]" />
                  <span className="h-3 w-3 rounded-[2px] bg-[#ec008c]" />
                  <span className="h-3 w-3 rounded-[2px] bg-[#fff200]" />
                  <span className="h-3 w-3 rounded-[2px] border border-white/30 bg-[#111111]" />
                </div>
              </div>

              {/* Vector Trim / Bleed / Safe Card Specimen */}
              <div className="relative mt-4 rounded-[8px] border border-dashed border-[#38bdf8]/70 bg-[#141d2b] p-3">
                <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                  <span className="text-[#7dd3fc]">BleedBox · 3.75 x 2.25 in (+0.125 in)</span>
                  <span className="text-[#f472b6]">TrimBox · 3.50 x 2.00 in</span>
                </div>
                <div className="rounded-[6px] border-2 border-[#f472b6] bg-[#fcf9f3] p-3 text-[#17202c]">
                  <div className="rounded-[4px] border border-dashed border-[#0c6352]/55 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#0c6352]">Safe Area · Vector Type</p>
                        <p className="mt-1 font-display text-lg font-bold leading-tight text-[#17202c]">NORTHSTAR ROASTERY</p>
                        <p className="text-xs font-medium text-[#454f5e]">Small-Batch Espresso &amp; Wholesale</p>
                      </div>
                      <span className="rounded bg-[#dcf4ed] px-2 py-0.5 text-[10px] font-bold text-[#0c6352]">300+ DPI</span>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#cfd6e0] pt-2 text-[11px] font-semibold text-[#17202c]">
                      <span>Mara Vale · Head Roaster</span>
                      <span className="text-[#454f5e]">SWOP v2 CMYK · Crop Marks On</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 6-row live preflight gate table */}
              <div className="mt-4 divide-y divide-white/10 rounded-[8px] border border-white/15 bg-white/[0.03]">
                {livePreflightRows.map(([check, evidence, badge]) => (
                  <div key={check} className="flex items-center justify-between gap-3 px-3 py-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-white">{check}</p>
                      <p className="truncate text-[11px] text-white/72">{evidence}</p>
                    </div>
                    <span className="shrink-0 rounded bg-[#065f46]/80 px-2 py-0.5 text-[10px] font-bold text-[#a7f3d0]">
                      {badge}
                    </span>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </section>

        {/* 4-STEP DETERMINISTIC WORKFLOW */}
        <section className="border-b border-border bg-surface" id="how-it-works">
          <div className="mx-auto grid max-w-7xl gap-0 px-4 py-12 md:grid-cols-4">
            {workflowCards.map(([title, body, Icon]) => (
              <div key={title} className="border-b border-border py-5 last:border-b-0 md:border-b-0 md:border-r md:px-6 md:last:border-r-0">
                <Icon aria-hidden className="h-5 w-5 text-accent" />
                <h2 className="mt-4 font-display text-xl font-bold text-surface-ink">{title}</h2>
                <p className="mt-3 text-sm leading-6 text-muted">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FREE INSTANT IN-BROWSER PDF PREFLIGHT INSPECTOR */}
        <section className="border-b border-border bg-background">
          <div className="mx-auto max-w-7xl px-4 py-12">
            <PdfPreflightInspector source="homepage" />
          </div>
        </section>

        {/* 6 SUPPORTED PRINT FORMATS SPECIFICATION MATRIX + 1-CLICK FORMAT LAUNCHPAD */}
        <section className="border-b border-border bg-background" id="print-formats">
          <div className="mx-auto max-w-7xl px-4 py-16">
            <div className="grid gap-6 lg:grid-cols-[0.78fr_1.22fr] lg:items-end">
              <div>
                <TableProperties aria-hidden className="h-6 w-6 text-brand" />
                <p className="mt-3 text-xs font-bold uppercase tracking-wider text-brand">Supported starter formats</p>
                <h2 className="mt-2 font-display text-4xl font-bold leading-tight text-surface-ink">
                  Exact trim, 0.125 in bleed, and 300 DPI pixel geometry built in.
                </h2>
              </div>
              <p className="text-base leading-7 text-muted">
                Every Trim Proof starter profile sets PDF <code className="rounded bg-surface px-1.5 py-0.5 text-xs font-semibold text-surface-ink">TrimBox</code>,{" "}
                <code className="rounded bg-surface px-1.5 py-0.5 text-xs font-semibold text-surface-ink">BleedBox</code>, and safe margins at 72 points per inch. Launch a free watermarked demo pre-configured for your exact print piece below.
              </p>
            </div>

            <div className="mt-8 overflow-x-auto rounded-[8px] border border-border bg-surface">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-strong/75 text-xs font-bold uppercase tracking-wider text-surface-ink">
                    <th className="px-4 py-3.5" scope="col">Print Product</th>
                    <th className="px-4 py-3.5" scope="col">Finished Trim</th>
                    <th className="px-4 py-3.5" scope="col">Full-Bleed PDF (+0.25 in)</th>
                    <th className="px-4 py-3.5" scope="col">300 DPI Pixels</th>
                    <th className="px-4 py-3.5" scope="col">Safe Margin</th>
                    <th className="px-4 py-3.5 text-right" scope="col">Start Proof</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {formatSpecs.map((fmt) => (
                    <tr key={fmt.id} className="hover:bg-brand-soft/30">
                      <td className="px-4 py-3.5 font-display text-base font-bold text-surface-ink">
                        <Link className="underline decoration-border underline-offset-4 hover:decoration-brand" href={fmt.guideHref}>
                          {fmt.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-surface-ink">{fmt.trim}</td>
                      <td className="px-4 py-3.5 text-muted">{fmt.bleed}</td>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-surface-ink">{fmt.pixels}</td>
                      <td className="px-4 py-3.5 text-muted">{fmt.safe}</td>
                      <td className="px-4 py-3.5 text-right">
                        <TrackedCtaLink
                          className="inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-surface-ink px-3 text-xs font-bold text-white transition hover:opacity-90"
                          event="dummy_proof_started"
                          href={fmt.demoHref}
                          source={`format_table_${fmt.id}`}
                        >
                          Try demo
                          <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                        </TrackedCtaLink>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* WHY PRINT SHOPS REJECT SCREEN-FIRST PDFS — 3-WAY COMPARISON */}
        <section className="border-b border-border bg-surface">
          <div className="mx-auto max-w-7xl px-4 py-16">
            <div className="max-w-3xl">
              <FileCheck2 aria-hidden className="h-6 w-6 text-brand" />
              <p className="mt-3 text-xs font-bold uppercase tracking-wider text-brand">Architecture comparison</p>
              <h2 className="mt-2 font-display text-4xl font-bold leading-tight text-surface-ink">
                Why print shops reject screen-first PDFs—and how Trim Proof closes the handoff gap.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted">
                Commercial presses fail files for structural reasons invisible on a laptop monitor: missing bleed boxes, unembedded fonts, low effective PPI, and 4-color rich-black registration blur on small type.
              </p>
            </div>

            <div className="mt-8 overflow-x-auto rounded-[8px] border border-border bg-background">
              <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-strong/75 text-xs font-bold uppercase tracking-wider text-surface-ink">
                    <th className="px-4 py-3.5" scope="col">Prepress Requirement</th>
                    <th className="px-4 py-3.5" scope="col">Raw AI / Screen Design Apps</th>
                    <th className="px-4 py-3.5" scope="col">Desktop Prepress Suites</th>
                    <th className="px-4 py-3.5 text-brand" scope="col">Trim Proof (PDF/X-1a Studio)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {comparisonRows.map(([criterion, screenApps, desktopSuites, trimProofCol]) => (
                    <tr key={criterion}>
                      <td className="px-4 py-4 font-display font-bold text-surface-ink">{criterion}</td>
                      <td className="px-4 py-4 text-muted">{screenApps}</td>
                      <td className="px-4 py-4 text-muted">{desktopSuites}</td>
                      <td className="bg-brand-soft/35 px-4 py-4 font-semibold text-surface-ink">{trimProofCol}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* PRICING */}
        <section className="border-b border-border bg-background" id="pricing">
          <div className="mx-auto max-w-7xl px-4 py-16">
            <div className="grid gap-5 lg:grid-cols-[0.82fr_1fr] lg:items-end">
              <div>
                <WalletCards aria-hidden className="h-6 w-6 text-brand" />
                <p className="mt-3 text-xs font-bold uppercase tracking-wider text-brand">Simple, credit-protected pricing</p>
                <h2 className="mt-2 font-display text-4xl font-bold leading-tight text-surface-ink">
                  Pay $12 once for one clean PDF/X file, or $49/month for repeat print work.
                </h2>
              </div>
              <p className="text-base leading-7 text-muted">
                Start free with a watermarked demo proof and full preflight report. Choose a $12 export credit for a one-off print job or $49/month for 15 clean PDF/X-1a exports. Credits are never consumed if a preflight check fails.{" "}
                <Link className="font-bold text-surface-ink underline underline-offset-4" href="/pricing">
                  Compare full pricing details
                </Link>
                .
              </p>
            </div>

            <div className="mt-8 grid gap-4 lg:grid-cols-3">
              {pricingPlans.map((plan) => (
                <article
                  key={plan.id}
                  className={`flex min-h-[370px] flex-col rounded-[8px] border p-6 ${
                    plan.highlighted
                      ? "border-brand bg-surface shadow-[0_14px_40px_rgba(12,99,82,0.10)]"
                      : "border-border bg-surface"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-2xl font-bold text-surface-ink">{plan.name}</h3>
                      {plan.highlighted ? (
                        <span className="rounded-[6px] bg-brand-soft px-2.5 py-1 text-xs font-bold text-brand">
                          Most popular single job
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-4 flex items-end gap-2">
                      <span className="font-display text-4xl font-bold text-surface-ink">{plan.price}</span>
                      <span className="pb-1 text-sm font-semibold text-muted">{plan.cadence}</span>
                    </div>
                    <p className="mt-4 text-sm leading-6 text-muted">{plan.body}</p>
                  </div>
                  <ul className="mt-5 flex-1 space-y-3 text-sm font-semibold text-surface-ink">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex gap-2">
                        <CheckCircle2 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <TrackedCtaLink
                    className={`mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-[8px] px-4 text-sm font-bold transition ${
                      plan.highlighted
                        ? "bg-accent text-accent-ink hover:opacity-95"
                        : "bg-surface-ink text-white hover:opacity-92"
                    }`}
                    event={plan.id === "dummy" ? "dummy_proof_started" : "advanced_mode_selected"}
                    href={plan.href}
                    source={`pricing_${plan.id}`}
                  >
                    {plan.cta}
                    <ArrowRight aria-hidden className="h-4 w-4" />
                  </TrackedCtaLink>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CRAWLABLE PRINT TOOLS & PREPRESS GUIDES HUB */}
        <section className="border-b border-border bg-surface" id="print-guides">
          <div className="mx-auto max-w-7xl px-4 py-16">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)]">
              <div className="min-w-0">
                <SearchCheck aria-hidden className="h-6 w-6 text-brand" />
                <p className="mt-3 text-xs font-bold uppercase tracking-wider text-brand">Prepress knowledge base</p>
                <h2 className="mt-2 font-display text-4xl font-bold leading-tight text-surface-ink">
                  Print-ready PDF tools, dimension tables, and printer handoff guides.
                </h2>
                <p className="mt-4 text-base leading-7 text-muted">
                  Explore exact 300 DPI pixel charts, 0.125 in bleed setup, rich black CMYK formulas, VistaPrint &amp; MOO card specs, EDDM postcard rules, and Canva PDF Print troubleshooting.
                </p>
                <Link
                  className="mt-6 inline-flex h-11 items-center gap-2 rounded-[8px] border border-border bg-background px-4 text-sm font-bold text-surface-ink transition hover:border-surface-ink"
                  href="/tools"
                >
                  Open full tools &amp; guides directory
                  <ArrowRight aria-hidden className="h-4 w-4" />
                </Link>
              </div>

              <div className="min-w-0">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {[
                    ["Business cards (3.5 x 2 in)", "/tools/ai-business-card-generator"],
                    ["Flyers (8.5 x 11 in)", "/tools/ai-flyer-generator"],
                    ["Posters (11 x 17 in)", "/tools/poster-maker"],
                    ["Tri-fold brochures (11 x 8.5 in)", "/tools/brochure-maker"],
                    ["Postcards (6 x 4 in)", "/tools/postcard-maker"],
                    ["Letterhead (8.5 x 11 in)", "/tools/letterhead-maker"],
                    ["What is bleed in printing?", "/tools/what-is-bleed-in-printing"],
                    ["Rich black CMYK vs 100% K", "/tools/rich-black-cmyk-print-guide"],
                    ["VistaPrint & MOO card bleed sizes", "/tools/vistaprint-and-moo-business-card-size-bleed"],
                    ["300 DPI print resolution chart", "/tools/print-resolution-300-dpi-guide"],
                    ["Embed fonts in PDF for print", "/tools/embed-fonts-in-pdf-for-print"],
                    ["Direct mail & EDDM postcard sizes", "/tools/eddm-direct-mail-postcard-size-guide"]
                  ].map(([label, href]) => (
                    <Link
                      key={href}
                      className="flex min-h-13 items-center justify-between rounded-[8px] border border-border bg-background px-4 text-sm font-semibold text-surface-ink transition hover:border-brand hover:bg-brand-soft/40"
                      href={href}
                    >
                      <span>{label}</span>
                      <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-muted" />
                    </Link>
                  ))}
                </div>

                <nav
                  aria-label="All print-ready PDF tools, templates, and size guides"
                  className="mt-6 rounded-[8px] border border-border bg-background p-4"
                >
                  <h3 className="text-sm font-bold text-surface-ink">
                    Browse all {printGuides.length} print-ready PDF tools, templates &amp; size guides
                  </h3>
                  <div className="mt-4 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                    {printGuides.map((guide) => (
                      <Link
                        key={guide.label}
                        className="group flex min-h-11 items-center justify-between rounded-[6px] border border-border bg-surface px-3 py-2 text-xs font-semibold text-surface-ink transition hover:border-brand hover:bg-brand-soft/45"
                        href={guide.href}
                      >
                        <span>{guide.label}</span>
                        <ArrowRight aria-hidden className="h-3.5 w-3.5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" />
                      </Link>
                    ))}
                  </div>
                </nav>
              </div>
            </div>
          </div>
        </section>

        {/* AEO FAQ */}
        <section className="border-b border-border bg-background" id="faq">
          <div className="mx-auto max-w-5xl px-4 py-16">
            <p className="text-xs font-bold uppercase tracking-wider text-brand">Frequently asked questions</p>
            <h2 className="mt-2 font-display text-4xl font-bold text-surface-ink">
              Answers for print buyers, designers, marketers, and small teams
            </h2>
            <div className="mt-8 divide-y divide-border border-y border-border">
              {answerBlocks.map((item) => (
                <article key={item.question} className="grid gap-3 py-6 lg:grid-cols-[0.42fr_0.58fr]">
                  <h3 className="font-display text-xl font-bold text-surface-ink">{item.question}</h3>
                  <p className="text-base leading-7 text-muted">{item.answer}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* EMAIL UPDATES CAPTURE */}
        <section className="bg-surface">
          <div className="mx-auto max-w-4xl px-4 py-16 text-center">
            <Mail aria-hidden className="mx-auto h-7 w-7 text-brand" />
            <h2 className="mt-4 font-display text-4xl font-bold text-surface-ink">
              Get prepress checklists &amp; Trim Proof format updates.
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-muted">
              Practical notes on avoiding printer file rejections, new commercial trim templates, and PDF/X workflow improvements.
            </p>
            <div className="mx-auto mt-6 max-w-xl text-left">
              <EmailCapture source="marketing_home" />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
