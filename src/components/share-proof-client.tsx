"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, FileCheck2, Loader2, MessageSquareWarning } from "lucide-react";
import { ProofPreview } from "@/components/proof-preview";
import { PRINT_PROFILES, PRODUCT_PROFILES } from "@/lib/print/constants";
import type { LayoutSpec } from "@/lib/print/layout-spec";

interface ShareProofClientProps {
  token: string;
  clientName: string;
  jobName: string;
  spec: LayoutSpec;
  initialStatus: "pending" | "approved" | "changes_requested";
  initialSignerName?: string | null;
  initialSignerNotes?: string | null;
  initialSignedAt?: string | null;
  previewUrl?: string;
  backPreviewUrl?: string;
  expiresAt: string;
}

export function ShareProofClient({
  token,
  clientName,
  jobName,
  spec,
  initialStatus,
  initialSignerName,
  initialSignerNotes,
  initialSignedAt,
  previewUrl,
  backPreviewUrl,
  expiresAt
}: ShareProofClientProps) {
  const [activeSide, setActiveSide] = useState<"front" | "back">("front");
  const [status, setStatus] = useState(initialStatus);
  const [signerName, setSignerName] = useState(initialSignerName ?? "");
  const [signerEmail, setSignerEmail] = useState("");
  const [signerNotes, setSignerNotes] = useState(initialSignerNotes ?? "");
  const [signedAt, setSignedAt] = useState(initialSignedAt ?? null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const profile = PRODUCT_PROFILES[spec.productType];
  const iccLabel = PRINT_PROFILES[spec.printProfile]?.label ?? spec.printProfile;

  async function submitDecision(nextStatus: "approved" | "changes_requested") {
    setError(null);
    setNotice(null);
    setPending(true);
    try {
      const response = await fetch(`/api/share/${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          signerName,
          signerEmail,
          signerNotes
        })
      });
      const payload = (await response.json().catch(() => undefined)) as {
        error?: string;
        signOff?: { status: "approved" | "changes_requested"; signerName: string; signerNotes: string | null; signedAt: string };
      } | undefined;
      if (!response.ok || !payload?.signOff) {
        setError(payload?.error ?? "Could not record your proof review.");
        return;
      }
      setStatus(payload.signOff.status);
      setSignedAt(payload.signOff.signedAt);
      setNotice(
        payload.signOff.status === "approved"
          ? "Proof approved for print production."
          : "Change request recorded for the print designer."
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-[8px] border border-border bg-surface p-5">
          <div>
            <Link className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand" href="/">
              <FileCheck2 aria-hidden className="h-4 w-4" />
              Trim Proof · Client Proof Review
            </Link>
            <h1 className="mt-2 font-display text-2xl font-bold text-surface-ink sm:text-3xl">
              {jobName || `${profile.label} Proof`}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {clientName ? `Prepared for ${clientName} · ` : ""}
              {profile.label} ({profile.trimWidthIn} × {profile.trimHeightIn} in trim · +{profile.bleedIn} in bleed · {iccLabel})
            </p>
          </div>
          <div className="text-right">
            <span
              className={`inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-xs font-bold uppercase tracking-wider ${
                status === "approved"
                  ? "bg-success/15 text-success"
                  : status === "changes_requested"
                    ? "bg-danger/15 text-danger"
                    : "bg-brand-soft text-brand"
              }`}
            >
              {status === "approved" ? "Approved for print" : status === "changes_requested" ? "Changes requested" : "Awaiting sign-off"}
            </span>
            <p className="mt-1.5 text-xs text-muted">Expires {new Date(expiresAt).toLocaleDateString()}</p>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="overflow-hidden rounded-[8px] border border-border bg-surface">
            <ProofPreview
              activeSide={activeSide}
              backPreviewUrl={backPreviewUrl}
              onSideChange={setActiveSide}
              previewUrl={previewUrl}
              spec={spec}
            />
          </div>

          <aside className="rounded-[8px] border border-border bg-surface p-5">
            <h2 className="font-display text-lg font-bold text-surface-ink">Print Proof Sign-Off</h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              Verify spelling, phone numbers, URLs, QR codes, bleed, and safe-area margins before approving this layout for PDF/X-1a print production.
            </p>

            {signedAt ? (
              <div className="mt-4 rounded-[8px] border border-border bg-background p-3 text-xs">
                <p className="font-bold text-surface-ink">
                  Last review: {status === "approved" ? "Approved" : "Changes requested"} by {signerName || "Client"}
                </p>
                <p className="mt-0.5 text-muted">{new Date(signedAt).toLocaleString()}</p>
              </div>
            ) : null}

            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                void submitDecision("approved");
              }}
            >
              <div className="grid gap-1 text-xs font-semibold text-surface-ink">
                <label htmlFor="share-signer-name">Your full name</label>
                <input
                  className="h-10 rounded-[8px] border border-border bg-background px-3 text-sm font-medium text-surface-ink"
                  id="share-signer-name"
                  onChange={(e) => setSignerName(e.target.value)}
                  placeholder="Mara Vale"
                  required
                  type="text"
                  value={signerName}
                />
              </div>

              <div className="grid gap-1 text-xs font-semibold text-surface-ink">
                <label htmlFor="share-signer-email">Your email</label>
                <input
                  className="h-10 rounded-[8px] border border-border bg-background px-3 text-sm font-medium text-surface-ink"
                  id="share-signer-email"
                  onChange={(e) => setSignerEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  type="email"
                  value={signerEmail}
                />
              </div>

              <div className="grid gap-1 text-xs font-semibold text-surface-ink">
                <label htmlFor="share-signer-notes">Notes or requested edits (optional)</label>
                <textarea
                  className="h-24 resize-none rounded-[8px] border border-border bg-background p-3 text-sm font-medium text-surface-ink"
                  id="share-signer-notes"
                  onChange={(e) => setSignerNotes(e.target.value)}
                  placeholder="Confirm phone number, or list any text/color revisions..."
                  value={signerNotes}
                />
              </div>

              {error ? <p className="rounded-[6px] bg-danger/10 px-3 py-2 text-xs font-semibold text-danger">{error}</p> : null}
              {notice ? <p className="rounded-[6px] bg-success/10 px-3 py-2 text-xs font-semibold text-success">{notice}</p> : null}

              <div className="grid gap-2 pt-1">
                <button
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] bg-surface-ink px-4 text-sm font-bold text-white transition hover:opacity-92 disabled:opacity-60"
                  disabled={pending}
                  type="submit"
                >
                  {pending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <CheckCircle2 aria-hidden className="h-4 w-4" />}
                  Approve proof for print
                </button>
                <button
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] border border-border bg-background px-4 text-xs font-bold text-surface-ink transition hover:border-danger hover:text-danger disabled:opacity-60"
                  disabled={pending}
                  onClick={() => void submitDecision("changes_requested")}
                  type="button"
                >
                  <MessageSquareWarning aria-hidden className="h-4 w-4" />
                  Request changes
                </button>
              </div>
            </form>
          </aside>
        </div>
      </div>
    </main>
  );
}
