import type { Metadata } from "next";
import Link from "next/link";
import { ShareProofClient } from "@/components/share-proof-client";
import { createServiceSupabaseClient } from "@/lib/db/supabase";
import { EXPORT_VAULT_BUCKET } from "@/lib/print/export-vault";
import { layoutSpecSchema } from "@/lib/print/layout-spec";
import { isMissingRelationError, readShareFallbackByToken } from "@/lib/print/proof-share-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Client Proof Review",
  description: "Review and approve a Trim Proof print specification before PDF/X-1a production export.",
  robots: {
    index: false,
    follow: false
  }
};

interface SharePageProps {
  params: Promise<{ token: string }>;
}

export default async function ShareProofPage({ params }: SharePageProps) {
  const { token } = await params;
  const supabase = createServiceSupabaseClient();

  if (!supabase || !/^[A-Za-z0-9_-]{12,64}$/.test(token)) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-4 text-foreground">
        <div className="max-w-md rounded-[8px] border border-border bg-surface p-6 text-center">
          <h1 className="font-display text-2xl font-bold text-surface-ink">Invalid proof link</h1>
          <p className="mt-2 text-sm text-muted">This proof review link is invalid or unavailable.</p>
          <Link className="mt-5 inline-flex h-10 items-center rounded-[8px] bg-surface-ink px-4 text-sm font-bold text-white" href="/">
            Go to Trim Proof
          </Link>
        </div>
      </main>
    );
  }

  const { data, error } = await supabase
    .from("proof_shares")
    .select("token, client_name, job_name, layout_spec, status, signer_name, signer_notes, signed_at, expires_at")
    .eq("token", token)
    .maybeSingle();

  let row:
    | {
        token: string;
        client_name: string;
        job_name: string;
        layout_spec: unknown;
        status: string;
        signer_name: string | null;
        signer_notes: string | null;
        signed_at: string | null;
        expires_at: string;
      }
    | undefined = data ?? undefined;

  if (!row && isMissingRelationError(error, "proof_shares")) {
    const fb = await readShareFallbackByToken(supabase, token);
    if (fb) {
      row = {
        token: fb.token,
        client_name: fb.clientName,
        job_name: fb.jobName,
        layout_spec: fb.layoutSpec,
        status: fb.status,
        signer_name: fb.signerName,
        signer_notes: fb.signerNotes,
        signed_at: fb.signedAt,
        expires_at: fb.expiresAt
      };
    }
  }

  if (!row || new Date(row.expires_at).getTime() <= Date.now()) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-4 text-foreground">
        <div className="max-w-md rounded-[8px] border border-border bg-surface p-6 text-center">
          <h1 className="font-display text-2xl font-bold text-surface-ink">Proof link expired or not found</h1>
          <p className="mt-2 text-sm text-muted">Ask the designer for an updated Trim Proof client review link.</p>
          <Link className="mt-5 inline-flex h-10 items-center rounded-[8px] bg-surface-ink px-4 text-sm font-bold text-white" href="/">
            Go to Trim Proof
          </Link>
        </div>
      </main>
    );
  }

  const parsedSpec = layoutSpecSchema.safeParse(row.layout_spec);
  if (!parsedSpec.success) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-4 text-foreground">
        <div className="max-w-md rounded-[8px] border border-border bg-surface p-6 text-center">
          <h1 className="font-display text-2xl font-bold text-surface-ink">Proof data unavailable</h1>
          <p className="mt-2 text-sm text-muted">This proof specification could not be rendered.</p>
        </div>
      </main>
    );
  }

  // Rewrite uploaded asset URLs to token-scoped /api/share/[token]?asset=... and attach rendered preview PNGs if stored
  const rewriteSlots = (slots: typeof parsedSpec.data.assetSlots) =>
    slots.map((s) =>
      s.sourceUploadId ? { ...s, sourceUploadUrl: `/api/share/${encodeURIComponent(token)}?asset=${encodeURIComponent(s.sourceUploadId)}` } : s
    );
  const clientSpec = {
    ...parsedSpec.data,
    assetSlots: rewriteSlots(parsedSpec.data.assetSlots),
    ...(parsedSpec.data.backPage
      ? { backPage: { ...parsedSpec.data.backPage, assetSlots: rewriteSlots(parsedSpec.data.backPage.assetSlots) } }
      : {})
  };

  let previewUrl: string | undefined;
  let backPreviewUrl: string | undefined;
  if (typeof supabase.storage?.from === "function") {
    const { data: shareFiles } = await supabase.storage.from(EXPORT_VAULT_BUCKET).list(`_shares/${token}`, { limit: 20 });
    const names = new Set((shareFiles ?? []).map((f) => f.name));
    if (names.has("front-preview.png")) {
      previewUrl = `/api/share/${encodeURIComponent(token)}?asset=front-preview`;
    }
    if (names.has("back-preview.png")) {
      backPreviewUrl = `/api/share/${encodeURIComponent(token)}?asset=back-preview`;
    }
  }

  const status =
    row.status === "approved" || row.status === "changes_requested" ? row.status : "pending";

  return (
    <ShareProofClient
      backPreviewUrl={backPreviewUrl}
      clientName={row.client_name}
      expiresAt={row.expires_at}
      initialSignedAt={row.signed_at}
      initialSignerName={row.signer_name}
      initialSignerNotes={row.signer_notes}
      initialStatus={status}
      jobName={row.job_name}
      previewUrl={previewUrl}
      spec={clientSpec}
      token={row.token}
    />
  );
}
