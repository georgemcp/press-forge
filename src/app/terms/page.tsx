import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { buildIndexableAlternates } from "@/lib/seo/site-url";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms governing Trim Proof accounts, free watermarked demo proofs, $12 export credits, $49/month Trim Proof Pro subscriptions, preflight credit protection, and print-handoff responsibilities.",
  alternates: buildIndexableAlternates("/terms")
};

const sections = [
  {
    heading: "1. Service scope and software nature",
    body:
      "Trim Proof (trimproof.com) provides web-based print layout composition and deterministic PDF/X-1a:2001 prepress preflight software for supported starter print formats (flyers, posters, tri-fold brochures, business cards, postcards, and letterhead). Trim Proof is software only—not a physical commercial printing, folding, die-cutting, framing, shipping, or USPS mail-fulfillment vendor. Trim Proof software at trimproof.com is completely unaffiliated with Trimproof Limited textiles."
  },
  {
    heading: "2. Accounts and acceptable use",
    body:
      "To use the workspace, you must register a Trim Proof account with accurate contact details and maintain the confidentiality of your password. You represent that you own or hold permission to use all text, trademarks, logos, and reference images submitted to the service, and you agree not to submit unlawful, infringing, deceptive, or malicious content or attempt to bypass authentication, billing, or rate limits."
  },
  {
    heading: "3. Free demo, $12 export credits, and $49/month Trim Proof Pro",
    body:
      "Free demo accounts may generate watermarked sample proofs and review full preflight check reports without entering a payment card; clean production downloads remain locked in demo mode. Paid exports are processed in US Dollars via Stripe under two options: (a) a one-time $12 Export Credit that unlocks one clean production PDF/X-1a export package (PDF/X-1a proof, vector source PDF, SVG master, and JSON preflight report) with no recurring charge, or (b) Trim Proof Pro at $49 per month, which includes up to 15 clean production export packages per monthly billing cycle and renews automatically each month until canceled through the Stripe Customer Portal. Unused monthly Pro exports do not roll over to subsequent billing cycles."
  },
  {
    heading: "4. Preflight credit protection, cancellations, and billing support",
    body:
      "An export credit or monthly Pro export allowance is consumed only when a generated proof passes Trim Proof's automated preflight gate and production download files are unlocked. If generation fails or preflight returns a failed or needs-attention status, production downloads remain locked and your export credit or monthly allowance is automatically retained. You may cancel a Trim Proof Pro subscription at any time via the Stripe Customer Portal inside the workspace to stop future monthly renewals. For billing discrepancies or refund inquiries regarding unused export credits, contact support@trimproof.com."
  },
  {
    heading: "5. Customer proofreading and printer-acceptance responsibility",
    body:
      "Trim Proof verifies core file-structure checks—page boxes (MediaBox, BleedBox, TrimBox), embedded vector fonts, placed raster image DPI (>= 300 DPI), and PDF/X-1a output—but does not guarantee universal acceptance by every third-party printer or postal authority. Commercial printers (including VistaPrint, MOO, GotPrint, and local offset shops) and USPS / Every Door Direct Mail programs enforce vendor-specific upload templates, paper stock calipers, ink-coverage limits, and mailpiece rules. Before ordering or approving any physical print or mail run, you are solely responsible for proofreading all spelling, phone numbers, URLs, QR codes, colors, and layout margins and verifying compatibility with your chosen vendor's specifications."
  },
  {
    heading: "6. Intellectual property and AI-assisted artwork",
    body:
      "You retain ownership of the text copy, brand names, logos, and reference images you supply. Trim Proof retains all rights in its software, deterministic prepress engine, user interface, and documentation. Upstream AI-assisted background or illustrative assets are generated through configured third-party model providers (or Trim Proof's deterministic raster fallback) and are subject to applicable provider usage policies; upon valid paid export, you may use your exported proof package for commercial print production."
  },
  {
    heading: "7. Artifact retention and service availability",
    body:
      "Generated proof download packages are retained temporarily on the application server under a 24-hour download window; download and archive your PDF/X-1a, source PDF, SVG master, and preflight JSON promptly after export. Saved design specifications in your account remain available until you delete them or close your account."
  },
  {
    heading: "8. Disclaimer of warranties and limitation of liability",
    body:
      "THE SERVICE IS PROVIDED \"AS IS\" AND \"AS AVAILABLE\" WITHOUT WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR GUARANTEED THIRD-PARTY PRINTER OR POSTAL ACCEPTANCE. TO THE MAXIMUM EXTENT PERMITTED BY LAW, TRIM PROOF SHALL NOT BE LIABLE FOR INDIRECT, INCIDENTAL, CONSEQUENTIAL, OR REPRINT/POSTAGE/PRESS DAMAGES, AND TRIM PROOF'S AGGREGATE LIABILITY ARISING OUT OF THE SERVICE SHALL NOT EXCEED THE AMOUNTS PAID BY YOU TO TRIM PROOF IN THE TWELVE (12) MONTHS PRECEDING THE CLAIM."
  },
  {
    heading: "9. Contact and privacy",
    body:
      "Data handling is described in our Privacy Policy at trimproof.com/privacy. Questions regarding these Terms of Service or your account may be sent to support@trimproof.com."
  }
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader current="terms" />

      <main>
        <section className="mx-auto max-w-5xl px-4 py-14">
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs font-semibold text-muted">
            <Link className="hover:text-surface-ink" href="/">
              Trim Proof
            </Link>
            <span aria-hidden>/</span>
            <span className="text-surface-ink">Terms of Service</span>
          </nav>
          <p className="text-sm font-bold uppercase text-brand">Terms of Service</p>
          <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] text-surface-ink sm:text-5xl">
            Commercial terms, preflight credit protection, and print-handoff boundaries.
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-muted">
            Effective June 5, 2026 · Updated December 2026. These Terms govern access to and use of the Trim Proof web application at trimproof.com. See also our{" "}
            <Link className="font-semibold text-surface-ink underline underline-offset-2" href="/privacy">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link className="font-semibold text-surface-ink underline underline-offset-2" href="/pricing">
              Pricing
            </Link>
            .
          </p>
        </section>

        <section className="border-t border-border bg-surface">
          <div className="mx-auto grid max-w-5xl gap-4 px-4 py-12">
            {sections.map((section) => (
              <article key={section.heading} className="rounded-[8px] border border-border bg-background p-5">
                <h2 className="font-display text-2xl font-bold text-surface-ink">{section.heading}</h2>
                <p className="mt-3 text-base leading-7 text-muted">{section.body}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
