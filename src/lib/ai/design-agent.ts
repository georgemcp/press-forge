import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";
import {
  assetSlotSchema,
  cmykColorSchema,
  layoutSpecSchema,
  textBlockSchema,
  type AssetSlot,
  type CmykColor,
  type LayoutSpec,
  type TextBlock
} from "@/lib/print/layout-spec";
import { validatePrintableText } from "@/lib/print/pdf-export";
import type { BriefEnhancementResult } from "./brief-enhancer";
import { describeServerError } from "@/lib/security/server-error";

export interface DesignChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface DesignChatContext {
  brief: string;
  enhancedBrief?: BriefEnhancementResult;
  currentSpec?: LayoutSpec;
  designRationale?: string;
  iteration: number;
  productType: string;
}

export interface DesignChatResponse {
  message: string;
  specChanges?: Partial<LayoutSpec>;
  newAssetSlots?: LayoutSpec["assetSlots"];
  newTextBlocks?: LayoutSpec["textBlocks"];
  newStyleDirection?: string;
  suggestedAction?: "regenerate" | "tweak" | "approve";
}

const VALID_ROLES = new Set<TextBlock["role"]>(["brand", "headline", "subhead", "body", "contact", "legal"]);
const VALID_WEIGHTS = new Set<TextBlock["weight"]>(["regular", "medium", "bold"]);
const VALID_ASSET_KINDS = new Set<AssetSlot["kind"]>(["background", "photo", "illustration", "logo", "icon"]);

function clampUnit(value: unknown, fallback = 0) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return fallback;
  }
  return Math.max(0, Math.min(1, num));
}

function normalizeCmyk(raw: unknown, fallback: CmykColor): CmykColor {
  if (!raw || typeof raw !== "object") {
    return fallback;
  }
  const obj = raw as Record<string, unknown>;
  const parsed = cmykColorSchema.safeParse({
    c: clampUnit(obj.c, fallback.c),
    m: clampUnit(obj.m, fallback.m),
    y: clampUnit(obj.y, fallback.y),
    k: clampUnit(obj.k, fallback.k)
  });
  return parsed.success ? parsed.data : fallback;
}

function isCompleteTextBlockCandidate(raw: Record<string, unknown>) {
  return (
    typeof raw.id === "string" &&
    typeof raw.role === "string" &&
    typeof raw.content === "string" &&
    typeof raw.x === "number" &&
    typeof raw.y === "number" &&
    typeof raw.width === "number" &&
    typeof raw.fontSize === "number" &&
    typeof raw.weight === "string" &&
    typeof raw.color === "object" &&
    raw.color !== null
  );
}

function normalizeTextBlocksCandidate(
  rawBlocks: unknown,
  currentSpec?: LayoutSpec
): TextBlock[] | undefined {
  if (!Array.isArray(rawBlocks) || rawBlocks.length === 0) {
    return undefined;
  }
  const existingBlocks = currentSpec?.textBlocks ?? [];
  const defaultInk: CmykColor = currentSpec?.palette.ink ?? { c: 0.78, m: 0.6, y: 0.44, k: 0.82 };
  const objectEntries = rawBlocks.filter(
    (entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === "object")
  );
  if (objectEntries.length === 0) {
    return undefined;
  }

  const isPartialPatch =
    existingBlocks.length > 0 && objectEntries.some((entry) => !isCompleteTextBlockCandidate(entry));

  const mergeEntry = (entry: Record<string, unknown>, index: number): TextBlock | undefined => {
    const id = typeof entry.id === "string" && entry.id.trim() ? entry.id.trim() : undefined;
    const roleHint =
      typeof entry.role === "string" && VALID_ROLES.has(entry.role as TextBlock["role"])
        ? (entry.role as TextBlock["role"])
        : undefined;
    const base =
      (id ? existingBlocks.find((b) => b.id === id) : undefined) ??
      (isPartialPatch && roleHint ? existingBlocks.find((b) => b.role === roleHint) : undefined) ??
      (isPartialPatch ? existingBlocks[index] : undefined);

    const candidate = {
      id: id ?? base?.id ?? `text-${index + 1}`,
      role: roleHint ?? base?.role ?? "body",
      content:
        typeof entry.content === "string" && entry.content.trim().length > 0
          ? entry.content
          : base?.content ?? "",
      x: typeof entry.x === "number" && Number.isFinite(entry.x) ? entry.x : base?.x ?? 0.25,
      y: typeof entry.y === "number" && Number.isFinite(entry.y) ? entry.y : base?.y ?? 1,
      width: typeof entry.width === "number" && Number.isFinite(entry.width) ? entry.width : base?.width ?? 2.5,
      fontSize:
        typeof entry.fontSize === "number" && Number.isFinite(entry.fontSize)
          ? entry.fontSize
          : base?.fontSize ?? 12,
      weight:
        typeof entry.weight === "string" && VALID_WEIGHTS.has(entry.weight as TextBlock["weight"])
          ? (entry.weight as TextBlock["weight"])
          : base?.weight ?? "regular",
      color: normalizeCmyk(entry.color, base?.color ?? defaultInk)
    };
    const parsed = textBlockSchema.safeParse(candidate);
    return parsed.success ? parsed.data : base;
  };

  if (isPartialPatch) {
    const patchesById = new Map<string, TextBlock>();
    const appended: TextBlock[] = [];
    objectEntries.forEach((entry, index) => {
      const merged = mergeEntry(entry, index);
      if (!merged) {
        return;
      }
      if (existingBlocks.some((b) => b.id === merged.id)) {
        patchesById.set(merged.id, merged);
      } else {
        appended.push(merged);
      }
    });
    const combined = [
      ...existingBlocks.map((block) => patchesById.get(block.id) ?? block),
      ...appended
    ];
    return combined.length > 0 ? combined : undefined;
  }

  const fullList = objectEntries
    .map((entry, index) => mergeEntry(entry, index))
    .filter((block): block is TextBlock => Boolean(block));
  return fullList.length > 0 ? fullList : undefined;
}

function normalizeAssetSlotsCandidate(
  rawSlots: unknown,
  currentSpec?: LayoutSpec
): AssetSlot[] | undefined {
  if (!Array.isArray(rawSlots)) {
    return undefined;
  }
  if (rawSlots.length === 0) {
    return [];
  }
  const existingSlots = currentSpec?.assetSlots ?? [];
  const objectEntries = rawSlots.filter(
    (entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === "object")
  );
  if (objectEntries.length === 0) {
    return undefined;
  }

  const normalized = objectEntries
    .map((entry, index) => {
      const id = typeof entry.id === "string" && entry.id.trim() ? entry.id.trim() : undefined;
      const base = id ? existingSlots.find((s) => s.id === id) : undefined;
      const kind: AssetSlot["kind"] =
        typeof entry.kind === "string" && VALID_ASSET_KINDS.has(entry.kind as AssetSlot["kind"])
          ? (entry.kind as AssetSlot["kind"])
          : base?.kind ?? "background";
      const providerHint: AssetSlot["providerHint"] =
        entry.providerHint === "openai" || entry.providerHint === "gemini" || entry.providerHint === "deterministic"
          ? entry.providerHint
          : base?.providerHint ?? (kind === "background" || kind === "photo" ? "gemini" : "openai");
      const candidate = {
        id: id ?? base?.id ?? `asset-${index + 1}`,
        kind,
        prompt:
          typeof entry.prompt === "string" && entry.prompt.trim().length >= 8
            ? entry.prompt.trim()
            : base?.prompt ?? "Subtle warm paper texture print background, clean commercial prepress aesthetic",
        providerHint,
        x: typeof entry.x === "number" && Number.isFinite(entry.x) ? entry.x : base?.x ?? 0,
        y: typeof entry.y === "number" && Number.isFinite(entry.y) ? entry.y : base?.y ?? 0,
        width: typeof entry.width === "number" && Number.isFinite(entry.width) ? entry.width : base?.width ?? 1,
        height: typeof entry.height === "number" && Number.isFinite(entry.height) ? entry.height : base?.height ?? 1,
        minimumDpi:
          typeof entry.minimumDpi === "number" && entry.minimumDpi >= 300
            ? Math.min(1200, Math.round(entry.minimumDpi))
            : base?.minimumDpi ?? 300
      };
      const parsed = assetSlotSchema.safeParse(candidate);
      return parsed.success ? parsed.data : base;
    })
    .filter((slot): slot is AssetSlot => Boolean(slot));

  return normalized;
}

export async function normalizeDesignChatResponse(
  rawInput: unknown,
  currentSpec?: LayoutSpec
): Promise<DesignChatResponse> {
  const raw = rawInput && typeof rawInput === "object" ? (rawInput as Record<string, unknown>) : {};
  const message =
    typeof raw.message === "string" && raw.message.trim().length > 0
      ? raw.message.trim().slice(0, 4000)
      : "Updated your layout settings based on your feedback.";

  const rawSpecChanges =
    raw.specChanges && typeof raw.specChanges === "object" && !Array.isArray(raw.specChanges)
      ? (raw.specChanges as Record<string, unknown>)
      : undefined;

  let newTextBlocks = normalizeTextBlocksCandidate(
    raw.newTextBlocks ?? rawSpecChanges?.textBlocks,
    currentSpec
  );
  let newAssetSlots = normalizeAssetSlotsCandidate(
    raw.newAssetSlots ?? rawSpecChanges?.assetSlots,
    currentSpec
  );

  const rawStyleDirection =
    typeof raw.newStyleDirection === "string" && raw.newStyleDirection.trim()
      ? raw.newStyleDirection.trim().slice(0, 2000)
      : typeof rawSpecChanges?.styleDirection === "string" && rawSpecChanges.styleDirection.trim()
        ? rawSpecChanges.styleDirection.trim().slice(0, 2000)
        : undefined;

  const cleanSpecChanges: Partial<LayoutSpec> = {};
  if (rawSpecChanges) {
    if (typeof rawSpecChanges.cropMarks === "boolean") {
      cleanSpecChanges.cropMarks = rawSpecChanges.cropMarks;
    }
    if (
      rawSpecChanges.printProfile === "USWebCoatedSWOP" ||
      rawSpecChanges.printProfile === "GRACoL2013" ||
      rawSpecChanges.printProfile === "FOGRA39"
    ) {
      cleanSpecChanges.printProfile = rawSpecChanges.printProfile;
    }
    if (rawSpecChanges.pdfxLevel === "PDF/X-1a:2001" || rawSpecChanges.pdfxLevel === "PDF/X-4") {
      cleanSpecChanges.pdfxLevel = rawSpecChanges.pdfxLevel;
    }
    if (rawSpecChanges.palette && typeof rawSpecChanges.palette === "object") {
      const pal = rawSpecChanges.palette as Record<string, unknown>;
      const basePal = currentSpec?.palette ?? {
        paper: { c: 0.02, m: 0.01, y: 0.03, k: 0 },
        ink: { c: 0.78, m: 0.6, y: 0.44, k: 0.82 },
        accent: { c: 0.72, m: 0.18, y: 0.34, k: 0.06 }
      };
      cleanSpecChanges.palette = {
        paper: normalizeCmyk(pal.paper, basePal.paper),
        ink: normalizeCmyk(pal.ink, basePal.ink),
        accent: normalizeCmyk(pal.accent, basePal.accent)
      };
    }
  }
  if (rawStyleDirection) {
    cleanSpecChanges.styleDirection = rawStyleDirection;
  }

  // Ensure proposed layout changes remain printable before returning them to the workspace.
  if (currentSpec && (newTextBlocks || newAssetSlots)) {
    const candidateSpec: LayoutSpec = {
      ...currentSpec,
      ...cleanSpecChanges,
      ...(newTextBlocks ? { textBlocks: newTextBlocks } : {}),
      ...(newAssetSlots ? { assetSlots: newAssetSlots } : {})
    };
    try {
      await validatePrintableText(candidateSpec);
    } catch {
      // Fall back to applying copy/weight/color edits at the original proven coordinates if geometry overflowed.
      if (newTextBlocks) {
        const safeBlocks = currentSpec.textBlocks.map((orig) => {
          const patch = newTextBlocks?.find((b) => b.id === orig.id);
          if (!patch) {
            return orig;
          }
          return {
            ...orig,
            content: patch.content,
            weight: patch.weight,
            color: patch.color
          };
        });
        try {
          await validatePrintableText({
            ...currentSpec,
            ...cleanSpecChanges,
            textBlocks: safeBlocks
          });
          newTextBlocks = safeBlocks;
          newAssetSlots = undefined;
        } catch {
          newTextBlocks = undefined;
          newAssetSlots = undefined;
        }
      } else {
        newAssetSlots = undefined;
      }
    }
  }

  if (newTextBlocks) {
    cleanSpecChanges.textBlocks = newTextBlocks;
  }
  if (newAssetSlots) {
    cleanSpecChanges.assetSlots = newAssetSlots;
  }

  const parsedPartial = layoutSpecSchema.partial().safeParse(cleanSpecChanges);
  const validSpecChanges =
    parsedPartial.success && Object.keys(parsedPartial.data).length > 0 ? parsedPartial.data : undefined;

  const suggestedAction =
    raw.suggestedAction === "regenerate" || raw.suggestedAction === "tweak" || raw.suggestedAction === "approve"
      ? raw.suggestedAction
      : undefined;

  return {
    message,
    ...(validSpecChanges ? { specChanges: validSpecChanges } : {}),
    ...(newAssetSlots ? { newAssetSlots } : {}),
    ...(newTextBlocks ? { newTextBlocks } : {}),
    ...(rawStyleDirection ? { newStyleDirection: rawStyleDirection } : {}),
    ...(suggestedAction ? { suggestedAction } : {})
  };
}

function buildChatSystemPrompt(context: DesignChatContext): string {
  const parts = [
    "You are a master print designer helping a client refine their print design. You work with precise layout specifications and can make specific, actionable changes.",
    "",
    "=== CURRENT DESIGN CONTEXT ===",
    `Product: ${context.productType}`,
    `Brief: ${context.brief}`,
    `Iteration: ${context.iteration}`,
  ];

  if (context.enhancedBrief) {
    parts.push(
      `Brand: ${context.enhancedBrief.brandName}`,
      `Style: ${context.enhancedBrief.styleDirection}`,
      `Palette: ${context.enhancedBrief.colorPalette.name}`
    );
  }

  if (context.currentSpec) {
    parts.push(
      "",
      "=== CURRENT LAYOUT JSON ===",
      `Style: ${context.currentSpec.styleDirection}`,
      `Palette: ${JSON.stringify(context.currentSpec.palette)}`,
      `Current textBlocks JSON: ${JSON.stringify(context.currentSpec.textBlocks)}`,
      `Current assetSlots JSON: ${JSON.stringify(context.currentSpec.assetSlots)}`
    );
  }

  if (context.designRationale) {
    parts.push("", `Design Rationale: ${context.designRationale}`);
  }

  parts.push(
    "",
    "=== YOUR ROLE ===",
    "The user will ask you to make changes to the design. You can:",
    "1. Modify text block content, positions, sizes, weights, or CMYK colors",
    "2. Add, remove, or modify asset slots",
    "3. Change the palette, cropMarks, or style direction",
    "4. Suggest when to regenerate the full design",
    "",
    "When the user asks for a change, respond conversationally AND provide the technical changes in JSON format.",
    "",
    "Return a JSON object with:",
    '- message: Your conversational response to the user explaining what you changed (be specific and helpful).',
    '- specChanges: Optional partial LayoutSpec object (e.g. { palette: {...}, cropMarks: true, styleDirection: "..." }). Omit if unchanged; NEVER set to null.',
    '- newTextBlocks: Complete array of full TextBlock objects ({ id, role: "brand"|"headline"|"subhead"|"body"|"contact"|"legal", content, x, y, width, fontSize, weight: "regular"|"medium"|"bold", color: {c,m,y,k} }) if ANY text block changed; include all untouched textBlocks alongside modified ones. Omit if text did not change; NEVER set to null.',
    '- newAssetSlots: Complete array of full AssetSlot objects ({ id, kind: "background"|"photo"|"illustration"|"logo"|"icon", prompt, providerHint: "openai"|"gemini", x, y, width, height, minimumDpi: 300 }) if assets changed; omit if unchanged; NEVER set to null.',
    '- newStyleDirection: New style direction string if changed; omit if unchanged; NEVER set to null.',
    '- suggestedAction: "regenerate" if a full regeneration would help, "tweak" if small changes are enough, "approve" if the design looks good.',
    "",
    "IMPORTANT:",
    "- Keep text block positions at least 0.25 in inside trim bounds for the product type, and do not overlap text blocks or foreground logos/icons.",
    "- CMYK color values (c, m, y, k) must each be numbers between 0 and 1.",
    "- Position changes must be in inches from bottom-left.",
    "",
    "Return ONLY valid JSON. No markdown wrapping."
  );

  return parts.join("\n");
}

export async function chatWithOpenAI(
  messages: DesignChatMessage[],
  context: DesignChatContext
): Promise<DesignChatResponse> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  const client = new OpenAI({ apiKey });
  const systemPrompt = buildChatSystemPrompt(context);

  const response = await client.chat.completions.create({
    model: process.env.OPENAI_CHAT_MODEL || "gpt-4.1",
    messages: [
      { role: "system", content: systemPrompt },
      ...messages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
    max_tokens: 2500,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("OpenAI returned empty chat response");
  }

  return normalizeDesignChatResponse(JSON.parse(content), context.currentSpec);
}

export async function chatWithGemini(
  messages: DesignChatMessage[],
  context: DesignChatContext
): Promise<DesignChatResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const client = new GoogleGenAI({ apiKey });
  const systemPrompt = buildChatSystemPrompt(context);

  const conversationHistory = messages
    .map((m) => `${m.role}: ${m.content}`)
    .join("\n");

  const fullPrompt = `${systemPrompt}\n\n=== CONVERSATION ===\n${conversationHistory}\n\nRespond with the JSON changes as specified.`;

  const response = await client.models.generateContent({
    model: process.env.GEMINI_CHAT_MODEL || "gemini-2.5-flash",
    contents: fullPrompt,
    config: {
      responseMimeType: "application/json",
      temperature: 0.7,
      maxOutputTokens: 2500,
    },
  });

  const text = response.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Gemini returned empty chat response");
  }

  return normalizeDesignChatResponse(JSON.parse(text), context.currentSpec);
}

export async function designChat(
  messages: DesignChatMessage[],
  context: DesignChatContext
): Promise<DesignChatResponse> {
  if (process.env.OPENAI_API_KEY) {
    try {
      return await chatWithOpenAI(messages, context);
    } catch (error) {
      console.warn("OpenAI design chat failed, trying Gemini", { error: describeServerError(error) });
    }
  }

  if (process.env.GEMINI_API_KEY) {
    return await chatWithGemini(messages, context);
  }

  throw new Error("No AI provider configured.");
}
