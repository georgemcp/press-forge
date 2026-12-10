import { NextResponse } from "next/server";
import { z } from "zod";
import { createServiceSupabaseClient } from "@/lib/db/supabase";
import { isMissingRelationError, readShareFallbackByToken, saveShareFallback } from "@/lib/print/proof-share-store";
import { checkRateLimit, getRequestIp, rateLimitResponse } from "@/lib/security/request";
import { describeServerError } from "@/lib/security/server-error";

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

export async function GET(_request: Request, { params }: ShareRouteContext) {
  const { token } = await params;
  if (!token || !tokenPattern.test(token)) {
    return NextResponse.json({ error: "Invalid proof share link." }, { status: 400 });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Proof service unavailable." }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("proof_shares")
    .select("token, client_name, job_name, product_type, layout_spec, status, signer_name, signer_notes, signed_at, expires_at")
    .eq("token", token)
    .maybeSingle();

  if (error || !data) {
    if (isMissingRelationError(error, "proof_shares")) {
      const fb = await readShareFallbackByToken(supabase, token);
      if (!fb) {
        return NextResponse.json({ error: "Proof share link was not found." }, { status: 404 });
      }
      if (new Date(fb.expiresAt).getTime() <= Date.now()) {
        return NextResponse.json({ error: "This proof share link has expired." }, { status: 410 });
      }
      return NextResponse.json({
        share: {
          token: fb.token,
          clientName: fb.clientName,
          jobName: fb.jobName,
          productType: fb.productType,
          layoutSpec: fb.layoutSpec,
          status: fb.status,
          signerName: fb.signerName,
          signerNotes: fb.signerNotes,
          signedAt: fb.signedAt,
          expiresAt: fb.expiresAt
        }
      });
    }
    return NextResponse.json({ error: "Proof share link was not found." }, { status: 404 });
  }
  if (new Date(data.expires_at).getTime() <= Date.now()) {
    return NextResponse.json({ error: "This proof share link has expired." }, { status: 410 });
  }

  return NextResponse.json({
    share: {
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
