import { PRODUCT_PROFILES, type PrintProfileId, type ProductType } from "./constants";
import { layoutSpecSchema, type AssetSlot, type CmykColor, type LayoutSpec, type TextBlock } from "./layout-spec";
import { sampleBusinessCardLayout } from "./sample-layout";

interface BriefLayoutInput {
  brief?: string;
  productType?: ProductType;
  printProfile?: PrintProfileId;
  pdfxLevel?: LayoutSpec["pdfxLevel"];
  cropMarks?: boolean;
}

type TextBlockTemplate = Pick<TextBlock, "id" | "role" | "x" | "y" | "width" | "fontSize" | "weight">;

const textBlockTemplates: Record<ProductType, TextBlockTemplate[]> = {
  business_card: sampleBusinessCardLayout.textBlocks.map(({ id, role, x, y, width, fontSize, weight }) => ({ id, role, x, y, width, fontSize, weight })),
  postcard: [
    { id: "brand", role: "brand", x: 0.55, y: 3.08, width: 4.8, fontSize: 28, weight: "bold" },
    { id: "tagline", role: "subhead", x: 0.55, y: 2.62, width: 4.4, fontSize: 12, weight: "medium" },
    { id: "name", role: "headline", x: 0.55, y: 0.96, width: 2.6, fontSize: 16, weight: "bold" },
    { id: "contact", role: "contact", x: 0.55, y: 0.62, width: 4.8, fontSize: 9.2, weight: "regular" }
  ],
  flyer: [
    { id: "brand", role: "brand", x: 0.72, y: 9.75, width: 7.2, fontSize: 42, weight: "bold" },
    { id: "tagline", role: "subhead", x: 0.75, y: 8.86, width: 6.8, fontSize: 19, weight: "medium" },
    { id: "name", role: "headline", x: 0.78, y: 1.72, width: 3.6, fontSize: 23, weight: "bold" },
    { id: "contact", role: "contact", x: 0.8, y: 1.18, width: 6.8, fontSize: 12.5, weight: "regular" }
  ],
  poster: [
    { id: "brand", role: "brand", x: 0.85, y: 14.85, width: 9.1, fontSize: 54, weight: "bold" },
    { id: "tagline", role: "subhead", x: 0.9, y: 13.62, width: 8.4, fontSize: 22, weight: "medium" },
    { id: "name", role: "headline", x: 0.9, y: 2.2, width: 6.2, fontSize: 28, weight: "bold" },
    { id: "contact", role: "contact", x: 0.92, y: 1.42, width: 9.1, fontSize: 14, weight: "regular" }
  ],
  brochure: [
    { id: "brand", role: "brand", x: 0.55, y: 7.18, width: 4.6, fontSize: 34, weight: "bold" },
    { id: "tagline", role: "subhead", x: 0.58, y: 6.55, width: 4.2, fontSize: 14, weight: "medium" },
    { id: "name", role: "headline", x: 7.4, y: 1.18, width: 2.7, fontSize: 18, weight: "bold" },
    { id: "contact", role: "contact", x: 0.6, y: 0.7, width: 6.5, fontSize: 10, weight: "regular" }
  ],
  letterhead: [
    { id: "brand", role: "brand", x: 0.68, y: 10.12, width: 6.4, fontSize: 30, weight: "bold" },
    { id: "tagline", role: "subhead", x: 0.7, y: 9.52, width: 5.8, fontSize: 12.5, weight: "medium" },
    { id: "name", role: "headline", x: 0.7, y: 8.64, width: 3.4, fontSize: 15.5, weight: "bold" },
    { id: "contact", role: "contact", x: 0.72, y: 0.72, width: 7.2, fontSize: 10, weight: "regular" }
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
  "letterhead"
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
      if (/^(ai|pdf|pdfx|pdf\/x|cmyk|hvac|seo|aeo)$/i.test(word)) {
        return word.toUpperCase();
      }
      return `${word.slice(0, 1).toUpperCase()}${word.slice(1)}`;
    })
    .join(" ");
}

function cleanupCandidate(value: string) {
  return value
    .replace(/\b(?:with|that|and|for|business card|flyer|poster|postcard|brochure|trifold|tri-fold|letterhead)\b.*$/i, "")
    .replace(/[.,;:|]+$/g, "")
    .trim();
}

function rejectGeneric(value: string) {
  const normalized = value.toLowerCase().replace(/^the\s+/i, "").trim();
  if (/^(?:create|make|design|generate|build|prepare|write|draft)\b/.test(normalized) || genericBrandPhrases.has(normalized) || normalized.length < 2) {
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

  const leadingProductMatch = brief.match(/^([A-Za-z0-9&'. -]{2,48})\s+(?:business card|flyer|poster|postcard|brochure|trifold brochure|tri-fold brochure|letterhead)\b/i)?.[1];
  const leadingCandidate = leadingProductMatch ? rejectGeneric(cleanupCandidate(leadingProductMatch)) : undefined;
  return leadingCandidate ? clampCopy(titleCase(leadingCandidate), 46) : "Trim Proof";
}

function inferProductType(brief: string, requested?: ProductType): ProductType {
  if (requested) {
    return requested;
  }
  const lower = brief.toLowerCase();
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

function extractPersonName(brief: string) {
  const explicit = extractLabeledValue(brief, ["name", "person"]);
  if (explicit) {
    return clampCopy(titleCase(explicit), 38);
  }
  return "Avery Cole";
}

function extractContact(brief: string, brand: string) {
  const email = brief.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];
  if (email) {
    return clampCopy(email.toLowerCase(), 52);
  }

  const phone = brief.match(/(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/)?.[0];
  if (phone) {
    return phone;
  }

  const url = brief.match(/\b(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+\.[a-z]{2,}(?:\/[^\s,;]*)?/i)?.[0];
  if (url) {
    return clampCopy(url.replace(/^https?:\/\//i, ""), 52);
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
  if (lower.includes("restaurant") || lower.includes("coffee") || lower.includes("bar")) {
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

function estimateCharAdvanceRatio(ch: string, weight: TextBlock["weight"]): number {
  if (ch === " ") return 0.32;
  if ("iIl1|.,:;!'`".includes(ch)) return 0.34;
  if (ch === "W") return weight === "regular" ? 1.12 : 0.96;
  if ("Mm@%#&QOGDw".includes(ch)) return 0.98;
  if (ch >= "A" && ch <= "Z") return 0.76;
  return 0.63;
}

function estimateStringWidthPt(text: string, fontSizePt: number, weight: TextBlock["weight"]): number {
  let units = 0;
  for (const ch of text) {
    units += estimateCharAdvanceRatio(ch, weight);
  }
  return units * fontSizePt;
}

function estimateWrappedLineCount(
  text: string,
  maxWidthIn: number,
  fontSizePt: number,
  weight: TextBlock["weight"] = "bold"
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
      if (estimateStringWidthPt(candidate, fontSizePt, weight) <= maxWidthPt) {
        line = candidate;
        continue;
      }
      if (line) {
        totalLines += 1;
        line = "";
      }
      for (const ch of Array.from(word)) {
        if (line && estimateStringWidthPt(line + ch, fontSizePt, weight) > maxWidthPt) {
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
  letterhead: 17
};

function horizontalOverlap(a: TextBlockTemplate, b: TextBlockTemplate) {
  return a.x < b.x + b.width && b.x < a.x + a.width;
}

function blockVerticalSpanIn(tpl: TextBlockTemplate, text: string) {
  const trimWidthIn =
    tpl.width; // templates already fit inside trim.width - x
  const lines = estimateWrappedLineCount(text, trimWidthIn, tpl.fontSize, tpl.weight);
  const lineHeightIn = (tpl.fontSize * 1.22) / 72;
  const ascentIn = (tpl.fontSize * 1.0) / 72;
  const descentIn = (tpl.fontSize * 0.31) / 72;
  return {
    lines,
    ascentIn,
    descentIn,
    lineHeightIn,
    topIn: tpl.y + ascentIn,
    bottomIn: tpl.y - (lines - 1) * lineHeightIn - descentIn
  };
}

function createTextBlocks(productType: ProductType, values: Record<string, string>, palette: LayoutSpec["palette"], pdfxLevel: LayoutSpec["pdfxLevel"]) {
  const pdfxLabel = pdfxLevel === "PDF/X-1a:2001" ? "PDF/X-1a" : pdfxLevel;
  const profile = PRODUCT_PROFILES[productType];
  const templates = textBlockTemplates[productType].map((b) => ({ ...b }));
  const brandTpl = templates.find((b) => b.id === "brand");
  const taglineTpl = templates.find((b) => b.id === "tagline");
  const nameTpl = templates.find((b) => b.id === "name");
  const contactTpl = templates.find((b) => b.id === "contact");
  const brandText = values.brand.toUpperCase();
  const contactText = `${values.contact}  |  ${pdfxLabel} ready`;
  const minGapIn = productType === "business_card" ? 0.055 : 0.11;
  const bottomFloorIn = productType === "business_card" ? 0.14 : 0.24;

  if (brandTpl) {
    brandTpl.width = Math.min(brandTpl.width, Number((profile.trimWidthIn - brandTpl.x - 0.15).toFixed(3)));
    const minBrandFont = minBrandFontSizeByProduct[productType];
    const maxBrandLines = productType === "business_card" ? 1 : 2;
    while (
      brandTpl.fontSize > minBrandFont &&
      estimateWrappedLineCount(brandText, brandTpl.width, brandTpl.fontSize, brandTpl.weight) > maxBrandLines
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
      estimateWrappedLineCount(values.tagline, taglineTpl.width, taglineTpl.fontSize, taglineTpl.weight) > maxTaglineLines
    ) {
      taglineTpl.fontSize = Number((taglineTpl.fontSize - 1.0).toFixed(1));
    }
  }

  if (nameTpl) {
    const minNameFont = productType === "business_card" ? 8.5 : 12;
    const maxNameLines = productType === "business_card" ? 1 : 2;
    while (
      nameTpl.fontSize > minNameFont &&
      estimateWrappedLineCount(values.personName, nameTpl.width, nameTpl.fontSize, nameTpl.weight) > maxNameLines
    ) {
      nameTpl.fontSize = Number((nameTpl.fontSize - 1.0).toFixed(1));
    }
  }

  if (contactTpl) {
    const minContactFont = productType === "business_card" ? 5.8 : 8.0;
    while (
      contactTpl.fontSize > minContactFont &&
      estimateWrappedLineCount(contactText, contactTpl.width, contactTpl.fontSize, contactTpl.weight) > 2
    ) {
      contactTpl.fontSize = Number((contactTpl.fontSize - 0.6).toFixed(1));
    }
    const cSpan = blockVerticalSpanIn(contactTpl, contactText);
    if (cSpan.bottomIn < bottomFloorIn) {
      contactTpl.y = Number((contactTpl.y + (bottomFloorIn - cSpan.bottomIn)).toFixed(3));
    }
  }

  // Resolve top-down vertical flow (brand -> tagline -> name) and bottom-up floor above contact
  for (let pass = 0; pass < 8; pass += 1) {
    if (brandTpl && taglineTpl && horizontalOverlap(brandTpl, taglineTpl)) {
      const brandSpan = blockVerticalSpanIn(brandTpl, brandText);
      const taglineSpan = blockVerticalSpanIn(taglineTpl, values.tagline);
      const maxTaglineY = brandSpan.bottomIn - minGapIn - taglineSpan.ascentIn;
      if (taglineTpl.y > maxTaglineY) {
        taglineTpl.y = Number(maxTaglineY.toFixed(3));
      }
    }

    if (taglineTpl && nameTpl && horizontalOverlap(taglineTpl, nameTpl)) {
      const taglineSpan = blockVerticalSpanIn(taglineTpl, values.tagline);
      const nameSpan = blockVerticalSpanIn(nameTpl, values.personName);
      const maxNameY = taglineSpan.bottomIn - minGapIn - nameSpan.ascentIn;
      if (nameTpl.y > maxNameY) {
        nameTpl.y = Number(maxNameY.toFixed(3));
      }
    }

    let collisionWithBottom = false;
    if (nameTpl) {
      const nameSpan = blockVerticalSpanIn(nameTpl, values.personName);
      if (contactTpl && horizontalOverlap(nameTpl, contactTpl)) {
        const contactSpan = blockVerticalSpanIn(contactTpl, contactText);
        const minNameBottom = contactSpan.topIn + minGapIn;
        if (nameSpan.bottomIn < minNameBottom) {
          collisionWithBottom = true;
          // Nudge contact down toward bottomFloorIn if room exists
          const contactSlack = contactSpan.bottomIn - bottomFloorIn;
          if (contactSlack > 0.01) {
            const shift = Math.min(contactSlack, minNameBottom - nameSpan.bottomIn);
            contactTpl.y = Number((contactTpl.y - shift).toFixed(3));
          }
        }
      } else if (nameSpan.bottomIn < bottomFloorIn) {
        // Non-overlapping column (e.g., brochure right-hand headline): lift name up cleanly
        nameTpl.y = Number((nameTpl.y + (bottomFloorIn - nameSpan.bottomIn)).toFixed(3));
      }
    }

    if (!collisionWithBottom) {
      break;
    }

    // Tighten font sizes by one notch when compact cards have multi-line brand + tagline + name + contact
    if (brandTpl && brandTpl.fontSize > 8.0) {
      brandTpl.fontSize = Number(Math.max(8.0, brandTpl.fontSize - 1.0).toFixed(1));
    }
    if (taglineTpl && taglineTpl.fontSize > 6.2) {
      taglineTpl.fontSize = Number(Math.max(6.2, taglineTpl.fontSize - 0.7).toFixed(1));
    }
    if (nameTpl && nameTpl.fontSize > 8.0) {
      nameTpl.fontSize = Number(Math.max(8.0, nameTpl.fontSize - 0.8).toFixed(1));
    }
    // Reset tagline/name y toward template defaults before next top-down pass
    const origTaglineY = textBlockTemplates[productType].find((b) => b.id === "tagline")?.y;
    const origNameY = textBlockTemplates[productType].find((b) => b.id === "name")?.y;
    if (taglineTpl && origTaglineY !== undefined) taglineTpl.y = origTaglineY;
    if (nameTpl && origNameY !== undefined) nameTpl.y = origNameY;
  }

  // Final hard floor check on name above contact (in case pass 7 hit font minimums)
  if (nameTpl && contactTpl && horizontalOverlap(nameTpl, contactTpl)) {
    const contactSpan = blockVerticalSpanIn(contactTpl, contactText);
    const nameSpan = blockVerticalSpanIn(nameTpl, values.personName);
    const requiredBottom = contactSpan.topIn + minGapIn;
    if (nameSpan.bottomIn < requiredBottom) {
      nameTpl.y = Number((nameTpl.y + (requiredBottom - nameSpan.bottomIn)).toFixed(3));
    }
  }

  return templates.map((block) => {
    if (block.id === "brand") {
      return { ...block, content: brandText, color: palette.ink } satisfies TextBlock;
    }
    if (block.id === "tagline") {
      return { ...block, content: values.tagline, color: { c: 0.55, m: 0.44, y: 0.38, k: 0.46 } } satisfies TextBlock;
    }
    if (block.id === "name") {
      return { ...block, content: values.personName, color: palette.ink } satisfies TextBlock;
    }
    return { ...block, content: contactText, color: { c: 0.48, m: 0.38, y: 0.32, k: 0.42 } } satisfies TextBlock;
  });
}

function createAssetSlots(productType: ProductType, brief: string, brand: string, tagline: string): AssetSlot[] {
  const profile = PRODUCT_PROFILES[productType];
  const style = brief || `Premium print-ready identity proof for ${brand}.`;
  const productLabel = profile.label.toLowerCase();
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
      minimumDpi: 300
    }
  ];
}

export function deriveLayoutSpecFromBrief(input: BriefLayoutInput): LayoutSpec {
  const brief = normalizeBrief(input.brief);
  const productType = inferProductType(brief, input.productType);
  const pdfxLevel = input.pdfxLevel ?? sampleBusinessCardLayout.pdfxLevel;
  const brand = extractBrand(brief);
  const personName = extractPersonName(brief);
  const contact = extractContact(brief, brand);
  const tagline = getTagline(brief);
  const palette = selectPalette(brief);

  return layoutSpecSchema.parse({
    ...sampleBusinessCardLayout,
    productType,
    printProfile: input.printProfile ?? sampleBusinessCardLayout.printProfile,
    pdfxLevel,
    cropMarks: input.cropMarks ?? sampleBusinessCardLayout.cropMarks,
    palette,
    styleDirection: brief || sampleBusinessCardLayout.styleDirection,
    textBlocks: createTextBlocks(productType, { brand, personName, contact, tagline }, palette, pdfxLevel),
    assetSlots: createAssetSlots(productType, brief, brand, tagline)
  });
}
