import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { AnalyticsTags } from "@/components/analytics-tags";
import { getSiteUrl } from "@/lib/seo/site-url";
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
    "Create 1-sided or 2-sided flyers, posters, tri-fold brochures, business cards, postcards, letterhead, rack cards, door hangers, and USPS EDDM flats—or repair Canva, Figma, and Word PDFs in 1 click into verified ISO PDF/X-1a:2001 (%PDF-1.3) files with 0.125 in bleed, CMYK ICC profiles, 24 static fonts, and 300 DPI checks.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32", type: "image/x-icon" },
      { url: "/icon.svg", type: "image/svg+xml" }
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }]
  },
  openGraph: {
    title: "Trim Proof | Print-Ready PDF/X-1a Studio & 1-Click PDF Prepress Fixer",
    description:
      "Test the live print studio with zero signup, get 3 free native 4K AI previews, or fix any Canva/Figma/Word PDF with 0.125 in bleed and CMYK PDF/X-1a:2001. $12 single export or $49/mo Pro (15 exports) with 14-day free typo re-exports.",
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
    title: "Trim Proof | Print-Ready PDF/X-1a Studio & 1-Click PDF Prepress Fixer",
    description:
      "Design 9 print formats (1- or 2-sided) with .svg logos and 100% K vector QR codes—or repair existing PDFs to verified CMYK PDF/X-1a:2001. Credits never spend unless preflight passes.",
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
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable}`}>
        <AnalyticsTags />
        {children}
      </body>
    </html>
  );
}
