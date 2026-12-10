import OpenAI from "openai";
import sharp from "sharp";
import type { AssetSlot } from "@/lib/print/layout-spec";
import { resolveOpenAiImageModel } from "./model-config";
import { ProviderUnavailableError, type CreativeProvider, type GeneratedAsset } from "./types";

const MAX_GPT_IMAGE_2_EDGE = 3840;
const MAX_GPT_IMAGE_2_PIXELS = 3840 * 2160; // 8,294,400 px
const SAFE_FALLBACK_EDGE = 2560;
const SAFE_FALLBACK_PIXELS = 2560 * 1440;

function roundDown16(value: number): number {
  return Math.max(256, Math.floor(value / 16) * 16);
}

export function selectOpenAi4kSize(
  widthIn: number,
  heightIn: number,
  maxEdge = MAX_GPT_IMAGE_2_EDGE,
  maxPixels = MAX_GPT_IMAGE_2_PIXELS
): { size: string; widthPx: number; heightPx: number } {
  const rawRatio = Math.max(0.05, widthIn) / Math.max(0.05, heightIn);
  // OpenAI gpt-image-2 requires aspect ratio between 1:3 and 3:1 and dimensions divisible by 16
  const ratio = Math.max(1 / 3, Math.min(3, rawRatio));
  let idealW = Math.sqrt(maxPixels * ratio);
  let idealH = Math.sqrt(maxPixels / ratio);
  if (idealW > maxEdge) {
    idealW = maxEdge;
    idealH = maxEdge / ratio;
  }
  if (idealH > maxEdge) {
    idealH = maxEdge;
    idealW = maxEdge * ratio;
  }
  const widthPx = roundDown16(idealW);
  const heightPx = roundDown16(idealH);
  return {
    size: `${widthPx}x${heightPx}`,
    widthPx,
    heightPx
  };
}

function selectStandardOpenAiSize(widthIn: number, heightIn: number): {
  size: "1024x1024" | "1536x1024" | "1024x1536";
  widthPx: number;
  heightPx: number;
} {
  const ratio = Math.max(0.05, widthIn) / Math.max(0.05, heightIn);
  if (ratio >= 1.18) {
    return { size: "1536x1024", widthPx: 1536, heightPx: 1024 };
  }
  if (ratio <= 0.85) {
    return { size: "1024x1536", widthPx: 1024, heightPx: 1536 };
  }
  return { size: "1024x1024", widthPx: 1024, heightPx: 1024 };
}

export class OpenAiImageProvider implements CreativeProvider {
  id = "openai" as const;

  async generateAsset(slot: AssetSlot): Promise<GeneratedAsset> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new ProviderUnavailableError("openai", "OPENAI_API_KEY is not configured.");
    }

    const client = new OpenAI({ apiKey });
    const model = resolveOpenAiImageModel();
    const isForeground = slot.kind === "icon" || slot.kind === "logo";
    const supportsArbitrary4k = model.startsWith("gpt-image-2");
    const targetDim = supportsArbitrary4k
      ? selectOpenAi4kSize(slot.width, slot.height)
      : selectStandardOpenAiSize(slot.width, slot.height);

    let result;
    try {
      result = await client.images.generate({
        model,
        prompt: slot.prompt,
        size: targetDim.size,
        ...(isForeground ? { background: "transparent" as const } : {})
      });
    } catch (firstError) {
      const msg = firstError instanceof Error ? firstError.message.toLowerCase() : "";
      if (isForeground && msg.includes("transparent")) {
        // gpt-image-2 rejects transparent backgrounds; switch cleanly to gpt-image-1.5 for transparent foreground icons/logos
        const std = selectStandardOpenAiSize(slot.width, slot.height);
        result = await client.images.generate({
          model: "gpt-image-1.5",
          prompt: slot.prompt,
          size: std.size,
          background: "transparent"
        });
      } else if (supportsArbitrary4k && (msg.includes("size") || msg.includes("resolution") || msg.includes("pixel"))) {
        const safeDim = selectOpenAi4kSize(slot.width, slot.height, SAFE_FALLBACK_EDGE, SAFE_FALLBACK_PIXELS);
        result = await client.images.generate({
          model,
          prompt: slot.prompt,
          size: safeDim.size
        });
      } else {
        throw firstError;
      }
    }

    const b64 = result.data?.[0]?.b64_json;
    if (!b64) {
      throw new Error("OpenAI image generation returned no image payload.");
    }
    const bytes = Uint8Array.from(Buffer.from(b64, "base64"));
    const meta = await sharp(Buffer.from(bytes)).metadata().catch(() => undefined);
    return {
      slotId: slot.id,
      provider: "openai",
      mimeType: "image/png",
      bytes,
      widthPx: meta?.width ?? targetDim.widthPx,
      heightPx: meta?.height ?? targetDim.heightPx,
      isVector: false
    };
  }
}
