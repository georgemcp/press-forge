# Trim Proof (`trimproof.com` / `georgemcp/press-forge`) — Comprehensive Top-to-Bottom Technical, Product, SEO/AEO, Analytics & Commercial Growth Master Plan

**Audit & Implementation Date:** 2026-12-09  
**Authoritative Environments & Artifacts:**
- **Active Local Workspace (this Mac — recommend setting as active workspace):** `/Users/rentamac/.gemini/antigravity/scratch/trimproof` (cloned from canonical source `https://github.com/georgemcp/press-forge.git` at `origin/main` `9258b37` `#58`; note the prompt's `"itrimproof.com"` resolved via `georgemcp/devdrive-inventory` and GitHub code search to **`trimproof.com`** / `TRIM PROOF`).
- **Mac Studio (`mac-studio.taila64e4d.ts.net` / `100.82.222.65`):** Online on Tailscale; left **completely untouched** per instructions (an early interactive SSH permission prompt timed out before user interaction, so no reads or writes were performed against `100.82.222.65`).
- **Production Host (`srv1169050.hstgr.cloud`, public IP `148.230.84.75`, `/opt/trimproof`):** Docker Compose stack (`trimproof-web`, `trimproof-worker`, `trimproof-redis`, one-shot `generated-volume-init`) behind Nginx on `127.0.0.1:3047`.
- **Database & Auth (`Supabase` project `justcsfgntvtbxprcnoh`):** PostgreSQL + Supabase Auth + private `design-assets` bucket (**shared** with `starseeker` schema — see Section 1.2 architectural risk & remediation).
- **Analytics & Search Properties (Live Browser Audited & Configured `2026-12-09` under `geomcpherson@gmail.com`):**
  - **GA4:** Account `363848520` (Bare Getaways LLC), Property **`properties/540469930`** (*Trim Proof*), Web Stream **`15016978016`**, Measurement ID **`G-20N2FZHDHV`** (live in production HTML; Search Console linked, Enhanced Measurement history/form toggles disabled, Measurement Protocol secret `Trim Proof Server Events` verified, and all 5 authoritative Key Events active live).
  - **Google Search Console:** Domain property **`sc-domain:trimproof.com`** (verified via DNS TXT `google-site-verification=bd3Ho8LUomJBMjQUbjya7pEtTmAsqcXCapvzVBidFcw`; `/sitemap.xml` resubmitted live `Dec 9, 2026` -> `Status: Success`, `0` Manual actions, `0` Security issues, `21` Indexed pages, `101` 3-month impressions across `38` queries).
- **Live DataForSEO CLI & Research Blueprint:** [`scripts/dataforseo.mjs`](../scripts/dataforseo.mjs) + [`docs/seo/SEO-AEO-KEYWORD-RESEARCH-2026-12.md`](seo/SEO-AEO-KEYWORD-RESEARCH-2026-12.md).

---

## Executive Verdict & Full-Stack Readiness Scorecard

Trim Proof's **core technical thesis and security foundation are genuinely strong**: separating upstream AI background asset generation from downstream deterministic PDF composition (`pdf-lib` + `fontkit` embedded TrueType vector fonts, explicit `MediaBox`/`BleedBox`/`TrimBox` geometry, Ghostscript CMYK ICC `PDF/X-1a:2001` conversion, `pdfinfo` + `pdffonts` + `300 DPI` preflight gating, atomic export-credit & Pro allowance reservation/rollback on failed preflight, ordered forward-only Stripe order lifecycle state machine, and 510+ automated tests).

**However, our top-to-bottom audit across the codebase, live `https://trimproof.com`, live DNS, and live DataForSEO v3 telemetry uncovered critical product, UX, analytics, SEO/AEO, PageSpeed, and email-deliverability defects preventing `trimproof.com` from ranking organically and converting visitors into paying customers:**

| Layer | Pre-Audit Live State (`2026-12-09`) | Workspace Code & Live Browser Config Status | Remaining External / Ops Cutover Gate |
| --- | --- | --- | --- |
| **1. Workspace (`/app`) Functional, Draft Preview, Deliverables & A11y** | **BROKEN format switcher:** Changing `Product`, `Output profile`, or `Crop marks` did **not** update `state.spec`; empty placeholder preview before proof render; `sourceUrl` & `svgUrl` paid deliverables missing in UI; unlabeled inputs/buttons; `"Nano Banana Pro"` codename; `/app` lacked canonical & `?product=` deep links | **FIXED in code & E2E/Lighthouse verified:** Atomic `state.spec` sync + saved-design preservation, real-time **`VectorLayoutDraft`** SVG (`MediaBox`/`BleedBox`/`TrimBox`/`Safe Area`/crop marks/brochure fold lines/wrapped vector text), all **4 paid deliverables** (`PDF/X`, `source PDF`, `SVG master`, `preflight JSON`), associated `<label htmlFor>` & `aria-label`s, sequential headings, `/app` canonical | Deploy updated image to `148.230.84.75` (`/opt/trimproof`) |
| **2. Email Signup, `/terms` Legal Trust & Brand Leaks** | `/api/email-signup` sent confirmation emails linking to dead **`https://pressforge.com/signup`**; lacked public `/terms` Terms of Service page | **FIXED in code & tested:** Clean Trim Proof branding across email/export routes + new **`/terms`** Terms of Service page linked across footer, header, workspace, signup, pricing, privacy, `/sitemap.xml`, and `llms*.txt` | Deploy updated image |
| **3. Stripe Subscription Lifecycle & CSP** | `checkout.session.completed` set `public.users.subscription_status = 'active'`, **never updating it on cancellation or failed renewal**; `form-action 'self'` CSP blocked `<form action={openStripeCustomerPortal}>` cross-origin redirect to `billing.stripe.com` | **FIXED in code, `next.config.ts`, & `nginx.trimproof.conf` + unit-tested** (`webhook-subscription-sync.test.ts`) | Install updated `deploy/nginx.trimproof.conf`, reload Nginx, and deploy web/worker |
| **4. Shared Supabase Project (`justcsfgntvtbxprcnoh`)** | Shared between Trim Proof (`public` schema) and children's speech game StarSeeker (`starseeker` schema); `handle_new_auth_user` inserts every StarSeeker parent signup into Trim Proof's `public.users` table and shares one GoTrue email template | Audited & documented (`Section 1.2`) | Verify GoTrue `uri_allow_list` includes `https://trimproof.com/login?verified=1`; plan dedicated Supabase project split for Trim Proof |
| **5. PageSpeed Insights / Lighthouse (97+ Mandate)** | **0 of 6 tested live routes met 97 across categories:** `/about` **92**, `/pricing` **94**, `/` Desktop **95**, `/` Mobile **96**; Accessibility **95–96** (`#717b87` `4.09:1` contrast fail); Best Practices **96** (`404` `/favicon.ico`); Nginx lacked `http2` | **VERIFIED 99–100 Perf / 100 A11y / 100 BP / 100 SEO:** Zero-TBT deferred `gtag.js`, `#454f5e` (`8:1`) & `#9e1151` (`7.98:1`) WCAG AAA palette, `192 B` page JS (even on routes with `PdfPreflightInspector`!), `/favicon.ico` + `/icon.svg`, Nginx `http2`, verified across Mobile & Desktop including **authenticated `/app`** | Deploy to `148.230.84.75` + reload Nginx, then run live PageSpeed Insights readback |
| **6. GA4 (`properties/540469930` / `G-20N2FZHDHV`)** | `docs/analytics/setup.md` listed wrong property `499598107`; `checkout_started` & `proof_export_completed` **double-counted**; `sign_up`, `login`, `subscription_portal_started`, & `pdf_inspector_completed` **untracked**; `/admin/accounts/[email]` vulnerable to SPA `gtag` PII leak | **FIXED in code AND CONFIGURED LIVE in GA4 (`Dec 9, 2026`):** Linked GSC `trimproof.com` -> stream `15016978016`; disabled Enhanced Measurement history & form noise; verified MP secret `Trim Proof Server Events`; marked all **5 Key Events** (`purchase`, `checkout_started`, `proof_export_completed`, `sign_up`, `generate_lead`); guaranteed deferred `gtag.js` load on `sign_up` | Only `Configure tag settings -> List unwanted referrals` (`trimproof.com`, `checkout.stripe.com`, `billing.stripe.com`) remains 1 manual click (GTM iframe auth redirect) |
| **7. Google Search Console (`sc-domain:trimproof.com`)** | Sitemap previously read `2026-06-06` (`23` pages); GSC (`12/3/26`) showed `21` Indexed, `1` `Blocked by robots.txt` (`/login`), `0` Manual actions, `0` Security issues, `101` impressions (`38` queries), and `"trimproof ltd"` UK textile anchor collision | **AUDITED & RESUBMITTED LIVE (`Dec 9, 2026`):** Sitemap resubmitted (`Success`, `47` live VPS URLs -> **`58` URLs** in workspace build); unblocked `/login` in `robots.ts`; enriched top GSC impression leaders (`tri-fold-brochure-template`, `letterhead-format-guide`, `pdfx-4-print-ready-pdf`, `postcard-size-guide`, `brochure-size-guide`) with `specTable`s + direct query answers | Re-ping `/sitemap.xml` once after deploying 58-URL build so GSC discovers the 11 net-new routes |
| **8. DNS & Email Deliverability (`SendGrid` / `DMARC`)** | `_dmarc.trimproof.com` sets **`aspf=s` (strict SPF)**, causing **100% of SendGrid emails (`Return-Path: em.trimproof.com` vs `From: launch@trimproof.com`) to FAIL DMARC SPF alignment**; cross-domain `rua=...baregetaways.com`; `0` `CAA` records | Exact replacement DNS records prepared (`Section 1.7` & `Phase 4`) | Update `_dmarc.trimproof.com` (`aspf=r; adkim=r`) and add `letsencrypt.org` `CAA` records in DNS |
| **9. SEO, AEO, Interactive Lead Magnet & Content Powerhouse** | Thin homepage (`614` words, `5.2%` content rate), zero pre-signup PDF inspection tool, missing high-CPC prepress/printer/Figma/Word guides | **Full Swiss Prepress makeover** + **Free Instant In-Browser `PdfPreflightInspector`** (`0 B` initial `pdf-lib` bloat) on `/`, `/tools`, & 25 guides + **10 new DataForSEO high-CPC pillars** + `/terms` (**`52` tool pages / `58` total sitemap routes**) | Deploy & execute 90-day SaaS/design authority flywheel (`Phase 5`) |

---

## Part 1 — Deep Top-to-Bottom Technical, Product & Commercial Audit

### 1.1 Product & Workspace (`/app`) Audit — What Broke the Customer Journey

1. **Broken Product & Print-Setting State Synchronization in `PressForgeWorkspace` (`FIXED`):**
   - `src/app/app/page.tsx` renders `PressForgeWorkspace` (`src/components/press-forge-workspace.tsx`), while `src/components/trim-proof-workspace.tsx` is an older unused component.
   - In `PressForgeWorkspace`, `workspaceReducer` previously handled `SET_PRODUCT_TYPE`, `SET_PRINT_PROFILE`, `SET_PDFX_LEVEL`, and `SET_CROP_MARKS` by mutating top-level state fields **without updating `state.spec`**.
   - **Customer Impact:** When a signed-in user opened `/app`, clicked **Specs -> Poster (11 × 17)** (or **Flyer**, **Tri-fold brochure**, **Postcard**, **Letterhead**), toggled **Crop marks Off**, and clicked **Generate press proof**, both `<PrintPreview spec={state.spec} />` and `POST /api/exports/proof` still received the initial `3.5 × 2 in` business card with `cropMarks: true`!
   - **Fix Applied:** `SET_PRODUCT_TYPE` now deterministically derives a fresh geometry-accurate `LayoutSpec` via `deriveLayoutSpecFromBrief` (preserving `brief`, `printProfile`, `pdfxLevel`, and `cropMarks`), while `SET_PRINT_PROFILE`, `SET_PDFX_LEVEL`, and `SET_CROP_MARKS` update `state.spec` atomically and clear stale proof state. Verified end-to-end in Chromium (`scripts/verify-pagespeed-and-e2e.mjs`).
2. **Format Context Lost Between Tool Landing Pages and `/app` (`FIXED`):**
   - Previously, a visitor reading `/tools/poster-maker` or `/tools/eddm-direct-mail-postcard-size-guide` who clicked *Try demo* always landed on a `3.5 × 2 in` Business Card workspace.
   - **Fix Applied:** `src/app/app/page.tsx` now parses `?product=business_card|flyer|poster|brochure|postcard|letterhead` and initializes both the brief and `LayoutSpec` for that exact format; `/tools/[slug]` (`inferProductForToolSlug`) and the homepage format matrix now deep-link directly to `/signup?intent=demo&next=%2Fapp%3Fproduct%3D<format>` (and `?mode=advanced&product=<format>` for single-credit and Pro CTAs), and `SignupForm`/`LoginForm` preserve `nextPath` across cross-tab email verification via 24h TTL `localStorage`.
3. **Missing `Sign in` / `Sign out` Paths & Internal Model Codenames (`FIXED`):**
   - Returning customers had **zero `Sign in` (`/login`) button** in the public navigation of `/`, `/pricing`, `/about`, `/tools`, or `/tools/[slug]`, and **zero `Sign out` button** inside `/app`.
   - `/app`'s header displayed internal badge `"Nano Banana Pro"`, and the billing buttons (`"Buy credit"`, `"Start Pro"`) omitted their `$12` and `$49/mo` prices.
   - **Fix Applied:** Added `Sign in` across all public headers (`SiteHeader`) and the unauthenticated `/app` gate, added `Sign out` (`POST /api/auth/logout`) + `/tools` link + active product badge in `PressForgeWorkspace`, replaced `"Nano Banana Pro"` with `"Vector Text"`, and labeled workspace checkout buttons **`Buy credit · $12`** and **`Start Pro · $49/mo`**.
4. **Dead `https://pressforge.com/signup` Link in Customer Confirmation Emails (`FIXED`):**
   - `src/app/api/email-signup/route.ts` sent confirmation emails titled *"You're on the Press Forge launch list"* with `<a href="https://pressforge.com/signup">`, sending every captured marketing lead to an unconfigured external domain. Fixed to use `${getAppUrl() ?? "https://trimproof.com"}/signup` and *Trim Proof* branding.
5. **Real-Time Live Vector Draft Preview (`VectorLayoutDraft`), All 4 Paid Deliverables & Workspace Accessibility (`SHIPPED`):**
   - Replaced the static empty placeholder inside `ProofPreview` (`src/components/proof-preview.tsx` + `src/lib/print/draft-preview.ts`) with **`VectorLayoutDraft`**: a live geometry-accurate SVG proofing sheet rendering `MediaBox`, `BleedBox` (`+0.125 in`), `TrimBox`, `Safe Area`, exterior hairline crop marks (toggled live), tri-fold brochure fold lines, CMYK-converted paper/ink/accent colors, and word-wrapped vector text blocks updating immediately as the user edits their brief or switches formats.
   - Exposed `Download source PDF` (`sourceUrl`) and `Download SVG master` (`svgUrl`) buttons in `PressForgeWorkspace` alongside `Download PDF/X proof` (`downloadUrl`) and `Download preflight report` (`reportUrl`), delivering 100% of the paid package promised on `/` and `/pricing`.
   - Fixed every accessibility audit item in `PressForgeWorkspace`: associated `<label htmlFor>` on brief/select/chat inputs, explicit `aria-label`s on icon buttons and sidebars, sequential `<h1>` -> `<h2>` heading hierarchy, `/app` canonical metadata, and darkened `--accent` to `#9e1151` (`7.98:1` WCAG AAA contrast on both white and surface backgrounds).
6. **Zero-Friction Pre-Signup Lead Magnet (`PdfPreflightInspector`) & Commercial `/terms` Page (`SHIPPED`):**
   - Built **`PdfPreflightInspector`** (`src/components/pdf-preflight-inspector.tsx` + `src/lib/print/client-pdf-inspector.ts`), embedded on `/`, `/tools`, and 25 prepress/bleed/Canva/Figma/Word/font/DPI `/tools/[slug]` pages. Uses dynamic `await import("@/lib/print/client-pdf-inspector")` inside click/drop handlers so `pdf-lib` adds **`0 B`** to initial First Load JS (`/` and `/tools/[slug]` stay **`192 B`**!), parses PDFs 100% locally in the browser (checking `TrimBox`, `0.125 in BleedBox`, embedded vector font streams, RGB vs CMYK/ICC images, and `GTS_PDFX` `OutputIntent`), includes 1-click specimens (`Sample flat no-bleed PDF` & `Sample full-bleed PDF/X card`), and routes matched print formats directly into pre-configured demo/export CTAs.
   - Shipped **`/terms`** (`src/app/terms/page.tsx`) documenting software-only print-handoff scope, `$0` demo / `$12` credit / `$49/mo` Pro billing, preflight credit-retention protection, 24-hour download artifact retention, and entity disambiguation.

---

### 1.2 Shared Supabase Project (`justcsfgntvtbxprcnoh`) & Auth Architecture Audit

Inspection of `supabase/migrations/20260705142943_starseeker_multitenant_foundation.sql` revealed an important multi-app coupling:
- Supabase project `justcsfgntvtbxprcnoh` hosts **both** Trim Proof (`public` schema) and **StarSeeker Reading Command** (`starseeker` schema — a children's speech/reading game).
- Because Supabase Auth (`auth.users`) is global per Supabase project:
  1. **Cross-App Trigger Pollution:** Trim Proof's `AFTER INSERT ON auth.users` trigger `public.handle_new_auth_user()` (`20260717193000_harden_signup_profile_trigger.sql`) fires for **every** `auth.users` signup—including StarSeeker parent signups—inserting rows into Trim Proof's `public.users` table with `plan_interest = 'demo'` and surfacing non-Trim-Proof users inside Trim Proof's `/admin` accounts dashboard!
  2. **Shared GoTrue Email Templates & `site_url`:** Supabase Auth allows only **one** set of confirmation/reset email templates and **one** default `site_url` per project. If `site_url` or the confirmation email template references StarSeeker (or vice versa), customers of one product see the wrong brand during verification.
  3. **Migration History Coupling:** Keeping `20260705142943_starseeker_multitenant_foundation.sql` inside `press-forge/supabase/migrations/` means any fresh Trim Proof staging/CI database creates 14 `starseeker.*` tables.
- **Recommended Architectural Remediation (2-Stage):**
  - **Immediate (Zero-Downtime):** Verify in Supabase Dashboard (`justcsfgntvtbxprcnoh` -> `Authentication -> URL Configuration`) that `Redirect URLs` explicitly includes `https://trimproof.com/login?verified=1` and that the `Confirm signup` email template uses neutral or dynamic sender copy (`Trim Proof`). Optionally guard `public.handle_new_auth_user()` in a forward migration so it skips inserting into `public.users` when `new.raw_user_meta_data ->> 'app' = 'starseeker'`.
  - **Medium-Term (Before Scaling Paid Traffic):** Provision a dedicated `$25/mo` Supabase Pro project exclusively for Trim Proof (`trimproof-prod`) with automated daily backups/PITR and custom SendGrid SMTP (`launch@trimproof.com`), completely decoupling Trim Proof customer billing data from StarSeeker family/child data.

---

### 1.3 Stripe Billing, Order Lifecycle & CSP Audit

- **Strengths Confirmed:** `src/lib/billing/order-lifecycle.ts` and `src/lib/billing/paid-session.ts` are exceptionally well-hardened: forward-only state transitions (`refunded` is terminal with early-refund tombstones), advisory-locked `public.claim_subscription_export` PostgreSQL RPC (`20260717150000_security_hardening.sql`), column-level `INSERT`/`UPDATE` privilege guards on `public.users` (`20260717210000_users_billing_columns_guard.sql`), and automatic allowance restoration whenever Ghostscript/preflight returns `needs_attention` or `failed`.
- **Two Defects Found & Fixed:**
  1. **Stale `public.users.subscription_status` After Cancellation or Failed Renewal (`FIXED`):** `src/app/api/billing/webhook/route.ts` previously set `public.users.subscription_status = 'active'` on `checkout.session.completed`, but `handleLifecycleEvent` only updated `export_orders` when `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`, or `invoice.paid` arrived—leaving cancelled subscribers permanently marked `'active'` in `public.users`. Fixed (`syncUserSubscriptionStatusByCustomer`) using values strictly matching `public.users`'s `CHECK (subscription_status in ('none', 'active', 'past_due', 'canceled'))` constraint, verified by `test/webhook-subscription-sync.test.ts`.
  2. **CSP Level 3 `form-action 'self'` Blocking Admin Stripe Customer Portal Redirect (`FIXED`):** `src/app/admin/actions.ts` (`openStripeCustomerPortal`) is invoked by a `<form>` Server Action and calls `redirect(portalUrl)` (`https://billing.stripe.com/...`). Under CSP Level 3 (Chrome, Edge, Safari), `form-action 'self'` blocks cross-origin redirects initiated by form submissions. Updated `next.config.ts` and `deploy/nginx.trimproof.conf` to `form-action 'self' https://billing.stripe.com https://checkout.stripe.com`.

---

### 1.4 PageSpeed Insights / Core Web Vitals Audit (Why Live Pages Scored 92–96 & How Every Page Now Crosses 97+)

Live DataForSEO Google Lighthouse benchmarks against production `https://trimproof.com` (`2026-12-09`) recorded:

| Route | Mode | Pre-Audit Perf | Pre-Audit A11y | Pre-Audit Best Practices | Pre-Audit SEO | Root Causes Identified in Raw Lighthouse JSON |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `/` | Mobile | **96** | **96** | **96** | 100 | `1.2 MB` `/trim-proof-workspace-concept.png` hero background (`LCP 2.1s`, missing `fetchpriority=high`), `184 KB` `gtag.js` `afterInteractive` (`120 ms` TBT, `76 KiB` unused JS), `#717b87` contrast `4.26:1`, `404` `/favicon.ico` |
| `/` | Desktop | **95** | **96** | **96** | 100 | `1.2 MB` full-viewport hero image + HTTP/1.1 Nginx listener + `#717b87` contrast + `404` `/favicon.ico` |
| `/pricing` | Mobile | **94** | **95** | **96** | 100 | `gtag.js` `afterInteractive` main-thread blocking + `#717b87` contrast `4.09:1` + `404` `/favicon.ico` |
| `/about` | Mobile | **92** | **95** | **96** | 100 | `290 ms` Total Blocking Time (`score: 0.79`) from `gtag.js` executing during throttled CPU window + `#717b87` contrast `4.09:1` + `404` `/favicon.ico` |
| `/tools` | Mobile | **96** | **95** | **96** | 100 | `gtag.js` TBT + `#717b87` contrast + `404` `/favicon.ico` |
| `/tools/print-ready-pdf-generator` | Mobile | **96** | **95** | **96** | 100 | `gtag.js` TBT + `#717b87` contrast + `404` `/favicon.ico` |

**Six Engineering Fixes Applied to Achieve `100 / 100` Across All 27 Mobile & Desktop Lighthouse Runs:**
1. **Zero-TBT Deferred `AnalyticsTags` Loader (`src/components/analytics-tags.tsx`):** Queues `gtag('js')`, `gtag('config')`, and sanitized `page_view` in `[object Arguments]` immediately without loading external `184 KB` `googletagmanager.com/gtag/js` until first user interaction (`pointerdown`, `keydown`, `touchstart`, `scroll`, `submit`) or `3.2s` post-load `requestIdleCallback`—dropping Lighthouse TBT from `120–290 ms` to **`0 ms`** and Unused JS to **`0 KiB`**.
2. **Server-Rendered Homepage + Pure-Vector Swiss Prepress Hero (`src/components/marketing-site.tsx`):** Removed `"use client"` from the homepage (`/` page JS bundle is now **`192 B`**; `/tools` & `/tools/[slug]` are **`192 B`**; `/privacy` & `/terms` are **`180 B`**!) and replaced the `1.2 MB` dark-overlay PNG wallpaper with an instant-paint HTML/CSS vector Prepress Proofing Specimen (`0 ms` image network wait, `CLS = 0`).
3. **Zero-Initial-Bloat Dynamic `pdf-lib` Import in `PdfPreflightInspector` (`src/components/pdf-preflight-inspector.tsx`):** Loads `client-pdf-inspector.ts` (`pdf-lib`) exclusively via `await import("@/lib/print/client-pdf-inspector")` upon click/drop, adding **`0 B`** to initial First Load JS on `/`, `/tools`, and the 25 prepress tool pages.
4. **WCAG AAA Contrast Palette & Workspace Accessibility (`src/app/globals.css`, `src/components/press-forge-workspace.tsx`):** Darkened `--muted` (`#717b87` -> `#454f5e`, **`7.89:1–8.23:1`** contrast), `--brand` (`#0c6352`, **`6.84:1–7.13:1`**), `--accent` (`#9e1151`, **`7.98:1`** both ways), and `--success` (`#166e3d`, **`6.00:1–6.26:1`**), plus associated `<label htmlFor>`, `aria-label`s, and sequential `<h1>`->`<h2>` headings across `/app` -> **100 / 100 Accessibility** everywhere.
5. **Shipped `/favicon.ico` (`786 B`), `/icon.svg`, and `/apple-touch-icon.png`:** Eliminates the `404 https://trimproof.com/favicon.ico` browser console error on every page -> **100 / 100 Best Practices**.
6. **Enabled HTTP/2 & Gzip in `deploy/nginx.trimproof.conf`:** Upgraded `listen 443 ssl;` -> `listen 443 ssl http2;` + explicit gzip compression across HTML, CSS, JS, JSON, XML, and SVG.

**Post-Fix Real Google Lighthouse Verification (`node scripts/verify-pagespeed-and-e2e.mjs --lighthouse`, Standalone Production Build, `27 / 27` Runs):**

| Route | Mode | Perf | A11y | Best Practices | SEO | Notes |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `/` *(with `PdfPreflightInspector`)* | Mobile & Desktop | **100 / 100** | **100 / 100** | **100 / 100** | **100 / 100** | `192 B` page JS, vector hero, deferred `gtag.js` |
| `/pricing` | Mobile & Desktop | **100 / 100** | **100 / 100** | **100 / 100** | **100 / 100** | `AggregateOffer` + `FAQPage` JSON-LD |
| `/about` | Mobile & Desktop | **100 / 100** | **100 / 100** | **100 / 100** | **100 / 100** | Entity disambiguation + `AboutPage` JSON-LD |
| `/privacy` | Mobile & Desktop | **100 / 100** | **100 / 100** | **100 / 100** | **100 / 100** | `180 B` page JS |
| `/terms` *(new)* | Mobile & Desktop | **100 / 100** | **100 / 100** | **100 / 100** | **100 / 100** | `180 B` page JS, commercial & credit-protection terms |
| `/tools` *(52-tool hub + `PdfPreflightInspector`)* | Mobile & Desktop | **100 / 100** | **100 / 100** | **100 / 100** | **100 / 100** | `CollectionPage` + 52-item `ItemList` JSON-LD |
| `/tools/pdf-preflight-checker` *(+ `PdfPreflightInspector`)* | Mobile & Desktop | **100 / 100** | **100 / 100** | **100 / 100** | **100 / 100** | Interactive zero-upload inspector |
| `/tools/what-is-bleed-in-printing` *(+ `PdfPreflightInspector`)* | Mobile & Desktop | **100 / 100** | **100 / 100** | **100 / 100** | **100 / 100** | 6-format bleed `specTable` + inspector |
| `/tools/tri-fold-brochure-template` *(GSC #1 impr leader)* | Mobile | **100** | **100** | **100** | **100** | Roll-fold `3.6875 / 3.6875 / 3.625` & `12 x 9` `specTable` |
| `/tools/rack-card-size-and-bleed-guide` *(new + inspector)* | Mobile | **100** | **100** | **100** | **100** | `4 x 9` & `#10` envelope `specTable` + inspector |
| `/tools/figma-to-cmyk-print-ready-pdf` *(new + inspector)* | Mobile | **100** | **100** | **100** | **100** | `72x` Figma frame vs `300 DPI` `specTable` + inspector |
| `/login` *(noindex auth route)* | Mobile & Desktop | **100 / 100** | **100 / 100** | **100 / 100** | 66 / 66* | *Intentional `noindex, nofollow` |
| `/signup` *(noindex auth route)* | Mobile & Desktop | **100 / 100** | **100 / 100** | **100 / 100** | 66 / 66* | *Intentional `noindex, nofollow` |
| `/app` *(unauthenticated fallback gate)* | Mobile & Desktop | **100 / 100** | **100 / 100** | **100 / 100** | 66 / 66* | *Intentional `noindex, nofollow`, canonical `/app` |
| **`/app?mode=advanced&product=poster` (authenticated `PressForgeWorkspace`)** | **Mobile & Desktop** | **100 / 100** | **100 / 100** | **100 / 100** | 66 / 66* | **Signed session cookie + live `VectorLayoutDraft` SVG** |

---

### 1.5 GA4 (`properties/540469930` / `G-20N2FZHDHV`) & Measurement Protocol Audit

1. **Documentation Property ID Mismatch (`FIXED`):** `docs/analytics/setup.md` still instructed operators to set `GA4_PROPERTY_ID=499598107`—a property `docs/deploy/trimproof-vps.md` explicitly warns belongs to a different site! Updated `docs/analytics/setup.md` to **`540469930`** (`G-20N2FZHDHV`, stream `15016978016`).
2. **100% Double-Counting of `checkout_started` and `proof_export_completed` (`FIXED`):** Both `PressForgeWorkspace` (`window.gtag('event', ...)`) and `/api/billing/checkout` + `/api/exports/proof` (`sendServerAnalyticsEvent`) emitted identical event names to GA4 without coordination, inflating key-event counts 2× whenever `GA4_API_SECRET` is set. `PressForgeWorkspace` now passes `{ skipGtag: payload.analytics?.status === "sent" }` to `trackEvent`, preserving `window.dataLayer` pushes while skipping duplicate `window.gtag` calls when Measurement Protocol already delivered the event.
3. **Admin Customer-Email PII Leak Firewall & Query Scrubbing (`FIXED`):**
   - Previously, if `gtag.js` loaded on `/` or `/app` and an operator navigated to `/admin/accounts/customer%40company.com`, `window.gtag` remained active and could transmit customer email addresses in `page_location` (a GA4 Terms of Service violation).
   - `src/lib/analytics/attribution.ts` (`isAdminAnalyticsBlockedPath` + `sanitizeAnalyticsPath`) and `src/lib/analytics/events.ts` now hard-block `/admin*` across script loading, SPA `page_view`s, and `trackEvent`, scrub any parameter containing `@` or `session_id=cs_...` without mutating clean canonical `page_path`s (keeping GA4 landing pages 100% aligned with Google Search Console), and pass AI/search first-touch attribution (`chatgpt.com`, `perplexity.ai`, `claude.ai`, `google_organic`) via the dedicated `traffic_origin` parameter.
4. **Missing Funnel Events `sign_up`, `login`, `subscription_portal_started`, & `pdf_inspector_completed` + Deferred-Flush Guarantee (`FIXED`):** Wired `sign_up` (via `trackEventAndFlush` so `gtag.js` loads immediately even on programmatic/autofill submissions without prior pointer/scroll events), `login`, `subscription_portal_started`, and `pdf_inspector_completed`.
5. **Live Browser GA4 Configuration Completed (`Dec 9, 2026` under `geomcpherson@gmail.com`):**
   - Linked Search Console Domain property **`trimproof.com`** directly to GA4 web stream **`Trim Proof` (`15016978016`)**.
   - Updated **Enhanced Measurement** live: unchecked *Page changes based on browser history events* (`false`) and turned *Form interactions* **OFF** (`false`); verified stream status *Data flowing*.
   - Verified active **Measurement Protocol API secret** `Trim Proof Server Events` (created `Jun 6, 2026`).
   - Created and marked active all **5 authoritative funnel Key Events** live: `purchase`, `checkout_started`, `proof_export_completed`, `sign_up`, and `generate_lead` (confirmed `email_signup_submitted` is **NOT** marked as a Key Event).
   - Only `Configure tag settings -> List unwanted referrals` (`trimproof.com`, `checkout.stripe.com`, `billing.stripe.com`) remains a 1-click manual action because the embedded `tagmanager.google.com` iframe redirects through `accounts.google.com`.

---

### 1.6 Google Search Console (`sc-domain:trimproof.com`), Live Telemetry, Backlinks & Entity Audit

1. **Live GSC Browser Audit & Sitemap Resubmission (`Dec 9, 2026` under `geomcpherson@gmail.com`):**
   - **Sitemaps:** Resubmitted `https://trimproof.com/sitemap.xml` on `Dec 9, 2026` -> `Status: Success`, `Last read: Dec 9, 2026`, `Discovered pages: 47` (reflecting the currently deployed VPS image). With our 10 new DataForSEO pillars + `/terms`, `/sitemap.xml` in this release now publishes **`58` indexable URLs** (`/` + `/about` + `/tools` + `/pricing` + `/privacy` + `/terms` + `52` `/tools/[slug]` pages); re-ping `/sitemap.xml` once immediately after deploying to `148.230.84.75`.
   - **Indexing (`12/3/26`):** `21` Indexed pages, `11` Not indexed (`5` `Page with redirect` on `http://`/`www.`, `3` `Excluded by 'noindex' tag` on `/signup` & `/app`, `2` `Not found (404)` on malformed scraper URLs `/&` and `/$`, and `1` `Blocked by robots.txt` on `/login` — **now fixed in `src/app/robots.ts`** so Googlebot reads `/login`'s clean `noindex, nofollow` tag).
   - **Security, Manual Actions & HTTPS:** `0` Manual actions (*No issues detected*), `0` Security issues (*No issues detected*), `20` HTTPS / `0` Non-HTTPS URLs, `451` crawl requests in last 90 days.
   - **GSC Links & Confirmed Entity Collision:** `5` external linking sites in GSC (`apparelsearch.com`, `brochurescanada.com`, `cognautic.com`, `iaswww.com`, `itechguides.com`); top anchor text includes `"trimproof ltd"` and `"trimproof ltd united kingdom"` alongside `"trimproof brochure size guide"`, confirming the legacy textile entity collision directly addressed by our disambiguation JSON-LD, footer/`/about`/`/terms` copy, and `llms*.txt`.
   - **GSC 3-Month Organic Performance (`1` click, `101` impressions, `38` queries across `16` pages) & Targeted Upgrades Shipped:**
     - **Brochures (`44` impr):** `/tools/tri-fold-brochure-template` (`26` impr, pos `79.9`), `/tools/brochure-size-guide` (`13` impr, pos `48.7`), `/tools/brochure-maker` (`5` impr, pos `3.0`) for `eco tri fold template`, `trifold brochure template`, `blank tri fold brochure template`, `trifold brochure template pdf`, `tri fold brochure 8.5 x 11 template`, `12 x 9 brochure template`, `brochure dimensions` -> **Upgraded with structured `specTable`s covering `8.5 x 11` `3.6875" / 3.6875" / 3.625"` roll-fold panel compensation & `12 x 9` rack-fit panels.**
     - **Letterhead (`32` impr):** `/tools/letterhead-format-guide` (`22` impr, pos `72.3`), `/tools/letterhead-maker` (`5` impr, pos `4.0`), `/tools/free-letterhead-maker` (`5` impr, pos `10.0`) for `letterhead a4 size`, `letterhead size a4`, `a4 letterhead size`, `letterhead paper size`, `letterhead size in mm`, `letterhead size in inches`, `letterhead size in illustrator`, `standard letterhead size` -> **Upgraded with structured `specTable` & Illustrator setup answers comparing US Letter `8.5 x 11 in` (`215.9 x 279.4 mm`) vs International `A4` (`210 x 297 mm` + `3 mm` bleed = `216 x 303 mm`).**
     - **Postcards (`24` impr):** `/tools/postcard-size-guide` (`18` impr, pos `54.6`) & `/tools/postcard-maker` (`6` impr, pos `4.5`) for `postcard dimensions`, `small postcard size`, `postcard size photo dimensions` -> **Upgraded with 5-tier postcard & USPS rate `specTable`.**
     - **PDF/X-4 & Prepress (`14` impr):** `/tools/pdfx-4-print-ready-pdf` (`11` impr, pos `77.6` for `pdf x4`, `pdf x1a vs x4`, `pdf/x-1a vs pdf/x-4`, `pdf/x-4`, `pdf x 4`), `/tools/canva-cmyk-print-quality` (`2` impr, pos `32.5` for `is canva cmyk`), `/tools/add-bleed-to-pdf-online` (`1` impr for `how to add a bleed to a pdf`) -> **Upgraded `pdfx-4-print-ready-pdf` with a 7-row `PDF/X-1a:2001` vs `PDF/X-4` transparency/color/RIP comparison `specTable` + embedded `PdfPreflightInspector`.**
2. **Canonical Hygiene on Auth & Workspace Routes (`FIXED`):** Added `alternates: { canonical: "/signup" }` on `/signup`, `alternates: { canonical: "/login" }` on `/login`, and `alternates: { canonical: "/app" }` on `/app` alongside `robots: { index: false, follow: false }` so parameterized internal CTA links consolidate cleanly.
3. **Unsolicited PBN Scraper Links (`0` Manual Actions Confirmed):**
   - Live DataForSEO Backlinks audit found `77` backlinks across `70` referring domains (`rank: 0`), 62 of which are automated SEO-spam/PBN pitch links; live GSC `Manual actions` confirmed **No issues detected** (Google ignores automated scraper spam automatically—do not disavow unless a manual action ever appears; instead execute Phase 5 SaaS/design authority seeding).

---

### 1.7 DNS, TLS & SendGrid / DMARC Alignment Audit (`148.230.84.75`)

Live DNS verification against `trimproof.com` (`2026-12-09`) confirmed:
- `A trimproof.com -> 148.230.84.75` (`www.trimproof.com -> 308 https://trimproof.com/`)
- `MX -> 1 smtp.google.com`
- `TXT -> "v=spf1 include:_spf.google.com include:sendgrid.net ~all"`
- `CNAME em.trimproof.com -> u56539253.wl004.sendgrid.net` + `s1._domainkey` & `s2._domainkey` SendGrid DKIM valid.
- **TWO DNS DEFECTS FOUND:**
  1. **`_dmarc.trimproof.com` Strict `aspf=s` Breaks SendGrid SPF Alignment + Cross-Domain `rua`:**
     - Current live record: `v=DMARC1; p=none; rua=mailto:george.mcpherson@baregetaways.com; adkim=s; aspf=s`
     - Because SendGrid sets `Return-Path` (`5321.MailFrom`) to subdomain **`em.trimproof.com`** while `From:` is **`launch@trimproof.com`**, **`aspf=s` (strict SPF) fails DMARC SPF alignment on every SendGrid email!** Furthermore, external providers drop DMARC aggregate reports sent to `@baregetaways.com` unless `trimproof.com._report._dmarc.baregetaways.com TXT "v=DMARC1"` exists.
     - **Fix (Phase 4):** Update `_dmarc.trimproof.com` to relaxed alignment (`aspf=r; adkim=r`) and a `@trimproof.com` mailbox (or publish the external `_report._dmarc` authorization TXT on `baregetaways.com`).
  2. **Missing `CAA` Records (`ENODATA`):** Publish `CAA` records authorizing `letsencrypt.org` (Certbot on `srv1169050.hstgr.cloud`).

---

## Part 2 — Exact Production Release, Search Console, GA4 & Growth Runbook

### Phase 1 — Deploy Updated Trim Proof Release & Nginx HTTP/2 Config on `srv1169050.hstgr.cloud` (`148.230.84.75`)

1. **Commit & Push Workspace Changes to `georgemcp/press-forge` (`main`):**
   - Review `git status` and `git diff` in `/Users/rentamac/.gemini/antigravity/scratch/trimproof`, commit, push to `origin/main`, and record the 40-hex `<TARGET_SHA>`.
2. **Deploy on `srv1169050.hstgr.cloud` (`/opt/trimproof`):**
   - No database schema migrations were added in this release (`supabase/migrations` diff is empty).
   - Run the rollback-safe Nginx + Docker Compose deployment from `docs/deploy/trimproof-vps.md`:
     ```sh
     cd /opt/trimproof
     C="docker compose -p trimproof --env-file .env.production -f docker-compose.prod.yml"
     RB=$(date -u +%Y%m%d%H%M%S)
     docker tag "$($C images -q web)" "trimproof-rollback-web:$RB"
     docker tag "$($C images -q worker)" "trimproof-rollback-worker:$RB"
     echo "rollback tag: $RB"

     git -C /opt/trimproof fetch origin
     git -C /opt/trimproof checkout --detach <TARGET_SHA>
     printf '%s\n' "<TARGET_SHA>" > /opt/trimproof/.release-commit

     # Verify GA4 property ID in .env.production is 540469930 (NOT 499598107) and NEXT_PUBLIC_GA_MEASUREMENT_ID=G-20N2FZHDHV
     grep -E '^(NEXT_PUBLIC_GA_MEASUREMENT_ID|GA4_PROPERTY_ID|GOOGLE_ANALYTICS_PROPERTY_ID)=' .env.production

     export TRIMPROOF_IMAGE_REVISION="<TARGET_SHA>"
     $C up -d --build --wait

     # Install HTTP/2 + Stripe CSP Nginx config
     # (Note: Ubuntu 22.04/24.04 stock Nginx 1.18–1.24 uses `listen 443 ssl http2;`; if VPS runs upstream Nginx >= 1.25.1 and `nginx -t` warns on inline `http2`, use `listen 443 ssl;` + `http2 on;`.)
     NGINX_SITE=/etc/nginx/sites-available/trimproof.com
     sudo cp -p "$NGINX_SITE" "$NGINX_SITE.bak-$RB"
     sudo install -m 0644 deploy/nginx.trimproof.conf "$NGINX_SITE"
     sudo nginx -t && sudo systemctl reload nginx
     ```
3. **Post-Deploy Readback & Live PageSpeed Insights Check:**
   ```sh
   curl -fsSI https://trimproof.com/favicon.ico      # HTTP/2 200 image/x-icon
   curl -fsSI https://trimproof.com/terms            # HTTP/2 200 text/html
   curl -fsSI https://trimproof.com/llms-full.txt    # HTTP/2 200 text/plain
   curl -fsS  https://trimproof.com/sitemap.xml | grep -c '<loc>'  # 58
   ```
   Then run live DataForSEO Lighthouse verification from this Mac:
   ```bash
   cd /Users/rentamac/.gemini/antigravity/scratch/trimproof
   npm run dataforseo -- lighthouse https://trimproof.com/ mobile
   npm run dataforseo -- lighthouse https://trimproof.com/ desktop
   npm run dataforseo -- lighthouse https://trimproof.com/about mobile
   npm run dataforseo -- lighthouse https://trimproof.com/pricing mobile
   npm run dataforseo -- lighthouse https://trimproof.com/tools mobile
   npm run dataforseo -- lighthouse https://trimproof.com/tools/what-is-bleed-in-printing mobile
   ```
   Confirm **>= 97 (target 99–100)** across Performance, Accessibility, Best Practices, and SEO on every route.

---

### Phase 2 — Google Search Console (`sc-domain:trimproof.com`) Status & Post-Deploy Re-Ping

**Completed Live (`Dec 9, 2026` under `geomcpherson@gmail.com`):**
- Resubmitted `https://trimproof.com/sitemap.xml` -> `Status: Success`, `Last read: Dec 9, 2026`, `Discovered pages: 47` (current live VPS image).
- Verified `Manual actions: No issues detected`, `Security issues: No issues detected`, and `HTTPS: 20 HTTPS / 0 Non-HTTPS`.
- Linked `sc-domain:trimproof.com` to GA4 property **`Trim Proof (540469930)`** (`15016978016` / `G-20N2FZHDHV`).

**Post-Deploy Action (immediately after deploying the 58-URL build to `148.230.84.75`):**
1. **Re-Ping Sitemap (`Indexing -> Sitemaps`):**
   - Resubmit `https://trimproof.com/sitemap.xml` once so Google discovers all **`58` indexable pages** (including `/terms` and the 10 new DataForSEO pillars) and clears the former `/login` `Blocked by robots.txt` flag.
2. **Priority URL Inspection -> Request Indexing (`15 High-Intent & Impression-Leading URLs`):**
   1. `https://trimproof.com/`
   2. `https://trimproof.com/tools`
   3. `https://trimproof.com/pricing`
   4. `https://trimproof.com/terms`
   5. `https://trimproof.com/tools/tri-fold-brochure-template` *(`26` GSC impr — upgraded with `3.6875 / 3.6875 / 3.625 in` & `12 x 9` `specTable`!)*
   6. `https://trimproof.com/tools/letterhead-format-guide` *(`22` GSC impr — upgraded with US Letter vs A4 `210 x 297 mm` / `3 mm` bleed `specTable`!)*
   7. `https://trimproof.com/tools/postcard-size-guide` *(`18` GSC impr — upgraded with 5-tier USPS postcard `specTable`!)*
   8. `https://trimproof.com/tools/pdfx-4-print-ready-pdf` *(`11` GSC impr — upgraded with `PDF/X-1a` vs `PDF/X-4` `specTable` + `PdfPreflightInspector`!)*
   9. `https://trimproof.com/tools/what-is-bleed-in-printing`
   10. `https://trimproof.com/tools/rich-black-cmyk-print-guide`
   11. `https://trimproof.com/tools/vistaprint-and-moo-business-card-size-bleed`
   12. `https://trimproof.com/tools/rack-card-size-and-bleed-guide`
   13. `https://trimproof.com/tools/door-hanger-size-and-bleed-guide`
   14. `https://trimproof.com/tools/figma-to-cmyk-print-ready-pdf`
   15. `https://trimproof.com/tools/word-and-powerpoint-to-print-ready-pdf`

---

### Phase 3 — GA4 (`properties/540469930`, Stream `15016978016`, `G-20N2FZHDHV`) Live Status & Final Click

**Completed Live (`Dec 9, 2026` under `geomcpherson@gmail.com`):**
- **Search Console Link (`DONE`):** Domain property `trimproof.com` linked directly to GA4 web stream `Trim Proof` (`15016978016`).
- **Enhanced Measurement (`DONE`):** Unchecked *"Page changes based on browser history events"* (`false`) and turned *"Form interactions"* **OFF** (`false`); verified stream status *Data flowing*.
- **Measurement Protocol API Secret (`VERIFIED`):** Confirmed active secret `Trim Proof Server Events` (created `Jun 6, 2026`).
- **5 Authoritative Key Events (`DONE`):** Created and marked active `purchase`, `checkout_started`, `proof_export_completed`, `sign_up`, and `generate_lead` (confirmed `email_signup_submitted` is **NOT** marked as a Key Event).

**1 Remaining Manual Click (in interactive browser window):**
- Open `Admin -> Data collection and modification -> Data streams -> Trim Proof (15016978016) -> Configure tag settings -> Show more -> List unwanted referrals` (whose embedded `tagmanager.google.com` iframe redirects through `accounts.google.com`), add `trimproof.com`, `checkout.stripe.com`, and `billing.stripe.com`, and click **Save**.

---

### Phase 4 — Authoritative DNS Hardening (`_dmarc` SPF Alignment Fix & `CAA`)

In the authoritative DNS zone for `trimproof.com`:

1. **Update `_dmarc.trimproof.com` TXT (`TTL 300`) so SendGrid (`em.trimproof.com`) passes SPF alignment:**
   ```text
   v=DMARC1; p=none; rua=mailto:support@trimproof.com; fo=1; adkim=r; aspf=r; pct=100
   ```
   *(After 14 days of clean DMARC aggregate reports confirming 100% SPF + DKIM pass across Google Workspace and SendGrid, ratchet `p=none` -> `p=quarantine` -> `p=reject`.)*
2. **Publish `CAA` Records on `trimproof.com` (`TTL 300`):**
   ```text
   trimproof.com. 300 IN CAA 0 issue "letsencrypt.org"
   trimproof.com. 300 IN CAA 0 iodef "mailto:support@trimproof.com"
   ```

---

### Phase 5 — 90-Day Organic Traffic, Authority & Conversion Growth Playbook

1. **Weeks 1–2 — Break `Domain Rank: 0` & `"trimproof ltd"` Anchor Collision with 15–20 Clean SaaS, Print & Design Referring Domains:**
   - Submit Trim Proof (`https://trimproof.com`, deep-linking also to `/tools/pdf-preflight-checker` and `/tools/what-is-bleed-in-printing`) to **Product Hunt**, **Hacker News (*Show HN: Free browser-local PDF BleedBox/font inspector + deterministic PDF/X-1a studio*)**, **AlternativeTo** (listed alongside Canva, VistaCreate, Adobe Express, and Figma-to-Print tools), **G2** (*Prepress & Print Design Software*), **Capterra**, **SaaSHub**, and **There's An AI For That**. The free zero-upload `PdfPreflightInspector` is an immediately linkable utility for graphic design, Figma, and indie-maker communities.
2. **Weeks 2–4 — Optimize `PdfPreflightInspector` -> Demo Studio Funnel via GA4 Telemetry:**
   - Monitor `pdf_inspector_completed` (broken down by `source`, `matched_product`, and `has_bleed_box = false`) -> `sign_up` -> `proof_export_completed` -> `checkout_started` -> `purchase` in GA4 Explorations to see which prepress guides drive the highest paid export conversion.
3. **Weeks 4–8 — Promote `rack_card` (`4 × 9 in`) & `eddm_flat` (`9 × 6.5 in`) into Selectable Workspace Generator Profiles:**
   - Add `rack_card` (`2,600/mo @ $8.56 CPC`) and `eddm_flat` (`1,240/mo @ $7.37–$9.00 CPC`) directly to `PRODUCT_PROFILES` (`src/lib/print/constants.ts`) and `brief-layout.ts` so visitors landing on our new `/tools/rack-card-size-and-bleed-guide` and `/tools/eddm-direct-mail-postcard-size-guide` pages can generate 1-click checked `4 × 9` and `9 × 6.5` PDF/X-1a proofs in `/app`.
4. **Weekly Telemetry Cadence:**
   - Run `npm run dataforseo -- ranked-keywords trimproof.com 100` weekly alongside Search Console Performance to track movement of `/tools/tri-fold-brochure-template`, `/tools/letterhead-format-guide`, `/tools/postcard-size-guide`, `/tools/pdfx-4-print-ready-pdf`, `/tools/what-is-bleed-in-printing`, `/tools/rich-black-cmyk-print-guide`, and `/tools/rack-card-size-and-bleed-guide` into Google's Top 10.
