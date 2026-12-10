import { NextResponse } from "next/server";
import { z } from "zod";
import { getAccountSessionFromCookies } from "@/lib/auth/account-server";
import { createServiceSupabaseClient } from "@/lib/db/supabase";
import { PRODUCT_TYPES } from "@/lib/print/constants";
import { describeServerError } from "@/lib/security/server-error";
import type { Json } from "@/types/supabase";
import { layoutSpecSchema, type LayoutSpec } from "@/lib/print/layout-spec";
import { briefEnhancementSchema, type BriefEnhancementResult } from "@/lib/ai/brief-enhancer";

export const runtime = "nodejs";

const uploadReferenceSchema = z.string().max(200).regex(/^\/api\/upload\?file_id=[0-9a-f-]{36}$/i);
const saveDesignSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(200).optional(),
  clientName: z.string().trim().max(140).optional(),
  jobName: z.string().trim().max(140).optional(),
  brief: z.string().max(6000).optional(),
  enhancedBrief: briefEnhancementSchema.nullable().optional(),
  layoutSpec: layoutSpecSchema,
  designRationale: z.string().max(4000).optional(),
  productType: z.enum(PRODUCT_TYPES).optional(),
  referenceImageUrls: z.array(uploadReferenceSchema).max(8).optional(),
  iterationCount: z.number().int().min(1).max(100).optional()
});

export interface SavedDesign {
  id: string;
  userId: string;
  name: string;
  clientName: string;
  jobName: string;
  brief: string;
  enhancedBrief: BriefEnhancementResult | null;
  layoutSpec: LayoutSpec;
  designRationale: string | null;
  productType: string;
  referenceImageUrls: string[];
  iterationCount: number;
  createdAt: string;
  updatedAt: string;
}

export async function GET(request: Request) {
  const account = await getAccountSessionFromCookies();
  if (!account) {
    return NextResponse.json({ error: "Sign in to view your saved designs." }, { status: 401 });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 500 });
  }

  const { searchParams } = new URL(request.url);
  const designId = searchParams.get("id");

  if (designId) {
    const { data, error } = await supabase
      .from("saved_designs")
      .select("*")
      .eq("id", designId)
      .eq("user_id", account.userId)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Design not found." }, { status: 404 });
    }

    const row = data as Record<string, unknown>;
    const parsedSpec = layoutSpecSchema.safeParse(row.layout_spec);
    if (!parsedSpec.success) {
      return NextResponse.json({ error: "Saved design data failed validation." }, { status: 422 });
    }
    return NextResponse.json({
      design: {
        id: row.id as string,
        userId: row.user_id as string,
        name: (row.name as string) || "Untitled Design",
        clientName: (row.client_name as string) || "",
        jobName: (row.job_name as string) || "",
        brief: (row.brief as string) || "",
        enhancedBrief: (row.enhanced_brief as BriefEnhancementResult | null) || null,
        layoutSpec: parsedSpec.data,
        designRationale: (row.design_rationale as string) || null,
        productType: (row.product_type as string) || "business_card",
        referenceImageUrls: (row.reference_image_urls as string[]) || [],
        iterationCount: (row.iteration_count as number) || 1,
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string
      }
    });
  }

  const limit = Math.min(Number(searchParams.get("limit")) || 20, 50);

  const { data, error } = await supabase
    .from("saved_designs")
    .select("*")
    .eq("user_id", account.userId)
    .order("updated_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Failed to list designs", { error: describeServerError(error) });
    return NextResponse.json({ error: "Failed to load designs." }, { status: 500 });
  }

  const designs: SavedDesign[] = (data || []).map((row: Record<string, unknown>) => ({
    id: row.id as string,
    userId: row.user_id as string,
    name: (row.name as string) || "Untitled Design",
    clientName: (row.client_name as string) || "",
    jobName: (row.job_name as string) || "",
    brief: (row.brief as string) || "",
    enhancedBrief: (row.enhanced_brief as BriefEnhancementResult | null) || null,
    layoutSpec: row.layout_spec as LayoutSpec,
    designRationale: (row.design_rationale as string) || null,
    productType: (row.product_type as string) || "business_card",
    referenceImageUrls: (row.reference_image_urls as string[]) || [],
    iterationCount: (row.iteration_count as number) || 1,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string
  }));

  return NextResponse.json({ designs });
}

export async function DELETE(request: Request) {
  const account = await getAccountSessionFromCookies();
  if (!account) {
    return NextResponse.json({ error: "Sign in to delete designs." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const designId = searchParams.get("id");
  if (!designId) {
    return NextResponse.json({ error: "Missing design id." }, { status: 400 });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 500 });
  }

  const { error } = await supabase
    .from("saved_designs")
    .delete()
    .eq("id", designId)
    .eq("user_id", account.userId);

  if (error) {
    console.error("Failed to delete design", { error: describeServerError(error) });
    return NextResponse.json({ error: "Failed to delete design." }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

export async function POST(request: Request) {
  const account = await getAccountSessionFromCookies();
  if (!account) {
    return NextResponse.json({ error: "Sign in to save designs." }, { status: 401 });
  }

  const parsed = saveDesignSchema.safeParse(await request.json().catch(() => undefined));
  if (!parsed.success) {
    return NextResponse.json({ error: "Saved design request failed validation." }, { status: 400 });
  }
  const payload = parsed.data;

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 500 });
  }

  const designData = {
    user_id: account.userId,
    name: payload.name || "Untitled Design",
    client_name: payload.clientName ?? "",
    job_name: payload.jobName ?? "",
    brief: payload.brief || "",
    enhanced_brief: (payload.enhancedBrief as Json) || null,
    layout_spec: payload.layoutSpec as unknown as Json,
    design_rationale: payload.designRationale || null,
    product_type: payload.productType || payload.layoutSpec.productType || "business_card",
    reference_image_urls: payload.referenceImageUrls || [],
    iteration_count: payload.iterationCount || 1
  };

  if (payload.id) {
    const { data, error } = await supabase
      .from("saved_designs")
      .update(designData)
      .eq("id", payload.id)
      .eq("user_id", account.userId)
      .select("id")
      .single();

    if (error) {
      console.error("Failed to update design", { error: describeServerError(error) });
      return NextResponse.json({ error: "Failed to update design." }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: data.id });
  }

  const { data, error } = await supabase
    .from("saved_designs")
    .insert(designData)
    .select("id")
    .single();

  if (error) {
    console.error("Failed to save design", { error: describeServerError(error) });
    return NextResponse.json({ error: "Failed to save design." }, { status: 500 });
  }

  return NextResponse.json({ success: true, id: data.id });
}
