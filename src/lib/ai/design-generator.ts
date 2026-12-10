import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";
import {
  isLightPaperColor,
  layoutSpecSchema,
  PURE_BLACK_100K,
  type CmykColor,
  type LayoutSpec
} from "@/lib/print/layout-spec";
import { deriveBackPageForSpec } from "@/lib/print/brief-layout";
import { validatePrintableText } from "@/lib/print/pdf-export";
import { PRODUCT_PROFILES, type ProductType, type PrintProfileId } from "@/lib/print/constants";
import type { BriefEnhancementResult } from "./brief-enhancer";
import { describeServerError } from "@/lib/security/server-error";

export interface MultimodalReferenceImage {
  fileId?: string;
  mimeType: string;
  base64: string;
}

export interface DesignGenerationInput {
  enhancedBrief: BriefEnhancementResult;
  productType: ProductType;
  printProfile?: PrintProfileId;
  pdfxLevel?: LayoutSpec["pdfxLevel"];
  cropMarks?: boolean;
  accentBar?: boolean;
  sides?: 1 | 2;
  referenceImageUrls?: string[];
  referenceImages?: MultimodalReferenceImage[];
  designIteration?: number;
  layoutFeedback?: string;
  previousLayout?: LayoutSpec;
}

export interface DesignGenerationResult {
  layoutSpec: LayoutSpec;
  designRationale: string;
  assetPrompts: Array<{
    slotId: string;
    prompt: string;
    providerHint: "openai" | "gemini";
  }>;
}

function clampUnit(value: number) {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.min(1, value));
}

function clampCmyk(color?: Partial<CmykColor> | null): CmykColor {
  return {
    c: clampUnit(Number(color?.c ?? 0)),
    m: clampUnit(Number(color?.m ?? 0)),
    y: clampUnit(Number(color?.y ?? 0)),
    k: clampUnit(Number(color?.k ?? 0))
  };
}

function sanitizeRawDesignResult(raw: DesignGenerationResult, productType: ProductType): DesignGenerationResult {
  let lightPaper = true;
  if (raw?.layoutSpec?.palette) {
    raw.layoutSpec.palette = {
      paper: clampCmyk(raw.layoutSpec.palette.paper),
      ink: clampCmyk(raw.layoutSpec.palette.ink),
      accent: clampCmyk(raw.layoutSpec.palette.accent)
    };
    lightPaper = isLightPaperColor(raw.layoutSpec.palette.paper);
  }
  if (Array.isArray(raw?.layoutSpec?.textBlocks)) {
    raw.layoutSpec.textBlocks = raw.layoutSpec.textBlocks.map((block) => {
      const clamped = clampCmyk(block.color);
      // Enforce single-plate K-only black on small body/contact/legal copy (< 12 pt) over light paper
      // whenever the LLM emitted a 4-plate rich black (c+m+y > 0.35 && k > 0.35).
      const isFourPlateRichDark =
        lightPaper &&
        typeof block.fontSize === "number" &&
        block.fontSize < 12 &&
        clamped.k >= 0.35 &&
        clamped.c + clamped.m + clamped.y >= 0.35 &&
        Math.max(clamped.c, clamped.m, clamped.y) - Math.min(clamped.c, clamped.m, clamped.y) <= 0.35;
      return {
        ...block,
        color: isFourPlateRichDark ? PURE_BLACK_100K : clamped
      };
    });
  }
  if (Array.isArray(raw?.layoutSpec?.assetSlots)) {
    const floorDpi = productType === "poster" ? 200 : 300;
    raw.layoutSpec.assetSlots = raw.layoutSpec.assetSlots.map((slot) => ({
      ...slot,
      minimumDpi:
        typeof slot.minimumDpi === "number" && slot.minimumDpi >= floorDpi
          ? slot.minimumDpi
          : floorDpi,
      providerHint:
        slot.providerHint === "openai" ||
        slot.providerHint === "gemini" ||
        slot.providerHint === "deterministic" ||
        slot.providerHint === "upload" ||
        slot.providerHint === "vector"
          ? slot.providerHint
          : slot.kind === "background" || slot.kind === "photo"
            ? "gemini"
            : "openai"
    }));
  }
  if (!Array.isArray(raw.assetPrompts)) {
    raw.assetPrompts = (raw?.layoutSpec?.assetSlots ?? []).map((slot) => ({
      slotId: slot.id,
      prompt: slot.prompt,
      providerHint: slot.providerHint === "gemini" ? "gemini" : "openai"
    }));
  }
  return raw;
}

function buildDesignSpecPrompt(input: DesignGenerationInput): string {
  const profile = PRODUCT_PROFILES[input.productType];
  const parts = [
    "You are a master print designer and layout artist. Create a complete print-ready layout specification based on the creative brief below.",
    "",
    "=== CREATIVE BRIEF ===",
    `Brand: ${input.enhancedBrief.brandName}`,
    `Tagline: ${input.enhancedBrief.tagline}`,
    `Style Direction: ${input.enhancedBrief.styleDirection}`,
    `Color Palette: ${input.enhancedBrief.colorPalette.name} — Primary ${input.enhancedBrief.colorPalette.primary}, Secondary ${input.enhancedBrief.colorPalette.secondary}, Accent ${input.enhancedBrief.colorPalette.accent}, Background ${input.enhancedBrief.colorPalette.background}`,
    "",
    "=== CONTENT ===",
    `Headline: ${input.enhancedBrief.suggestedContent.headline}`,
    `Subhead: ${input.enhancedBrief.suggestedContent.subhead}`,
    `Body: ${input.enhancedBrief.suggestedContent.body}`,
    `Contact: ${input.enhancedBrief.suggestedContent.contactInfo}`,
    "",
    "=== DESIGN NOTES ===",
    ...input.enhancedBrief.designNotes.map((n) => `- ${n}`),
    "",
    "=== ASSET SUGGESTIONS ===",
    ...input.enhancedBrief.assetSuggestions.map(
      (a) => `- ${a.kind}: ${a.description} (placement: ${a.placement})`
    ),
    "",
    "=== SPECS ===",
    `Product Type: ${input.productType} (${profile.trimWidthIn} x ${profile.trimHeightIn} in trim, +${profile.bleedIn} in bleed)`,
    `Print Profile: ${input.printProfile || "USWebCoatedSWOP"}`,
    `PDF/X Level: ${input.pdfxLevel || "PDF/X-1a:2001"}`,
    `Crop Marks: ${input.cropMarks !== false ? "Yes" : "No"}`,
    `Sides: ${input.sides === 2 ? "2-sided (Front + Back)" : "1-sided"}`,
    `Iteration: ${input.designIteration || 1}`
  ];

  if (input.referenceImageUrls && input.referenceImageUrls.length > 0) {
    parts.push("", "=== REFERENCE IMAGES ===");
    parts.push(
      "Uploaded brand assets/logos/inspiration images are provided. Incorporate their visual style, colors, and motifs:"
    );
    parts.push(...input.referenceImageUrls.map((url, i) => `Reference ${i + 1}: ${url}`));
  }

  if (input.layoutFeedback) {
    parts.push(
      "",
      "=== REQUIRED LAYOUT CORRECTION ===",
      input.layoutFeedback,
      "Correct the issue above without changing the supplied copy. Use fewer decorative assets if necessary (especially drop overlapping icon/logo slots or shrink textBlock.width so no logo/icon/illustration rectangle intersects any textBlock [x, x+width] box). Reduce headline size or reposition blocks to leave room for wrapped lines.",
      `Previous layout: ${JSON.stringify(input.previousLayout)}`
    );
  }

  parts.push(
    "",
    "Return a JSON object with:",
    "1. layoutSpec: A complete LayoutSpec object with:",
    `   - productType: "${input.productType}"`,
    '   - printProfile: "USWebCoatedSWOP" | "GRACoL2013" | "FOGRA39"',
    '   - pdfxLevel: "PDF/X-1a:2001"',
    "   - cropMarks: boolean",
    "   - accentBar: boolean (default false)",
    "   - palette: { paper: {c,m,y,k}, ink: {c,m,y,k}, accent: {c,m,y,k} } — CMYK values 0-1",
    '   - textBlocks: Array of { id, role: "brand"|"headline"|"subhead"|"body"|"contact"|"legal", content, x, y, width, fontSize, weight: "regular"|"medium"|"bold", fontFamily: "instrument_sans"|"bricolage"|"plus_jakarta"|"playfair"|"lora"|"jetbrains_mono", italic?: boolean, align?: "left"|"center"|"right", color: {c,m,y,k} }',
    "     Positions in inches from bottom-left of trim area. x and y must be within the trim bounds. y=0 is bottom, higher y moves up.",
    `   - assetSlots: Array of { id, kind: "background"|"photo"|"illustration"|"logo"|"icon", prompt (detailed AI image generation prompt), providerHint: "openai"|"gemini", x, y, width, height, minimumDpi: ${input.productType === "poster" ? 200 : 300} }`,
    "     Position assets within trim area (full-bleed backgrounds may start at -0.125 and span trim + 0.25 in).",
    "   - styleDirection: string describing the visual approach",
    "",
    "2. designRationale: A paragraph explaining the design choices.",
    "",
    "3. assetPrompts: Array of { slotId, prompt (detailed, creative prompt for AI image generation), providerHint }",
    "",
    "IMPORTANT RULES:",
    `- EVERY text block MUST fit strictly inside ${profile.trimWidthIn} x ${profile.trimHeightIn} inches.`,
    "- For tri-fold brochures (11x8.5in): outside panels are 3.6875\" | 3.6875\" | 3.625\" (creases at x=3.6875 and x=7.375). NEVER let a text block cross a fold crease.",
    "- For door hangers (4.25x11in): keep top 2.0 inches clear for the die-cut doorknob hole (keep text y <= 8.6 in).",
    "- For body/contact/legal text under 12pt on light paper, use crisp single-plate K-only black ({ c: 0, m: 0, y: 0, k: 1 } or { c: 0, m: 0, y: 0, k: 0.85 }) to prevent 4-plate press misregistration.",
    "- Supported font families: instrument_sans, bricolage, plus_jakarta, playfair (serif), lora (serif), jetbrains_mono (monospace).",
    "- Background/photo asset slots sit behind text, whereas foreground slots (kind: 'logo', 'icon', 'illustration') must NEVER intersect any text block's [x, x + width] box.",
    "- Keep text at least 0.25 inches inside every trim edge. Text y is the FIRST LINE BASELINE, not the top edge.",
    "- CMYK values must be between 0 and 1.",
    "",
    "Return ONLY valid JSON. No markdown wrapping, no explanation outside the JSON."
  );

  return parts.join("\n");
}

async function resolveForegroundArtworkOverlaps(result: DesignGenerationResult, initialError: unknown): Promise<boolean> {
  const foregroundKinds = new Set(["logo", "icon", "illustration", "qr"]);
  let currentError = initialError;
  const maxSteps = result.layoutSpec.assetSlots.filter((s) => foregroundKinds.has(s.kind)).length + 1;

  for (let step = 0; step < maxSteps; step += 1) {
    const message = currentError instanceof Error ? currentError.message : "";
    const match = message.match(/^Artwork "([^"]+)" overlaps text block "([^"]+)"/);
    if (!match) {
      return false;
    }
    const [, assetId, textId] = match;
    const collidingAsset = result.layoutSpec.assetSlots.find((s) => s.id === assetId && foregroundKinds.has(s.kind));
    if (!collidingAsset) {
      return false;
    }

    const collidingText = result.layoutSpec.textBlocks.find((b) => b.id === textId);
    if (collidingText && collidingAsset.x - collidingText.x >= 0.85) {
      const narrowedWidth = Number((collidingAsset.x - collidingText.x - 0.08).toFixed(3));
      const candidateSpec: LayoutSpec = {
        ...result.layoutSpec,
        textBlocks: result.layoutSpec.textBlocks.map((b) =>
          b.id === textId ? { ...b, width: narrowedWidth } : b
        )
      };
      try {
        await validatePrintableText(candidateSpec);
        result.layoutSpec = candidateSpec;
        return true;
      } catch {
        // Fall through to dropping colliding decorative mark.
      }
    }

    result.layoutSpec = {
      ...result.layoutSpec,
      assetSlots: result.layoutSpec.assetSlots.filter((s) => s.id !== assetId)
    };
    result.assetPrompts = result.assetPrompts.filter((p) => p.slotId !== assetId);

    try {
      await validatePrintableText(result.layoutSpec);
      return true;
    } catch (nextError) {
      currentError = nextError;
    }
  }

  return false;
}

export async function generateDesignSpecWithOpenAI(
  input: DesignGenerationInput
): Promise<DesignGenerationResult> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  const client = new OpenAI({ apiKey });
  const prompt = buildDesignSpecPrompt(input);
  const visionImages = (input.referenceImages ?? []).slice(0, 4);

  const userContent: OpenAI.Chat.Completions.ChatCompletionContentPart[] | string =
    visionImages.length > 0
      ? [
          { type: "text", text: prompt },
          ...visionImages.map((img) => ({
            type: "image_url" as const,
            image_url: { url: `data:${img.mimeType};base64,${img.base64}` }
          }))
        ]
      : prompt;

  const response = await client.chat.completions.create({
    model: process.env.OPENAI_DESIGN_MODEL || "gpt-4.1",
    messages: [
      {
        role: "system",
        content:
          "You are a master print designer who creates print-ready layout specifications. You output only valid JSON with precise measurements. Your designs are creative, professional, and production-ready."
      },
      { role: "user", content: userContent }
    ],
    response_format: { type: "json_object" },
    temperature: 0.8,
    max_tokens: 4000
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("OpenAI returned empty design spec");
  }

  return sanitizeRawDesignResult(JSON.parse(content) as DesignGenerationResult, input.productType);
}

export async function generateDesignSpecWithGemini(
  input: DesignGenerationInput
): Promise<DesignGenerationResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const client = new GoogleGenAI({ apiKey });
  const prompt = buildDesignSpecPrompt(input);
  const visionImages = (input.referenceImages ?? []).slice(0, 4);
  const contents =
    visionImages.length > 0
      ? [
          prompt,
          ...visionImages.map((img) => ({
            inlineData: {
              mimeType: img.mimeType,
              data: img.base64
            }
          }))
        ]
      : prompt;

  const response = await client.models.generateContent({
    model: process.env.GEMINI_DESIGN_MODEL || "gemini-2.5-flash",
    contents,
    config: {
      responseMimeType: "application/json",
      temperature: 0.8,
      maxOutputTokens: 4000
    }
  });

  const text = response.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Gemini returned empty design spec");
  }

  return sanitizeRawDesignResult(JSON.parse(text) as DesignGenerationResult, input.productType);
}

export async function generateDesignSpec(
  input: DesignGenerationInput
): Promise<DesignGenerationResult> {
  let request = input;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const result = await generateWithAvailableProvider(request);
    try {
      result.layoutSpec = layoutSpecSchema.parse(result.layoutSpec);
      if (result.layoutSpec.productType !== input.productType) {
        throw new Error("The layout must use the requested product dimensions.");
      }
      result.layoutSpec.printProfile = input.printProfile ?? "USWebCoatedSWOP";
      result.layoutSpec.pdfxLevel = input.pdfxLevel ?? "PDF/X-1a:2001";
      result.layoutSpec.cropMarks = input.cropMarks !== false;
      if (typeof input.accentBar === "boolean") {
        result.layoutSpec.accentBar = input.accentBar;
      }
      // A text-only brief must not acquire paid decorative images downstream.
      if (input.enhancedBrief.assetSuggestions.length === 0) {
        result.layoutSpec.assetSlots = [];
        result.assetPrompts = [];
      }
      if (input.sides === 2 && !result.layoutSpec.backPage) {
        result.layoutSpec.backPage = deriveBackPageForSpec(
          result.layoutSpec,
          input.enhancedBrief.brandName.toUpperCase(),
          input.enhancedBrief.suggestedContent.contactInfo
        );
      }
      await validatePrintableText(result.layoutSpec);
      return result;
    } catch (error) {
      if (attempt === 1) {
        if (await resolveForegroundArtworkOverlaps(result, error)) {
          return result;
        }
        throw error;
      }
      request = {
        ...input,
        previousLayout: result.layoutSpec,
        layoutFeedback: error instanceof Error ? error.message : "The layout failed print geometry validation."
      };
    }
  }
  throw new Error("The layout could not be made printable.");
}

async function generateWithAvailableProvider(input: DesignGenerationInput): Promise<DesignGenerationResult> {
  if (process.env.OPENAI_API_KEY) {
    try {
      return await generateDesignSpecWithOpenAI(input);
    } catch (error) {
      console.warn("OpenAI design spec generation failed, trying Gemini", { error: describeServerError(error) });
    }
  }

  if (process.env.GEMINI_API_KEY) {
    return await generateDesignSpecWithGemini(input);
  }

  throw new Error("No AI provider configured.");
}
