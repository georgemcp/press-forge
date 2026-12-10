"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileSearch,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  Upload,
  UserRound,
  XCircle
} from "lucide-react";
import { getAnalyticsAttribution } from "@/lib/analytics/attribution";
import { trackEvent } from "@/lib/analytics/events";
import { PRODUCT_PROFILES, type ProductType } from "@/lib/print/constants";
import type {
  ClientPdfInspectionOutcome,
  InspectionCheckStatus
} from "@/lib/print/client-pdf-inspector";

interface PdfPreflightInspectorProps {
  source: string;
  defaultProduct?: ProductType;
}

interface SampleContact {
  fullName: string;
  email: string;
  companyName?: string;
  phone?: string;
}

type SampleKind = "sample_no_bleed" | "sample_pdfx_ready" | "user_pdf";

type PendingAction =
  | { type: "sample"; kind: "problem" | "ready" }
  | { type: "file"; file: File };

const SAMPLE_CONTACT_STORAGE_KEY = "trimproof_sample_contact_v1";

function readStoredSampleContact(): SampleContact | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.sessionStorage.getItem(SAMPLE_CONTACT_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<SampleContact>;
    if (
      typeof parsed.fullName === "string" &&
      parsed.fullName.trim().length >= 2 &&
      typeof parsed.email === "string" &&
      parsed.email.includes("@")
    ) {
      return {
        fullName: parsed.fullName.trim(),
        email: parsed.email.trim().toLowerCase(),
        companyName: typeof parsed.companyName === "string" ? parsed.companyName.trim() : undefined,
        phone: typeof parsed.phone === "string" ? parsed.phone.trim() : undefined
      };
    }
  } catch {
    // Ignore storage access errors in restricted browsing modes.
  }
  return null;
}

function saveStoredSampleContact(contact: SampleContact) {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.sessionStorage.setItem(SAMPLE_CONTACT_STORAGE_KEY, JSON.stringify(contact));
  } catch {
    // Ignore storage write errors in restricted browsing modes.
  }
}

function sampleKindForAction(action: PendingAction): SampleKind {
  if (action.type === "file") {
    return "user_pdf";
  }
  return action.kind === "problem" ? "sample_no_bleed" : "sample_pdfx_ready";
}

function pendingActionLabel(action: PendingAction) {
  if (action.type === "file") {
    return action.file.name;
  }
  return action.kind === "problem"
    ? "Sample flat no-bleed PDF (Canva-style 8.5 × 11 flyer)"
    : "Sample full-bleed PDF/X card (3.5 × 2.0 in + 0.125 in bleed)";
}

function StatusBadge({ status }: { status: InspectionCheckStatus }) {
  if (status === "passed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-[6px] bg-brand-soft px-2.5 py-0.5 text-xs font-bold text-brand">
        <CheckCircle2 aria-hidden className="h-3.5 w-3.5" />
        Passed
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-[6px] border border-danger/30 bg-danger/10 px-2.5 py-0.5 text-xs font-bold text-danger">
        <XCircle aria-hidden className="h-3.5 w-3.5" />
        Action required
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-[6px] border border-border bg-surface-strong px-2.5 py-0.5 text-xs font-bold text-surface-ink">
      <AlertTriangle aria-hidden className="h-3.5 w-3.5" />
      Needs review
    </span>
  );
}

export function PdfPreflightInspector({ source, defaultProduct }: PdfPreflightInspectorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [contact, setContact] = useState<SampleContact | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [contactError, setContactError] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<ClientPdfInspectionOutcome | null>(null);

  async function submitSampleLead(lead: SampleContact, sampleKind: SampleKind, matchedProduct?: ProductType) {
    const response = await fetch("/api/sample-lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: lead.fullName,
        email: lead.email,
        companyName: lead.companyName || undefined,
        phone: lead.phone || undefined,
        source,
        sampleKind,
        matchedProduct: matchedProduct ?? defaultProduct,
        analytics: getAnalyticsAttribution()
      })
    });
    if (!response.ok) {
      const payload = (await response.json().catch(() => undefined)) as { error?: string } | undefined;
      throw new Error(
        payload?.error ?? "Enter your full name and a valid work email to unlock the sample preflight report."
      );
    }
  }

  async function runInspection(bytes: Uint8Array, fileName: string, sampleTag?: string) {
    const { inspectPdfBytes } = await import("@/lib/print/client-pdf-inspector");
    const result = await inspectPdfBytes(bytes, fileName);
    setOutcome(result);
    if (result.ok) {
      trackEvent("pdf_inspector_completed", {
        source,
        sample: sampleTag ?? "user_file",
        status: result.overallStatus,
        has_bleed_box: result.hasExplicitBleedBox,
        all_fonts_embedded: result.allFontsEmbedded,
        is_pdfx: result.isPdfx,
        matched_product: result.matchedProduct ?? "unmatched"
      });
    }
    return result;
  }

  async function executeFile(file: File) {
    setIsInspecting(true);
    try {
      const buffer = await file.arrayBuffer();
      await runInspection(new Uint8Array(buffer), file.name);
    } catch {
      setOutcome({
        ok: false,
        fileName: file.name,
        error: "Could not read the selected file in your browser. Try another .pdf export."
      });
    } finally {
      setIsInspecting(false);
    }
  }

  async function executeSample(kind: "problem" | "ready") {
    setIsInspecting(true);
    try {
      const engine = await import("@/lib/print/client-pdf-inspector");
      if (kind === "problem") {
        const bytes = await engine.buildSampleProblemPdfBytes();
        await runInspection(bytes, "sample-canva-style-no-bleed-flyer.pdf", "sample_no_bleed");
      } else {
        const bytes = await engine.buildSamplePressReadyBoxesPdfBytes();
        await runInspection(bytes, "sample-checked-business-card-pdfx.pdf", "sample_pdfx_ready");
      }
    } finally {
      setIsInspecting(false);
    }
  }

  async function executeAction(action: PendingAction) {
    if (action.type === "file") {
      await executeFile(action.file);
    } else {
      await executeSample(action.kind);
    }
  }

  function requestInspection(action: PendingAction) {
    setContactError(null);
    const activeContact = contact ?? readStoredSampleContact();
    if (activeContact) {
      if (!contact) {
        setContact(activeContact);
      }
      setPendingAction(null);
      void submitSampleLead(activeContact, sampleKindForAction(action)).catch(() => undefined);
      void executeAction(action);
      return;
    }
    setOutcome(null);
    setPendingAction(action);
  }

  async function handleContactSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pendingAction || isSubmittingContact) {
      return;
    }
    setContactError(null);
    setIsSubmittingContact(true);

    const form = new FormData(event.currentTarget);
    const nextContact: SampleContact = {
      fullName: String(form.get("fullName") ?? "").trim(),
      email: String(form.get("email") ?? "").trim().toLowerCase(),
      companyName: String(form.get("companyName") ?? "").trim() || undefined,
      phone: String(form.get("phone") ?? "").trim() || undefined
    };

    try {
      await submitSampleLead(nextContact, sampleKindForAction(pendingAction));
      setContact(nextContact);
      saveStoredSampleContact(nextContact);
      trackEvent("email_signup_submitted", {
        source: `sample_${source}`,
        sample: sampleKindForAction(pendingAction)
      });
      const queuedAction = pendingAction;
      setPendingAction(null);
      await executeAction(queuedAction);
    } catch (error) {
      setContactError(
        error instanceof Error
          ? error.message
          : "Could not save your contact details right now. Please try again."
      );
    } finally {
      setIsSubmittingContact(false);
    }
  }

  const targetProduct = (outcome && outcome.ok ? outcome.matchedProduct : undefined) ?? defaultProduct;
  const targetProfile = targetProduct ? PRODUCT_PROFILES[targetProduct] : undefined;
  const demoHref = targetProduct
    ? `/signup?intent=demo&next=${encodeURIComponent(`/app?product=${targetProduct}`)}`
    : "/signup?intent=demo&next=/app";
  const singleExportHref = targetProduct
    ? `/signup?intent=single_export&next=${encodeURIComponent(`/app?mode=advanced&product=${targetProduct}`)}`
    : "/signup?intent=single_export&next=%2Fapp%3Fmode%3Dadvanced";

  const fieldId = (name: string) => `sample-${name}-${source}`;

  return (
    <section
      aria-labelledby={`pdf-inspector-heading-${source}`}
      className="rounded-[8px] border border-brand/35 bg-surface p-5 shadow-[0_14px_38px_rgba(12,99,82,0.08)] sm:p-6"
      id="pdf-inspector"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-brand-soft px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-brand">
            <FileSearch aria-hidden className="h-3.5 w-3.5" />
            Free In-Browser Sample &amp; PDF Inspector · Zero PDF Upload
          </span>
          <h2
            className="mt-3 font-display text-2xl font-bold text-surface-ink sm:text-3xl"
            id={`pdf-inspector-heading-${source}`}
          >
            Instant PDF Bleed, Box, Font &amp; PDF/X Inspector
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
            Drop any Canva, Figma, Illustrator, Word, or print PDF—or try a 1-click sample specimen—to check{" "}
            <strong className="text-surface-ink">TrimBox</strong>,{" "}
            <strong className="text-surface-ink">0.125 in BleedBox</strong>,{" "}
            <strong className="text-surface-ink">embedded vector fonts</strong>,{" "}
            <strong className="text-surface-ink">RGB vs CMYK image streams</strong>, and{" "}
            <strong className="text-surface-ink">PDF/X OutputIntent</strong> in your browser. Enter your contact details once to unlock the full scorecard.
          </p>
        </div>
        <p className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-background px-3 py-1.5 text-xs font-semibold text-surface-ink">
          <ShieldCheck aria-hidden className="h-4 w-4 text-success" />
          PDF bytes stay local in your browser — files never leave your device
        </p>
      </div>

      {/* Dropzone */}
      <div
        className={`mt-5 rounded-[8px] border-2 border-dashed p-5 text-center transition ${
          isDragOver ? "border-brand bg-brand-soft/40" : "border-border bg-background"
        }`}
        onDragEnter={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragOver(false);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          const file = e.dataTransfer.files?.[0];
          if (file) {
            requestInspection({ type: "file", file });
          }
        }}
      >
        <input
          accept="application/pdf,.pdf"
          aria-label="Select a PDF file to inspect locally in your browser"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              requestInspection({ type: "file", file });
            }
            e.target.value = "";
          }}
          ref={fileInputRef}
          type="file"
        />

        <div className="flex flex-col items-center justify-center gap-3">
          <button
            className="inline-flex h-11 items-center justify-center gap-2 rounded-[8px] bg-surface-ink px-5 text-sm font-bold text-white transition hover:opacity-92 disabled:opacity-60"
            disabled={isInspecting || isSubmittingContact}
            onClick={() => fileInputRef.current?.click()}
            type="button"
          >
            {isInspecting ? (
              <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
            ) : (
              <Upload aria-hidden className="h-4 w-4" />
            )}
            {isInspecting ? "Inspecting PDF..." : "Choose or drop a PDF to inspect"}
          </button>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="font-semibold text-muted">No PDF handy? Try a 1-click specimen:</span>
            <button
              className="rounded-[6px] border border-border bg-surface px-3 py-1.5 font-semibold text-surface-ink transition hover:border-brand"
              disabled={isInspecting || isSubmittingContact}
              onClick={() => requestInspection({ type: "sample", kind: "problem" })}
              type="button"
            >
              Sample flat no-bleed PDF
            </button>
            <button
              className="rounded-[6px] border border-border bg-surface px-3 py-1.5 font-semibold text-surface-ink transition hover:border-brand"
              disabled={isInspecting || isSubmittingContact}
              onClick={() => requestInspection({ type: "sample", kind: "ready" })}
              type="button"
            >
              Sample full-bleed PDF/X card
            </button>
          </div>
        </div>
      </div>

      {/* Contact Gate before revealing Sample / PDF Inspection Report */}
      {pendingAction ? (
        <form
          className="mt-5 rounded-[8px] border border-brand/40 bg-background p-4 sm:p-5"
          data-testid="sample-contact-gate"
          onSubmit={handleContactSubmit}
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-surface-ink">
                Enter your contact details to unlock this sample preflight report
              </h3>
              <p className="mt-1 text-xs leading-5 text-muted">
                Selected: <strong className="text-surface-ink">{pendingActionLabel(pendingAction)}</strong>. We&apos;ll unlock the 5-check scorecard immediately and email you a copy of the Trim Proof prepress checklist.
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="grid gap-1 text-xs font-semibold text-surface-ink">
              <label htmlFor={fieldId("fullName")}>Full name</label>
              <span className="relative">
                <UserRound aria-hidden className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  autoComplete="name"
                  className="h-10 w-full rounded-[8px] border border-border bg-surface pl-9 pr-3 text-sm font-medium text-surface-ink outline-none transition focus:border-brand"
                  id={fieldId("fullName")}
                  minLength={2}
                  name="fullName"
                  placeholder="Mara Vale"
                  required
                  type="text"
                />
              </span>
            </div>

            <div className="grid gap-1 text-xs font-semibold text-surface-ink">
              <label htmlFor={fieldId("email")}>Work email</label>
              <span className="relative">
                <Mail aria-hidden className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  autoComplete="email"
                  className="h-10 w-full rounded-[8px] border border-border bg-surface pl-9 pr-3 text-sm font-medium text-surface-ink outline-none transition focus:border-brand"
                  id={fieldId("email")}
                  name="email"
                  placeholder="you@company.com"
                  required
                  type="email"
                />
              </span>
            </div>

            <div className="grid gap-1 text-xs font-semibold text-surface-ink">
              <label htmlFor={fieldId("companyName")}>Company (optional)</label>
              <span className="relative">
                <Building2 aria-hidden className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  autoComplete="organization"
                  className="h-10 w-full rounded-[8px] border border-border bg-surface pl-9 pr-3 text-sm font-medium text-surface-ink outline-none transition focus:border-brand"
                  id={fieldId("companyName")}
                  name="companyName"
                  placeholder="Acme Print Studio"
                  type="text"
                />
              </span>
            </div>

            <div className="grid gap-1 text-xs font-semibold text-surface-ink">
              <label htmlFor={fieldId("phone")}>Phone (optional)</label>
              <span className="relative">
                <Phone aria-hidden className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  autoComplete="tel"
                  className="h-10 w-full rounded-[8px] border border-border bg-surface pl-9 pr-3 text-sm font-medium text-surface-ink outline-none transition focus:border-brand"
                  id={fieldId("phone")}
                  name="phone"
                  placeholder="Optional"
                  type="tel"
                />
              </span>
            </div>
          </div>

          {contactError ? (
            <p className="mt-3 rounded-[8px] border border-danger/30 bg-danger/10 px-3 py-2 text-xs font-semibold text-danger">
              {contactError}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs leading-5 text-muted">
              Your PDF is inspected locally in your browser. See our{" "}
              <Link className="font-semibold text-surface-ink underline underline-offset-2" href="/privacy">
                Privacy Policy
              </Link>
              .
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                className="inline-flex h-10 items-center justify-center rounded-[8px] border border-border bg-surface px-3.5 text-xs font-bold text-surface-ink transition hover:border-surface-ink"
                disabled={isSubmittingContact}
                onClick={() => {
                  setPendingAction(null);
                  setContactError(null);
                }}
                type="button"
              >
                Cancel
              </button>
              <button
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[8px] bg-accent px-4 text-xs font-bold text-accent-ink transition hover:opacity-95 disabled:opacity-60"
                disabled={isSubmittingContact}
                type="submit"
              >
                {isSubmittingContact ? (
                  <Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                )}
                Unlock sample preflight report
              </button>
            </div>
          </div>
        </form>
      ) : null}

      {/* Results */}
      {outcome ? (
        outcome.ok ? (
          <div className="mt-5 space-y-4 rounded-[8px] border border-border bg-background p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-bold text-surface-ink">
                  {outcome.fileName}
                </p>
                <p className="text-xs font-medium text-muted">
                  {(outcome.fileSizeBytes / 1024).toFixed(1)} KB · {outcome.pageCount}{" "}
                  {outcome.pageCount === 1 ? "page" : "pages"} · Trim:{" "}
                  {outcome.trimWidthIn.toFixed(2)} × {outcome.trimHeightIn.toFixed(2)} in · Sheet:{" "}
                  {outcome.mediaWidthIn.toFixed(2)} × {outcome.mediaHeightIn.toFixed(2)} in
                  {outcome.matchedFormatLabel ? ` · Matched: ${outcome.matchedFormatLabel}` : ""}
                </p>
              </div>
              <StatusBadge status={outcome.overallStatus} />
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {outcome.checks.map((check) => (
                <article
                  key={check.id}
                  className="rounded-[8px] border border-border bg-surface p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-surface-ink">
                      {check.label}
                    </h3>
                    <StatusBadge status={check.status} />
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-surface-ink">{check.summary}</p>
                  <p className="mt-1 text-xs leading-5 text-muted">{check.detail}</p>
                </article>
              ))}
            </div>

            {/* Conversion bridge into Trim Proof Studio */}
            <div className="flex flex-col gap-3 rounded-[8px] border border-brand/30 bg-brand-soft/45 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs leading-5">
                <p className="font-display text-sm font-bold text-surface-ink">
                  {outcome.overallStatus === "passed"
                    ? "Need another format or a fresh brief-driven PDF/X-1a variation?"
                    : targetProfile
                      ? `Need a press-ready ${targetProfile.label.toLowerCase()} (${targetProfile.trimWidthIn} × ${targetProfile.trimHeightIn} in + ${targetProfile.bleedIn} in bleed) built with PDF/X-1a & embedded vector fonts?`
                      : "Need a fresh print-ready PDF/X-1a proof with explicit BleedBox, embedded vector fonts, and CMYK ICC output?"}
                </p>
                <p className="mt-0.5 text-muted">
                  Trim Proof generates fresh checked proofs for flyers, posters, tri-fold brochures, business cards, postcards, and letterhead (free watermarked demo · $12 single clean export · $49/mo Pro).
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Link
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[8px] bg-accent px-4 text-xs font-bold text-accent-ink transition hover:opacity-95"
                  href={demoHref}
                  onClick={() =>
                    trackEvent("dummy_proof_started", {
                      source: `pdf_inspector_${source}`,
                      matched_product: targetProduct ?? "default"
                    })
                  }
                >
                  {targetProfile ? `Build ${targetProfile.label.toLowerCase()} demo` : "Try free demo studio"}
                  <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                </Link>
                <Link
                  className="inline-flex h-10 items-center justify-center rounded-[8px] border border-border bg-surface px-3.5 text-xs font-bold text-surface-ink transition hover:border-surface-ink"
                  href={singleExportHref}
                  onClick={() =>
                    trackEvent("advanced_mode_selected", {
                      source: `pdf_inspector_export_${source}`,
                      matched_product: targetProduct ?? "default"
                    })
                  }
                >
                  $12 clean PDF/X export
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-[8px] border border-danger/30 bg-danger/10 p-4 text-sm font-semibold text-danger">
            {outcome.fileName}: {outcome.error}
          </div>
        )
      ) : null}
    </section>
  );
}
