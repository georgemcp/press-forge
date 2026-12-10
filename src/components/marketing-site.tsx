import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Mail,
  QrCode,
  Ruler,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  TableProperties,
  Upload,
  WalletCards,
  Wrench
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { EmailCapture, TrackedCtaLink } from "@/components/marketing-client";
import { PdfPreflightInspector } from "@/components/pdf-preflight-inspector";
import { PrepressVisualComparator } from "@/components/prepress-visual-comparator";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

const answerBlocks = [
  {
    question: "What does Trim Proof do?",
    answer:
      "Trim Proof gives print buyers, designers, and agencies two fast paths to press-ready ISO 15930-1 PDF/X-1a:2001 (%PDF-1.3) files: (1) design 1-sided or 2-sided flyers, posters, 6-panel tri-fold brochures, business cards, postcards, letterhead, 4 x 9 rack cards, 4.25 x 11 door hangers, and 9 x 6.5 USPS EDDM flats from a brief with your .svg/.png logo, 100% K vector QR codes, and native 4K AI art, or (2) upload an existing Canva, Figma, Illustrator, or Word PDF (up to 24 pages) for 1-Click Fix My Existing PDF repair."
  },
  {
    question: "Can I test Trim Proof without signing up first?",
    answer:
      "Yes. Click Open Live Print Studio to test the interactive 1-sided and 2-sided canvas across all 9 formats with no account or card required—or drop any existing PDF into our browser-local PDF Preflight Inspector for an instant risk count. Creating a free account unlocks 3 watermarked native-4K AI artwork previews and emailed preflight checklists."
  },
  {
    question: "How does 1-Click Fix My Existing PDF work for Canva, Figma, and Word files?",
    answer:
      "If you already laid out your artwork in Canva, Figma, Illustrator, or Microsoft Word, upload the exported PDF in Fix My PDF mode. Trim Proof preserves 1:1 TrimBox geometry (clipping any excess bleed over 0.125 in), mirrors/extends 0.125 in bleed onto flat trim-only pages, converts RGB vectors and images into SWOP v2, GRACoL2013, or FOGRA39 CMYK PDF/X-1a:2001 (%PDF-1.3), and lets you toggle exterior 0.45 pt crop marks On or Off."
  },
  {
    question: "What does Trim Proof Pro ($49/mo) include versus a $12 export credit?",
    answer:
      "A $12 single credit unlocks one clean unwatermarked PDF/X-1a studio export package (PDF/X-1a, source PDF, self-contained SVG master, and JSON certificate) or one 1-Click PDF Repair, with zero recurring billing. Trim Proof Pro costs $49/month for 15 exports ($3.27/export) plus CSV team business-card batching (Front + Back) and shareable client proof sign-off links. Eligible studio exports in both tiers live in your Export Vault with 14 days of free copy, URL, QR, font, and logo typo re-exports—and failed preflight checks never spend a credit."
  },
  {
    question: "How is Trim Proof different from Canva, Figma, or raw AI image generators?",
    answer:
      "Screen-first apps and raw AI image models often flatten body copy into blurry pixels, emit %PDF-1.7 sRGB colors, draw 4-plate rich black under 7 pt contact text, or upscale 1K artwork. Trim Proof runs native 4K AI art upstream while enforcing ISO %PDF-1.3 /GTS_PDFXConformance, 24 static print fonts, pure 100% K small type, exterior crop marks strictly outside BleedBox, and a pre-resize 300 DPI optical gate."
  },
  {
    question: "What boundaries should I check before sending files to my printer?",
    answer:
      "Trim Proof is prepress software only—not a physical printing, folding, or USPS mailing vendor—and 1-Click Fix My PDF cannot conjure optical detail out of a blurry 72 DPI screenshot embedded inside an uploaded PDF. Because individual printers enforce custom upload sizes (such as VistaPrint 3.61 x 2.11 in vs MOO 3.66 x 2.16 in vs standard 3.75 x 2.25 in), always compare the final checked proof against your vendor's spec sheet."
  }
];

const printGuides = [
  { label: "Fix PDF for print (1-click)", href: "/tools/fix-pdf-for-print" },
  { label: "QR code business card maker", href: "/tools/qr-code-business-card-maker" },
  { label: "Double-sided business card maker", href: "/tools/double-sided-business-card-maker" },
  { label: "QR code flyer maker", href: "/tools/qr-code-flyer-maker" },
  { label: "Rack card maker (4 x 9)", href: "/tools/rack-card-maker" },
  { label: "Door hanger maker (4.25 x 11)", href: "/tools/door-hanger-maker" },
  { label: "USPS EDDM postcard maker", href: "/tools/eddm-postcard-maker" },
  { label: "GotPrint, UPrinting & MOO bleed", href: "/tools/gotprint-and-uprinting-bleed-guide" },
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
    name: "Business Cards (1- & 2-Sided + Batch)",
    trim: "3.5 x 2.0 in",
    bleed: "3.75 x 2.25 in",
    pixels: "1125 x 675 px",
    safe: "0.125 in + QR/Logo",
    guideHref: "/tools/double-sided-business-card-maker",
    demoHref: "/app?product=business_card"
  },
  {
    id: "flyer",
    name: "US Letter Flyers",
    trim: "8.5 x 11.0 in",
    bleed: "8.75 x 11.25 in",
    pixels: "2625 x 3375 px",
    safe: "0.25 in + Back",
    guideHref: "/tools/ai-flyer-generator",
    demoHref: "/app?product=flyer"
  },
  {
    id: "poster",
    name: "Tabloid Posters",
    trim: "11.0 x 17.0 in",
    bleed: "11.25 x 17.25 in",
    pixels: "3375 x 5175 px",
    safe: "0.50 in",
    guideHref: "/tools/poster-maker",
    demoHref: "/app?product=poster"
  },
  {
    id: "brochure",
    name: "6-Panel Tri-Fold Brochures (Front + Back)",
    trim: "11.0 x 8.5 in",
    bleed: "11.25 x 8.75 in",
    pixels: "3375 x 2625 px",
    safe: "3.6875 / 3.6875 / 3.625 in",
    guideHref: "/tools/brochure-maker",
    demoHref: "/app?product=brochure"
  },
  {
    id: "postcard",
    name: "Direct-Mail Postcards (USPS Back)",
    trim: "6.0 x 4.0 in",
    bleed: "6.25 x 4.25 in",
    pixels: "1875 x 1275 px",
    safe: "0.125 in + Mailing",
    guideHref: "/tools/postcard-maker",
    demoHref: "/app?product=postcard"
  },
  {
    id: "letterhead",
    name: "Corporate Letterhead",
    trim: "8.5 x 11.0 in",
    bleed: "8.75 x 11.25 in",
    pixels: "2625 x 3375 px",
    safe: "0.25 in",
    guideHref: "/tools/letterhead-maker",
    demoHref: "/app?product=letterhead"
  },
  {
    id: "rack_card",
    name: "Hospitality & Retail Rack Cards",
    trim: "4.0 x 9.0 in",
    bleed: "4.25 x 9.25 in",
    pixels: "1275 x 2775 px",
    safe: "0.25 in + Back",
    guideHref: "/tools/rack-card-maker",
    demoHref: "/app?product=rack_card"
  },
  {
    id: "door_hanger",
    name: "Die-Cut Door Hangers",
    trim: "4.25 x 11.0 in",
    bleed: "4.50 x 11.25 in",
    pixels: "1350 x 3375 px",
    safe: "1.25 in Knob Drop",
    guideHref: "/tools/door-hanger-maker",
    demoHref: "/app?product=door_hanger"
  },
  {
    id: "eddm_flat",
    name: "USPS EDDM Direct-Mail Flats",
    trim: "9.0 x 6.5 in",
    bleed: "9.25 x 6.75 in",
    pixels: "2775 x 2025 px",
    safe: "0.25 in + Indicia",
    guideHref: "/tools/eddm-postcard-maker",
    demoHref: "/app?product=eddm_flat"
  }
] as const;

const comparisonRows = [
  [
    "Deliverable PDF standard",
    "Outputs %PDF-1.5/1.7 sRGB without /TrimBox or /BleedBox",
    "Full ISO support, but requires steep InDesign/Acrobat setup",
    "True ISO 15930-1 PDF/X-1a:2001 (%PDF-1.3) stamped in code"
  ],
  [
    "Canva / Figma / Word PDF Repair",
    "Cannot add edge-mirrored bleed or ICC CMYK after export",
    "Requires manual Acrobat PitStop / InDesign placing",
    "1-Click Fix My Existing PDF (adds 0.125 in bleed + CMYK up to 24 pp)"
  ],
  [
    "Small typography & vector QR",
    "Often rasterizes text or colors 7 pt copy in 4-plate rich black",
    "Crisp vector output if operator configures 100% K manually",
    "24 static print fonts (emb=yes), 100% K micro-text & crisp vector QR"
  ],
  [
    "AI artwork resolution honesty",
    "Raw 1K outputs silently upscaled to blurry pixels on 11 x 17",
    "No integrated 4K AI generation",
    "Native 4K AI generation upstream + pre-resize >= 300 DPI optical gate"
  ],
  [
    "Post-export typo protection & team workflows",
    "Manual re-export or paid design seat per teammate",
    "Desktop file silos with no web approval share links",
    "Export Vault + 14-day free typo re-exports, CSV cards & client share links"
  ]
] as const;

const workflowCards: Array<[string, string, LucideIcon]> = [
  [
    "01 Test Studio or Upload PDF",
    "Launch any of 9 commercial formats (1- or 2-sided) with zero signup, or drop your Canva/Figma/Word PDF for instant inspection.",
    Upload
  ],
  [
    "02 Logos, Vector QR & 4K Art",
    "Place sanitized .svg or high-res .png logos, embed 100% K QR codes, pick 24 static print fonts, and preview native 4K AI backgrounds.",
    QrCode
  ],
  [
    "03 Pass 9-Point PDF/X Gate",
    "Verify %PDF-1.3 conformance, TrimBox, BleedBox (+0.125 in), exterior crop marks, pre-resize >= 300 DPI, and SWOP/GRACoL/FOGRA CMYK.",
    Ruler
  ],
  [
    "04 Vault & 14-Day Protection",
    "Download unwatermarked production files or repaired PDFs—protected by credit-lock on failed checks and 14-day free typo re-exports.",
    ShieldCheck
  ]
];

const pricingPlans = [
  {
    id: "dummy",
    name: "Free Studio & Demo",
    price: "$0",
    cadence: "no card required",
    body: "Open the 1- & 2-sided canvas with zero signup, scan unlimited PDFs locally, and claim 3 watermarked 4K AI previews with a free account.",
    cta: "Open live studio (no signup)",
    href: "/app",
    highlighted: false,
    features: [
      "Instant guest canvas across all 9 commercial formats",
      "3 free watermarked native-4K AI artwork previews (verified account)",
      ".svg / .png logo placement + 100% K vector QR codes",
      "Full 9-point preflight report (clean downloads require credit/Pro)"
    ]
  },
  {
    id: "export",
    name: "Single Clean Export",
    price: "$12",
    cadence: "one-time per job",
    body: "Unlock 1 clean ISO PDF/X-1a:2001 studio package OR 1 repaired Canva/Figma/Word PDF via 1-Click Fix My Existing PDF.",
    cta: "Choose one export ($12)",
    href: "/signup?intent=single_export&next=/app%3Fmode%3Dadvanced",
    highlighted: true,
    features: [
      "1 clean ISO PDF/X-1a:2001 (%PDF-1.3) or repaired 24-pp PDF",
      "Source PDF, self-contained SVG master & JSON preflight report",
      "Export Vault + 14-day free copy, phone, QR & logo typo re-exports",
      "Credit spent only after all 9 preflight checks pass"
    ]
  },
  {
    id: "pro",
    name: "Trim Proof Pro",
    price: "$49",
    cadence: "per month ($3.27/export)",
    body: "Built for agencies, local print shops, and marketers shipping recurring flyers, brochures, mailers, and team business-card batches.",
    cta: "Start Trim Proof Pro",
    href: "/signup?intent=pro&next=/app%3Fmode%3Dadvanced",
    highlighted: false,
    features: [
      "15 exports/month across all 9 studio formats & 1-Click PDF Repair",
      "CSV Team Business-Card Batching (Front + Back 2-page PDF/X-1a)",
      "Shareable client proof sign-off links (/share/[token])",
      "14-day free typo re-exports + self-serve Stripe Portal billing"
    ]
  }
] as const;

const livePreflightRows = [
  ["ISO PDF/X-1a:2001 File", "%PDF-1.3 · /GTS_PDFXConformance Verified", "PASS"],
  ["TrimBox & BleedBox", "252 x 144 pt · 270 x 162 pt (+0.125 in)", "PASS"],
  ["Exterior Crop Marks", "0.45 pt marks offset in outer 0.25 in slug", "PASS"],
  ["24 Static Embedded Fonts", "Bricolage + InstrumentSans (100% K small type)", "PASS"],
  ["Pre-Resize Optical DPI", "Native 4K AI + SVG Logo (floor >= 300 DPI)", "PASS"],
  ["Export Vault Protection", "Credit locked on fail · 14-day typo re-exports", "READY"]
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
          "Print-ready ISO PDF/X-1a:2001 (%PDF-1.3) studio across 9 print formats plus 1-Click Fix My Existing PDF repair for Canva, Figma, Illustrator, and Word exports.",
        publisher: { "@id": "https://trimproof.com/#organization" }
      },
      {
        "@type": "Organization",
        "@id": "https://trimproof.com/#organization",
        name: "Trim Proof",
        url: "https://trimproof.com/",
        logo: "https://trimproof.com/apple-touch-icon.png",
        email: "support@trimproof.com",
        description:
          "Trim Proof is an independent US web software platform for creating 1- and 2-sided ISO PDF/X-1a proofs and repairing existing PDFs with deterministic bleed, exterior crop marks, CMYK ICC profiles, static vector fonts, and preflight verification.",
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
          "ISO 15930-1 PDF/X-1a:2001 generation",
          "1-Click PDF bleed and CMYK repair",
          "CMYK ICC color profiles (SWOP v2, GRACoL2013, FOGRA39)",
          "USPS EDDM direct-mail and 6-panel tri-fold brochures",
          "Embedded static TrueType fonts and 100% K vector QR codes",
          "300 DPI pre-resize optical print resolution"
        ]
      },
      {
        "@type": "SoftwareApplication",
        "@id": "https://trimproof.com/#software",
        name: "Trim Proof",
        applicationCategory: "DesignApplication",
        operatingSystem: "Web",
        url: "https://trimproof.com/",
        publisher: { "@id": "https://trimproof.com/#organization" },
        description:
          "Trim Proof turns design briefs into 1- or 2-sided ISO PDF/X-1a:2001 proofs across 9 formats, repairs uploaded Canva/Figma/Word PDFs in 1 click, and verifies TrimBox, BleedBox, embedded fonts, CMYK ICC profiles, and pre-resize 300 DPI optical quality.",
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: [".direct-summary", "#faq"]
        },
        featureList: [
          "True ISO 15930-1 PDF/X-1a:2001 (%PDF-1.3) export with /GTS_PDFXConformance",
          "1-Click Fix My Existing PDF: adds 0.125 in mirrored bleed, TrimBox/BleedBox, exterior crop marks & CMYK ICC for files up to 24 pages",
          "9 supported 1- and 2-sided formats: business cards, flyers, posters, 6-panel roll-fold brochures, postcards, letterhead, rack cards, door hangers, and USPS EDDM flats",
          "Native 4K AI background generation + pre-resize >= 300 DPI optical verification",
          "Sanitized .svg/.png logo upload, 24 static print font files, 100% K small body type & crisp 100% K vector QR codes",
          "Export Vault persistence, 14-day free copy/typo re-exports, CSV team business-card batching & shareable client sign-off links"
        ],
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "USD",
          lowPrice: "0",
          highPrice: "49",
          offerCount: 3,
          offers: [
            { "@type": "Offer", name: "Free Studio & Demo", price: "0", priceCurrency: "USD", url: "https://trimproof.com/app" },
            {
              "@type": "Offer",
              name: "Single Clean Export (or 1-Click PDF Repair)",
              price: "12",
              priceCurrency: "USD",
              url: "https://trimproof.com/signup?intent=single_export&next=/app%3Fmode%3Dadvanced"
            },
            {
              "@type": "Offer",
              name: "Trim Proof Pro",
              price: "49",
              priceCurrency: "USD",
              url: "https://trimproof.com/signup?intent=pro&next=/app%3Fmode%3Dadvanced"
            }
          ]
        }
      },
      {
        "@type": "FAQPage",
        "@id": "https://trimproof.com/#faq",
        mainEntity: answerBlocks.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer }
        }))
      },
      {
        "@type": "HowTo",
        "@id": "https://trimproof.com/#howto",
        name: "How to create or repair a print-ready PDF/X-1a file with Trim Proof",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Open the studio or upload your existing PDF",
            text: "Start directly in the live canvas with zero signup across 9 formats—or upload an existing Canva, Figma, Illustrator, or Word PDF."
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Add logo, vector QR, 2-sided panels, and 4K AI art",
            text: "Upload your .svg or .png logo, place 100% K vector QR codes, edit Front + Back copy, and claim 3 free watermarked 4K AI previews."
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Pass all 9 automated PDF/X-1a preflight checks",
            text: "Confirm %PDF-1.3 PDF/X-1a:2001 conformance, TrimBox, +0.125 in BleedBox, exterior crop marks, 24 static embedded fonts, CMYK ICC, and 300 DPI optical quality."
          },
          {
            "@type": "HowToStep",
            position: 4,
            name: "Export to your Vault with 14-day typo protection",
            text: "Download unwatermarked production files using a $12 single credit or $49/month Pro plan—never deducted if preflight fails, with 14 days of free copy re-exports."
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
        {/* HERO — Pressroom Atelier Specimen + Zero-Signup Studio & 1-Click PDF Repair */}
        <section className="pressroom-hero border-b border-border text-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:py-16 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:py-20">
            <div className="min-w-0">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-[6px] border border-white/20 bg-white/8 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white/95">
                <span className="inline-block h-2 w-2 rounded-full bg-[#34d399]" />
                <span>ISO PDF/X-1a:2001 (%PDF-1.3) · 4K AI · 1-Click PDF Fix · 9 Formats</span>
              </div>

              <h1 className="mt-5 font-display text-[clamp(2.25rem,5.1vw,4.45rem)] font-bold leading-[0.98] tracking-tight text-white">
                Print-ready PDF/X-1a studio &amp; 1-click PDF prepress fixer.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-7 text-white/88 md:text-lg md:leading-8">
                <strong>Repair your existing Canva, Figma, Illustrator, or Word PDF</strong> with automatic 0.125 in bleed and CMYK PDF/X-1a—or <strong>design 1- &amp; 2-sided collateral across 9 print formats</strong> with your{" "}
                <strong>.svg logo</strong>, <strong>100% K vector QR codes</strong>, and <strong>native 4K AI art</strong>.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <TrackedCtaLink
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-[8px] bg-accent px-6 text-sm font-bold text-accent-ink shadow-lg transition hover:opacity-95"
                  event="dummy_proof_started"
                  href="/app"
                  source="hero_studio"
                >
                  Open Live Studio — No Signup
                  <ArrowRight aria-hidden className="h-4 w-4" />
                </TrackedCtaLink>
                <TrackedCtaLink
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-[8px] border border-white/30 bg-white/10 px-5 text-sm font-bold text-white transition hover:bg-white/18"
                  event="fix_pdf_bridge_clicked"
                  href="/app?tab=fix_pdf"
                  source="hero_fix_pdf"
                >
                  <Wrench aria-hidden className="h-4 w-4 text-[#5eead4]" />
                  1-Click Fix My Existing PDF
                </TrackedCtaLink>
              </div>

              <p className="mt-4 text-xs font-semibold tracking-wide text-white/82 sm:text-sm">
                No signup to test canvas · 3 free 4K AI previews · $12 clean export or PDF repair · $49/mo Pro (15 exports + CSV cards + client links)
              </p>

              {/* Above-the-fold extractable AEO / Speakable Direct Answer */}
              <div className="direct-summary mt-7 rounded-[8px] border border-white/18 bg-white/7 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5eead4]">Why print shops accept Trim Proof files</p>
                <p className="mt-1.5 text-sm leading-6 text-white/88">
                  Instead of exporting flat RGB screen files, Trim Proof deterministically writes{" "}
                  <code className="rounded bg-white/12 px-1.5 py-0.5 text-xs text-white">%PDF-1.3</code>{" "}
                  <code className="rounded bg-white/12 px-1.5 py-0.5 text-xs text-white">/GTS_PDFXConformance</code>,{" "}
                  <code className="rounded bg-white/12 px-1.5 py-0.5 text-xs text-white">TrimBox</code>/
                  <code className="rounded bg-white/12 px-1.5 py-0.5 text-xs text-white">BleedBox</code>, pure{" "}
                  <code className="rounded bg-white/12 px-1.5 py-0.5 text-xs text-white">100% K</code> small text, and pre-resize{" "}
                  <code className="rounded bg-white/12 px-1.5 py-0.5 text-xs text-white">300 DPI</code> checks before spending any credit.
                </p>
              </div>
            </div>

            {/* Right: Tactile 2-Sided Vector Prepress Specimen & 9-Check Gate */}
            <aside aria-label="Sample ISO PDF/X-1a preflight proof specimen" className="min-w-0 rounded-[12px] border border-white/20 bg-[#0d131c] p-4 shadow-2xl sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded bg-[#065f46] px-2 py-0.5 text-[11px] font-bold uppercase text-[#a7f3d0]">
                    ISO PDF/X-1a:2001 · %PDF-1.3
                  </span>
                  <span className="text-xs font-semibold text-white/80">2-Sided Proof · Vault Ready</span>
                </div>
                <div className="flex items-center gap-1" title="CMYK process control bars">
                  <span className="h-3 w-3 rounded-[2px] bg-[#00aeef]" />
                  <span className="h-3 w-3 rounded-[2px] bg-[#ec008c]" />
                  <span className="h-3 w-3 rounded-[2px] bg-[#fff200]" />
                  <span className="h-3 w-3 rounded-[2px] border border-white/30 bg-[#111111]" />
                </div>
              </div>

              {/* Vector Trim / Bleed / Safe Card Specimen + QR + Logo badge */}
              <div className="relative mt-4 rounded-[8px] border border-dashed border-[#38bdf8]/70 bg-[#141d2b] p-3.5">
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider">
                  <span className="text-[#7dd3fc]">BleedBox · 3.75 x 2.25 in (+0.125 in)</span>
                  <span className="text-[#f472b6]">TrimBox · 3.50 x 2.00 in</span>
                </div>
                <div className="rounded-[6px] border-2 border-[#f472b6] bg-[#fcf9f3] p-3 text-[#121822]">
                  <div className="rounded-[4px] border border-dashed border-[#0c6352]/60 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded bg-[#dcf4ed] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0c6352]">
                            SVG Logo + Safe Area
                          </span>
                          <span className="rounded bg-[#eef2f6] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#17202c]">
                            Front + Back
                          </span>
                        </div>
                        <p className="mt-1.5 font-display text-lg font-bold leading-tight text-[#17202c]">NORTHSTAR ROASTERY</p>
                        <p className="text-xs font-medium text-[#454f5e]">Mara Vale · Head Roaster · (206) 555-0148</p>
                      </div>
                      <div aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded border border-[#cfd6e0] bg-white p-1">
                        <svg className="h-full w-full text-[#121822]" viewBox="0 0 21 21">
                          <rect fill="currentColor" height="7" width="7" x="0" y="0" />
                          <rect fill="#ffffff" height="3" width="3" x="2" y="2" />
                          <rect fill="currentColor" height="7" width="7" x="14" y="0" />
                          <rect fill="#ffffff" height="3" width="3" x="16" y="2" />
                          <rect fill="currentColor" height="7" width="7" x="0" y="14" />
                          <rect fill="#ffffff" height="3" width="3" x="2" y="16" />
                          <rect fill="currentColor" height="3" width="3" x="9" y="9" />
                          <rect fill="currentColor" height="3" width="4" x="9" y="15" />
                          <rect fill="currentColor" height="4" width="4" x="15" y="15" />
                        </svg>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#cfd6e0] pt-2 text-[11px] font-semibold text-[#17202c]">
                      <span>100% K Vector QR + Type</span>
                      <span className="text-[#454f5e]">GRACoL2013 CMYK · Marks Outer Slug</span>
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
                      <p className="truncate text-[11px] text-white/75">{evidence}</p>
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

        {/* DUAL CONVERSION PATHS — EXISTING PDF REPAIR VS. STUDIO DESIGN */}
        <section className="border-b border-border bg-surface">
          <div className="mx-auto grid max-w-7xl gap-5 px-4 py-10 md:grid-cols-2">
            <article className="paper-card flex flex-col justify-between rounded-[10px] p-6">
              <div>
                <div className="inline-flex items-center gap-2 rounded-[6px] bg-accent/10 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-accent">
                  <Wrench aria-hidden className="h-3.5 w-3.5" />
                  Path A · Already Designed Elsewhere?
                </div>
                <h2 className="mt-3 font-display text-2xl font-bold text-surface-ink sm:text-3xl">
                  Fix a Canva, Figma, Illustrator, or Word PDF in 1 click
                </h2>
                <p className="mt-2.5 text-sm leading-6 text-muted">
                  Keep your finished layout while our Ghostscript prepress engine preserves 1:1 TrimBox dimensions, adds 0.125 in mirrored/extended bleed, converts RGB colors into SWOP v2, GRACoL2013, or FOGRA39 CMYK <code className="rounded bg-surface-strong px-1 py-0.5 text-xs font-semibold text-surface-ink">PDF/X-1a:2001</code>, and toggles exterior crop marks (up to 24 pages).
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <TrackedCtaLink
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] bg-accent px-4 text-xs font-bold text-accent-ink transition hover:opacity-95"
                  event="fix_pdf_bridge_clicked"
                  href="/app?tab=fix_pdf"
                  source="path_card_fix_pdf"
                >
                  Open 1-Click PDF Fixer
                  <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                </TrackedCtaLink>
                <Link
                  className="inline-flex h-10 items-center justify-center rounded-[8px] border border-border bg-background px-3.5 text-xs font-bold text-surface-ink transition hover:border-surface-ink"
                  href="/tools/fix-pdf-for-print"
                >
                  How PDF repair works
                </Link>
              </div>
            </article>

            <article className="paper-card flex flex-col justify-between rounded-[10px] p-6">
              <div>
                <div className="inline-flex items-center gap-2 rounded-[6px] bg-brand-soft px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-brand">
                  <Sparkles aria-hidden className="h-3.5 w-3.5" />
                  Path B · Creating a Fresh Print Piece?
                </div>
                <h2 className="mt-3 font-display text-2xl font-bold text-surface-ink sm:text-3xl">
                  Build 1- or 2-sided designs across 9 print formats—no signup to test
                </h2>
                <p className="mt-2.5 text-sm leading-6 text-muted">
                  Describe your piece, place your sanitized <code className="rounded bg-surface-strong px-1 py-0.5 text-xs font-semibold text-surface-ink">.svg</code> or <code className="rounded bg-surface-strong px-1 py-0.5 text-xs font-semibold text-surface-ink">.png</code> logo, embed a crisp <code className="rounded bg-surface-strong px-1 py-0.5 text-xs font-semibold text-surface-ink">100% K</code> vector QR code, edit copy directly on front &amp; back canvases, batch team cards from CSV, and send client approval links.
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <TrackedCtaLink
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] bg-surface-ink px-4 text-xs font-bold text-white transition hover:opacity-92"
                  event="dummy_proof_started"
                  href="/app"
                  source="path_card_studio"
                >
                  Launch Live Studio (No Signup)
                  <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                </TrackedCtaLink>
                <Link
                  className="inline-flex h-10 items-center justify-center rounded-[8px] border border-border bg-background px-3.5 text-xs font-bold text-surface-ink transition hover:border-surface-ink"
                  href="/tools/double-sided-business-card-maker"
                >
                  Explore 2-sided &amp; CSV cards
                </Link>
              </div>
            </article>
          </div>
        </section>

        {/* 4-STEP DETERMINISTIC WORKFLOW */}
        <section className="border-b border-border bg-background" id="how-it-works">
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

        {/* INTERACTIVE PREPRESS DIFF COMPARATOR */}
        <section className="border-b border-border bg-surface">
          <div className="mx-auto max-w-7xl px-4 py-12">
            <PrepressVisualComparator />
          </div>
        </section>

        {/* FREE INSTANT IN-BROWSER PDF PREFLIGHT INSPECTOR */}
        <section className="border-b border-border bg-background">
          <div className="mx-auto max-w-7xl px-4 py-12">
            <PdfPreflightInspector source="homepage" />
          </div>
        </section>

        {/* 9 SUPPORTED COMMERCIAL PRINT FORMATS SPECIFICATION MATRIX */}
        <section className="border-b border-border bg-surface" id="print-formats">
          <div className="mx-auto max-w-7xl px-4 py-16">
            <div className="grid gap-6 lg:grid-cols-[0.78fr_1.22fr] lg:items-end">
              <div>
                <TableProperties aria-hidden className="h-6 w-6 text-brand" />
                <p className="mt-3 text-xs font-bold uppercase tracking-wider text-brand">9 supported commercial formats</p>
                <h2 className="mt-2 font-display text-4xl font-bold leading-tight text-surface-ink">
                  Exact trim, +0.125 in bleed, and 300 DPI geometry built into every profile.
                </h2>
              </div>
              <p className="text-base leading-7 text-muted">
                Every profile stamps exact <code className="rounded bg-background px-1.5 py-0.5 text-xs font-semibold text-surface-ink">TrimBox</code>,{" "}
                <code className="rounded bg-background px-1.5 py-0.5 text-xs font-semibold text-surface-ink">BleedBox</code>, and safe zones at 72 points per inch—including 2-sided Front + Back layouts, asymmetric tri-fold roll flaps, door-hanger knob drops, and USPS EDDM mail panels.
              </p>
            </div>

            <div className="mt-8 overflow-x-auto rounded-[10px] border border-border bg-background">
              <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-strong/75 text-xs font-bold uppercase tracking-wider text-surface-ink">
                    <th className="px-4 py-3.5" scope="col">Print Product</th>
                    <th className="px-4 py-3.5" scope="col">Finished Trim</th>
                    <th className="px-4 py-3.5" scope="col">Full-Bleed PDF (+0.25 in)</th>
                    <th className="px-4 py-3.5" scope="col">300 DPI Pixels</th>
                    <th className="px-4 py-3.5" scope="col">Safe / Panel Geometry</th>
                    <th className="px-4 py-3.5 text-right" scope="col">Open Canvas</th>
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
                          Launch studio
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
        <section className="border-b border-border bg-background">
          <div className="mx-auto max-w-7xl px-4 py-16">
            <div className="max-w-3xl">
              <FileCheck2 aria-hidden className="h-6 w-6 text-brand" />
              <p className="mt-3 text-xs font-bold uppercase tracking-wider text-brand">Architecture comparison</p>
              <h2 className="mt-2 font-display text-4xl font-bold leading-tight text-surface-ink">
                Built for physical printing presses—not RGB laptop previews.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted">
                Compare screen-first apps and heavy desktop prepress suites against Trim Proof&apos;s automated ISO <code className="rounded bg-surface px-1.5 py-0.5 text-xs font-semibold text-surface-ink">PDF/X-1a:2001</code> studio and 1-Click PDF Repair engine.
              </p>
            </div>

            <div className="mt-8 overflow-x-auto rounded-[10px] border border-border bg-surface">
              <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-strong/75 text-xs font-bold uppercase tracking-wider text-surface-ink">
                    <th className="px-4 py-3.5" scope="col">Prepress Requirement</th>
                    <th className="px-4 py-3.5" scope="col">Screen Design &amp; Raw AI Apps</th>
                    <th className="px-4 py-3.5" scope="col">Desktop Prepress Suites</th>
                    <th className="px-4 py-3.5 text-brand" scope="col">Trim Proof (Studio + Fixer)</th>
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
        <section className="border-b border-border bg-surface" id="pricing">
          <div className="mx-auto max-w-7xl px-4 py-16">
            <div className="grid gap-5 lg:grid-cols-[0.82fr_1fr] lg:items-end">
              <div>
                <WalletCards aria-hidden className="h-6 w-6 text-brand" />
                <p className="mt-3 text-xs font-bold uppercase tracking-wider text-brand">Zero-risk pricing &amp; 14-day typo protection</p>
                <h2 className="mt-2 font-display text-4xl font-bold leading-tight text-surface-ink">
                  Start free with no signup. Pay $12 once or $49/month for Pro teams.
                </h2>
              </div>
              <p className="text-base leading-7 text-muted">
                Every paid export covers either a studio package OR 1-Click PDF Repair, persists in your Export Vault with 14-day free copy/typo re-exports, and never deducts if preflight fails.{" "}
                <Link className="font-bold text-surface-ink underline underline-offset-4" href="/pricing">
                  Compare full pricing &amp; feature matrix
                </Link>
                .
              </p>
            </div>

            <div className="mt-8 grid gap-5 lg:grid-cols-3">
              {pricingPlans.map((plan) => (
                <article
                  key={plan.id}
                  className={`flex min-h-[390px] flex-col rounded-[10px] border p-6 ${
                    plan.highlighted
                      ? "border-brand bg-background shadow-[0_18px_44px_-12px_rgba(12,99,82,0.16)]"
                      : "paper-card"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-2xl font-bold text-surface-ink">{plan.name}</h3>
                      {plan.highlighted ? (
                        <span className="rounded-[6px] bg-brand-soft px-2.5 py-1 text-xs font-bold text-brand">
                          Single job · Fix or Studio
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

        {/* CRAWLABLE PRINT TOOLS & PREPRESS GUIDES HUB (Crawl Depth = 1 for all indexable pages) */}
        <section className="border-b border-border bg-background" id="print-guides">
          <div className="mx-auto max-w-7xl px-4 py-16">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)]">
              <div className="min-w-0">
                <SearchCheck aria-hidden className="h-6 w-6 text-brand" />
                <p className="mt-3 text-xs font-bold uppercase tracking-wider text-brand">Prepress knowledge base</p>
                <h2 className="mt-2 font-display text-4xl font-bold leading-tight text-surface-ink">
                  Print-ready PDF repair tools, size guides &amp; printer templates.
                </h2>
                <p className="mt-4 text-base leading-7 text-muted">
                  Exact 300 DPI pixel tables, 0.125 in bleed guides, rich black CMYK vs 100% K, VistaPrint, GotPrint, UPrinting &amp; MOO specs, QR business cards, USPS EDDM flats, and Canva PDF repair workflows.
                </p>
                <Link
                  className="mt-6 inline-flex h-11 items-center gap-2 rounded-[8px] border border-border bg-surface px-4 text-sm font-bold text-surface-ink transition hover:border-surface-ink"
                  href="/tools"
                >
                  Open full tools &amp; guides directory
                  <ArrowRight aria-hidden className="h-4 w-4" />
                </Link>
              </div>

              <div className="min-w-0">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {[
                    ["1-Click Fix Existing PDF (CMYK + Bleed)", "/tools/fix-pdf-for-print"],
                    ["QR Code Business Card Maker (100% K)", "/tools/qr-code-business-card-maker"],
                    ["Double-Sided & CSV Team Cards (3.5 x 2)", "/tools/double-sided-business-card-maker"],
                    ["USPS EDDM Postcard Maker (9 x 6.5 in)", "/tools/eddm-postcard-maker"],
                    ["Door Hanger Maker (4.25 x 11 in)", "/tools/door-hanger-maker"],
                    ["Rack Card Maker (4 x 9 in)", "/tools/rack-card-maker"],
                    ["QR Code Flyer Maker (8.5 x 11 in)", "/tools/qr-code-flyer-maker"],
                    ["GotPrint, UPrinting, MOO & VistaPrint Specs", "/tools/gotprint-and-uprinting-bleed-guide"],
                    ["Tri-fold brochures (11 x 8.5 in)", "/tools/brochure-maker"],
                    ["What is bleed in printing?", "/tools/what-is-bleed-in-printing"],
                    ["Rich black CMYK vs 100% K", "/tools/rich-black-cmyk-print-guide"],
                    ["Free Browser PDF Preflight Checker", "/tools/pdf-preflight-checker"]
                  ].map(([label, href]) => (
                    <Link
                      key={href}
                      className="flex min-h-13 items-center justify-between rounded-[8px] border border-border bg-surface px-4 text-sm font-semibold text-surface-ink transition hover:border-brand hover:bg-brand-soft/40"
                      href={href}
                    >
                      <span>{label}</span>
                      <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-muted" />
                    </Link>
                  ))}
                </div>

                <nav
                  aria-label="All print-ready PDF tools, templates, and size guides"
                  className="mt-6 rounded-[8px] border border-border bg-surface p-4"
                >
                  <h3 className="text-sm font-bold text-surface-ink">
                    Browse all {printGuides.length} print-ready PDF tools, templates &amp; size guides
                  </h3>
                  <div className="mt-4 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                    {printGuides.map((guide) => (
                      <Link
                        key={guide.label}
                        className="group flex min-h-11 items-center justify-between rounded-[6px] border border-border bg-background px-3 py-2 text-xs font-semibold text-surface-ink transition hover:border-brand hover:bg-brand-soft/45"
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

        {/* AEO / GEO FAQ */}
        <section className="border-b border-border bg-surface" id="faq">
          <div className="mx-auto max-w-5xl px-4 py-16">
            <p className="text-xs font-bold uppercase tracking-wider text-brand">Frequently asked questions</p>
            <h2 className="mt-2 font-display text-4xl font-bold text-surface-ink">
              Direct answers for print buyers, designers, marketers, and agencies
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
        <section className="bg-background">
          <div className="mx-auto max-w-4xl px-4 py-16 text-center">
            <Mail aria-hidden className="mx-auto h-7 w-7 text-brand" />
            <h2 className="mt-4 font-display text-4xl font-bold text-surface-ink">
              Get commercial prepress checklists &amp; format updates.
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-muted">
              Practical field notes on eliminating printer rejections, USPS EDDM templates, ICC ink profiling, and PDF/X-1a workflow tips.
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
