# Analytics and Tagging Setup

## Environment Variables

Production uses the `Trim Proof` GA4 property under the Bare Getaways LLC Google account:

- Account ID: `363848520`
- Property ID: `540469930` (`properties/540469930`, Trim Proof — do NOT use `499598107`, which belongs to another site)
- Web stream ID: `15016978016`
- Measurement ID: `G-20N2FZHDHV`

Set these after the production domain and analytics property exist:

```bash
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-20N2FZHDHV
NEXT_PUBLIC_GTM_CONTAINER_ID=
GA4_PROPERTY_ID=540469930
GOOGLE_ANALYTICS_PROPERTY_ID=540469930
GA4_API_SECRET=...
NEXT_PUBLIC_APP_URL=https://trimproof.com
```

`NEXT_PUBLIC_GA_MEASUREMENT_ID` and `NEXT_PUBLIC_GTM_CONTAINER_ID` must be available during the Docker build as well as at runtime. Static marketing pages are generated at build time.
`GA4_API_SECRET` is server-only. `GA4_MEASUREMENT_PROTOCOL_API_SECRET` is also accepted as an alias. The production Measurement Protocol secret was created for the Bare Getaways-owned Trim Proof web stream on 2026-06-06 after the `/privacy` disclosure page was live; keep the secret only in production/server env.

## Events

Trim Proof pushes events to both `dataLayer` and `gtag` when configured:

- `dummy_proof_started`
- `advanced_mode_selected`
- `proof_export_started`
- `proof_export_completed`
- `checkout_started`
- `checkout_verified`
- `subscription_portal_started`
- `email_signup_submitted`
- `sign_up`
- `login`
- `brief_enhance_started`
- `brief_enhance_completed`
- `design_generation_started`
- `design_generation_completed`
- `reference_image_uploaded`
- `pdf_inspector_completed`

Note: `/api/email-signup` returns a uniform neutral `202` JSON response (`{ ok: true, message }`) to prevent email enumeration and dispatches transactional confirmation + GA4 `generate_lead` asynchronously via Next.js `after()`. Browser `AnalyticsTags` defers external `gtag.js` loading until first user interaction or post-load idle (`TBT = 0 ms`), scrubs query tokens/emails from `page_location`, and hard-blocks `/admin*` routes so customer emails in `/admin/accounts/[email]` never reach Google Analytics.

Trim Proof also emits server-side GA4 Measurement Protocol events when `GA4_API_SECRET` and `NEXT_PUBLIC_GA_MEASUREMENT_ID` are configured:

- `purchase` from the verified Stripe `checkout.session.completed` webhook, including `transaction_id`, `value`, `currency`, `entitlement`, `checkout_mode`, and ecommerce `items`.
- `generate_lead` from a successful launch-list signup, including `source` and page context.
- `checkout_started` from server-side Stripe Checkout creation when GA attribution is present.
- `proof_export_completed` from successful proof generation, including proof mode, product type, PDF/X level, print profile, preflight status, and asset provider.

The browser sends GA client/session attribution into Stripe Checkout metadata so the server-side `purchase` event can be tied back to the original web visitor. Do not put email addresses or other direct personal identifiers in GA event params.

## Recommended GA4 Conversions (Key Events)

Mark these **5 authoritative funnel events** as Key Events in GA4 (`Admin -> Data display -> Key events`):

- `purchase` *(Stripe webhook verified revenue)*
- `checkout_started` *(Stripe Checkout initiated)*
- `proof_export_completed` *(demo or production PDF/X-1a proof generated)*
- `sign_up` *(new Trim Proof account created)*
- `generate_lead` *(server-verified new updates-list subscriber)*

> Do **not** mark `email_signup_submitted` as a sixth Key Event alongside `generate_lead`: `/api/email-signup` emits `generate_lead` server-side for net-new leads while `email_signup_submitted` fires client-side on every form submit (including duplicate addresses), so marking both would double-count new leads in GA4 Key Event totals.

In GA4 `Admin -> Data collection and modification -> Data streams -> Trim Proof (15016978016)` (**Live Browser Configuration Verified `2026-12-09`** under `geomcpherson@gmail.com`):
- **Enhanced Measurement (`COMPLETED LIVE`):** Turned **OFF** *"Page changes based on browser history events"* (`false`) and turned **OFF** *"Form interactions"* (`false`); verified stream status *Data flowing*.
- **Measurement Protocol API secrets (`VERIFIED LIVE`):** Confirmed active secret `Trim Proof Server Events` (created `2026-06-06`).
- **Key Events (`COMPLETED LIVE`):** Created and marked active all 5 authoritative funnel Key Events (`purchase`, `checkout_started`, `proof_export_completed`, `sign_up`, `generate_lead`), confirming `email_signup_submitted` is left unmarked.
- **Product links -> Search Console links (`COMPLETED LIVE`):** Linked domain property `sc-domain:trimproof.com` directly to web stream `15016978016`.
- **Configure tag settings -> List unwanted referrals (`REMAINING MANUAL CLICK`):** Add `trimproof.com`, `checkout.stripe.com`, and `billing.stripe.com` directly in an interactive browser session (the embedded `tagmanager.google.com` iframe redirects through `accounts.google.com`) so Stripe Checkout / Customer Portal round-trips retain original organic search / AI referrer attribution.

## GTM Tags

Create GA4 event tags for each custom event above. Use a dataLayer custom event trigger matching the event name.

## Production Smoke Tests

- `curl https://trimproof.com/api/health` should return `serverAnalyticsConfigured: true` once `GA4_API_SECRET` is set.
- Start a Stripe checkout from `/app` and confirm the Checkout Session metadata contains `ga_client_id` when the `_ga` cookie exists.
- Complete a test checkout and confirm the Stripe webhook records the order and sends a GA4 `purchase`.
- Submit the marketing email form with a fresh address and confirm `/api/email-signup` returns the uniform neutral `202` JSON response (`{ ok: true, message }`) while GA4 Realtime / DebugView records the server-side `generate_lead` event dispatched via `after()`.

## Domain Note

The production GA4 web stream URL is `https://trimproof.com`. Keep `/privacy` published because the GA4 Measurement Protocol user-data acknowledgement depends on having the necessary analytics disclosures live before server-side events are sent.
