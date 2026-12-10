import { GoogleGenAI } from "@google/genai";
import sharp from "sharp";
import type { AssetSlot } from "@/lib/print/layout-spec";
import { resolveGeminiImageModel } from "./model-config";
import { ProviderUnavailableError, type CreativeProvider, type GeneratedAsset } from "./types";

const GEMINI_SUPPORTED_ASPECT_RATIOS = [
  ["1:1", 1],
  ["2:3", 2 / 3],
  ["3:2", 3 / 2],
  ["3:4", 3 / 4],
  ["4:3", 4 / 3],
  ["9:16", 9 / 16],
  ["16:9", 16 / 9],
  ["21:9", 21 / 9]
] as const;

export function selectGeminiAspectRatio(widthIn: number, heightIn: number): string {
  const target = Math.max(0.1, widthIn) / Math.max(0.1, heightIn);
  let bestLabel = "1:1";
  let bestLogDist = Number.POSITIVE_INFINITY;
  for (const [label, ratio] of GEMINI_SUPPORTED_ASPECT_RATIOS) {
    const dist = Math.abs(Math.log(target / ratio));
    if (dist < bestLogDist) {
      bestLogDist = dist;
      bestLabel = label;
    }
  }
  return bestLabel;
}

export class GeminiImageProvider implements CreativeProvider {
  id = "gemini" as const;

  async generateAsset(slot: AssetSlot): Promise<GeneratedAsset> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new ProviderUnavailableError("gemini", "GEMINI_API_KEY is not configured.");
    }

    const client = new GoogleGenAI({ apiKey });
    const model = resolveGeminiImageModel();
    const aspectRatio = selectGeminiAspectRatio(slot.width, slot.height);
    const response = await client.models.generateContent({
      model,
      contents: slot.prompt,
      config: {
        imageConfig: {
          aspectRatio,
          imageSize: "4K"
        }
      }
    });
    const imagePart = response.candidates?.[0]?.content?.parts?.find((part) => "inlineData" in part);
    const data = imagePart && "inlineData" in imagePart ? imagePart.inlineData?.data : undefined;
    const mimeType = imagePart && "inlineData" in imagePart ? imagePart.inlineData?.mimeType ?? "image/png" : "image/png";
    if (!data) {
      throw new Error("Gemini image generation returned no image payload.");
    }
    const bytes = Uint8Array.from(Buffer.from(data, "base64"));
    const meta = await sharp(Buffer.from(bytes)).metadata().catch(() => undefined);
    return {
      slotId: slot.id,
      provider: "gemini",
      mimeType,
      bytes,
      widthPx: meta?.width ?? 4096,
      heightPx: meta?.height ?? 4096,
      isVector: false
    };
  }
}
