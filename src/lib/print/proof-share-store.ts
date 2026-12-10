import { EXPORT_VAULT_BUCKET } from "@/lib/print/export-vault";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";

export interface StoredShareRecord {
  id: string;
  token: string;
  userId: string;
  savedDesignId: string | null;
  vaultId: string | null;
  clientName: string;
  jobName: string;
  productType: string;
  layoutSpec: unknown;
  status: "pending" | "approved" | "changes_requested";
  signerName: string | null;
  signerEmail: string | null;
  signerNotes: string | null;
  signedAt: string | null;
  expiresAt: string;
  createdAt: string;
}

export function isMissingRelationError(error: { code?: string; message?: string } | null | undefined, relation: string) {
  if (!error) return false;
  const code = (error.code ?? "").toUpperCase();
  const msg = (error.message ?? "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    code === "42703" ||
    msg.includes(relation.toLowerCase()) ||
    msg.includes("does not exist") ||
    msg.includes("schema cache")
  );
}

export async function saveShareFallback(supabase: SupabaseClient<Database>, record: StoredShareRecord) {
  const jsonBytes = Buffer.from(JSON.stringify(record), "utf8");
  const [{ error: tokenErr }, { error: userErr }] = await Promise.all([
    supabase.storage.from(EXPORT_VAULT_BUCKET).upload(`_shares/${record.token}.json`, jsonBytes, {
      contentType: "application/json",
      upsert: true
    }),
    supabase.storage.from(EXPORT_VAULT_BUCKET).upload(`_user_shares/${record.userId}/${record.token}.json`, jsonBytes, {
      contentType: "application/json",
      upsert: true
    })
  ]);
  return !tokenErr && !userErr;
}

export async function readShareFallbackByToken(
  supabase: SupabaseClient<Database>,
  token: string
): Promise<StoredShareRecord | undefined> {
  const { data, error } = await supabase.storage.from(EXPORT_VAULT_BUCKET).download(`_shares/${token}.json`);
  if (error || !data) return undefined;
  try {
    return JSON.parse(await data.text()) as StoredShareRecord;
  } catch {
    return undefined;
  }
}

export async function listUserSharesFallback(
  supabase: SupabaseClient<Database>,
  userId: string,
  savedDesignId?: string | null
): Promise<StoredShareRecord[]> {
  const { data: entries, error } = await supabase.storage
    .from(EXPORT_VAULT_BUCKET)
    .list(`_user_shares/${userId}`, { limit: 25, sortBy: { column: "created_at", order: "desc" } });
  if (error || !entries || entries.length === 0) return [];
  const records = await Promise.all(
    entries
      .filter((e) => e.name.endsWith(".json"))
      .map(async (e) => {
        const { data } = await supabase.storage.from(EXPORT_VAULT_BUCKET).download(`_user_shares/${userId}/${e.name}`);
        if (!data) return undefined;
        try {
          return JSON.parse(await data.text()) as StoredShareRecord;
        } catch {
          return undefined;
        }
      })
  );
  return records
    .filter((r): r is StoredShareRecord => Boolean(r && (!savedDesignId || r.savedDesignId === savedDesignId)))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}
