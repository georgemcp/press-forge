import { NextResponse } from "next/server";
import { z } from "zod";
import { createServiceSupabaseClient } from "@/lib/db/supabase";
import { EXPORT_VAULT_BUCKET } from "@/lib/print/export-vault";
import { isMissingRelationError, readShareFallbackByToken, saveShareFallback } from "@/lib/print/proof-share-store";
import { checkRateLimit, getRequestIp, rateLimitResponse } from "@/lib/security/request";
import { describeServerError } from "@/lib/security/server-error";
import { isUploadUuid } from "@/lib/security/upload";

export const runtime = "nodejs";

const tokenPattern = /^[A-Za-z0-9_-]{12,64}$/;

const signOffSchema = z.object({
  status: z.enum(["approved", "changes_requested"]),
  signerName: z.string().trim().min(2).max(120),
  signerEmail: z.string().trim().email().max(180),
  signerNotes: z.string().trim().max(1000).optional()
});

interface ShareRouteContext {
  params: Promise<{ token: string }>;
}

export async function GET(request: Request, { params }: ShareRouteContext) {
  const { token } = await params;
  if (!token || !tokenPattern.test(token)) {
    return NextResponse.json({ error: "Invalid proof share link." }, { status: 400 });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Proof service unavailable." }, { status: 503 });
  }

  const assetParam = new URL(request.url).searchParams.get("asset");
  const { data, error } = await supabase
    .from("proof_shares")
    .select("token, client_name, job_name, product_type, layout_spec, status, signer_name, signer_notes, signed_at, expires_at")
    .eq("token", token)
    .maybeSingle();

  let expiresAt = data?.expires_at;
  let shareRecord:
    | {
        token: string;
        clientName: string;
        jobName: string;
        productType: string;
        layoutSpec: unknown;
        status: string;
        signerName: string | null;
        signerNotes: string | null;
        signedAt: string | null;
        expiresAt: string;
      }
    | undefined = data
    ? {
        token: data.token,
        clientName: data.client_name,
        jobName: data.job_name,
        productType: data.product_type,
        layoutSpec: data.layout_spec,
        status: data.status,
        signerName: data.signer_name,
        signerNotes: data.signer_notes,
        signedAt: data.signed_at,
        expiresAt: data.expires_at
      }
    : undefined;

  if (!shareRecord && isMissingRelationError(error, "proof_shares")) {
    const fb = await readShareFallbackByToken(supabase, token);
    if (fb) {
      shareRecord = fb;
      expiresAt = fb.expiresAt;
    }
  }

  if (!shareRecord || !expiresAt) {
    return NextResponse.json({ error: "Proof share link was not found." }, { status: 404 });
  }
  if (new Date(expiresAt).getTime() <= Date.now()) {
    return NextResponse.json({ error: "This proof share link has expired." }, { status: 410 });
  }

  if (assetParam) {
    let storagePath: string | undefined;
    if (assetParam === "front-preview" || assetParam === "back-preview") {
      storagePath = `_shares/${token}/${assetParam}.png`;
    } else if (isUploadUuid(assetParam)) {
      storagePath = `_shares/${token}/upload-${assetParam}`;
    }
    if (!storagePath || typeof supabase.storage?.from !== "function") {
      return NextResponse.json({ error: "Asset not found." }, { status: 404 });
    }
    const { data: blob, error: dlErr } = await supabase.storage.from(EXPORT_VAULT_BUCKET).download(storagePath);
    if (dlErr || !blob) {
      return NextResponse.json({ error: "Asset not found." }, { status: 404 });
    }
    const buf = Buffer.from(await blob.arrayBuffer());
    const textHead = buf.subarray(0, 128).toString("utf8").trimStart();
    const contentType =
      assetParam.endsWith("preview")
        ? "image/png"
        : textHead.startsWith("<svg") || textHead.startsWith("<?xml")
          ? "image/svg+xml"
          : blob.type || "image/png";
    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, max-age=300",
        "X-Content-Type-Options": "nosniff"
      }
    });
  }

  return NextResponse.json({
    share: {
      token: shareRecord.token,
      clientName: shareRecord.clientName,
      jobName: shareRecord.jobName,
      productType: shareRecord.productType,
      layoutSpec: shareRecord.layoutSpec,
      status: shareRecord.status,
      signerName: shareRecord.signerName,
      signerNotes: shareRecord.signerNotes,
      signedAt: shareRecord.signedAt,
      expiresAt: shareRecord.expiresAt
    }
  });
}

export async function POST(request: Request, { params }: ShareRouteContext) {
  const { token } = await params;
  if (!token || !tokenPattern.test(token)) {
    return NextResponse.json({ error: "Invalid proof share link." }, { status: 400 });
  }

  const rateLimit = checkRateLimit({
    namespace: "proof-share-signoff",
    key: `${token}:${getRequestIp(request)}`,
    limit: 12,
    windowMs: 60 * 60 * 1000
  });
  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit, "Too many sign-off attempts. Try again later.");
  }

  const parsed = signOffSchema.safeParse(await request.json().catch(() => undefined));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter your full name and valid email address to record your proof sign-off." },
      { status: 400 }
    );
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Proof service unavailable." }, { status: 503 });
  }

  const { data: existing, error: fetchError } = await supabase
    .from("proof_shares")
    .select("id, expires_at")
    .eq("token", token)
    .maybeSingle();

  if (fetchError || !existing) {
    if (isMissingRelationError(fetchError, "proof_shares")) {
      const fb = await readShareFallbackByToken(supabase, token);
      if (!fb) {
        return NextResponse.json({ error: "Proof share link was not found." }, { status: 404 });
      }
      if (new Date(fb.expiresAt).getTime() <= Date.now()) {
        return NextResponse.json({ error: "This proof share link has expired." }, { status: 410 });
      }
      const signedAt = new Date().toISOString();
      const updatedFallback = {
        ...fb,
        status: parsed.data.status,
        signerName: parsed.data.signerName.trim(),
        signerEmail: parsed.data.signerEmail.trim().toLowerCase(),
        signerNotes: parsed.data.signerNotes?.trim() || null,
        signedAt
      };
      if (await saveShareFallback(supabase, updatedFallback)) {
        return NextResponse.json({
          ok: true,
          signOff: {
            token: updatedFallback.token,
            status: updatedFallback.status,
            signerName: updatedFallback.signerName,
            signerNotes: updatedFallback.signerNotes,
            signedAt: updatedFallback.signedAt
          }
        });
      }
    }
    return NextResponse.json({ error: "Proof share link was not found." }, { status: 404 });
  }
  if (new Date(existing.expires_at).getTime() <= Date.now()) {
    return NextResponse.json({ error: "This proof share link has expired." }, { status: 410 });
  }

  const signedAt = new Date().toISOString();
  const { data: updated, error: updateError } = await supabase
    .from("proof_shares")
    .update({
      status: parsed.data.status,
      signer_name: parsed.data.signerName.trim(),
      signer_email: parsed.data.signerEmail.trim().toLowerCase(),
      signer_notes: parsed.data.signerNotes?.trim() || null,
      signed_at: signedAt
    })
    .eq("id", existing.id)
    .select("token, status, signer_name, signer_notes, signed_at")
    .single();

  if (updateError || !updated) {
    console.error("Failed to record proof sign-off", { error: describeServerError(updateError) });
    return NextResponse.json({ error: "Could not save proof sign-off." }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    signOff: {
      token: updated.token,
      status: updated.status,
      signerName: updated.signer_name,
      signerNotes: updated.signer_notes,
      signedAt: updated.signed_at
    }
  });
}
