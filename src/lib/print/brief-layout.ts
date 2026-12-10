import { PRODUCT_PROFILES, TRIFOLD_BROCHURE_PANELS, type PrintProfileId, type ProductType } from "./constants";
import {
  isLightPaperColor,
  PURE_BLACK_100K,
  PURE_K_85,
  type AssetSlot,
  type BackPageSpec,
  type CmykColor,
  type LayoutSpec,
  type TextBlock
} from "./layout-helpers";
import { sampleBusinessCardLayout } from "./sample-layout";

export interface BriefLayoutInput {
  brief?: string;
  productType?: ProductType;
  printProfile?: PrintProfileId;
  pdfxLevel?: LayoutSpec["pdfxLevel"];
  cropMarks?: boolean;
  accentBar?: boolean;
  sides?: 1 | 2;
}

type TextBlockTemplate = Pick<TextBlock, "id" | "role" | "x" | "y" | "width" | "fontSize" | "weight" | "fontFamily">;

const textBlockTemplates: Record<ProductType, TextBlockTemplate[]> = {
  business_card: sampleBusinessCardLayout.textBlocks.map(({ id, role, x, y, width, fontSize, weight, fontFamily }) => ({
    id,
    role,
    x,
    y,
    width,
    fontSize,
    weight,
    fontFamily
  })),
  postcard: [
    { id: "brand", role: "brand", x: 0.45, y: 3.12, width: 5.1, fontSize: 28, weight: "bold", fontFamily: "bricolage" },
    { id: "tagline", role: "subhead", x: 0.45, y: 2.58, width: 4.8, fontSize: 12, weight: "medium", fontFamily: "instrument_sans" },
    { id: "name", role: "headline", x: 0.45, y: 0.98, width: 3.6, fontSize: 15, weight: "bold", fontFamily: "bricolage" },
    { id: "contact", role: "contact", x: 0.45, y: 0.56, width: 5.1, fontSize: 9.2, weight: "regular", fontFamily: "instrument_sans" }
  ],
  flyer: [
    { id: "brand", role: "brand", x: 0.68, y: 9.75, width: 7.1, fontSize: 42, weight: "bold", fontFamily: "bricolage" },
    { id: "tagline", role: "subhead", x: 0.7, y: 8.75, width: 6.9, fontSize: 18.5, weight: "medium", fontFamily: "instrument_sans" },
    { id: "name", role: "headline", x: 0.72, y: 1.72, width: 5.4, fontSize: 22, weight: "bold", fontFamily: "bricolage" },
    { id: "contact", role: "contact", x: 0.72, y: 1.12, width: 7.0, fontSize: 11, weight: "regular", fontFamily: "instrument_sans" }
  ],
  poster: [
    { id: "brand", role: "brand", x: 0.85, y: 14.85, width: 9.3, fontSize: 54, weight: "bold", fontFamily: "bricolage" },
    { id: "tagline", role: "subhead", x: 0.88, y: 13.5, width: 8.8, fontSize: 22, weight: "medium", fontFamily: "instrument_sans" },
    { id: "name", role: "headline", x: 0.88, y: 2.25, width: 7.4, fontSize: 26, weight: "bold", fontFamily: "bricolage" },
    { id: "contact", role: "contact", x: 0.9, y: 1.38, width: 9.2, fontSize: 13.5, weight: "regular", fontFamily: "instrument_sans" }
  ],
  // Outside 3 panels: [0..3.6875] | [3.6875..7.375] | [7.375..11.0] — every block strictly clears fold creases by >= 0.28 in
  brochure: [
    { id: "brand", role: "brand", x: 0.35, y: 7.22, width: 3.04, fontSize: 32, weight: "bold", fontFamily: "bricolage" },
    { id: "tagline", role: "subhead", x: 0.35, y: 5.55, width: 3.02, fontSize: 13, weight: "medium", fontFamily: "instrument_sans" },
    { id: "name", role: "headline", x: 7.68, y: 7.25, width: 2.95, fontSize: 18, weight: "bold", fontFamily: "bricolage" },
    { id: "contact", role: "contact", x: 3.98, y: 0.72, width: 3.08, fontSize: 9.5, weight: "regular", fontFamily: "instrument_sans" }
  ],
  letterhead: [
    { id: "brand", role: "brand", x: 0.68, y: 10.12, width: 6.8, fontSize: 28, weight: "bold", fontFamily: "bricolage" },
    { id: "tagline", role: "subhead", x: 0.68, y: 9.52, width: 6.4, fontSize: 11.5, weight: "medium", fontFamily: "instrument_sans" },
    { id: "name", role: "headline", x: 0.68, y: 8.75, width: 4.4, fontSize: 14.5, weight: "bold", fontFamily: "bricolage" },
    { id: "contact", role: "contact", x: 0.68, y: 0.68, width: 7.1, fontSize: 9.5, weight: "regular", fontFamily: "instrument_sans" }
  ],
  rack_card: [
    { id: "brand", role: "brand", x: 0.36, y: 7.95, width: 3.28, fontSize: 27, weight: "bold", fontFamily: "bricolage" },
    { id: "tagline", role: "subhead", x: 0.36, y: 6.85, width: 3.24, fontSize: 12.5, weight: "medium", fontFamily: "instrument_sans" },
    { id: "name", role: "headline", x: 0.36, y: 1.55, width: 3.24, fontSize: 15, weight: "bold", fontFamily: "bricolage" },
    { id: "contact", role: "contact", x: 0.36, y: 0.68, width: 3.28, fontSize: 9.2, weight: "regular", fontFamily: "instrument_sans" }
  ],
  // Door hanger leaves top 2.1 in clear for standard 1.25 in die-cut doorknob hole
  door_hanger: [
    { id: "brand", role: "brand", x: 0.38, y: 8.15, width: 3.48, fontSize: 29, weight: "bold", fontFamily: "bricolage" },
    { id: "tagline", role: "subhead", x: 0.38, y: 6.95, width: 3.44, fontSize: 13.5, weight: "medium", fontFamily: "instrument_sans" },
    { id: "name", role: "headline", x: 0.38, y: 1.72, width: 3.44, fontSize: 16, weight: "bold", fontFamily: "bricolage" },
    { id: "contact", role: "contact", x: 0.38, y: 0.75, width: 3.48, fontSize: 9.5, weight: "regular", fontFamily: "instrument_sans" }
  ],
  eddm_flat: [
    { id: "brand", role: "brand", x: 0.52, y: 5.42, width: 7.9, fontSize: 36, weight: "bold", fontFamily: "bricolage" },
    { id: "tagline", role: "subhead", x: 0.52, y: 4.55, width: 7.4, fontSize: 15, weight: "medium", fontFamily: "instrument_sans" },
    { id: "name", role: "headline", x: 0.52, y: 1.38, width: 5.8, fontSize: 19, weight: "bold", fontFamily: "bricolage" },
    { id: "contact", role: "contact", x: 0.52, y: 0.68, width: 7.9, fontSize: 10.5, weight: "regular", fontFamily: "instrument_sans" }
  ]
};

const genericBrandPhrases = new Set([
  "a business card",
  "a premium business card",
  "business card",
  "premium business card",
  "flyer",
  "poster",
  "postcard",
  "brochure",
  "trifold brochure",
  "tri-fold brochure",
  "letterhead",
  "rack card",
  "door hanger",
  "eddm flat",
  "eddm postcard"
]);

const palettes: Record<string, { paper: CmykColor; ink: CmykColor; accent: CmykColor }> = {
  calm: {
    paper: { c: 0.02, m: 0.01, y: 0.03, k: 0 },
    ink: { c: 0.78, m: 0.6, y: 0.44, k: 0.82 },
    accent: { c: 0.72, m: 0.18, y: 0.34, k: 0.06 }
  },
  luxury: {
    paper: { c: 0.04, m: 0.03, y: 0.08, k: 0 },
    ink: { c: 0.72, m: 0.62, y: 0.48, k: 0.9 },
    accent: { c: 0.08, m: 0.24, y: 0.78, k: 0.08 }
  },
  technical: sampleBusinessCardLayout.palette,
  urgent: {
    paper: { c: 0.01, m: 0.01, y: 0.02, k: 0 },
    ink: { c: 0.74, m: 0.66, y: 0.58, k: 0.84 },
    accent: { c: 0, m: 0.82, y: 0.78, k: 0.02 }
  }
};

function normalizeBrief(brief?: string) {
  return (brief ?? "").replace(/\s+/g, " ").trim();
}

function titleCase(value: string) {
  return value
    .toLowerCase()
    .split(" ")
    .filter(Boolean)
    .map((word) => {
      if (/^(ai|pdf|pdfx|pdf\/x|cmyk|hvac|seo|aeo|eddm|usps|qr|llc)$/i.test(word)) {
        return word.toUpperCase();
      }
      return `${word.slice(0, 1).toUpperCase()}${word.slice(1)}`;
    })
    .join(" ");
}

function cleanupCandidate(value: string) {
  return value
    .replace(
      /\b(?:with|that|and|for|business card|flyer|poster|postcard|brochure|trifold|tri-fold|letterhead|rack card|door hanger|eddm flat|eddm)\b.*$/i,
      ""
    )
    .replace(/[.,;:|]+$/g, "")
    .trim();
}

function rejectGeneric(value: string) {
  const normalized = value.toLowerCase().replace(/^the\s+/i, "").trim();
  if (
    /^(?:create|make|design|generate|build|prepare|write|draft)\b/.test(normalized) ||
    genericBrandPhrases.has(normalized) ||
    normalized.length < 2
  ) {
    return undefined;
  }
  return value;
}

function extractQuotedBrand(brief: string) {
  const quoted = brief.match(/["“]([^"”]{2,48})["”]/)?.[1];
  return quoted ? rejectGeneric(cleanupCandidate(quoted)) : undefined;
}

function extractLabeledValue(brief: string, labels: string[]) {
  const labelPattern = labels.join("|");
  const match = brief.match(new RegExp(`(?:${labelPattern})\\s*[:=-]\\s*([^,;|]{2,64})`, "i"));
  return match?.[1] ? cleanupCandidate(match[1]) : undefined;
}

function clampCopy(value: string, maxChars: number) {
  const trimmed = value.trim();
  if (trimmed.length <= maxChars) {
    return trimmed;
  }
  const sliced = trimmed.slice(0, maxChars);
  const lastSpace = sliced.lastIndexOf(" ");
  if (lastSpace >= Math.floor(maxChars * 0.6)) {
    return sliced.slice(0, lastSpace).replace(/[.,;:|/-]+$/g, "").trim();
  }
  return sliced.trim();
}

function extractBrand(brief: string) {
  const explicit = extractLabeledValue(brief, ["brand", "company", "business"]);
  if (explicit) {
    return clampCopy(titleCase(explicit), 46);
  }

  const quoted = extractQuotedBrand(brief);
  if (quoted) {
    return clampCopy(titleCase(quoted), 46);
  }

  const forMatch = brief.match(/\bfor\s+(?:(?:an|a|the)\s+)?([^,.;|]{2,64}?)(?=,|;|\.|\||\s+with\b|\s+that\b|\s+to\b|$)/i)?.[1];
  const candidate = forMatch ? rejectGeneric(cleanupCandidate(forMatch)) : undefined;
  if (candidate) {
    return clampCopy(titleCase(candidate), 46);
  }

  const leadingProductMatch = brief.match(
    /^([A-Za-z0-9&'. -]{2,48})\s+(?:business card|flyer|poster|postcard|brochure|trifold brochure|tri-fold brochure|letterhead|rack card|door hanger|eddm flat)\b/i
  )?.[1];
  const leadingCandidate = leadingProductMatch ? rejectGeneric(cleanupCandidate(leadingProductMatch)) : undefined;
  return leadingCandidate ? clampCopy(titleCase(leadingCandidate), 46) : "Trim Proof";
}

function inferProductType(brief: string, requested?: ProductType): ProductType {
  if (requested) {
    return requested;
  }
  const lower = brief.toLowerCase();
  if (lower.includes("rack card")) {
    return "rack_card";
  }
  if (lower.includes("door hanger")) {
    return "door_hanger";
  }
  if (lower.includes("eddm")) {
    return "eddm_flat";
  }
  if (lower.includes("letterhead")) {
    return "letterhead";
  }
  if (lower.includes("poster")) {
    return "poster";
  }
  if (lower.includes("brochure") || lower.includes("trifold") || lower.includes("tri-fold")) {
    return "brochure";
  }
  if (lower.includes("flyer")) {
    return "flyer";
  }
  if (lower.includes("postcard")) {
    return "postcard";
  }
  return "business_card";
}

function extractExplicitPersonOrHeadline(brief: string): string | undefined {
  const explicit = extractLabeledValue(brief, ["name", "person", "cta", "offer"]);
  if (explicit) {
    return clampCopy(titleCase(explicit), 38);
  }
  return undefined;
}

function extractContact(brief: string, brand: string) {
  const email = brief.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];
  const phone = brief.match(/(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/)?.[0];
  const url = brief.match(/\b(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+\.[a-z]{2,}(?:\/[^\s,;]*)?/i)?.[0];

  const parts: string[] = [];
  if (email) {
    parts.push(clampCopy(email.toLowerCase(), 42));
  }
  if (phone) {
    parts.push(phone);
  }
  if (url && (!email || !email.toLowerCase().endsWith(url.replace(/^https?:\/\/(?:www\.)?/i, "").toLowerCase()))) {
    parts.push(clampCopy(url.replace(/^https?:\/\//i, ""), 36));
  }
  if (parts.length > 0) {
    return clampCopy(parts.slice(0, 2).join("  ·  "), 58);
  }

  return `${brand.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 28) || "brand"}.com`;
}

function getTagline(brief: string) {
  const explicit = extractLabeledValue(brief, ["tagline", "headline"]);
  if (explicit) {
    return clampCopy(explicit, 84);
  }

  const lower = brief.toLowerCase();
  if (lower.includes("luxury") || lower.includes("premium")) {
    return "Premium work, prepared for print.";
  }
  if (lower.includes("hvac") || lower.includes("repair") || lower.includes("urgent") || lower.includes("emergency")) {
    return "Fast service. Clean proof. Ready to run.";
  }
  if (lower.includes("restaurant") || lower.includes("coffee") || lower.includes("roastery") || lower.includes("bar")) {
    return "Memorable details, made print-ready.";
  }
  if (lower.includes("tech") || lower.includes("software") || lower.includes("studio")) {
    return "Sharp creative, deterministic output.";
  }
  return "Designed cleanly. Exported precisely.";
}

function selectPalette(brief: string) {
  const lower = brief.toLowerCase();
  if (lower.includes("luxury") || lower.includes("gold") || lower.includes("premium")) {
    return palettes.luxury;
  }
  if (lower.includes("emergency") || lower.includes("urgent") || lower.includes("bold")) {
    return palettes.urgent;
  }
  if (lower.includes("calm") || lower.includes("wellness") || lower.includes("spa")) {
    return palettes.calm;
  }
  return palettes.technical;
}

function estimateCharAdvanceRatio(ch: string): number {
  if (ch === " ") return 0.32;
  if ("iIl1|.,:;!'`".includes(ch)) return 0.36;
  if (ch === "W") return 1.16;
  if ("Mm@%#&QOGDw".includes(ch)) return 1.04;
  if (ch >= "A" && ch <= "Z") return 0.78;
  return 0.66;
}

function estimateStringWidthPt(text: string, fontSizePt: number): number {
  let units = 0;
  for (const ch of text) {
    units += estimateCharAdvanceRatio(ch);
  }
  return units * fontSizePt;
}

function estimateWrappedLineCount(
  text: string,
  maxWidthIn: number,
  fontSizePt: number
) {
  const maxWidthPt = Math.max(fontSizePt * 1.2, maxWidthIn * 72);
  let totalLines = 0;
  for (const paragraph of text.replace(/\r\n?/g, "\n").split("\n")) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      totalLines += 1;
      continue;
    }
    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (estimateStringWidthPt(candidate, fontSizePt) <= maxWidthPt) {
        line = candidate;
        continue;
      }
      if (line) {
        totalLines += 1;
        line = "";
      }
      for (const ch of Array.from(word)) {
        if (line && estimateStringWidthPt(line + ch, fontSizePt) > maxWidthPt) {
          totalLines += 1;
          line = "";
        }
        line += ch;
      }
    }
    totalLines += 1;
  }
  return Math.max(1, totalLines);
}

const minBrandFontSizeByProduct: Record<ProductType, number> = {
  business_card: 9.0,
  postcard: 15,
  flyer: 24,
  poster: 32,
  brochure: 19,
  letterhead: 17,
  rack_card: 16,
  door_hanger: 17,
  eddm_flat: 20
};

function horizontalOverlap(a: TextBlockTemplate, b: TextBlockTemplate) {
  return a.x < b.x + b.width && b.x < a.x + a.width;
}

function blockVerticalSpanIn(tpl: TextBlockTemplate, text: string) {
  const lines = estimateWrappedLineCount(text, tpl.width, tpl.fontSize);
  const lineHeightIn = (tpl.fontSize * 1.22) / 72;
  const ascentIn = (tpl.fontSize * 1.06) / 72;
  const descentIn = (tpl.fontSize * 0.35) / 72;
  return {
    lines,
    ascentIn,
    descentIn,
    lineHeightIn,
    topIn: tpl.y + ascentIn,
    bottomIn: tpl.y - (lines - 1) * lineHeightIn - descentIn
  };
}

function smallCopyColor(fontSize: number, role: TextBlock["role"], palette: LayoutSpec["palette"], muted = false): CmykColor {
  if (fontSize < 12 && isLightPaperColor(palette.paper)) {
    return muted ? PURE_K_85 : PURE_BLACK_100K;
  }
  if (role === "subhead" || role === "contact" || role === "legal") {
    return isLightPaperColor(palette.paper) ? PURE_K_85 : palette.ink;
  }
  return palette.ink;
}

function createTextBlocks(
  productType: ProductType,
  values: { brand: string; personOrHeadline?: string; contact: string; tagline: string },
  palette: LayoutSpec["palette"]
) {
  const profile = PRODUCT_PROFILES[productType];
  // Omit the "name" block when no person/headline was supplied so fictional placeholder names ("Avery Cole") never pollute copy.
  const activeTemplates = textBlockTemplates[productType]
    .filter((b) => b.id !== "name" || Boolean(values.personOrHeadline))
    .map((b) => ({ ...b }));

  const brandTpl = activeTemplates.find((b) => b.id === "brand");
  const taglineTpl = activeTemplates.find((b) => b.id === "tagline");
  const nameTpl = activeTemplates.find((b) => b.id === "name");
  const contactTpl = activeTemplates.find((b) => b.id === "contact");
  const brandText = values.brand.toUpperCase();
  const nameText = values.personOrHeadline ?? "";
  const contactText = values.contact;
  const minGapIn = productType === "business_card" ? 0.065 : 0.12;
  const bottomFloorIn = productType === "business_card" ? 0.11 : 0.2;

  if (brandTpl) {
    brandTpl.width = Math.min(brandTpl.width, Number((profile.trimWidthIn - brandTpl.x - 0.15).toFixed(3)));
    const minBrandFont = minBrandFontSizeByProduct[productType];
    const maxBrandLines = productType === "business_card" ? 1 : 2;
    while (
      brandTpl.fontSize > minBrandFont &&
      estimateWrappedLineCount(brandText, brandTpl.width, brandTpl.fontSize) > maxBrandLines
    ) {
      brandTpl.fontSize = Number((brandTpl.fontSize - 1.5).toFixed(1));
    }
    const brandSpan = blockVerticalSpanIn(brandTpl, brandText);
    if (brandSpan.topIn > profile.trimHeightIn - 0.1) {
      brandTpl.y = Number((profile.trimHeightIn - 0.1 - brandSpan.ascentIn).toFixed(3));
    }
  }

  if (taglineTpl) {
    const minTaglineFont = productType === "business_card" ? 6.5 : 9.5;
    const maxTaglineLines = productType === "business_card" || productType === "postcard" ? 2 : 3;
    while (
      taglineTpl.fontSize > minTaglineFont &&
      estimateWrappedLineCount(values.tagline, taglineTpl.width, taglineTpl.fontSize) > maxTaglineLines
    ) {
      taglineTpl.fontSize = Number((taglineTpl.fontSize - 1.0).toFixed(1));
    }
  }

  if (nameTpl && nameText) {
    const minNameFont = productType === "business_card" ? 8.5 : 12;
    const maxNameLines = productType === "business_card" ? 1 : 2;
    while (
      nameTpl.fontSize > minNameFont &&
      estimateWrappedLineCount(nameText, nameTpl.width, nameTpl.fontSize) > maxNameLines
    ) {
      nameTpl.fontSize = Number((nameTpl.fontSize - 1.0).toFixed(1));
    }
  }

  if (contactTpl) {
    const minContactFont = productType === "business_card" ? 5.6 : 7.5;
    while (
      contactTpl.fontSize > minContactFont &&
      estimateWrappedLineCount(contactText, contactTpl.width, contactTpl.fontSize) > 2
    ) {
      contactTpl.fontSize = Number((contactTpl.fontSize - 0.6).toFixed(1));
    }
    const cSpan = blockVerticalSpanIn(contactTpl, contactText);
    if (cSpan.bottomIn < bottomFloorIn) {
      contactTpl.y = Number((contactTpl.y + (bottomFloorIn - cSpan.bottomIn)).toFixed(3));
    }
  }

  const origTaglineY = taglineTpl?.y;
  const origNameY = nameTpl?.y;

  for (let pass = 0; pass < 16; pass += 1) {
    if (pass > 0) {
      if (taglineTpl && origTaglineY !== undefined) taglineTpl.y = origTaglineY;
      if (nameTpl && origNameY !== undefined) nameTpl.y = origNameY;
    }

    if (brandTpl && taglineTpl && horizontalOverlap(brandTpl, taglineTpl)) {
      const brandSpan = blockVerticalSpanIn(brandTpl, brandText);
      const taglineSpan = blockVerticalSpanIn(taglineTpl, values.tagline);
      const maxTaglineY = brandSpan.bottomIn - minGapIn - taglineSpan.ascentIn;
      if (taglineTpl.y > maxTaglineY) {
        taglineTpl.y = Number(maxTaglineY.toFixed(3));
      }
    }

    if (taglineTpl && nameTpl && nameText && horizontalOverlap(taglineTpl, nameTpl)) {
      const taglineSpan = blockVerticalSpanIn(taglineTpl, values.tagline);
      const nameSpan = blockVerticalSpanIn(nameTpl, nameText);
      const maxNameY = taglineSpan.bottomIn - minGapIn - nameSpan.ascentIn;
      if (nameTpl.y > maxNameY) {
        nameTpl.y = Number(maxNameY.toFixed(3));
      }
    }

    let collisionWithBottom = false;
    if (nameTpl && nameText) {
      const nameSpan = blockVerticalSpanIn(nameTpl, nameText);
      if (contactTpl && horizontalOverlap(nameTpl, contactTpl)) {
        const contactSpan = blockVerticalSpanIn(contactTpl, contactText);
        const minNameBottom = contactSpan.topIn + minGapIn;
        if (nameSpan.bottomIn < minNameBottom) {
          collisionWithBottom = true;
          const contactSlack = contactSpan.bottomIn - bottomFloorIn;
          if (contactSlack > 0.01) {
            const shift = Math.min(contactSlack, minNameBottom - nameSpan.bottomIn);
            contactTpl.y = Number((contactTpl.y - shift).toFixed(3));
          }
        }
      } else if (nameSpan.bottomIn < bottomFloorIn) {
        collisionWithBottom = true;
      }
    } else if (taglineTpl && contactTpl && horizontalOverlap(taglineTpl, contactTpl)) {
      const taglineSpan = blockVerticalSpanIn(taglineTpl, values.tagline);
      const contactSpan = blockVerticalSpanIn(contactTpl, contactText);
      const minTagBottom = contactSpan.topIn + minGapIn;
      if (taglineSpan.bottomIn < minTagBottom) {
        collisionWithBottom = true;
        const contactSlack = contactSpan.bottomIn - bottomFloorIn;
        if (contactSlack > 0.01) {
          const shift = Math.min(contactSlack, minTagBottom - taglineSpan.bottomIn);
          contactTpl.y = Number((contactTpl.y - shift).toFixed(3));
        }
      }
    } else if (taglineTpl) {
      const taglineSpan = blockVerticalSpanIn(taglineTpl, values.tagline);
      if (taglineSpan.bottomIn < bottomFloorIn) {
        collisionWithBottom = true;
      }
    }

    if (!collisionWithBottom) {
      break;
    }

    if (brandTpl && brandTpl.fontSize > 7.5) {
      brandTpl.fontSize = Number(Math.max(7.5, brandTpl.fontSize - 1.0).toFixed(1));
    }
    if (taglineTpl && taglineTpl.fontSize > 5.8) {
      taglineTpl.fontSize = Number(Math.max(5.8, taglineTpl.fontSize - 0.7).toFixed(1));
    }
    if (nameTpl && nameTpl.fontSize > 7.2) {
      nameTpl.fontSize = Number(Math.max(7.2, nameTpl.fontSize - 0.8).toFixed(1));
    }
    if (contactTpl && contactTpl.fontSize > 5.5) {
      contactTpl.fontSize = Number(Math.max(5.5, contactTpl.fontSize - 0.4).toFixed(1));
    }
  }

  return activeTemplates.map((block) => {
    if (block.id === "brand") {
      return {
        ...block,
        content: brandText,
        color: smallCopyColor(block.fontSize, block.role, palette)
      } satisfies TextBlock;
    }
    if (block.id === "tagline") {
      return {
        ...block,
        content: values.tagline,
        color: smallCopyColor(block.fontSize, block.role, palette, true)
      } satisfies TextBlock;
    }
    if (block.id === "name") {
      return {
        ...block,
        content: nameText,
        color: smallCopyColor(block.fontSize, block.role, palette)
      } satisfies TextBlock;
    }
    return {
      ...block,
      content: contactText,
      color: smallCopyColor(block.fontSize, block.role, palette)
    } satisfies TextBlock;
  });
}

function createAssetSlots(productType: ProductType, brief: string, brand: string, tagline: string): AssetSlot[] {
  const profile = PRODUCT_PROFILES[productType];
  const style = brief || `Premium print-ready identity proof for ${brand}.`;
  const productLabel = profile.label.toLowerCase();
  // 11 x 17 wall posters have a standard commercial viewing-distance floor of 200 DPI (4K = ~240 DPI across 17.25 in),
  // while all handheld cards, postcards, brochures, flyers, rack cards, door hangers, and EDDM flats require 300 DPI.
  const minimumDpi = productType === "poster" ? 200 : 300;
  return [
    {
      id: "background-art",
      kind: "background",
      prompt: [
        `Create a professional full-bleed ${productLabel} background image for commercial printing.`,
        `Brand context: ${brand}.`,
        `Mood: ${tagline}.`,
        `Creative brief: ${style}.`,
        "No text, no letters, no numbers, no logo, no watermark, no mockup, no paper shadows.",
        "Make the artwork visibly present with refined shapes, texture, or brand-relevant atmosphere; do not return a mostly blank white canvas.",
        "Leave the left third calm enough for vector typography and place stronger visual energy toward the right edge."
      ].join(" "),
      providerHint: "gemini",
      x: -profile.bleedIn,
      y: -profile.bleedIn,
      width: profile.trimWidthIn + 2 * profile.bleedIn,
      height: profile.trimHeightIn + 2 * profile.bleedIn,
      minimumDpi
    }
  ];
}

export function deriveBackPageForSpec(
  spec: Pick<LayoutSpec, "productType" | "palette" | "textBlocks">,
  brandOverride?: string,
  contactOverride?: string
): BackPageSpec {
  const brand =
    brandOverride ??
    spec.textBlocks.find((b) => b.role === "brand")?.content ??
    "TRIM PROOF";
  const tagline =
    spec.textBlocks.find((b) => b.role === "subhead")?.content ??
    "Precision commercial print specification.";
  const contact =
    contactOverride ??
    spec.textBlocks.find((b) => b.role === "contact")?.content ??
    "trimproof.com";
  const kColor = isLightPaperColor(spec.palette.paper) ? PURE_BLACK_100K : spec.palette.ink;
  const kMuted = isLightPaperColor(spec.palette.paper) ? PURE_K_85 : spec.palette.ink;

  const fitStack = (topBlock: TextBlock, bottomBlock: TextBlock, minGap = 0.14, minFont = 6.5) => {
    while (topBlock.fontSize > 11 && estimateWrappedLineCount(topBlock.content, topBlock.width, topBlock.fontSize) > 2) {
      topBlock.fontSize = Number((topBlock.fontSize - 1).toFixed(1));
    }
    const topLines = estimateWrappedLineCount(topBlock.content, topBlock.width, topBlock.fontSize);
    const topBottom = topBlock.y - (topLines - 1) * ((topBlock.fontSize * 1.22) / 72) - (topBlock.fontSize * 0.35) / 72;
    while (
      bottomBlock.fontSize > minFont &&
      estimateWrappedLineCount(bottomBlock.content, bottomBlock.width, bottomBlock.fontSize) > 4
    ) {
      bottomBlock.fontSize = Number((bottomBlock.fontSize - 0.6).toFixed(1));
    }
    const maxBottomY = topBottom - minGap - (bottomBlock.fontSize * 1.06) / 72;
    if (bottomBlock.y > maxBottomY) {
      bottomBlock.y = Number(maxBottomY.toFixed(3));
    }
  };

  if (spec.productType === "brochure") {
    // Inside 3 asymmetric roll-fold panels: [0..3.625] | [3.625..7.3125] | [7.3125..11.0]
    const [pLeft, pCenter, pRight] = TRIFOLD_BROCHURE_PANELS.inside.panels;
    const leftHead: TextBlock = {
      id: "inside-left-head",
      role: "headline",
      content: "Overview",
      x: Number((pLeft.xStartIn + 0.32).toFixed(3)),
      y: 7.35,
      width: Number((pLeft.widthIn - 0.64).toFixed(3)),
      fontSize: 18,
      weight: "bold",
      fontFamily: "bricolage",
      color: spec.palette.ink
    };
    const leftBody: TextBlock = {
      id: "inside-left-body",
      role: "body",
      content: `${tagline} Built with roll-fold panel safe zones so typography never crosses a crease.`,
      x: Number((pLeft.xStartIn + 0.32).toFixed(3)),
      y: 6.65,
      width: Number((pLeft.widthIn - 0.64).toFixed(3)),
      fontSize: 10,
      weight: "regular",
      fontFamily: "instrument_sans",
      color: kColor
    };
    fitStack(leftHead, leftBody);
    return {
      label: "Inside (3 panels)",
      uspsMailingOverlay: false,
      textBlocks: [
        leftHead,
        leftBody,
        {
          id: "inside-center-head",
          role: "headline",
          content: "Core Services",
          x: Number((pCenter.xStartIn + 0.32).toFixed(3)),
          y: 7.35,
          width: Number((pCenter.widthIn - 0.64).toFixed(3)),
          fontSize: 18,
          weight: "bold",
          fontFamily: "bricolage",
          color: spec.palette.ink
        },
        {
          id: "inside-center-body",
          role: "body",
          content: "1. Dedicated consultation & planning\n2. Precision execution & quality checks\n3. On-schedule delivery & support",
          x: Number((pCenter.xStartIn + 0.32).toFixed(3)),
          y: 6.65,
          width: Number((pCenter.widthIn - 0.64).toFixed(3)),
          fontSize: 10,
          weight: "regular",
          fontFamily: "instrument_sans",
          color: kColor
        },
        {
          id: "inside-right-head",
          role: "headline",
          content: "Get Started",
          x: Number((pRight.xStartIn + 0.32).toFixed(3)),
          y: 7.35,
          width: Number((pRight.widthIn - 0.64).toFixed(3)),
          fontSize: 18,
          weight: "bold",
          fontFamily: "bricolage",
          color: spec.palette.ink
        },
        {
          id: "inside-right-contact",
          role: "contact",
          content: `${brand}\n${contact}`,
          x: Number((pRight.xStartIn + 0.32).toFixed(3)),
          y: 1.5,
          width: Number((pRight.widthIn - 0.64).toFixed(3)),
          fontSize: 10,
          weight: "medium",
          fontFamily: "instrument_sans",
          color: kColor
        }
      ],
      assetSlots: []
    };
  }

  if (spec.productType === "postcard" || spec.productType === "eddm_flat") {
    const profile = PRODUCT_PROFILES[spec.productType];
    const leftWidth = Number((profile.trimWidthIn * 0.44).toFixed(2));
    const backReturn: TextBlock = {
      id: "back-return",
      role: "contact",
      content: `${brand}\n${contact}`,
      x: 0.35,
      y: Number((profile.trimHeightIn - 0.48).toFixed(2)),
      width: leftWidth,
      fontSize: 8.5,
      weight: "medium",
      fontFamily: "instrument_sans",
      color: kColor
    };
    const backMessage: TextBlock = {
      id: "back-message",
      role: "body",
      content: tagline,
      x: 0.35,
      y: Number((profile.trimHeightIn * 0.54).toFixed(2)),
      width: leftWidth,
      fontSize: 10.5,
      weight: "regular",
      fontFamily: "instrument_sans",
      color: kColor
    };
    fitStack(backReturn, backMessage, 0.14, 6.2);
    return {
      label: "Back (USPS Mailing)",
      uspsMailingOverlay: true,
      textBlocks: [
        backReturn,
        backMessage,
        {
          id: "back-indicia",
          role: "legal",
          content: spec.productType === "eddm_flat" ? "PRSRT STD\nECRWSS\nU.S. POSTAGE PAID\nEDDM RETAIL" : "PLACE\nSTAMP\nHERE",
          x: Number((profile.trimWidthIn - 1.12).toFixed(2)),
          y: Number((profile.trimHeightIn - 0.55).toFixed(2)),
          width: 0.76,
          fontSize: 6.2,
          weight: "bold",
          fontFamily: "instrument_sans",
          align: "center",
          color: kMuted
        }
      ],
      assetSlots: []
    };
  }

  if (spec.productType === "business_card") {
    const backBrand: TextBlock = {
      id: "back-brand",
      role: "brand",
      content: brand,
      x: 0.35,
      y: 1.24,
      width: 2.8,
      fontSize: 14,
      weight: "bold",
      fontFamily: "bricolage",
      align: "center",
      color: spec.palette.ink
    };
    const backUrl: TextBlock = {
      id: "back-url",
      role: "contact",
      content: contact,
      x: 0.35,
      y: 0.56,
      width: 2.8,
      fontSize: 7.2,
      weight: "regular",
      fontFamily: "instrument_sans",
      align: "center",
      color: kColor
    };
    while (backBrand.fontSize > 7.5 && estimateWrappedLineCount(backBrand.content, backBrand.width, backBrand.fontSize) > 2) {
      backBrand.fontSize = Number((backBrand.fontSize - 1).toFixed(1));
    }
    fitStack(backBrand, backUrl, 0.08, 5.5);
    return {
      label: "Back",
      uspsMailingOverlay: false,
      textBlocks: [backBrand, backUrl],
      assetSlots: []
    };
  }

  const profile = PRODUCT_PROFILES[spec.productType];
  const backHeadline: TextBlock = {
    id: "back-headline",
    role: "headline",
    content: brand,
    x: 0.5,
    y: Number((profile.trimHeightIn - 1.1).toFixed(2)),
    width: Number((profile.trimWidthIn - 1.0).toFixed(2)),
    fontSize: 20,
    weight: "bold",
    fontFamily: "bricolage",
    color: spec.palette.ink
  };
  const backDetails: TextBlock = {
    id: "back-details",
    role: "body",
    content: `${tagline}\n${contact}`,
    x: 0.5,
    y: Number((profile.trimHeightIn - 2.2).toFixed(2)),
    width: Number((profile.trimWidthIn - 1.0).toFixed(2)),
    fontSize: 10.5,
    weight: "regular",
    fontFamily: "instrument_sans",
    color: kColor
  };
  fitStack(backHeadline, backDetails, 0.18, 7.5);
  return {
    label: "Back",
    uspsMailingOverlay: false,
    textBlocks: [backHeadline, backDetails],
    assetSlots: []
  };
}

export function deriveLayoutSpecFromBrief(input: BriefLayoutInput): LayoutSpec {
  const brief = normalizeBrief(input.brief);
  const productType = inferProductType(brief, input.productType);
  const pdfxLevel = input.pdfxLevel ?? sampleBusinessCardLayout.pdfxLevel;
  const brand = extractBrand(brief);
  const personOrHeadline = extractExplicitPersonOrHeadline(brief);
  const contact = extractContact(brief, brand);
  const tagline = getTagline(brief);
  const palette = selectPalette(brief);
  const frontTextBlocks = createTextBlocks(productType, { brand, personOrHeadline, contact, tagline }, palette);

  const baseSpec: LayoutSpec = {
    ...sampleBusinessCardLayout,
    productType,
    printProfile: input.printProfile ?? sampleBusinessCardLayout.printProfile,
    pdfxLevel,
    cropMarks: input.cropMarks ?? sampleBusinessCardLayout.cropMarks,
    accentBar: input.accentBar ?? false,
    palette,
    styleDirection: brief || sampleBusinessCardLayout.styleDirection,
    textBlocks: frontTextBlocks,
    assetSlots: createAssetSlots(productType, brief, brand, tagline)
  };

  return input.sides === 2
    ? {
        ...baseSpec,
        backPage: deriveBackPageForSpec(baseSpec, brand.toUpperCase(), contact)
      }
    : baseSpec;
}
