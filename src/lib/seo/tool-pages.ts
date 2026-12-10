export interface ToolSpecTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface ToolPage {
  slug: string;
  title: string;
  metaDescription: string;
  h1: string;
  pageType?: "tool" | "guide";
  answer: string;
  intent: string;
  checks: string[];
  steps: string[];
  relatedSlugs: string[];
  specTable?: ToolSpecTable;
  sections: Array<{
    heading: string;
    body: string;
  }>;
  faq: Array<{
    question: string;
    answer: string;
  }>;
  keywords: string[];
}

export const toolPages: ToolPage[] = [
  {
    slug: "print-ready-pdf-generator",
    title: "Print-Ready PDF Generator",
    metaDescription:
      "Create print-ready PDF/X files online with bleed, crop marks, CMYK output, embedded vector fonts, and preflight checks.",
    h1: "Print-ready PDF generator for flyers, posters, brochures, business cards, postcards, and letterhead",
    answer:
      "A print-ready PDF generator should create the correct trim size, bleed, crop marks, embedded fonts, CMYK output, and preflight report. Trim Proof turns a print brief into a checked PDF/X proof by separating AI-assisted creative assets from the deterministic prepress step that makes the final file printable.",
    keywords: ["print ready PDF", "print ready PDF generator", "make PDF print ready", "convert PDF to print ready", "print ready PDF online"],
    intent: "Use this page when you need to turn a plain-English print brief into a PDF that a printer can inspect without guessing the trim size, bleed, fonts, color workflow, or raster resolution.",
    checks: ["TrimBox and BleedBox dimensions", "PDF/X subtype", "Embedded vector fonts", "Placed raster DPI", "Crop marks when enabled"],
    steps: ["Create a free account", "Describe the product and brand", "Generate a dummy proof", "Review the visible bleed, trim, and safe guides", "Open advanced mode for a paid production export"],
    relatedSlugs: ["print-ready-artwork", "canva-print-ready-pdf", "pdf-preflight-checker"],
    sections: [
      {
        heading: "What makes a PDF print-ready?",
        body:
          "A PDF is print-ready when the printer can impose and produce it without guessing. The file should have correct trim and bleed boxes, embedded fonts, printer-safe color handling, high-resolution raster assets, and visible crop marks when requested."
      },
      {
        heading: "Why Trim Proof separates AI from prepress",
        body:
          "AI image models are useful for creative direction and artwork, but they do not reliably control PDF boxes, ICC profiles, CMYK output, or vector typography. Trim Proof keeps those final properties in deterministic code."
      }
    ],
    faq: [
      {
        question: "Does Trim Proof rasterize text?",
        answer: "No. Deliverable text is typeset as real embedded vector fonts in the deterministic composition layer."
      },
      {
        question: "Can I try it without paying?",
        answer: "Yes. Create a free account first; dummy proof mode then creates a sample proof and preflight report before you configure a paid export."
      }
    ]
  },
  {
    slug: "print-ready-artwork",
    title: "Print-Ready Artwork Guide",
    metaDescription:
      "Check print-ready and camera-ready artwork requirements for trim, bleed, safe area, vector text, CMYK output, 300 DPI images, PDF/X, and preflight.",
    h1: "Print-ready artwork: what to check before sending files to print",
    pageType: "guide",
    answer:
      "Print-ready artwork is a file prepared for production with the correct trim size, bleed, safe area, embedded vector text or fonts, print color workflow, image resolution at final size, crop marks when requested, and PDF/X or preflight evidence. Trim Proof creates fresh checked proofs for supported starter products; it does not guarantee every printer accepts every file or repair arbitrary files.",
    keywords: [
      "print ready artwork",
      "print ready art",
      "print ready file",
      "print ready files",
      "camera ready artwork",
      "camera ready art",
      "print ready artwork requirements",
      "make artwork print ready"
    ],
    intent:
      "Use this page when artwork looks finished on screen but still needs production checks before it is sent to a commercial printer.",
    checks: [
      "Printer-requested trim size and document format",
      "Bleed that extends artwork past the trim edge",
      "Safe-area placement for text, logos, and key details",
      "Embedded vector fonts or outlined vector text when required",
      "CMYK-oriented output profile or printer-accepted color workflow",
      "300 DPI effective image resolution at final printed size",
      "Crop marks only when the printer asks for them",
      "PDF/X status and preflight evidence"
    ],
    steps: [
      "Read the printer's artwork specifications before export",
      "Set the final trim size, bleed amount, and safe area",
      "Keep final text as embedded vector type or follow the printer's outline-font requirement",
      "Check placed image resolution at the actual printed size",
      "Choose the requested color workflow, output profile, and PDF/X standard",
      "Export the artwork as a production PDF and run preflight",
      "Compare the preflight report against the printer's file requirements"
    ],
    relatedSlugs: ["print-ready-pdf-generator", "prepress-checklist", "pdf-preflight-checker"],
    sections: [
      {
        heading: "What counts as print-ready artwork?",
        body:
          "Artwork is print-ready when the printer can inspect the production file without guessing how it should be cut, colored, or imaged. The file should preserve trim and bleed geometry, protect important content inside the safe area, keep text printable, and prove color, resolution, and PDF standard checks through preflight."
      },
      {
        heading: "What artwork problems cause printer rejection?",
        body:
          "Common rejection causes include missing bleed, text too close to trim, low effective image DPI, RGB-only output when CMYK or a print profile is required, missing fonts, unsupported transparency, absent crop marks when requested, or a PDF standard that does not match the printer's specification."
      },
      {
        heading: "What is camera-ready artwork?",
        body:
          "Camera-ready artwork is an older print term for artwork that is ready to go to press without additional layout or production editing. In modern digital handoffs, it usually means the same practical checks as print-ready artwork: final trim, bleed, safe area, fonts or vector text, color workflow, image resolution, PDF standard, and preflight evidence."
      },
      {
        heading: "How Trim Proof helps",
        body:
          "Trim Proof creates new checked proofs for supported starter products such as flyers, posters, brochures, business cards, postcards, and letterhead. It keeps final text in the deterministic PDF layer, applies explicit print geometry, and checks the output before production export instead of promising to fix every existing artwork file."
      }
    ],
    faq: [
      {
        question: "What does print-ready artwork mean?",
        answer:
          "Print-ready artwork means the production file already matches the printer's trim, bleed, safe-area, font, color, resolution, PDF, and delivery requirements closely enough to be inspected for print without design guesswork."
      },
      {
        question: "Is 300 DPI enough to make artwork print-ready?",
        answer:
          "No. 300 DPI is a useful image-resolution target at final size, but print-ready artwork also needs correct trim, bleed, safe area, fonts, color workflow, PDF settings, and preflight evidence."
      },
      {
        question: "Is camera-ready artwork the same as print-ready artwork?",
        answer:
          "In many modern print workflows, yes. Camera-ready is a legacy phrase for artwork ready to go to press, while print-ready is the more common digital term. In both cases, the printer's exact file requirements still matter."
      },
      {
        question: "Can Trim Proof guarantee a printer will accept my artwork?",
        answer:
          "No. Trim Proof can create and check fresh proofs for supported starter products, but every printer can set its own PDF/X, color, bleed, crop-mark, stock, finishing, and delivery requirements."
      }
    ]
  },
  {
    slug: "online-pdf-prepress-tools",
    title: "Online PDF Prepress Tools",
    metaDescription:
      "Use online PDF prepress tools for print-ready checks: CMYK output, bleed, crop marks, PDF/X, embedded fonts, trim boxes, and preflight.",
    h1: "Online PDF prepress tools for print-ready proofs",
    answer:
      "Online PDF prepress tools should help a print file move from a screen preview to a file a printer can inspect. Trim Proof focuses on the core production checks: CMYK-oriented output, bleed and trim geometry, crop marks, embedded vector text, image DPI, PDF/X status, and a visible preflight report.",
    keywords: ["online prepress software", "prepress file checker", "print ready PDF online", "PDF preflight checker online"],
    intent: "Use this page when you need one place to understand the print-production checks behind a PDF before sending it to a printer or client.",
    checks: ["PDF/X status", "CMYK-oriented output profile", "TrimBox and BleedBox geometry", "Crop marks when requested", "Embedded vector fonts", "Placed raster DPI"],
    steps: ["Start with the product format", "Confirm trim, bleed, and safe area", "Keep final text as vector type", "Choose the print profile", "Run preflight and review the report before export"],
    relatedSlugs: ["prepress-checklist", "prepress-automation-software", "pdf-preflight-checker"],
    sections: [
      {
        heading: "Why prepress tools matter",
        body:
          "A PDF can look finished on screen and still be risky for print. Prepress checks make the hidden file structure visible: page boxes, font embedding, output intent, image resolution, and mark placement."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Trim Proof is built for generated print proofs, not arbitrary repair of every existing PDF. The product creates a structured proof from a brief, then checks the output before the paid production download."
      }
    ],
    faq: [
      {
        question: "Is Trim Proof a full replacement for every prepress tool?",
        answer: "No. Trim Proof focuses on generated proof workflows for starter print products. It is useful when you need deterministic print geometry and preflight evidence around a new proof."
      },
      {
        question: "Can online prepress checks guarantee printer acceptance?",
        answer: "No. Printers can have vendor-specific requirements. Preflight reduces avoidable file problems, but final acceptance depends on the printer's specifications."
      }
    ]
  },
  {
    slug: "prepress-checklist",
    title: "Prepress Checklist for Print-Ready PDFs",
    metaDescription:
      "Use a prepress checklist to prepare print-ready PDFs with bleed, crop marks, CMYK-oriented output, embedded fonts, image DPI, PDF/X status, and preflight checks.",
    h1: "Prepress checklist for print-ready PDFs",
    pageType: "guide",
    answer:
      "A prepress checklist helps confirm a PDF is ready for print by checking trim and bleed boxes, crop marks, embedded fonts, CMYK-oriented output, image DPI, safe-area placement, PDF/X status, and a preflight report. Trim Proof turns supported starter-product briefs into checked PDF/X proofs, but printer-specific requirements should still be reviewed before production.",
    keywords: ["prepress checklist", "print file requirements", "how to prepare files for printing", "prepress file checklist", "file setup for printing"],
    intent: "Use this page when you need a practical print-file checklist before sending a flyer, poster, brochure, business card, postcard, or letterhead PDF to a printer.",
    checks: [
      "Printer-specific trim size and file requirements",
      "TrimBox and BleedBox geometry",
      "Crop marks when requested",
      "Safe-area placement for important text and logos",
      "Embedded vector fonts",
      "CMYK-oriented output profile or print output intent",
      "Placed image DPI at final size",
      "PDF/X status and preflight report"
    ],
    steps: [
      "Read the printer's file specifications before export",
      "Confirm the product format, final trim size, bleed, and safe area",
      "Keep important text and logos inside the safe area",
      "Keep deliverable text as embedded vector fonts",
      "Use the color profile or PDF standard requested by the printer",
      "Run preflight and review any needs-attention items",
      "Create the production export only after the checklist is ready"
    ],
    relatedSlugs: ["online-pdf-prepress-tools", "pdf-preflight-checker", "print-ready-pdf-generator"],
    sections: [
      {
        heading: "What to check before sending a PDF to print",
        body:
          "Start with the printer's own specifications, then verify the file structure. The most common checks are trim size, bleed amount, safe-area placement, crop marks, embedded fonts, color workflow, image resolution, PDF/X status, and the final preflight report."
      },
      {
        heading: "Where Trim Proof fits in the checklist",
        body:
          "Trim Proof is built for supported starter products such as flyers, posters, brochures, business cards, postcards, and letterhead. It creates the proof from a structured brief, keeps text in a deterministic composition layer, and checks the PDF before a production download."
      },
      {
        heading: "What still depends on the printer",
        body:
          "No checklist can replace the printer's exact requirements. Bleed, marks, preferred PDF/X version, color profile, stock, finishing, and imposition details can vary by vendor, so the final file should be compared against the printer's instructions."
      }
    ],
    faq: [
      {
        question: "What should be on a prepress checklist?",
        answer:
          "A practical prepress checklist should include trim size, bleed, crop marks, safe-area placement, embedded fonts, CMYK or output-intent handling, image DPI, PDF/X status, and a preflight report."
      },
      {
        question: "Can preflight guarantee printer acceptance?",
        answer:
          "No. Preflight catches many structural print-file issues, but each printer can set its own requirements for color profiles, marks, finishing, stock, and delivery format."
      },
      {
        question: "Can Trim Proof check existing PDFs?",
        answer:
          "Trim Proof is not a universal repair tool for arbitrary existing PDFs. It creates checked PDF/X proofs from structured briefs for supported starter products, then reports the print checks before production export."
      }
    ]
  },
  {
    slug: "prepress-automation-software",
    title: "Prepress Automation Software",
    metaDescription:
      "Use prepress automation software to generate and check print-ready PDFs for bleed, crop marks, CMYK, PDF/X, fonts, DPI, and boxes.",
    h1: "Prepress automation software for generated print PDFs",
    answer:
      "Prepress automation software should make repeatable print checks visible before a file goes to production. Trim Proof automates the generated-proof path for starter print products by building explicit trim, bleed, crop marks, vector text, CMYK-oriented output, PDF/X export, image DPI checks, and a preflight report.",
    keywords: ["prepress software", "prepress automation software", "online prepress software", "prepress file checker", "PDF preflight"],
    intent: "Use this page when a team needs repeatable prepress checks for generated flyers, posters, brochures, business cards, postcards, and letterhead instead of manually rebuilding the same PDF setup for each job.",
    checks: ["Product-level trim and bleed profiles", "Crop mark setting", "CMYK-oriented output profile", "PDF/X-1a export path", "Embedded vector fonts", "Raster DPI gate", "Preflight report"],
    steps: ["Choose the print product profile", "Write the job brief and required copy", "Generate the proof through the structured layout path", "Run the PDF/X and preflight checks", "Use paid export only when the production file is ready"],
    relatedSlugs: ["prepress-checklist", "online-pdf-prepress-tools", "pdf-preflight-checker"],
    sections: [
      {
        heading: "What prepress automation should cover",
        body:
          "The repeatable checks are usually geometry, color workflow, font embedding, image resolution, and export standard. Trim Proof makes those checks part of the generated proof workflow instead of leaving them as a final export-menu guess."
      },
      {
        heading: "What Trim Proof is not",
        body:
          "Trim Proof is not a full print MIS, imposition suite, or universal PDF repair system. It focuses on creating new checked PDF/X proofs from structured briefs for supported starter products."
      }
    ],
    faq: [
      {
        question: "Can Trim Proof replace a full prepress department?",
        answer: "No. Trim Proof automates common generated-proof checks for supported starter products. Complex press workflows, imposition, specialty finishing, and vendor-specific requirements still need professional review."
      },
      {
        question: "Why use prepress automation for small print jobs?",
        answer: "Small jobs still fail when bleed, crop marks, fonts, color, or image resolution are wrong. Automation helps catch those repeatable issues before the file is sent."
      }
    ]
  },
  {
    slug: "online-proofing-software",
    title: "Online Proofing Software for Print-Ready PDFs",
    metaDescription:
      "Compare online proofing software needs for print-ready PDFs, preflight reports, bleed, crop marks, PDF/X-1a, CMYK, and client sign-off links.",
    h1: "Online proofing software for print-ready PDF checks",
    pageType: "guide",
    answer:
      "Online proofing software falls into two layers: print-production preflight checks (boxes, bleed, CMYK, static fonts, 300 DPI) and client approval sign-off. Trim Proof pairs full ISO 15930-1 PDF/X-1a:2001 prepress validation across 9 formats—plus 1-Click Fix My Existing PDF—with Pro shareable read-only client proof sign-off links (/share/[token]), while keeping clear that it is not an enterprise multi-tier annotation or print-ERP suite.",
    keywords: ["proofing software", "online proofing software", "proof approval software", "PDF proofing software", "proofing software for printers"],
    intent: "Use this page when you are comparing proofing tools and need print-production PDF/X-1a preflight plus lightweight client sign-off links without bloated agency seats.",
    checks: ["Client approval link status (pending / approved / changes requested)", "Print-production proof need", "Visible trim and +0.125 in bleed guides", "ISO PDF/X-1a:2001 (%PDF-1.3) status", "24 static embedded fonts", "CMYK-oriented output (SWOP/GRACoL/FOGRA)", "9-check preflight certificate"],
    steps: ["Confirm whether you need print-production verification, lightweight client sign-off, or deep enterprise annotation routing", "Generate or repair a proof in Trim Proof across any of 9 commercial formats", "Review the 9-check preflight certificate and 2-sided visual preview", "On Trim Proof Pro, generate a read-only /share/[token] link for client approval", "Export clean PDF/X-1a files from your Vault once approved"],
    relatedSlugs: ["prepress-automation-software", "online-pdf-prepress-tools", "pdf-preflight-checker"],
    sections: [
      {
        heading: "Proof production first, client sign-off second",
        body:
          "A client saying 'looks good' on a 72 DPI screen PDF does not stop a commercial print shop from rejecting missing bleed, sRGB vectors, or 4-plate black micro-type. Proofing software should prove both press geometry and client approval."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Trim Proof generates 1- and 2-sided PDF/X-1a:2001 proofs across 9 formats, repairs uploaded Canva/Figma/Word PDFs in 1 click, and gives Pro subscribers shareable read-only client sign-off links (/share/[token]) backed by 14-day free copy/typo re-exports. Heavy multi-round creative teams requiring threaded pin annotations or ERP job ticketing should pair it with a dedicated DAM."
      }
    ],
    faq: [
      {
        question: "Does Trim Proof include client proof approval links?",
        answer: "Yes on Trim Proof Pro ($49/month): agencies and print buyers can generate token-isolated read-only client proof approval links showing Front & Back renders so clients can click Approve or Request Changes before clean PDF/X-1a download. It is not a threaded enterprise annotation suite."
      },
      {
        question: "What proofing problem does Trim Proof solve?",
        answer: "It solves both the production-file problem (ISO %PDF-1.3 PDF/X-1a boxes, +0.125 in bleed, exterior crop marks, 24 static embedded fonts, pre-resize 300 DPI optical gate, and CMYK ICC) and fast single-click client sign-off."
      }
    ]
  },
  {
    slug: "pdf-to-cmyk-converter",
    title: "PDF to CMYK Converter",
    metaDescription:
      "Convert RGB PDFs to profiled CMYK ISO PDF/X-1a:2001 with 0.125 in bleed, exterior crop marks, and Ghostscript ICC preflight checks.",
    h1: "PDF to CMYK conversion for print-ready exports",
    answer:
      "PDF to CMYK conversion should use an ICC-aware print workflow—not a browser RGB filter. Trim Proof's 1-Click Fix My Existing PDF converts both RGB raster images and RGB vector operators (rg/RG) across uploaded Canva, Figma, Illustrator, and Word PDFs (up to 24 pages) into SWOP v2, GRACoL2013, or FOGRA39 CMYK ISO PDF/X-1a:2001 (%PDF-1.3) via Ghostscript and validates all 9 preflight checks before download.",
    keywords: ["pdf to cmyk", "convert PDF to CMYK", "CMYK PDF converter", "convert RGB PDF to CMYK online"],
    intent: "Use this page when an RGB PDF exported from Canva, Figma, or PowerPoint needs real Ghostscript CMYK ICC conversion, optional 0.125 in bleed repair, and PDF/X-1a validation.",
    checks: ["Explicit CMYK print profile (SWOP v2, GRACoL2013, FOGRA39)", "ISO PDF/X-1a:2001 (%PDF-1.3) /GTS_PDFXConformance", "Both raster and vector RGB conversion", "1:1 TrimBox preservation + optional 0.125 in mirrored bleed", "Pre-resize 300 DPI optical inspection", "Preflight report stored in Export Vault"],
    steps: ["Drop your existing PDF into the free browser-local PDF Inspector below to detect RGB streams and missing boxes", "Click 1-Click Fix This PDF to open /app?tab=fix_pdf with your PDF pre-loaded", "Select USWebCoatedSWOP, GRACoL2013, or FOGRA39 and Crop Marks On/Off", "Run Ghostscript CMYK PDF/X-1a conversion and 9-check preflight", "Unlock the clean production PDF/X-1a file with a $12 credit or Pro plan (only spent when checks pass)"],
    relatedSlugs: ["fix-pdf-for-print", "canva-cmyk-print-quality", "canva-print-ready-pdf", "pdf-preflight-checker"],
    sections: [
      {
        heading: "Why RGB PDFs cause print surprises",
        body:
          "Screen-first tools embed RGB vectors (rg/RG) and unprofiled sRGB photos. When a print shop converts vivid screen blues, teals, or neon pinks on press without an OutputIntent ICC profile, colors shift unpredictably and small black type separates onto four plates."
      },
      {
        heading: "How Trim Proof converts existing PDFs & studio designs to CMYK",
        body:
          "Trim Proof bundles real SWOP v2, GRACoL2013, and FOGRA39 ICC profiles and runs Ghostscript 10 inside deterministic PDF/X-1a:2001 (%PDF-1.3) generation—whether repairing your uploaded PDF via Fix My Existing PDF or exporting a fresh 1- or 2-sided design from the studio."
      }
    ],
    faq: [
      {
        question: "Can Trim Proof convert my existing Canva or Figma PDF from RGB to CMYK?",
        answer: "Yes. Upload your existing PDF in 1-Click Fix My Existing PDF (/app?tab=fix_pdf) to convert up to 24 pages to profiled SWOP v2, GRACoL2013, or FOGRA39 CMYK ISO PDF/X-1a:2001 while preserving 1:1 TrimBox geometry and optionally adding 0.125 in mirrored bleed. Low-resolution raster assets inside the source PDF cannot gain new pixels."
      },
      {
        question: "Is CMYK conversion the same for every printer?",
        answer: "No. North American sheetfed printers often prefer GRACoL 2013, US web/digital shops commonly ask for US Web Coated (SWOP) v2, and European printers generally expect Coated FOGRA39. Trim Proof lets you pick the exact profile."
      }
    ]
  },
  {
    slug: "add-bleed-to-pdf-online",
    title: "Add Bleed to PDF Online",
    metaDescription:
      "Add 0.125 in edge-mirrored bleed, 1:1 TrimBox & BleedBox geometry, exterior crop marks, and ISO PDF/X-1a:2001 CMYK conversion to your PDF in 1 click.",
    h1: "Add bleed to a PDF before it goes to print",
    answer:
      "Bleed is extra artwork extending 0.125 inches beyond the finished cut edge so commercial guillotine drift does not leave white slivers. With Trim Proof's 1-Click Fix My Existing PDF (/app?tab=fix_pdf), you can add 0.125 in mirrored/extended bleed, explicit /TrimBox and /BleedBox metadata, optional exterior crop marks, and CMYK PDF/X-1a:2001 directly to an uploaded multi-page PDF without stretching or shrinking your interior layout.",
    keywords: ["add bleed to PDF online", "PDF bleed generator", "crop marks and bleed PDF", "add 0.125 bleed to pdf"],
    intent: "Use this page when your design is finished in Canva, Figma, Illustrator, or Word but lacks the +0.125 in bleed margin and PDF boxes your print shop demands.",
    checks: ["0.125 inch (9 pt) bleed on all four edges", "1:1 TrimBox geometry (no shrinking your page content)", "Excess native bleed clipped safely to 0.125 in", "Exterior 0.45 pt crop marks placed strictly outside BleedBox", "CMYK PDF/X-1a:2001 conversion via Ghostscript"],
    steps: ["Scan your PDF in the free local inspector below to see exact TrimBox/MediaBox dimensions", "Click 1-Click Fix This PDF to load /app?tab=fix_pdf automatically", "Select Mirrored edge bleed (best for edge photography/gradients) or Extended color bleed and toggle Crop Marks On/Off", "Verify the watermarked preview + BleedBox lines before spending a credit", "Download clean ISO PDF/X-1a:2001 (%PDF-1.3) for your printer"],
    relatedSlugs: ["fix-pdf-for-print", "canva-print-ready-pdf", "canva-cmyk-print-quality", "canva-bleed-and-crop-marks"],
    sections: [
      {
        heading: "How much bleed should a file have?",
        body:
          "Standard US commercial presses require 0.125 inches (9 pt) on every edge (+0.25 in total width and height). Trim Proof stamps exact TrimBox and BleedBox dictionaries cleanly at 72 pt/in rather than stretching your artwork to fill the bigger sheet."
      },
      {
        heading: "Bleed is not just a bigger canvas",
        body:
          "Enlarging a page carelessly distorts fonts and shifts interior margins. Trim Proof preserves your TrimBox 1:1, mirrors outer edge content cleanly into the 0.125 in bleed pocket, clips excess native bleed cleanly, and places crop marks outside BleedBox."
      }
    ],
    faq: [
      {
        question: "Do crop marks replace bleed?",
        answer: "No. Crop marks show where the guillotine cuts; bleed provides artwork extending past that cut so ±1/16 in cutting shift never exposes white paper."
      },
      {
        question: "Can Trim Proof add 0.125 in bleed to an existing Canva or Figma PDF without distorting text?",
        answer: "Yes. Trim Proof's 1-Click Fix My Existing PDF mirrors or extends edge pixels across the outer 0.125 in bleed zone while preserving 1:1 TrimBox scale inside the finished cut area."
      }
    ]
  },
  {
    slug: "canva-bleed-and-crop-marks",
    title: "Canva Bleed and Crop Marks for Print",
    metaDescription:
      "Fix missing bleed, unclipped excess bleed, RGB color shifts, and crop-mark placement on Canva PDFs—or check Canva exports free locally.",
    h1: "Canva bleed and crop marks: inspect free or auto-repair in 1 click",
    pageType: "guide",
    answer:
      "If a Canva PDF is missing bleed or crop marks—or if Canva Free blocked CMYK PDF Print—scan your PDF free locally below, then use Trim Proof's 1-Click Fix My Existing PDF (/app?tab=fix_pdf) to add 0.125 in mirrored bleed, convert RGB vectors/photos to CMYK PDF/X-1a:2001, and toggle exterior crop marks On/Off. Note that Trim Proof does not repair every Canva export issue automatically when source images inside the PDF were exported below 300 DPI.",
    keywords: ["Canva bleed and crop marks", "Canva bleed", "Canva add bleed", "Canva crop marks", "add bleed to PDF"],
    intent: "Use this page when a Canva PDF was rejected for missing bleed, missing BleedBox/TrimBox, unwanted interior crop marks, or unprofiled RGB color.",
    checks: ["Printer-requested 0.125 in bleed margin", "PDF Print export settings vs PDF Standard", "Exterior crop marks On (local shops) vs Off (VistaPrint/MOO)", "Color profile conversion (SWOP / GRACoL / FOGRA39)", "High-resolution 300 DPI source imagery", "Safe-area text clearance"],
    steps: [
      "Read the printer's bleed and mark spec (VistaPrint/MOO want no crop marks; local shops usually want crop marks)",
      "Drop your Canva PDF into the free browser inspector below",
      "Verify whether TrimBox, BleedBox (+0.125 in), and embedded fonts already pass",
      "If bleed or CMYK PDF/X-1a is missing, click 1-Click Fix This PDF to add 0.125 in bleed + CMYK PDF/X-1a",
      "If embedded photos inside the Canva export are pixelated (< 150 DPI), rebuild crisp 4K + vector copy directly in Trim Proof Studio"
    ],
    relatedSlugs: ["fix-pdf-for-print", "canva-print-ready-pdf", "canva-cmyk-print-quality", "add-bleed-to-pdf-online"],
    sections: [
      {
        heading: "Why Canva files get questioned by printers",
        body:
          "Canva's standard export omits bleed entirely, and even Canva PDF Print uses ~0.125 in bleed only when toggled while still failing on crop marks that touch automated portal scanners or unprofiled RGB vectors."
      },
      {
        heading: "Two ways Trim Proof rescues a rejected Canva PDF",
        body:
          "Path 1: Keep your layout via 1-Click Fix My Existing PDF to mirror 0.125 in bleed, stamp TrimBox/BleedBox, convert RGB to CMYK PDF/X-1a:2001, and toggle crop marks cleanly. Path 2: If source images are low-DPI or copy needs tightening, rebuild in Trim Proof Studio with your .svg logo, 100% K vector QR codes, and 4K AI art."
      }
    ],
    faq: [
      {
        question: "Can Trim Proof fix Canva PDF bleed and convert to CMYK?",
        answer: "Yes—when your Canva PDF already has sharp 300 DPI imagery, 1-Click Fix My Existing PDF adds 0.125 in mirrored bleed, TrimBox/BleedBox, CMYK PDF/X-1a:2001, and toggleable crop marks cleanly. If your Canva export has blurry 72 DPI images or locked raster text, rebuild fresh in Trim Proof Studio."
      },
      {
        question: "Do I need crop marks and bleed for every Canva print file?",
        answer: "Most printers require bleed whenever color or photography touches the edge. Turn crop marks On for local offset/digital print shops, and turn crop marks Off for automated portals like VistaPrint and MOO."
      }
    ]
  },
  {
    slug: "canva-print-ready-pdf",
    title: "Canva Print-Ready PDF Guide",
    metaDescription:
      "Check Canva PDF Print exports free locally and repair missing 0.125 in bleed, RGB vectors, crop marks, and PDF/X-1a conformance in 1 click.",
    h1: "Canva print-ready PDF: inspect free & repair to ISO PDF/X-1a",
    pageType: "guide",
    answer:
      "A Canva print-ready PDF should match the printer's bleed, crop marks, 300 DPI, CMYK color, and PDF/X-1a requirements. Trim Proof lets you inspect any Canva PDF free locally for RGB vectors, missing bleed, and placed DPI—and while Trim Proof does not repair every Canva export (such as blurry 72 DPI flattened graphics), 1-Click Fix My Existing PDF adds 0.125 in mirrored bleed, exterior crop marks, and Ghostscript CMYK PDF/X-1a:2001 directly onto clean multi-page Canva PDFs.",
    keywords: ["Canva print ready PDF", "Canva print quality", "Canva CMYK", "Canva PDF print", "Canva PDF print vs standard"],
    intent: "Use this page when a Canva PDF looks sharp on screen, but a commercial printer flagged missing CMYK, missing PDF/X-1a, or zero bleed.",
    checks: ["PDF Print versus Standard PDF compression", "0.125 in BleedBox and 1:1 TrimBox tags", "Exterior crop marks On/Off toggle", "CMYK OutputIntent profile (SWOP v2, GRACoL2013, FOGRA39)", "Placed raster DPI via PDF cm matrix", "Safe-area text clearance and pure 100% K micro-type", "ISO PDF/X-1a:2001 (%PDF-1.3) conformance"],
    steps: [
      "Drop your Canva PDF into the free browser-local inspector below for instant risk counts",
      "Unlock the itemized 5-category scorecard (Bleed, Fonts, RGB Vectors, Placed DPI, PDF/X)",
      "Toggle Crop Marks On for local commercial shops or Off for VistaPrint and MOO",
      "Click 1-Click Fix This PDF to add 0.125 in mirrored bleed + CMYK PDF/X-1a:2001 automatically",
      "Or click Open Live Studio to rebuild 1- or 2-sided designs from scratch with .svg logos and 100% K vector QR codes"
    ],
    relatedSlugs: ["fix-pdf-for-print", "canva-cmyk-print-quality", "canva-bleed-and-crop-marks", "pdf-to-cmyk-converter"],
    sections: [
      {
        heading: "What fails in default Canva PDF Print exports",
        body:
          "Canva Free lacks CMYK export entirely, Canva Pro converts RGB images imperfectly without ISO PDF/X-1a:2001 (%PDF-1.3) tags, and unchecking Crop marks & bleed strips TrimBox/BleedBox metadata completely."
      },
      {
        heading: "Fix your existing Canva PDF vs rebuild in Trim Proof Studio",
        body:
          "If your Canva PDF has crisp text and high-res photography, 1-Click Fix My Existing PDF upgrades it directly into verified CMYK PDF/X-1a:2001 with 0.125 in bleed. If your Canva PDF was exported blurry or lacks 2-sided roll-fold panels, use Trim Proof Studio across all 9 print formats."
      }
    ],
    faq: [
      {
        question: "Is a Canva PDF Print export always print-ready?",
        answer: "No. Print readiness requires verified TrimBox/BleedBox geometry, embedded fonts, >= 300 DPI images at final print scale, and (for many commercial presses) profiled CMYK PDF/X-1a:2001."
      },
      {
        question: "Can Trim Proof convert a Canva PDF into PDF/X-1a?",
        answer: "Yes for PDFs with intact resolution via 1-Click Fix My Existing PDF (/app?tab=fix_pdf)—adding 0.125 in mirrored bleed, TrimBox/BleedBox, exterior crop marks, and Ghostscript CMYK PDF/X-1a:2001. Trim Proof is still not a magic upscaler for low-DPI Canva files."
      },
      {
        question: "What if the printer asks for SWOP, GRACoL, or FOGRA39 CMYK?",
        answer: "Select the exact ICC profile in Trim Proof before exporting—our Ghostscript pipeline embeds the genuine CMYK OutputIntent cleanly."
      }
    ]
  },
  {
    slug: "canva-cmyk-print-quality",
    title: "Canva Print Quality and CMYK Guide",
    metaDescription:
      "Troubleshoot Canva print quality, RGB-to-CMYK conversion, 300 DPI placed pixel checks, 0.125 in bleed, and ISO PDF/X-1a:2001 preflight repair.",
    h1: "Canva print quality and CMYK: check DPI, vectors & repair to PDF/X-1a",
    pageType: "guide",
    answer:
      "Canva print quality failures stem from RGB vector streams, sub-300-DPI placed images, missing 0.125 in bleed, or 4-plate black micro-copy. While Trim Proof does not repair every Canva PDF (for example, low-DPI rasterized graphics cannot recover missing camera pixels), you can audit your Canva PDF free below and use 1-Click Fix My Existing PDF to repair bleed, TrimBox/BleedBox, and Ghostscript CMYK PDF/X-1a:2001—or rebuild fresh in Trim Proof Studio across 9 commercial formats.",
    keywords: ["Canva print quality", "Canva CMYK", "Canva CMYK print", "Canva print PDF", "Canva to CMYK"],
    intent: "Use this page when a Canva PDF prints blurry, desaturated, or gets rejected by an offset or web-to-print shop demanding CMYK PDF/X-1a.",
    checks: [
      "PDF Print export vs low-DPI web export",
      "True placed image DPI computed from PDF cm matrix",
      "RGB vector stream detection (rg/RG operators)",
      "0.125 in BleedBox and 1:1 TrimBox tags",
      "Exterior crop marks On (local shop) vs Off (VistaPrint/MOO)",
      "CMYK OutputIntent conversion (SWOP v2, GRACoL2013, FOGRA39)",
      "ISO PDF/X-1a:2001 (%PDF-1.3) preflight verification"
    ],
    steps: [
      "Inspect your Canva PDF free locally below to detect RGB vectors and real placed-image DPI",
      "Review the exact TrimBox, BleedBox, and font-embedding status before exporting to a print vendor",
      "If image DPI passes (>= 300 DPI) and only bleed/CMYK/PDF/X-1a failed, run 1-Click Fix My Existing PDF (/app?tab=fix_pdf)",
      "Choose US Web Coated SWOP v2, GRACoL2013, or Coated FOGRA39 to match your printer's press",
      "If placed artwork is < 150 DPI, re-export at higher quality from Canva or rebuild fresh with native 4K AI + 24 static print fonts in Trim Proof Studio"
    ],
    relatedSlugs: ["fix-pdf-for-print", "canva-print-ready-pdf", "pdf-to-cmyk-converter", "pdf-preflight-checker"],
    sections: [
      {
        heading: "Why Canva prints look dull or blurry compared to your screen",
        body:
          "Backlit sRGB displays exaggerate neon teals, magentas, and shadows that compress heavily on coated CMYK paper—while unprofiled conversions turn small dark copy into fuzzy 4-color black."
      },
      {
        heading: "1-Click Repair vs fresh Trim Proof Studio generation",
        body:
          "Trim Proof audits RGB vectors and placed optical DPI locally in seconds. Clean high-res Canva PDFs can be fixed in 1 click into CMYK PDF/X-1a:2001, while low-res drafts can be rebuilt cleanly with .svg logos and 100% K vector QR codes across 9 formats."
      }
    ],
    faq: [
      {
        question: "Why does my Canva design look good on screen but print badly?",
        answer:
          "Monitors hide missing 0.125 in bleed, sub-300-DPI upscaling, unembedded fonts, and unprofiled RGB color gamut shifts."
      },
      {
        question: "Can Trim Proof fix a low-quality Canva PDF?",
        answer:
          "Trim Proof does not repair low-resolution raster pixels baked into an existing export (no software can invent missing optical detail on a blurry photo). However, if your artwork resolution is sharp and you only need 0.125 in bleed, exterior crop marks, and Ghostscript CMYK PDF/X-1a:2001, 1-Click Fix My Existing PDF fixes it in seconds."
      }
    ]
  },
  {
    slug: "pdf-preflight-checker",
    title: "PDF Preflight Checker",
    metaDescription:
      "Check PDF/X status, bleed boxes, trim size, embedded fonts, color workflow, and image DPI before printing.",
    h1: "PDF preflight checker for online print exports",
    answer:
      "A PDF preflight checker should verify that the file is the expected size, has correct trim and bleed boxes, embeds fonts, uses the intended color workflow, and contains images at print resolution.",
    keywords: ["PDF preflight", "preflight PDF online", "check PDF for print", "PDF preflight checker online", "prepress file checker"],
    intent: "Use this page when a PDF looks fine on screen but needs structural print checks before a printer or client receives it.",
    checks: ["PDF exists and is downloadable", "MediaBox, TrimBox, and BleedBox", "PDF/X subtype", "Embedded fonts", "Placed raster DPI", "Ghostscript PDF/X conversion"],
    steps: ["Generate the proof", "Run the preflight gate", "Review passed and needs-attention checks", "Fix geometry, fonts, or images when needed", "Download the PDF only after the report is acceptable"],
    relatedSlugs: ["prepress-checklist", "online-pdf-prepress-tools", "prepress-automation-software"],
    sections: [
      {
        heading: "What Trim Proof checks before delivery",
        body:
          "The first proof checks PDF creation, MediaBox, TrimBox, BleedBox, PDF/X subtype, embedded fonts, and raster DPI. Paid production exports use the same gate before delivery."
      },
      {
        heading: "Why automated preflight matters",
        body:
          "A file can look fine on screen and still fail at print. Automated preflight catches structural PDF problems before a user pays for or sends the file."
      }
    ],
    faq: [
      {
        question: "Can preflight guarantee every printer will accept a file?",
        answer: "No software can guarantee every vendor-specific requirement, but preflight greatly reduces avoidable production failures."
      }
    ]
  },
  {
    slug: "ai-business-card-generator",
    title: "Business Card Maker With AI Print-Ready PDF/X",
    metaDescription:
      "Make a business card from a plain-English brief with AI-assisted art, vector text, 3.5 x 2 trim, bleed, preflight, and paid clean PDF/X export.",
    h1: "Business card maker with AI and print-ready PDF/X export",
    answer:
      "A business card maker should create more than a screen preview. Trim Proof turns plain-English business-card briefs into checked 3.5 x 2 inch PDF proofs, uses AI only for creative assets when configured, and keeps final names, titles, phone numbers, email addresses, and URLs as embedded vector text. Free demo art is watermarked; clean production PDF/X-1a downloads require a paid export credit or Pro subscription, and printer specifications still control final acceptance.",
    keywords: [
      "business card maker",
      "business card creator",
      "business card generator",
      "online business card maker",
      "free business card maker",
      "free business card generator",
      "AI business card generator",
      "AI business card maker",
      "business card PDF"
    ],
    intent: "Use this page when you want a business card maker that can move from a brief to a checked print proof without accepting distorted model-painted text, missing bleed geometry, or a screen-only PDF.",
    checks: [
      "3.5 x 2 inch business-card trim profile",
      "0.125 inch bleed on every side when artwork reaches the edge",
      "Safe-area review for small contact details",
      "Vector name, title, phone, email, URL, and QR/contact text",
      "Embedded fonts",
      "Crop marks when requested",
      "PDF/X-1a preflight"
    ],
    steps: [
      "Write the business-card brief, brand direction, and contact details",
      "Generate or place creative background assets separately from final text",
      "Keep names, phone numbers, email addresses, and URLs in vector type",
      "Review the 3.5 x 2 trim, 0.125 inch bleed, and safe area",
      "Check the watermarked demo proof before paying for a clean file",
      "Export the production PDF/X-1a proof when preflight passes"
    ],
    relatedSlugs: ["free-ai-business-card-generator", "business-card-bleed-size", "business-card-pdf-template"],
    sections: [
      {
        heading: "What a business card maker needs for print",
        body:
          "Business cards carry small, high-risk text. A print-ready business card maker should preserve the final name, title, phone number, email address, URL, and QR/contact details as embedded vector text, then keep trim, bleed, safe area, crop marks, and preflight status visible."
      },
      {
        heading: "AI brief to checked business-card proof",
        body:
          "Image models can help with decorative direction, but they are risky for tiny lettering. Trim Proof separates creative assets from the deterministic PDF layer so the final business-card proof can keep real text, embedded fonts, 3.5 x 2 inch trim, 0.125 inch bleed, and PDF/X-1a preflight evidence."
      },
      {
        heading: "Free business card maker versus paid clean export",
        body:
          "The free demo is for testing the workflow and reviewing a watermarked proof before checkout. Paid export credits and Pro subscriptions unlock clean production-oriented PDF/X downloads when the file needs to go to a printer."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Vistaprint, Canva, Adobe Express, MOO, Avery, and print shops can be useful for templates, editing, or ordering printed cards. Trim Proof focuses on generating and checking the print handoff file; it does not sell printed cards or replace printer-specific requirements."
      }
    ],
    faq: [
      {
        question: "What is the best site to make business cards?",
        answer:
          "It depends on the job. Template and print-ordering sites are useful when you want to design and buy printed cards in one place. Trim Proof is for creating a checked print-ready PDF proof with vector text, bleed, crop marks, and preflight evidence."
      },
      {
        question: "What is the best free business card maker?",
        answer:
          "Free business card makers are useful for early layout ideas. Trim Proof's free demo shows a watermarked business-card proof and print checks, while clean production PDF/X downloads require a paid export credit or Trim Proof Pro."
      },
      {
        question: "Can I make business cards with AI?",
        answer:
          "Yes, but final business-card text should not rely on model-painted lettering. Trim Proof can use AI for creative assets while keeping contact details in embedded vector text."
      },
      {
        question: "Can Trim Proof make a business card PDF with bleed?",
        answer: "Yes. The business-card profile uses a 3.5 x 2 inch trim size with 0.125 inch bleed by default."
      },
      {
        question: "Is Trim Proof a business card printer?",
        answer:
          "No. Trim Proof creates checked business-card PDF proofs and production downloads, but it does not sell printed cards, paper, finishing, shipping, or print-shop services."
      },
      {
        question: "What is the average cost for 100 business cards?",
        answer:
          "Printed-card pricing depends on the printer, quantity, paper, finish, color, turnaround, and shipping. Trim Proof sells proof/export access for the digital PDF file, not printed cards."
      },
      {
        question: "Can Trim Proof guarantee a printer will accept my business card?",
        answer:
          "No. Trim Proof can create and check a business-card proof, but each printer can set its own trim, bleed, crop-mark, color, PDF/X, paper, finishing, and delivery requirements."
      }
    ]
  },
  {
    slug: "ai-flyer-generator",
    title: "Flyer Maker With AI Print-Ready PDF/X",
    metaDescription:
      "Make a flyer from a plain-English brief with AI-assisted art, vector text, bleed, crop marks, preflight, and paid clean PDF/X-1a export.",
    h1: "Flyer maker with AI and print-ready PDF/X export",
    answer:
      "A flyer maker should create more than a screen preview or flat image. Trim Proof turns plain-English flyer briefs into checked PDF proofs, uses AI only for creative assets when configured, and keeps final headlines, offer copy, dates, prices, disclaimers, URLs, and QR/contact details as embedded vector text. Free demo art is watermarked; clean production PDF/X-1a downloads require a paid export credit or Pro subscription, and printer specifications still control final acceptance.",
    keywords: [
      "flyer maker",
      "free flyer maker",
      "free flyer creator",
      "free flyer generator",
      "flyer creator",
      "flyer generator",
      "online flyer maker",
      "AI flyer generator",
      "AI flyer maker",
      "free AI flyer generator",
      "business flyer maker",
      "event flyer maker"
    ],
    intent: "Use this page when you need flyer ideas from AI or a flyer maker, but still need a print-production path for bleed, crop marks, CMYK-oriented output, vector text, and preflight.",
    checks: [
      "Flyer product trim and bleed profile",
      "0.125 inch bleed when artwork reaches the edge",
      "Safe-area review for offer copy, dates, prices, and QR/contact details",
      "Vector headline and body text",
      "Creative asset slots separate from final text",
      "Crop marks when requested",
      "PDF/X-1a preflight report before download"
    ],
    steps: [
      "Describe the flyer offer, audience, size, and required copy",
      "Generate or place creative art separately from final text",
      "Keep headlines, event details, prices, disclaimers, URLs, and QR/contact text in vector type",
      "Review trim, bleed, safe area, and crop marks",
      "Check the watermarked demo proof before paying for a clean file",
      "Download the checked PDF/X-1a file when preflight passes"
    ],
    relatedSlugs: ["flyer-size-guide", "free-ai-flyer-generator", "flyer-pdf-template"],
    sections: [
      {
        heading: "What a flyer maker needs for print",
        body:
          "Flyers often use edge-to-edge art, large headlines, offers, dates, disclaimers, QR codes, and contact details. A print-ready flyer maker should keep trim, bleed, safe area, crop marks, final text, and preflight status visible before the file is sent."
      },
      {
        heading: "AI brief to checked flyer proof",
        body:
          "Image models can help with decorative art and layout direction, but final flyer copy should not rely on model-painted lettering. Trim Proof separates creative assets from the deterministic PDF layer so text remains embedded vector type and the proof can be checked for bleed, crop marks, color workflow, and PDF/X-1a status."
      },
      {
        heading: "Free flyer maker versus paid clean export",
        body:
          "The free demo is for testing the workflow and reviewing a watermarked proof before checkout. Paid export credits and Pro subscriptions unlock clean production-oriented PDF/X downloads when the file needs to go to a printer."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Canva, Adobe Express, Microsoft Word, PosterMyWall, Template.net, Venngage, and mobile flyer apps can be useful for design templates. Trim Proof focuses on generating and checking the print handoff file; it does not sell printed flyers or replace printer-specific requirements."
      }
    ],
    faq: [
      {
        question: "What is the best free flyer maker?",
        answer:
          "The best free flyer maker depends on whether you need a design preview or a print handoff file. Trim Proof's free demo shows a watermarked flyer proof and print checks, while clean production PDF/X downloads require a paid export credit or Trim Proof Pro."
      },
      {
        question: "How do I make my own flyers?",
        answer:
          "Start with the audience, offer, required copy, flyer size, and printer requirements. Trim Proof can turn that brief into a checked flyer proof with bleed, safe-area guides, vector text, crop marks when requested, and preflight evidence."
      },
      {
        question: "Can ChatGPT create a flyer?",
        answer:
          "ChatGPT can help write flyer copy or describe a design direction, but it does not by itself create a verified print-ready PDF/X-1a file with bleed, crop marks, embedded vector text, color workflow, and preflight."
      },
      {
        question: "Can Trim Proof make a flyer PDF with bleed?",
        answer:
          "Yes. Flyers are supported starter products, and Trim Proof can create checked flyer proofs with product trim, bleed, safe-area guidance, crop marks when requested, vector text, and PDF/X-1a preflight."
      },
      {
        question: "Is Trim Proof a flyer printing service?",
        answer:
          "No. Trim Proof creates checked flyer PDF proofs and production downloads, but it does not sell printed flyers, paper, finishing, shipping, or print-shop services."
      },
      {
        question: "Can Trim Proof guarantee a printer will accept my flyer?",
        answer:
          "No. Trim Proof can create and check a flyer proof, but each printer can set its own trim, bleed, crop-mark, color, PDF/X, paper, finishing, and delivery requirements."
      }
    ]
  },
  {
    slug: "free-ai-flyer-generator",
    title: "Free Flyer Maker Demo",
    metaDescription:
      "Try a free flyer maker demo with watermarked art, bleed, crop marks, vector text, preflight, and paid clean PDF/X-1a export.",
    h1: "Free flyer maker demo with a print-ready export path",
    answer:
      "A free flyer maker should make the paid boundary clear before you spend time on a real print job. Trim Proof lets you test a watermarked flyer proof first, then unlock a clean checked PDF/X-1a export when the file is ready for print. The demo covers flyer brief intake, bleed, safe area, vector text, crop marks when requested, CMYK-oriented output, and preflight evidence.",
    keywords: [
      "free flyer maker",
      "free flyer creator",
      "free flyer generator",
      "flyer maker free",
      "free AI flyer generator",
      "AI flyer generator",
      "AI flyer maker",
      "flyer maker print ready PDF"
    ],
    intent: "Use this page when you want to try AI flyer creation first, but you still care whether the finished file can move toward a commercial print workflow.",
    checks: ["Free watermarked demo account path", "Flyer brief intake", "Vector headline and body text", "Bleed and safe-area review", "CMYK-oriented output settings", "PDF/X-1a preflight before production download"],
    steps: ["Create a free demo account", "Describe the flyer offer, audience, and required copy", "Review the watermarked proof and print guides", "Switch to advanced mode when a clean production file is needed", "Use an export credit or Pro to download the checked PDF/X-1a file"],
    relatedSlugs: ["flyer-size-guide", "ai-flyer-generator", "flyer-pdf-template"],
    sections: [
      {
        heading: "What is free in the flyer demo?",
        body:
          "The free path shows the proof workflow and print checks before checkout. It helps you decide whether the brief, layout, safe area, bleed, vector text, and preflight evidence are suitable for the job, but the demo art stays watermarked."
      },
      {
        heading: "Free watermarked demo versus paid clean export",
        body:
          "Use paid export when the proof is for a real print job and you need the clean downloadable PDF/X-1a file, explicit color workflow, crop marks, and delivery evidence."
      }
    ],
    faq: [
      {
        question: "Where can I create a flyer for free?",
        answer:
          "You can use many free flyer makers for early layouts. Trim Proof lets you test a watermarked flyer proof for free after account creation, then requires paid export for a clean production PDF/X download."
      },
      {
        question: "Is the final print-ready flyer export free?",
        answer: "The demo workflow is free after account creation and uses watermarked art. Clean production PDF/X-1a downloads are unlocked with a paid export credit or Trim Proof Pro."
      },
      {
        question: "Does the flyer text stay readable?",
        answer: "Yes. Trim Proof keeps final flyer text in deterministic vector type instead of relying on model-painted lettering."
      },
      {
        question: "What is the best free AI flyer maker?",
        answer:
          "The best free AI flyer maker depends on whether you need a design preview or a print-ready file. Trim Proof is built for the print handoff: watermarked demo proof first, paid clean PDF/X-1a export when the file is ready."
      }
    ]
  },
  {
    slug: "free-ai-business-card-generator",
    title: "Free Business Card Maker Demo",
    metaDescription:
      "Try a free business card maker demo with watermarked art, 3.5 x 2 trim, 0.125 inch bleed, vector text, preflight, and paid clean PDF/X export.",
    h1: "Free business card maker demo for print-ready proofs",
    answer:
      "A free business card maker should make the paid boundary clear before you spend time on a real job. Trim Proof lets you test a watermarked business-card proof first, then unlock a clean checked PDF/X-1a export when the file is ready for print. The demo covers 3.5 x 2 inch trim, 0.125 inch bleed, safe area, embedded vector text, and preflight evidence.",
    keywords: [
      "free business card maker",
      "free business card generator",
      "free AI business card generator",
      "AI business card generator",
      "AI business card maker",
      "business card with bleed"
    ],
    intent: "Use this page when you want to test AI-assisted business-card creation before committing to a print-ready PDF/X export.",
    checks: ["Free watermarked demo account path", "3.5 x 2 inch business-card trim", "0.125 inch bleed", "Vector contact text", "Embedded fonts", "PDF/X-1a preflight report"],
    steps: ["Create a free demo account", "Write the business-card brief and contact details", "Review the watermarked proof, safe-area guide, and bleed guide", "Check the preflight report", "Unlock the clean production PDF/X-1a download when the proof is ready"],
    relatedSlugs: ["ai-business-card-generator", "business-card-bleed-size", "business-card-pdf-template"],
    sections: [
      {
        heading: "Why free business card makers can fail at print",
        body:
          "A preview can look professional while the PDF is missing bleed boxes, safe margins, or embedded fonts. Trim Proof uses the demo to show those print requirements instead of treating export as an afterthought."
      },
      {
        heading: "Free watermarked demo versus paid clean export",
        body:
          "The free demo proves the workflow with watermarked art and visible print checks. Paid export is for the clean production file itself: PDF/X-1a output, explicit print geometry, embedded vector text, and proof evidence a printer or client can review."
      }
    ],
    faq: [
      {
        question: "Can I make business cards for free?",
        answer:
          "You can test a watermarked business-card proof for free after account creation. Clean production PDF/X downloads require a paid export credit or Trim Proof Pro."
      },
      {
        question: "Can I make a business card with bleed?",
        answer: "Yes. The default business-card profile uses 0.125 inch bleed around a 3.5 by 2 inch trim size."
      },
      {
        question: "Can I test the business-card workflow before paying?",
        answer: "Yes. The demo account path lets you test a watermarked proof workflow before unlocking a paid clean production export."
      }
    ]
  },
  {
    slug: "business-card-pdf-template",
    title: "Business Card Template for Print-Ready PDFs",
    metaDescription:
      "Create a business card template for print-ready PDFs with 3.5 x 2 inch trim, 0.125 inch bleed, safe margins, vector text, crop marks, PDF/X, and preflight.",
    h1: "Business card template for print-ready PDF proofs",
    answer:
      "A good business card template should do more than look polished on screen. For print, it should define the 3.5 x 2 inch trim size, 0.125 inch bleed, safe area, embedded vector text, color workflow, crop marks when requested, PDF/X target, and preflight checks. Trim Proof generates a fresh business-card PDF proof from a structured brief instead of handing out a static downloadable template, and printer specifications still control final acceptance.",
    keywords: [
      "business card template",
      "business card templates",
      "business card PDF template",
      "business card template PDF",
      "business card PDF",
      "business card template with bleed",
      "print ready business card template"
    ],
    intent:
      "Use this page when a business-card template needs to become a checked print-ready PDF rather than a screen-only design, static download, or raster preview.",
    checks: [
      "3.5 x 2 inch standard US business-card trim size",
      "0.125 inch bleed on every side when artwork reaches the edge",
      "Safe-area text placement for names, titles, logos, phone numbers, email addresses, and websites",
      "Embedded vector fonts instead of model-painted or flattened contact text",
      "Crop marks when the printer requests visible cut guides",
      "CMYK-oriented output profile or printer-accepted color workflow",
      "PDF/X-1a preflight for boxes, fonts, image DPI, and output status"
    ],
    steps: [
      "Confirm the printer's business-card size, bleed, safe-area, color, and PDF requirements",
      "Write the business-card brief with the brand, contact details, and style direction",
      "Generate the proof from the structured business-card profile",
      "Review trim, bleed, safe-area, and crop-mark guides",
      "Keep final contact text as embedded vector type in the PDF",
      "Run preflight and compare the report against the printer's specification",
      "Use advanced mode for the paid production PDF/X export when the proof is ready"
    ],
    relatedSlugs: ["business-card-size-guide", "business-card-bleed-size", "ai-business-card-generator"],
    sections: [
      {
        heading: "What a good business card template includes",
        body:
          "A good business card template has the correct trim size, enough bleed for edge-to-edge artwork, safe margins for small contact details, readable hierarchy, embedded fonts or vector text, and a production export path. A pretty preview is not enough if the final PDF cannot prove those print requirements."
      },
      {
        heading: "Free template versus print-ready proof",
        body:
          "Free template libraries are useful for inspiration, but they can still leave the print handoff uncertain. Trim Proof focuses on the finished proof: explicit trim and bleed geometry, safe-area guidance, vector contact text, color workflow, crop marks when requested, and preflight evidence before production export."
      },
      {
        heading: "Business card template size and bleed",
        body:
          "The common US business-card trim is 3.5 x 2 inches. If artwork reaches the cut edge, add 0.125 inch bleed on every side, which creates a 3.75 x 2.25 inch full-bleed file. At 300 DPI, that is 1050 x 600 px after trim or 1125 x 675 px with bleed for raster artwork."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Trim Proof creates a fresh business-card proof from a plain-English brief, keeps names and contact details in the deterministic PDF layer, applies business-card geometry, and checks the PDF/X-1a export before production download. It is not a universal template marketplace, legal advisor, print vendor, or guarantee of every printer's acceptance."
      }
    ],
    faq: [
      {
        question: "What is a good business card template?",
        answer:
          "A good business card template uses the correct trim size, bleed, safe margins, readable contact text, brand hierarchy, embedded fonts or vector text, and a final PDF setup that matches the printer's requirements."
      },
      {
        question: "Can I make business cards for free?",
        answer:
          "You can create a free Trim Proof demo account and test the proof workflow. Production PDF/X downloads are unlocked with a paid export credit or Trim Proof Pro."
      },
      {
        question: "Is this a downloadable static business card template?",
        answer:
          "No. Trim Proof generates a fresh business-card proof from a structured brief and product profile instead of distributing one static template file."
      },
      {
        question: "Should LLC be on a business card?",
        answer:
          "That depends on the business, brand preference, and any legal or professional requirements that apply to the company. Trim Proof can include the text you provide, but it does not provide legal advice."
      },
      {
        question: "Is $20 for 100 business cards a good price?",
        answer:
          "Print pricing depends on stock, finish, turnaround, vendor, quantity, and shipping. Trim Proof does not sell printed cards; it helps create and check the PDF proof before you send a file to a printer."
      },
      {
        question: "Can Trim Proof guarantee a printer will accept my business card template?",
        answer:
          "No. Trim Proof can create and check a business-card proof, but each printer can set its own trim, bleed, crop-mark, color, PDF/X, stock, finishing, and delivery requirements."
      }
    ]
  },
  {
    slug: "business-card-size-guide",
    title: "Business Card Size Guide",
    metaDescription:
      "Check standard business card size, dimensions, pixels, millimeters, bleed, safe area, aspect ratio, and print-ready PDF setup.",
    h1: "Business card size guide: inches, millimeters, pixels, and bleed",
    pageType: "guide",
    answer:
      "The standard US business card size is 3.5 x 2 inches, or about 89 x 51 mm. At 300 DPI, the trimmed business card is 1050 x 600 px. If the artwork needs 0.125 inch bleed on every edge, the full-bleed file is 3.75 x 2.25 inches, or 1125 x 675 px at 300 DPI. Printer specifications still control the accepted trim size, bleed, safe area, marks, color workflow, and delivery format.",
    keywords: [
      "business card size",
      "standard business card size",
      "business card dimensions",
      "standard business card dimensions",
      "what size is a business card",
      "business card size pixels",
      "business card size in mm"
    ],
    intent:
      "Use this page when choosing a business-card document size before setting up bleed, safe area, vector text, and a checked print-ready PDF export.",
    checks: [
      "3.5 x 2 inch standard US trim size",
      "Approximate 89 x 51 mm metric equivalent",
      "1050 x 600 px trimmed size at 300 DPI",
      "3.75 x 2.25 inch full-bleed file with 0.125 inch bleed",
      "1125 x 675 px full-bleed size at 300 DPI",
      "Safe-area placement for logos, names, phone numbers, and email addresses",
      "Printer-requested crop marks, PDF/X level, color workflow, and delivery format"
    ],
    steps: [
      "Choose the final trimmed business-card size before designing",
      "Confirm whether the printer uses the standard US 3.5 x 2 inch format or a different regional/product size",
      "Add 0.125 inch bleed on all sides if background artwork reaches the edge",
      "Keep important text and logos inside the safe area",
      "Use 300 DPI math only for raster artwork, not final vector text",
      "Export with the printer's requested crop marks, color workflow, and PDF/X standard",
      "Run preflight and compare the proof against the printer's file requirements"
    ],
    relatedSlugs: ["business-card-pixel-size", "business-card-bleed-size", "business-card-pdf-template", "ai-business-card-generator"],
    sections: [
      {
        heading: "Standard business card dimensions",
        body:
          "A standard US business card is 3.5 x 2 inches. In metric terms, that is about 88.9 x 50.8 mm, commonly rounded to 89 x 51 mm. It is not usually 2 x 3 inches or 3 x 5 inches. Those dimensions may describe other card formats, but they are not the common US business-card trim."
      },
      {
        heading: "Business card pixels at 300 DPI",
        body:
          "For raster artwork, multiply inches by 300. A 3.5 x 2 inch trimmed card is 1050 x 600 px. With 0.125 inch bleed added to every side, the full-bleed document becomes 3.75 x 2.25 inches, or 1125 x 675 px."
      },
      {
        heading: "Trim size, bleed, and safe area",
        body:
          "Trim size is the final card after cutting. Bleed is extra artwork outside the trim edge so tiny cutting shifts do not leave white slivers. Safe area is the interior margin where important text and logos should stay. Business cards often need all three: trim, bleed, and safe area."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Trim Proof creates a fresh business-card proof from a structured brief, keeps contact details in the deterministic PDF layer, applies explicit trim and bleed geometry, and checks the PDF/X export before production download. It does not replace the printer's size chart or guarantee acceptance by every printer."
      }
    ],
    faq: [
      {
        question: "What is the standard business card size?",
        answer:
          "The standard US business card size is 3.5 x 2 inches, or about 89 x 51 mm. Some printers and regions use other sizes, so always confirm the printer's template before export."
      },
      {
        question: "What pixel size is a business card?",
        answer:
          "At 300 DPI, a 3.5 x 2 inch business card is 1050 x 600 px after trim. With 0.125 inch bleed on every side, the full-bleed file is 1125 x 675 px."
      },
      {
        question: "Is a business card 2 x 3 inches or 3 x 5 inches?",
        answer:
          "Not for the common US format. The usual US business-card trim is 3.5 x 2 inches. A 3 x 5 inch card is closer to an index-card format, not a standard business card."
      },
      {
        question: "Can Trim Proof guarantee a printer will accept my business card?",
        answer:
          "No. Trim Proof can create and check a business-card proof, but each printer can set its own trim, bleed, crop-mark, color, PDF/X, stock, finishing, and delivery requirements."
      }
    ]
  },
  {
    slug: "business-card-pixel-size",
    title: "Business Card Pixel Size Guide",
    metaDescription:
      "Check business card pixel size at 300 DPI: 1050 x 600 px trim, 1125 x 675 px with 0.125 inch bleed, safe area, Photoshop setup, and print-ready PDF checks.",
    h1: "Business card pixel size: 300 DPI, bleed, and safe area",
    pageType: "guide",
    answer:
      "A standard US business card is 3.5 x 2 inches, which is 1050 x 600 px at 300 DPI after trim. If the printer wants 0.125 inch bleed on every side, set the full-bleed file to 3.75 x 2.25 inches, or 1125 x 675 px at 300 DPI. Trim Proof's default safe area is 3.25 x 1.75 inches, or 975 x 525 px at 300 DPI. Printer templates can use different upload, bleed, and safe-area numbers, so the final proof should still be checked against the printer's specification.",
    keywords: [
      "business card size pixels",
      "business card pixel size",
      "business card dimensions pixels",
      "business card size in pixels",
      "business card size in pixels 300 dpi",
      "business card size Photoshop",
      "business card resolution",
      "business card safe area",
      "business card safe zone"
    ],
    intent:
      "Use this page when a business-card design needs exact 300 DPI pixel dimensions before it is turned into a checked PDF/X proof with trim, bleed, safe-area guidance, vector text, and preflight.",
    checks: [
      "3.5 x 2 inch standard US business-card trim",
      "1050 x 600 px trimmed card size at 300 DPI",
      "3.75 x 2.25 inch full-bleed file with 0.125 inch bleed",
      "1125 x 675 px full-bleed size at 300 DPI",
      "3.25 x 1.75 inch Trim Proof default safe area",
      "975 x 525 px safe-area reference at 300 DPI",
      "Printer-requested crop marks, PDF/X level, color workflow, and delivery format"
    ],
    steps: [
      "Confirm the printer's accepted business-card trim, bleed, and safe-area numbers",
      "Use 1050 x 600 px at 300 DPI for the trimmed 3.5 x 2 inch card",
      "Use 1125 x 675 px at 300 DPI when the file needs 0.125 inch bleed on every edge",
      "Keep names, logos, QR labels, phone numbers, emails, and URLs inside the safe area",
      "Keep final contact text as embedded vector type in the PDF instead of rasterizing it into pixels",
      "Run preflight and compare the proof against the printer's file requirements before paid clean export"
    ],
    relatedSlugs: ["business-card-size-guide", "business-card-bleed-size", "ai-business-card-generator"],
    sections: [
      {
        heading: "Business card pixels at 300 DPI",
        body:
          "For raster artwork, multiply inches by 300. A 3.5 x 2 inch business card is 1050 x 600 px after trim. This pixel count is useful for placed artwork and Photoshop setup, but final contact text should stay in the PDF as embedded vector type."
      },
      {
        heading: "Full-bleed business card pixel size",
        body:
          "If artwork reaches the card edge and the printer requests 0.125 inch bleed, add 0.125 inch to the left, right, top, and bottom. The full-bleed artboard becomes 3.75 x 2.25 inches, or 1125 x 675 px at 300 DPI."
      },
      {
        heading: "Safe area and safe zone pixels",
        body:
          "Trim Proof's current business-card profile uses a 0.125 inch safe margin inside the trim edge. That leaves a 3.25 x 1.75 inch safe area, or 975 x 525 px at 300 DPI, for important names, titles, phone numbers, email addresses, URLs, and small logos."
      },
      {
        heading: "Why printer pixel sizes disagree",
        body:
          "Some printer templates use smaller or larger bleed, different safe margins, or vendor-specific upload sizes. Treat pixel math as setup guidance, then compare the final PDF against the printer's trim, bleed, crop-mark, color, PDF/X, and delivery rules."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Trim Proof creates a fresh business-card proof from a structured brief, keeps contact details in the deterministic PDF layer, applies explicit trim, bleed, and safe-area geometry, and checks the PDF/X export before production download. Free demo art is watermarked; clean production PDF/X downloads require a paid export credit or Pro subscription."
      }
    ],
    faq: [
      {
        question: "What is the pixel size of a business card?",
        answer:
          "At 300 DPI, a standard US 3.5 x 2 inch business card is 1050 x 600 px after trim. With 0.125 inch bleed on every side, the full-bleed file is 1125 x 675 px."
      },
      {
        question: "What is 300 DPI in pixels for a business card?",
        answer:
          "For the common US card, multiply 3.5 inches by 300 for 1050 px and 2 inches by 300 for 600 px. If 0.125 inch bleed is added on every edge, the 3.75 x 2.25 inch file becomes 1125 x 675 px."
      },
      {
        question: "Is a business card 2 x 3 inches?",
        answer:
          "Not for the common US business-card format. The standard US trim is 3.5 x 2 inches. A 2 x 3 inch file would be 600 x 900 px at 300 DPI before any bleed, but it is not the common US business-card size."
      },
      {
        question: "What business card pixel size should I use in Photoshop?",
        answer:
          "For a common full-bleed US business card, start at 3.75 x 2.25 inches and 300 DPI, which is 1125 x 675 px. Add trim and safe-area guides, then export a PDF that matches the printer's requirements."
      },
      {
        question: "Can Trim Proof guarantee a printer will accept my business card?",
        answer:
          "No. Trim Proof can create and check a business-card proof, but each printer can set its own trim, bleed, safe-area, crop-mark, color, PDF/X, stock, finishing, and delivery requirements."
      }
    ]
  },
  {
    slug: "business-card-bleed-size",
    title: "Business Card Bleed Size Guide",
    metaDescription:
      "Use the standard business card bleed size: 3.5 x 2 inch trim, 0.125 inch bleed, 3.75 x 2.25 inch full-bleed file, and 300 DPI pixel checks.",
    h1: "Business card bleed size: inches, millimeters, and pixels",
    pageType: "guide",
    answer:
      "A common US business card bleed setup is 3.5 x 2 inches for the final trim, with 0.125 inch bleed added on every side. That makes the full-bleed file 3.75 x 2.25 inches. At 300 DPI, the full-bleed pixel size is 1125 x 675 px, while the trimmed card is 1050 x 600 px. Printer specifications still control the final accepted size, marks, safe area, and delivery format.",
    keywords: [
      "business card bleed size",
      "business card size with bleed",
      "business card bleed dimensions",
      "business card size and bleed",
      "business card with bleed size",
      "bleed for business cards"
    ],
    intent: "Use this page when a business-card file needs exact bleed dimensions before it is rebuilt, checked, or exported as a print-ready PDF.",
    checks: [
      "3.5 x 2 inch final trim size",
      "0.125 inch bleed on every side",
      "3.75 x 2.25 inch full-bleed document size",
      "1050 x 600 px trim size at 300 DPI",
      "1125 x 675 px full-bleed size at 300 DPI",
      "Safe-area placement for names, logos, and contact details",
      "Printer-requested crop marks and PDF/X settings"
    ],
    steps: [
      "Confirm the printer accepts the standard 3.5 x 2 inch card format",
      "Add 0.125 inch bleed on all four sides before export",
      "Keep important text and logos inside the trim safe area",
      "Use 300 DPI math only for raster artwork, not final vector text",
      "Generate or rebuild the proof with explicit trim and bleed boxes",
      "Run preflight and compare the report against the printer's specification"
    ],
    relatedSlugs: ["business-card-pixel-size", "business-card-pdf-template", "ai-business-card-generator", "add-bleed-to-pdf-online"],
    sections: [
      {
        heading: "Standard business card bleed dimensions",
        body:
          "For a common US card, start with a 3.5 x 2 inch trim size. Add 0.125 inch on the left, right, top, and bottom for bleed. The resulting full-bleed artboard is 3.75 x 2.25 inches, or about 95.25 x 57.15 mm."
      },
      {
        heading: "Pixel size at 300 DPI",
        body:
          "If raster artwork must be prepared at 300 DPI, the trimmed card is 1050 x 600 px and the full-bleed artwork is 1125 x 675 px. Final card text should still stay as embedded vector type in the PDF rather than being painted into a raster image."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Trim Proof uses the business-card profile to create a checked proof with trim, bleed, safe-area guides, crop marks when requested, embedded vector text, PDF/X output, and a preflight report before production export."
      }
    ],
    faq: [
      {
        question: "What is the standard business card bleed size?",
        answer:
          "A common setup is 0.125 inch bleed on every side of a 3.5 x 2 inch business card, which creates a 3.75 x 2.25 inch full-bleed file."
      },
      {
        question: "What pixel size is a business card with bleed?",
        answer:
          "At 300 DPI, a 3.5 x 2 inch card is 1050 x 600 px after trim. With 0.125 inch bleed on every side, the full-bleed file is 1125 x 675 px."
      },
      {
        question: "Can Trim Proof guarantee a printer will accept the card?",
        answer:
          "No. Trim Proof can create and check a business-card proof, but each printer can set its own bleed, crop-mark, color, PDF/X, and delivery requirements."
      }
    ]
  },
  {
    slug: "flyer-size-guide",
    title: "Flyer Size Guide",
    metaDescription:
      "Check standard flyer sizes in inches, millimeters, and pixels, including 8.5 x 11, half-page, 5 x 7, A4, A5, bleed, and safe area.",
    h1: "Flyer size guide: standard dimensions, pixels, bleed, and safe area",
    pageType: "guide",
    answer:
      "A common US flyer size is 8.5 x 11 inches, or about 216 x 279 mm. At 300 DPI, that trimmed flyer is 2550 x 3300 px. With 0.125 inch bleed on every edge, the full-bleed file is 8.75 x 11.25 inches, or 2625 x 3375 px at 300 DPI. Other common flyer sizes include 5.5 x 8.5 inches, 5 x 7 inches, 4 x 6 inches, A4, A5, and A6. Printer specifications still control the accepted size, bleed, safe area, crop marks, color workflow, and delivery format.",
    keywords: [
      "flyer size",
      "standard flyer size",
      "standard flyer dimensions",
      "flyer dimensions",
      "flyer size in pixels",
      "flyer size inches",
      "half page flyer size"
    ],
    intent:
      "Use this page when choosing a flyer document size before adding bleed, safe-area margins, vector text, color settings, crop marks, and a checked print-ready PDF export.",
    checks: [
      "8.5 x 11 inch common US letter flyer size",
      "Approximate 216 x 279 mm metric equivalent for US letter",
      "2550 x 3300 px trimmed size at 300 DPI",
      "8.75 x 11.25 inch full-bleed file with 0.125 inch bleed",
      "2625 x 3375 px full-bleed size at 300 DPI",
      "Half-page, 5 x 7, 4 x 6, A4, A5, and A6 size references",
      "Safe-area placement for headlines, offers, dates, disclaimers, and contact details",
      "Printer-requested crop marks, PDF/X level, color workflow, and delivery format"
    ],
    steps: [
      "Choose the final trimmed flyer size before designing",
      "Confirm whether the printer expects US letter, half-page, A-series, or another flyer format",
      "Add 0.125 inch bleed on all sides if artwork reaches the edge",
      "Keep important text and logos inside the safe area",
      "Use 300 DPI math only for raster artwork, not final vector text",
      "Export with the printer's requested crop marks, color workflow, and PDF/X standard",
      "Run preflight and compare the proof against the printer's file requirements"
    ],
    relatedSlugs: ["flyer-pdf-template", "ai-flyer-generator", "prepress-checklist"],
    sections: [
      {
        heading: "Standard flyer dimensions",
        body:
          "In the United States, the most common full-page flyer size is 8.5 x 11 inches, the same as letter paper. A half-page flyer is usually 5.5 x 8.5 inches. Smaller promotional flyers often use 5 x 7 inches or 4 x 6 inches. Outside the US, A4, A5, and A6 are common reference sizes."
      },
      {
        heading: "Flyer pixels at 300 DPI",
        body:
          "For raster artwork, multiply inches by 300. An 8.5 x 11 inch flyer is 2550 x 3300 px after trim. With 0.125 inch bleed added to every side, the full-bleed document becomes 8.75 x 11.25 inches, or 2625 x 3375 px. A 5.5 x 8.5 inch half-page flyer is 1650 x 2550 px at trim."
      },
      {
        heading: "A4, A5, and A6 flyer sizes",
        body:
          "A4 is 210 x 297 mm, or about 8.27 x 11.69 inches. A5 is 148 x 210 mm, or about 5.83 x 8.27 inches. A6 is 105 x 148 mm, or about 4.13 x 5.83 inches. Use the regional size your printer or campaign requires instead of assuming every flyer is US letter."
      },
      {
        heading: "Trim size, bleed, and safe area",
        body:
          "Trim size is the final flyer after cutting. Bleed is extra artwork outside the trim edge so tiny cutting shifts do not leave white slivers. Safe area is the interior margin where important text, dates, offers, and contact details should stay. Trim Proof's current flyer profile uses 0.125 inch bleed and a 0.25 inch safe margin around an 8.5 x 11 inch trim."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Trim Proof creates a fresh flyer proof from a structured brief, keeps final flyer copy in the deterministic PDF layer, applies explicit trim and bleed geometry, and checks the PDF/X export before production download. It does not replace the printer's size chart or guarantee acceptance by every printer."
      }
    ],
    faq: [
      {
        question: "What is a standard flyer size?",
        answer:
          "A common US standard flyer size is 8.5 x 11 inches. Half-page flyers are often 5.5 x 8.5 inches, while smaller flyers often use 5 x 7 or 4 x 6 inches. International flyer work often uses A4, A5, or A6."
      },
      {
        question: "What pixel size is an 8.5 x 11 flyer?",
        answer:
          "At 300 DPI, an 8.5 x 11 inch flyer is 2550 x 3300 px after trim. With 0.125 inch bleed on every side, the full-bleed file is 2625 x 3375 px."
      },
      {
        question: "Should a flyer be A5 or A6?",
        answer:
          "Use A5 when the flyer needs more room for copy, images, or event details. Use A6 when the handout should be smaller and simpler. The printer's available formats and the campaign purpose should decide the final size."
      },
      {
        question: "Is 5 x 7 a good flyer size?",
        answer:
          "Yes, 5 x 7 inches can work well for compact promotions, inserts, handouts, and event cards. It gives more room than a 4 x 6 card while staying smaller than a half-page or full-page flyer."
      },
      {
        question: "Are flyers A4 size?",
        answer:
          "Many flyers outside the United States use A4, A5, or A6 sizes. In the US, 8.5 x 11 inches is a common full-page flyer size, which is close to but not identical to A4."
      },
      {
        question: "Can Trim Proof guarantee a printer will accept my flyer?",
        answer:
          "No. Trim Proof can create and check a flyer proof, but each printer can set its own trim, bleed, crop-mark, color, PDF/X, paper, finishing, and delivery requirements."
      }
    ]
  },
  {
    slug: "flyer-pdf-template",
    title: "Flyer Template for Print-Ready PDFs",
    metaDescription:
      "Create a flyer template for print-ready PDFs with 8.5 x 11 inch trim, 0.125 inch bleed, safe area, vector text, crop marks, PDF/X, and preflight.",
    h1: "Flyer template for print-ready PDF proofs",
    answer:
      "A good flyer template should do more than provide a pretty editable layout. For print, it should define the flyer trim size, bleed, safe area, embedded vector text, color workflow, crop marks when requested, PDF/X target, and preflight checks. Trim Proof generates a fresh flyer PDF proof from a structured brief instead of handing out a static downloadable template, and printer specifications still control final acceptance.",
    keywords: [
      "flyer template",
      "flyer templates",
      "free flyer template",
      "free flyer templates",
      "flyer PDF template",
      "flyer template PDF",
      "flyer design template",
      "print ready flyer template"
    ],
    intent:
      "Use this page when a flyer template needs to become a checked print-ready PDF rather than a screen-only design, static download, or raster preview.",
    checks: [
      "Selected flyer trim profile, such as the supported 8.5 x 11 inch starter flyer",
      "0.125 inch bleed on every side when artwork reaches the edge",
      "Safe-area placement for headlines, offers, dates, disclaimers, QR codes, and contact details",
      "Embedded vector text instead of model-painted or flattened flyer copy",
      "Crop marks when the printer requests visible cut guides",
      "CMYK-oriented output profile or printer-accepted color workflow",
      "PDF/X-1a preflight for boxes, fonts, image DPI, and output status"
    ],
    steps: [
      "Confirm the printer's flyer size, bleed, safe-area, color, and PDF requirements",
      "Write the flyer brief with the audience, offer, headline, body copy, brand direction, and contact details",
      "Generate the proof from the structured flyer profile",
      "Review trim, bleed, safe-area, and crop-mark guides",
      "Keep final offer text, dates, QR labels, and contact details as embedded vector type in the PDF",
      "Run preflight and compare the report against the printer's specification",
      "Use advanced mode for the paid production PDF/X export when the proof is ready"
    ],
    relatedSlugs: ["flyer-size-guide", "ai-flyer-generator", "free-ai-flyer-generator"],
    sections: [
      {
        heading: "What a good flyer template includes",
        body:
          "A good flyer template has the correct trim size, enough bleed for edge-to-edge artwork, safe margins for important copy, readable hierarchy, embedded fonts or vector text, and a production export path. A screen preview is not enough if the finished PDF cannot prove those print requirements."
      },
      {
        heading: "Free template versus print-ready proof",
        body:
          "Free flyer template libraries are useful for inspiration, but they can still leave the print handoff uncertain. Trim Proof focuses on the finished proof: explicit trim and bleed geometry, safe-area guidance, vector offer text, color workflow, crop marks when requested, and preflight evidence before production export."
      },
      {
        heading: "Flyer template size and bleed",
        body:
          "The supported starter flyer profile uses 8.5 x 11 inch trim. If artwork reaches the cut edge, add 0.125 inch bleed on every side, which creates an 8.75 x 11.25 inch full-bleed file. At 300 DPI, that is 2550 x 3300 px after trim or 2625 x 3375 px with bleed for raster artwork."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Trim Proof creates a fresh flyer proof from a plain-English brief, keeps final headlines and offer details in the deterministic PDF layer, applies flyer geometry, and checks the PDF/X-1a export before production download. It is not a universal template marketplace, print vendor, or guarantee of every printer's acceptance."
      }
    ],
    faq: [
      {
        question: "What is a good flyer template?",
        answer:
          "A good flyer template uses the correct trim size, bleed, safe margins, readable hierarchy, embedded fonts or vector text, and a final PDF setup that matches the printer's requirements."
      },
      {
        question: "Can I make flyers for free?",
        answer:
          "You can create a free Trim Proof demo account and test the flyer proof workflow. Production PDF/X downloads are unlocked with a paid export credit or Trim Proof Pro."
      },
      {
        question: "Is this a downloadable static flyer template?",
        answer:
          "No. Trim Proof generates a fresh flyer proof from a structured brief and product profile; it does not distribute one static template file."
      },
      {
        question: "Can Trim Proof create a print-ready flyer PDF?",
        answer:
          "Yes. Flyers are a supported starter product, and the proof workflow checks bleed, crop marks, vector text, color workflow, PDF/X status, and preflight before paid production export."
      },
      {
        question: "How is Trim Proof different from Canva, Adobe Express, or Word flyer templates?",
        answer:
          "Those tools are useful for designing editable layouts. Trim Proof focuses on the production handoff by generating a checked flyer PDF proof with explicit trim, bleed, safe area, vector text, crop marks when requested, PDF/X status, and preflight evidence."
      },
      {
        question: "Can Trim Proof guarantee a printer will accept my flyer template?",
        answer:
          "No. Trim Proof can create and check a flyer proof, but each printer can set its own trim, bleed, crop-mark, color, PDF/X, paper, finishing, and delivery requirements."
      }
    ]
  },
  {
    slug: "poster-maker",
    title: "Poster Maker With AI Print-Ready PDF/X",
    metaDescription:
      "Make poster designs from a brief with an 11 x 17 starter profile, bleed, safe area, vector text, preflight, watermarked free demo art, and paid clean PDF/X export.",
    h1: "Poster maker for checked print-ready PDF proofs",
    answer:
      "A poster maker should do more than create a screen preview or send you straight to a print order. Trim Proof turns plain-English poster briefs into checked PDF proofs, uses an 11 x 17 inch starter poster profile, keeps final event, offer, title, URL, and QR/contact text in the deterministic vector layer, and checks bleed, safe area, crop marks, color workflow, and PDF/X-1a status before production download. Free demo art is watermarked; clean production PDF/X-1a downloads require a paid export credit or Pro subscription, and printer specifications still control final acceptance.",
    keywords: [
      "poster maker",
      "poster creator",
      "poster generator",
      "online poster maker",
      "poster maker online",
      "poster design",
      "poster designer",
      "AI poster generator",
      "AI poster maker",
      "poster pdf maker",
      "business poster maker",
      "event poster maker"
    ],
    intent:
      "Use this page when a poster design or maker workflow needs a print-production path for size, bleed, safe area, vector text, PDF/X, and preflight instead of only a visual template or print-ordering cart.",
    checks: [
      "11 x 17 inch starter poster trim profile",
      "0.125 inch bleed when artwork reaches the edge",
      "0.5 inch safe margin for titles, dates, QR labels, URLs, and sponsor details",
      "Vector title, event, offer, URL, and contact text",
      "Creative asset slots separate from final text",
      "Crop marks when requested",
      "PDF/X-1a preflight report before download"
    ],
    steps: [
      "Describe the poster audience, message, size, required copy, and visual direction",
      "Generate or place creative art separately from final poster text",
      "Keep titles, dates, calls to action, URLs, QR labels, and contact details in vector type",
      "Review the 11 x 17 trim, bleed, safe area, and crop marks",
      "Check the watermarked demo proof before paying for a clean file",
      "Download the checked PDF/X-1a file when preflight passes"
    ],
    relatedSlugs: ["free-poster-maker", "poster-size-guide", "poster-pdf-template"],
    sections: [
      {
        heading: "What a poster maker needs for print",
        body:
          "Posters are usually read from a distance, so the proof has to protect large titles, dates, QR labels, URLs, sponsor details, and visual hierarchy. A print-ready poster maker should keep trim, bleed, safe area, crop marks, final text, and preflight status visible before the file is sent."
      },
      {
        heading: "AI brief to checked poster proof",
        body:
          "Image models can help with decorative background art and layout direction, but final poster text should not rely on model-painted lettering. Trim Proof separates creative assets from the deterministic PDF layer so the proof can keep vector text, explicit geometry, and PDF/X-1a preflight evidence."
      },
      {
        heading: "Free poster maker versus paid clean export",
        body:
          "The free demo is for testing the workflow and reviewing a watermarked poster proof before checkout. Paid export credits and Pro subscriptions unlock clean production-oriented PDF/X downloads when the file needs to go to a printer."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Adobe Express, Canva, Design.com, PosterMyWall, Microsoft Designer, Venngage, Vistaprint, and print shops can be useful for design templates, print ordering, or social graphics. Trim Proof focuses on generating and checking the print handoff file; it does not sell printed posters, frames, shipping, or print-shop services."
      }
    ],
    faq: [
      {
        question: "What is the best free poster maker?",
        answer:
          "The best free poster maker depends on whether you need a design preview, a social graphic, a printed-poster order, or a print handoff file. Trim Proof's free demo shows a watermarked poster proof and print checks, while clean production PDF/X downloads require a paid export credit or Trim Proof Pro."
      },
      {
        question: "Can AI make a poster?",
        answer:
          "AI can help create poster artwork or visual direction, but final poster text, bleed, crop marks, color workflow, and PDF/X status still need a controlled print-production path."
      },
      {
        question: "Can Trim Proof make an 11 x 17 poster PDF with bleed?",
        answer:
          "Yes. Poster is a supported starter product, and Trim Proof's starter poster profile uses 11 x 17 inch trim with 0.125 inch bleed when artwork reaches the edge."
      },
      {
        question: "Is Trim Proof a poster printing service?",
        answer:
          "No. Trim Proof creates checked poster PDF proofs and production downloads, but it does not sell printed posters, frames, paper, finishing, shipping, or print-shop services."
      },
      {
        question: "Can Trim Proof guarantee a printer will accept my poster?",
        answer:
          "No. Trim Proof can create and check a poster proof, but each printer can set its own trim, bleed, crop-mark, color, PDF/X, stock, finishing, and delivery requirements."
      }
    ]
  },
  {
    slug: "free-poster-maker",
    title: "Free Poster Maker Demo",
    metaDescription:
      "Try a free poster maker demo with watermarked art, 11 x 17 trim, bleed, safe area, vector text, preflight, and paid clean PDF/X export.",
    h1: "Free poster maker demo with a print-ready export path",
    answer:
      "A free poster maker should make the paid boundary clear before you spend time on a real print job. Trim Proof lets you test a watermarked poster proof first, then unlock a clean checked PDF/X-1a export when the file is ready for production. The demo covers poster brief intake, 11 x 17 inch starter trim, bleed, safe area, vector title and event text, crop marks when requested, CMYK-oriented output, and preflight evidence.",
    keywords: [
      "free poster maker",
      "free poster creator",
      "free poster generator",
      "poster maker free",
      "free AI poster generator",
      "AI poster generator",
      "AI poster maker",
      "poster maker with bleed"
    ],
    intent:
      "Use this page when you want to try poster creation for free first, but you still need a clear path to a clean print-ready PDF/X export.",
    checks: [
      "Free watermarked demo account path",
      "11 x 17 inch starter poster brief intake",
      "Vector title, date, URL, QR label, and contact text",
      "Bleed and safe-area review",
      "CMYK-oriented output settings",
      "PDF/X-1a preflight before production download"
    ],
    steps: [
      "Create a free demo account",
      "Describe the poster audience, message, size, required copy, and visual direction",
      "Review the watermarked proof and print guides",
      "Switch to advanced mode when a clean production file is needed",
      "Use an export credit or Pro to download the checked PDF/X-1a file"
    ],
    relatedSlugs: ["poster-maker", "poster-size-guide", "poster-pdf-template"],
    sections: [
      {
        heading: "What is free in the poster demo?",
        body:
          "The free path shows the proof workflow and print checks before checkout. It helps you decide whether the brief, layout, safe area, bleed, vector text, and preflight evidence are suitable for the job, but the demo art stays watermarked."
      },
      {
        heading: "Free watermarked demo versus paid clean export",
        body:
          "Use paid export when the poster proof is for a real print job and you need the clean downloadable PDF/X-1a file, explicit color workflow, crop marks, and delivery evidence."
      }
    ],
    faq: [
      {
        question: "Where can I create a poster for free?",
        answer:
          "You can use many free poster makers for early layouts. Trim Proof lets you test a watermarked poster proof for free after account creation, then requires paid export for a clean production PDF/X download."
      },
      {
        question: "Is the final print-ready poster export free?",
        answer:
          "The demo workflow is free after account creation and uses watermarked art. Clean production PDF/X-1a downloads are unlocked with a paid export credit or Trim Proof Pro."
      },
      {
        question: "Can I make a poster with bleed for free?",
        answer:
          "You can test the poster proof workflow with watermarked art for free. The clean production file with checked bleed, safe area, vector text, crop marks when requested, and PDF/X-1a export is paid."
      },
      {
        question: "Does Trim Proof print the poster?",
        answer:
          "No. Trim Proof creates checked poster PDF proofs and clean production downloads, but it does not sell printing, frames, shipping, paper, or finishing services."
      }
    ]
  },
  {
    slug: "poster-size-guide",
    title: "Poster Size Guide",
    metaDescription:
      "Check poster sizes, dimensions, 11 x 17 starter setup, 18 x 24, 24 x 36, 27 x 40, bleed, safe area, 300 DPI pixels, and print-ready PDF setup.",
    h1: "Poster size guide: dimensions, pixels, bleed, and safe area",
    pageType: "guide",
    answer:
      "Common poster sizes include 11 x 17, 18 x 24, 24 x 36, and 27 x 40 inches. Trim Proof's supported starter poster profile is 11 x 17 inches. At 300 DPI, an 11 x 17 poster is 3300 x 5100 px after trim. With 0.125 inch bleed on every edge, the full-bleed file is 11.25 x 17.25 inches, or 3375 x 5175 px at 300 DPI. Printer specifications still control the accepted size, bleed, safe area, marks, color workflow, and delivery format.",
    keywords: [
      "poster size",
      "poster sizes",
      "poster dimensions",
      "standard poster size",
      "poster size pixels",
      "poster size in pixels",
      "poster bleed size",
      "poster size with bleed"
    ],
    intent:
      "Use this page when choosing a poster document size before adding bleed, safe-area margins, vector text, color settings, crop marks, and a checked print-ready PDF export.",
    checks: [
      "11 x 17 inch Trim Proof starter poster trim profile",
      "Common 11 x 17, 18 x 24, 24 x 36, and 27 x 40 inch poster sizes",
      "3300 x 5100 px trimmed 11 x 17 poster size at 300 DPI",
      "11.25 x 17.25 inch full-bleed file with 0.125 inch bleed",
      "3375 x 5175 px full-bleed size at 300 DPI",
      "0.5 inch safe margin for important poster text",
      "Printer-requested crop marks, PDF/X level, color workflow, and delivery format"
    ],
    steps: [
      "Choose the final trimmed poster size before designing",
      "Confirm whether the printer expects 11 x 17, 18 x 24, 24 x 36, 27 x 40, or another poster format",
      "Use the 11 x 17 starter profile when a checked Trim Proof poster proof is enough for the job",
      "Add 0.125 inch bleed on all sides if artwork reaches the edge",
      "Keep important titles, dates, QR labels, and contact details inside the safe area",
      "Run preflight and compare the proof against the printer's file requirements"
    ],
    relatedSlugs: ["poster-maker", "free-poster-maker", "poster-pdf-template"],
    sections: [
      {
        heading: "Common poster dimensions",
        body:
          "There is no single poster size for every job. Common formats include 11 x 17 inches for small posters, 18 x 24 inches for medium posters, 24 x 36 inches for large posters, and 27 x 40 inches for movie-style posters. The printer, frame, venue, or event requirement should decide the final trim size."
      },
      {
        heading: "11 x 17 poster pixels at 300 DPI",
        body:
          "For raster artwork, multiply inches by 300. An 11 x 17 inch poster is 3300 x 5100 px after trim. With 0.125 inch bleed added to every side, the full-bleed document becomes 11.25 x 17.25 inches, or 3375 x 5175 px."
      },
      {
        heading: "Poster bleed and safe area",
        body:
          "Bleed is extra artwork outside the trim edge so small cutting shifts do not leave white slivers. Trim Proof's current poster profile uses 0.125 inch bleed and a 0.5 inch safe margin around an 11 x 17 inch trim. Important poster titles, dates, QR labels, sponsor names, and contact details should stay inside the safe area."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Trim Proof creates a fresh poster proof from a structured brief, keeps final poster copy in the deterministic PDF layer, applies explicit trim and bleed geometry, and checks the PDF/X export before production download. It does not replace the printer's size chart or guarantee acceptance by every printer."
      }
    ],
    faq: [
      {
        question: "What is a standard poster size?",
        answer:
          "Common poster sizes include 11 x 17, 18 x 24, 24 x 36, and 27 x 40 inches. Trim Proof's supported starter poster profile is 11 x 17 inches."
      },
      {
        question: "Is 24 x 36 a standard poster size?",
        answer:
          "Yes, 24 x 36 inches is a common large poster size. Trim Proof's current starter poster profile is 11 x 17 inches, so confirm the printer's required size before production export."
      },
      {
        question: "Is 18 x 24 a poster size?",
        answer:
          "Yes. 18 x 24 inches is a common medium poster size. Trim Proof's current supported starter poster profile is 11 x 17 inches."
      },
      {
        question: "What pixel size is an 18 x 24 poster?",
        answer:
          "At 300 DPI, an 18 x 24 inch poster is 5400 x 7200 px after trim. Trim Proof's 11 x 17 starter poster is 3300 x 5100 px after trim and 3375 x 5175 px with 0.125 inch bleed."
      },
      {
        question: "Can Trim Proof guarantee a printer will accept my poster?",
        answer:
          "No. Trim Proof can create and check a poster proof, but each printer can set its own trim, bleed, crop-mark, color, PDF/X, stock, finishing, and delivery requirements."
      }
    ]
  },
  {
    slug: "poster-pdf-template",
    title: "Poster Template for Print-Ready PDFs",
    metaDescription:
      "Create a poster template for print-ready PDF proofs with 11 x 17 setup, bleed, safe area, vector text, crop marks, PDF/X, preflight, and paid clean downloads.",
    h1: "Poster template for print-ready PDF proofs",
    answer:
      "A good poster template should do more than look polished on screen. For print, it should define the poster trim size, bleed, safe area, embedded vector text, color workflow, crop marks when requested, PDF/X target, and preflight checks. Trim Proof generates a fresh 11 x 17 starter poster proof from a structured brief instead of distributing static templates, free demo art is watermarked, clean production downloads are paid, and printer specifications still control final acceptance.",
    keywords: [
      "poster template",
      "poster templates",
      "free poster template",
      "free poster templates",
      "poster PDF template",
      "poster template PDF",
      "print ready poster template"
    ],
    intent:
      "Use this page when a poster template needs to become a checked print-ready PDF rather than a screen-only design, static download, or raster preview.",
    checks: [
      "11 x 17 inch starter poster trim profile",
      "0.125 inch bleed on every side when artwork reaches the edge",
      "0.5 inch safe margin for title, date, URL, QR, and sponsor details",
      "Embedded vector text instead of model-painted or flattened poster copy",
      "Crop marks when the printer requests visible cut guides",
      "CMYK-oriented output profile or printer-accepted color workflow",
      "PDF/X-1a preflight for boxes, fonts, image DPI, and output status"
    ],
    steps: [
      "Confirm the printer's poster size, bleed, safe-area, color, and PDF requirements",
      "Write the poster brief with the audience, headline, event details, brand direction, and contact details",
      "Generate the proof from the structured poster profile",
      "Review trim, bleed, safe-area, and crop-mark guides",
      "Keep final poster text as embedded vector type in the PDF",
      "Run preflight and compare the report against the printer's specification",
      "Use advanced mode for the paid production PDF/X export when the proof is ready"
    ],
    relatedSlugs: ["poster-maker", "free-poster-maker", "poster-size-guide"],
    sections: [
      {
        heading: "What a good poster template includes",
        body:
          "A good poster template has the correct trim size, enough bleed for edge-to-edge artwork, safe margins for important copy, readable hierarchy, embedded fonts or vector text, and a production export path. A screen preview is not enough if the finished PDF cannot prove those print requirements."
      },
      {
        heading: "Free template versus print-ready proof",
        body:
          "Free poster template libraries are useful for inspiration, but they can still leave the print handoff uncertain. Trim Proof focuses on the finished proof: explicit trim and bleed geometry, safe-area guidance, vector poster text, color workflow, crop marks when requested, and preflight evidence before production export."
      },
      {
        heading: "Poster template size and bleed",
        body:
          "The supported starter poster profile uses 11 x 17 inch trim. If artwork reaches the cut edge, add 0.125 inch bleed on every side, which creates an 11.25 x 17.25 inch full-bleed file. At 300 DPI, that is 3300 x 5100 px after trim or 3375 x 5175 px with bleed for raster artwork."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Trim Proof creates a fresh poster proof from a plain-English brief, keeps final poster text in the deterministic PDF layer, applies poster geometry, and checks the PDF/X-1a export before production download. It is not a universal template marketplace, print vendor, frame shop, shipping provider, or guarantee of every printer's acceptance."
      }
    ],
    faq: [
      {
        question: "What is a good poster template?",
        answer:
          "A good poster template uses the correct trim size, bleed, safe margins, readable hierarchy, embedded fonts or vector text, and a final PDF setup that matches the printer's requirements."
      },
      {
        question: "Can I make posters for free?",
        answer:
          "You can create a free Trim Proof demo account and test the poster proof workflow. Production PDF/X downloads are unlocked with a paid export credit or Trim Proof Pro."
      },
      {
        question: "Is this a downloadable static poster template?",
        answer:
          "No. Trim Proof generates a fresh poster proof from a structured brief and product profile; it does not distribute one static template file."
      },
      {
        question: "Can Trim Proof create a print-ready poster PDF?",
        answer:
          "Yes. Posters are a supported starter product, and the proof workflow checks bleed, crop marks, vector text, color workflow, PDF/X status, and preflight before paid production export."
      },
      {
        question: "Can Trim Proof guarantee a printer will accept my poster template?",
        answer:
          "No. Trim Proof can create and check a poster proof, but each printer can set its own trim, bleed, crop-mark, color, PDF/X, paper, finishing, and delivery requirements."
      }
    ]
  },
  {
    slug: "brochure-maker",
    title: "Brochure Maker With AI Print-Ready PDF/X",
    metaDescription:
      "Make tri-fold brochures from a brief with 8.5 x 11 setup, panel guides, bleed, vector text, preflight, watermarked demo art, and paid clean PDF/X export.",
    h1: "Brochure maker for checked tri-fold PDF proofs",
    answer:
      "A brochure maker should create more than a screen preview or static template. Trim Proof turns plain-English brochure briefs into checked 8.5 x 11 inch landscape tri-fold PDF proofs, keeps final panel headlines, offer copy, URLs, QR labels, and contact details in the deterministic vector layer, and checks bleed, safe area, fold-panel guides, crop marks, color workflow, and PDF/X-1a status before production download. Free demo art is watermarked; clean production PDF/X-1a downloads require a paid export credit or Pro subscription, and printer specifications still control final acceptance.",
    keywords: [
      "brochure maker",
      "brochure creator",
      "brochure generator",
      "online brochure maker",
      "AI brochure maker",
      "AI brochure generator",
      "tri fold brochure maker",
      "trifold brochure maker",
      "print ready brochure maker"
    ],
    intent:
      "Use this page when a brochure maker workflow needs a print-production path for tri-fold panel setup, bleed, safe margins, vector text, PDF/X, and preflight instead of only a visual template.",
    checks: [
      "8.5 x 11 inch landscape tri-fold brochure starter profile",
      "0.125 inch bleed when artwork reaches the edge",
      "Panel and fold-guide review before production export",
      "Safe-area review for panel headlines, offers, URLs, QR labels, and contact details",
      "Vector brochure copy instead of model-painted text",
      "Crop marks when requested",
      "PDF/X-1a preflight report before download"
    ],
    steps: [
      "Describe the brochure audience, offer, panels, required copy, and visual direction",
      "Generate or place creative art separately from final brochure text",
      "Keep panel headlines, body copy, URLs, QR labels, and contact details in vector type",
      "Review trim, bleed, safe area, panel guides, and crop marks",
      "Check the watermarked demo proof before paying for a clean file",
      "Download the checked PDF/X-1a file when preflight passes"
    ],
    relatedSlugs: ["free-brochure-maker", "tri-fold-brochure-template", "brochure-size-guide"],
    sections: [
      {
        heading: "What a brochure maker needs for print",
        body:
          "Tri-fold brochures are folded, so the proof has to protect panel copy, calls to action, QR labels, maps, addresses, and contact details from trim and fold areas. A print-ready brochure maker should keep trim, bleed, safe area, panel guides, crop marks, final text, and preflight status visible before the file is sent."
      },
      {
        heading: "AI brief to checked brochure proof",
        body:
          "Image models can help with background art and layout direction, but final brochure copy should not rely on model-painted lettering. Trim Proof separates creative assets from the deterministic PDF layer so text remains embedded vector type and the proof can be checked for fold-panel layout, bleed, crop marks, color workflow, and PDF/X-1a status."
      },
      {
        heading: "Free brochure maker versus paid clean export",
        body:
          "The free demo is for testing the workflow and reviewing a watermarked brochure proof before checkout. Paid export credits and Pro subscriptions unlock clean production-oriented PDF/X downloads when the file needs to go to a printer."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Adobe Express, Canva, Venngage, Microsoft Word, Template.net, MyCreativeShop, Figma, Piktochart, and print-ordering sites can be useful for editable design templates. Trim Proof focuses on generating and checking the print handoff file; it does not sell printed brochures, distribute a Word template, or replace printer-specific folding requirements."
      }
    ],
    faq: [
      {
        question: "What is the best program to make brochures?",
        answer:
          "The best brochure tool depends on whether you need editable design templates, a printed-brochure order, or a checked print handoff. Trim Proof is for the handoff: a watermarked demo proof first, then a paid clean PDF/X export when the brochure is ready for print."
      },
      {
        question: "Can ChatGPT make a brochure?",
        answer:
          "ChatGPT can help write brochure copy or describe a design direction, but it does not by itself create a verified print-ready PDF/X file with bleed, panel guides, embedded vector text, color workflow, and preflight."
      },
      {
        question: "Can Trim Proof make a tri-fold brochure PDF with bleed?",
        answer:
          "Yes. Brochures are a supported starter product, and Trim Proof can create checked 8.5 x 11 inch landscape tri-fold brochure proofs with 0.125 inch bleed, panel guides, vector text, crop marks when requested, and PDF/X-1a preflight."
      },
      {
        question: "Is Trim Proof a brochure printing service?",
        answer:
          "No. Trim Proof creates checked brochure PDF proofs and production downloads, but it does not sell printed brochures, paper, folding, finishing, shipping, or print-shop services."
      },
      {
        question: "Can Trim Proof guarantee a printer will accept my brochure?",
        answer:
          "No. Trim Proof can create and check a brochure proof, but each printer can set its own trim, bleed, fold panel, crop-mark, color, PDF/X, paper, folding, finishing, and delivery requirements."
      }
    ]
  },
  {
    slug: "free-brochure-maker",
    title: "Free Brochure Maker Demo",
    metaDescription:
      "Try a free brochure maker demo with watermarked art, tri-fold panel guides, bleed, vector text, preflight, and paid clean PDF/X export.",
    h1: "Free brochure maker demo with a print-ready export path",
    answer:
      "A free brochure maker should make the paid boundary clear before you spend time on a real print job. Trim Proof lets you test a watermarked 8.5 x 11 tri-fold brochure proof first, then unlock a clean checked PDF/X-1a export when the file is ready for production. The demo covers brochure brief intake, panel guides, bleed, safe area, vector text, crop marks when requested, CMYK-oriented output, and preflight evidence.",
    keywords: [
      "free brochure maker",
      "brochure maker free",
      "free brochure creator",
      "free brochure generator",
      "free AI brochure maker",
      "AI brochure maker",
      "tri fold brochure maker",
      "brochure maker with bleed"
    ],
    intent:
      "Use this page when you want to try brochure creation for free first, but you still need a clear path to a clean print-ready PDF/X export.",
    checks: [
      "Free watermarked demo account path",
      "8.5 x 11 inch tri-fold brochure brief intake",
      "Vector panel headline, body, URL, QR label, and contact text",
      "Bleed, safe-area, and panel-guide review",
      "CMYK-oriented output settings",
      "PDF/X-1a preflight before production download"
    ],
    steps: [
      "Create a free demo account",
      "Describe the brochure audience, offer, panel copy, size, and visual direction",
      "Review the watermarked proof and print guides",
      "Switch to advanced mode when a clean production file is needed",
      "Use an export credit or Pro to download the checked PDF/X-1a file"
    ],
    relatedSlugs: ["brochure-maker", "tri-fold-brochure-template", "brochure-size-guide"],
    sections: [
      {
        heading: "What is free in the brochure demo?",
        body:
          "The free path shows the proof workflow and print checks before checkout. It helps you decide whether the brief, panel layout, safe area, bleed, vector text, and preflight evidence are suitable for the job, but the demo art stays watermarked."
      },
      {
        heading: "Free watermarked demo versus paid clean export",
        body:
          "Use paid export when the brochure proof is for a real print job and you need the clean downloadable PDF/X-1a file, explicit color workflow, crop marks, panel guides, and delivery evidence."
      }
    ],
    faq: [
      {
        question: "How can I make a brochure for free?",
        answer:
          "You can use many free brochure makers for early layouts. Trim Proof lets you test a watermarked brochure proof for free after account creation, then requires paid export for a clean production PDF/X download."
      },
      {
        question: "Is the final print-ready brochure export free?",
        answer:
          "The demo workflow is free after account creation and uses watermarked art. Clean production PDF/X-1a downloads are unlocked with a paid export credit or Trim Proof Pro."
      },
      {
        question: "Can I make a tri-fold brochure with bleed for free?",
        answer:
          "You can test the tri-fold brochure proof workflow with watermarked art for free. The clean production file with checked bleed, safe area, panel guides, vector text, crop marks when requested, and PDF/X-1a export is paid."
      },
      {
        question: "Does Trim Proof print or fold the brochure?",
        answer:
          "No. Trim Proof creates checked brochure PDF proofs and clean production downloads, but it does not sell printing, folding, paper, shipping, or finishing services."
      }
    ]
  },
  {
    slug: "tri-fold-brochure-template",
    title: "Tri-Fold Brochure Template for Print-Ready PDFs (8.5 x 11 & 12 x 9 Panels)",
    metaDescription:
      "Create a tri-fold brochure template proof with 8.5 x 11 setup (3.6875 / 3.6875 / 3.625 in fold-in panels), 12 x 9 reference dimensions, 0.125 in bleed, vector text, and PDF/X-1a preflight.",
    h1: "Tri-fold brochure template for print-ready PDF proofs",
    answer:
      "A good tri-fold brochure template should do more than open in Word or look polished on screen. For commercial print, a standard 8.5 x 11 inch US Letter tri-fold is designed flat at 11.0 x 8.5 inches landscape (11.25 x 8.75 inches / 3375 x 2625 px at 300 DPI with 0.125 inch bleed) using roll-fold panel compensation of 3.6875 in (front cover), 3.6875 in (back panel), and a slightly narrower 3.625 in (3-5/8 in) inner fold-in flap so the tucked panel closes flat without buckling—while an oversized 12 x 9 inch tri-fold (12.25 x 9.25 inches with bleed) folds into three ~4 x 9 inch rack-size panels (4.03125 / 4.03125 / 3.9375 in roll-fold or 4.0 / 4.0 / 4.0 in Z-fold). Trim Proof generates a fresh 11 x 8.5 inch brochure PDF proof from a structured brief instead of distributing one static downloadable template, free demo art is watermarked, clean production downloads are paid, and printer specifications still control final acceptance.",
    keywords: [
      "brochure template",
      "brochure templates",
      "tri fold brochure template",
      "tri fold brochure templates",
      "trifold brochure template",
      "trifold brochure templates",
      "blank tri fold brochure template",
      "trifold brochure template pdf",
      "tri fold brochure 8.5 x 11 template",
      "12 x 9 brochure template",
      "free brochure template",
      "free tri fold brochure template",
      "brochure template PDF",
      "brochure PDF template",
      "tri fold brochure template word"
    ],
    intent:
      "Use this page when a brochure template needs to become a checked print-ready PDF with accurate fold-in panel widths, 0.125 in bleed, and embedded vector copy rather than a screen-only document, Word-only template, static download, or raster preview.",
    checks: [
      "8.5 x 11 inch landscape tri-fold brochure starter profile",
      "Roll-fold panel width compensation (3.6875 in / 3.6875 in / 3.625 in fold-in flap on 11 x 8.5 flat sheets)",
      "0.125 inch bleed on every side when artwork reaches the edge",
      "Panel guides and fold-safe placement for text and logos",
      "Embedded vector text instead of model-painted or flattened brochure copy",
      "Crop marks when the printer requests visible cut guides",
      "CMYK-oriented output profile or printer-accepted color workflow",
      "PDF/X-1a preflight for boxes, fonts, image DPI, and output status"
    ],
    steps: [
      "Confirm the printer's brochure size, fold style (roll-fold vs Z-fold), bleed, panel widths, color, and PDF requirements",
      "Write the brochure brief with panel copy, headline, offer, brand direction, and contact details",
      "Generate the proof from the structured tri-fold brochure profile",
      "Review trim, bleed, panel, safe-area, and crop-mark guides",
      "Keep final brochure text as embedded vector type in the PDF",
      "Run preflight and compare the report against the printer's specification",
      "Use advanced mode for the paid production PDF/X export when the proof is ready"
    ],
    relatedSlugs: ["brochure-maker", "free-brochure-maker", "brochure-size-guide", "rack-card-size-and-bleed-guide"],
    specTable: {
      caption: "Tri-Fold Brochure Template Dimensions & Roll-Fold Panel Compensation (300 DPI + Bleed)",
      headers: ["Tri-Fold Format", "Flat Trim Size", "Full-Bleed PDF Size", "300 DPI Pixels", "Roll-Fold Panel Widths (Outer / Back / Tuck-In)", "Trim Proof Support"],
      rows: [
        ["US Letter Tri-Fold (8.5 x 11)", "11.00 x 8.50 in", "11.25 x 8.75 in (+0.125 in)", "3375 x 2625 px", "3.6875 in / 3.6875 in / 3.625 in", "Supported (`brochure` starter profile)"],
        ["US Letter Z-Fold (Accordion)", "11.00 x 8.50 in", "11.25 x 8.75 in (+0.125 in)", "3375 x 2625 px", "3.667 in / 3.667 in / 3.667 in (equal)", "Supported (`11 x 8.5` flat canvas)"],
        ["Oversized Rack Tri-Fold (12 x 9)", "12.00 x 9.00 in", "12.25 x 9.25 in (+0.125 in)", "3675 x 2775 px", "4.03125 in / 4.03125 in / 3.9375 in (or 4/4/4 Z-fold)", "Reference spec (use printer 12 x 9 template)"],
        ["US Legal Tri-Fold (8.5 x 14)", "14.00 x 8.50 in", "14.25 x 8.75 in (+0.125 in)", "4275 x 2625 px", "4.6875 in / 4.6875 in / 4.625 in", "Reference spec (use printer 14 x 8.5 template)"],
        ["International A4 Tri-Fold (DL Fit)", "297 x 210 mm", "303 x 216 mm (+3 mm)", "3579 x 2551 px", "100 mm / 100 mm / 97 mm", "Reference spec (use printer A4 template)"]
      ]
    },
    sections: [
      {
        heading: "Why an 8.5 x 11 tri-fold uses 3.6875 / 3.6875 / 3.625 inch panels (and 12 x 9 panel math)",
        body:
          "Dividing an 11-inch sheet into three identical 3.667-inch panels works for an accordion Z-fold, but causes a classic letter/roll-fold brochure to telescope or buckle when the inside right flap tucks under the front cover. Commercial binderies make the two outer panels 3.6875 inches (3-11/16 in) wide and shave the inner tuck-in panel by 1/16 inch to 3.625 inches (3-5/8 in), totaling 11.000 inches. Similarly, an oversized 12 x 9 inch tri-fold brochure (12.25 x 9.25 in with 0.125 in bleed, folding down to fit standard 4 x 9 display racks) typically uses 4.03125 in / 4.03125 in / 3.9375 in panels for a roll-fold or three equal 4.00 in panels for a Z-fold—always verify your bindery's exact fold guide and keep text at least 0.125–0.25 in clear of every score line."
      },
      {
        heading: "Free template versus print-ready proof",
        body:
          "Free brochure template libraries for Word, Google Docs, Canva, Adobe Express, Pinterest, and vector sites can help with layout inspiration, but they can still leave the print handoff uncertain. Trim Proof focuses on the finished proof: explicit trim and bleed geometry, panel guides, safe-area guidance, vector brochure text, color workflow, crop marks when requested, and preflight evidence before production export."
      },
      {
        heading: "Tri-fold brochure template size and bleed",
        body:
          "The supported starter brochure profile uses 11 x 8.5 inch landscape trim for a US letter tri-fold. If artwork reaches the cut edge, add 0.125 inch bleed on every side, which creates an 11.25 x 8.75 inch full-bleed file. At 300 DPI, that is 3300 x 2550 px after trim or 3375 x 2625 px with bleed for raster artwork."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Trim Proof creates a fresh brochure proof from a plain-English brief, keeps final brochure text in the deterministic PDF layer, applies brochure geometry, and checks the PDF/X-1a export before production download. It is not a universal template marketplace, Microsoft Word replacement, print vendor, folding service, or guarantee of every printer's acceptance."
      }
    ],
    faq: [
      {
        question: "What are the exact panel widths for an 8.5 x 11 tri-fold brochure template?",
        answer:
          "For a standard 11 x 8.5 inch landscape roll-fold (letter-fold) brochure, most commercial printers size the outside front cover at 3.6875 inches (3-11/16 in), the center back panel at 3.6875 inches, and the inner fold-in flap at 3.625 inches (3-5/8 in) so it tucks cleanly inside the fold without buckling. On the inside spread (left to right), the order reverses: 3.6875 in left, 3.6875 in center, and 3.625 in right fold-in panel. Always keep text at least 0.125–0.25 inches away from both fold lines."
      },
      {
        question: "What are the dimensions and panels for a 12 x 9 tri-fold brochure template?",
        answer:
          "A 12 x 9 inch tri-fold brochure measures 12.0 x 9.0 inches flat (12.25 x 9.25 inches or 3675 x 2775 px at 300 DPI with 0.125 inch bleed) and folds down to approximately 4 x 9 inches so it fits standard rack pockets and #10 envelopes. Roll-fold templates typically use two ~4.03125 inch outer panels and one ~3.9375 inch inner tuck-in panel (or three equal 4.00 inch panels for a Z-fold). Trim Proof's starter brochure generator currently outputs 11 x 8.5 inch US Letter tri-fold proofs; use your printer's 12 x 9 fold template when ordering oversized 12 x 9 runs."
      },
      {
        question: "Does Word have a tri-fold brochure template?",
        answer:
          "Yes, Microsoft Word has brochure templates and can be useful for editable office layouts. Trim Proof focuses on generated print-ready PDF/X proof output, so Word templates remain a separate document workflow."
      },
      {
        question: "Where can I find a trifold brochure template?",
        answer:
          "Many design tools and template libraries offer trifold brochure templates. Trim Proof is different: it generates a checked brochure proof from a brief, watermarks free demo art, and unlocks clean production PDF/X downloads through paid export."
      },
      {
        question: "How do you layout a trifold brochure?",
        answer:
          "Start with the folded reading order, front cover, inside panels, call to action, contact details, final flat size, bleed, and fold-safe margins. Then check the exported PDF against the printer's panel and fold requirements."
      },
      {
        question: "Is this a downloadable static brochure template?",
        answer:
          "No. Trim Proof generates a fresh brochure proof from a structured brief and product profile; it does not distribute one static template file."
      },
      {
        question: "Can Trim Proof guarantee a printer will accept my brochure template?",
        answer:
          "No. Trim Proof can create and check a brochure proof, but each printer can set its own size, panel, fold, bleed, crop-mark, color, PDF/X, paper, and delivery requirements."
      }
    ]
  },
  {
    slug: "brochure-size-guide",
    title: "Brochure Size Guide",
    metaDescription:
      "Check brochure sizes, tri-fold dimensions, 8.5 x 11 setup, bleed, panel guides, 300 DPI pixels, safe margins, and print-ready PDF setup.",
    h1: "Brochure size guide: tri-fold dimensions, bleed, and panels",
    pageType: "guide",
    answer:
      "A common US tri-fold brochure starts as an 8.5 x 11 inch sheet set up in landscape orientation, or 11 x 8.5 inches flat before folding. At 300 DPI, that flat brochure is 3300 x 2550 px after trim. With 0.125 inch bleed on every edge, the full-bleed file is 11.25 x 8.75 inches, or 3375 x 2625 px at 300 DPI. Fold-panel sizes and inner-panel adjustments can vary by printer, so printer specifications still control final panel widths, bleed, safe area, marks, color workflow, and delivery format.",
    keywords: [
      "brochure size",
      "standard brochure size",
      "brochure dimensions",
      "brochure size pixels",
      "tri fold brochure size",
      "trifold brochure size",
      "tri fold brochure dimensions",
      "brochure bleed size"
    ],
    intent:
      "Use this page when choosing a brochure document size before setting up panels, bleed, fold-safe margins, vector text, color settings, crop marks, and a checked print-ready PDF export.",
    checks: [
      "11 x 8.5 inch flat Trim Proof starter brochure profile",
      "Common 8.5 x 11 letter tri-fold and 8.5 x 14 legal tri-fold references",
      "3300 x 2550 px trimmed letter tri-fold size at 300 DPI",
      "11.25 x 8.75 inch full-bleed file with 0.125 inch bleed",
      "3375 x 2625 px full-bleed size at 300 DPI",
      "0.25 inch safe margin plus fold-panel awareness for important text",
      "Printer-requested fold panel widths, crop marks, PDF/X level, color workflow, and delivery format"
    ],
    steps: [
      "Choose the final flat brochure size before designing",
      "Confirm whether the printer expects letter tri-fold, legal tri-fold, A4 tri-fold, or another format",
      "Use the 11 x 8.5 starter profile when a checked Trim Proof tri-fold proof is enough for the job",
      "Add 0.125 inch bleed on all sides if artwork reaches the edge",
      "Keep important panel headlines, logos, QR labels, and contact details inside the safe and fold-aware areas",
      "Run preflight and compare the proof against the printer's file requirements"
    ],
    relatedSlugs: ["brochure-maker", "free-brochure-maker", "tri-fold-brochure-template"],
    specTable: {
      caption: "Standard Commercial Brochure Sizes, Full-Bleed Dimensions & Folded Widths (300 DPI)",
      headers: ["Brochure Format", "Flat Trim Size", "Folded Size (Approx.)", "Full-Bleed PDF (+0.125 in / 3 mm)", "300 DPI Full-Bleed Pixels", "Trim Proof Support"],
      rows: [
        ["US Letter Tri-Fold (8.5 x 11)", "11.00 x 8.50 in", "~3.69 x 8.50 in", "11.25 x 8.75 in", "3375 x 2625 px", "Supported (`brochure` profile)"],
        ["Oversized Tri-Fold (12 x 9)", "12.00 x 9.00 in", "~4.00 x 9.00 in (rack fit)", "12.25 x 9.25 in", "3675 x 2775 px", "Reference spec (vendor template)"],
        ["US Legal Tri-Fold (8.5 x 14)", "14.00 x 8.50 in", "~4.69 x 8.50 in (3-panel)", "14.25 x 8.75 in", "4275 x 2625 px", "Reference spec (vendor template)"],
        ["Tabloid Bi-Fold / Tri-Fold (11 x 17)", "17.00 x 11.00 in", "8.5 x 11 in (bi) / ~5.69 x 11 in (tri)", "17.25 x 11.25 in", "5175 x 3375 px", "Reference spec (vendor template)"],
        ["International A4 Tri-Fold", "297 x 210 mm", "99–100 x 210 mm (DL)", "303 x 216 mm (+3 mm)", "3579 x 2551 px", "Reference spec (vendor template)"]
      ]
    },
    sections: [
      {
        heading: "Common brochure dimensions",
        body:
          "A common US tri-fold brochure uses a letter-size sheet: 8.5 x 11 inches, set up as 11 x 8.5 inches in landscape orientation before folding. Other brochure formats include 8.5 x 14 inch legal tri-folds, 11 x 17 inch larger brochures, and A4 or A3 international formats. Match the size to the printer and fold requirement before designing."
      },
      {
        heading: "Tri-fold brochure pixels at 300 DPI",
        body:
          "For raster artwork, multiply inches by 300. An 11 x 8.5 inch flat tri-fold brochure is 3300 x 2550 px after trim. With 0.125 inch bleed added to every side, the full-bleed document becomes 11.25 x 8.75 inches, or 3375 x 2625 px."
      },
      {
        heading: "Brochure bleed, panels, and safe area",
        body:
          "Bleed is extra artwork outside the trim edge so small cutting shifts do not leave white slivers. Trim Proof's current brochure profile uses 0.125 inch bleed and a 0.25 inch safe margin around an 11 x 8.5 inch trim. Important panel headlines, logos, QR labels, addresses, and contact details should stay inside safe and fold-aware areas because folded panel widths can vary by printer."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Trim Proof creates a fresh brochure proof from a structured brief, keeps final brochure copy in the deterministic PDF layer, applies explicit trim and bleed geometry, shows panel guides, and checks the PDF/X export before production download. It does not replace the printer's fold template or guarantee acceptance by every printer."
      }
    ],
    faq: [
      {
        question: "What size is a tri-fold brochure?",
        answer:
          "A common US tri-fold brochure starts as an 8.5 x 11 inch sheet, set up as 11 x 8.5 inches in landscape orientation before folding. Printers can also offer legal, tabloid, A4, and other brochure sizes."
      },
      {
        question: "What is a good size for a brochure?",
        answer:
          "Letter-size tri-fold brochures are common for general marketing. Larger brochures can give more space for menus, product lines, or detailed service information, but the printer's available sizes and fold templates should decide the final setup."
      },
      {
        question: "Is a brochure A4 size?",
        answer:
          "Many international brochure workflows use A4, while US brochure workflows often use letter size. Trim Proof's current starter brochure profile is 11 x 8.5 inches flat for a US letter tri-fold proof."
      },
      {
        question: "What size is a brochure with bleed?",
        answer:
          "With 0.125 inch bleed on every edge, add 0.25 inch to the total width and height. An 11 x 8.5 inch flat tri-fold brochure becomes an 11.25 x 8.75 inch full-bleed file."
      },
      {
        question: "Can Trim Proof guarantee a printer will accept my brochure?",
        answer:
          "No. Trim Proof can create and check a brochure proof, but each printer can set its own size, panel, fold, bleed, crop-mark, color, PDF/X, paper, finishing, and delivery requirements."
      }
    ]
  },
  {
    slug: "postcard-pdf-template",
    title: "Postcard Template for Print-Ready PDFs",
    metaDescription:
      "Create a postcard template for print-ready PDF proofs with 4 x 6 setup, bleed, crop marks, vector text, PDF/X, preflight, and paid clean downloads.",
    h1: "Postcard template for print-ready PDF proofs",
    answer:
      "A good postcard template should define the postcard trim size, 0.125 inch bleed, safe area, optional mailing or address zone, crop marks, embedded vector text, print color workflow, and PDF/X target before the file is sent. Trim Proof is not a static downloadable template marketplace; it generates a fresh postcard PDF proof from a brief, checks it with preflight, watermarks free demo art, and unlocks clean production PDF/X downloads through a paid export credit or Pro subscription. USPS and printer specifications still control final acceptance.",
    keywords: [
      "postcard template",
      "postcard templates",
      "free postcard template",
      "4x6 postcard template",
      "business postcard template",
      "direct mail postcard template",
      "postcard PDF template",
      "postcard template PDF",
      "print ready postcard template"
    ],
    intent: "Use this page when a postcard design needs to move from a marketing brief to a structured print PDF with visible production guides.",
    checks: [
      "4 x 6 or selected postcard trim profile",
      "0.125 inch bleed on every side when artwork reaches the edge",
      "Safe-area and optional mailing or address-zone placement",
      "Crop marks when requested",
      "Vector headline, offer, address, and contact text",
      "CMYK-oriented output profile",
      "PDF/X-1a preflight"
    ],
    steps: [
      "Confirm printer, USPS, or direct-mail specifications before final export",
      "Describe the postcard offer, audience, size, front, back, and mailing needs",
      "Generate a postcard proof from the structured brief",
      "Review trim, bleed, safe-area, crop-mark, and mailing-zone guides",
      "Keep final offer, address, and contact copy in vector text",
      "Run preflight before using paid clean PDF/X export"
    ],
    relatedSlugs: ["postcard-maker", "free-postcard-maker", "postcard-size-guide"],
    sections: [
      {
        heading: "What a good postcard template includes",
        body:
          "Postcards often use full-bleed color, large headlines, offers, QR codes, addresses, and disclaimers near the edge. A print-ready postcard template keeps the trimmed size, bleed, safe area, crop marks, and final text explicit so the file is easier to inspect before print or mail production."
      },
      {
        heading: "Free template versus print-ready proof",
        body:
          "Free postcard templates from Word, Canva, Adobe Express, Avery, or printer sites can be useful for design inspiration. Trim Proof's wedge is different: it generates a checked proof instead of a static downloadable template, keeps demo art watermarked until payment, and reserves clean production PDF/X download for paid export or Pro access."
      },
      {
        heading: "Postcard template size, bleed, and mailing area",
        body:
          "A common 4 x 6 postcard trims to 6 x 4 inches in landscape format. With 0.125 inch bleed on every edge, the full-bleed file is 6.25 x 4.25 inches, or 1875 x 1275 px at 300 DPI. Other formats such as 4.25 x 6, 5 x 7, 6 x 9, and 6 x 11 can have different mailing, indicia, address, paper, and printer requirements."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Trim Proof is not a universal template marketplace or a USPS approval service. It is a proof generator for supported starter products, including postcards, that helps turn a brief into a preflighted PDF with trim, bleed, crop marks, vector text, color workflow, and PDF/X evidence."
      }
    ],
    faq: [
      {
        question: "Does Word have a postcard template?",
        answer:
          "Yes. Microsoft Word and other design tools offer postcard templates, but a generic document template may not include the exact bleed, crop marks, PDF/X target, color workflow, safe area, or mailing-zone setup requested by a printer or direct-mail vendor."
      },
      {
        question: "How can I make my own postcards?",
        answer:
          "Start with the postcard size, printer or mailing requirements, offer copy, and any image or brand direction. Trim Proof can then generate a postcard proof with production guides, vector text, and preflight checks before a paid clean PDF/X export."
      },
      {
        question: "Can I make postcards for free?",
        answer:
          "You can use free templates for early layout ideas, and Trim Proof's free demo can show a watermarked postcard proof. Clean production PDF/X downloads require a paid export credit or Trim Proof Pro subscription."
      },
      {
        question: "Is this a downloadable static postcard template?",
        answer:
          "No. Trim Proof generates a proof from a brief and product profile and does not distribute one static template file."
      },
      {
        question: "Are postcards 4 x 6 or 5 x 7?",
        answer:
          "Both are common. A 4 x 6 postcard is a common small format, while 5 x 7, 6 x 9, and 6 x 11 postcards are also widely used. Final size, bleed, address area, paper, and mailing rules should be checked against the printer or mailing provider."
      },
      {
        question: "Can Trim Proof guarantee USPS or printer acceptance?",
        answer:
          "No. Trim Proof can create and check a postcard proof, but USPS, direct-mail vendors, and printers can set their own size, paper, address-zone, barcode, bleed, crop-mark, color, PDF/X, and delivery requirements."
      }
    ]
  },
  {
    slug: "postcard-maker",
    title: "Postcard Maker for Print-Ready PDF/X",
    metaDescription:
      "Make postcard designs from a brief with bleed, safe area, vector text, crop marks, preflight, watermarked free demo art, and paid clean PDF/X export.",
    h1: "Postcard maker for checked print-ready PDF proofs",
    answer:
      "A postcard maker should do more than create a screen preview or send you straight to a print order. Trim Proof turns plain-English postcard briefs into checked PDF proofs, keeps final offer, address, QR, and contact text in the deterministic vector layer, and checks bleed, safe area, crop marks, color workflow, and PDF/X-1a status before production download. Free demo art is watermarked; clean production PDF/X-1a downloads require a paid export credit or Pro subscription, and USPS, direct-mail vendor, and printer specifications still control final acceptance.",
    keywords: [
      "postcard design",
      "postcard designer",
      "postcard maker",
      "postcard creator",
      "online postcard maker",
      "postcard maker online",
      "postcard generator online",
      "postcard generator",
      "AI postcard generator",
      "business postcard maker",
      "print ready postcard maker"
    ],
    intent:
      "Use this page when a postcard design or maker workflow needs a print-production path for trim, bleed, mailing area, vector text, PDF/X, and preflight instead of only a visual template.",
    checks: [
      "Postcard trim profile such as 4 x 6, 5 x 7, 6 x 9, or selected printer size",
      "0.125 inch bleed when artwork reaches the edge",
      "Safe-area review for offers, QR codes, addresses, mailing zones, and contact details",
      "Vector headline, offer, address, and contact text",
      "Creative asset slots separate from final text",
      "Crop marks when requested",
      "PDF/X-1a preflight report before download"
    ],
    steps: [
      "Describe the postcard audience, offer, front, back, size, and mailing needs",
      "Generate or place creative art separately from final postcard text",
      "Keep headlines, offers, disclaimers, addresses, QR labels, URLs, and contact details in vector type",
      "Review trim, bleed, safe area, crop marks, and mailing-zone guidance",
      "Check the watermarked demo proof before paying for a clean file",
      "Download the checked PDF/X-1a file when preflight passes"
    ],
    relatedSlugs: ["free-postcard-maker", "postcard-size-guide", "postcard-pdf-template"],
    sections: [
      {
        heading: "What a postcard maker needs for print",
        body:
          "Postcards often combine full-bleed art, offers, QR codes, addresses, coupons, disclaimers, and direct-mail requirements. A print-ready postcard maker should keep trim, bleed, safe area, mailing or address zones, crop marks, final text, and preflight status visible before the file is sent."
      },
      {
        heading: "Postcard design to checked proof",
        body:
          "Design tools can help with editable layouts and visual direction, but the production file still has to prove its geometry and text. Trim Proof separates creative assets from the deterministic PDF layer so final postcard copy remains embedded vector type and the proof can be checked for bleed, crop marks, color workflow, and PDF/X-1a status."
      },
      {
        heading: "Free postcard maker versus paid clean export",
        body:
          "The free demo is for testing the workflow and reviewing a watermarked postcard proof before checkout. Paid export credits and Pro subscriptions unlock clean production-oriented PDF/X downloads when the file needs to go to a printer or direct-mail vendor."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Canva, Adobe Express, Walgreens, Vistaprint, Jukebox Print, Avery, MyPostcard, MyCreativeShop, Design.com, Kittl, and MOO can be useful for design or print-ordering workflows. Trim Proof focuses on generating and checking the print handoff file; it does not sell printed postcards, mail postcards, or replace USPS, printer, or direct-mail vendor requirements."
      }
    ],
    faq: [
      {
        question: "What is the best free postcard maker?",
        answer:
          "The best free postcard maker depends on whether you need a design preview, a printed-card order, or a print handoff file. Trim Proof's free demo shows a watermarked postcard proof and print checks, while clean production PDF/X downloads require a paid export credit or Trim Proof Pro."
      },
      {
        question: "How do I make my own postcards?",
        answer:
          "Start with the postcard size, audience, offer, front/back copy, mailing needs, and printer or direct-mail requirements. Trim Proof can turn that brief into a checked postcard proof with bleed, safe-area guidance, vector text, crop marks when requested, and preflight evidence."
      },
      {
        question: "Can Trim Proof make a 4 x 6 postcard PDF with bleed?",
        answer:
          "Yes. Postcards are supported starter products, and Trim Proof can create checked postcard proofs with trim, 0.125 inch bleed when artwork reaches the edge, safe-area guidance, crop marks when requested, vector text, and PDF/X-1a preflight."
      },
      {
        question: "Is Trim Proof a postcard printing service?",
        answer:
          "No. Trim Proof creates checked postcard PDF proofs and production downloads, but it does not sell printed postcards, paper, finishing, postage, mailing, or print-shop services."
      },
      {
        question: "Can Trim Proof guarantee USPS or printer acceptance?",
        answer:
          "No. Trim Proof can create and check a postcard proof, but USPS, direct-mail vendors, and printers can set their own size, paper, address-zone, barcode, bleed, crop-mark, color, PDF/X, and delivery requirements."
      }
    ]
  },
  {
    slug: "free-postcard-maker",
    title: "Free Postcard Maker Demo",
    metaDescription:
      "Try a free postcard maker demo with watermarked art, bleed, mailing-zone guidance, vector text, preflight, and paid clean PDF/X export.",
    h1: "Free postcard maker demo with a print-ready export path",
    answer:
      "A free postcard maker should make the paid boundary clear before you spend time on a real print or direct-mail job. Trim Proof lets you test a watermarked postcard proof first, then unlock a clean checked PDF/X-1a export when the file is ready for production. The demo covers postcard brief intake, trim, bleed, safe area, optional mailing-zone guidance, vector text, crop marks when requested, CMYK-oriented output, and preflight evidence.",
    keywords: [
      "free postcard maker",
      "free postcard creator",
      "free postcard generator",
      "postcard maker free",
      "free AI postcard generator",
      "AI postcard generator",
      "postcard maker with bleed",
      "print ready postcard maker"
    ],
    intent:
      "Use this page when you want to try postcard creation for free first, but you still need a clear path to a clean print-ready PDF/X export.",
    checks: [
      "Free watermarked demo account path",
      "Postcard brief intake for front, back, offer, and mailing needs",
      "Vector headline, offer, address, and contact text",
      "Bleed, safe-area, and optional mailing-zone review",
      "CMYK-oriented output settings",
      "PDF/X-1a preflight before production download"
    ],
    steps: [
      "Create a free demo account",
      "Describe the postcard offer, audience, size, front, back, and mailing needs",
      "Review the watermarked proof and print guides",
      "Switch to advanced mode when a clean production file is needed",
      "Use an export credit or Pro to download the checked PDF/X-1a file"
    ],
    relatedSlugs: ["postcard-maker", "postcard-size-guide", "postcard-pdf-template"],
    sections: [
      {
        heading: "What is free in the postcard demo?",
        body:
          "The free path shows the proof workflow and print checks before checkout. It helps you decide whether the brief, layout, safe area, bleed, mailing-zone guidance, vector text, and preflight evidence are suitable for the job, but the demo art stays watermarked."
      },
      {
        heading: "Free watermarked demo versus paid clean export",
        body:
          "Use paid export when the proof is for a real print or direct-mail job and you need the clean downloadable PDF/X-1a file, explicit color workflow, crop marks, and delivery evidence."
      }
    ],
    faq: [
      {
        question: "Where can I create a postcard for free?",
        answer:
          "You can use many free postcard makers for early layouts. Trim Proof lets you test a watermarked postcard proof for free after account creation, then requires paid export for a clean production PDF/X download."
      },
      {
        question: "Is the final print-ready postcard export free?",
        answer:
          "The demo workflow is free after account creation and uses watermarked art. Clean production PDF/X-1a downloads are unlocked with a paid export credit or Trim Proof Pro."
      },
      {
        question: "Can I make a postcard with bleed for free?",
        answer:
          "You can test the postcard proof workflow with watermarked art for free. The clean production file with checked bleed, safe area, vector text, crop marks when requested, and PDF/X-1a export is paid."
      },
      {
        question: "Does Trim Proof mail or print the postcards?",
        answer:
          "No. Trim Proof creates checked postcard PDF proofs and clean production downloads, but it does not sell printing, postage, addressing, mailing, paper, or finishing services."
      }
    ]
  },
  {
    slug: "postcard-size-guide",
    title: "Postcard Size Guide",
    metaDescription:
      "Check postcard sizes, dimensions, bleed, safe area, 300 DPI pixel sizes, USPS card-price limits, and print-ready PDF setup.",
    h1: "Postcard size guide: dimensions, bleed, and pixels for print",
    pageType: "guide",
    answer:
      "A common US postcard size is 4 x 6 inches, often designed as 6 x 4 inches in landscape orientation. Popular postcard dimensions also include 4.25 x 6, 5 x 7, 6 x 9, and 6 x 11 inches. With 0.125 inch bleed on every edge, a 6 x 4 inch postcard needs a 6.25 x 4.25 inch full-bleed file, or 1875 x 1275 px at 300 DPI. USPS mailing rules and printer specifications use the trimmed piece, not the bleed box, and still control final acceptance.",
    keywords: [
      "postcard size",
      "postcard dimensions",
      "postcard sizes",
      "standard postcard size",
      "small postcard size",
      "postcard size photo dimensions",
      "postcard size in pixels",
      "postcard size inches",
      "postcard size with bleed"
    ],
    intent:
      "Use this page when choosing a postcard trim size, setting up bleed, or checking whether a postcard proof is ready for a printer or mailing workflow.",
    checks: [
      "Final trimmed postcard size",
      "0.125 inch bleed on every edge when artwork runs to trim",
      "Full-bleed document size after adding bleed",
      "300 DPI pixel size for raster artwork",
      "Safe-area placement for headlines, offers, logos, and addresses",
      "USPS postcard-rate dimensions when mailing cost matters",
      "Printer-requested crop marks, PDF/X level, and color workflow"
    ],
    steps: [
      "Choose the final trimmed postcard size before designing",
      "Confirm whether the job must meet USPS postcard-rate dimensions",
      "Add 0.125 inch bleed on all sides if artwork reaches the edge",
      "Keep important text, logos, offer details, and address areas inside the safe area",
      "Use 300 DPI math only for raster artwork at final size",
      "Export with the printer's requested crop marks, color workflow, and PDF/X standard",
      "Run preflight and compare the proof against the printer's file requirements"
    ],
    relatedSlugs: ["postcard-maker", "free-postcard-maker", "postcard-pdf-template", "eddm-direct-mail-postcard-size-guide"],
    specTable: {
      caption: "Standard Postcard Dimensions, 300 DPI Pixels & USPS Mailing Rate Tiers",
      headers: ["Postcard Format", "Finished Trim Size", "Full-Bleed PDF (+0.125 in)", "300 DPI Pixels (Trim / Bleed)", "USPS Postage Class (Trimmed)", "Trim Proof Support"],
      rows: [
        ["Standard Small Postcard (4 x 6)", "6.00 x 4.00 in", "6.25 x 4.25 in", "1800 x 1200 / 1875 x 1275 px", "Qualifies for First-Class Postcard rate", "Supported (`postcard` starter profile)"],
        ["Max First-Class Card (4.25 x 6)", "6.00 x 4.25 in", "6.25 x 4.50 in", "1800 x 1275 / 1875 x 1350 px", "Max height/length for USPS Card rate", "Reference spec (vendor template)"],
        ["Photo & Event Postcard (5 x 7)", "7.00 x 5.00 in", "7.25 x 5.25 in", "2100 x 1500 / 2175 x 1575 px", "Mails at First-Class Letter / Marketing rate", "Reference spec (vendor template)"],
        ["Jumbo Direct-Mail Card (6 x 9)", "9.00 x 6.00 in", "9.25 x 6.25 in", "2700 x 1800 / 2775 x 1875 px", "First-Class Letter (up to 6.125 x 11.5 in)", "Reference spec (vendor template)"],
        ["Oversized Mailer / EDDM (6.5 x 9)", "9.00 x 6.50 in", "9.25 x 6.75 in", "2700 x 1950 / 2775 x 2025 px", "Qualifies for USPS EDDM Retail (>6.125 in H)", "See EDDM Postcard Size Guide"]
      ]
    },
    sections: [
      {
        heading: "Common postcard sizes",
        body:
          "The most common US marketing postcard is 4 x 6 inches, often set up as 6 x 4 inches for a landscape design. Other common print sizes include 4.25 x 6 inches, 5 x 7 inches, 6 x 9 inches, and 6 x 11 inches. The right choice depends on mailing cost, message length, product photos, and the printer's available formats."
      },
      {
        heading: "Postcard bleed and pixel size",
        body:
          "If the artwork runs to the edge, add 0.125 inch bleed to each side. A 6 x 4 inch trimmed postcard becomes a 6.25 x 4.25 inch full-bleed file. At 300 DPI, that is 1800 x 1200 px for the trimmed artwork and 1875 x 1275 px for the full-bleed artwork."
      },
      {
        heading: "USPS mailing dimensions versus print dimensions",
        body:
          "USPS Publication 25 lists card-price postcard dimensions as 5 to 6 inches long, 3.5 to 4.25 inches high, and 0.007 to 0.016 inch thick. Larger pieces can still be mailable when they meet letter-size rules, but they may price differently. Mailing rules apply to the trimmed piece after bleed is cut away."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Trim Proof creates a fresh postcard proof from a structured brief, keeps final copy in the deterministic PDF layer, applies explicit trim and bleed geometry, and checks the PDF/X export before production download. It does not replace the printer's spec sheet or USPS mailing rules."
      }
    ],
    faq: [
      {
        question: "What is the standard postcard size?",
        answer:
          "A common US postcard size is 4 x 6 inches. Many printers also offer 4.25 x 6, 5 x 7, 6 x 9, and 6 x 11 inch postcards, but mailing price rules can vary by trimmed size and thickness."
      },
      {
        question: "What size is a postcard with bleed?",
        answer:
          "With 0.125 inch bleed on every edge, add 0.25 inch to the total width and height. A 6 x 4 inch postcard becomes a 6.25 x 4.25 inch full-bleed file."
      },
      {
        question: "What pixel size is a 4 x 6 postcard?",
        answer:
          "At 300 DPI, a 6 x 4 inch landscape postcard is 1800 x 1200 px after trim. With 0.125 inch bleed on every side, the full-bleed file is 1875 x 1275 px."
      },
      {
        question: "Can Trim Proof guarantee USPS or printer acceptance?",
        answer:
          "No. Trim Proof can create and check a print-ready postcard proof, but USPS mailing rules and each printer's trim, bleed, marks, color, stock, thickness, and delivery requirements still control final acceptance."
      }
    ]
  },
  {
    slug: "letterhead-maker",
    title: "Letterhead Maker for Print-Ready PDF/X",
    metaDescription:
      "Make business letterhead from a brief with vector text, margins, optional bleed, crop marks, preflight, watermarked demo art, and paid clean PDF/X export.",
    h1: "Letterhead maker for checked print-ready PDF proofs",
    answer:
      "A letterhead maker should do more than create a pretty office-document preview. Trim Proof turns plain-English letterhead briefs into checked PDF proofs, keeps the company name, logo notes, address, phone, email, website, and other business details in the deterministic vector layer, and checks page size, margins, optional bleed, crop marks when requested, color workflow, and PDF/X-1a status before production download. Free demo art is watermarked; clean production PDF/X-1a downloads require a paid export credit or Pro subscription, and printer specifications still control final acceptance.",
    keywords: [
      "letterhead design",
      "letterhead designer",
      "letterhead creator",
      "letterhead maker",
      "letterhead generator",
      "business letterhead maker",
      "company letterhead maker",
      "AI letterhead generator",
      "online letterhead maker",
      "letterhead maker online",
      "letterhead generator online",
      "professional letterhead maker",
      "print ready letterhead maker"
    ],
    intent:
      "Use this page when a letterhead design or maker workflow needs a print-production path for page size, margins, optional bleed, vector text, PDF/X, and preflight instead of only a Word-style template.",
    checks: [
      "US Letter 8.5 x 11 inch or selected letterhead page profile",
      "A4 210 x 297 mm reference when the printer or recipient needs international sizing",
      "Safe margins for logo, business name, address, phone, email, website, and letter body space",
      "Optional 0.125 inch bleed when artwork or color reaches the edge",
      "Vector business and contact text",
      "Crop marks when requested",
      "PDF/X-1a preflight report before download"
    ],
    steps: [
      "Describe the business, letterhead size, logo placement, contact details, brand direction, and printer requirements",
      "Generate or place creative art separately from final business details",
      "Keep company name, address, phone, email, website, and legal or departmental details in vector type",
      "Review page size, margins, safe area, optional bleed, and crop marks",
      "Check the watermarked demo proof before paying for a clean file",
      "Download the checked PDF/X-1a file when preflight passes"
    ],
    relatedSlugs: ["free-letterhead-maker", "letterhead-format-guide", "letterhead-pdf-template"],
    sections: [
      {
        heading: "What a letterhead maker needs for print",
        body:
          "Business letterhead needs a standard page size, readable brand and contact details, enough open writing space, safe margins, and a production PDF setup. A print-ready letterhead maker should keep page geometry, optional bleed, crop marks, final text, and preflight status visible before the file is sent."
      },
      {
        heading: "Letterhead design to checked proof",
        body:
          "Design and template tools can help with visual direction, but the finished PDF still has to prove its page setup and text. Trim Proof separates creative assets from the deterministic PDF layer so final business details remain embedded vector type and the proof can be checked for margins, optional bleed, color workflow, and PDF/X-1a status."
      },
      {
        heading: "Free letterhead maker versus paid clean export",
        body:
          "The free demo is for testing the workflow and reviewing a watermarked letterhead proof before checkout. Paid export credits and Pro subscriptions unlock clean production-oriented PDF/X downloads when the file needs to go to a printer."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "MyCreativeShop, Adobe Express, Template.net, Microsoft Word, Design.com, Canva, Venngage, Zoviz, Pippit, and mobile letterhead apps can be useful for templates or visual layout. Trim Proof focuses on generating and checking the print handoff file; it does not sell printed letterhead, replace Microsoft Word, or replace printer-specific requirements."
      }
    ],
    faq: [
      {
        question: "What is the best free letterhead maker?",
        answer:
          "The best free letterhead maker depends on whether you need an editable office template, a design preview, or a print handoff file. Trim Proof's free demo shows a watermarked letterhead proof and print checks, while clean production PDF/X downloads require a paid export credit or Trim Proof Pro."
      },
      {
        question: "How do I make my own business letterhead?",
        answer:
          "Start with the company logo, name, address, phone, email, website, page size, margins, writing space, and printer requirements. Trim Proof can turn that brief into a checked letterhead proof with safe margins, vector text, optional bleed, crop marks when requested, and preflight evidence."
      },
      {
        question: "Can Trim Proof make letterhead with bleed?",
        answer:
          "Yes. Letterhead is a supported starter product, and Trim Proof can create checked letterhead proofs with page size, safe margins, optional 0.125 inch bleed when artwork reaches the edge, crop marks when requested, vector text, and PDF/X-1a preflight."
      },
      {
        question: "Is Trim Proof a letterhead printing service?",
        answer:
          "No. Trim Proof creates checked letterhead PDF proofs and production downloads, but it does not sell printed letterhead, paper, finishing, shipping, or print-shop services."
      },
      {
        question: "Can Trim Proof guarantee a printer will accept my letterhead?",
        answer:
          "No. Trim Proof can create and check a letterhead proof, but each printer can set its own page size, margin, bleed, crop-mark, color, PDF/X, paper, finishing, and delivery requirements."
      }
    ]
  },
  {
    slug: "free-letterhead-maker",
    title: "Free Letterhead Maker Demo",
    metaDescription:
      "Try a free letterhead maker demo with watermarked art, margins, vector business details, optional bleed, preflight, and paid clean PDF/X export.",
    h1: "Free letterhead maker demo with a print-ready export path",
    answer:
      "A free letterhead maker should make the paid boundary clear before you spend time on a real stationery job. Trim Proof lets you test a watermarked letterhead proof first, then unlock a clean checked PDF/X-1a export when the file is ready for production. The demo covers letterhead brief intake, page size, margins, writing space, vector business details, optional bleed, crop marks when requested, CMYK-oriented output, and preflight evidence.",
    keywords: [
      "free letterhead maker",
      "free letterhead creator",
      "free letterhead generator",
      "letterhead maker free",
      "free AI letterhead generator",
      "AI letterhead generator",
      "letterhead maker with bleed",
      "print ready letterhead maker"
    ],
    intent:
      "Use this page when you want to try letterhead creation for free first, but you still need a clear path to a clean print-ready PDF/X export.",
    checks: [
      "Free watermarked demo account path",
      "Letterhead brief intake for logo placement, business details, margins, and writing space",
      "Vector company name, address, phone, email, website, and business text",
      "Page size, margin, safe-area, and optional bleed review",
      "CMYK-oriented output settings",
      "PDF/X-1a preflight before production download"
    ],
    steps: [
      "Create a free demo account",
      "Describe the letterhead brand, page size, logo placement, business details, margins, and printer requirements",
      "Review the watermarked proof and print guides",
      "Switch to advanced mode when a clean production file is needed",
      "Use an export credit or Pro to download the checked PDF/X-1a file"
    ],
    relatedSlugs: ["letterhead-maker", "letterhead-format-guide", "letterhead-pdf-template"],
    sections: [
      {
        heading: "What is free in the letterhead demo?",
        body:
          "The free path shows the proof workflow and print checks before checkout. It helps you decide whether the brief, layout, margins, writing space, optional bleed, vector business details, and preflight evidence are suitable for the job, but the demo art stays watermarked."
      },
      {
        heading: "Free watermarked demo versus paid clean export",
        body:
          "Use paid export when the proof is for a real print job and you need the clean downloadable PDF/X-1a file, explicit color workflow, crop marks when requested, and delivery evidence."
      }
    ],
    faq: [
      {
        question: "Where can I create letterhead for free?",
        answer:
          "You can use many free letterhead makers or Word templates for early layouts. Trim Proof lets you test a watermarked letterhead proof for free after account creation, then requires paid export for a clean production PDF/X download."
      },
      {
        question: "Is the final print-ready letterhead export free?",
        answer:
          "The demo workflow is free after account creation and uses watermarked art. Clean production PDF/X-1a downloads are unlocked with a paid export credit or Trim Proof Pro."
      },
      {
        question: "Can I make letterhead with bleed for free?",
        answer:
          "You can test the letterhead proof workflow with watermarked art for free. The clean production file with checked margins, optional bleed, vector business details, crop marks when requested, and PDF/X-1a export is paid."
      },
      {
        question: "Does Trim Proof print the letterhead?",
        answer:
          "No. Trim Proof creates checked letterhead PDF proofs and clean production downloads, but it does not sell printing, paper, shipping, or finishing services."
      }
    ]
  },
  {
    slug: "letterhead-format-guide",
    title: "Letterhead Format & Size Guide (US Letter 8.5 x 11 in vs A4 210 x 297 mm)",
    metaDescription:
      "Compare standard US Letter (8.5 x 11 in / 215.9 x 279.4 mm) vs International A4 (210 x 297 mm / 3 mm bleed) letterhead sizes, margins, 300 DPI pixels, Illustrator setup, and PDF/X checks.",
    h1: "Letterhead format guide: US Letter vs A4 size, margins, bleed, and print-ready setup",
    pageType: "guide",
    answer:
      "A proper letterhead format usually starts with US Letter size, 8.5 x 11 inches (215.9 x 279.4 mm), in North America, or A4 size, 210 x 297 mm (8.27 x 11.69 inches), when the printer or recipient expects an international ISO 216 format. Keep the logo, company name, address, phone, email, and website readable in the header or footer, leave enough open writing space for the letter body, and keep important content inside safe margins. At 300 DPI, an 8.5 x 11 inch letterhead is 2550 x 3300 px (or 8.75 x 11.25 inches / 2625 x 3375 px with 0.125 inch bleed on every edge), whereas an A4 letterhead is 2480 x 3508 px at 300 DPI (or 216 x 303 mm / 2551 x 3579 px with a standard 3 mm bleed on every edge). Printer specifications still control the accepted size, bleed, crop marks, color workflow, PDF/X level, and delivery format.",
    keywords: [
      "letterhead format",
      "standard letterhead size",
      "letterhead paper size",
      "letterhead size",
      "letterhead a4 size",
      "a4 letterhead size",
      "letterhead size a4",
      "letterhead size in mm",
      "letterhead size in inches",
      "letterhead size in illustrator",
      "letterhead dimensions",
      "letterhead format size",
      "letterhead margins",
      "letterhead size in pixels"
    ],
    intent:
      "Use this page when a business letterhead needs exact US Letter (8.5 x 11 in) or International A4 (210 x 297 mm) dimensions, bleed math, Illustrator/PDF artboard setup, margins, and print-ready PDF checks before going to press.",
    checks: [
      "US Letter 8.5 x 11 inch letterhead size (215.9 x 279.4 mm) — Trim Proof starter profile",
      "A4 210 x 297 mm (8.27 x 11.69 in) + 3 mm bleed (216 x 303 mm) reference for international letterhead",
      "Header or footer space for logo, business name, and contact details",
      "Open writing area for the letter body (typically 0.75–1.0 in / 20–25 mm side margins)",
      "Safe margins for brand and correspondence text (0.25 in / 6 mm minimum from trim)",
      "2550 x 3300 px trimmed US Letter (2480 x 3508 px trimmed A4) at 300 DPI for raster artwork",
      "8.75 x 11.25 inch full-bleed file with 0.125 inch bleed when artwork reaches the edge",
      "Printer-requested crop marks, PDF/X level, color workflow, and delivery format"
    ],
    steps: [
      "Choose US Letter (8.5 x 11 in) or International A4 (210 x 297 mm) before designing the letterhead",
      "Place the logo, business name, and contact details in a consistent header or footer",
      "Leave enough blank space for the actual letter content",
      "Keep important brand and contact text inside the safe margins",
      "Add bleed (0.125 in in North America or 3 mm for A4) only when artwork or color reaches the edge of the sheet",
      "Keep final letterhead text as vector type or embedded fonts in the PDF",
      "Export with the printer's requested color workflow, crop marks, and PDF/X standard",
      "Run preflight and compare the proof against the printer's requirements"
    ],
    relatedSlugs: ["letterhead-maker", "free-letterhead-maker", "letterhead-pdf-template", "word-and-powerpoint-to-print-ready-pdf"],
    specTable: {
      caption: "US Letter vs International A4 & Executive Letterhead Dimensions (Inches, mm & 300 DPI Pixels)",
      headers: ["Stationery Standard", "Trim Size (Inches)", "Trim Size (mm)", "Full-Bleed PDF Size", "300 DPI Pixels (Trim / Bleed)", "Safe & Body Margins"],
      rows: [
        ["US Letter (North America — Supported)", "8.50 x 11.00 in", "215.9 x 279.4 mm", "8.75 x 11.25 in (+0.125 in)", "2550 x 3300 / 2625 x 3375 px", "0.25 in print safe · 0.75–1.0 in typing"],
        ["International A4 (ISO 216 UK / EU / APAC)", "8.27 x 11.69 in", "210.0 x 297.0 mm", "216.0 x 303.0 mm (+3.0 mm)", "2480 x 3508 / 2551 x 3579 px", "6 mm print safe · 20–25 mm typing"],
        ["US Monarch / Executive Stationery", "7.25 x 10.50 in", "184.2 x 266.7 mm", "7.50 x 10.75 in (+0.125 in)", "2175 x 3150 / 2250 x 3225 px", "0.25 in print safe · 0.75 in typing"],
        ["US Legal Official Stationery", "8.50 x 14.00 in", "215.9 x 355.6 mm", "8.75 x 14.25 in (+0.125 in)", "2550 x 4200 / 2625 x 4275 px", "0.25 in print safe · 1.0 in typing"],
        ["Half-Letter / A5 Memo Pad", "5.50 x 8.50 in (A5: 5.83 x 8.27)", "139.7 x 215.9 mm (A5: 148 x 210)", "5.75 x 8.75 in (A5: 154 x 216 mm)", "1650 x 2550 / 1725 x 2625 px", "0.25 in (6 mm) print safe"]
      ]
    },
    sections: [
      {
        heading: "Proper letterhead format",
        body:
          "A practical business letterhead format includes the company logo, company name, mailing address, phone number, email address, website, and any required legal or departmental details. Most designs place these in a header (typically the top 1.25 to 1.75 inches / 32 to 45 mm), a clean footer (bottom 0.5 to 0.75 inches / 13 to 19 mm), or a restrained side column so the actual letter body still has generous open writing space."
      },
      {
        heading: "Standard letterhead size in inches, mm, and Adobe Illustrator setup",
        body:
          "In the United States and Canada, standard letterhead uses US Letter size: 8.5 x 11 inches (215.9 x 279.4 mm, or 612 x 792 pt in Adobe Illustrator with 0.125 in Top/Bottom/Left/Right bleed). In the UK, Europe, Australia, and most international markets, standard letterhead uses ISO A4: 210 x 297 mm (8.27 x 11.69 inches, or 595.28 x 841.89 pt in Illustrator with 3 mm bleed on all four sides -> 216 x 303 mm full-bleed). Set Illustrator's Document Color Mode to CMYK, Raster Effects to High (300 ppi), and export with embedded vector fonts."
      },
      {
        heading: "Letterhead margins, bleed, and safe area",
        body:
          "Letterhead needs enough margin for both brand elements and the letter body. Trim Proof's current letterhead profile uses 0.125 inch bleed and a 0.25 inch safe margin around an 8.5 x 11 inch trim. If the design has no edge-to-edge color or artwork, the printer may not need bleed, but important text should still stay inside the safe area."
      },
      {
        heading: "Letterhead pixels at 300 DPI",
        body:
          "For raster artwork, multiply inches by 300. An 8.5 x 11 inch letterhead is 2550 x 3300 px after trim (8.75 x 11.25 inches or 2625 x 3375 px with 0.125 inch bleed), while an A4 (210 x 297 mm) letterhead is 2480 x 3508 px after trim (2551 x 3579 px with 3 mm bleed). Final letterhead text should stay as vector type or embedded fonts instead of being flattened into a raster image."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Trim Proof creates a fresh 8.5 x 11 inch US Letter letterhead proof from a structured brief, keeps brand and contact text in the deterministic PDF layer, applies explicit page geometry, and checks the PDF/X export before production download. It does not replace Microsoft Word templates, repair every existing document, or guarantee acceptance by every printer."
      }
    ],
    faq: [
      {
        question: "What is A4 letterhead size in mm, inches, and pixels?",
        answer:
          "Standard A4 letterhead measures 210 x 297 mm (8.27 x 11.69 inches). At 300 DPI, a trimmed A4 letterhead is 2480 x 3508 pixels. When header bars or accent graphics bleed off the edge of the sheet, add a standard 3 mm bleed on all four sides for a 216 x 303 mm full-bleed PDF (2551 x 3579 pixels at 300 DPI)."
      },
      {
        question: "What letterhead size and bleed should I set in Adobe Illustrator?",
        answer:
          "For North American printing, set your Illustrator artboard to 8.5 x 11 inches with 0.125 in bleed on Top, Bottom, Left, and Right, CMYK Color Mode, and 300 ppi Raster Effects. For international A4 printing, set the artboard to 210 x 297 mm with 3 mm bleed on all four edges. Note that Trim Proof's generated letterhead profile currently outputs US Letter (8.5 x 11 in + 0.125 in bleed) PDF/X-1a proofs."
      },
      {
        question: "What is the proper format for a letterhead?",
        answer:
          "A proper letterhead format uses a standard page size, clear logo placement, company name, address, phone, email, website, safe margins, and enough open space for the letter body. For print, the final PDF should also match the printer's bleed, color, font, and delivery requirements."
      },
      {
        question: "What is the standard letterhead size?",
        answer:
          "In the United States, standard letterhead size is usually 8.5 x 11 inches (215.9 x 279.4 mm). International letterhead often uses A4, which is 210 x 297 mm, or about 8.27 x 11.69 inches."
      },
      {
        question: "Can I make my own letterhead?",
        answer:
          "Yes. You can design your own letterhead in many tools, but the print file should still be checked for size, margins, embedded fonts, color workflow, PDF settings, and any printer-requested bleed or crop marks."
      },
      {
        question: "Can I make my own letterhead in Word?",
        answer:
          "Yes, Microsoft Word can be used for editable office letterhead. Trim Proof focuses on generated print-ready PDF/X proof output, so Word templates remain a separate document workflow."
      },
      {
        question: "What does a good letterhead look like?",
        answer:
          "A good letterhead looks clear, restrained, and readable. It should carry the brand, show essential contact details, leave comfortable writing space, and keep important content away from trim edges."
      },
      {
        question: "Can Trim Proof guarantee a printer will accept my letterhead?",
        answer:
          "No. Trim Proof can create and check a letterhead proof, but each printer can set its own trim, bleed, crop-mark, color, PDF/X, paper, and delivery requirements."
      }
    ]
  },
  {
    slug: "letterhead-pdf-template",
    title: "Letterhead Template for Print-Ready PDFs",
    metaDescription:
      "Create a letterhead template for print-ready PDFs with US Letter size, margins, optional bleed, vector text, PDF/X export, and preflight checks.",
    h1: "Letterhead template for print-ready PDF proofs",
    answer:
      "A good letterhead template should do more than open in Word or look polished on screen. For print, it should define the page size, margins, brand area, optional bleed, embedded vector text, color workflow, PDF/X target, and preflight checks. Trim Proof generates a fresh letterhead PDF proof from a structured brief instead of distributing static templates, free demo art is watermarked, clean production downloads are paid, and printer specifications still control final acceptance.",
    keywords: [
      "letterhead template",
      "letterhead templates",
      "free letterhead template",
      "business letterhead template",
      "company letterhead template",
      "letterhead template Word",
      "letterhead PDF template",
      "letterhead template PDF",
      "print ready letterhead template"
    ],
    intent:
      "Use this page when a business letterhead template needs to become a checked print-ready PDF rather than a screen-only document, Word-only template, static download, or raster preview.",
    checks: [
      "US Letter 8.5 x 11 inch starter letterhead profile",
      "A4 reference when the printer or recipient expects international stationery",
      "Header, footer, or brand area placement for logo and contact details",
      "Safe margins and open writing space for correspondence",
      "0.125 inch bleed only when artwork or color reaches the edge",
      "Embedded vector text and fonts instead of flattened contact details",
      "PDF/X-1a preflight for boxes, fonts, image DPI, and output status"
    ],
    steps: [
      "Confirm the printer's letterhead size, margin, bleed, color, and PDF requirements",
      "Write the letterhead brief with logo placement, company name, address, phone, email, website, and brand direction",
      "Generate the proof from the structured letterhead profile",
      "Review page size, margins, brand area, writing space, optional bleed, and crop-mark guides",
      "Keep final letterhead contact details as embedded vector type in the PDF",
      "Run preflight and compare the report against the printer's specification",
      "Use advanced mode for the paid clean production PDF/X export when the proof is ready"
    ],
    relatedSlugs: ["letterhead-maker", "free-letterhead-maker", "letterhead-format-guide"],
    sections: [
      {
        heading: "What a good letterhead template includes",
        body:
          "A good letterhead template has the correct page size, clear logo placement, readable business details, enough open writing space, safe margins, embedded fonts or vector text, and a production export path. A pretty document preview is not enough if the final PDF cannot prove those print requirements."
      },
      {
        heading: "Free template versus print-ready proof",
        body:
          "Free letterhead template libraries and Word templates are useful for editable office documents, but they can still leave the commercial print handoff uncertain. Trim Proof focuses on the finished proof: explicit page geometry, margin checks, optional bleed, vector business details, color workflow, and preflight evidence before production export."
      },
      {
        heading: "Letterhead template size, margins, and bleed",
        body:
          "The supported starter letterhead profile uses US Letter size: 8.5 x 11 inches. A4 is a common international reference at 210 x 297 mm. If artwork reaches the cut edge, add 0.125 inch bleed on every side, which creates an 8.75 x 11.25 inch full-bleed file. At 300 DPI, US Letter is 2550 x 3300 px after trim or 2625 x 3375 px with bleed for raster artwork."
      },
      {
        heading: "Where Trim Proof fits",
        body:
          "Trim Proof creates a fresh letterhead proof from a plain-English brief, keeps final brand and contact details in the deterministic PDF layer, applies letterhead geometry, and checks the PDF/X-1a export before production download. It is not a universal template marketplace, Microsoft Word replacement, print vendor, or guarantee of every printer's acceptance."
      }
    ],
    faq: [
      {
        question: "How do I create my own letterhead?",
        answer:
          "Start with the company logo, name, address, phone, email, website, page size, margins, and writing space. Trim Proof can turn those details into a generated letterhead proof, then check the PDF/X export before a paid clean production download."
      },
      {
        question: "Where can I get free letterhead templates?",
        answer:
          "Free letterhead templates are available from design and office-document tools. Trim Proof is different: the free demo proof uses watermarked art, and clean production PDF/X downloads require a paid export credit or Trim Proof Pro."
      },
      {
        question: "How do I get a letterhead template in Word?",
        answer:
          "Microsoft Word has its own editable letter and letterhead template workflow. Trim Proof focuses on generated print-ready PDF/X proof output, so Word templates remain a separate office-document path."
      },
      {
        question: "What does a good letterhead look like?",
        answer:
          "A good letterhead looks clear, restrained, and readable. It should show the brand and essential contact details, leave comfortable writing space, keep important content inside safe margins, and use a final PDF setup that matches printer requirements."
      },
      {
        question: "Is this a downloadable static letterhead template?",
        answer:
          "No. Trim Proof generates a fresh letterhead proof from a structured brief and product profile; it does not distribute one static template file."
      },
      {
        question: "Can Trim Proof guarantee a printer will accept my letterhead template?",
        answer:
          "No. Trim Proof can create and check a letterhead proof, but each printer can set its own size, margin, bleed, crop-mark, color, PDF/X, paper, and delivery requirements."
      }
    ]
  },
  {
    slug: "add-crop-marks-to-pdf",
    title: "Add Crop Marks to PDF",
    metaDescription:
      "Add crop marks to PDF proof files while preserving trim, bleed, safe area, embedded fonts, and PDF/X preflight checks.",
    h1: "Add crop marks to a PDF without losing bleed geometry",
    answer:
      "Crop marks show where the printer should cut the sheet, but they do not replace trim and bleed boxes. Trim Proof can generate crop marks from the product geometry and then preflight the PDF/X export.",
    keywords: ["add crop marks to PDF", "crop marks PDF", "crop marks PDF generator", "crop marks and bleed PDF"],
    intent: "Use this page when a printer asks for crop marks or when you need a visible cut guide around a print-ready PDF.",
    checks: ["TrimBox dimensions", "BleedBox dimensions", "Crop marks outside trim", "Safe-area guide", "PDF/X subtype", "Embedded fonts"],
    steps: ["Choose the product profile", "Keep artwork through the bleed edge", "Enable crop marks", "Generate the proof", "Review the preflight report before sending the file"],
    relatedSlugs: ["add-bleed-to-pdf-online", "print-ready-pdf-generator", "pdf-preflight-checker"],
    sections: [
      {
        heading: "Crop marks versus bleed",
        body:
          "Crop marks are visible printer guides. Bleed is extra artwork beyond the trim edge. A reliable print PDF usually needs both the visible marks and the underlying PDF box geometry."
      },
      {
        heading: "How Trim Proof places crop marks",
        body:
          "Trim Proof derives crop marks from the selected product profile, so marks are positioned outside the final trim instead of being guessed by eye."
      }
    ],
    faq: [
      {
        question: "Do all printers require crop marks?",
        answer: "No. Some printers prefer files without marks, while others ask for them. Trim Proof keeps crop marks as an explicit export setting."
      },
      {
        question: "Can crop marks fix missing bleed?",
        answer: "No. Crop marks only show where to cut. Artwork still needs to extend into the bleed area."
      }
    ]
  },
  {
    slug: "pdfx-1a-generator",
    title: "PDF/X-1a Generator",
    metaDescription:
      "Generate PDF/X-1a proof files with CMYK-oriented output, embedded fonts, bleed boxes, crop marks, and preflight reporting.",
    h1: "PDF/X-1a generator for print-ready proof exports",
    answer:
      "A PDF/X-1a generator should create a file with the expected PDF/X subtype, embedded fonts, defined trim and bleed boxes, and a print-oriented color workflow. Trim Proof generates PDF/X-1a proof exports and checks them with preflight before delivery.",
    keywords: ["PDF/X-1a", "pdf x1a", "pdf x 1a", "PDF/X-1a generator", "pdf x generator", "PDF/X-4"],
    intent: "Use this page when a printer or production workflow asks for PDF/X-1a instead of a regular screen PDF.",
    checks: ["PDF/X-1a subtype", "Compatibility level", "Embedded fonts", "CMYK-oriented output", "MediaBox, TrimBox, and BleedBox", "Placed raster DPI"],
    steps: ["Create a structured LayoutSpec", "Generate or resolve creative assets", "Compose vector text and print boxes", "Convert to PDF/X-1a", "Run preflight and download only after checks pass"],
    relatedSlugs: ["pdfx-4-print-ready-pdf", "print-ready-pdf-generator", "pdf-preflight-checker"],
    sections: [
      {
        heading: "When PDF/X-1a is useful",
        body:
          "PDF/X-1a is a conservative print exchange target. It is useful when a printer wants a predictable PDF with embedded fonts and a CMYK-oriented workflow."
      },
      {
        heading: "Why Trim Proof currently defaults to PDF/X-1a",
        body:
          "Trim Proof exposes a production-proven PDF/X-1a path because it passed live server preflight with the deployed Ghostscript toolchain. PDF/X-4 support should be enabled only after the production conversion path is upgraded and verified."
      }
    ],
    faq: [
      {
        question: "Is PDF/X-1a the same as a normal PDF?",
        answer: "No. PDF/X-1a is a print exchange standard with stricter requirements around fonts, output intent, and print production readiness."
      },
      {
        question: "Does Trim Proof support PDF/X-4?",
        answer: "The LayoutSpec can represent PDF/X-4, but the live production UI currently exposes the verified PDF/X-1a export path."
      }
    ]
  },
  {
    slug: "pdfx-4-print-ready-pdf",
    title: "PDF/X-4 vs PDF/X-1a Print-Ready PDF Guide (Transparency, CMYK & RIPs)",
    metaDescription:
      "Compare PDF/X-1a:2001 vs PDF/X-4 across live transparency flattening, CMYK vs ICC-managed RGB color spaces, RIP compatibility, and verified print-ready PDF/X preflight checks.",
    h1: "PDF/X-4 vs PDF/X-1a for print-ready PDFs: transparency, color spaces, and RIP compatibility",
    pageType: "guide",
    answer:
      "PDF/X-1a:2001 (ISO 15930-1, PDF 1.3) and PDF/X-4 (ISO 15930-7, PDF 1.6) are the two dominant commercial print-exchange standards, and both require 100% embedded fonts, an ICC OutputIntent (GTS_PDFX), explicit TrimBox/ArtBox geometry, and zero encryption. The core difference is transparency and color binding: PDF/X-1a flattens all transparency and strictly allows only CMYK, Gray, and Spot colors for maximum universal compatibility across legacy PostScript and trade-printer RIPs, whereas PDF/X-4 preserves live transparency, drop shadows, and ICC-tagged RGB/Lab color spaces for late-binding conversion on modern Adobe PDF Print Engine (APPE) RIPs. Trim Proof's live production studio standardizes on verified PDF/X-1a:2001 export with automated preflight checks, and our free browser PDF Inspector below checks any PDF for GTS_PDFX OutputIntent metadata.",
    keywords: [
      "PDF/X-4",
      "pdf x4",
      "pdf x 4",
      "pdf x1a vs x4",
      "pdf/x-1a vs pdf/x-4",
      "PDF/X-1a",
      "PDF/X-4 print-ready PDF",
      "pdf x generator",
      "print ready PDF"
    ],
    intent:
      "Use this technical comparison when a commercial printer, InDesign/Illustrator export preset, or prepress spec sheet mentions PDF/X-4 versus PDF/X-1a and you need to know how live transparency, color spaces, and RIP compatibility differ.",
    checks: [
      "Printer-requested PDF/X standard (PDF/X-1a:2001 early-bound CMYK vs PDF/X-4 live transparency)",
      "Transparency handling (flattened in PDF/X-1a vs preserved live in PDF/X-4)",
      "GTS_PDFX OutputIntent ICC profile (US Web Coated SWOP v2, GRACoL2013, or FOGRA39)",
      "100% embedded vector fonts (mandatory in every PDF/X standard)",
      "Explicit /TrimBox and /BleedBox page geometry",
      "Zero password encryption, JavaScript, or audio/video annotations"
    ],
    steps: [
      "Check your commercial printer's spec sheet first to see whether they specify PDF/X-1a:2001 or PDF/X-4",
      "Choose PDF/X-1a:2001 when sending finished CMYK marketing collateral to general offset, trade, or web-to-print shops where universal RIP predictability matters most",
      "Use PDF/X-4 from desktop layout software when a modern APPE-equipped printer explicitly requests unflattened drop shadows and late-bound ICC color management",
      "Drop your existing PDF into the free browser-local PDF Preflight Inspector on this page to verify GTS_PDFX OutputIntent, TrimBox/BleedBox, fonts, and RGB vs CMYK streams",
      "Generate a fresh checked PDF/X-1a:2001 proof in Trim Proof when you need verified CMYK output, 0.125 in bleed, and embedded vector typography"
    ],
    relatedSlugs: ["pdfx-1a-generator", "print-ready-pdf-generator", "pdf-preflight-checker", "rich-black-cmyk-print-guide"],
    specTable: {
      caption: "PDF/X-1a:2001 vs PDF/X-4 vs Standard Screen PDF — Prepress Technical Comparison",
      headers: ["Technical Criterion", "PDF/X-1a:2001 (ISO 15930-1)", "PDF/X-4 (ISO 15930-7)", "Standard Screen PDF (Canva / Word / Figma)"],
      rows: [
        ["Base PDF Version", "PDF 1.3 (or 1.4 in PDF/X-1a:2003)", "PDF 1.6", "PDF 1.4–1.7 (unconstrained)"],
        ["Live Transparency & Blend Modes", "Forbidden (flattened at export)", "Allowed (preserves live drop shadows & blends)", "Allowed (often causes white-box stitching lines on old RIPs)"],
        ["Allowed Color Spaces", "CMYK, Grayscale & Spot colors only (no RGB)", "CMYK, Spot, Gray + ICC-tagged RGB / Lab", "Unprofiled DeviceRGB / sRGB by default"],
        ["GTS_PDFX OutputIntent ICC Profile", "Mandatory (e.g., SWOP v2, GRACoL2013, FOGRA39)", "Mandatory", "Missing"],
        ["Embedded Fonts & TrimBox", "100% embedded fonts + TrimBox/ArtBox required", "100% embedded fonts + TrimBox/ArtBox required", "Optional; frequently missing /BleedBox & /TrimBox"],
        ["Commercial RIP Compatibility", "Universal (legacy PostScript + modern APPE RIPs)", "Modern Adobe PDF Print Engine (APPE) RIPs", "Unpredictable color shifts, missing bleed, font substitution"],
        ["Trim Proof Support", "Verified live production export + 6-point preflight", "Detected in free browser PDF Inspector; not live generator output", "Diagnosed free in browser PDF Inspector above"]
      ]
    },
    sections: [
      {
        heading: "PDF/X-1a vs PDF/X-4: why printers still ask for both",
        body:
          "PDF/X-1a:2001 forces 'early binding': every RGB photo is converted into your target CMYK ICC profile and every transparent drop shadow is flattened before the file leaves your computer, eliminating surprises on older PostScript RIPs and gang-run trade presses. PDF/X-4 supports 'late binding': it keeps live vector-over-raster transparency intact (avoiding hairlines from poor flattening) and lets modern Adobe PDF Print Engine (APPE) RIPs convert ICC-tagged RGB images directly to the press's exact calibrated profile at platemaking time."
      },
      {
        heading: "Why verified preflight matters more than a preset dropdown name",
        body:
          "Choosing a 'High Quality Print' or PDF/X preset label is not enough if placed photos are only 110 DPI, small text was rasterized into pixels, or the document has zero 0.125 inch bleed outside the TrimBox. Trim Proof's production pipeline standardizes on verified PDF/X-1a:2001 and runs automated pdfinfo, pdffonts, and 300 DPI checks before unlocking any paid export."
      }
    ],
    faq: [
      {
        question: "What is the main difference between PDF/X-1a and PDF/X-4?",
        answer:
          "PDF/X-1a:2001 requires 100% flattened transparency and strictly permits only CMYK, grayscale, and spot colors, giving maximum compatibility across almost every commercial print shop. PDF/X-4 (based on PDF 1.6) permits live transparency and ICC-profiled RGB/Lab color spaces, which works best when your printer uses a modern Adobe PDF Print Engine (APPE) RIP and explicitly requests PDF/X-4."
      },
      {
        question: "Should I export PDF/X-1a or PDF/X-4 if my printer does not specify?",
        answer:
          "Always check your printer's file-upload guide first. When a traditional offset or trade printer simply asks for a 'CMYK print-ready PDF with bleed and embedded fonts,' PDF/X-1a:2001 is the most universally accepted baseline because CMYK separations are already resolved. When a shop explicitly asks for PDF/X-4 (common in European FOGRA39/FOGRA51 sheetfed and large-format workflows with complex drop shadows), supply PDF/X-4."
      },
      {
        question: "Does Trim Proof currently export PDF/X-4 or PDF/X-1a?",
        answer:
          "Trim Proof's live production studio currently exports and preflight-verifies PDF/X-1a:2001 (with US Web Coated SWOP v2, GRACoL2013, or Coated FOGRA39 CMYK profiles). You can also drop any existing PDF/X-1a or PDF/X-4 file into the free browser-local PDF Preflight Inspector on this page to verify its GTS_PDFX OutputIntent, TrimBox, BleedBox, and embedded fonts."
      }
    ]
  },
  {
    slug: "rgb-to-cmyk-pdf",
    title: "RGB to CMYK PDF",
    metaDescription:
      "Prepare RGB design briefs for CMYK-oriented print PDF output with explicit print profiles, PDF/X-1a export, and preflight checks.",
    h1: "RGB to CMYK PDF preparation for print jobs",
    answer:
      "RGB to CMYK PDF preparation should use an explicit print profile and a preflighted export, not a visual-only color change. Trim Proof keeps the print profile visible in the LayoutSpec and converts final proofs through the deterministic prepress pipeline.",
    keywords: ["RGB to CMYK PDF", "convert RGB PDF to CMYK online", "CMYK PDF converter", "pdf to cmyk"],
    intent: "Use this page when screen-first artwork needs a print-oriented PDF workflow before production.",
    checks: ["Selected print profile", "CMYK-oriented conversion step", "PDF/X-1a subtype", "Embedded fonts", "Raster image DPI", "Preflight report"],
    steps: ["Choose the print product", "Select the output profile", "Generate the proof", "Review the PDF/X and DPI checks", "Send the checked PDF to the printer"],
    relatedSlugs: ["pdf-to-cmyk-converter", "print-ready-pdf-generator", "pdfx-1a-generator"],
    sections: [
      {
        heading: "Why RGB artwork changes in print",
        body:
          "RGB artwork is built for lit screens. Commercial print uses ink and paper, so the final PDF needs a print profile and a CMYK-oriented conversion path."
      },
      {
        heading: "Print profile choices",
        body:
          "Trim Proof exposes US Web Coated SWOP, GRACoL2013, and FOGRA39 profile choices so the production intent is explicit instead of hidden in a generic export."
      }
    ],
    faq: [
      {
        question: "Can every RGB color be reproduced in CMYK?",
        answer: "No. Some bright screen colors sit outside common CMYK gamuts, so converted print colors may look different."
      },
      {
        question: "Should I choose SWOP, GRACoL, or FOGRA?",
        answer: "Use the profile requested by the printer when available. If no profile is specified, choose the profile that matches the region and press workflow."
      }
    ]
  },
  {
    slug: "what-is-bleed-in-printing",
    title: "What Is Bleed in Printing? 0.125 in & 3mm Full-Bleed Guide",
    metaDescription:
      "Learn what bleed in printing means, how 0.125 inch (1/8 in) and 3mm full-bleed margins work, and how Trim Proof checks TrimBox, BleedBox, and safe zones.",
    h1: "What is bleed in printing? 1/8 inch (0.125 in) and 3mm full-bleed setup explained",
    pageType: "guide",
    answer:
      "Bleed in printing is extra background color or artwork that extends past the finished trim edge—most commonly 0.125 inch (1/8 inch, or ~3 mm) on every side—so commercial guillotine cutting leaves no accidental white paper slivers along the border. Trim Proof builds explicit PDF TrimBox and BleedBox geometry for supported starter products, with watermarked free demo proofs and paid clean PDF/X-1a exports; printer specifications still control final acceptance.",
    keywords: [
      "what is bleed in printing",
      "bleed in printing",
      "print bleed",
      "full bleed printing",
      "0.125 inch bleed",
      "3mm bleed",
      "trim box vs bleed box"
    ],
    intent:
      "Use this guide when a commercial print shop asks for full-bleed artwork or rejects a PDF because background graphics stop at the finished page edge.",
    checks: [
      "0.125 inch (9 pt) bleed extending past all four trim edges on starter products",
      "Explicit PDF TrimBox and BleedBox coordinates verified by pdfinfo",
      "Safe-area margin keeping headlines, logos, and contact text away from the blade",
      "Optional 0.45 pt hairline crop marks offset strictly outside the TrimBox",
      "300 DPI effective raster resolution across the full-bleed canvas",
      "PDF/X-1a preflight report confirming box geometry before paid download"
    ],
    steps: [
      "Confirm your printer's required trim size and bleed allowance (typically 0.125 in in the US or 3 mm in metric workflows)",
      "Extend background colors, photos, and rules all the way to the outer bleed edge—never add a white frame",
      "Keep all critical text, QR codes, and logos inside the inner safe margin",
      "Enable crop marks only if your printer requests them",
      "Generate a watermarked demo proof in Trim Proof to inspect visible bleed, trim, and safe guides before paying for a clean PDF/X-1a export"
    ],
    relatedSlugs: ["add-bleed-to-pdf-online", "add-crop-marks-to-pdf", "business-card-bleed-size", "print-ready-pdf-generator"],
    specTable: {
      caption: "Standard US Full-Bleed Print Dimensions (0.125 in Bleed on All 4 Sides)",
      headers: ["Print Format", "Finished Trim Size", "Full-Bleed File Size (+0.25 in)", "Full-Bleed Pixels @ 300 DPI", "Default Safe Margin"],
      rows: [
        ["Business Card", "3.5 x 2.0 in", "3.75 x 2.25 in", "1125 x 675 px", "0.125 in inside trim"],
        ["Postcard", "6.0 x 4.0 in", "6.25 x 4.25 in", "1875 x 1275 px", "0.125 in inside trim"],
        ["US Letter Flyer", "8.5 x 11.0 in", "8.75 x 11.25 in", "2625 x 3375 px", "0.25 in inside trim"],
        ["Tabloid Poster", "11.0 x 17.0 in", "11.25 x 17.25 in", "3375 x 5175 px", "0.50 in inside trim"],
        ["Tri-Fold Brochure", "11.0 x 8.5 in", "11.25 x 8.75 in", "3375 x 2625 px", "0.25 in + fold clearance"],
        ["Corporate Letterhead", "8.5 x 11.0 in", "8.75 x 11.25 in", "2625 x 3375 px", "0.25 in inside trim"]
      ]
    },
    sections: [
      {
        heading: "Why printers require bleed even on precision cutters",
        body:
          "Commercial presses print multiple pieces on oversized parent sheets and stack-cut hundreds of sheets under a hydraulic guillotine. Mechanical paper shift of even 1/32 inch exposes raw white paper stock if artwork stops right at the trim line. Extending backgrounds 0.125 inch past every edge gives the bindery clean ink tolerance."
      },
      {
        heading: "TrimBox versus BleedBox versus Safe Area",
        body:
          "A print-ready PDF stores distinct page boxes: MediaBox (full sheet including slug and crop marks), BleedBox (trim plus 0.125 in bleed on each side), and TrimBox (the final cut dimensions). The safe area sits inside the TrimBox so names, prices, and phone numbers never look crowded or clipped. Trim Proof verifies all three boxes automatically during preflight."
      },
      {
        heading: "How Trim Proof handles full-bleed proofs",
        body:
          "Trim Proof generates new checked proofs for supported starter products rather than stretching arbitrary existing PDFs. Free demo mode renders watermarked artwork with visible bleed, trim, and safe overlays; a $12 export credit or $49/month Pro plan unlocks the unwatermarked PDF/X-1a file once preflight passes."
      }
    ],
    faq: [
      {
        question: "How much bleed is 1/8 inch in decimals and pixels?",
        answer: "One-eighth of an inch equals 0.125 inches (9 PDF points). Because bleed is added to top, bottom, left, and right, you add 0.25 inches total to both width and height—which equals 75 extra pixels in each dimension at 300 DPI."
      },
      {
        question: "What does 3mm bleed mean compared to 0.125 inch?",
        answer: "3 mm (0.1181 inches) is the standard metric bleed used in European, UK, and ISO A-series print workflows, while 0.125 inch (3.175 mm) is standard across North American commercial printers. Always match the exact bleed requested by your print vendor."
      },
      {
        question: "What does full bleed mean?",
        answer: "Full bleed means ink or imagery touches at least one finished edge of the printed piece with zero white margin, requiring artwork to extend into the bleed zone and be trimmed off after printing."
      }
    ]
  },
  {
    slug: "rich-black-cmyk-print-guide",
    title: "Rich Black CMYK vs 100% Black (K): Print Formulas & Ink Limits",
    metaDescription:
      "Compare Rich Black CMYK formulas (60/40/40/100) versus 100% K pure black for body text, total ink coverage limits, and CMYK vs RGB PDF/X-1a export checks.",
    h1: "Rich black CMYK vs 100% K black: print formulas, body-text rules, and PDF/X output",
    pageType: "guide",
    answer:
      "Rich black in CMYK printing combines 100% Black (K) with supporting Cyan, Magenta, and Yellow ink—commonly C60 M40 Y40 K100 (240% total ink coverage)—to produce a deep, saturated black on large backgrounds, whereas small body text and thin rules should stay 100% K (C0 M0 Y0 K100) to avoid 4-plate registration blur. Trim Proof pairs explicit CMYK ICC profiles (SWOP, GRACoL2013, FOGRA39) with deterministic vector typography and PDF/X-1a conversion; always confirm your printer's preferred rich-black build and total area coverage limit.",
    keywords: [
      "rich black cmyk",
      "cmyk rich black formula",
      "rich black vs 100k black",
      "cmyk vs rgb",
      "cmyk vs rgb for print",
      "rgb vs cmyk printing",
      "total ink coverage cmyk"
    ],
    intent:
      "Use this guide when black backgrounds print washed-out dark gray, when small black text looks fuzzy from four-color registration, or when converting RGB screen colors to CMYK print profiles.",
    checks: [
      "Explicit CMYK ICC output intent (US Web Coated SWOP v2, GRACoL2013, or FOGRA39)",
      "Deterministic vector text layer kept sharp instead of rasterized into background pixels",
      "Total ink coverage kept below typical press limits (240%–300% depending on coated vs uncoated stock)",
      "Ghostscript CMYK PDF/X-1a conversion verified during preflight",
      "300 DPI minimum placed raster resolution",
      "TrimBox and BleedBox geometry preserved across dark full-bleed backgrounds"
    ],
    steps: [
      "Check your printer's spec sheet for their recommended rich-black CMYK build and maximum total ink limit (TAC/TIL)",
      "Use rich black only on large solid fills, hero panels, and bold display headlines—never on small body copy below 12 pt",
      "Keep fine body text, barcodes, and thin hairlines at 0/0/0/100 pure black or high-contrast single-ink values",
      "Select the matching ICC output profile (USWebCoatedSWOP, GRACoL2013, or FOGRA39) in Trim Proof",
      "Run preflight and inspect the PDF/X-1a proof before ordering a press run"
    ],
    relatedSlugs: ["pdf-to-cmyk-converter", "rgb-to-cmyk-pdf", "pdfx-1a-generator", "canva-cmyk-print-quality"],
    specTable: {
      caption: "Common Commercial CMYK Black Builds & Use Cases",
      headers: ["Black Build Name", "Cyan (C)", "Magenta (M)", "Yellow (Y)", "Black (K)", "Total Ink (TAC)", "Best Print Use Case"],
      rows: [
        ["Standard Rich Black", "60%", "40%", "40%", "100%", "240%", "Coated flyers, posters, cards & solid dark backgrounds"],
        ["Cool Rich Black", "60%", "0%", "0%", "100%", "160%", "Crisp cool-toned dark panels with fast drying"],
        ["Warm Rich Black", "30%", "60%", "30%", "100%", "220%", "Hospitality, luxury & warm editorial backgrounds"],
        ["Pure Key Black (100% K)", "0%", "0%", "0%", "100%", "100%", "Body text, fine serif type, rules & QR/barcodes"],
        ["Registration Black (Avoid!)", "100%", "100%", "100%", "100%", "400%", "Press crop marks ONLY — causes severe ink set-off on art"]
      ]
    },
    sections: [
      {
        heading: "Why RGB #000000 causes surprises on press",
        body:
          "On an OLED or LCD monitor, hex #000000 emits zero light and looks pitch black. On a printing press, 100% K toner or offset ink alone absorbs most light but can appear charcoal-gray in large solid areas, while naive RGB-to-CMYK conversions of #000000 can push total ink above 300% and cause wet sheets to stick together (brick/set-off)."
      },
      {
        heading: "Why body text should never use 4-color rich black",
        body:
          "When 8 pt contact text on a business card is printed using all four CMYK plates, even a 0.05 mm plate misalignment produces colored cyan or magenta halos around every letter. Keeping small vector type crisp and separating creative artwork from deterministic PDF typography prevents muddy small type."
      }
    ],
    faq: [
      {
        question: "What is the standard CMYK code for rich black?",
        answer: "The most widely accepted commercial offset and digital rich black is C=60, M=40, Y=40, K=100 (240% total ink), which produces a neutral deep black while staying safely under 280%–300% coated-stock ink limits. Always verify if your specific printer prefers a custom build such as 40/30/30/100."
      },
      {
        question: "Why should I never use 100/100/100/100 CMYK black?",
        answer: "C100 M100 Y100 K100 equals 400% total ink coverage—reserved strictly for tiny exterior registration marks. Printing 400% ink on artwork saturates paper fibers, smears on rollers, and causes sheets to stick together."
      },
      {
        question: "What is the difference between CMYK and RGB for printing?",
        answer: "RGB is an additive light model (Red, Green, Blue) for screens, while CMYK is a subtractive ink model (Cyan, Magenta, Yellow, Key/Black) for physical paper. Exporting through an ICC profile such as US Web Coated SWOP v2 or GRACoL2013 translates colors predictably for commercial presses."
      }
    ]
  },
  {
    slug: "vistaprint-and-moo-business-card-size-bleed",
    title: "VistaPrint, MOO & GotPrint Business Card Size & Bleed Guide",
    metaDescription:
      "Compare VistaPrint (3.61 x 2.11 in / 1083 x 633 px), MOO (3.66 x 2.16 in), and standard 0.125 in commercial business card bleed dimensions (3.75 x 2.25 in).",
    h1: "VistaPrint, MOO, and commercial business card sizes, bleed, and 300 DPI pixel specs",
    pageType: "guide",
    answer:
      "Standard US business cards finish at 3.5 x 2.0 inches (88.9 x 50.8 mm), but full-bleed upload dimensions differ by printer: standard commercial offset printers (and Trim Proof's starter business-card profile) use 0.125 inch bleed per side for a 3.75 x 2.25 inch (1125 x 675 px at 300 DPI) file, whereas VistaPrint's web uploader uses 3.61 x 2.11 inches (1083 x 633 px) and MOO US standard cards use 3.66 x 2.16 inches (1098 x 648 px). Always check your chosen printer's exact upload template before final production.",
    keywords: [
      "vistaprint business card size",
      "vistaprint business card dimensions",
      "vistaprint bleed size",
      "moo business card size",
      "moo business card template",
      "gotprint business card template",
      "standard business card bleed"
    ],
    intent:
      "Use this comparison guide when uploading a business card PDF to VistaPrint, MOO, GotPrint, UPrinting, or a local commercial offset shop and you need to understand why bleed pixel sizes differ.",
    checks: [
      "3.5 x 2.0 inch finished US business-card TrimBox",
      "0.125 inch commercial bleed (3.75 x 2.25 in / 1125 x 675 px @ 300 DPI) in Trim Proof's starter profile",
      "Inner safe area keeping names, titles, emails, and phone numbers clear of trim drift",
      "Embedded vector fonts for razor-sharp 7 pt–10 pt contact details",
      "CMYK PDF/X-1a conversion and preflight verification",
      "Crop marks toggled On for trade/local printers or Off when online uploaders forbid marks"
    ],
    steps: [
      "Check whether your print vendor expects standard 0.125 in commercial bleed (3.75 x 2.25 in) or a proprietary uploader canvas",
      "Verify whether the vendor wants crop marks turned OFF (most automated web uploaders crop directly to BleedBox without marks)",
      "Keep all contact text and logos well inside the safe zone (at least 0.125 in–0.15 in inside the 3.5 x 2.0 in trim edge)",
      "Generate a watermarked demo proof in Trim Proof to verify typography hierarchy and preflight checks",
      "Unlock a clean $12 PDF/X-1a export (with crop marks On or Off) and review the vendor's online proof preview before ordering"
    ],
    relatedSlugs: ["business-card-size-guide", "business-card-bleed-size", "business-card-pixel-size", "ai-business-card-generator"],
    specTable: {
      caption: "US Business Card Upload Specifications Across Major Printers (300 DPI)",
      headers: ["Printer / Workflow", "Finished Trim Size", "Full-Bleed Upload Size", "Pixels @ 300 DPI", "Safe Area", "Crop Marks Recommendation"],
      rows: [
        ["Standard Commercial / GotPrint / Printivity / Trim Proof", "3.50 x 2.00 in", "3.75 x 2.25 in (0.125 in bleed)", "1125 x 675 px", "3.25 x 1.75 in", "Check shop spec (On or Off)"],
        ["VistaPrint US Standard Card", "3.50 x 2.00 in", "3.61 x 2.11 in (~0.055 in bleed)", "1083 x 633 px", "3.36 x 1.86 in", "Turn crop marks OFF"],
        ["MOO US Standard Business Card", "3.50 x 2.00 in", "3.66 x 2.16 in (0.08 in bleed)", "1098 x 648 px", "3.34 x 1.84 in", "Turn crop marks OFF"],
        ["MOO Original (UK/MOO Size)", "3.30 x 2.16 in", "3.46 x 2.32 in (0.08 in bleed)", "1039 x 697 px", "3.14 x 2.00 in", "Not a 3.5 x 2 US card"]
      ]
    },
    sections: [
      {
        heading: "Why online print uploaders reject PDFs with crop marks",
        body:
          "Local offset print shops often request crop marks so bindery operators can align parent sheets visually. Automated web-to-print uploaders like VistaPrint and MOO impose thousands of cards gang-run via software—if crop marks sit inside the uploaded image area, they can print on the card corners! In Trim Proof's advanced export settings, you can toggle Crop Marks Off in one click."
      },
      {
        heading: "Trim Proof's 3.5 x 2.0 inch business card profile",
        body:
          "Trim Proof is an independent software studio (unaffiliated with VistaPrint, MOO, or GotPrint) that generates standard 3.5 x 2.0 inch trim business-card PDFs with 0.125 inch industry-standard bleed, embedded vector contact typography, and PDF/X-1a preflight checks. Always inspect your vendor's live proof preview before approving a print run."
      }
    ],
    faq: [
      {
        question: "Why is VistaPrint's full-bleed pixel size 1083 x 633 instead of 1125 x 675?",
        answer: "Standard commercial prepress adds 0.125 inch bleed on every side (3.75 x 2.25 in = 1125 x 675 px at 300 DPI), whereas VistaPrint's web template uses a smaller ~0.055 inch bleed per side (3.61 x 2.11 in = 1083 x 633 px). Keeping text safely inside 3.25 x 1.75 in protects your layout across workflows, though you should always verify alignment in VistaPrint's uploader preview."
      },
      {
        question: "Should I turn crop marks off when uploading to an online printer?",
        answer: "Usually yes for self-serve consumer uploaders (such as VistaPrint or MOO), which tell customers not to include printer marks, and often yes or optional for trade printers that read PDF TrimBox/BleedBox metadata directly. Trim Proof lets you toggle crop marks On or Off before exporting."
      },
      {
        question: "Does Trim Proof print or ship physical business cards?",
        answer: "No. Trim Proof generates and preflight-checks the print-ready PDF/X-1a file (free watermarked demo, $12 single clean export, or $49/month Pro) that you then upload or send to the commercial printer of your choice."
      }
    ]
  },
  {
    slug: "embed-fonts-in-pdf-for-print",
    title: "How to Embed Fonts in a PDF for Printing (Vector Type Guide)",
    metaDescription:
      "Why printers require embedded fonts in print-ready PDFs, embedded vector fonts vs outlined text vs rasterized AI text, and how pdffonts preflight verifies embedding.",
    h1: "Embed fonts in a PDF for printing: prevent missing glyphs and blurry raster text",
    pageType: "guide",
    answer:
      "Embedding fonts in a print PDF bundles the exact vector glyph outlines inside the file so the printer's RIP (Raster Image Processor) renders every character identically even if the print shop does not own your typeface. PDF/X-1a requires 100% of used fonts to be embedded; Trim Proof embeds real vector fonts in its deterministic PDF layer and verifies every font row via pdffonts preflight before unlocking paid downloads.",
    keywords: [
      "embed fonts in pdf",
      "how to embed fonts in pdf",
      "embed fonts pdf",
      "outline fonts pdf",
      "check fonts in pdf",
      "pdf/x-1a embedded fonts",
      "vector text for printing"
    ],
    intent:
      "Use this guide when a print shop rejects your PDF for unembedded fonts, when Courier/Arial unexpectedly replaces your brand headline, or when AI image generators produce blurry misspelled raster text.",
    checks: [
      "Every used typeface embedded (emb = yes) as verified by pdffonts inspection",
      "Deliverable text kept as crisp resolution-independent vector curves, never flattened into 72 DPI pixels",
      "PDF/X-1a:2001 compliance enforcing strict font embedding",
      "Text block bounding boxes checked so copy does not overflow past safe margins",
      "TrimBox and BleedBox geometry preserved",
      "Full preflight JSON evidence downloadable alongside the proof"
    ],
    steps: [
      "Avoid generating headlines or phone numbers inside pure AI raster image tools, which bake fuzzy pixels instead of fonts",
      "Compose all readable copy in a deterministic PDF/vector layer using licensed embeddable fonts",
      "Export through a PDF/X-1a workflow that forces font subset embedding",
      "Inspect the output with pdffonts (or Acrobat Preflight / Trim Proof's automated preflight gate) to confirm every font reports embedded = yes",
      "Verify kerning, line breaks, and safe-zone clearance on the final proof before sending to press"
    ],
    relatedSlugs: ["pdf-preflight-checker", "pdfx-1a-generator", "print-ready-pdf-generator", "prepress-checklist"],
    sections: [
      {
        heading: "Embedded vector fonts versus outlined text versus rasterized text",
        body:
          "Embedded fonts keep text searchable, lightweight, and hinted for crisp Platesetter imaging at 2400+ DPI. Outlining fonts (converting type to raw vector paths) removes font dependencies but can slightly thicken small stems and disables text selection. Rasterizing text—common in browser screenshots and raw AI image generators—turns sharp letterforms into stair-stepped halftone dots at small sizes."
      },
      {
        heading: "How Trim Proof verifies font embedding automatically",
        body:
          "Trim Proof never asks an image model to render your phone number or pricing copy. Background art is generated separately, deterministic vector typography is embedded directly into the PDF master, and preflight executes pdffonts on the converted PDF/X-1a file. If any font fails to embed, production download stays locked and your export credit is preserved."
      }
    ],
    faq: [
      {
        question: "How do I check if fonts are embedded in a PDF?",
        answer: "In Adobe Acrobat, press Ctrl+D / Cmd+D (Document Properties -> Fonts) and confirm every listed font says '(Embedded)' or '(Embedded Subset)'. On Linux/macOS or automated servers, running `pdffonts file.pdf` shows an `emb` column that must read `yes` for every row—which is the exact check Trim Proof runs during preflight."
      },
      {
        question: "Does PDF/X-1a automatically require embedded fonts?",
        answer: "Yes. Under the ISO 15930-1 (PDF/X-1a) standard, a file cannot pass compliance if any referenced font is unembedded."
      },
      {
        question: "Can Trim Proof embed missing fonts into an existing Word or third-party PDF?",
        answer: "No. Trim Proof is not a universal repair utility for external PDFs; it generates fresh print-ready PDF/X-1a proofs from briefs for supported starter products (flyers, posters, brochures, business cards, postcards, and letterhead) with embedded vector fonts built in."
      }
    ]
  },
  {
    slug: "print-resolution-300-dpi-guide",
    title: "300 DPI Print Resolution Guide & Effective PDF Image DPI Math",
    metaDescription:
      "Understand 300 DPI print resolution, how effective placed DPI is calculated in a PDF, exact 300 DPI pixel dimensions for cards, flyers, posters, and brochures.",
    h1: "300 DPI print resolution guide: pixel math and effective PDF image DPI checks",
    pageType: "guide",
    answer:
      "300 DPI (dots/pixels per inch at final printed dimensions) is the commercial printing standard for sharp continuous-tone photos and raster artwork viewed at reading distance. Effective DPI equals an image's pixel width divided by its placed width in inches on the page—ignoring meaningless metadata headers. Trim Proof generates high-resolution artwork and enforces a 300 DPI effective raster floor during preflight before any paid PDF/X-1a export is consumed.",
    keywords: [
      "300 dpi",
      "print resolution",
      "check pdf dpi",
      "check pdf resolution",
      "300 dpi pixel dimensions",
      "effective dpi print",
      "8.5 x 11 pixels 300 dpi"
    ],
    intent:
      "Use this guide when an online printer warns about low-resolution artwork, when a 72 DPI web PNG looks pixelated on paper, or when you need exact 300 DPI pixel dimensions for standard US print formats.",
    checks: [
      "Effective placed DPI >= 300 DPI calculated from actual pixel count divided by placed physical inches",
      "Full-bleed canvas dimensions (trim + 0.25 in) accounted for in pixel math",
      "Vector typography kept resolution-independent (sharp at 2400+ DPI platesetter output)",
      "CMYK output profile applied via Ghostscript PDF/X-1a pipeline",
      "TrimBox and BleedBox verified by pdfinfo",
      "Export credit protected if any placed raster slot drops below the 300 DPI floor"
    ],
    steps: [
      "Multiply your full-bleed physical width and height in inches by 300 to find the required source pixel dimensions",
      "Never upscale a tiny 400 px web logo to 2400 px and assume it becomes print-sharp—upscaling adds pixels without adding detail",
      "Keep logos, headlines, and body copy as embedded vector elements rather than raster images",
      "Check effective placed DPI at 100% physical print size rather than trusting an image file's EXIF/DPI tag",
      "Run Trim Proof preflight to record exact `widthPx x heightPx over inches = effective DPI` evidence in the preflight report"
    ],
    relatedSlugs: ["pdf-preflight-checker", "business-card-pixel-size", "flyer-size-guide", "poster-size-guide"],
    specTable: {
      caption: "Exact 300 DPI Pixel Chart (Trim Only vs Full 0.125 in Bleed)",
      headers: ["Print Product", "Trim Size (Inches)", "Trim Pixels @ 300 DPI", "Full-Bleed Size (Inches)", "Full-Bleed Pixels @ 300 DPI"],
      rows: [
        ["Business Card", "3.5 x 2.0 in", "1050 x 600 px", "3.75 x 2.25 in", "1125 x 675 px"],
        ["Postcard (Standard)", "6.0 x 4.0 in", "1800 x 1200 px", "6.25 x 4.25 in", "1875 x 1275 px"],
        ["Flyer / Letterhead", "8.5 x 11.0 in", "2550 x 3300 px", "8.75 x 11.25 in", "2625 x 3375 px"],
        ["Tri-Fold Brochure (Flat)", "11.0 x 8.5 in", "3300 x 2550 px", "11.25 x 8.75 in", "3375 x 2625 px"],
        ["Tabloid Poster", "11.0 x 17.0 in", "3300 x 5100 px", "11.25 x 17.25 in", "3375 x 5175 px"],
        ["Large Poster (Reference)", "18.0 x 24.0 in", "5400 x 7200 px", "18.25 x 24.25 in", "5475 x 7275 px"]
      ]
    },
    sections: [
      {
        heading: "Why changing '72 DPI to 300 DPI' in image metadata does nothing",
        body:
          "A 600 x 300 pixel PNG placed across a 6 x 3 inch flyer banner prints at exactly 100 effective DPI (600 / 6 = 100), regardless of whether its metadata header says 72 DPI or 300 DPI. Print preflight tools—including Trim Proof—measure effective DPI by dividing real pixel dimensions by placed physical inches on the PDF page."
      },
      {
        heading: "How Trim Proof enforces the 300 DPI floor",
        body:
          "Trim Proof's LayoutSpec schema rejects asset slots configured below 300 DPI, generates fallback deterministic print assets at 600 DPI, and computes effective placed DPI for every artwork slot during preflight. Free demo proofs are watermarked; clean production PDF/X-1a exports unlock with a $12 credit or $49/month Pro subscription."
      }
    ],
    faq: [
      {
        question: "How many pixels is 8.5 x 11 at 300 DPI?",
        answer: "An 8.5 x 11 inch US Letter page is 2550 x 3300 pixels at 300 DPI without bleed, or 2625 x 3375 pixels (8.75 x 11.25 inches) when including a standard 0.125 inch bleed on all four sides."
      },
      {
        question: "Is 150 DPI ever acceptable for printing?",
        answer: "For handheld pieces like business cards, postcards, brochures, and flyers, 150 DPI looks noticeably soft and printers expect 300 DPI. Large-format banners or posters viewed from 6+ feet away sometimes use 150–200 DPI, though Trim Proof's 11 x 17 poster profile maintains the full 300 DPI standard."
      },
      {
        question: "How do I check the DPI of images inside an existing PDF?",
        answer: "Tools like Adobe Acrobat Pro (Output Preview / Object Inspector / Preflight) or `pdfimages -list` from Poppler report the pixel dimensions and effective PPI of embedded raster streams inside a PDF."
      }
    ]
  },
  {
    slug: "eddm-direct-mail-postcard-size-guide",
    title: "Direct Mail & USPS EDDM Postcard Size & Bleed Guide",
    metaDescription:
      "Compare standard direct-mail postcard sizes (4 x 6, 5 x 7, 6 x 9) versus USPS Every Door Direct Mail (EDDM) flat dimensions (6.5 x 9, 6 x 11, 8.5 x 11) and bleed setup.",
    h1: "Direct mail and USPS EDDM postcard sizes: mailing rules, bleed, and print-ready PDFs",
    pageType: "guide",
    answer:
      "Direct-mail postcards follow two distinct USPS rule sets: First-Class Mail postcard rates cover cards from 3.5 x 5 inches up to 4.25 x 6 inches (including standard 6 x 4 inch postcards), whereas USPS Every Door Direct Mail (EDDM-Retail) requires Marketing Mail Flats where at least one dimension exceeds 6.125 inches high or 11.5 inches long (popular print sizes include 6.25 x 9, 6.5 x 9, 6.5 x 12, and 8.5 x 11 inches). Trim Proof currently generates checked 6 x 4 inch (6.25 x 4.25 in full-bleed) starter postcard PDF/X-1a proofs and 8.5 x 11 flyer layouts; always verify USPS Domestic Mail Manual rules, indicia placement, and printer templates before printing.",
    keywords: [
      "eddm postcard size",
      "eddm postcard dimensions",
      "every door direct mail sizes",
      "eddm postcard template",
      "direct mail postcard size",
      "6x9 postcard size",
      "6x11 postcard size",
      "4x6 direct mail postcard"
    ],
    intent:
      "Use this guide when planning a local direct-mail or USPS EDDM print campaign and you need to confirm which dimensions qualify for First-Class Card rates versus EDDM Flats—plus bleed and address-panel clearance.",
    checks: [
      "Distinguish standard 6 x 4 in First-Class postcards (supported starter profile) from oversized EDDM Flats",
      "0.125 inch full-bleed margin on all four edges (6.25 x 4.25 in / 1875 x 1275 px @ 300 DPI for 6 x 4 cards)",
      "Clear white/light address, barcode, and postage indicia zones per USPS layout rules",
      "Embedded vector offer headlines, promo codes, phone numbers, and return addresses",
      "CMYK output profile and PDF/X-1a preflight verification",
      "Paper caliper/thickness verification (minimum 0.007 in for postcards; EDDM flats > 0.009 in) confirmed directly with your print vendor"
    ],
    steps: [
      "Decide whether you are mailing a targeted address list at First-Class postcard postage (4 x 6 in) or saturating carrier routes via USPS EDDM Flats (e.g., 6.5 x 9 in or 8.5 x 11 in)",
      "Confirm the exact EDDM Retail indicia text, facing slip, and clear address/barcode zone requirements with USPS or your mail-house printer",
      "Add 0.125 inch bleed on all four edges and keep critical offer details inside the safe margin",
      "For standard 6 x 4 inch direct-mail postcards, create a free Trim Proof demo proof to inspect bleed, safe margins, vector text, and preflight checks",
      "Have your mail-service provider or local USPS Business Mail Entry Unit review final mailpiece compliance before printing thousands of pieces"
    ],
    relatedSlugs: ["postcard-size-guide", "postcard-maker", "postcard-pdf-template", "what-is-bleed-in-printing"],
    specTable: {
      caption: "Direct Mail Postcard vs USPS EDDM Size Reference (300 DPI + 0.125 in Bleed)",
      headers: ["Mail Category", "Common Trim Size", "Full-Bleed PDF Size", "300 DPI Pixels", "Qualifies for EDDM?", "Trim Proof Starter Profile"],
      rows: [
        ["Standard Postcard (First-Class Card Rate)", "6.0 x 4.0 in", "6.25 x 4.25 in", "1875 x 1275 px", "No (too small for EDDM Flat)", "Supported (`postcard` profile)"],
        ["Oversized First-Class Card Max", "6.0 x 4.25 in", "6.25 x 4.50 in", "1875 x 1350 px", "No (under 6.125 in height)", "Use custom printer template"],
        ["Popular EDDM Retail Postcard", "9.0 x 6.5 in", "9.25 x 6.75 in", "2775 x 2025 px", "Yes (height > 6.125 in)", "Use custom printer template"],
        ["Jumbo EDDM Postcard", "12.0 x 6.5 in", "12.25 x 6.75 in", "3675 x 2025 px", "Yes (length > 11.5 in & height > 6.125 in)", "Use custom printer template"],
        ["Full-Sheet EDDM Mailer", "8.5 x 11.0 in", "8.75 x 11.25 in", "2625 x 3375 px", "Yes (when printed on 0.009 in+ cardstock)", "8.5 x 11 geometry supported (`flyer`)"]
      ]
    },
    sections: [
      {
        heading: "Why a 4 x 6 postcard is rejected for USPS EDDM",
        body:
          "One of the costliest direct-mail mistakes is printing 5,000 standard 4 x 6 postcards for an Every Door Direct Mail drop. USPS EDDM requires Marketing Mail Flats: the piece must be more than 10.5 inches long OR more than 6.125 inches high OR more than 0.25 inches thick (and no larger than 15 x 12 x 0.75 inches). A 4 x 6 postcard is great for targeted customer lists, while Trim Proof's 9 x 6.5 in EDDM Flat (`eddm_flat`) profile covers direct carrier-route mailers."
      },
      {
        heading: "Bounded scope: what Trim Proof generates vs what your mail house verifies",
        body:
          "Trim Proof generates checked 2-sided 9 x 6.5 inch USPS EDDM flat proofs (`eddm_flat`), 6 x 4 inch postcard proofs, and 8.5 x 11 flyer proofs with ISO PDF/X-1a:2001 preflight, embedded static vector copy, 100% K vector QR codes, and 0.125 in bleed—or repairs existing PDFs via 1-Click Fix My Existing PDF. Trim Proof is not a printing or mailing vendor and does not certify USPS machinability, postage rates, or EDDM indicia compliance."
      }
    ],
    faq: [
      {
        question: "What is the minimum size for an EDDM postcard?",
        answer: "To qualify as a USPS Marketing Mail Flat for Every Door Direct Mail (EDDM), a rectangular mailpiece must exceed at least one letter-size maximum: greater than 6.125 inches high, OR greater than 11.5 inches long (with >10.5 in length often cited alongside flat thickness/flexibility rules—6.25 x 9 in and 6.5 x 9 in are the safest standard minimum EDDM print sizes), and at least 0.009 inches thick on most flat specs. Always confirm current USPS DMM standards before printing."
      },
      {
        question: "Does Trim Proof support 9 x 6.5 EDDM postcards as well as 6 x 4 postcards?",
        answer: "Yes. Trim Proof natively supports both 9 x 6.5 inch 2-sided USPS EDDM Direct-Mail Flats (`eddm_flat`, 9.25 x 6.75 in full bleed) and 6 x 4 inch First-Class postcards (`postcard`, 6.25 x 4.25 in full bleed) with mailing-back overlays, 100% K vector QR codes, and ISO PDF/X-1a:2001 (%PDF-1.3) preflight."
      },
      {
        question: "Can Trim Proof guarantee USPS or mail-house acceptance?",
        answer: "No. Postal regulations, barcode clear zones, paper stock caliper, and mail-house templates change and vary by vendor. Always have your commercial printer or mail house approve the final proof before production."
      }
    ]
  },
  {
    slug: "rack-card-size-and-bleed-guide",
    title: "Rack Card Size, Dimensions & Bleed Guide (4 x 9 in @ 300 DPI)",
    metaDescription:
      "Standard 4 x 9 inch rack card dimensions, 4.25 x 9.25 inch full-bleed PDF setup, 1275 x 2775 px at 300 DPI, #10 envelope fit, and top-pocket headline rules.",
    h1: "Rack card size and bleed guide: 4 x 9 inch dimensions, 300 DPI pixels, and #10 envelope fit",
    pageType: "guide",
    answer:
      "The standard US commercial rack card trim size is 4.0 x 9.0 inches (101.6 x 228.6 mm), which equals 1200 x 2700 pixels at 300 DPI. Adding an industry-standard 0.125 inch bleed on all four edges creates a 4.25 x 9.25 inch full-bleed PDF (1275 x 2775 pixels at 300 DPI), with critical copy kept inside a 3.75 x 8.75 inch safe area and the primary headline placed in the top 2.0 to 2.5 inches so it remains visible inside hotel, clinic, and retail display pockets. Trim Proof currently generates checked starter PDF/X-1a proofs for 11 x 8.5 inch tri-fold brochures (which fold to ~3.67 x 8.5 inches for standard rack pockets), 8.5 x 11 flyers, and 6 x 4 postcards; use your print vendor's 4.25 x 9.25 inch template for flat single-panel 4 x 9 rack cards.",
    keywords: [
      "rack card size",
      "rack card dimensions",
      "standard rack card size",
      "4x9 rack card template",
      "rack card bleed size",
      "rack card size in pixels",
      "4 x 9 print dimensions"
    ],
    intent:
      "Use this specification guide when setting up a 4 x 9 inch promotional rack card, tourism display card, service menu, or #10 business-envelope stuffer for commercial printing.",
    checks: [
      "4.0 x 9.0 inch finished rack card TrimBox (1200 x 2700 px @ 300 DPI)",
      "4.25 x 9.25 inch full-bleed BleedBox (+0.125 in bleed per side = 1275 x 2775 px @ 300 DPI)",
      "3.75 x 8.75 inch safe zone (0.125 in–0.25 in inset) keeping pricing, QR codes, and phone numbers clear of guillotine drift",
      "Top 2.0–2.5 inch display-pocket visibility zone for brand logo and primary value proposition",
      "100% embedded vector fonts and 300 DPI placed raster image floor",
      "CMYK PDF/X-1a output profile matched to your commercial print shop"
    ],
    steps: [
      "Confirm whether your piece is a flat 4.0 x 9.0 inch single-panel rack card or an 11.0 x 8.5 inch tri-fold brochure (~3.67 x 8.5 in folded) sitting in the same 4-inch literature pocket",
      "Set full-bleed canvas dimensions to 4.25 x 9.25 inches (1275 x 2775 px at 300 DPI) and extend background photography all the way to the outer bleed edge",
      "Place your boldest headline and logo within the top 2.25 inches so stacked display pockets do not hide your hook",
      "Drop your exported PDF into the free in-browser PDF Preflight Inspector on this page to verify BleedBox, TrimBox, and embedded fonts",
      "If a tri-fold rack brochure, 8.5 x 11 flyer, or 6 x 4 postcard fits your campaign, generate a checked PDF/X-1a proof directly in Trim Proof"
    ],
    relatedSlugs: ["tri-fold-brochure-template", "brochure-size-guide", "what-is-bleed-in-printing", "pdf-preflight-checker"],
    specTable: {
      caption: "Rack Card & Display-Pocket Format Comparison (300 DPI + 0.125 in Bleed)",
      headers: ["Print Format", "Finished Trim Size", "Full-Bleed PDF Size", "300 DPI Pixels", "Fits #10 Envelope?", "Trim Proof Support"],
      rows: [
        ["Standard Commercial Rack Card", "4.00 x 9.00 in", "4.25 x 9.25 in", "1275 x 2775 px", "Yes (4.125 x 9.5 in #10)", "Inspect PDF on page / vendor template"],
        ["Compact Rack / Slim Jim Card", "3.50 x 8.50 in", "3.75 x 8.75 in", "1125 x 2625 px", "Yes (generous clearance)", "Inspect PDF on page / vendor template"],
        ["Tri-Fold Brochure (Folded Rack Fit)", "11.0 x 8.5 in flat (~3.67 x 8.5 folded)", "11.25 x 8.75 in", "3375 x 2625 px", "Yes (standard #10 insert)", "Supported (`brochure` profile)"],
        ["Half-Page Vertical Handout", "4.25 x 11.00 in", "4.50 x 11.25 in", "1350 x 3375 px", "No (11 in height)", "Inspect PDF on page / vendor template"],
        ["Direct-Mail Postcard", "6.00 x 4.00 in", "6.25 x 4.25 in", "1875 x 1275 px", "Fits A6 / mailed standalone", "Supported (`postcard` profile)"]
      ]
    },
    sections: [
      {
        heading: "Why 4 x 9 rack cards double as #10 envelope mail inserts",
        body:
          "A standard US #10 business envelope measures 4.125 x 9.5 inches. Because a finished 4.0 x 9.0 inch rack card slides into a #10 envelope without folding—though thick 14 pt or 16 pt cardstock requires verifying automated inserter tolerances—hospitality, healthcare, and home-service brands routinely print one run for both lobby display racks and invoice mailings."
      },
      {
        heading: "Now natively supported: build 4 x 9 rack cards or fix existing rack card PDFs",
        body:
          "Trim Proof natively supports 4.0 x 9.0 inch 1- and 2-sided Rack Cards (`rack_card`, 4.25 x 9.25 in full bleed / 1275 x 2775 px at 300 DPI) alongside 8 other commercial formats—plus 1-Click Fix My Existing PDF if you already exported a 4 x 9 PDF from Canva or Figma. Trim Proof is software only and does not print or ship physical cards."
      }
    ],
    faq: [
      {
        question: "What is the standard rack card size in inches and pixels?",
        answer: "Standard US rack card trim size is 4 x 9 inches (1200 x 2700 pixels at 300 DPI). With a standard 0.125 inch bleed on every edge, your print-ready PDF should measure 4.25 x 9.25 inches (1275 x 2775 pixels at 300 DPI)."
      },
      {
        question: "Does a 4 x 9 rack card fit in a #10 business envelope?",
        answer: "Yes, a 4.0 x 9.0 inch card fits physically inside a standard 4.125 x 9.5 inch #10 envelope, though high-speed mechanical mail inserters often prefer slightly narrower inserts (such as 3.875 x 8.875 in or a folded 11 x 8.5 tri-fold brochure at ~3.67 x 8.5 in). Confirm clearance with your mail house before ordering."
      },
      {
        question: "Can I check my 4 x 9 rack card PDF for bleed and embedded fonts here?",
        answer: "Yes. Drop your exported PDF into the free browser-local PDF Preflight Inspector on this page to verify whether TrimBox, 0.125 in BleedBox, embedded vector fonts, and PDF/X OutputIntent are present without uploading your file to a server."
      }
    ]
  },
  {
    slug: "door-hanger-size-and-bleed-guide",
    title: "Door Hanger Size, Die-Cut Hole & Bleed Guide (300 DPI)",
    metaDescription:
      "Standard door hanger sizes (3.5 x 8.5, 4.25 x 11, and 5.5 x 17 in), 0.125 in full-bleed pixel math at 300 DPI, and doorknob die-cut hole safety clearance.",
    h1: "Door hanger size and bleed guide: dimensions, 300 DPI pixels, and die-cut hole clearance",
    pageType: "guide",
    answer:
      "The two most common US commercial door hanger sizes are 3.5 x 8.5 inches (3.75 x 8.75 in full-bleed / 1125 x 2625 px at 300 DPI) and 4.25 x 11.0 inches (4.50 x 11.25 in full-bleed / 1350 x 3375 px at 300 DPI). In addition to a 0.125 inch outer bleed and 0.125–0.25 inch inner safe margin, door hangers require keeping headlines, logos, and QR codes clear of the top die-cut doorknob hole (typically a 1.25 to 1.50 inch circle centered ~0.75–1.0 inch from the top trim edge with an access slit). Trim Proof does not generate custom die-cut dielines or sell printed door hangers; always align die-cut artwork to your print vendor's exact dieline template and inspect your exported PDF locally with the preflight tool on this page.",
    keywords: [
      "door hanger size",
      "door hanger dimensions",
      "standard door hanger size",
      "door hanger template dimensions",
      "4.25 x 11 door hanger size",
      "3.5 x 8.5 door hanger bleed"
    ],
    intent:
      "Use this guide when preparing local home-service, real-estate, municipal, or political door hanger PDFs so die-cut doorknob punches and outer guillotines never slice through your headline or phone number.",
    checks: [
      "0.125 inch full-bleed extension beyond all four outer trim edges",
      "Top die-cut knob hole (1.25–1.50 in diameter) + slit + 0.25 in collar kept 100% free of text and logos",
      "300 DPI effective resolution across background photos (1350 x 3375 px for 4.25 x 11 full-bleed)",
      "100% embedded vector fonts for street numbers, promo codes, and phone numbers",
      "Non-printing vendor dieline spot-color layer removed or set to non-printing per shop instructions",
      "CMYK PDF/X-1a conversion to prevent muddy four-color black body text"
    ],
    steps: [
      "Download the exact die-cut PDF/AI template from the commercial printer producing your door hangers (hole center and slit angles vary by die!)",
      "Extend background colors 0.125 inches past the outer cut line AND all the way across the doorknob hole so no white ring shows around the punch",
      "Keep all readable copy below the top ~2.25–2.50 inches (or outside a 0.25 inch safety ring around the vendor's knob circle and slit)",
      "Delete or hide the vendor's visible template guide layer before exporting your print PDF unless the shop explicitly uses a named spot dieline",
      "Drop your exported PDF into the free browser PDF Inspector on this page to confirm bleed dimensions, font embedding, and color streams"
    ],
    relatedSlugs: ["flyer-size-guide", "eddm-direct-mail-postcard-size-guide", "what-is-bleed-in-printing", "pdf-preflight-checker"],
    specTable: {
      caption: "Standard US Door Hanger Dimensions & 300 DPI Bleed Reference",
      headers: ["Door Hanger Style", "Finished Trim Size", "Full-Bleed PDF Size", "300 DPI Pixels", "Typical Knob Hole Zone", "Common Use Case"],
      rows: [
        ["Standard Compact Hanger", "3.50 x 8.50 in", "3.75 x 8.75 in", "1125 x 2625 px", "Top 2.0–2.25 in center", "HVAC, lawn care, hotel DND"],
        ["Marketing Half-Sheet Hanger", "4.25 x 11.00 in", "4.50 x 11.25 in", "1350 x 3375 px", "Top 2.25–2.50 in center", "Roofing, solar, local campaigns"],
        ["Narrow Rip-Card Hanger", "3.50 x 11.00 in", "3.75 x 11.25 in", "1125 x 3375 px", "Top 2.25 in + bottom perf", "Coupons / tear-off business card"],
        ["Jumbo Event / Service Hanger", "5.50 x 17.00 in", "5.75 x 17.25 in", "1725 x 5175 px", "Top 2.50–2.75 in center", "Multi-service menus & maps"]
      ]
    },
    sections: [
      {
        heading: "Two classic door hanger prepress mistakes: forgetting hole bleed and leaving the guide line on",
        body:
          "First, designers often leave a white circle where the doorknob hole will be punched—if the mechanical die shifts by even 1/16 inch, a crescent of unprinted white cardstock shows around the knob. Always run your background color solidly across the hole area and let the steel rule die punch it out! Second, leaving the printer's cyan/magenta dieline visible on your flattened artwork layer causes the dashed circle and slit line to print literally onto every hanger."
      },
      {
        heading: "When to use a vendor dieline vs Trim Proof's flat flyer and postcard profiles",
        body:
          "Because steel-rule doorknob dies differ between trade printers (1.25 in vs 1.5 in hole, angled vs vertical slit, optional bottom perforation), Trim Proof does not guess die-cut coordinates. For flat neighborhood leave-behinds and mailers—such as 8.5 x 11 flyers or 6 x 4 postcards—you can generate a checked PDF/X-1a proof directly in Trim Proof."
      }
    ],
    faq: [
      {
        question: "What is the most popular door hanger size?",
        answer: "3.5 x 8.5 inches and 4.25 x 11 inches are the two industry standards in North America. 3.5 x 8.5 inches is economical for high-volume neighborhood canvassing, while 4.25 x 11 inches (half of an 8.5 x 11 sheet widthwise) provides generous room for service checklists, photos, and offers."
      },
      {
        question: "How big is the hole on a standard door hanger?",
        answer: "Most commercial steel-rule dies punch a 1.25 inch or 1.50 inch diameter hole positioned roughly 0.5 to 0.75 inches below the top edge, connected to the side or top by a slit. Always use your specific printer's dieline PDF so your headline clears both the hole and slit."
      },
      {
        question: "Does Trim Proof support 4.25 x 11 door hangers?",
        answer: "Yes. Trim Proof natively supports 4.25 x 11.0 inch 1- and 2-sided Door Hangers (`door_hanger`, 4.50 x 11.25 in full bleed / 1350 x 3375 px) with safe top doorknob drop clearance alongside 8 other commercial print formats—plus 1-Click Fix My Existing PDF and the free browser inspector above. Trim Proof does not stamp custom steel-rule dies or print physical hangers."
      }
    ]
  },
  {
    slug: "figma-to-cmyk-print-ready-pdf",
    title: "How to Export Figma to a CMYK Print-Ready PDF (Bleed & PDF/X Guide)",
    metaDescription:
      "Why native Figma PDF exports lack CMYK ICC profiles, BleedBox/TrimBox metadata, and embedded fonts—plus exact 72-unit frame math and PDF/X-1a print handoff options.",
    h1: "Figma to CMYK print-ready PDF: frame math, bleed, fonts, and PDF/X-1a handoff",
    pageType: "guide",
    answer:
      "Figma is a screen-first sRGB vector tool whose native 'Export -> PDF' produces an RGB PDF 1.4/1.7 file without CMYK ICC profiles, without separate /TrimBox and /BleedBox metadata, and often with outlined curves instead of embedded fonts. In Figma, 1 physical inch equals 72 frame units (so a 3.5 x 2.0 in business card with 0.125 in bleed is a 270 x 162 px frame, while embedded photos must be exported/sourced at 4.1667x = 300 DPI). You can drop any Figma PDF into the free in-browser PDF Inspector below to see exactly what boxes and color streams it contains, or generate a native CMYK PDF/X-1a proof with embedded vector fonts directly in Trim Proof.",
    keywords: [
      "figma to print ready pdf",
      "figma cmyk",
      "figma bleed and crop marks",
      "figma export pdf for print",
      "figma business card print",
      "figma pdf/x-1a",
      "convert figma pdf to cmyk"
    ],
    intent:
      "Use this technical workflow guide when a product designer or startup founder builds a business card, flyer, poster, or postcard in Figma and the commercial printer asks for CMYK PDF/X-1a with 0.125 in bleed and embedded fonts.",
    checks: [
      "Figma frame sized at 72 units per physical inch including +0.125 in bleed per side (+18 units total width and height)",
      "Placed raster photos sized at >= 300 pixels per printed inch (4.1667x Figma frame units)",
      "Separate /TrimBox and /BleedBox metadata required by automated commercial print RIPs",
      "CMYK ICC conversion (US Web Coated SWOP v2, GRACoL2013, or FOGRA39) replacing unprofiled sRGB",
      "100% pure K black (0/0/0/100) for small body text rather than 4-color converted RGB black",
      "PDF/X-1a:2001 compliance and embedded vector font verification"
    ],
    steps: [
      "Size your Figma frame in PDF points (inches x 72): e.g., 270 x 162 for a full-bleed 3.75 x 2.25 in business card, or 630 x 810 for an 8.75 x 11.25 in US Letter flyer",
      "Ensure any raster photo inside the frame has at least inches x 300 real source pixels (e.g., 1125 x 675 px for a full-bleed business card)",
      "Drop your Figma PDF export into the free browser-local PDF Preflight Inspector on this page to audit its MediaBox, TrimBox, BleedBox, fonts, and RGB streams",
      "For commercial offset runs demanding PDF/X-1a, CMYK ICC profiles, and explicit TrimBox/BleedBox, convert through desktop prepress software or generate a checked proof in Trim Proof",
      "Toggle crop marks On for local offset print shops or Off for automated uploaders like VistaPrint and MOO"
    ],
    relatedSlugs: ["pdf-preflight-checker", "canva-print-ready-pdf", "rich-black-cmyk-print-guide", "pdfx-1a-generator"],
    specTable: {
      caption: "Figma Frame Units (72 pt/in) vs 300 DPI Raster Pixels & Prepress Requirements",
      headers: ["Print Piece", "Trim Size", "Figma Frame w/ 0.125 in Bleed (72x)", "Required Raster Image Pixels (300 DPI)", "Native Figma PDF Gap"],
      rows: [
        ["Business Card", "3.5 x 2.0 in", "270 x 162 units", "1125 x 675 px (4.17x)", "sRGB only, no /TrimBox or /BleedBox"],
        ["Postcard", "6.0 x 4.0 in", "450 x 306 units", "1875 x 1275 px (4.17x)", "sRGB only, 4-color converted black text"],
        ["US Letter Flyer / Letterhead", "8.5 x 11.0 in", "630 x 810 units", "2625 x 3375 px (4.17x)", "No PDF/X-1a OutputIntent"],
        ["Tri-Fold Brochure", "11.0 x 8.5 in", "810 x 630 units", "3375 x 2625 px (4.17x)", "No /TrimBox, manual fold-panel math"],
        ["Tabloid Poster", "11.0 x 17.0 in", "810 x 1242 units", "3375 x 5175 px (4.17x)", "Heavy outlined vector file size, sRGB"]
      ]
    },
    sections: [
      {
        heading: "Why '300x' sizing in Figma makes giant 4-foot PDFs!",
        body:
          "A frequent Figma-to-print mistake is creating a business card frame at 1125 x 675 'pixels' in Figma and clicking Export PDF. Because PDF treats 1 Figma unit as 1 PDF point (1/72 inch), a 1125 x 675 frame exports as a massive 15.625 x 9.375 inch poster! Keep the Figma frame at 72 units per inch (270 x 162 units for a 3.75 x 2.25 in full-bleed card) while placing high-resolution 1125 x 675 px images inside that 270 x 162 frame."
      },
      {
        heading: "Repair Figma PDFs in 1 click—or generate fresh PDF/X-1a files in Trim Proof Studio",
        body:
          "Trim Proof does not open raw `.fig` project files, but you can drop any exported Figma PDF into our free inspector above or run 1-Click Fix My Existing PDF (`/app?tab=fix_pdf`) to add 0.125 in mirrored bleed, stamp /TrimBox and /BleedBox, and convert RGB vectors/photos into SWOP v2, GRACoL2013, or FOGRA39 CMYK ISO PDF/X-1a:2001—or design fresh across all 9 formats directly in Trim Proof Studio."
      }
    ],
    faq: [
      {
        question: "Does Figma support CMYK or PDF/X-1a natively?",
        answer: "No. Figma's native canvas and PDF exporter operate in sRGB/Display P3 without CMYK ICC output profiles or PDF/X-1a conformance tags. Commercial offset printers either convert RGB files automatically on their RIP (which can shift saturated colors and turn black body copy into 4-color rich black) or require a true CMYK PDF/X-1a file."
      },
      {
        question: "Why did my Figma PDF export at 15.6 x 9.4 inches instead of 3.5 x 2 inches?",
        answer: "Figma's PDF exporter maps 1 frame pixel to 1 PDF point (72 points = 1 inch). Typing 300-DPI pixel numbers (1050 x 600 or 1125 x 675) as your frame dimensions makes the physical PDF 4.1667x too large. Divide 300-DPI pixels by 4.1667 (or multiply physical inches by 72) to size Figma frames for PDF export."
      },
      {
        question: "Can I inspect my Figma PDF right here without creating an account?",
        answer: "Yes. Drop your exported PDF into the free browser-local PDF Preflight Inspector above—it checks physical inch dimensions (catching the 4.17x frame-size bug immediately!), TrimBox/BleedBox tags, fonts, and RGB image streams locally on your device."
      }
    ]
  },
  {
    slug: "word-and-powerpoint-to-print-ready-pdf",
    title: "Word & PowerPoint to Print-Ready PDF Guide (Bleed, Fonts & CMYK)",
    metaDescription:
      "How to avoid white borders, missing fonts, 220 PPI downsampled images, and RGB color shifts when saving Microsoft Word or PowerPoint flyers and letterhead to PDF for print.",
    h1: "Word and PowerPoint to print-ready PDF: fixing bleed, font embedding, and image resolution",
    pageType: "guide",
    answer:
      "Microsoft Word and PowerPoint export screen-oriented RGB PDFs fixed to standard trim dimensions (such as 8.5 x 11.0 inches with zero bleed), compress placed images down to 150–220 PPI by default, and omit /BleedBox, /TrimBox, crop marks, and CMYK PDF/X-1a OutputIntents. To prepare an Office document for commercial printing, you must disable image compression, set a custom page size +0.25 inches wider and taller (e.g., 8.75 x 11.25 in) if background graphics touch the edge, and enable ISO 19005-1 / font embedding—or generate a fresh checked flyer, letterhead, brochure, poster, or business-card PDF/X-1a proof in Trim Proof.",
    keywords: [
      "convert word to print ready pdf",
      "word flyer template print",
      "powerpoint to print ready pdf",
      "microsoft word bleed for printing",
      "embed fonts word pdf",
      "save word as cmyk pdf"
    ],
    intent:
      "Use this troubleshooting guide when an office manager, marketer, or founder laid out a flyer, letterhead, or handout in Word or PowerPoint and the commercial print shop flagged missing bleed, low-DPI images, or unembedded fonts.",
    checks: [
      "Custom page dimensions enlarged by +0.25 in (8.75 x 11.25 in for an 8.5 x 11 flyer) whenever color touches the edge",
      "Office automatic 220 PPI image downsampling turned OFF ('Do not compress images in file' + High fidelity)",
      "All used fonts embedded in the exported PDF (note: some cloud/restricted fonts refuse embedding)",
      "0.25 inch+ safe margin from the finished trim line (0.375 in from the outer 8.75 x 11.25 bleed edge)",
      "Awareness that Office exports RGB colors rather than profiled CMYK PDF/X-1a",
      "Local preflight verification via the free browser PDF Inspector on this page"
    ],
    steps: [
      "In Word or PowerPoint, open File -> Options -> Advanced -> Image Size and Quality and check 'Do not compress images in file' with Default resolution set to 'High fidelity'",
      "If any banner or background reaches the paper edge, set a custom page/slide size of 8.75 x 11.25 inches (for 8.5 x 11 finished trim) and move margins inward by an extra 0.125 inches",
      "When exporting to PDF, enable 'Bitmap text when fonts may not be embedded' or verify font embedding—avoid proprietary system fonts that block embedding",
      "Drop your exported PDF into the free browser-local PDF Preflight Inspector on this page to check exact page inches, BleedBox, and unembedded fonts",
      "When a print shop requires true CMYK PDF/X-1a with exterior crop marks and verified TrimBox/BleedBox, build a fresh proof from your brief in Trim Proof"
    ],
    relatedSlugs: ["flyer-pdf-template", "letterhead-pdf-template", "embed-fonts-in-pdf-for-print", "pdf-preflight-checker"],
    specTable: {
      caption: "Microsoft Word / PowerPoint PDF Export vs Commercial Print Shop Requirements",
      headers: ["Print Check", "Default Word / PowerPoint PDF", "Office Workaround", "Trim Proof PDF/X-1a Studio"],
      rows: [
        ["Page Bleed (+0.125 in)", "None (8.50 x 11.00 in clip / white border)", "Manual custom 8.75 x 11.25 in page size", "Automatic /TrimBox + /BleedBox metadata"],
        ["Crop Marks", "Not supported natively", "None (risks shop scaling errors)", "1-click exterior 0.45 pt crop marks On/Off"],
        ["Image Resolution", "Downsampled to 150–220 PPI by default", "Enable 'Do not compress / High fidelity'", "Enforced >= 300 DPI placed raster gate"],
        ["Font Embedding", "Partial; restricted fonts silently omitted", "Check font embedding options + inspect", "100% embedded vector fonts verified via pdffonts"],
        ["Color & Standard", "sRGB only, standard PDF 1.5/1.7", "No native CMYK ICC or PDF/X-1a", "Ghostscript CMYK ICC -> ISO PDF/X-1a:2001"]
      ]
    },
    sections: [
      {
        heading: "Why desktop-printer Word flyers fail on commercial offset presses",
        body:
          "Office printers leave a 0.16–0.25 inch white grip margin around an 8.5 x 11 sheet, whereas commercial print shops print oversized parent sheets and guillotine-cut through ink so color reaches the edge cleanly. When you send an 8.5 x 11 Word PDF without bleed, the shop must either leave a white border, shrink/stretch your page slightly (distorting margins), or reject the file."
      },
      {
        heading: "Bounded scope: inspect existing Office PDFs free or generate fresh proofs",
        body:
          "Trim Proof does not accept `.docx` or `.pptx` uploads or repair existing Office PDFs. You can drop any PDF exported from Word or PowerPoint into our free browser-local PDF Inspector above to diagnose dimensions and font embedding immediately, or paste your copy into Trim Proof to generate a checked flyer, letterhead, tri-fold brochure, poster, postcard, or business-card PDF/X-1a proof."
      }
    ],
    faq: [
      {
        question: "Can Microsoft Word or PowerPoint export a CMYK PDF/X-1a file?",
        answer: "Not natively. Word and PowerPoint work in RGB color space and export standard RGB PDFs (or PDF/A archival files), without CMYK ICC OutputIntents or separate /TrimBox and /BleedBox metadata."
      },
      {
        question: "How do I add a 0.125 inch bleed in PowerPoint or Word?",
        answer: "Because neither app has a dedicated bleed box setting, set a Custom Page/Slide Size that adds 0.25 inches to both width and height (for example, 8.75 x 11.25 inches for an 8.5 x 11 flyer, or 6.25 x 4.25 inches for a 6 x 4 postcard) and keep all text at least 0.375 inches inside the outer canvas edge. Tell your printer the PDF is sized with bleed included and no crop marks."
      },
      {
        question: "How can I check if Word actually embedded my fonts in the PDF?",
        answer: "Drop your saved PDF into the free Instant PDF Bleed, Box, Font & PDF/X Inspector on this page—it parses the PDF font dictionaries directly in your browser and flags any unembedded font streams immediately."
      }
    ]
  },
  {
    slug: "fix-pdf-for-print",
    title: "Fix PDF for Print Online — 1-Click Bleed, Crop Marks & CMYK PDF/X-1a",
    metaDescription:
      "Make any Canva, Figma, Illustrator, or Word PDF print-ready in 1 click: add 0.125 in mirrored bleed, preserve 1:1 TrimBox, convert RGB to CMYK ISO PDF/X-1a:2001 (%PDF-1.3), and toggle exterior crop marks.",
    h1: "Fix your PDF for print online in 1 click (Bleed, Crop Marks & CMYK PDF/X-1a)",
    pageType: "tool",
    answer:
      "To fix an existing PDF for commercial printing without rebuilding your design, drop it into the free browser-local inspector below and click 1-Click Fix This PDF (/app?tab=fix_pdf). Trim Proof preserves 1:1 TrimBox geometry (clipping excess bleed safely), mirrors or extends 0.125 in bleed onto flat pages, converts RGB vectors and rasters into SWOP v2, GRACoL2013, or FOGRA39 CMYK ISO PDF/X-1a:2001 (%PDF-1.3) up to 24 pages, and lets you toggle exterior 0.45 pt crop marks On or Off.",
    keywords: [
      "make pdf print ready",
      "fix pdf for print",
      "rgb to cmyk converter",
      "convert pdf to pdf x 1a",
      "add bleed and crop marks to pdf",
      "fix canva pdf for print"
    ],
    intent:
      "Use this tool when your design is already done in Canva, Figma, Illustrator, Word, or PowerPoint, and the print portal rejected missing bleed, RGB vectors, or non-PDF/X-1a output.",
    checks: [
      "1:1 TrimBox preservation (never shrinks or stretches interior copy)",
      "+0.125 in (9 pt) mirrored or edge-extended BleedBox per edge",
      "Automatic clipping of oversized bleed (> 0.125 in) down to commercial spec",
      "ISO 15930-1 PDF/X-1a:2001 (%PDF-1.3) with /GTS_PDFXConformance",
      "Ghostscript CMYK ICC OutputIntent (SWOP v2, GRACoL2013, or FOGRA39)",
      "Toggleable 0.45 pt exterior crop marks strictly outside BleedBox"
    ],
    steps: [
      "Drop your existing multi-page PDF (up to 24 pages / 50 MB) into the free browser-local inspector below",
      "Review instant risk counts across BleedBox, embedded fonts, RGB vector operators (rg/RG), placed DPI, and PDF/X",
      "Click 1-Click Fix This PDF to pass your file directly into /app?tab=fix_pdf",
      "Select Mirrored edge bleed vs Extended edge bleed, your CMYK ICC profile, and Crop Marks On/Off",
      "Inspect the watermarked repaired preview & 9-check preflight report before unlocking the clean PDF/X-1a with a $12 credit or $49/mo Pro"
    ],
    relatedSlugs: ["pdf-preflight-checker", "add-bleed-to-pdf-online", "pdf-to-cmyk-converter", "canva-print-ready-pdf"],
    specTable: {
      caption: "What 1-Click Fix My Existing PDF Repairs vs Source Boundaries",
      headers: ["Incoming PDF Issue", "What 1-Click Fix My Existing PDF Does", "Verified Output Spec"],
      rows: [
        ["Flat trim-only PDF (0.00 in bleed)", "Mirrors or extends outer edge content +0.125 in per side keeping TrimBox 1:1", "/BleedBox = /TrimBox + 9 pt"],
        ["Oversized bleed (> 0.125 in)", "Preserves 1:1 TrimBox and clips excess bleed safely onto 0.125 in BleedBox", "Standard +0.125 in BleedBox"],
        ["sRGB vectors (rg/RG) & RGB photos", "Ghostscript converts vectors and images to profiled CMYK", "SWOP v2, GRACoL2013, or FOGRA39"],
        ["Standard %PDF-1.4/1.7 screen PDF", "Re-distills with PostScript pdfmark and PDF/X output intent", "ISO 15930-1 %PDF-1.3 (PDF/X-1a:2001)"],
        ["Low-DPI raster (< 300 DPI) baked in", "Flags optical resolution honestly in preflight (no fake sharpening)", "Flags & preserves paid credit"]
      ]
    },
    sections: [
      {
        heading: "Keep 100% of your Canva, Figma, Illustrator, or Word layout",
        body:
          "You should never have to recreate a finished brochure, flyer, or card just because an app omitted BleedBox metadata or exported sRGB. Trim Proof wraps deterministic geometry and Ghostscript CMYK ICC conversion cleanly around your existing pages up to 24 pages."
      },
      {
        heading: "Honest preflight protection before spending a credit",
        body:
          "Your $12 credit or monthly Pro export is never consumed if preflight fails or stays locked—plus every upload in the inspector runs 100% locally in your browser before you choose to run a server repair."
      }
    ],
    faq: [
      {
        question: "Does 1-Click Fix My PDF work on Canva and Figma PDFs?",
        answer: "Yes. Both Canva PDF Print / Standard PDFs and Figma PDF exports up to 24 pages can be repaired with 0.125 in mirrored bleed, 1:1 TrimBox, exterior crop marks, and Ghostscript CMYK ISO PDF/X-1a:2001."
      },
      {
        question: "Will adding bleed shrink my existing design or text?",
        answer: "No. Trim Proof keeps your finished TrimBox dimensions at 1:1 scale and fills the outer 0.125 in bleed pocket via edge-mirroring or extension."
      },
      {
        question: "Should I turn Crop Marks On or Off when repairing a PDF?",
        answer: "Turn Crop Marks On for local offset and trade print shops; turn Crop Marks Off for automated web portals like VistaPrint and MOO."
      }
    ]
  },
  {
    slug: "qr-code-business-card-maker",
    title: "QR Code Business Card Maker (100% K Vector QR + 2-Sided PDF/X-1a)",
    metaDescription:
      "Design 2-sided 3.5 x 2 in QR code business cards online with crisp 100% K vector QR codes, .svg logos, 24 static print fonts, and verified ISO PDF/X-1a:2001 exports.",
    h1: "QR code business card maker: crisp 100% K vector QR codes on 2-sided 3.5 × 2 in cards",
    pageType: "tool",
    answer:
      "A print-ready QR code business card should never use a blurry PNG QR screenshot colored with 4-plate rich black. Trim Proof renders native 100% K single-plate vector QR codes directly onto 1- or 2-sided 3.5 x 2.0 in (3.75 x 2.25 in full-bleed) PDF/X-1a:2001 business cards alongside your .svg/.png logo and 24 static print fonts—with zero signup needed to test the canvas.",
    keywords: [
      "qr code business card",
      "business card with qr code",
      "qr code business card maker",
      "double sided qr code business card",
      "minimum qr code size for business card"
    ],
    intent:
      "Use this studio workflow when adding a crisp vCard, booking URL, Google Review link, or menu QR code onto a front-and-back 3.5 x 2 inch business card.",
    checks: [
      "Native 100% pure K single-plate vector QR modules (zero cyan/magenta/yellow halo bleed)",
      "Guaranteed minimum >= 0.55–0.75 in printed QR size + clear white quiet zone",
      "2-sided Front + Back layout (put brand/contact on Front and large QR + CTA on Back)",
      "0.125 in BleedBox and safe-margin lock keeping QR modules clear of cutting edge",
      "24 static TrueType embedded fonts + optional CSV team batching on Pro",
      "ISO PDF/X-1a:2001 (%PDF-1.3) export with Crop Marks On/Off"
    ],
    steps: [
      "Click Launch Studio to open the 3.5 x 2 in Business Card workspace with zero signup",
      "Enable 2-Sided (Front + Back) and paste your target URL, booking link, or vCard payload into the Vector QR Code generator",
      "Upload your .svg or high-res .png logo and adjust position directly on the Front or Back canvas",
      "Claim up to 3 free watermarked 4K AI background previews on a verified account or use clean editorial paper",
      "Verify all 9 PDF/X-1a checks and export clean files—with 14-day free QR/copy re-exports in your Vault"
    ],
    relatedSlugs: ["double-sided-business-card-maker", "ai-business-card-generator", "business-card-size-guide", "rich-black-cmyk-print-guide"],
    specTable: {
      caption: "Print-Safe Vector QR Code Sizing & Quiet Zone Reference",
      headers: ["Print Format", "Recommended Minimum QR Size", "Quiet Zone Margin", "Ink Separation", "Scan Reliability"],
      rows: [
        ["Business Card Front/Back (3.5 x 2 in)", "0.60 x 0.60 in (min 0.50 in)", "4-module crisp white border", "100% pure K vector", "Instant close-range scan"],
        ["Rack Card / Door Hanger", "0.85 x 0.85 in", ">= 0.125 in clear border", "100% pure K vector", "Hand-distance & desk scan"],
        ["US Letter Flyer / Tri-Fold Brochure", "1.00 x 1.00 in", ">= 0.15 in clear border", "100% pure K vector", "Across-table & counter scan"],
        ["11 x 17 Poster (Wall Distance)", "1.75 x 1.75 in", ">= 0.25 in clear border", "100% pure K vector", "3–5 ft hallway scan"]
      ]
    },
    sections: [
      {
        heading: "Why raster RGB QR screenshots fail after commercial printing",
        body:
          "Dropping a 250 px black PNG screenshot onto a card triggers 4-color ink conversion and JPEG anti-aliasing halos. Even minor plate shift smudges the quiet corner squares and stops older phone cameras from focusing. Trim Proof outputs pure vector rectangles in 100% K ink."
      },
      {
        heading: "Team-wide QR cards? Export batches from a single CSV",
        body:
          "On Trim Proof Pro ($49/mo), upload a CSV of team names, titles, phones, and individual URLs to generate verified front-and-back PDF/X-1a:2001 packages across your whole staff in seconds."
      }
    ],
    faq: [
      {
        question: "What size should a QR code be on a 3.5 x 2 inch business card?",
        answer: "Aim for 0.60 to 0.85 inches square (never smaller than 0.45–0.50 in for high-density URLs) with a clean light background quiet zone and zero dark textures behind the code modules."
      },
      {
        question: "Should my QR code be vector 100% K instead of RGB black?",
        answer: "Yes. Pure 100% K black uses only the black printing plate so edges stay razor sharp and contrast remains uniform across matte, uncoated, and coated stock."
      },
      {
        question: "Can I update the QR link later if I made a typo?",
        answer: "Yes—paid studio exports include a 14-day free copy, URL, phone, and QR typo re-export window inside your Export Vault."
      }
    ]
  },
  {
    slug: "double-sided-business-card-maker",
    title: "Double-Sided & Batch Business Card Maker (Front + Back PDF/X-1a)",
    metaDescription:
      "Design 2-sided 3.5 x 2 in business cards with Front + Back 2-page ISO PDF/X-1a:2001 exports, .svg logos, 100% K vector QR codes, and Pro CSV team card batching.",
    h1: "Double-sided business card maker & CSV team batch generator (3.5 × 2 in PDF/X-1a)",
    pageType: "tool",
    answer:
      "Trim Proof creates true 2-page Front + Back 3.5 x 2.0 in (3.75 x 2.25 in full-bleed) ISO PDF/X-1a:2001 (%PDF-1.3) business cards with your .svg/.png company logo, 24 static print font styles, 100% K micro-text, and vector QR codes—plus Pro CSV Team Card Batching to generate Front + Back card packages for an entire team from one master design.",
    keywords: [
      "double sided business cards",
      "2 sided business cards",
      "double sided business card maker",
      "front and back business card pdf",
      "batch business card generator"
    ],
    intent:
      "Use this workflow when your business cards require a crisp Front brand/logo side and a structured Back side with contact details, services, or a QR code—or when onboarding a whole sales team via CSV.",
    checks: [
      "True 2-page PDF/X-1a:2001 output (Page 1 = Front, Page 2 = Back)",
      "Consistent TrimBox (252 x 144 pt) and BleedBox (270 x 162 pt) on both pages",
      "100% K pure black on < 12 pt emails, phone numbers, and titles",
      "Sanitized .svg/.png logo placement and crisp 100% K vector QR codes",
      "Optional Pro CSV batching substituting front & back employee fields safely",
      "Toggleable exterior crop marks for offset shops vs VistaPrint/MOO/GotPrint"
    ],
    steps: [
      "Open /app?product=business_card with zero signup and toggle 2-Sided (Front + Back) ON",
      "Design Page 1 (Front) with your .svg logo or 4K texture and Page 2 (Back) with contact fields + vector QR",
      "Inspect both front and back PNG renders plus all 9 preflight checks",
      "For multiple employees, switch to Batch Team Cards on Trim Proof Pro and upload a CSV (FullName, Role, Email, Phone, QR URL)",
      "Export checked PDF/X-1a files saved in your Export Vault with 14-day free typo re-exports"
    ],
    relatedSlugs: ["qr-code-business-card-maker", "ai-business-card-generator", "gotprint-and-uprinting-bleed-guide", "business-card-bleed-size"],
    specTable: {
      caption: "2-Sided Business Card Spec: Standard vs VistaPrint vs MOO",
      headers: ["Specification", "Standard Commercial / Local Shop", "VistaPrint Upload Spec", "MOO Upload Spec"],
      rows: [
        ["Finished Trim", "3.50 x 2.00 in", "3.50 x 2.00 in", "3.50 x 2.00 in (US)"],
        ["Full-Bleed Dimensions", "3.75 x 2.25 in (+0.125 in)", "3.61 x 2.11 in", "3.66 x 2.16 in"],
        ["Crop Marks Setting", "Crop Marks ON (outer slug)", "Crop Marks OFF", "Crop Marks OFF"],
        ["Page Order", "2-page PDF (Front, Back)", "Separate or 2-page per template", "2-page or split"]
      ]
    },
    sections: [
      {
        heading: "Why agencies & growing teams love CSV front + back batching",
        body:
          "Instead of duplicating InDesign layers 18 times whenever a new hire joins, lock one verified Front + Back business card layout in Trim Proof Pro and batch employee rows straight from CSV—with automatic text-overflow checking on long names and emails."
      },
      {
        heading: "Share client proofs before downloading final print PDFs",
        body:
          "On Trim Proof Pro, click Share Proof Link to send a clean Front + Back read-only preview link (/share/[token]) so stakeholders or clients can sign off before pressing print."
      }
    ],
    faq: [
      {
        question: "Does Trim Proof export both front and back of a business card in one PDF/X-1a?",
        answer: "Yes. When 2-Sided mode is enabled, Trim Proof outputs a 2-page ISO PDF/X-1a:2001 (%PDF-1.3) file—Page 1 for the Front and Page 2 for the Back—with identical TrimBox and BleedBox geometry and separate front/back preview thumbnails."
      },
      {
        question: "How does CSV team card batching handle long names or back-side contact details?",
        answer: "Trim Proof applies row values across both Front and Back pages, runs deterministic text-fit shrinking to avoid clipped edges, and outputs clean verified PDF/X packages."
      }
    ]
  },
  {
    slug: "door-hanger-maker",
    title: "Door Hanger Maker & 4.25 × 11 PDF/X-1a Studio",
    metaDescription:
      "Design 1- or 2-sided 4.25 x 11 inch print-ready door hangers online with +0.125 in bleed, top knob safety zones, .svg logos, vector QR codes, and ISO PDF/X-1a:2001 export.",
    h1: "Door hanger maker: 4.25 × 11 in print-ready PDF/X-1a studio",
    pageType: "tool",
    answer:
      "Trim Proof's Door Hanger Studio creates 1- and 2-sided 4.25 x 11.0 inch (4.50 x 11.25 in full-bleed / 1350 x 3375 px at 300 DPI) ISO PDF/X-1a:2001 (%PDF-1.3) proofs with automatic top doorknob die-cut clearance, +0.125 in bleed extending cleanly across the knob zone, .svg/.png logos, 100% K vector QR codes, and exterior crop marks On or Off.",
    keywords: [
      "door hanger maker",
      "door hanger template",
      "door hanger design",
      "4.25 x 11 door hanger",
      "print ready door hanger pdf"
    ],
    intent:
      "Use this studio tool to design local service, roofing, HVAC, lawn, real-estate, or event door hangers with proper top knob clearance and CMYK PDF/X-1a compliance.",
    checks: [
      "4.25 x 11.0 in finished TrimBox (306 x 792 pt)",
      "4.50 x 11.25 in full-bleed BleedBox (+0.125 in per edge / 1350 x 3375 px @ 300 DPI)",
      "Protected top doorknob zone keeping headlines/QR clear of the die-cut punch",
      "1- or 2-sided Front + Back printing support",
      "24 static fonts, 100% K contact details & vector QR offer codes",
      "ISO PDF/X-1a:2001 (%PDF-1.3) preflight verified before credit spend"
    ],
    steps: [
      "Open /app?product=door_hanger directly with no signup",
      "Keep all readable brand copy, phone numbers, and QR codes below the top knob punch clearance",
      "Upload your .svg/.png logo and configure optional Back offer details",
      "Inspect your PDF locally or preview native 4K background textures",
      "Export verified CMYK PDF/X-1a and verify alignment against your print vendor's steel-rule die template"
    ],
    relatedSlugs: ["door-hanger-size-and-bleed-guide", "fix-pdf-for-print", "rack-card-maker", "eddm-postcard-maker"],
    specTable: {
      caption: "Trim Proof 4.25 × 11 Door Hanger Prepress Geometry",
      headers: ["Parameter", "Specification", "Notes"],
      rows: [
        ["TrimBox", "4.25 x 11.00 in (306 x 792 pt)", "Fits standard half-sheet press imposition"],
        ["BleedBox", "4.50 x 11.25 in (324 x 810 pt)", "Continuous bleed behind outer edges & punch zone"],
        ["300 DPI Pixels", "1350 x 3375 px full bleed", "Enforced via pre-resize optical DPI gate"],
        ["Top Die-Cut Clearance", "Top 2.25 in knob zone protected", "Always confirm exact punch center with printer dieline"]
      ]
    },
    sections: [
      {
        heading: "Keep headlines below the die-cut circle—while bleeding backgrounds across it",
        body:
          "Even a 1/16 in die shift leaves a white crescent if your canvas stops around the knob circle. Trim Proof fills the top canvas solidly to the bleed edge while keeping text and logos safely beneath the top punch area."
      },
      {
        heading: "Need to verify an existing vendor door hanger PDF first?",
        body:
          "Drop your exported file into the free browser-local inspector below to confirm 4.50 x 11.25 in bleed, font embedding, and CMYK separation—or run 1-Click Fix My Existing PDF."
      }
    ],
    faq: [
      {
        question: "What door hanger size does Trim Proof support natively?",
        answer: "Trim Proof natively supports the commercial standard 4.25 x 11.0 inch (4.50 x 11.25 in full-bleed) door hanger format in both 1-sided and 2-sided Front + Back layouts, and can inspect/repair other sizes via Fix My Existing PDF."
      },
      {
        question: "Do I still need my printer's die-cut template?",
        answer: "Yes—doorknob punch diameter (1.25 vs 1.50 in) and slit angle vary by print shop die. Always verify your exported Trim Proof PDF against the vendor's dieline overlay before running the press."
      }
    ]
  },
  {
    slug: "rack-card-maker",
    title: "Rack Card Maker & 4 × 9 Print-Ready PDF/X-1a Studio",
    metaDescription:
      "Create 1- or 2-sided 4 x 9 inch commercial rack cards online (4.25 x 9.25 in full bleed / 1275 x 2775 px) with .svg logos, vector QR menus, 24 static print fonts, and ISO PDF/X-1a:2001.",
    h1: "Rack card maker: 4 × 9 in print-ready PDF/X-1a studio",
    pageType: "tool",
    answer:
      "Trim Proof's Rack Card Studio creates 1-sided and 2-sided 4.0 x 9.0 inch (4.25 x 9.25 in full-bleed / 1275 x 2775 px at 300 DPI) ISO PDF/X-1a:2001 (%PDF-1.3) proofs tailored for lobby display pockets and #10 business envelopes—complete with top-pocket headline positioning, .svg/.png logos, 100% K vector QR codes, and automated CMYK ICC preflight.",
    keywords: [
      "rack card maker",
      "rack card design",
      "rack card template",
      "4 x 9 rack card maker",
      "rack card print ready pdf"
    ],
    intent:
      "Use this tool to build hospitality, dental, clinic, restaurant menu, or service rack cards with top-pocket headline visibility and verified PDF/X-1a files.",
    checks: [
      "4.00 x 9.00 in finished TrimBox (1200 x 2700 px @ 300 DPI)",
      "4.25 x 9.25 in full-bleed BleedBox (1275 x 2775 px @ 300 DPI)",
      "Top 2.25 in literature-pocket headline visibility",
      "1- or 2-sided Front + Back service list & QR support",
      "Pure 100% K small body typography across 24 static print fonts",
      "CMYK ICC OutputIntent + exterior crop marks On/Off"
    ],
    steps: [
      "Open /app?product=rack_card directly with zero signup",
      "Anchor your primary headline and .svg logo inside the top 2.25 inches so rack pockets never hide your hook",
      "Add Front hero visuals + Back pricing/locations + 100% K vector QR code",
      "Toggle Crop Marks On or Off and pick SWOP v2, GRACoL2013, or FOGRA39 CMYK",
      "Run 9-point preflight verification and download clean ISO PDF/X-1a:2001 from your Export Vault"
    ],
    relatedSlugs: ["rack-card-size-and-bleed-guide", "fix-pdf-for-print", "door-hanger-maker", "brochure-maker"],
    specTable: {
      caption: "Trim Proof 4 × 9 Rack Card Commercial Print Geometry",
      headers: ["Geometry Box", "Dimensions (Inches)", "PDF Points / Pixels @ 300 DPI"],
      rows: [
        ["TrimBox", "4.00 x 9.00 in", "288 x 648 pt · 1200 x 2700 px"],
        ["BleedBox (+0.125 in)", "4.25 x 9.25 in", "306 x 666 pt · 1275 x 2775 px"],
        ["MediaBox (+0.25 in slug)", "4.75 x 9.75 in", "342 x 702 pt (crop marks outside bleed)"],
        ["Safe Margin", "0.25 in inner clearance", "Primary hook kept in top 2.25 in pocket window"]
      ]
    },
    sections: [
      {
        heading: "Design for stacked lobby racks AND #10 envelope inserts",
        body:
          "Because 4.0 x 9.0 in cards slide cleanly into #10 mailing envelopes while sitting upright in standard counter literature holders, designing Front impact + Back scannable QR menus maximizes ROI from one print run."
      },
      {
        heading: "Audit or repair an existing rack card PDF",
        body:
          "Already exported a 4 x 9 card in Canva? Drop it into the free inspector below to verify BleedBox and placed DPI, or run 1-Click Fix My Existing PDF."
      }
    ],
    faq: [
      {
        question: "What pixel resolution do I need for a 4 x 9 rack card?",
        answer: "1200 x 2700 px at finished trim, or 1275 x 2775 px including 0.125 in full bleed on all four edges at 300 DPI."
      },
      {
        question: "Does Trim Proof support double-sided 4 x 9 rack cards?",
        answer: "Yes. Enable 2-Sided Front + Back mode in /app?product=rack_card to design and export a verified 2-page PDF/X-1a:2001 file."
      }
    ]
  },
  {
    slug: "eddm-postcard-maker",
    title: "USPS EDDM Postcard Maker & 9 × 6.5 Print-Ready PDF/X-1a Studio",
    metaDescription:
      "Design 2-sided 9 x 6.5 inch USPS Every Door Direct Mail (EDDM) flats online with 9.25 x 6.75 in full bleed, indicia/mailing back guides, 100% K vector QR codes, and ISO PDF/X-1a:2001.",
    h1: "USPS EDDM postcard maker: 9 × 6.5 in direct-mail flat PDF/X-1a studio",
    pageType: "tool",
    answer:
      "Trim Proof builds 2-sided 9.0 x 6.5 inch USPS Every Door Direct Mail (EDDM) Flat proofs (9.25 x 6.75 in full-bleed / 2775 x 2025 px at 300 DPI)—giving you a Front promo layout and a structured Back panel with EDDM indicia/postal-patron clearance, 100% K vector QR tracking, .svg logos, 24 static print fonts, and ISO PDF/X-1a:2001 preflight. Always confirm final postal indicia and cardstock thickness with USPS or your mail vendor.",
    keywords: [
      "eddm postcard maker",
      "usps eddm",
      "eddm postcard template",
      "eddm template",
      "usps postcard template",
      "9 x 6.5 eddm postcard"
    ],
    intent:
      "Use this studio tool to build oversized 9 x 6.5 inch direct-mail EDDM flats that qualify for USPS carrier-route Marketing Mail Flat saturation rates.",
    checks: [
      "9.00 x 6.50 in TrimBox (exceeds 6.125 in USPS flat threshold)",
      "9.25 x 6.75 in full-bleed BleedBox (+0.125 in / 2775 x 2025 px @ 300 DPI)",
      "2-sided Front promo + Back mailing/indicia clearance layout",
      "100% K pure black small disclaimers & vector tracking QR code",
      "CMYK ICC OutputIntent (SWOP v2, GRACoL2013, FOGRA39) + PDF/X-1a:2001",
      "Exterior crop marks On/Off toggle for local mail printers vs online uploaders"
    ],
    steps: [
      "Open /app?product=eddm_flat with no signup required",
      "Review Front offer copy and Back postal patron / EDDM indicia safe zone",
      "Upload your .svg logo and add a crisp 100% K vector QR tracking link",
      "Verify all 9 preflight checks and export clean ISO PDF/X-1a:2001 (%PDF-1.3)",
      "Confirm current USPS Retail EDDM indicia wording and cardstock caliper (typically >= 0.009 in) with your print vendor before press"
    ],
    relatedSlugs: ["eddm-direct-mail-postcard-size-guide", "postcard-maker", "fix-pdf-for-print", "qr-code-flyer-maker"],
    specTable: {
      caption: "Trim Proof 9 × 6.5 USPS EDDM Flat Specification",
      headers: ["Mailpiece Metric", "Value", "Prepress Verification"],
      rows: [
        ["Finished Trim", "9.00 x 6.50 in (648 x 468 pt)", "Qualifies above 6.125 in EDDM Flat height minimum"],
        ["Full Bleed (+0.125 in)", "9.25 x 6.75 in (666 x 486 pt)", "BleedBox + TrimBox verified via pdfinfo -box"],
        ["300 DPI Pixels", "2775 x 2025 px full bleed", "Verified pre-resize optical DPI"],
        ["Back Panel Zones", "Protected upper-right indicia box", "Always confirm final indicia copy with USPS/mail shop"]
      ]
    },
    sections: [
      {
        heading: "Why 9 × 6.5 inches is the sweet spot for USPS Every Door Direct Mail",
        body:
          "Standard 6 x 4 inch postcards are too small to qualify for EDDM Marketing Mail Flat saturation pricing. At 9.0 x 6.5 in, your mailer comfortably clears the > 6.125 in height threshold while packing oversized headlines, service maps, and trackable QR offers."
      },
      {
        heading: "Postal & mail-house boundary",
        body:
          "Trim Proof verifies PDF boxes, resolution, fonts, and PDF/X-1a structure; USPS Domestic Mail Manual rules, facing slips, and stock stiffness remain your mail printer's and USPS acceptance clerk's responsibility."
      }
    ],
    faq: [
      {
        question: "Does a 9 x 6.5 postcard qualify for USPS EDDM?",
        answer: "9.0 x 6.5 inches exceeds the 6.125 inch flat-height threshold commonly used for USPS EDDM Retail Flats (provided stock thickness and indicia placement meet current USPS DMM rules—always verify with your mail shop)."
      },
      {
        question: "Can Trim Proof check an existing EDDM PDF before I pay a mail printer?",
        answer: "Yes—drop it into the free local preflight inspector below or repair missing bleed and RGB colors in 1-Click Fix My Existing PDF."
      }
    ]
  },
  {
    slug: "qr-code-flyer-maker",
    title: "QR Code Flyer Maker — Print-Ready 8.5 × 11 Flyers with Vector QR Codes",
    metaDescription:
      "Design print-ready 8.5 x 11 flyers with scannable 100% K vector QR codes, .svg logos, 24 static print fonts, +0.125 in bleed, and ISO PDF/X-1a:2001 preflight.",
    h1: "QR code flyer maker: 8.5 × 11 print-ready PDF/X-1a flyers with vector QR codes",
    pageType: "tool",
    answer:
      "Trim Proof lets you design 1-sided or 2-sided 8.5 x 11.0 inch (8.75 x 11.25 in full bleed) flyers with embedded 100% K vector QR codes, sanitized .svg/.png logos, native 4K AI backgrounds, 24 static print font styles, and verified ISO PDF/X-1a:2001 (%PDF-1.3) exports—eliminating fuzzy raster QR screenshots.",
    keywords: [
      "qr code flyer",
      "flyer with qr code",
      "qr code flyer maker",
      "qr code print size",
      "print ready qr flyer pdf"
    ],
    intent:
      "Use this studio tool to build event, restaurant, real-estate, or retail promotional flyers where readers scan a crisp vector QR code directly from printed paper.",
    checks: [
      "Crisp 100% pure K vector QR paths (no fuzzy JPEG compression artifacts)",
      "Recommended >= 1.0 x 1.0 in printed flyer QR size inside 0.25 in safe area",
      "8.75 x 11.25 in full-bleed BleedBox (2625 x 3375 px @ 300 DPI)",
      "Static embedded vector headlines + 100% K fine print",
      "ISO PDF/X-1a:2001 CMYK OutputIntent + 14-day free QR URL re-exports"
    ],
    steps: [
      "Open /app?product=flyer with no signup needed",
      "Enter your flyer headline, offer details, and destination URL for the built-in vector QR generator",
      "Upload your .svg logo and choose optional 2-sided Front + Back layout",
      "Verify pre-resize 300 DPI, 0.125 in bleed, and PDF/X-1a status before export",
      "Change event URLs anytime within 14 days for free inside your Export Vault"
    ],
    relatedSlugs: ["ai-flyer-generator", "qr-code-business-card-maker", "flyer-size-guide", "print-resolution-300-dpi-guide"],
    specTable: {
      caption: "Flyer Vector QR Code Print & Scan Distance Guide",
      headers: ["Flyer Usage", "Minimum Printed QR Size", "Ink Color", "Bleed & Trim Geometry"],
      rows: [
        ["Handout / Counter Flyer (8.5 x 11 in)", "1.00 x 1.00 in", "100% K pure vector", "8.5 x 11 trim · 8.75 x 11.25 bleed"],
        ["Window / Bulletin Board Flyer", "1.25–1.50 in", "100% K pure vector", "Contrast white border >= 0.15 in"],
        ["Event Back-Side Details", "0.90 x 0.90 in", "100% K pure vector", "Verified Page 2 TrimBox & BleedBox"]
      ]
    },
    sections: [
      {
        heading: "Why raster QR images fail on flyers",
        body:
          "Low-resolution PNGs downloaded from free QR websites break up when scaled up or converted to RGB->CMYK rich black. Trim Proof writes razor-sharp PDF vector modules on 100% K."
      },
      {
        heading: "14-day free typo & URL re-exports",
        body:
          "If an event URL or Eventbrite slug changes right after downloading, open your saved export in the Vault and re-export the updated QR PDF/X-1a free within 14 days."
      }
    ],
    faq: [
      {
        question: "How big should a QR code be on an 8.5 x 11 flyer?",
        answer: "Keep QR codes at least 1.0 x 1.0 inch for handheld flyers and 1.25 to 1.50 inches for posted bulletin-board handouts, placed on a clean light quiet zone."
      },
      {
        question: "Can I add my own logo next to a QR code on the flyer?",
        answer: "Yes—upload sanitized .svg or high-resolution .png company logos directly in Trim Proof Studio."
      }
    ]
  },
  {
    slug: "gotprint-and-uprinting-bleed-guide",
    title: "GotPrint, UPrinting, MOO & VistaPrint Bleed, Crop Marks & CMYK Guide",
    metaDescription:
      "Compare exact bleed sizes, crop-mark rules (On vs Off), and CMYK PDF/X-1a specs for GotPrint, UPrinting, MOO, VistaPrint, and local offset print shops.",
    h1: "GotPrint, UPrinting, MOO & VistaPrint: bleed sizes, crop marks, and PDF/X-1a upload rules",
    pageType: "guide",
    answer:
      "Automated online printers enforce different bleed sizes and crop-mark preferences: UPrinting and GotPrint generally use standard +0.125 in bleed (3.75 x 2.25 in cards, 8.75 x 11.25 in flyers) with crop marks turned OFF, VistaPrint expects custom 3.61 x 2.11 in cards with crop marks OFF, MOO expects 3.66 x 2.16 in US cards with crop marks OFF, and local offset shops typically want standard +0.125 in bleed with exterior crop marks ON. Trim Proof's Crop Marks On/Off toggle and 1-Click PDF Repair support both workflows cleanly.",
    keywords: [
      "gotprint bleed",
      "uprinting bleed",
      "vistaprint business card dimensions",
      "moo business card size",
      "crop marks on or off for online printer",
      "gotprint pdf/x-1a"
    ],
    intent:
      "Use this vendor prepress guide before uploading your PDF/X-1a to GotPrint, UPrinting, VistaPrint, MOO, or a local commercial print shop.",
    checks: [
      "Match full-bleed dimensions to the exact uploader (standard +0.125 in vs VistaPrint/MOO custom)",
      "Toggle Exterior Crop Marks OFF for online portals; ON for local offset/trade shops",
      "Profiled CMYK ICC OutputIntent (SWOP v2 or GRACoL2013) + ISO PDF/X-1a:2001",
      "Pure 100% K micro body typography (< 12 pt)",
      "Pre-resize >= 300 DPI photographic floor",
      "Verify vendor PDF previewer before hitting Approve & Order"
    ],
    steps: [
      "Look up your chosen print vendor's exact template table row below",
      "Toggle Crop Marks OFF inside Trim Proof Studio (or Fix My PDF) when uploading to GotPrint, UPrinting, VistaPrint, or MOO—or keep Crop Marks ON for local print shops",
      "Select the printer-requested CMYK profile (SWOP v2, GRACoL2013, or FOGRA39)",
      "Verify your PDF free below to confirm BleedBox, embedded fonts, and RGB vs CMYK streams",
      "Compare the Trim Proof watermarked preview with your vendor's online cut-line proof before ordering physical stock"
    ],
    relatedSlugs: ["vistaprint-and-moo-business-card-size-bleed", "fix-pdf-for-print", "double-sided-business-card-maker", "what-is-bleed-in-printing"],
    specTable: {
      caption: "Online Printer & Trade Shop Business Card / Flyer Bleed Matrix (Verify Vendor Template)",
      headers: ["Print Vendor", "US Card Upload Size", "Flyer (8.5 x 11) Upload", "Crop Marks?", "Trim Proof Setting"],
      rows: [
        ["GotPrint", "3.75 x 2.25 in (std +0.125 in)", "8.75 x 11.25 in", "OFF (portal imposes)", "Standard bleed + Crop Marks OFF"],
        ["UPrinting", "3.75 x 2.25 in (std +0.125 in)", "8.75 x 11.25 in", "OFF (per portal spec)", "Standard bleed + Crop Marks OFF"],
        ["VistaPrint", "3.61 x 2.11 in (custom)", "Varies by template", "OFF", "Crop Marks OFF + check portal cutline"],
        ["MOO (US)", "3.66 x 2.16 in (custom)", "Custom MOO template", "OFF", "Crop Marks OFF + check portal cutline"],
        ["Local Commercial Offset Shop", "3.75 x 2.25 in", "8.75 x 11.25 in", "ON (outer slug)", "ISO PDF/X-1a + Crop Marks ON"]
      ]
    },
    sections: [
      {
        heading: "Why Crop Marks ON breaks VistaPrint, MOO, and GotPrint auto-imposition",
        body:
          "Automated web-to-print uploaders center the entire MediaBox when a file lacks strict TrimBox alignment or treats corner crop hairlines as visible printed artwork. Always switch Crop Marks OFF when exporting for automated portals—while turning them ON for traditional pressrooms."
      },
      {
        heading: "Repair existing vendor exports in 1 click",
        body:
          "Need to strip RGB vectors or convert an 8.5 x 11 PDF into GotPrint-ready CMYK PDF/X-1a:2001 with Crop Marks OFF? Use 1-Click Fix My Existing PDF (/app?tab=fix_pdf)."
      }
    ],
    faq: [
      {
        question: "Should I leave crop marks on or off for GotPrint and UPrinting?",
        answer: "Turn crop marks OFF for automated online portals like GotPrint, UPrinting, VistaPrint, and MOO unless a custom rep specifically asks for marks. Trim Proof includes a 1-click Crop Marks On/Off switch."
      },
      {
        question: "Does GotPrint accept ISO PDF/X-1a CMYK files?",
        answer: "Yes—commercial printers broadly prefer clean CMYK PDFs with +0.125 in bleed, embedded fonts, and >= 300 DPI images. Always verify your uploaded file inside GotPrint's digital proof preview before paying."
      }
    ]
  }
];

const PDF_INSPECTOR_SLUGS = new Set<string>([
  "fix-pdf-for-print",
  "gotprint-and-uprinting-bleed-guide",
  "double-sided-business-card-maker",
  "door-hanger-maker",
  "rack-card-maker",
  "eddm-postcard-maker",
  "pdf-preflight-checker",
  "what-is-bleed-in-printing",
  "add-bleed-to-pdf-online",
  "add-crop-marks-to-pdf",
  "canva-print-ready-pdf",
  "canva-cmyk-print-quality",
  "canva-bleed-and-crop-marks",
  "figma-to-cmyk-print-ready-pdf",
  "word-and-powerpoint-to-print-ready-pdf",
  "embed-fonts-in-pdf-for-print",
  "print-resolution-300-dpi-guide",
  "rich-black-cmyk-print-guide",
  "pdf-to-cmyk-converter",
  "rgb-to-cmyk-pdf",
  "pdfx-1a-generator",
  "pdfx-4-print-ready-pdf",
  "prepress-checklist",
  "online-pdf-prepress-tools",
  "print-ready-pdf-generator",
  "print-ready-artwork",
  "vistaprint-and-moo-business-card-size-bleed",
  "rack-card-size-and-bleed-guide",
  "door-hanger-size-and-bleed-guide",
  "eddm-direct-mail-postcard-size-guide"
]);

export function shouldShowPdfInspector(slug: string): boolean {
  return PDF_INSPECTOR_SLUGS.has(slug);
}

export type InferredProductSlug =
  | "business_card"
  | "flyer"
  | "poster"
  | "brochure"
  | "postcard"
  | "letterhead"
  | "rack_card"
  | "door_hanger"
  | "eddm_flat";

export function inferProductForToolSlug(slug: string): InferredProductSlug | undefined {
  if (slug.includes("rack-card")) return "rack_card";
  if (slug.includes("door-hanger")) return "door_hanger";
  if (slug.includes("eddm")) return "eddm_flat";
  if (slug.includes("business-card") || slug.includes("vistaprint") || slug.includes("gotprint")) return "business_card";
  if (slug.includes("poster")) return "poster";
  if (slug.includes("brochure")) return "brochure";
  if (slug.includes("postcard")) return "postcard";
  if (slug.includes("letterhead")) return "letterhead";
  if (slug.includes("flyer")) return "flyer";
  return undefined;
}

export function getToolPage(slug: string) {
  return toolPages.find((page) => page.slug === slug);
}
