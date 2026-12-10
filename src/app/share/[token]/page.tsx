import type { Metadata } from "next";
import Link from "next/link";
import { ShareProofClient } from "@/components/share-proof-client";
import { createServiceSupabaseClient } from "@/lib/db/supabase";
import { layoutSpecSchema } from "@/lib/print/layout-spec";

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

  const { data } = await supabase
    .from("proof_shares")
    .select("token, client_name, job_name, layout_spec, status, signer_name, signer_notes, signed_at, expires_at")
    .eq("token", token)
    .maybeSingle();

  if (!data || new Date(data.expires_at).getTime() <= Date.now()) {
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

  const parsedSpec = layoutSpecSchema.safeParse(data.layout_spec);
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

  const status =
    data.status === "approved" || data.status === "changes_requested" ? data.status : "pending";

  return (
    <ShareProofClient
      clientName={data.client_name}
      expiresAt={data.expires_at}
      initialSignedAt={data.signed_at}
      initialSignerName={data.signer_name}
      initialSignerNotes={data.signer_notes}
      initialStatus={status}
      jobName={data.job_name}
      spec={parsedSpec.data}
      token={data.token}
    />
  );
}
