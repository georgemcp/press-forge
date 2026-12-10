import type { PrintFontFamilyId, PrintProfileId, ProductType } from "./constants";

export interface CmykColor {
  c: number;
  m: number;
  y: number;
  k: number;
}

export interface TextBlock {
  id: string;
  role: "brand" | "headline" | "subhead" | "body" | "contact" | "legal";
  content: string;
  x: number;
  y: number;
  width: number;
  fontSize: number;
  weight: "regular" | "medium" | "bold";
  fontFamily?: PrintFontFamilyId;
  italic?: boolean;
  align?: "left" | "center" | "right";
  color: CmykColor;
}

export interface AssetSlot {
  id: string;
  kind: "background" | "photo" | "illustration" | "logo" | "icon" | "qr";
  prompt: string;
  providerHint?: "openai" | "gemini" | "recraft" | "deterministic" | "upload" | "vector";
  sourceUploadId?: string;
  sourceUploadUrl?: string;
  qrPayload?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  minimumDpi: number;
}

export interface BackPageSpec {
  label?: string;
  textBlocks: TextBlock[];
  assetSlots: AssetSlot[];
  uspsMailingOverlay?: boolean;
}

export interface LayoutSpec {
  productType: ProductType;
  printProfile: PrintProfileId;
  pdfxLevel: "PDF/X-1a:2001" | "PDF/X-4";
  cropMarks: boolean;
  accentBar: boolean;
  palette: {
    paper: CmykColor;
    ink: CmykColor;
    accent: CmykColor;
  };
  textBlocks: TextBlock[];
  assetSlots: AssetSlot[];
  backPage?: BackPageSpec;
  styleDirection: string;
}

export interface NormalizedLayoutPage {
  index: 0 | 1;
  side: "front" | "back";
  label: string;
  textBlocks: TextBlock[];
  assetSlots: AssetSlot[];
  uspsMailingOverlay: boolean;
}

export function getLayoutPages(
  spec: Pick<LayoutSpec, "productType" | "textBlocks" | "assetSlots" | "backPage">
): NormalizedLayoutPage[] {
  const frontLabel = spec.productType === "brochure" ? "Outside (3 panels)" : "Front";
  const pages: NormalizedLayoutPage[] = [
    {
      index: 0,
      side: "front",
      label: frontLabel,
      textBlocks: spec.textBlocks,
      assetSlots: spec.assetSlots,
      uspsMailingOverlay: false
    }
  ];
  if (spec.backPage) {
    pages.push({
      index: 1,
      side: "back",
      label:
        spec.backPage.label ??
        (spec.productType === "brochure"
          ? "Inside (3 panels)"
          : spec.productType === "postcard" || spec.productType === "eddm_flat"
            ? "Back (Mailing)"
            : "Back"),
      textBlocks: spec.backPage.textBlocks,
      assetSlots: spec.backPage.assetSlots,
      uspsMailingOverlay: Boolean(spec.backPage.uspsMailingOverlay)
    });
  }
  return pages;
}

export function resolveBlockFontFamily(block: Pick<TextBlock, "fontFamily" | "weight">): PrintFontFamilyId {
  if (block.fontFamily) {
    return block.fontFamily;
  }
  return block.weight === "regular" ? "instrument_sans" : "bricolage";
}

export function isLightPaperColor(paper: CmykColor): boolean {
  const r = 1 - Math.min(1, paper.c * (1 - paper.k) + paper.k);
  const g = 1 - Math.min(1, paper.m * (1 - paper.k) + paper.k);
  const b = 1 - Math.min(1, paper.y * (1 - paper.k) + paper.k);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b >= 0.45;
}

/**
 * Pure single-plate K-only black for small body/contact/legal text (< 12 pt) on light paper
 * so commercial offset presses never misregister 4-plate CMYK on 6-11 pt copy.
 */
export const PURE_BLACK_100K: CmykColor = { c: 0, m: 0, y: 0, k: 1 };
export const PURE_K_85: CmykColor = { c: 0, m: 0, y: 0, k: 0.85 };

export function cmykToHex(color: CmykColor): string {
  const r = Math.round((1 - Math.min(1, color.c * (1 - color.k) + color.k)) * 255);
  const g = Math.round((1 - Math.min(1, color.m * (1 - color.k) + color.k)) * 255);
  const b = Math.round((1 - Math.min(1, color.y * (1 - color.k) + color.k)) * 255);
  return `#${[r, g, b].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join("")}`;
}

export function hexToCmyk(hex: string): CmykColor {
  const cleaned = hex.trim().replace(/^#/, "");
  const expanded =
    cleaned.length === 3
      ? cleaned
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : cleaned;
  if (!/^[0-9a-fA-F]{6}$/.test(expanded)) {
    return PURE_BLACK_100K;
  }
  const r = Number.parseInt(expanded.slice(0, 2), 16) / 255;
  const g = Number.parseInt(expanded.slice(2, 4), 16) / 255;
  const b = Number.parseInt(expanded.slice(4, 6), 16) / 255;
  const k = 1 - Math.max(r, g, b);
  if (k >= 0.999) {
    return { c: 0, m: 0, y: 0, k: 1 };
  }
  return {
    c: Number(((1 - r - k) / (1 - k)).toFixed(3)),
    m: Number(((1 - g - k) / (1 - k)).toFixed(3)),
    y: Number(((1 - b - k) / (1 - k)).toFixed(3)),
    k: Number(k.toFixed(3))
  };
}
