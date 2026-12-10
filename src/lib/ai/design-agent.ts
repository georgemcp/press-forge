import fs from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, type PDFFont } from "pdf-lib";
import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";
import { PRODUCT_PROFILES, PRINT_FONT_FAMILY_IDS, getPageGeometry, inchesToPoints, type PrintFontFamilyId } from "@/lib/print/constants";
import {
  assetSlotSchema,
  cmykColorSchema,
  layoutSpecPatchSchema,
  textBlockSchema,
  type AssetSlot,
  type CmykColor,
  type LayoutSpec,
  type TextBlock
} from "@/lib/print/layout-spec";
import { validatePrintableText } from "@/lib/print/pdf-export";
import { wrapText } from "@/lib/print/text-layout";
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
const VALID_FONT_FAMILIES = new Set<PrintFontFamilyId>(PRINT_FONT_FAMILY_IDS);
const VALID_ALIGNS = new Set<NonNullable<TextBlock["align"]>>(["left", "center", "right"]);
const VALID_ASSET_KINDS = new Set<AssetSlot["kind"]>(["background", "photo", "illustration", "logo", "icon", "qr"]);
const FOREGROUND_ASSET_KINDS = new Set<AssetSlot["kind"]>(["logo", "icon", "illustration", "qr"]);

const REMOVE_TEXT_PATTERN = /\b(?:remove|delete|drop|hide|omit|clear)\b.*\b(?:tagline|subhead|body|contact|legal|line|block|text|copy)\b/i;
const REMOVE_ASSET_PATTERN = /\b(?:remove|delete|clear|drop|no|without)\b.*\b(?:asset|assets|image|images|art|artwork|background|logo|logos|icon|icons|photo|photos|illustration|illustrations)\b/i;

let cachedMeasurementFontsPromise:
  | Promise<{ regular: PDFFont; bold: PDFFont }>
  | undefined;

async function getMeasurementFonts(): Promise<{ regular: PDFFont; bold: PDFFont }> {
  if (!cachedMeasurementFontsPromise) {
    cachedMeasurementFontsPromise = (async () => {
      const doc = await PDFDocument.create();
      doc.registerFontkit(fontkit);
      const [regularBytes, boldBytes] = await Promise.all([
        fs.readFile(path.join(process.cwd(), "assets", "fonts", "InstrumentSans.ttf")),
        fs.readFile(path.join(process.cwd(), "assets", "fonts", "BricolageGrotesque.ttf"))
      ]);
      const [regular, bold] = await Promise.all([
        doc.embedFont(regularBytes, { subset: false }),
        doc.embedFont(boldBytes, { subset: false })
      ]);
      return { regular, bold };
    })().catch((error) => {
      cachedMeasurementFontsPromise = undefined;
      throw error;
    });
  }
  return cachedMeasurementFontsPromise;
}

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
  currentSpec?: LayoutSpec,
  latestUserPrompt = ""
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

  const userRequestedTextRemoval = REMOVE_TEXT_PATTERN.test(latestUserPrompt);
  const allEntriesMatchExisting =
    existingBlocks.length > 0 &&
    objectEntries.every((entry) => {
      const id = typeof entry.id === "string" ? entry.id.trim() : "";
      const role = typeof entry.role === "string" ? entry.role.trim() : "";
      return (
        (id && existingBlocks.some((b) => b.id === id)) ||
        (role && existingBlocks.some((b) => b.role === role))
      );
    });

  const isPartialPatch =
    existingBlocks.length > 0 &&
    (objectEntries.some((entry) => !isCompleteTextBlockCandidate(entry)) ||
      (objectEntries.length < existingBlocks.length &&
        allEntriesMatchExisting &&
        !userRequestedTextRemoval));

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
          ? Math.max(4, Math.min(240, entry.fontSize))
          : base?.fontSize ?? 12,
      weight:
        typeof entry.weight === "string" && VALID_WEIGHTS.has(entry.weight as TextBlock["weight"])
          ? (entry.weight as TextBlock["weight"])
          : base?.weight ?? "regular",
      ...(typeof entry.fontFamily === "string" && VALID_FONT_FAMILIES.has(entry.fontFamily as PrintFontFamilyId)
        ? { fontFamily: entry.fontFamily as PrintFontFamilyId }
        : base?.fontFamily
          ? { fontFamily: base.fontFamily }
          : {}),
      ...(typeof entry.italic === "boolean"
        ? { italic: entry.italic }
        : base?.italic !== undefined
          ? { italic: base.italic }
          : {}),
      ...(typeof entry.align === "string" && VALID_ALIGNS.has(entry.align as NonNullable<TextBlock["align"]>)
        ? { align: entry.align as NonNullable<TextBlock["align"]> }
        : base?.align
          ? { align: base.align }
          : {}),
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
  currentSpec?: LayoutSpec,
  latestUserPrompt = ""
): AssetSlot[] | undefined {
  if (!Array.isArray(rawSlots)) {
    return undefined;
  }
  const existingSlots = currentSpec?.assetSlots ?? [];
  const userRequestedAssetRemoval = REMOVE_ASSET_PATTERN.test(latestUserPrompt);

  if (rawSlots.length === 0) {
    return userRequestedAssetRemoval && existingSlots.length > 0 ? [] : undefined;
  }

  const objectEntries = rawSlots.filter(
    (entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === "object")
  );
  if (objectEntries.length === 0) {
    return undefined;
  }

  const normalized = objectEntries
    .map((entry, index) => {
      const id = typeof entry.id === "string" && entry.id.trim() ? entry.id.trim() : undefined;
      const kindHint =
        typeof entry.kind === "string" && VALID_ASSET_KINDS.has(entry.kind as AssetSlot["kind"])
          ? (entry.kind as AssetSlot["kind"])
          : undefined;
      const base =
        (id ? existingSlots.find((s) => s.id === id) : undefined) ??
        (kindHint === "background" ? existingSlots.find((s) => s.kind === "background") : undefined);
      const kind: AssetSlot["kind"] = kindHint ?? base?.kind ?? "background";
      const providerHint: AssetSlot["providerHint"] =
        entry.providerHint === "openai" ||
        entry.providerHint === "gemini" ||
        entry.providerHint === "deterministic" ||
        entry.providerHint === "upload" ||
        entry.providerHint === "vector"
          ? entry.providerHint
          : base?.providerHint ??
            (kind === "qr" ? "vector" : kind === "background" || kind === "photo" ? "gemini" : "openai");
      const profile = currentSpec ? PRODUCT_PROFILES[currentSpec.productType] : undefined;
      const defaultW = kind === "background" ? (profile?.trimWidthIn ?? 3.5) : kind === "qr" ? 0.65 : 0.36;
      const defaultH = kind === "background" ? (profile?.trimHeightIn ?? 2) : kind === "qr" ? 0.65 : 0.36;
      const minFloor = currentSpec?.productType === "poster" ? 200 : 300;
      const candidate = {
        id: id ?? base?.id ?? `asset-${index + 1}`,
        kind,
        prompt:
          typeof entry.prompt === "string" && entry.prompt.trim().length >= 4
            ? entry.prompt.trim()
            : base?.prompt ?? "Subtle warm paper texture print background, clean commercial prepress aesthetic",
        providerHint,
        ...(typeof entry.sourceUploadId === "string" ? { sourceUploadId: entry.sourceUploadId } : base?.sourceUploadId ? { sourceUploadId: base.sourceUploadId } : {}),
        ...(typeof entry.sourceUploadUrl === "string" ? { sourceUploadUrl: entry.sourceUploadUrl } : base?.sourceUploadUrl ? { sourceUploadUrl: base.sourceUploadUrl } : {}),
        ...(typeof entry.qrPayload === "string" && entry.qrPayload.trim() ? { qrPayload: entry.qrPayload.trim() } : base?.qrPayload ? { qrPayload: base.qrPayload } : {}),
        x: typeof entry.x === "number" && Number.isFinite(entry.x) ? entry.x : base?.x ?? 0,
        y: typeof entry.y === "number" && Number.isFinite(entry.y) ? entry.y : base?.y ?? 0,
        width:
          typeof entry.width === "number" && Number.isFinite(entry.width) && entry.width > 0
            ? entry.width
            : base?.width ?? defaultW,
        height:
          typeof entry.height === "number" && Number.isFinite(entry.height) && entry.height > 0
            ? entry.height
            : base?.height ?? defaultH,
        minimumDpi:
          typeof entry.minimumDpi === "number" && entry.minimumDpi >= minFloor
            ? Math.min(1200, Math.round(entry.minimumDpi))
            : base?.minimumDpi ?? minFloor
      };
      const parsed = assetSlotSchema.safeParse(candidate);
      return parsed.success ? parsed.data : base;
    })
    .filter((slot): slot is AssetSlot => Boolean(slot));

  if (normalized.length === 0) {
    return undefined;
  }

  // If the AI emitted only a partial slot patch/addition (e.g. adding a corner logo/icon or updating 1 slot)
  // without repeating existing non-colliding slots and the user did not ask to remove artwork, merge by id.
  const shouldMergeWithExisting =
    existingSlots.length > 0 &&
    !userRequestedAssetRemoval &&
    (normalized.length < existingSlots.length ||
      (existingSlots.some((s) => s.kind === "background") && !normalized.some((s) => s.kind === "background")));

  if (shouldMergeWithExisting) {
    const byId = new Map<string, AssetSlot>();
    for (const slot of existingSlots) {
      byId.set(slot.id, slot);
    }
    for (const patch of normalized) {
      if (
        patch.kind === "background" &&
        !byId.has(patch.id) &&
        existingSlots.some((s) => s.kind === "background")
      ) {
        const existingBg = existingSlots.find((s) => s.kind === "background")!;
        byId.set(existingBg.id, { ...patch, id: existingBg.id });
      } else {
        byId.set(patch.id, patch);
      }
    }
    return [...byId.values()].slice(0, 8);
  }

  return normalized.slice(0, 8);
}

interface ReflowOutcome {
  textBlocks: TextBlock[];
  assetSlots: AssetSlot[];
  clampedFontSizes: boolean;
  droppedForegroundMark: boolean;
}

async function reflowTextBlocksAndAssets(
  spec: LayoutSpec,
  requestedBlocks: TextBlock[],
  requestedAssets: AssetSlot[]
): Promise<ReflowOutcome | undefined> {
  const fonts = await getMeasurementFonts();
  const geometry = getPageGeometry(spec.productType);
  const profile = PRODUCT_PROFILES[spec.productType];
  const trimWIn = profile.trimWidthIn;
  const trimHIn = profile.trimHeightIn;
  const safeIn = Math.min(profile.safeMarginIn, 0.25);
  const rightAccentClearanceIn = spec.accentBar ? 0.34 : safeIn;

  // Separate background/photo slots (never collide with text) from foreground marks (logo/icon/illustration).
  const backgroundSlots = requestedAssets.filter((s) => !FOREGROUND_ASSET_KINDS.has(s.kind));
  let foregroundSlots = requestedAssets
    .filter((s) => FOREGROUND_ASSET_KINDS.has(s.kind))
    .map((slot) => {
      const maxMarkSize = Math.min(0.42, trimHIn * 0.22, trimWIn * 0.16);
      const w = Math.max(0.18, Math.min(slot.width, maxMarkSize));
      const h = Math.max(0.18, Math.min(slot.height, maxMarkSize));
      // Place foreground marks neatly in the top-right safe corner clear of the right accent bar.
      const x = Number(Math.max(safeIn, trimWIn - rightAccentClearanceIn - w - 0.04).toFixed(3));
      const y = Number(Math.max(safeIn, trimHIn - safeIn - h).toFixed(3));
      return { ...slot, x, y, width: Number(w.toFixed(3)), height: Number(h.toFixed(3)) };
    });

  // Sort blocks top-to-bottom by their requested baseline y (preserving array order on ties).
  const indexed = requestedBlocks.map((block, idx) => ({ block: { ...block }, idx }));
  indexed.sort((a, b) => (b.block.y !== a.block.y ? b.block.y - a.block.y : a.idx - b.idx));

  const attemptPack = (withForeground: boolean): { blocks: TextBlock[]; clamped: boolean } | undefined => {
    const activeFg = withForeground ? foregroundSlots : [];
    const minLeftMarkX =
      activeFg.length > 0 ? Math.min(...activeFg.map((s) => s.x)) : undefined;
    const minMarkBottomIn =
      activeFg.length > 0 ? Math.min(...activeFg.map((s) => s.y)) : undefined;
    const maxMarkTopIn =
      activeFg.length > 0 ? Math.max(...activeFg.map((s) => s.y + s.height)) : undefined;

    const working = indexed.map(({ block, idx }) => {
      const x = Number(Math.max(safeIn, Math.min(block.x, trimWIn - 0.9)).toFixed(3));
      const fullAvailWidth = Math.max(0.55, trimWIn - rightAccentClearanceIn - x);
      return {
        origIdx: idx,
        origFontSize: block.fontSize,
        block: {
          ...block,
          x,
          width: Number(Math.max(0.55, Math.min(block.width, fullAvailWidth)).toFixed(3)),
          fontSize: Math.max(5.5, Math.min(block.fontSize, trimHIn * 28))
        },
        fullAvailWidth
      };
    });

    const marginPt = Math.min(inchesToPoints(safeIn), 14);
    const usableTopPt = geometry.trim.height - marginPt;
    const usableBottomPt = marginPt;
    const minGapPt = working.length > 4 ? 3 : 4.5;

    const measureStack = () => {
      let cursorTopPt = usableTopPt;
      const placements: Array<{
        yIn: number;
        widthIn: number;
        topPt: number;
        bottomPt: number;
      }> = [];

      for (let i = 0; i < working.length; i += 1) {
        const item = working[i];
        const font = item.block.weight === "regular" ? fonts.regular : fonts.bold;
        const estTopIn = cursorTopPt / 72;
        const estBottomIn = (cursorTopPt - item.block.fontSize * 2.4) / 72;
        const overlapsFgBand =
          minLeftMarkX !== undefined &&
          minMarkBottomIn !== undefined &&
          maxMarkTopIn !== undefined &&
          estTopIn > minMarkBottomIn - 0.06 &&
          estBottomIn < maxMarkTopIn + 0.06;

        let widthIn = item.fullAvailWidth;
        if (overlapsFgBand && minLeftMarkX !== undefined) {
          const narrowed = minLeftMarkX - item.block.x - 0.08;
          if (narrowed < 0.75) {
            return undefined;
          }
          widthIn = Math.min(item.block.width, narrowed);
        } else {
          widthIn = Math.min(Math.max(item.block.width, item.fullAvailWidth * 0.82), item.fullAvailWidth);
        }

        const widthPt = Math.min(inchesToPoints(widthIn), geometry.trim.width - inchesToPoints(item.block.x));
        let lines: string[];
        try {
          lines = wrapText(item.block.content, widthPt, (t) => font.widthOfTextAtSize(t, item.block.fontSize));
        } catch {
          return undefined;
        }
        const lineHeight = item.block.fontSize * 1.22;
        const ascent = font.heightAtSize(item.block.fontSize, { descender: false });
        const descent = font.heightAtSize(item.block.fontSize) - ascent;
        const baselinePt = cursorTopPt - ascent;
        const bottomPt = baselinePt - (lines.length - 1) * lineHeight - descent;

        // Re-check foreground band with exact [bottomPt, cursorTopPt]
        if (
          minLeftMarkX !== undefined &&
          minMarkBottomIn !== undefined &&
          maxMarkTopIn !== undefined &&
          cursorTopPt > inchesToPoints(minMarkBottomIn) - 2 &&
          bottomPt < inchesToPoints(maxMarkTopIn) + 2 &&
          inchesToPoints(item.block.x + widthIn) >= inchesToPoints(minLeftMarkX) - 1
        ) {
          const strictNarrowIn = minLeftMarkX - item.block.x - 0.08;
          if (strictNarrowIn < 0.75) {
            return undefined;
          }
          widthIn = strictNarrowIn;
          const strictWidthPt = inchesToPoints(widthIn);
          try {
            lines = wrapText(item.block.content, strictWidthPt, (t) =>
              font.widthOfTextAtSize(t, item.block.fontSize)
            );
          } catch {
            return undefined;
          }
          const strictBottomPt = baselinePt - (lines.length - 1) * lineHeight - descent;
          placements.push({
            yIn: Number((baselinePt / 72).toFixed(3)),
            widthIn: Number(widthIn.toFixed(3)),
            topPt: cursorTopPt,
            bottomPt: strictBottomPt
          });
          cursorTopPt = strictBottomPt - minGapPt;
        } else {
          placements.push({
            yIn: Number((baselinePt / 72).toFixed(3)),
            widthIn: Number(widthIn.toFixed(3)),
            topPt: cursorTopPt,
            bottomPt
          });
          cursorTopPt = bottomPt - minGapPt;
        }
      }

      const lastBottom = placements[placements.length - 1]?.bottomPt ?? usableBottomPt;
      return { placements, fits: lastBottom >= usableBottomPt };
    };

    for (let iter = 0; iter < 36; iter += 1) {
      const measured = measureStack();
      if (measured?.fits) {
        let clamped = false;
        const restoredOrder = working
          .map((item, idx) => {
            if (item.origFontSize - item.block.fontSize >= 1.5) {
              clamped = true;
            }
            return {
              origIdx: item.origIdx,
              block: {
                ...item.block,
                y: measured.placements[idx].yIn,
                width: measured.placements[idx].widthIn,
                fontSize: Number(item.block.fontSize.toFixed(1))
              }
            };
          })
          .sort((a, b) => a.origIdx - b.origIdx)
          .map((item) => item.block);
        return { blocks: restoredOrder, clamped };
      }

      // Reduce the largest font size(s) proportionally first so extreme requests (e.g. 48pt on a 2in card)
      // scale down smoothly while small contact/legal copy stays legible.
      const maxFont = Math.max(...working.map((w) => w.block.fontSize));
      if (maxFont <= 5.6) {
        break;
      }
      const threshold = Math.max(5.6, maxFont * 0.72);
      for (const item of working) {
        if (item.block.fontSize >= threshold) {
          item.block.fontSize = Math.max(5.5, item.block.fontSize * 0.86);
        } else if (maxFont <= 10 && item.block.fontSize > 5.5) {
          item.block.fontSize = Math.max(5.5, item.block.fontSize * 0.92);
        }
      }
    }

    return undefined;
  };

  if (foregroundSlots.length > 0) {
    const packedWithFg = attemptPack(true);
    if (packedWithFg) {
      const combinedAssets = [...backgroundSlots, ...foregroundSlots];
      try {
        await validatePrintableText({
          ...spec,
          textBlocks: packedWithFg.blocks,
          assetSlots: combinedAssets
        });
        return {
          textBlocks: packedWithFg.blocks,
          assetSlots: combinedAssets,
          clampedFontSizes: packedWithFg.clamped,
          droppedForegroundMark: false
        };
      } catch {
        // Fall through to packing without colliding foreground marks while keeping background/photo art.
      }
    }
  }

  const hadForeground = foregroundSlots.length > 0;
  foregroundSlots = [];
  const packedTextOnly = attemptPack(false);
  if (packedTextOnly) {
    try {
      await validatePrintableText({
        ...spec,
        textBlocks: packedTextOnly.blocks,
        assetSlots: backgroundSlots
      });
      return {
        textBlocks: packedTextOnly.blocks,
        assetSlots: backgroundSlots,
        clampedFontSizes: packedTextOnly.clamped,
        droppedForegroundMark: hadForeground
      };
    } catch {
      return undefined;
    }
  }

  return undefined;
}

export async function normalizeDesignChatResponse(
  rawInput: unknown,
  currentSpec?: LayoutSpec,
  latestUserPrompt = ""
): Promise<DesignChatResponse> {
  const raw = rawInput && typeof rawInput === "object" ? (rawInput as Record<string, unknown>) : {};
  let message =
    typeof raw.message === "string" && raw.message.trim().length > 0
      ? raw.message.trim().slice(0, 4000)
      : "Updated your layout settings based on your feedback.";

  const rawSpecChanges =
    raw.specChanges && typeof raw.specChanges === "object" && !Array.isArray(raw.specChanges)
      ? (raw.specChanges as Record<string, unknown>)
      : undefined;

  let newTextBlocks = normalizeTextBlocksCandidate(
    raw.newTextBlocks ?? rawSpecChanges?.textBlocks,
    currentSpec,
    latestUserPrompt
  );
  let newAssetSlots = normalizeAssetSlotsCandidate(
    raw.newAssetSlots ?? rawSpecChanges?.assetSlots,
    currentSpec,
    latestUserPrompt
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
    if (typeof rawSpecChanges.accentBar === "boolean") {
      cleanSpecChanges.accentBar = rawSpecChanges.accentBar;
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
    const effectiveBlocks = newTextBlocks ?? currentSpec.textBlocks;
    const effectiveAssets = newAssetSlots ?? currentSpec.assetSlots;
    const candidateSpec: LayoutSpec = {
      ...currentSpec,
      ...cleanSpecChanges,
      textBlocks: effectiveBlocks,
      assetSlots: effectiveAssets
    };
    try {
      await validatePrintableText(candidateSpec);
    } catch {
      const reflowed = await reflowTextBlocksAndAssets(
        { ...currentSpec, ...cleanSpecChanges },
        effectiveBlocks,
        effectiveAssets
      ).catch(() => undefined);

      if (reflowed) {
        if (newTextBlocks || JSON.stringify(reflowed.textBlocks) !== JSON.stringify(currentSpec.textBlocks)) {
          newTextBlocks = reflowed.textBlocks;
        }
        if (newAssetSlots || JSON.stringify(reflowed.assetSlots) !== JSON.stringify(currentSpec.assetSlots)) {
          newAssetSlots = reflowed.assetSlots;
        }
        const notes: string[] = [];
        if (reflowed.clampedFontSizes) {
          const profile = PRODUCT_PROFILES[currentSpec.productType];
          notes.push(
            `Font sizes were scaled to fit cleanly inside the ${profile.trimWidthIn} × ${profile.trimHeightIn} in printable safe area without overlapping copy.`
          );
        }
        if (reflowed.droppedForegroundMark) {
          notes.push(
            "The decorative foreground mark was omitted so vector copy stays unobstructed inside the trim area."
          );
        }
        if (notes.length > 0) {
          message = `${message} (${notes.join(" ")})`.slice(0, 4000);
        }
      } else {
        // Last-resort fallback: preserve non-colliding background/photo asset updates independently.
        const safeBackgroundAssets = effectiveAssets.filter((s) => !FOREGROUND_ASSET_KINDS.has(s.kind));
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
              textBlocks: safeBlocks,
              assetSlots: safeBackgroundAssets
            });
            newTextBlocks = safeBlocks;
            newAssetSlots = newAssetSlots ? safeBackgroundAssets : undefined;
          } catch {
            newTextBlocks = undefined;
            newAssetSlots = newAssetSlots ? safeBackgroundAssets : undefined;
          }
        } else {
          newAssetSlots = newAssetSlots ? safeBackgroundAssets : undefined;
        }
      }
    }
  }

  if (newTextBlocks) {
    cleanSpecChanges.textBlocks = newTextBlocks;
  }
  if (newAssetSlots) {
    cleanSpecChanges.assetSlots = newAssetSlots;
  }

  const parsedPartial = layoutSpecPatchSchema.safeParse(cleanSpecChanges);
  let validSpecChanges: Partial<LayoutSpec> | undefined;
  if (parsedPartial.success) {
    const normalizedPatch = { ...parsedPartial.data };
    if (normalizedPatch.backPage === null) {
      delete normalizedPatch.backPage;
    }
    if (Object.keys(normalizedPatch).length > 0) {
      validSpecChanges = normalizedPatch as Partial<LayoutSpec>;
    }
  }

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
    `Iteration: ${context.iteration}`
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
    "- message: Your conversational response to the user explaining what you changed (be specific and helpful).",
    '- specChanges: Optional partial LayoutSpec object (e.g. { palette: {...}, cropMarks: true, styleDirection: "..." }). Omit if unchanged; NEVER set to null or [].',
    '- newTextBlocks: Complete array of full TextBlock objects ({ id, role: "brand"|"headline"|"subhead"|"body"|"contact"|"legal", content, x, y, width, fontSize, weight: "regular"|"medium"|"bold", color: {c,m,y,k} }) if ANY text block changed; include all untouched textBlocks alongside modified ones. Omit completely if text did not change; NEVER set to null.',
    '- newAssetSlots: Complete array of full AssetSlot objects ({ id, kind: "background"|"photo"|"illustration"|"logo"|"icon", prompt, providerHint: "openai"|"gemini", x, y, width, height, minimumDpi: 300 }) ONLY if assets changed; omit completely if assets did not change (do NOT return [] unless the user explicitly asked to remove all artwork); NEVER set to null.',
    "- newStyleDirection: New style direction string if changed; omit if unchanged; NEVER set to null.",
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

function latestUserMessage(messages: DesignChatMessage[]) {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (messages[i]?.role === "user") {
      return messages[i].content;
    }
  }
  return "";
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
        content: m.content
      }))
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
    max_tokens: 2500
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("OpenAI returned empty chat response");
  }

  return normalizeDesignChatResponse(JSON.parse(content), context.currentSpec, latestUserMessage(messages));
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
      maxOutputTokens: 2500
    }
  });

  const text = response.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Gemini returned empty chat response");
  }

  return normalizeDesignChatResponse(JSON.parse(text), context.currentSpec, latestUserMessage(messages));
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
