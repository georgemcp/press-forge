"use client";

import Link from "next/link";
import type { Dispatch, FormEvent, RefObject } from "react";
import {
  Archive,
  ArrowRight,
  Clock,
  Download,
  FolderOpen,
  Loader2,
  Mail,
  MessageSquare,
  Palette,
  Play,
  Save,
  Send,
  Settings,
  Share2,
  Trash2,
  WalletCards
} from "lucide-react";
import { PRODUCT_PROFILES, type ProductType } from "@/lib/print/constants";
import type { ExportVaultItem } from "@/lib/print/export-vault";
import type {
  CheckoutMode,
  ProofApiResponse,
  WorkspaceAction,
  WorkspaceState
} from "@/lib/print/workspace-reducer-core";

interface WorkspaceRightRailProps {
  accountEmail: string | null;
  isAuthenticated: boolean;
  state: WorkspaceState;
  currentProof: ProofApiResponse | undefined;
  eligibleVaultReexport: ExportVaultItem | undefined;
  advancedLocked: boolean;
  currentAppReturnPath: string;
  chatInputRef: RefObject<HTMLInputElement | null>;
  sharePending: boolean;
  dispatch: Dispatch<WorkspaceAction>;
  handleChatSubmit: (e: FormEvent) => Promise<void>;
  handleGenerateProof: (
    specOverride?: WorkspaceState["spec"],
    variationIdOverride?: string,
    options?: { modeOverride?: "dummy" | "advanced"; previewWithAi?: boolean; reexportVaultId?: string }
  ) => Promise<void>;
  handleSaveDesign: () => Promise<void>;
  handleCreateShareLink: () => Promise<void>;
  handleLoadDesign: (designId: string) => Promise<void>;
  handleDeleteDesign: (designId: string) => Promise<void>;
  startCheckout: (mode: CheckoutMode) => Promise<void>;
  sendAccessLink: () => Promise<void>;
  manageSubscription: () => Promise<void>;
  onSaveGuestDraft: (brief: string, spec: WorkspaceState["spec"]) => void;
}

export default function WorkspaceRightRail({
  accountEmail,
  isAuthenticated,
  state,
  currentProof,
  eligibleVaultReexport,
  advancedLocked,
  currentAppReturnPath,
  chatInputRef,
  sharePending,
  dispatch,
  handleChatSubmit,
  handleGenerateProof,
  handleSaveDesign,
  handleCreateShareLink,
  handleLoadDesign,
  handleDeleteDesign,
  startCheckout,
  sendAccessLink,
  manageSubscription,
  onSaveGuestDraft
}: WorkspaceRightRailProps) {
  return (
    <aside aria-label="AI design chat, exports, and billing" className="flex w-full shrink-0 flex-col overflow-hidden bg-surface-strong/75 xl:w-[390px]">
      {state.designVariations.length > 0 ? (
        <div className="shrink-0 border-b border-border p-3">
          <h2 className="mb-2 flex items-center gap-2 font-display text-sm font-semibold text-surface-ink">
            <Palette aria-hidden className="h-4 w-4 text-accent" />
            Designs ({state.designVariations.length})
          </h2>
          <div className="flex gap-2 overflow-x-auto">
            {state.designVariations.map((v) => (
              <button
                key={v.id}
                className={`shrink-0 rounded-[8px] border px-3 py-1.5 text-xs font-semibold transition ${
                  state.activeVariationId === v.id
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-border bg-surface text-muted hover:text-surface-ink"
                }`}
                onClick={() => {
                  dispatch({ type: "SET_ACTIVE_VARIATION", variationId: v.id });
                  dispatch({ type: "SET_SPEC", spec: v.layoutSpec });
                  dispatch({ type: "SET_DESIGN_RATIONALE", rationale: v.designRationale });
                  if (v.proof) dispatch({ type: "SET_PROOF", proof: v.proof });
                }}
                type="button"
              >
                v{v.iteration}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* AI Chat */}
      <div className="flex min-h-0 flex-1 flex-col border-b border-border">
        <div className="flex shrink-0 items-center gap-2 border-b border-border px-4 py-2.5">
          <MessageSquare aria-hidden className="h-4 w-4 text-accent" />
          <h2 className="font-display text-sm font-semibold text-surface-ink">Design Chat</h2>
          <span className="text-[11px] text-muted">Refine copy, colors &amp; art</span>
        </div>

        <div className="min-h-0 flex-1 space-y-2 overflow-auto p-3">
          {state.chatMessages.length === 0 ? (
            <div className="rounded-[8px] border border-border bg-surface p-4 text-center">
              <MessageSquare aria-hidden className="mx-auto h-6 w-6 text-muted" />
              <p className="mt-2 text-xs text-muted">Chat with the AI designer or click any block on the canvas to edit directly.</p>
            </div>
          ) : (
            state.chatMessages.map((msg, i) => (
              <div
                key={i}
                className={`rounded-[8px] p-2.5 text-xs leading-relaxed ${
                  msg.role === "user"
                    ? "ml-8 border border-accent/20 bg-accent/10 text-surface-ink"
                    : "mr-8 border border-border bg-surface text-surface-ink"
                }`}
              >
                <div className="mb-1 font-semibold text-muted">{msg.role === "user" ? "You" : "AI Designer"}</div>
                {msg.content}
              </div>
            ))
          )}
          {state.isChatPending ? (
            <div className="mr-8 rounded-[8px] border border-border bg-surface p-2.5 text-xs text-muted">
              <Loader2 aria-hidden className="mr-2 inline h-3 w-3 animate-spin" />
              AI is thinking...
            </div>
          ) : null}
          {state.chatError ? (
            <div className="rounded-[8px] border border-danger/30 bg-danger/5 p-2.5 text-xs text-danger">{state.chatError}</div>
          ) : null}
        </div>

        <form className="shrink-0 border-t border-border p-3" onSubmit={handleChatSubmit}>
          <div className="flex gap-2">
            <label className="sr-only" htmlFor="workspace-chat-input">
              Design refinement instruction
            </label>
            <input
              id="workspace-chat-input"
              ref={chatInputRef}
              className="h-9 flex-1 rounded-[8px] border border-border bg-surface px-3 text-xs text-surface-ink placeholder:text-muted focus:border-accent focus:outline-none"
              placeholder='e.g. "Add back side offer and use warmer colors"'
              disabled={state.isChatPending}
            />
            <button
              aria-label="Send design instruction"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-accent text-white transition hover:opacity-90 disabled:opacity-60"
              disabled={state.isChatPending}
              type="submit"
            >
              {state.isChatPending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <Send aria-hidden className="h-4 w-4" />}
            </button>
          </div>
        </form>
      </div>

      {/* Export, Vault, Save, Share & Billing */}
      <div className="max-h-[54vh] shrink-0 space-y-2 overflow-auto p-3">
        {/* Primary Proof / Export Buttons */}
        {state.mode === "advanced" ? (
          <div className="space-y-1.5">
            <button
              className="flex h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-surface-ink px-4 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
              disabled={state.isPending}
              onClick={() =>
                void handleGenerateProof(undefined, undefined, {
                  modeOverride: "advanced",
                  reexportVaultId: !state.paidSession && eligibleVaultReexport ? eligibleVaultReexport.id : undefined
                })
              }
              type="button"
            >
              {state.isPending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <Play aria-hidden className="h-4 w-4" />}
              {!state.paidSession && eligibleVaultReexport
                ? "Free copy/typo re-export (14-day window)"
                : advancedLocked
                  ? "Unlock export first"
                  : "Approve & Export Clean PDF/X"}
            </button>
            <button
              className="flex h-8 w-full items-center justify-center gap-1.5 rounded-[6px] border border-border bg-surface px-3 text-xs font-semibold text-surface-ink hover:border-brand disabled:opacity-60"
              disabled={state.isPending}
              onClick={() => void handleGenerateProof(undefined, undefined, { modeOverride: "dummy", previewWithAi: true })}
              type="button"
            >
              Preview watermarked AI draft ({state.freeAiPreviewsRemaining} free left)
            </button>
          </div>
        ) : (
          <div className="space-y-1.5">
            <button
              className="flex h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-surface-ink px-4 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
              disabled={state.isPending}
              onClick={() => void handleGenerateProof(undefined, undefined, { modeOverride: "dummy", previewWithAi: true })}
              type="button"
            >
              {state.isPending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <Play aria-hidden className="h-4 w-4" />}
              {currentProof ? "Regenerate AI proof preview" : "Preview watermarked AI proof"}
            </button>
            {state.paidSession ? (
              <button
                className="flex h-8 w-full items-center justify-center gap-1.5 rounded-[6px] bg-accent px-3 text-xs font-bold text-accent-ink hover:opacity-95 disabled:opacity-60"
                disabled={state.isPending}
                onClick={() => void handleGenerateProof(undefined, undefined, { modeOverride: "advanced" })}
                type="button"
              >
                Approve &amp; Export Clean PDF/X
              </button>
            ) : null}
          </div>
        )}

        {/* Active Session Download Links */}
        {currentProof?.downloadUrl || currentProof?.sourceUrl || currentProof?.svgUrl ? (
          <div className="grid gap-1.5">
            {currentProof.downloadUrl ? (
              <a
                className="flex h-10 w-full items-center justify-center gap-2 rounded-[8px] border border-border bg-surface px-4 text-sm font-semibold text-surface-ink hover:bg-surface-strong"
                href={currentProof.downloadUrl}
              >
                <Download aria-hidden className="h-4 w-4" />
                Download PDF/X proof
              </a>
            ) : null}
            {currentProof.sourceUrl || currentProof.svgUrl ? (
              <div className="grid grid-cols-2 gap-1.5">
                {currentProof.sourceUrl ? (
                  <a
                    className="flex h-9 items-center justify-center gap-1.5 rounded-[8px] border border-border bg-surface px-2.5 text-xs font-semibold text-surface-ink hover:bg-surface-strong"
                    href={currentProof.sourceUrl}
                  >
                    <Download aria-hidden className="h-3.5 w-3.5" />
                    Download source PDF
                  </a>
                ) : null}
                {currentProof.svgUrl ? (
                  <a
                    className="flex h-9 items-center justify-center gap-1.5 rounded-[8px] border border-border bg-surface px-2.5 text-xs font-semibold text-surface-ink hover:bg-surface-strong"
                    href={currentProof.svgUrl}
                  >
                    <Download aria-hidden className="h-3.5 w-3.5" />
                    Download SVG master
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        {currentProof?.productionDownloadLocked ? (
          <div className="rounded-[8px] border border-brand/30 bg-brand-soft px-3 py-2 text-xs font-semibold leading-5 text-brand">
            {currentProof.mode === "advanced"
              ? "Production downloads are locked until all print checks pass. Your export allowance has been retained."
              : "Demo preview is watermarked. Buy a $12 export credit or start Pro ($49/mo) to download clean ISO PDF/X-1a files."}
          </div>
        ) : null}

        {currentProof?.report ? (
          <details className="rounded-[8px] border border-border bg-surface text-xs">
            <summary className="cursor-pointer px-3 py-2 font-semibold text-surface-ink">
              Preflight checks · <span className="capitalize">{currentProof.report.status.replaceAll("_", " ")}</span>
            </summary>
            <ul className="max-h-40 space-y-2 overflow-y-auto border-t border-border px-3 py-2">
              {currentProof.report.checks.map((check) => (
                <li key={check.id}>
                  <div className="flex items-start justify-between gap-2 font-semibold text-surface-ink">
                    <span>{check.label}</span>
                    <span className="shrink-0 capitalize">{check.status.replaceAll("_", " ")}</span>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap break-words leading-5 text-muted">{check.evidence}</p>
                </li>
              ))}
            </ul>
            {currentProof.reportUrl ? (
              <a className="block border-t border-border px-3 py-2 font-semibold text-brand underline" download href={currentProof.reportUrl}>
                Download preflight report
              </a>
            ) : null}
          </details>
        ) : null}

        {/* Persistent Export Vault */}
        {state.vaultExports.length > 0 ? (
          <details className="rounded-[8px] border border-border bg-surface p-2.5 text-xs">
            <summary className="flex cursor-pointer items-center justify-between font-display text-sm font-semibold text-surface-ink">
              <span className="inline-flex items-center gap-1.5">
                <Archive aria-hidden className="h-4 w-4 text-brand" />
                My Exports Vault ({state.vaultExports.length})
              </span>
              <span className="text-[11px] font-medium text-muted">Persisted</span>
            </summary>
            <div className="mt-2 max-h-44 space-y-2 overflow-auto border-t border-border pt-2">
              {state.vaultExports.map((item) => (
                <div key={item.id} className="space-y-1 rounded-[6px] border border-border bg-background p-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-bold text-surface-ink">{item.title}</span>
                    <span className="shrink-0 text-[10px] font-semibold text-muted">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                    <a className="text-brand underline" href={item.downloadUrl}>PDF/X-1a</a>
                    {item.sourceUrl ? <a className="text-surface-ink underline" href={item.sourceUrl}>Source</a> : null}
                    {item.svgUrl ? <a className="text-surface-ink underline" href={item.svgUrl}>SVG</a> : null}
                    <a className="text-muted underline" download href={item.reportUrl}>JSON</a>
                  </div>
                </div>
              ))}
            </div>
          </details>
        ) : null}

        {/* Save Design + Client/Job Metadata + Share Link */}
        <div className="space-y-1.5 rounded-[8px] border border-border bg-surface p-2.5 text-xs">
          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <label className="sr-only" htmlFor="workspace-client-name">Client name</label>
              <input
                className="h-7 w-full rounded-[6px] border border-border bg-background px-2 text-[11px] text-surface-ink"
                id="workspace-client-name"
                onChange={(e) => dispatch({ type: "SET_DESIGN_METADATA", clientName: e.target.value })}
                placeholder="Client name (optional)"
                type="text"
                value={state.clientName}
              />
            </div>
            <div>
              <label className="sr-only" htmlFor="workspace-job-name">Job name</label>
              <input
                className="h-7 w-full rounded-[6px] border border-border bg-background px-2 text-[11px] text-surface-ink"
                id="workspace-job-name"
                onChange={(e) => dispatch({ type: "SET_DESIGN_METADATA", jobName: e.target.value })}
                placeholder="Job / PO # (optional)"
                type="text"
                value={state.jobName}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              className="flex h-9 items-center justify-center gap-1.5 rounded-[6px] border border-accent/30 bg-accent/5 px-2 text-xs font-semibold text-accent hover:bg-accent/10 disabled:opacity-50"
              disabled={state.isSaving}
              onClick={() => void handleSaveDesign()}
              type="button"
            >
              {state.isSaving ? <Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" /> : <Save aria-hidden className="h-3.5 w-3.5" />}
              {state.currentDesignId ? "Update design" : "Save design"}
            </button>
            <button
              className="flex h-9 items-center justify-center gap-1.5 rounded-[6px] border border-border bg-background px-2 text-xs font-semibold text-surface-ink hover:border-brand disabled:opacity-50"
              disabled={sharePending}
              onClick={() => void handleCreateShareLink()}
              type="button"
            >
              {sharePending ? <Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" /> : <Share2 aria-hidden className="h-3.5 w-3.5" />}
              Share proof
            </button>
          </div>
          {state.saveMessage ? <div className="rounded-[6px] bg-accent/10 px-2 py-1 text-[11px] font-semibold text-accent">{state.saveMessage}</div> : null}
          {state.shareUrl ? (
            <div className="rounded-[6px] bg-brand-soft px-2 py-1.5 text-[11px]">
              <p className="font-bold text-brand">Client sign-off link copied:</p>
              <a className="break-all font-semibold text-surface-ink underline" href={state.shareUrl} rel="noreferrer" target="_blank">
                {state.shareUrl}
              </a>
            </div>
          ) : null}
        </div>

        {/* My Designs */}
        {state.savedDesigns.length > 0 ? (
          <div className="space-y-1.5 rounded-[8px] border border-border bg-surface p-2.5">
            <div className="flex items-center gap-2">
              <FolderOpen aria-hidden className="h-4 w-4 text-muted" />
              <h2 className="font-display text-sm font-semibold text-surface-ink">My Designs</h2>
              <span className="text-xs text-muted">({state.savedDesigns.length})</span>
            </div>
            <div className="max-h-[140px] space-y-1 overflow-auto">
              {state.savedDesigns.map((design) => (
                <div
                  key={design.id}
                  className={`flex cursor-pointer items-center gap-2 rounded-[6px] px-2 py-1.5 text-xs transition ${
                    state.currentDesignId === design.id
                      ? "border border-accent/20 bg-accent/10"
                      : "border border-transparent hover:bg-surface-strong"
                  }`}
                >
                  <button className="min-w-0 flex-1 text-left" onClick={() => void handleLoadDesign(design.id)} type="button">
                    <div className="truncate font-semibold text-surface-ink">{design.name}</div>
                    <div className="mt-0.5 flex items-center gap-2">
                      <span className="text-[11px] text-muted">
                        {PRODUCT_PROFILES[design.productType as ProductType]?.label || design.productType}
                      </span>
                      <Clock aria-hidden className="h-2.5 w-2.5 text-muted" />
                      <span className="text-[11px] text-muted">{new Date(design.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </button>
                  <button
                    aria-label={`Delete saved design ${design.name}`}
                    className="shrink-0 rounded-[4px] p-1 text-muted hover:bg-danger/10 hover:text-danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleDeleteDesign(design.id);
                    }}
                    type="button"
                  >
                    <Trash2 aria-hidden className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Billing */}
        <div className="space-y-2 rounded-[8px] border border-border bg-surface p-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <WalletCards aria-hidden className="h-4 w-4 text-brand" />
              <h2 className="font-display text-sm font-semibold text-surface-ink">Billing</h2>
            </div>
            {state.paidSession ? (
              <span className="rounded bg-success/15 px-2 py-0.5 text-[10px] font-bold uppercase text-success">
                {state.paidSession.entitlement === "subscription" ? "Pro Active" : "Credit Ready"}
              </span>
            ) : null}
          </div>
          <div className="text-xs font-semibold text-surface-ink">
            {accountEmail ?? "Guest draft mode (sign in or create free account to export)"}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              className="h-8 rounded-[8px] border border-brand/30 bg-brand-soft text-xs font-semibold text-brand transition hover:bg-brand/10 disabled:opacity-50"
              disabled={!!state.checkoutPending}
              onClick={() => void startCheckout("payment")}
              type="button"
            >
              {state.checkoutPending === "payment" ? <Loader2 aria-hidden className="mx-auto h-3.5 w-3.5 animate-spin" /> : "Buy credit · $12"}
            </button>
            <button
              className="h-8 rounded-[8px] border border-surface-ink/20 bg-surface-ink text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
              disabled={!!state.checkoutPending}
              onClick={() => void startCheckout("subscription")}
              type="button"
            >
              {state.checkoutPending === "subscription" ? <Loader2 aria-hidden className="mx-auto h-3.5 w-3.5 animate-spin" /> : "Start Pro · $49/mo"}
            </button>
          </div>
          {isAuthenticated ? (
            <button
              className="h-8 w-full rounded-[8px] border border-border bg-surface text-xs font-semibold text-muted transition hover:text-surface-ink disabled:opacity-50"
              disabled={state.accessPending}
              onClick={() => void sendAccessLink()}
              type="button"
            >
              {state.accessPending ? <Loader2 aria-hidden className="mr-2 inline h-3 w-3 animate-spin" /> : <Mail aria-hidden className="mr-1.5 inline h-3 w-3" />}
              Send access link
            </button>
          ) : (
            <Link
              className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-[8px] border border-border bg-background text-xs font-bold text-surface-ink"
              href={`/signup?intent=demo&next=${encodeURIComponent(currentAppReturnPath)}`}
              onClick={() => onSaveGuestDraft(state.brief, state.spec)}
            >
              Sign up / Sign in to save &amp; export
              <ArrowRight aria-hidden className="h-3.5 w-3.5" />
            </Link>
          )}
          {state.accessMessage ? (
            <div className="rounded-[6px] bg-brand-soft px-2 py-1.5 text-[11px] font-semibold text-brand">{state.accessMessage}</div>
          ) : null}
          {state.paidSession?.entitlement === "subscription" ? (
            <button
              className="h-8 w-full rounded-[8px] border border-border bg-surface text-xs font-semibold text-muted transition hover:text-surface-ink disabled:opacity-50"
              disabled={state.portalPending}
              onClick={() => void manageSubscription()}
              type="button"
            >
              {state.portalPending ? <Loader2 aria-hidden className="mr-2 inline h-3 w-3 animate-spin" /> : <Settings aria-hidden className="mr-1.5 inline h-3 w-3" />}
              Manage subscription
            </button>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
