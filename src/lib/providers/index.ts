import type { AssetSlot } from "@/lib/print/layout-spec";
import { GeminiImageProvider } from "./gemini-image-provider";
import { OpenAiImageProvider } from "./openai-image-provider";
import type { CreativeProvider } from "./types";

export function getCreativeProvider(slot: AssetSlot): CreativeProvider {
  if (slot.providerHint === "openai") {
    return new OpenAiImageProvider();
  }
  if (slot.providerHint === "gemini" || slot.kind === "background" || slot.kind === "photo") {
    return new GeminiImageProvider();
  }
  return new OpenAiImageProvider();
}

export function getFallbackCreativeProvider(primaryId: CreativeProvider["id"]): CreativeProvider | undefined {
  if (primaryId === "gemini" && process.env.OPENAI_API_KEY) {
    return new OpenAiImageProvider();
  }
  if (primaryId === "openai" && process.env.GEMINI_API_KEY) {
    return new GeminiImageProvider();
  }
  return undefined;
}
