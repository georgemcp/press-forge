import Link from "next/link";
import { ArrowRight, FileCheck2, Menu } from "lucide-react";

interface SiteHeaderProps {
  current?: "home" | "tools" | "pricing" | "about" | "privacy" | "terms";
}

export function SiteHeader({ current }: SiteHeaderProps) {
  const navLinkClass = (active: boolean) =>
    `transition hover:text-surface-ink ${active ? "text-surface-ink underline decoration-brand decoration-2 underline-offset-8" : "text-muted"}`;

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-surface/95 backdrop-blur">
      <div aria-hidden className="cmyk-bar h-[2px] w-full" />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <Link className="flex items-center gap-3" href="/">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[8px] bg-surface-ink text-white shadow-sm">
            <FileCheck2 aria-hidden className="h-4 w-4" />
          </span>
          <span>
            <span className="block font-display text-lg font-bold leading-none text-surface-ink">Trim Proof</span>
            <span className="hidden text-[11px] font-semibold uppercase tracking-wide text-muted sm:block">
              PDF/X-1a Studio &amp; Fixer
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-5 text-sm font-semibold md:flex">
          {current === "home" ? (
            <>
              <a className="text-muted transition hover:text-surface-ink" href="#how-it-works">
                How it works
              </a>
              <a className="text-muted transition hover:text-surface-ink" href="#print-formats">
                9 Formats
              </a>
            </>
          ) : null}
          <Link className={navLinkClass(false)} href="/tools/fix-pdf-for-print">
            Fix existing PDF
          </Link>
          <Link className={navLinkClass(current === "tools")} href="/tools">
            Tools &amp; guides
          </Link>
          <Link className={navLinkClass(current === "pricing")} href="/pricing">
            Pricing
          </Link>
          <Link className={navLinkClass(current === "about")} href="/about">
            About
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            className="hidden h-10 items-center justify-center rounded-[8px] border border-border bg-background px-3.5 text-sm font-semibold text-surface-ink transition hover:border-surface-ink sm:inline-flex"
            href="/login"
            prefetch={false}
          >
            Sign in
          </Link>
          <Link
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[8px] bg-accent px-3.5 text-sm font-bold text-accent-ink transition hover:opacity-95 sm:px-4"
            href="/app"
            prefetch={false}
          >
            <span>Open free studio</span>
            <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>

          <details className="relative md:hidden">
            <summary
              aria-label="Open navigation menu"
              className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-[8px] border border-border bg-background text-surface-ink [&::-webkit-details-marker]:hidden"
            >
              <Menu aria-hidden className="h-4 w-4" />
            </summary>
            <div className="absolute right-0 mt-2 w-64 rounded-[8px] border border-border bg-surface p-3 shadow-lg">
              <div className="grid gap-1 text-sm font-semibold">
                <Link className="rounded-[6px] px-3 py-2 text-surface-ink hover:bg-surface-strong" href="/app?tab=fix_pdf" prefetch={false}>
                  1-Click Fix My Existing PDF
                </Link>
                <Link className="rounded-[6px] px-3 py-2 text-surface-ink hover:bg-surface-strong" href="/tools">
                  Tools &amp; prepress guides
                </Link>
                <Link className="rounded-[6px] px-3 py-2 text-surface-ink hover:bg-surface-strong" href="/pricing">
                  Pricing ($0 / $12 / $49)
                </Link>
                <Link className="rounded-[6px] px-3 py-2 text-surface-ink hover:bg-surface-strong" href="/about">
                  About Trim Proof
                </Link>
                <Link className="rounded-[6px] px-3 py-2 text-surface-ink hover:bg-surface-strong" href="/privacy">
                  Privacy policy
                </Link>
                <Link className="rounded-[6px] px-3 py-2 text-surface-ink hover:bg-surface-strong" href="/terms">
                  Terms of service
                </Link>
                <hr className="my-1 border-border" />
                <Link className="rounded-[6px] px-3 py-2 text-surface-ink hover:bg-surface-strong" href="/login" prefetch={false}>
                  Sign in to workspace
                </Link>
                <Link
                  className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-[6px] bg-accent px-3 py-2 text-accent-ink"
                  href="/app"
                  prefetch={false}
                >
                  Open live studio (no signup)
                  <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

const footerColumns = [
  {
    heading: "Print Makers (9 Formats)",
    links: [
      { label: "AI Flyer Maker (8.5 x 11)", href: "/tools/ai-flyer-generator" },
      { label: "Business Card Maker (3.5 x 2)", href: "/tools/ai-business-card-generator" },
      { label: "Double-Sided Business Cards", href: "/tools/double-sided-business-card-maker" },
      { label: "QR Code Business Card Maker", href: "/tools/qr-code-business-card-maker" },
      { label: "QR Code Flyer Maker", href: "/tools/qr-code-flyer-maker" },
      { label: "Poster Maker (11 x 17)", href: "/tools/poster-maker" },
      { label: "Tri-Fold Brochure Maker", href: "/tools/brochure-maker" },
      { label: "Postcard Maker (6 x 4)", href: "/tools/postcard-maker" },
      { label: "Rack Card Maker (4 x 9)", href: "/tools/rack-card-maker" },
      { label: "Door Hanger Maker (4.25 x 11)", href: "/tools/door-hanger-maker" },
      { label: "EDDM Postcard Maker (9 x 6.5)", href: "/tools/eddm-postcard-maker" },
      { label: "Letterhead Maker", href: "/tools/letterhead-maker" }
    ]
  },
  {
    heading: "Bleed, Sizes & Printers",
    links: [
      { label: "What Is Bleed in Printing?", href: "/tools/what-is-bleed-in-printing" },
      { label: "VistaPrint & MOO Bleed Sizes", href: "/tools/vistaprint-and-moo-business-card-size-bleed" },
      { label: "GotPrint, UPrinting & MOO Specs", href: "/tools/gotprint-and-uprinting-bleed-guide" },
      { label: "EDDM & Direct Mail Postcard Sizes", href: "/tools/eddm-direct-mail-postcard-size-guide" },
      { label: "Rack Card Size & Bleed (4 x 9)", href: "/tools/rack-card-size-and-bleed-guide" },
      { label: "Door Hanger Size & Bleed", href: "/tools/door-hanger-size-and-bleed-guide" },
      { label: "Business Card Pixel Size (300 DPI)", href: "/tools/business-card-pixel-size" },
      { label: "Flyer Size & Bleed Guide", href: "/tools/flyer-size-guide" },
      { label: "Tri-Fold Brochure Template Guide", href: "/tools/tri-fold-brochure-template" }
    ]
  },
  {
    heading: "Prepress, CMYK & PDF Repair",
    links: [
      { label: "Fix PDF for Print (1-Click)", href: "/tools/fix-pdf-for-print" },
      { label: "Print-Ready PDF Generator", href: "/tools/print-ready-pdf-generator" },
      { label: "PDF Preflight Checker", href: "/tools/pdf-preflight-checker" },
      { label: "Rich Black CMYK vs 100% K Guide", href: "/tools/rich-black-cmyk-print-guide" },
      { label: "300 DPI Print Resolution Guide", href: "/tools/print-resolution-300-dpi-guide" },
      { label: "Embed Fonts in PDF for Print", href: "/tools/embed-fonts-in-pdf-for-print" },
      { label: "Figma to CMYK Print-Ready PDF", href: "/tools/figma-to-cmyk-print-ready-pdf" },
      { label: "Word & PowerPoint to Print PDF", href: "/tools/word-and-powerpoint-to-print-ready-pdf" },
      { label: "Canva Print-Ready PDF Guide", href: "/tools/canva-print-ready-pdf" }
    ]
  },
  {
    heading: "Product & Account",
    links: [
      { label: "Open Live Studio (No Signup)", href: "/app" },
      { label: "1-Click Fix My Existing PDF", href: "/app?tab=fix_pdf" },
      { label: "All Print Tools & Guides", href: "/tools" },
      { label: "Pricing ($0 / $12 / $49)", href: "/pricing" },
      { label: "About Trim Proof", href: "/about" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Sign In", href: "/login" }
    ]
  }
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <Link className="inline-flex items-center gap-2.5" href="/">
              <span className="grid h-8 w-8 place-items-center rounded-[7px] bg-surface-ink text-white">
                <FileCheck2 aria-hidden className="h-4 w-4" />
              </span>
              <span className="font-display text-lg font-bold text-surface-ink">Trim Proof</span>
            </Link>
            <p className="mt-3 text-sm leading-6 text-muted">
              AI-assisted creative artwork upstream. Deterministic PDF/X-1a geometry, embedded vector type, CMYK ICC profiles, and preflight checks downstream.
            </p>
            <p className="mt-3 text-xs leading-5 text-muted">
              Support:{" "}
              <a className="font-semibold text-surface-ink underline underline-offset-2" href="mailto:support@trimproof.com">
                support@trimproof.com
              </a>
            </p>
          </div>

          {footerColumns.map((column) => (
            <div key={column.heading}>
              <h2 className="text-xs font-bold uppercase tracking-wider text-surface-ink">{column.heading}</h2>
              <ul className="mt-3 space-y-2 text-sm font-medium">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      className="text-muted transition hover:text-surface-ink"
                      href={link.href}
                      prefetch={link.href.startsWith("/app") || link.href.startsWith("/login") ? false : undefined}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 text-xs leading-5 text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getUTCFullYear()} Trim Proof (trimproof.com). Independent US print-ready PDF/X &amp; prepress preflight web software — unaffiliated with Trimproof Limited textiles.
          </p>
          <div className="flex flex-wrap gap-4 font-semibold">
            <Link className="transition hover:text-surface-ink" href="/about">
              About
            </Link>
            <Link className="transition hover:text-surface-ink" href="/tools">
              Tools
            </Link>
            <Link className="transition hover:text-surface-ink" href="/pricing">
              Pricing
            </Link>
            <Link className="transition hover:text-surface-ink" href="/privacy">
              Privacy
            </Link>
            <Link className="transition hover:text-surface-ink" href="/terms">
              Terms
            </Link>
            <Link className="transition hover:text-surface-ink" href="/sitemap.xml" prefetch={false}>
              Sitemap
            </Link>
            <Link className="transition hover:text-surface-ink" href="/feed.xml" prefetch={false}>
              RSS
            </Link>
            <Link className="transition hover:text-surface-ink" href="/llms.txt" prefetch={false}>
              llms.txt
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
