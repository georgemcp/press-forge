import fs from "node:fs/promises";
import path from "node:path";
import type { PDFDocument, PDFFont } from "pdf-lib";
import { PRINT_FONT_FAMILIES, type PrintFontFamilyId } from "./constants";
import { getLayoutPages, resolveBlockFontFamily, type LayoutSpec, type TextBlock } from "./layout-spec";

export type FontFaceSuffix = "Regular" | "Medium" | "Bold" | "Italic";

const fontBytesCache = new Map<string, Promise<Buffer>>();

export function resolveFontFaceSuffix(block: Pick<TextBlock, "weight" | "italic">): FontFaceSuffix {
  if (block.italic) {
    return "Italic";
  }
  if (block.weight === "bold") {
    return "Bold";
  }
  if (block.weight === "medium") {
    return "Medium";
  }
  return "Regular";
}

export function getBlockFontCacheKey(block: Pick<TextBlock, "fontFamily" | "weight" | "italic">): string {
  const familyId = resolveBlockFontFamily(block);
  const suffix = resolveFontFaceSuffix(block);
  return `${familyId}:${suffix}`;
}

export function getFontFileName(familyId: PrintFontFamilyId, suffix: FontFaceSuffix): string {
  const prefix = PRINT_FONT_FAMILIES[familyId].filePrefix;
  return `${prefix}-${suffix}.ttf`;
}

export async function loadStaticFontBytes(familyId: PrintFontFamilyId, suffix: FontFaceSuffix): Promise<Buffer> {
  const fileName = getFontFileName(familyId, suffix);
  const existing = fontBytesCache.get(fileName);
  if (existing) {
    return existing;
  }
  const loadPromise = fs.readFile(path.join(process.cwd(), "assets", "fonts", fileName)).catch((error) => {
    fontBytesCache.delete(fileName);
    throw error;
  });
  fontBytesCache.set(fileName, loadPromise);
  return loadPromise;
}

export async function embedSpecFonts(
  pdfDoc: PDFDocument,
  spec: Pick<LayoutSpec, "productType" | "textBlocks" | "assetSlots" | "backPage">
): Promise<Map<string, PDFFont>> {
  const cache = new Map<string, PDFFont>();
  for (const page of getLayoutPages(spec)) {
    for (const block of page.textBlocks) {
      const key = getBlockFontCacheKey(block);
      if (!cache.has(key)) {
        const familyId = resolveBlockFontFamily(block);
        const suffix = resolveFontFaceSuffix(block);
        const bytes = await loadStaticFontBytes(familyId, suffix);
        cache.set(key, await pdfDoc.embedFont(bytes, { subset: false }));
      }
    }
  }
  return cache;
}

export function lookupEmbeddedFont(
  fonts: ReadonlyMap<string, PDFFont>,
  block: Pick<TextBlock, "fontFamily" | "weight" | "italic">
): PDFFont | undefined {
  return fonts.get(getBlockFontCacheKey(block)) ?? fonts.get(block.weight);
}
