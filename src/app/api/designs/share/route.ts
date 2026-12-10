import { randomBytes, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAccountSessionFromCookies } from "@/lib/auth/account-server";
import { createServiceSupabaseClient } from "@/lib/db/supabase";
import { layoutSpecSchema } from "@/lib/print/layout-spec";
import {
  isMissingRelationError,
  listUserSharesFallback,
  saveShareFallback,
  type StoredShareRecord
} from "@/lib/print/proof-share-store";
import { getSiteOrigin } from "@/lib/seo/site-url";
import { describeServerError } from "@/lib/security/server-error";
import { checkRateLimit, getRequestIp, rateLimitResponse } from "@/lib/security/request";
import type { Json } from "@/types/supabase";

export const runtime = "nodejs";

const createShareSchema = z.object({
  savedDesignId: z.string().uuid().optional().nullable(),
  vaultId: z.string().uuid().optional().nullable(),
  clientName: z.string().trim().max(140).optional(),
  jobName: z.string().trim().max(140).optional(),
  layoutSpec: layoutSpecSchema
});

export async function GET(request: Request) {
  const account = await getAccountSessionFromCookies();
  if (!account) {
    return NextResponse.json({ error: "Sign in to view proof share links." }, { status: 401 });
  }
  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const savedDesignId = new URL(request.url).searchParams.get("savedDesignId");
  let query = supabase
    .from("proof_shares")
    .select("id, token, saved_design_id, vault_id, client_name, job_name, product_type, status, signer_name, signer_email, signer_notes, signed_at, expires_at, created_at")
    .eq("user_id", account.userId)
    .order("created_at", { ascending: false })
    .limit(20);

  if (savedDesignId) {
    query = query.eq("saved_design_id", savedDesignId);
  }

  const { data, error } = await query;
  const origin = getSiteOrigin();
  if (error) {
    if (isMissingRelationError(error, "proof_shares")) {
      const storageShares = await listUserSharesFallback(supabase, account.userId, savedDesignId);
      return NextResponse.json({
        shares: storageShares.map((row) => ({
          id: row.id,
          token: row.token,
          url: `${origin}/share/${row.token}`,
          savedDesignId: row.savedDesignId,
          vaultId: row.vaultId,
          clientName: row.clientName,
          jobName: row.jobName,
          productType: row.productType,
          status: row.status,
          signerName: row.signerName,
          signerEmail: row.signerEmail,
          signerNotes: row.signerNotes,
          signedAt: row.signedAt,
          expiresAt: row.expiresAt,
          createdAt: row.createdAt
        }))
      });
    }
    console.error("Failed to list proof shares", { error: describeServerError(error) });
    return NextResponse.json({ error: "Could not load share links." }, { status: 500 });
  }
  const shares = (data ?? []).map((row) => ({
    id: row.id,
    token: row.token,
    url: `${origin}/share/${row.token}`,
    savedDesignId: row.saved_design_id,
    vaultId: row.vault_id,
    clientName: row.client_name,
    jobName: row.job_name,
    productType: row.product_type,
    status: row.status,
    signerName: row.signer_name,
    signerEmail: row.signer_email,
    signerNotes: row.signer_notes,
    signedAt: row.signed_at,
    expiresAt: row.expires_at,
    createdAt: row.created_at
  }));

  return NextResponse.json({ shares });
}

export async function POST(request: Request) {
  const account = await getAccountSessionFromCookies();
  if (!account) {
    return NextResponse.json({ error: "Sign in to share proofs with clients." }, { status: 401 });
  }

  const rateLimit = checkRateLimit({
    namespace: "create-proof-share",
    key: `${account.userId}:${getRequestIp(request)}`,
    limit: 20,
    windowMs: 60 * 60 * 1000
  });
  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit, "Too many share links created. Try again later.");
  }

  const parsed = createShareSchema.safeParse(await request.json().catch(() => undefined));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid proof share request." }, { status: 400 });
  }

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const token = randomBytes(18).toString("base64url");
  const { data, error } = await supabase
    .from("proof_shares")
    .insert({
      token,
      user_id: account.userId,
      saved_design_id: parsed.data.savedDesignId ?? null,
      vault_id: parsed.data.vaultId ?? null,
      client_name: parsed.data.clientName?.trim() ?? "",
      job_name: parsed.data.jobName?.trim() ?? "",
      product_type: parsed.data.layoutSpec.productType,
      layout_spec: parsed.data.layoutSpec as unknown as Json,
      status: "pending"
    })
    .select("id, token, client_name, job_name, product_type, status, expires_at, created_at")
    .single();

  const origin = getSiteOrigin();
  if (error || !data) {
    if (isMissingRelationError(error, "proof_shares")) {
      const nowIso = new Date().toISOString();
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      const fallbackRecord: StoredShareRecord = {
        id: randomUUID(),
        token,
        userId: account.userId,
        savedDesignId: parsed.data.savedDesignId ?? null,
        vaultId: parsed.data.vaultId ?? null,
        clientName: parsed.data.clientName?.trim() ?? "",
        jobName: parsed.data.jobName?.trim() ?? "",
        productType: parsed.data.layoutSpec.productType,
        layoutSpec: parsed.data.layoutSpec,
        status: "pending",
        signerName: null,
        signerEmail: null,
        signerNotes: null,
        signedAt: null,
        expiresAt,
        createdAt: nowIso
      };
      if (await saveShareFallback(supabase, fallbackRecord)) {
        return NextResponse.json({
          share: {
            id: fallbackRecord.id,
            token: fallbackRecord.token,
            url: `${origin}/share/${fallbackRecord.token}`,
            clientName: fallbackRecord.clientName,
            jobName: fallbackRecord.jobName,
            productType: fallbackRecord.productType,
            status: fallbackRecord.status,
            expiresAt: fallbackRecord.expiresAt,
            createdAt: fallbackRecord.createdAt
          }
        });
      }
    }
    console.error("Failed to create proof share", { error: describeServerError(error) });
    return NextResponse.json({ error: "Could not create client share link." }, { status: 500 });
  }

  return NextResponse.json({
    share: {
      id: data.id,
      token: data.token,
      url: `${origin}/share/${data.token}`,
      clientName: data.client_name,
      jobName: data.job_name,
      productType: data.product_type,
      status: data.status,
      expiresAt: data.expires_at,
      createdAt: data.created_at
    }
  });
}
