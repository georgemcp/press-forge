import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAccountSessionFromCookies } from "@/lib/auth/account-server";
import { generateDesignSpec, type MultimodalReferenceImage } from "@/lib/ai/design-generator";
import { createServiceSupabaseClient } from "@/lib/db/supabase";
import { PRODUCT_TYPES } from "@/lib/print/constants";
import { layoutSpecSchema } from "@/lib/print/layout-spec";
import { briefEnhancementSchema } from "@/lib/ai/brief-enhancer";
import { checkRateLimit, getRequestIp, rateLimitResponse } from "@/lib/security/request";
import { describeServerError } from "@/lib/security/server-error";
import { canonicalUploadPath, isUploadUuid } from "@/lib/security/upload";
import { sanitizeValidationIssues } from "@/lib/security/validation-issues";

export const runtime = "nodejs";

const uploadReferenceSchema = z.string().max(200).regex(/^\/api\/upload\?file_id=[0-9a-f-]{36}$/i);
const generateRequestSchema = z.object({
  enhancedBrief: briefEnhancementSchema,
  brief: z.string().max(6000).optional(),
  productType: z.enum(PRODUCT_TYPES),
  printProfile: z.enum(["USWebCoatedSWOP", "GRACoL2013", "FOGRA39"]).optional(),
  pdfxLevel: z.enum(["PDF/X-1a:2001", "PDF/X-4"]).optional(),
  cropMarks: z.boolean().optional(),
  accentBar: z.boolean().optional(),
  sides: z.union([z.literal(1), z.literal(2)]).optional(),
  referenceImageUrls: z.array(uploadReferenceSchema).max(8).optional(),
  designIteration: z.number().int().min(1).max(100).optional()
});

async function loadMultimodalReferenceImages(
  userId: string,
  urls: string[] = []
): Promise<MultimodalReferenceImage[]> {
  if (urls.length === 0 || !isUploadUuid(userId)) {
    return [];
  }
  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return [];
  }
  const loaded: MultimodalReferenceImage[] = [];
  for (const url of urls.slice(0, 4)) {
    const fileId = url.split("file_id=")[1]?.trim();
    if (!fileId || !isUploadUuid(fileId)) continue;
    try {
      const { data, error } = await supabase.storage
        .from("design-assets")
        .download(canonicalUploadPath(userId, fileId));
      if (error || !data) continue;
      const buf = Buffer.from(await data.arrayBuffer());
      if (buf.length > 0 && buf.length <= 5 * 1024 * 1024) {
        loaded.push({
          fileId,
          mimeType: "image/png",
          base64: buf.toString("base64")
        });
      }
    } catch {
      // Non-fatal vision load fallback.
    }
  }
  return loaded;
}

export async function POST(request: Request) {
  const account = await getAccountSessionFromCookies();
  if (!account) {
    return NextResponse.json(
      { error: "Create an account to generate designs." },
      { status: 401 }
    );
  }

  const rateLimit = checkRateLimit({
    namespace: "design-generate",
    key: `${account.userId}:${getRequestIp(request)}`,
    limit: 10,
    windowMs: 60 * 60 * 1000
  });
  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit, "Design generation limit reached. Try again later.");
  }

  const parsedRequest = generateRequestSchema.safeParse(await request.json().catch(() => undefined));
  if (!parsedRequest.success) {
    return NextResponse.json(
      { error: "Design generation request failed validation." },
      { status: 400 }
    );
  }
  const payload = parsedRequest.data;

  try {
    const referenceImages = await loadMultimodalReferenceImages(account.userId, payload.referenceImageUrls);
    const result = await generateDesignSpec({
      enhancedBrief: payload.enhancedBrief,
      productType: payload.productType,
      printProfile: payload.printProfile,
      pdfxLevel: payload.pdfxLevel || "PDF/X-1a:2001",
      cropMarks: payload.cropMarks !== false,
      accentBar: payload.accentBar,
      sides: payload.sides,
      referenceImageUrls: payload.referenceImageUrls,
      referenceImages,
      designIteration: payload.designIteration || 1
    });

    const parsed = layoutSpecSchema.safeParse(result.layoutSpec);
    if (!parsed.success) {
      const issues = sanitizeValidationIssues(parsed.error.issues);
      console.error("AI generated invalid layout spec:", JSON.stringify(issues, null, 2));
      return NextResponse.json(
        {
          error: "The AI generated an invalid layout. Please try again with a more detailed brief.",
          issues
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      success: true,
      designId: randomUUID(),
      layoutSpec: parsed.data,
      designRationale: result.designRationale,
      assetPrompts: result.assetPrompts
    });
  } catch (error) {
    console.error("Design generation failed", { error: describeServerError(error) });
    return NextResponse.json(
      {
        error: "Design generation failed. Check AI provider configuration."
      },
      { status: 500 }
    );
  }
}
