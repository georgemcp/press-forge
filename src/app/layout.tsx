import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { AnalyticsTags } from "@/components/analytics-tags";
import { getSiteOrigin, getSiteUrl } from "@/lib/seo/site-url";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  display: "optional"
});

const body = Instrument_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  display: "optional"
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: "Trim Proof | Print-Ready PDF/X Generator & Prepress Preflight Studio",
    template: "%s | Trim Proof"
  },
  description:
    "Create flyers, posters, brochures, business cards, postcards, and letterhead with AI-assisted artwork and deterministic PDF/X-1a preflight checks for bleed, crop marks, CMYK, 300 DPI, and embedded vector fonts. Free watermarked demo; clean exports start at $12.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32", type: "image/x-icon" },
      { url: "/icon.svg", type: "image/svg+xml" }
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }]
  },
  alternates: {
    canonical: "/"
  },
  openGraph: {
    title: "Trim Proof | Print-Ready PDF/X Generator & Prepress Preflight Studio",
    description:
      "Turn a print brief into a checked PDF/X-1a file with 0.125 in bleed, crop marks, CMYK ICC profiles, 300 DPI verification, and embedded vector text. Free watermarked demo, $12 single export, or $49/month for 15 exports.",
    url: "/",
    siteName: "Trim Proof",
    images: [
      {
        url: "/trim-proof-workspace-concept.png",
        width: 1440,
        height: 1000,
        alt: "Trim Proof workspace illustration showing a design brief, preview, and export controls."
      }
    ],
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Trim Proof | Print-Ready PDF/X Generator & Prepress Preflight Studio",
    description:
      "AI-assisted print design with deterministic PDF/X-1a preflight checks. Try a free watermarked demo; clean exports are $12 each or $49/month for 15 exports.",
    images: ["/trim-proof-workspace-concept.png"]
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {})
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const feedHref = `${getSiteOrigin()}/feed.xml`;
  return (
    <html lang="en">
      <head>
        <link
          href={feedHref}
          rel="alternate"
          title="Trim Proof — Print-Ready PDF/X Tools & Prepress Guides"
          type="application/rss+xml"
        />
      </head>
      <body className={`${display.variable} ${body.variable}`}>
        <AnalyticsTags />
        {children}
      </body>
    </html>
  );
}
