import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileCheck2, SearchCheck } from "lucide-react";
import { TrackedCtaLink } from "@/components/marketing-client";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { toolPages } from "@/lib/seo/tool-pages";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The requested Trim Proof page could not be found. Browse print-ready PDF/X tools, dimension guides, or start a free watermarked proof.",
  robots: {
    index: false,
    follow: true
  }
};

const recoveryLinks = [
  { label: "Print-Ready PDF Generator", href: "/tools/print-ready-pdf-generator" },
  { label: "What Is Bleed in Printing? (0.125 in & 3mm)", href: "/tools/what-is-bleed-in-printing" },
  { label: "Rich Black CMYK vs 100% K Guide", href: "/tools/rich-black-cmyk-print-guide" },
  { label: "VistaPrint & MOO Business Card Bleed Sizes", href: "/tools/vistaprint-and-moo-business-card-size-bleed" },
  { label: "300 DPI Print Resolution Chart", href: "/tools/print-resolution-300-dpi-guide" },
  { label: "EDDM & Direct Mail Postcard Size Guide", href: "/tools/eddm-direct-mail-postcard-size-guide" }
] as const;

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-16">
        <div className="rounded-[8px] border border-border bg-surface p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-[6px] bg-brand-soft px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-brand">
            <FileCheck2 aria-hidden className="h-3.5 w-3.5" />
            <span>404 · Page Not Found</span>
          </div>
          <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-surface-ink">
            That print page moved or does not exist.
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
            Jump into our prepress tool &amp; dimension library below, or open the Trim Proof studio to create a checked PDF/X-1a proof with deterministic bleed, embedded vector fonts, and 300 DPI verification.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <TrackedCtaLink
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[8px] bg-accent px-5 text-sm font-bold text-accent-ink transition hover:opacity-95"
              event="dummy_proof_started"
              href="/signup?intent=demo&next=/app"
              source="not_found_404"
            >
              Try the free watermarked demo
              <ArrowRight aria-hidden className="h-4 w-4" />
            </TrackedCtaLink>
            <Link
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[8px] border border-border bg-background px-5 text-sm font-bold text-surface-ink transition hover:border-surface-ink"
              href="/tools"
            >
              <SearchCheck aria-hidden className="h-4 w-4" />
              Browse all {toolPages.length} print tools &amp; guides
            </Link>
          </div>

          <div className="mt-8 border-t border-border pt-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted">Popular print-ready PDF guides</h2>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {recoveryLinks.map((link) => (
                <Link
                  key={link.href}
                  className="flex items-center justify-between rounded-[6px] border border-border bg-background px-3.5 py-2.5 text-sm font-semibold text-surface-ink transition hover:border-brand hover:bg-brand-soft/40"
                  href={link.href}
                >
                  <span>{link.label}</span>
                  <ArrowRight aria-hidden className="h-3.5 w-3.5 shrink-0 text-muted" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
