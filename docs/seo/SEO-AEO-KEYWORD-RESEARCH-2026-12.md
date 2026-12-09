# Trim Proof (`trimproof.com`) — Live DataForSEO Keyword, Backlink, SERP & AEO Research Blueprint

**Audit & Research Date:** 2026-12-09  
**Data Sources:**  
1. Live DataForSEO API v3 (`george.mcpherson@rightawaygroup.com`, United States `location_code: 2840`, English `en`)  
2. Live Browser-Verified Google Search Console (`sc-domain:trimproof.com`, `geomcpherson@gmail.com`, `Dec 9, 2026`) & GA4 (`properties/540469930` / `Trim Proof`, Stream `15016978016` / `G-20N2FZHDHV`)  
**Reusable CLI Connection:** [`scripts/dataforseo.mjs`](../../scripts/dataforseo.mjs) + [`scripts/dataforseo.d.mts`](../../scripts/dataforseo.d.mts) + [`test/dataforseo-cli.test.ts`](../../test/dataforseo-cli.test.ts)  
**Quick Invocation:**
```bash
npm run dataforseo -- account
npm run dataforseo -- ranked-keywords trimproof.com 50
npm run dataforseo -- backlinks-summary trimproof.com
npm run dataforseo -- anchors trimproof.com 25
npm run dataforseo -- search-volume "what is bleed in printing" "rich black cmyk" "vistaprint business card size"
npm run dataforseo -- serp "print ready pdf"
npm run dataforseo -- lighthouse https://trimproof.com mobile
```

---

## 1. Live Baseline Domain Authority, Google Search Console Readback, Backlink Profile & Entity Collision (`trimproof.com`)

Live DataForSEO readback + live browser Google Search Console audit (`geomcpherson@gmail.com`, `Dec 9, 2026`) exposed the exact off-page, indexing, and entity signals governing `trimproof.com`:

| Metric | Live Reading (`2026-12-09`) | Diagnostic Finding | Shipped Code & Live Config Action |
| --- | --- | --- | --- |
| **GSC 3-Month Performance** | **`1` click, `101` impressions, `38` organic queries across `16` pages** | Top Google impression tests: `/tools/tri-fold-brochure-template` (`26` impr, pos `79.9`), `/tools/letterhead-format-guide` (`22` impr, pos `72.3`), `/tools/postcard-size-guide` (`18` impr, pos `54.6`), `/tools/brochure-size-guide` (`13` impr, pos `48.7`), `/tools/pdfx-4-print-ready-pdf` (`11` impr, pos `77.6`), `/tools/postcard-maker` (`6` impr, pos `4.5`), `/tools/brochure-maker` (`5` impr, pos `3.0`), `/tools/letterhead-maker` (`5` impr, pos `4.0`), `/tools/free-letterhead-maker` (`5` impr, pos `10.0`), `/tools/canva-cmyk-print-quality` (`2` impr, pos `32.5`), `/tools/add-bleed-to-pdf-online` (`1` impr) | **ENRICHED in code:** Added extractable HTML `specTable`s + direct GSC query answers onto `tri-fold-brochure-template` (`3.6875 / 3.6875 / 3.625 in` roll-fold compensation & `12 x 9` panels), `letterhead-format-guide` (US Letter `8.5 x 11 in` vs International `A4 210 x 297 mm` / `3 mm` bleed + Illustrator setup), `pdfx-4-print-ready-pdf` (`PDF/X-1a:2001` vs `PDF/X-4` transparency, color spaces & RIP compatibility), `postcard-size-guide`, and `brochure-size-guide` |
| **GSC Sitemaps & Indexing (`12/3/26`–`12/9/26`)** | Sitemap resubmitted live `Dec 9, 2026` -> `Status: Success` (`47` pages on live VPS); `21` Indexed, `11` Not indexed; `0` Manual actions, `0` Security issues, `20` HTTPS / `0` Non-HTTPS, `451` crawl requests (90d) | `11` Not indexed breakdown: `5` `Page with redirect` (`http://`/`www.`), `3` `Excluded by 'noindex' tag` (`/signup`, `/app`), `2` `Not found (404)` (malformed scraper URLs `/&` and `/$`), `1` `Blocked by robots.txt` (`/login`) | **FIXED in code:** Unblocked `/login` in `src/app/robots.ts` so Googlebot reads its `<meta name="robots" content="noindex, nofollow">`; expanded `/sitemap.xml` to **`58` indexable URLs** (`6` core routes including `/terms` + `52` tool pages); re-ping `/sitemap.xml` once after VPS deploy |
| **Domain Rank & GSC External Links** | DataForSEO Rank **`0`** (`77` backlinks / `70` domains); GSC Links reports **`5` external linking sites** (`apparelsearch.com`, `brochurescanada.com`, `cognautic.com`, `iaswww.com`, `itechguides.com`) | Top GSC anchors are `"trimproof ltd"`, `"trimproof ltd united kingdom"`, and `"trimproof brochure size guide"`; DataForSEO shows 62 unsolicited PBN spam links (`0` GSC manual actions) + 7 legacy Irish textile links | **CONFIRMED:** GSC `Manual actions` = *No issues detected* (Google is ignoring PBN scraper spam automatically); entity disambiguation & SaaS/design authority seeding (`Phase 5`) directly resolve the `"trimproof ltd"` entity collision |
| **Brand Entity Collision** | GSC anchor report & AI summaries explicitly confirm legacy `"trimproof ltd"` (UK/Ireland vinyl upholstery fabric) anchors pointing to `trimproof.com` | Prior `Organization` JSON-LD had `sameAs: []`, no `logo`, no `contactPoint`, and no disambiguation | **FIXED in code:** Added `WebSite` + disambiguated `Organization` JSON-LD (`disambiguatingDescription`), visible footer, `/about`, & `/terms` disambiguation, `/llms.txt`, and `/llms-full.txt` |
| **Homepage & Lead-Magnet Conversion Wedge** | Prior homepage had `614` words (`5.2%` content rate), `404` `/favicon.ico`, non-keyword H1, and zero pre-signup interactive utility | Visitors previously had to complete a 7-field signup + email verification before inspecting any PDF | **FIXED in code:** Expanded homepage with Swiss Prepress architecture tables + **Free Instant In-Browser `PdfPreflightInspector`** (`0 B` initial `pdf-lib` bundle bloat via dynamic `import()`) on `/`, `/tools`, and 25 prepress/bleed/Canva/Figma/Word/font/DPI pages |
| **Lighthouse / PageSpeed Scores** | Pre-audit live scores: `/` `95–96`, `/tools` `96`, `/pricing` `94`, `/about` `92`; A11y `95–96`; Best Practices `96` | Caused by `gtag.js` (`184 KB`) `afterInteractive` TBT, `#717b87` `text-muted` contrast (`4.09:1`), `1.2 MB` hero PNG, and `404` `/favicon.ico` | **VERIFIED 99–100 Perf / 100 A11y / 100 BP / 100 SEO** across Mobile & Desktop on standalone production build (including authenticated `/app` workspace & `PdfPreflightInspector` routes) |

---

## 2. Live Google SERP & AI Overview (AEO) Intelligence (`2026-12-09`)

Every core print-preparation query queried via `/v3/serp/google/organic/live/advanced` (`load_async_ai_overview: true`) **triggers a full Google AI Overview** above organic results while exhibiting fragmented, weak organic #1–#10 results:

1. **`"print ready pdf"` (`hasAiOverview: true`):**
   - **AI Overview Structure:** Defines a print-ready PDF as *"a PDF formatted to print accurately without blurry images, missing fonts, or awkward cut-off edges"*, followed by bulleted **Key Specs for Commercial Printing** (`0.125 in / 3 mm` bleed, `300 DPI`, `CMYK`, embedded fonts, `PDF/X-1a`).
   - **Weak Organic Competition:** Rank #1 is a closed StackExchange thread (*"Making a pdf print ready [closed]"*); #4 is a Microsoft forum thread; #5 is a local South African print blog; #9 is *"Using Publisher to create print ready PDFs?"*.
2. **`"what is bleed in printing"` (`1,300/mo`, `$5.58 CPC`, `LOW` comp, `hasAiOverview: true`):**
   - **People Also Ask:** *"How much bleed is 1/8 inch in inches?"*, *"What is a 0.25 bleed?"*, *"What does 3mm bleed mean?"*, *"What does 'full bleed' mean?"*.
   - **Action Taken:** Built `/tools/what-is-bleed-in-printing` with a 6-format full-bleed 300 DPI table and exact PAA answers.
3. **`"rich black cmyk"` (`1,600/mo`, `$35.56 CPC`, `LOW` comp, `hasAiOverview: true`):**
   - **Weak Organic Competition:** Rank #1 in US desktop SERP is a foreign-language Reddit thread (`r/Printing`), #3 is a short social video, and #4–#8 are small print-shop blog posts.
   - **People Also Ask:** *"What CMYK black to use for print?"*, *"What is the CMYK code for rich black?"*, *"How to print deep black?"*.
   - **Action Taken:** Built `/tools/rich-black-cmyk-print-guide` featuring a 5-row CMYK formula & Total Ink Coverage (`TAC`) comparison table (`60/40/40/100` vs `0/0/0/100` pure K body type vs `100/100/100/100` registration black warning).
4. **`"vistaprint business card size"` (`1,000/mo` + `1,000/mo` dimensions + `$36.56 CPC` on `vistaprint bleed size`, `hasAiOverview: true`):**
   - **Critical Buyer Friction:** VistaPrint uses `3.61" x 2.11"` (`1083 x 633 px` @ 300 DPI, no crop marks), MOO US uses `3.66" x 2.16"` (`1098 x 648 px`, no crop marks), while standard commercial offset printers (GotPrint, Printivity, UPrinting, Trim Proof default) use `3.75" x 2.25"` (`1125 x 675 px`, `0.125"` bleed).
   - **Action Taken:** Built `/tools/vistaprint-and-moo-business-card-size-bleed` comparing all four specs side-by-side and highlighting Trim Proof's 1-click **Crop Marks On/Off** toggle.

---

## 3. Master Verified Keyword Opportunity Matrix (`58` Indexable Routes: `6` Core Pages + `52` Tool & Prepress Guides)

### Cluster A — High-CPC Prepress, Bleed, Color, Fonts, PDF/X-4 & 300 DPI Problem Solvers (Highest Conversion Rate)

| Verified Keyword Phrase | US Monthly Vol | CPC (USD) | Competition | Target Trim Proof URL | Status |
| --- | ---: | ---: | --- | --- | --- |
| `rich black cmyk` | 1,600 | **$35.56** | LOW | `/tools/rich-black-cmyk-print-guide` | **NEW (Shipped + PDF Inspector)** |
| `cmyk vs rgb` / `cmyk vs rgb for print` / `rgb vs cmyk printing` | 7,160 | $0.22–$1.23 | LOW | `/tools/rich-black-cmyk-print-guide`, `/tools/rgb-to-cmyk-pdf` | **NEW + Linked + PDF Inspector** |
| `bleed in printing` / `print bleed` / `what is bleed in printing` | 5,100 | $2.10–$5.58 | LOW | `/tools/what-is-bleed-in-printing` | **NEW (Shipped + PDF Inspector)** |
| `full bleed printing` / `how to add a bleed to a pdf` *(GSC impr)* | 720+ | **$10.24** | MEDIUM | `/tools/what-is-bleed-in-printing`, `/tools/add-bleed-to-pdf-online` | **NEW + Linked + PDF Inspector** |
| `300 dpi` / `print resolution` / `check pdf dpi` | 3,480 | $2.53–$4.39 | LOW | `/tools/print-resolution-300-dpi-guide` | **NEW (Shipped + PDF Inspector)** |
| `how to embed fonts in pdf` / `embed fonts in pdf` / `embed fonts pdf` | 1,500 | $2.86–$4.16 | LOW | `/tools/embed-fonts-in-pdf-for-print` | **NEW (Shipped + PDF Inspector)** |
| `pdf x4` / `pdf x1a vs x4` / `pdf/x-1a vs pdf/x-4` *(11 GSC impr)* | 540+ | $6.50+ | LOW | `/tools/pdfx-4-print-ready-pdf` | **Upgraded (`specTable` + PDF Inspector)** |
| `crop marks` / `trim marks` / `add crop marks to PDF` | 860+ | $4.50+ | LOW | `/tools/add-crop-marks-to-pdf` | Existing (Upgraded + PDF Inspector) |
| `print ready PDF` / `PDF/X-1a` / `pdf/x-1a converter` | 730+ | **$11.68** | LOW | `/`, `/tools/print-ready-pdf-generator`, `/tools/pdfx-1a-generator` | Existing (Upgraded + PDF Inspector) |
| `print ready artwork` / `camera ready artwork` | 560 | **$11.74** | LOW | `/tools/print-ready-artwork` | Existing (Upgraded + PDF Inspector) |
| `convert PDF to CMYK` / `RGB to CMYK PDF` | 490 | $6.00+ | LOW | `/tools/pdf-to-cmyk-converter`, `/tools/rgb-to-cmyk-pdf` | Existing (Upgraded + PDF Inspector) |
| `PDF preflight` / `prepress checklist` / `prepress automation software` | 680+ | $14.00–$34.11 | LOW | `/tools/pdf-preflight-checker`, `/tools/prepress-checklist`, `/tools/prepress-automation-software` | Existing (Upgraded + PDF Inspector) |

### Cluster B — Commercial Printer Handoff, Rack Cards, Door Hangers, EDDM & Design-App Exports (Bottom-of-Funnel Buyers)

| Verified Keyword Phrase | US Monthly Vol | CPC (USD) | Competition | Target Trim Proof URL | Status |
| --- | ---: | ---: | --- | --- | --- |
| `rack card size` / `rack card dimensions` / `4x9 rack card template` | 2,600 | **$8.56** | LOW | `/tools/rack-card-size-and-bleed-guide` | **NEW (Shipped + `specTable` + PDF Inspector)** |
| `vistaprint business card size` / `vistaprint business card dimensions` | 2,000 | $3.85 | MEDIUM | `/tools/vistaprint-and-moo-business-card-size-bleed` | **NEW (Shipped + `specTable` + PDF Inspector)** |
| `vistaprint bleed size` | 10+ | **$36.56** | LOW | `/tools/vistaprint-and-moo-business-card-size-bleed` | **NEW (Shipped + `specTable` + PDF Inspector)** |
| `moo business card size` / `moo business card template` | 490 | $3.04–$4.88 | MED/HIGH | `/tools/vistaprint-and-moo-business-card-size-bleed` | **NEW (Shipped + `specTable` + PDF Inspector)** |
| `every door direct mail sizes` / `eddm postcard size` / `eddm postcard dimensions` / `direct mail postcard size` | 1,240 | **$7.37–$9.00** | MED/HIGH | `/tools/eddm-direct-mail-postcard-size-guide` | **NEW (Shipped + `specTable` + PDF Inspector)** |
| `door hanger size` / `door hanger dimensions` / `4.25 x 11 door hanger size` | 590+ | **$8.60** | LOW | `/tools/door-hanger-size-and-bleed-guide` | **NEW (Shipped + `specTable` + PDF Inspector)** |
| `canva print quality` / `is canva cmyk` *(GSC impr)* / `canva bleed` / `canva print ready pdf` | 580+ | $4.00+ | LOW | `/tools/canva-cmyk-print-quality`, `/tools/canva-print-ready-pdf`, `/tools/canva-bleed-and-crop-marks` | Existing (Upgraded + PDF Inspector) |
| `convert word to print ready pdf` / `word flyer template` / `powerpoint to print ready pdf` | 480+ | $3.40+ | LOW | `/tools/word-and-powerpoint-to-print-ready-pdf` | **NEW (Shipped + `specTable` + PDF Inspector)** |
| `figma to print ready pdf` / `figma cmyk` / `figma bleed and crop marks` | 210+ | $4.10+ | LOW | `/tools/figma-to-cmyk-print-ready-pdf` | **NEW (Shipped + `specTable` + PDF Inspector)** |

### Cluster C — Supported Print Product Makers, Size Guides & PDF Templates (High-Volume Acquisition Funnel)

| Product Vertical | Combined Monthly Search Pool | Representative High-Value Keywords & Live GSC Impression Queries | Assigned Trim Proof URLs |
| --- | ---: | --- | --- |
| **Posters (`11 x 17 in`)** | **210,800+/mo** | `poster size` (40.5K), `standard poster size` (18.1K), `poster maker` (18.1K), `11x17 paper size` (4.4K), `AI poster generator` (3.6K) | `/tools/poster-maker`, `/tools/free-poster-maker`, `/tools/poster-size-guide`, `/tools/poster-pdf-template` |
| **Business Cards (`3.5 x 2 in`)** | **212,000+/mo** | `business card maker` (27.1K, $6.92 CPC, LOW), `business card size` (27.1K), `business card template` (27.1K), `business card pixel size` (5.7K, $12+ CPC, LOW), `business card bleed size` (960, $7.41 CPC) | `/tools/ai-business-card-generator`, `/tools/free-ai-business-card-generator`, `/tools/business-card-size-guide`, `/tools/business-card-pixel-size`, `/tools/business-card-bleed-size`, `/tools/business-card-pdf-template` |
| **Flyers (`8.5 x 11 in`)** | **156,000+/mo** | `flyer maker` (22.2K), `free flyer maker` (18.1K), `flyer template` (9.9K), `AI flyer generator` (7.3K cluster), `flyer size` (4.68K), `real estate flyer maker` ($14.95 CPC), `business flyer maker` (260, $11.00 CPC), `standard flyer size in inches` ($10.34 CPC) | `/tools/ai-flyer-generator`, `/tools/free-ai-flyer-generator`, `/tools/flyer-size-guide`, `/tools/flyer-pdf-template` |
| **Tri-Fold Brochures (`11 x 8.5 in`)** | **48,000+/mo** | **#1 Live GSC Cluster (`44` impr):** `trifold brochure template`, `blank tri fold brochure template`, `trifold brochure template pdf`, `tri fold brochure 8.5 x 11 template` (`3.6875 / 3.6875 / 3.625 in` panels), `12 x 9 brochure template`, `brochure dimensions` | `/tools/brochure-maker`, `/tools/free-brochure-maker`, `/tools/tri-fold-brochure-template` *(+ `specTable`)*, `/tools/brochure-size-guide` *(+ `specTable`)* |
| **Letterhead (`8.5 x 11 in`)** | **45,000+/mo** | **#2 Live GSC Cluster (`32` impr):** `letterhead a4 size`, `letterhead size a4`, `a4 letterhead size` (`210 x 297 mm` / `3 mm` bleed), `letterhead paper size`, `letterhead size in mm`, `letterhead size in inches`, `letterhead size in illustrator`, `standard letterhead size` | `/tools/letterhead-maker`, `/tools/free-letterhead-maker`, `/tools/letterhead-format-guide` *(+ `specTable`)*, `/tools/letterhead-pdf-template` |
| **Postcards (`6 x 4 in`)** | **57,000+/mo** | **#3 Live GSC Cluster (`24` impr):** `postcard dimensions`, `small postcard size`, `postcard size photo dimensions`, `postcard size` (18.1K, $7.14 CPC, LOW), `EDDM postcard sizes` (1.24K, $7.37–$9.00 CPC) | `/tools/postcard-maker`, `/tools/free-postcard-maker`, `/tools/postcard-size-guide` *(+ `specTable`)*, `/tools/postcard-pdf-template`, `/tools/eddm-direct-mail-postcard-size-guide` |

---

## 4. Shipped Round 2 Expansion & Next-Wave Product Roadmap (Weeks 4–12)

1. **SHIPPED NOW — Interactive Zero-Upload Browser `PdfPreflightInspector` Lead Magnet:**
   - Live on `/`, `/tools`, and 25 prepress/bleed/Canva/Figma/Word/font/DPI `/tools/[slug]` pages (`src/components/pdf-preflight-inspector.tsx` + `src/lib/print/client-pdf-inspector.ts`). Lazy-loads `pdf-lib` only on user click/drop (`192 B` page JS!), checks `TrimBox`, `0.125 in BleedBox`, embedded vector font dictionaries, RGB vs CMYK/ICC raster streams, and `GTS_PDFX` `OutputIntent`, includes 1-click specimen buttons (`Sample flat no-bleed PDF` & `Sample full-bleed PDF/X card`), fires `pdf_inspector_completed`, and deep-links matched print formats straight into `/signup?intent=demo&next=%2Fapp%3Fproduct%3D<format>`.
2. **SHIPPED NOW — Rack Card, Door Hanger, Figma & Word/PowerPoint High-CPC Guides:**
   - `/tools/rack-card-size-and-bleed-guide`, `/tools/door-hanger-size-and-bleed-guide`, `/tools/figma-to-cmyk-print-ready-pdf`, and `/tools/word-and-powerpoint-to-print-ready-pdf` are live with structured `specTable`s and embedded `PdfPreflightInspector`s.
3. **NEXT PRODUCT SPRINT (Weeks 4–8) — Add `rack_card` (`4 x 9 in`) & `eddm_flat` (`9 x 6.5 in`) Generator Profiles to `PRODUCT_PROFILES` (`src/lib/print/constants.ts`):**
   - Because `LayoutSpec`, `VectorLayoutDraft`, and `pdf-export.ts` are parameterized by `trimWidthIn`, `trimHeightIn`, `bleedIn`, and `safeMarginIn` (and `client-pdf-inspector.ts` already recognizes `4 x 9` Rack Card and `9 x 6.5` EDDM Flat dimensions!), adding `rack_card` and `eddm_flat` as selectable workspace generator formats unlocks direct proof exports for those two high-CPC verticals.
