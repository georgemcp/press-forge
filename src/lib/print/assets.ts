import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { createServiceSupabaseClient } from "@/lib/db/supabase";
import { getCreativeProvider, getFallbackCreativeProvider } from "@/lib/providers";
import { resolveImageProviderMode } from "@/lib/providers/model-config";
import type { GeneratedAsset } from "@/lib/providers/types";
import { canonicalUploadPath, isUploadUuid } from "@/lib/security/upload";
import { getLayoutPages, type AssetSlot, type CmykColor, type LayoutSpec } from "./layout-spec";

export interface ResolvedAsset {
  slot: AssetSlot;
  slotId: string;
  pageIndex: 0 | 1;
  provider: GeneratedAsset["provider"] | "upload";
  mimeType: "image/png";
  bytes: Uint8Array;
  widthPx: number;
  heightPx: number;
  sourceWidthPx: number;
  sourceHeightPx: number;
  effectiveDpi: number;
  minimumDpi: number;
  filePath: string;
  previewPath: string;
  fromCache?: boolean;
}

export interface ResolveLayoutAssetsOptions {
  watermarkDemoArt?: boolean;
  allowModelAssets?: boolean;
  ownerUserId?: string;
  cacheDir?: string;
  loadUploadedBytes?: (userId: string, uploadId: string) => Promise<Buffer | undefined>;
}

function toRgb(color: CmykColor) {
  return {
    r: Math.round((1 - Math.min(1, color.c * (1 - color.k) + color.k)) * 255),
    g: Math.round((1 - Math.min(1, color.m * (1 - color.k) + color.k)) * 255),
    b: Math.round((1 - Math.min(1, color.y * (1 - color.k) + color.k)) * 255)
  };
}

function rgb(color: CmykColor, alpha = 1) {
  const value = toRgb(color);
  return `rgb(${value.r} ${value.g} ${value.b} / ${alpha})`;
}

function escapeXml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function targetDpi(slot: AssetSlot) {
  const requested = Number(process.env.TRIMPROOF_ASSET_DPI ?? 600);
  const bounded = Number.isFinite(requested) ? Math.max(300, Math.min(1200, Math.round(requested))) : 600;
  return Math.max(slot.minimumDpi, bounded);
}

function maxAssetPixels() {
  const requested = Number(process.env.TRIMPROOF_MAX_ASSET_PIXELS ?? 18_000_000);
  return Number.isFinite(requested) ? Math.max(1_000_000, Math.min(200_000_000, Math.round(requested))) : 18_000_000;
}

function maxTotalAssetPixels() {
  const requested = Number(process.env.TRIMPROOF_MAX_TOTAL_ASSET_PIXELS ?? 48_000_000);
  return Number.isFinite(requested) ? Math.max(1_000_000, Math.min(400_000_000, Math.round(requested))) : 48_000_000;
}

function targetSize(slot: AssetSlot) {
  const desiredDpi = targetDpi(slot);
  const areaIn = Math.max(0.01, slot.width * slot.height);
  const maxDpiByPixels = Math.floor(Math.sqrt(maxAssetPixels() / areaIn));
  if (maxDpiByPixels < slot.minimumDpi) {
    throw new Error(`Asset slot ${slot.id} exceeds the safe rendering pixel budget.`);
  }
  const dpi = Math.min(desiredDpi, maxDpiByPixels);
  return {
    dpi,
    widthPx: Math.max(1, Math.ceil(slot.width * dpi)),
    heightPx: Math.max(1, Math.ceil(slot.height * dpi))
  };
}

export function validateAssetRenderingBudget(spec: Pick<LayoutSpec, "assetSlots"> & Partial<Pick<LayoutSpec, "backPage">>) {
  const allRasterSlots = [
    ...spec.assetSlots,
    ...(spec.backPage?.assetSlots ?? [])
  ].filter((slot) => slot.kind !== "qr");

  const totalPixels = allRasterSlots.reduce((total, slot) => {
    const size = targetSize(slot);
    return total + size.widthPx * size.heightPx;
  }, 0);
  if (totalPixels > maxTotalAssetPixels()) {
    throw new Error("Layout assets exceed the safe total rendering pixel budget.");
  }
}

function pngCompressionLevel(widthPx: number, heightPx: number) {
  return widthPx * heightPx > 10_000_000 ? 6 : 9;
}

async function createDeterministicPng(slot: AssetSlot, spec: LayoutSpec, widthPx: number, heightPx: number) {
  const hash = createHash("sha256").update(`${slot.prompt}:${spec.styleDirection}`).digest("hex");
  const bandOffset = Number.parseInt(hash.slice(0, 2), 16) % 160;
  const slant = 80 + (Number.parseInt(hash.slice(2, 4), 16) % 80);
  const paper = rgb(spec.palette.paper);
  const inkSoft = rgb(spec.palette.ink, 0.1);
  const inkHairline = rgb(spec.palette.ink, 0.16);
  const accentSoft = rgb(spec.palette.accent, 0.28);
  const accentStrong = rgb(spec.palette.accent, 0.5);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${widthPx}" height="${heightPx}" viewBox="0 0 ${widthPx} ${heightPx}">
  <defs>
    <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${paper}"/>
      <stop offset="0.58" stop-color="${rgb(spec.palette.paper, 0.92)}"/>
      <stop offset="1" stop-color="${accentSoft}"/>
    </linearGradient>
    <pattern id="calibration" width="48" height="48" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
      <path d="M0 47.5H48" stroke="${inkHairline}" stroke-width="1"/>
      <path d="M23.5 0V48" stroke="${inkSoft}" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="${widthPx}" height="${heightPx}" fill="url(#paper)"/>
  <rect width="${widthPx}" height="${heightPx}" fill="url(#calibration)" opacity="0.34"/>
  <path d="M${bandOffset} ${heightPx} L${widthPx} ${heightPx - slant} L${widthPx} ${heightPx} Z" fill="${accentSoft}"/>
  <path d="M${widthPx * 0.68} 0 L${widthPx} 0 L${widthPx} ${heightPx} L${widthPx * 0.82} ${heightPx} Z" fill="${accentStrong}" opacity="0.24"/>
  <path d="M0 ${heightPx * 0.72} C${widthPx * 0.24} ${heightPx * 0.62}, ${widthPx * 0.44} ${heightPx * 0.83}, ${widthPx} ${heightPx * 0.54}" fill="none" stroke="${inkHairline}" stroke-width="6"/>
  <metadata>${escapeXml(slot.prompt)}</metadata>
</svg>`;

  return sharp(Buffer.from(svg)).png({ compressionLevel: pngCompressionLevel(widthPx, heightPx) }).toBuffer();
}

function resolveAssetCacheDir(explicit?: string) {
  if (explicit) {
    return explicit;
  }
  const generatedRoot = process.env.TRIMPROOF_GENERATED_DIR;
  if (generatedRoot) {
    return path.join(generatedRoot, "asset-cache");
  }
  return path.join(os.tmpdir(), "trimproof-asset-cache");
}

export function computeSlotPromptCacheKey(slot: Pick<AssetSlot, "kind" | "prompt" | "providerHint" | "width" | "height">) {
  const ratioBucket = (slot.width / Math.max(0.05, slot.height)).toFixed(2);
  return createHash("sha256")
    .update(`v2:${slot.kind}:${slot.providerHint ?? "auto"}:${ratioBucket}:${slot.prompt.trim()}`)
    .digest("hex");
}

async function readCachedGeneratedAsset(cacheDir: string, slot: AssetSlot): Promise<(GeneratedAsset & { fromCache: true }) | undefined> {
  const key = computeSlotPromptCacheKey(slot);
  try {
    const [metaRaw, bytes] = await Promise.all([
      fs.readFile(path.join(cacheDir, `${key}.json`), "utf8"),
      fs.readFile(path.join(cacheDir, `${key}.bin`))
    ]);
    const meta = JSON.parse(metaRaw) as {
      provider: GeneratedAsset["provider"];
      mimeType: string;
      widthPx: number;
      heightPx: number;
      createdAt: number;
    };
    if (Date.now() - meta.createdAt > 14 * 24 * 60 * 60 * 1000) {
      return undefined;
    }
    return {
      slotId: slot.id,
      provider: meta.provider,
      mimeType: meta.mimeType,
      bytes: Uint8Array.from(bytes),
      widthPx: meta.widthPx,
      heightPx: meta.heightPx,
      isVector: false,
      fromCache: true
    };
  } catch {
    return undefined;
  }
}

async function writeCachedGeneratedAsset(cacheDir: string, slot: AssetSlot, asset: GeneratedAsset) {
  const key = computeSlotPromptCacheKey(slot);
  try {
    await fs.mkdir(cacheDir, { recursive: true });
    await Promise.all([
      fs.writeFile(path.join(cacheDir, `${key}.bin`), Buffer.from(asset.bytes)),
      fs.writeFile(
        path.join(cacheDir, `${key}.json`),
        JSON.stringify({
          provider: asset.provider,
          mimeType: asset.mimeType,
          widthPx: asset.widthPx,
          heightPx: asset.heightPx,
          createdAt: Date.now()
        })
      )
    ]);
  } catch {
    // Non-fatal cache write failure.
  }
}

export async function hasCachedAssetForSlot(slot: AssetSlot, cacheDir?: string): Promise<boolean> {
  if (slot.kind === "qr" || slot.sourceUploadId || slot.providerHint === "deterministic") {
    return true;
  }
  const hit = await readCachedGeneratedAsset(resolveAssetCacheDir(cacheDir), slot);
  return Boolean(hit);
}

async function loadUploadedAssetFromStorage(userId: string, uploadId: string): Promise<Buffer | undefined> {
  if (!isUploadUuid(userId) || !isUploadUuid(uploadId)) {
    return undefined;
  }
  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return undefined;
  }
  const { data, error } = await supabase.storage.from("design-assets").download(canonicalUploadPath(userId, uploadId));
  if (error || !data) {
    return undefined;
  }
  return Buffer.from(await data.arrayBuffer());
}

async function tryModelAsset(
  slot: AssetSlot,
  spec: LayoutSpec,
  cacheDir: string
): Promise<(GeneratedAsset & { fromCache?: boolean }) | undefined> {
  const mode = resolveImageProviderMode();
  if (mode === "deterministic" || slot.providerHint === "deterministic" || slot.providerHint === "upload" || slot.providerHint === "vector") {
    return undefined;
  }

  const cached = await readCachedGeneratedAsset(cacheDir, slot);
  if (cached) {
    return cached;
  }

  const primary = getCreativeProvider(slot);
  try {
    const generated = await primary.generateAsset(slot, spec);
    await writeCachedGeneratedAsset(cacheDir, slot, generated);
    return generated;
  } catch (primaryError) {
    const fallback = getFallbackCreativeProvider(primary.id);
    if (fallback) {
      try {
        const fallbackGenerated = await fallback.generateAsset(slot, spec);
        await writeCachedGeneratedAsset(cacheDir, slot, fallbackGenerated);
        return fallbackGenerated;
      } catch {
        // Fall through to mode handling using primaryError.
      }
    }
    if (mode === "required") {
      throw primaryError;
    }
    return undefined;
  }
}

async function normalizeAsset(
  slot: AssetSlot,
  pageIndex: 0 | 1,
  generated: (GeneratedAsset & { fromCache?: boolean }) | undefined,
  uploadedBytes: Buffer | undefined,
  spec: LayoutSpec,
  outputDir: string,
  options: ResolveLayoutAssetsOptions
): Promise<ResolvedAsset> {
  const size = targetSize(slot);
  const isForegroundLogoOrIcon = slot.kind === "logo" || slot.kind === "icon";
  const rawBytes = uploadedBytes
    ? uploadedBytes
    : generated?.bytes
      ? Buffer.from(generated.bytes)
      : await createDeterministicPng(slot, spec, size.widthPx, size.heightPx);

  // Measure TRUE raw optical dimensions BEFORE resizing so upscaled low-res images cannot fake 300+ DPI.
  const rawMeta = await sharp(rawBytes).metadata();
  const sourceWidthPx = rawMeta.width ?? generated?.widthPx ?? size.widthPx;
  const sourceHeightPx = rawMeta.height ?? generated?.heightPx ?? size.heightPx;
  const effectiveDpi = Math.min(sourceWidthPx / slot.width, sourceHeightPx / slot.height);

  const cleanPng = await sharp(rawBytes)
    .resize(size.widthPx, size.heightPx, {
      fit: isForegroundLogoOrIcon ? "contain" : "cover",
      position: "center",
      background: isForegroundLogoOrIcon ? { r: 0, g: 0, b: 0, alpha: 0 } : undefined
    })
    .png({ compressionLevel: pngCompressionLevel(size.widthPx, size.heightPx) })
    .toBuffer();

  // Never stamp demo watermark over the customer's own uploaded company logo.
  const shouldWatermark = options.watermarkDemoArt === true && !uploadedBytes;
  const png = await applyDemoWatermarkIfNeeded(cleanPng, size.widthPx, size.heightPx, shouldWatermark);
  const safeId = `${pageIndex === 1 ? "back-" : ""}${slot.id.replace(/[^a-z0-9-]+/gi, "-").toLowerCase()}`;
  const filePath = path.join(outputDir, `asset-${safeId}.png`);
  const previewPath = path.join(outputDir, `asset-${safeId}-preview.png`);
  const preview = await sharp(png)
    .resize({
      width: size.widthPx >= size.heightPx ? 1400 : undefined,
      height: size.heightPx > size.widthPx ? 1400 : undefined,
      fit: "inside",
      withoutEnlargement: true
    })
    .png({ compressionLevel: 8, quality: 85 })
    .toBuffer();
  await fs.writeFile(filePath, png);
  await fs.writeFile(previewPath, preview);

  return {
    slot,
    slotId: slot.id,
    pageIndex,
    provider: uploadedBytes ? "upload" : generated?.provider ?? "deterministic",
    mimeType: "image/png",
    bytes: Uint8Array.from(png),
    widthPx: size.widthPx,
    heightPx: size.heightPx,
    sourceWidthPx,
    sourceHeightPx,
    effectiveDpi,
    minimumDpi: slot.minimumDpi,
    filePath,
    previewPath,
    fromCache: generated?.fromCache
  };
}

function createDemoWatermarkSvg(widthPx: number, heightPx: number) {
  const fontSize = Math.max(32, Math.round(Math.min(widthPx, heightPx) / 16));
  const repeat = Math.max(260, Math.round(fontSize * 8));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${widthPx}" height="${heightPx}" viewBox="0 0 ${widthPx} ${heightPx}">
  <defs>
    <pattern id="demo-watermark" width="${repeat}" height="${repeat}" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)">
      <text x="${Math.round(repeat * 0.08)}" y="${Math.round(repeat * 0.46)}" fill="rgb(255 255 255)" fill-opacity="0.74" stroke="rgb(25 25 25)" stroke-opacity="0.32" stroke-width="1.2" font-family="sans-serif" font-size="${fontSize}" font-weight="800">TRIM PROOF PREVIEW</text>
      <text x="${Math.round(repeat * 0.08)}" y="${Math.round(repeat * 0.62)}" fill="rgb(25 25 25)" fill-opacity="0.54" font-family="sans-serif" font-size="${Math.max(16, Math.round(fontSize * 0.38))}" font-weight="700">PAID EXPORT REMOVES WATERMARK</text>
    </pattern>
  </defs>
  <rect width="${widthPx}" height="${heightPx}" fill="url(#demo-watermark)"/>
  <rect x="${Math.round(widthPx * 0.04)}" y="${Math.round(heightPx * 0.04)}" width="${Math.round(widthPx * 0.92)}" height="${Math.max(3, Math.round(Math.min(widthPx, heightPx) * 0.012))}" fill="rgb(255 255 255)" fill-opacity="0.52"/>
  <rect x="${Math.round(widthPx * 0.04)}" y="${Math.round(heightPx * 0.94)}" width="${Math.round(widthPx * 0.92)}" height="${Math.max(3, Math.round(Math.min(widthPx, heightPx) * 0.012))}" fill="rgb(25 25 25)" fill-opacity="0.2"/>
</svg>`;
}

async function applyDemoWatermarkIfNeeded(png: Buffer, widthPx: number, heightPx: number, enabled: boolean) {
  if (!enabled) {
    return png;
  }

  return sharp(png)
    .composite([
      {
        input: Buffer.from(createDemoWatermarkSvg(widthPx, heightPx)),
        blend: "over"
      }
    ])
    .png({ compressionLevel: pngCompressionLevel(widthPx, heightPx) })
    .toBuffer();
}

export async function resolveLayoutAssets(spec: LayoutSpec, outputDir: string, options: ResolveLayoutAssetsOptions = {}) {
  validateAssetRenderingBudget(spec);
  await fs.mkdir(outputDir, { recursive: true });
  const cacheDir = resolveAssetCacheDir(options.cacheDir);
  const assets: ResolvedAsset[] = [];
  const loadUpload = options.loadUploadedBytes ?? loadUploadedAssetFromStorage;

  for (const page of getLayoutPages(spec)) {
    for (const slot of page.assetSlots) {
      if (slot.kind === "qr") {
        // Native vector 100% K QR codes are drawn directly into the PDF and SVG masters without rasterization.
        continue;
      }

      let uploadedBytes: Buffer | undefined;
      if (slot.sourceUploadId && options.ownerUserId) {
        uploadedBytes = await loadUpload(options.ownerUserId, slot.sourceUploadId);
        if (!uploadedBytes) {
          throw new Error(`Uploaded asset "${slot.sourceUploadId}" could not be found for slot "${slot.id}".`);
        }
      }

      const generated =
        uploadedBytes || options.allowModelAssets === false
          ? undefined
          : await tryModelAsset(slot, spec, cacheDir);

      assets.push(await normalizeAsset(slot, page.index, generated, uploadedBytes, spec, outputDir, options));
    }
  }

  return assets;
}
