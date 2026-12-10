import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { createServiceSupabaseClient } from "@/lib/db/supabase";
import { describeServerError } from "@/lib/security/server-error";
import type { Json } from "@/types/supabase";
import { computeSlotPromptCacheKey, hasCachedAssetForSlot } from "./assets";
import { getLayoutPages, type LayoutSpec } from "./layout-spec";
import type { PreflightReport } from "./preflight";

export const FREE_AI_PREVIEW_LIMIT = 3;
export const EXPORT_VAULT_BUCKET = "export-vault";

export interface ExportVaultItem {
  id: string;
  jobId: string;
  savedDesignId: string | null;
  exportKind: "studio" | "pdf_fix" | "batch_csv";
  title: string;
  productType: string;
  printProfile: string;
  entitlementSource: string;
  downloadUrl: string;
  sourceUrl?: string;
  svgUrl?: string;
  previewUrl?: string;
  backPreviewUrl?: string;
  reportUrl: string;
  freeReexportExpiresAt: string;
  canFreeReexport: boolean;
  layoutSpec?: LayoutSpec;
  createdAt: string;
}

function vaultObjectPath(userId: string, jobId: string, fileName: string) {
  return `${userId}/${jobId}/${fileName}`;
}

function contentTypeForFile(fileName: string) {
  if (fileName.endsWith(".pdf")) return "application/pdf";
  if (fileName.endsWith(".svg")) return "image/svg+xml";
  if (fileName.endsWith(".png")) return "image/png";
  if (fileName.endsWith(".json")) return "application/json";
  return "application/octet-stream";
}

function isSchemaMissingError(error: { code?: string; message?: string } | null | undefined) {
  if (!error) return false;
  const code = (error.code ?? "").toUpperCase();
  const msg = (error.message ?? "").toLowerCase();
  return code === "42P01" || code === "PGRST205" || code === "42703" || msg.includes("does not exist") || msg.includes("schema cache");
}

function toVaultExportItem(row: {
  id: string;
  jobId: string;
  savedDesignId: string | null;
  exportKind: ExportVaultItem["exportKind"];
  title: string;
  productType: string;
  printProfile: string;
  entitlementSource: string;
  pdfxPath: string;
  sourcePdfPath?: string | null;
  svgMasterPath?: string | null;
  previewPngPath?: string | null;
  backPreviewPngPath?: string | null;
  freeReexportExpiresAt: string;
  layoutSpec?: LayoutSpec | null;
  createdAt: string;
}): ExportVaultItem {
  const fileBase = `/api/exports/proof/files/${row.jobId}`;
  const pdfxName = path.basename(row.pdfxPath);
  const sourceName = row.sourcePdfPath ? path.basename(row.sourcePdfPath) : undefined;
  const svgName = row.svgMasterPath ? path.basename(row.svgMasterPath) : undefined;
  const previewName = row.previewPngPath ? path.basename(row.previewPngPath) : undefined;
  const backPreviewName = row.backPreviewPngPath ? path.basename(row.backPreviewPngPath) : undefined;
  const expiresMs = Date.parse(row.freeReexportExpiresAt);

  return {
    id: row.id,
    jobId: row.jobId,
    savedDesignId: row.savedDesignId,
    exportKind: row.exportKind || "studio",
    title: row.title,
    productType: row.productType,
    printProfile: row.printProfile,
    entitlementSource: row.entitlementSource,
    downloadUrl: `${fileBase}/${pdfxName}`,
    ...(sourceName ? { sourceUrl: `${fileBase}/${sourceName}` } : {}),
    ...(svgName ? { svgUrl: `${fileBase}/${svgName}` } : {}),
    ...(previewName ? { previewUrl: `${fileBase}/${previewName}` } : {}),
    ...(backPreviewName ? { backPreviewUrl: `${fileBase}/${backPreviewName}` } : {}),
    reportUrl: `${fileBase}/preflight-report.json`,
    freeReexportExpiresAt: row.freeReexportExpiresAt,
    canFreeReexport: row.exportKind === "studio" && Number.isFinite(expiresMs) && expiresMs > Date.now(),
    ...(row.layoutSpec ? { layoutSpec: row.layoutSpec } : {}),
    createdAt: row.createdAt
  };
}

async function readStorageQuotaUsed(
  supabase: NonNullable<ReturnType<typeof createServiceSupabaseClient>>,
  userId: string
): Promise<number> {
  if (typeof supabase.storage?.from !== "function") return 0;
  try {
    const { data, error } = await supabase.storage.from(EXPORT_VAULT_BUCKET).download(`${userId}/_ai_preview_quota.json`);
    if (error || !data) return 0;
    const parsed = JSON.parse(await data.text()) as { used?: unknown };
    return typeof parsed.used === "number" ? Math.max(0, parsed.used) : 0;
  } catch {
    return 0;
  }
}

async function writeStorageQuotaUsed(
  supabase: NonNullable<ReturnType<typeof createServiceSupabaseClient>>,
  userId: string,
  used: number
) {
  if (typeof supabase.storage?.from !== "function") return;
  try {
    await supabase.storage
      .from(EXPORT_VAULT_BUCKET)
      .upload(`${userId}/_ai_preview_quota.json`, Buffer.from(JSON.stringify({ used, updatedAt: new Date().toISOString() })), {
        contentType: "application/json",
        upsert: true
      });
  } catch {
    // Non-fatal quota storage fallback write.
  }
}

async function listStorageVaultRecords(
  supabase: NonNullable<ReturnType<typeof createServiceSupabaseClient>>,
  userId: string,
  limit = 25
) {
  if (typeof supabase.storage?.from !== "function") return [];
  try {
    const { data: dirs, error } = await supabase.storage
      .from(EXPORT_VAULT_BUCKET)
      .list(userId, { limit: 60, sortBy: { column: "created_at", order: "desc" } });
    if (error || !dirs) return [];
    const metas = await Promise.all(
      dirs
        .filter((d) => !d.name.startsWith("_"))
        .slice(0, limit)
        .map(async (d) => {
          const { data } = await supabase.storage.from(EXPORT_VAULT_BUCKET).download(`${userId}/${d.name}/vault-meta.json`);
          if (!data) return undefined;
          try {
            return JSON.parse(await data.text()) as {
              id: string;
              jobId: string;
              savedDesignId: string | null;
              exportKind: ExportVaultItem["exportKind"];
              title: string;
              productType: string;
              printProfile: string;
              entitlementSource: string;
              parentVaultId: string | null;
              pdfxPath: string;
              sourcePdfPath?: string | null;
              svgMasterPath?: string | null;
              previewPngPath?: string | null;
              backPreviewPngPath?: string | null;
              freeReexportExpiresAt: string;
              layoutSpec?: LayoutSpec | null;
              createdAt: string;
            };
          } catch {
            return undefined;
          }
        })
    );
    return metas
      .filter((m): m is NonNullable<typeof m> => Boolean(m))
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  } catch {
    return [];
  }
}

export async function checkFreeAiPreviewAllowance(
  userId: string,
  spec: LayoutSpec,
  hasActivePaidEntitlement = false
): Promise<{ allowed: boolean; remaining: number; used: number }> {
  if (hasActivePaidEntitlement) {
    return { allowed: true, remaining: FREE_AI_PREVIEW_LIMIT, used: 0 };
  }

  // Check if every slot in the layout is already cached, uploaded, deterministic, or vector QR (costs $0 AI calls)
  const allSlots = getLayoutPages(spec).flatMap((p) => p.assetSlots);
  const uncachedChecks = await Promise.all(allSlots.map((slot) => hasCachedAssetForSlot(slot)));
  const needsFreshModelCall = uncachedChecks.some((isCached) => !isCached);

  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return { allowed: true, remaining: FREE_AI_PREVIEW_LIMIT, used: 0 };
  }

  try {
    const { data: userRow, error: colErr } = await supabase
      .from("users")
      .select("free_ai_previews_used")
      .eq("id", userId)
      .maybeSingle();

    const useStorageQuota = isSchemaMissingError(colErr);
    const used = useStorageQuota
      ? await readStorageQuotaUsed(supabase, userId)
      : typeof userRow?.free_ai_previews_used === "number"
        ? userRow.free_ai_previews_used
        : 0;

    if (!needsFreshModelCall) {
      return {
        allowed: true,
        remaining: Math.max(0, FREE_AI_PREVIEW_LIMIT - used),
        used
      };
    }

    if (used >= FREE_AI_PREVIEW_LIMIT) {
      return { allowed: false, remaining: 0, used };
    }

    const nextUsed = used + 1;
    if (useStorageQuota) {
      await writeStorageQuotaUsed(supabase, userId, nextUsed);
    } else {
      await supabase.from("users").update({ free_ai_previews_used: nextUsed }).eq("id", userId);
    }

    return {
      allowed: true,
      remaining: Math.max(0, FREE_AI_PREVIEW_LIMIT - nextUsed),
      used: nextUsed
    };
  } catch {
    return { allowed: true, remaining: FREE_AI_PREVIEW_LIMIT, used: 0 };
  }
}

export async function getRemainingFreeAiPreviews(userId: string): Promise<number> {
  const supabase = createServiceSupabaseClient();
  if (!supabase) {
    return FREE_AI_PREVIEW_LIMIT;
  }
  try {
    const { data, error } = await supabase
      .from("users")
      .select("free_ai_previews_used")
      .eq("id", userId)
      .maybeSingle();
    const used = isSchemaMissingError(error)
      ? await readStorageQuotaUsed(supabase, userId)
      : typeof data?.free_ai_previews_used === "number"
        ? data.free_ai_previews_used
        : 0;
    return Math.max(0, FREE_AI_PREVIEW_LIMIT - used);
  } catch {
    return FREE_AI_PREVIEW_LIMIT;
  }
}

export async function persistExportToVault(input: {
  userId: string;
  jobId: string;
  savedDesignId?: string | null;
  exportKind: "studio" | "pdf_fix" | "batch_csv";
  title: string;
  productType: string;
  printProfile: string;
  entitlementSource: "export_credit" | "subscription" | "free_reexport";
  parentVaultId?: string | null;
  freeReexportExpiresAt?: string;
  pdfxFilePath: string;
  sourcePdfFilePath?: string;
  svgMasterFilePath?: string;
  previewPngFilePath?: string;
  backPreviewPngFilePath?: string;
  reportFilePath?: string;
  report: PreflightReport;
  layoutSpec?: LayoutSpec | null;
}): Promise<string | undefined> {
  const supabase = createServiceSupabaseClient();
  if (!supabase || typeof supabase.storage?.from !== "function" || typeof supabase.from !== "function") {
    return undefined;
  }

  try {
    const uploadIfPresent = async (localPath?: string): Promise<string | null> => {
      if (!localPath) return null;
      try {
        const bytes = await fs.readFile(localPath);
        const fileName = path.basename(localPath);
        const remotePath = vaultObjectPath(input.userId, input.jobId, fileName);
        const { error } = await supabase.storage.from(EXPORT_VAULT_BUCKET).upload(remotePath, bytes, {
          contentType: contentTypeForFile(fileName),
          upsert: true
        });
        if (error) {
          console.warn("Export vault storage upload skipped", { error: describeServerError(error.message) });
          return null;
        }
        return remotePath;
      } catch {
        return null;
      }
    };

    const [pdfxPath, sourcePath, svgPath, previewPath, backPreviewPath] = await Promise.all([
      uploadIfPresent(input.pdfxFilePath),
      uploadIfPresent(input.sourcePdfFilePath),
      uploadIfPresent(input.svgMasterFilePath),
      uploadIfPresent(input.previewPngFilePath),
      uploadIfPresent(input.backPreviewPngFilePath)
    ]);
    await uploadIfPresent(input.reportFilePath);

    if (!pdfxPath) {
      return undefined;
    }

    const fallbackId = randomUUID();
    const createdAt = new Date().toISOString();
    const freeReexportExpiresAt =
      input.freeReexportExpiresAt ?? new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

    await supabase.storage
      .from(EXPORT_VAULT_BUCKET)
      .upload(
        vaultObjectPath(input.userId, input.jobId, "vault-meta.json"),
        Buffer.from(
          JSON.stringify({
            id: fallbackId,
            userId: input.userId,
            jobId: input.jobId,
            savedDesignId: input.savedDesignId ?? null,
            exportKind: input.exportKind,
            title: input.title.slice(0, 160),
            productType: input.productType,
            printProfile: input.printProfile,
            entitlementSource: input.entitlementSource,
            parentVaultId: input.parentVaultId ?? null,
            pdfxPath,
            sourcePdfPath: sourcePath,
            svgMasterPath: svgPath,
            previewPngPath: previewPath,
            backPreviewPngPath: backPreviewPath,
            freeReexportExpiresAt,
            layoutSpec: input.layoutSpec ?? null,
            createdAt
          })
        ),
        { contentType: "application/json", upsert: true }
      )
      .catch(() => undefined);

    const { data, error } = await supabase
      .from("export_vault")
      .insert({
        id: fallbackId,
        user_id: input.userId,
        saved_design_id: input.savedDesignId ?? null,
        job_id: input.jobId,
        export_kind: input.exportKind,
        title: input.title.slice(0, 160),
        product_type: input.productType,
        print_profile: input.printProfile,
        pdfx_path: pdfxPath,
        source_pdf_path: sourcePath,
        svg_master_path: svgPath,
        preview_png_path: previewPath,
        back_preview_png_path: backPreviewPath,
        report_json: input.report as unknown as Json,
        layout_spec: (input.layoutSpec ?? null) as unknown as Json | null,
        entitlement_source: input.entitlementSource,
        parent_vault_id: input.parentVaultId ?? null,
        free_reexport_expires_at: freeReexportExpiresAt
      })
      .select("id")
      .single();

    if (error) {
      if (isSchemaMissingError(error)) {
        return fallbackId;
      }
      console.warn("Export vault DB insert skipped", { error: describeServerError(error.message) });
      return fallbackId;
    }
    return data?.id ?? fallbackId;
  } catch (error) {
    console.warn("Export vault persistence skipped", { error: describeServerError(error) });
    return undefined;
  }
}

export async function downloadVaultFileForOwner(
  userId: string,
  jobId: string,
  fileName: string
): Promise<Buffer | undefined> {
  const supabase = createServiceSupabaseClient();
  if (!supabase || typeof supabase.from !== "function" || typeof supabase.storage?.from !== "function") {
    return undefined;
  }
  try {
    const { data: row, error } = await supabase
      .from("export_vault")
      .select("user_id, job_id")
      .eq("job_id", jobId)
      .eq("user_id", userId)
      .maybeSingle();

    if (!row && error && !isSchemaMissingError(error)) {
      return undefined;
    }
    if (!row && !error) {
      return undefined;
    }

    const remotePath = vaultObjectPath(userId, jobId, fileName);
    const { data: blob, error: dlError } = await supabase.storage.from(EXPORT_VAULT_BUCKET).download(remotePath);
    if (dlError || !blob) {
      return undefined;
    }
    return Buffer.from(await blob.arrayBuffer());
  } catch {
    return undefined;
  }
}

export async function verifyEligibleFreeCopyReexport(input: {
  userId: string;
  reexportVaultId?: string;
  savedDesignId?: string;
  nextSpec: LayoutSpec;
}): Promise<{ parentVaultId: string; expiresAt: string } | undefined> {
  if (!input.reexportVaultId && !input.savedDesignId) {
    return undefined;
  }
  const supabase = createServiceSupabaseClient();
  if (!supabase || typeof supabase.from !== "function") {
    return undefined;
  }

  try {
    let query = supabase
      .from("export_vault")
      .select("id, product_type, layout_spec, entitlement_source, parent_vault_id, free_reexport_expires_at")
      .eq("user_id", input.userId)
      .eq("export_kind", "studio")
      .gt("free_reexport_expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1);

    if (input.reexportVaultId) {
      query = query.eq("id", input.reexportVaultId);
    } else if (input.savedDesignId) {
      query = query.eq("saved_design_id", input.savedDesignId);
    }

    const { data: rows, error } = await query;
    let match:
      | {
          id: string;
          product_type: string;
          layout_spec: unknown;
          parent_vault_id: string | null;
          free_reexport_expires_at: string;
        }
      | undefined = rows?.[0];

    if (error && isSchemaMissingError(error)) {
      const storageRecords = await listStorageVaultRecords(supabase, input.userId, 25);
      const found = storageRecords.find(
        (r) =>
          r.exportKind === "studio" &&
          Date.parse(r.freeReexportExpiresAt) > Date.now() &&
          (input.reexportVaultId ? r.id === input.reexportVaultId : r.savedDesignId === input.savedDesignId)
      );
      if (found) {
        match = {
          id: found.id,
          product_type: found.productType,
          layout_spec: found.layoutSpec,
          parent_vault_id: found.parentVaultId,
          free_reexport_expires_at: found.freeReexportExpiresAt
        };
      }
    } else if (error) {
      return undefined;
    }
    if (!match) {
      return undefined;
    }
    if (match.product_type !== input.nextSpec.productType) {
      return undefined;
    }

    // Ensure copy/typo/font/color/QR/logo edits do not smuggle brand-new uncached AI image prompts for free
    const prevSpec = match.layout_spec as Partial<LayoutSpec> | null;
    const prevPromptKeys = new Set(
      [...(prevSpec?.assetSlots ?? []), ...(prevSpec?.backPage?.assetSlots ?? [])]
        .filter((s) => s && s.kind !== "qr" && !s.sourceUploadId)
        .map((s) => computeSlotPromptCacheKey(s))
    );

    const nextAiSlots = getLayoutPages(input.nextSpec)
      .flatMap((p) => p.assetSlots)
      .filter((s) => s.kind !== "qr" && !s.sourceUploadId && s.providerHint !== "deterministic");

    for (const slot of nextAiSlots) {
      const key = computeSlotPromptCacheKey(slot);
      if (!prevPromptKeys.has(key) && !(await hasCachedAssetForSlot(slot))) {
        return undefined;
      }
    }

    return {
      parentVaultId: (match.parent_vault_id as string | null) ?? match.id,
      expiresAt: match.free_reexport_expires_at
    };
  } catch {
    return undefined;
  }
}

export async function listAccountVaultExports(userId: string, limit = 25): Promise<ExportVaultItem[]> {
  const supabase = createServiceSupabaseClient();
  if (!supabase || typeof supabase.from !== "function") {
    return [];
  }

  const { data, error } = await supabase
    .from("export_vault")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(Math.min(50, Math.max(1, limit)));

  if (error) {
    if (isSchemaMissingError(error)) {
      const storageRows = await listStorageVaultRecords(supabase, userId, limit);
      return storageRows.map((row) => toVaultExportItem(row));
    }
    return [];
  }
  if (!data || data.length === 0) {
    const storageRows = await listStorageVaultRecords(supabase, userId, limit);
    return storageRows.map((row) => toVaultExportItem(row));
  }

  return data.map((row) =>
    toVaultExportItem({
      id: row.id,
      jobId: row.job_id,
      savedDesignId: row.saved_design_id,
      exportKind: (row.export_kind as ExportVaultItem["exportKind"]) || "studio",
      title: row.title,
      productType: row.product_type,
      printProfile: row.print_profile,
      entitlementSource: row.entitlement_source,
      pdfxPath: row.pdfx_path,
      sourcePdfPath: row.source_pdf_path,
      svgMasterPath: row.svg_master_path,
      previewPngPath: row.preview_png_path,
      backPreviewPngPath: row.back_preview_png_path,
      freeReexportExpiresAt: row.free_reexport_expires_at,
      layoutSpec: row.layout_spec as unknown as LayoutSpec | null,
      createdAt: row.created_at
    })
  );
}
