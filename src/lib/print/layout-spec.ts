import { z } from "zod";
import { PRINT_FONT_FAMILY_IDS, PRODUCT_TYPES } from "./constants";

export const cmykColorSchema = z.object({
  c: z.number().min(0).max(1),
  m: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  k: z.number().min(0).max(1)
});

export const textBlockSchema = z.object({
  id: z.string().min(1).max(80).regex(/^[a-zA-Z0-9_-]+$/),
  role: z.enum(["brand", "headline", "subhead", "body", "contact", "legal"]),
  content: z.string().min(1).max(4000),
  x: z.number().finite().min(-1).max(40),
  y: z.number().finite().min(-1).max(40),
  width: z.number().finite().positive().max(40),
  fontSize: z.number().finite().min(4).max(240),
  weight: z.enum(["regular", "medium", "bold"]),
  fontFamily: z.enum(PRINT_FONT_FAMILY_IDS).optional(),
  italic: z.boolean().optional(),
  align: z.enum(["left", "center", "right"]).optional(),
  color: cmykColorSchema
});

export const assetSlotSchema = z.object({
  id: z.string().min(1).max(80).regex(/^[a-zA-Z0-9_-]+$/),
  kind: z.enum(["background", "photo", "illustration", "logo", "icon", "qr"]),
  prompt: z.string().min(1).max(4000),
  providerHint: z.enum(["openai", "gemini", "recraft", "deterministic", "upload", "vector"]).optional(),
  sourceUploadId: z.string().uuid().optional(),
  sourceUploadUrl: z.string().max(300).optional(),
  qrPayload: z.string().min(1).max(1200).optional(),
  x: z.number().finite().min(-1).max(40),
  y: z.number().finite().min(-1).max(40),
  width: z.number().finite().positive().max(40),
  height: z.number().finite().positive().max(40),
  minimumDpi: z.number().int().min(200).max(1200).default(300)
});

export const backPageSpecSchema = z.object({
  label: z.string().min(1).max(80).optional(),
  textBlocks: z.array(textBlockSchema).max(64).default([]),
  assetSlots: z.array(assetSlotSchema).max(8).default([]),
  uspsMailingOverlay: z.boolean().optional()
});

export const layoutSpecSchema = z.object({
  productType: z.enum(PRODUCT_TYPES),
  printProfile: z.enum(["USWebCoatedSWOP", "GRACoL2013", "FOGRA39"]).default("USWebCoatedSWOP"),
  pdfxLevel: z.enum(["PDF/X-1a:2001", "PDF/X-4"]).default("PDF/X-1a:2001"),
  cropMarks: z.boolean().default(true),
  accentBar: z.boolean().default(false),
  palette: z.object({
    paper: cmykColorSchema,
    ink: cmykColorSchema,
    accent: cmykColorSchema
  }),
  textBlocks: z.array(textBlockSchema).min(1).max(64),
  assetSlots: z.array(assetSlotSchema).max(8).default([]),
  backPage: backPageSpecSchema.optional(),
  styleDirection: z.string().min(1).max(2000)
});

/**
 * Default-free partial patch schema for AI chat / incremental layout updates.
 * Unlike `layoutSpecSchema.partial()`, parsing `{}` or `{ palette }` never
 * injects default `assetSlots: []`, `cropMarks: true`, or `printProfile`.
 */
export const layoutSpecPatchSchema = z.object({
  productType: z.enum(PRODUCT_TYPES).optional(),
  printProfile: z.enum(["USWebCoatedSWOP", "GRACoL2013", "FOGRA39"]).optional(),
  pdfxLevel: z.enum(["PDF/X-1a:2001", "PDF/X-4"]).optional(),
  cropMarks: z.boolean().optional(),
  accentBar: z.boolean().optional(),
  palette: z
    .object({
      paper: cmykColorSchema,
      ink: cmykColorSchema,
      accent: cmykColorSchema
    })
    .optional(),
  textBlocks: z.array(textBlockSchema).min(1).max(64).optional(),
  assetSlots: z.array(assetSlotSchema).max(8).optional(),
  backPage: backPageSpecSchema.nullable().optional(),
  styleDirection: z.string().min(1).max(2000).optional()
});

export type CmykColor = z.infer<typeof cmykColorSchema>;
export type TextBlock = z.infer<typeof textBlockSchema>;
export type AssetSlot = z.infer<typeof assetSlotSchema>;
export type BackPageSpec = z.infer<typeof backPageSpecSchema>;
export type LayoutSpec = z.infer<typeof layoutSpecSchema>;

export {
  cmykToHex,
  getLayoutPages,
  hexToCmyk,
  isLightPaperColor,
  PURE_BLACK_100K,
  PURE_K_85,
  resolveBlockFontFamily,
  type NormalizedLayoutPage
} from "./layout-helpers";
