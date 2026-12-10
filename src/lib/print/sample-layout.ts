import { PURE_BLACK_100K, PURE_K_85, type LayoutSpec } from "./layout-helpers";

export const sampleBusinessCardLayout: LayoutSpec = {
  productType: "business_card",
  printProfile: "USWebCoatedSWOP",
  pdfxLevel: "PDF/X-1a:2001",
  cropMarks: true,
  accentBar: false,
  palette: {
    paper: { c: 0.03, m: 0.02, y: 0.04, k: 0 },
    ink: { c: 0.75, m: 0.62, y: 0.5, k: 0.86 },
    accent: { c: 0.02, m: 0.92, y: 0.18, k: 0.02 }
  },
  styleDirection:
    "Modern AI-powered print design studio: warm paper, crisp single-plate K small typography, and deterministic prepress calibration.",
  textBlocks: [
    {
      id: "brand",
      role: "brand",
      content: "TRIM PROOF",
      x: 0.32,
      y: 1.38,
      width: 2.86,
      fontSize: 16,
      weight: "bold",
      fontFamily: "bricolage",
      color: { c: 0.76, m: 0.64, y: 0.54, k: 0.84 }
    },
    {
      id: "tagline",
      role: "subhead",
      content: "Print-ready PDF/X preflight studio.",
      x: 0.32,
      y: 1.05,
      width: 2.86,
      fontSize: 8.5,
      weight: "medium",
      fontFamily: "instrument_sans",
      color: PURE_K_85
    },
    {
      id: "name",
      role: "headline",
      content: "Mara Vale",
      x: 0.32,
      y: 0.62,
      width: 2.2,
      fontSize: 12,
      weight: "bold",
      fontFamily: "bricolage",
      color: PURE_BLACK_100K
    },
    {
      id: "contact",
      role: "contact",
      content: "hello@trimproof.com  ·  trimproof.com",
      x: 0.32,
      y: 0.36,
      width: 2.86,
      fontSize: 7.2,
      weight: "regular",
      fontFamily: "instrument_sans",
      color: PURE_BLACK_100K
    }
  ],
  assetSlots: []
};
