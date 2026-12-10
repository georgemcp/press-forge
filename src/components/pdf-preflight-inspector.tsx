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
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound,
  Wrench,
  XCircle
} from "lucide-react";
import { getAnalyticsAttribution } from "@/lib/analytics/attribution";
import { trackEvent } from "@/lib/analytics/events";
import { PRODUCT_PROFILES, type ProductType } from "@/lib/print/constants";
import type {
  ClientPdfInspectionOutcome,
  ClientPdfInspectionResult,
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

const SAMPLE_CONTACT_STORAGE_KEY = "trimproof_sample_contact_v1";
export const STASHED_FIX_PDF_STORAGE_KEY = "trimproof_stashed_fix_pdf_v1";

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

function stashPdfForOneClickFix(bytes: Uint8Array, fileName: string, matchedProduct?: ProductType) {
  if (typeof window === "undefined" || bytes.byteLength > 3_500_000) {
    return;
  }
  try {
    let binary = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    window.sessionStorage.setItem(
      STASHED_FIX_PDF_STORAGE_KEY,
      JSON.stringify({
        fileName,
        matchedProduct,
        base64: btoa(binary),
        savedAt: Date.now()
      })
    );
  } catch {
    // SessionStorage quota exceeded on large PDFs; user can select file directly on /app?tab=fix_pdf.
  }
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
  const lastInspectedBytesRef = useRef<Uint8Array | null>(null);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [contact, setContact] = useState<SampleContact | null>(null);
  const [activeSampleKind, setActiveSampleKind] = useState<SampleKind>("sample_no_bleed");
  const [gateLocked, setGateLocked] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<ClientPdfInspectionOutcome | null>(null);

  function buildInspectionSummaryPayload(res: ClientPdfInspectionResult) {
    return {
      fileName: res.fileName.slice(0, 180),
      trimSizeLabel: `${res.trimWidthIn.toFixed(2)} x ${res.trimHeightIn.toFixed(2)} in`,
      issueCount: res.issueCount,
      failedCount: res.failedCount,
      checks: res.checks.map((c) => ({
        label: c.label.slice(0, 100),
        status: c.status,
        summary: c.summary.slice(0, 320)
      }))
    };
  }

  async function submitSampleLead(
    lead: SampleContact,
    sampleKind: SampleKind,
    inspected?: ClientPdfInspectionResult,
    honeypot?: string
  ) {
    const response = await fetch("/api/sample-lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: lead.fullName,
        email: lead.email,
        companyName: lead.companyName || undefined,
        phone: lead.phone || undefined,
        websiteUrlHp: honeypot || undefined,
        source,
        sampleKind,
        matchedProduct: inspected?.matchedProduct ?? defaultProduct,
        inspectionSummary: inspected ? buildInspectionSummaryPayload(inspected) : undefined,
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

  async function runImmediateScan(bytes: Uint8Array, fileName: string, sampleKind: SampleKind) {
    setContactError(null);
    setActiveSampleKind(sampleKind);
    lastInspectedBytesRef.current = bytes;

    const { inspectPdfBytes } = await import("@/lib/print/client-pdf-inspector");
    const result = await inspectPdfBytes(bytes, fileName);
    setOutcome(result);

    if (!result.ok) {
      setGateLocked(false);
      return;
    }

    const activeContact = contact ?? readStoredSampleContact();
    if (activeContact) {
      if (!contact) {
        setContact(activeContact);
      }
      setGateLocked(false);
      void submitSampleLead(activeContact, sampleKind, result).catch(() => undefined);
      trackEvent("pdf_inspector_completed", {
        source,
        sample: sampleKind,
        status: result.overallStatus,
        issue_count: result.issueCount,
        has_bleed_box: result.hasExplicitBleedBox,
        all_fonts_embedded: result.allFontsEmbedded,
        has_rgb_vectors: result.hasRgbVectors,
        is_pdfx: result.isPdfx,
        matched_product: result.matchedProduct ?? "unmatched"
      });
      return;
    }

    // Show instant issue-count teaser immediately, gating the itemized scorecard & checklist email behind contact capture
    setGateLocked(true);
    trackEvent("pdf_inspector_teaser_shown", {
      source,
      sample: sampleKind,
      issue_count: result.issueCount,
      failed_count: result.failedCount,
      matched_product: result.matchedProduct ?? "unmatched"
    });
  }

  async function handleFileSelection(file: File) {
    setIsInspecting(true);
    try {
      const buffer = await file.arrayBuffer();
      await runImmediateScan(new Uint8Array(buffer), file.name, "user_pdf");
    } catch {
      setGateLocked(false);
      setOutcome({
        ok: false,
        fileName: file.name,
        error: "Could not read the selected file in your browser. Try another .pdf export."
      });
    } finally {
      setIsInspecting(false);
    }
  }

  async function handleSampleSelection(kind: "problem" | "ready") {
    setIsInspecting(true);
    try {
      const engine = await import("@/lib/print/client-pdf-inspector");
      if (kind === "problem") {
        const bytes = await engine.buildSampleProblemPdfBytes();
        await runImmediateScan(bytes, "sample-canva-style-no-bleed-flyer.pdf", "sample_no_bleed");
      } else {
        const bytes = await engine.buildSamplePressReadyBoxesPdfBytes();
        await runImmediateScan(bytes, "sample-checked-business-card-pdfx.pdf", "sample_pdfx_ready");
      }
    } finally {
      setIsInspecting(false);
    }
  }

  async function handleContactSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!gateLocked || isSubmittingContact || !outcome || !outcome.ok) {
      return;
    }
    setContactError(null);
    setIsSubmittingContact(true);

    const form = new FormData(event.currentTarget);
    const honeypot = String(form.get("websiteUrlHp") ?? "").trim();
    const nextContact: SampleContact = {
      fullName: String(form.get("fullName") ?? "").trim(),
      email: String(form.get("email") ?? "").trim().toLowerCase(),
      companyName: String(form.get("companyName") ?? "").trim() || undefined,
      phone: String(form.get("phone") ?? "").trim() || undefined
    };

    try {
      await submitSampleLead(nextContact, activeSampleKind, outcome, honeypot);
      setContact(nextContact);
      saveStoredSampleContact(nextContact);
      setGateLocked(false);
      trackEvent("email_signup_submitted", {
        source: `sample_${source}`,
        sample: activeSampleKind
      });
      trackEvent("pdf_inspector_completed", {
        source,
        sample: activeSampleKind,
        status: outcome.overallStatus,
        issue_count: outcome.issueCount,
        has_bleed_box: outcome.hasExplicitBleedBox,
        all_fonts_embedded: outcome.allFontsEmbedded,
        has_rgb_vectors: outcome.hasRgbVectors,
        is_pdfx: outcome.isPdfx,
        matched_product: outcome.matchedProduct ?? "unmatched"
      });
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
  const fixPdfHref = targetProduct
    ? `/app?tab=fix_pdf&product=${encodeURIComponent(targetProduct)}`
    : "/app?tab=fix_pdf";
  const studioHref = targetProduct
    ? `/app?product=${encodeURIComponent(targetProduct)}`
    : "/app";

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
            Free In-Browser PDF Preflight &amp; 1-Click PDF/X-1a Fixer
          </span>
          <h2
            className="mt-3 font-display text-2xl font-bold text-surface-ink sm:text-3xl"
            id={`pdf-inspector-heading-${source}`}
          >
            Instant PDF Bleed, Box, RGB Vector, Placed DPI &amp; PDF/X Inspector
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
            Drop any Canva, Figma, Illustrator, Word, or print PDF—or test a 1-click specimen—to scan{" "}
            <strong className="text-surface-ink">TrimBox</strong>,{" "}
            <strong className="text-surface-ink">0.125 in BleedBox</strong>,{" "}
            <strong className="text-surface-ink">embedded vector fonts</strong>,{" "}
            <strong className="text-surface-ink">RGB vectors (rg/RG) &amp; placed image DPI</strong>, and{" "}
            <strong className="text-surface-ink">PDF/X-1a OutputIntent</strong> instantly in your browser.
          </p>
        </div>
        <p className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-background px-3 py-1.5 text-xs font-semibold text-surface-ink">
          <ShieldCheck aria-hidden className="h-4 w-4 text-success" />
          Local browser scan — PDF bytes stay on your device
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
            void handleFileSelection(file);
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
              void handleFileSelection(file);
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
            {isInspecting ? "Scanning PDF..." : "Choose or drop a PDF to inspect"}
          </button>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="font-semibold text-muted">No PDF handy? Try a 1-click specimen:</span>
            <button
              className="rounded-[6px] border border-border bg-surface px-3 py-1.5 font-semibold text-surface-ink transition hover:border-brand"
              disabled={isInspecting || isSubmittingContact}
              onClick={() => void handleSampleSelection("problem")}
              type="button"
            >
              Sample flat no-bleed PDF
            </button>
            <button
              className="rounded-[6px] border border-border bg-surface px-3 py-1.5 font-semibold text-surface-ink transition hover:border-brand"
              disabled={isInspecting || isSubmittingContact}
              onClick={() => void handleSampleSelection("ready")}
              type="button"
            >
              Sample full-bleed PDF/X card
            </button>
          </div>
        </div>
      </div>

      {/* Instant Issue-Count Teaser + Contact Gate */}
      {gateLocked && outcome && outcome.ok ? (
        <div className="mt-5 space-y-4">
          <div
            className={`rounded-[8px] border p-4 ${
              outcome.issueCount > 0
                ? "border-danger/35 bg-danger/5"
                : "border-brand/35 bg-brand-soft/45"
            }`}
            data-testid="inspector-teaser-banner"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {outcome.issueCount > 0 ? (
                  <AlertTriangle aria-hidden className="h-5 w-5 shrink-0 text-danger" />
                ) : (
                  <CheckCircle2 aria-hidden className="h-5 w-5 shrink-0 text-brand" />
                )}
                <p className="font-display text-base font-bold text-surface-ink">
                  {outcome.issueCount > 0
                    ? `${outcome.issueCount} Printer Rejection ${outcome.issueCount === 1 ? "Risk" : "Risks"} Detected in ${outcome.fileName}`
                    : `0 Printer Rejection Risks — All 5 Prepress Checks Passed in ${outcome.fileName}`}
                </p>
              </div>
              <StatusBadge status={outcome.overallStatus} />
            </div>
            <p className="mt-1.5 text-xs font-medium text-muted">
              Detected sheet: <strong className="text-surface-ink">{outcome.trimWidthIn.toFixed(2)} × {outcome.trimHeightIn.toFixed(2)} in</strong>{" "}
              ({outcome.pageCount} {outcome.pageCount === 1 ? "page" : "pages"})
              {outcome.matchedFormatLabel ? ` · Matched format: ${outcome.matchedFormatLabel}` : ""}
              {outcome.issueCount > 0
                ? ` · ${outcome.failedCount} critical ${outcome.failedCount === 1 ? "failure" : "failures"}, ${outcome.issueCount - outcome.failedCount} review ${outcome.issueCount - outcome.failedCount === 1 ? "warning" : "warnings"}`
                : ""}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {outcome.checks.map((c) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface px-2.5 py-1 text-xs font-semibold text-surface-ink"
                >
                  {c.status === "passed" ? (
                    <CheckCircle2 aria-hidden className="h-3.5 w-3.5 text-brand" />
                  ) : c.status === "failed" ? (
                    <XCircle aria-hidden className="h-3.5 w-3.5 text-danger" />
                  ) : (
                    <AlertTriangle aria-hidden className="h-3.5 w-3.5 text-accent" />
                  )}
                  <span>{c.label}</span>
                  <Lock aria-hidden className="h-3 w-3 text-muted" />
                </span>
              ))}
            </div>
          </div>

          <form
            className="rounded-[8px] border border-brand/40 bg-background p-4 sm:p-5"
            data-testid="sample-contact-gate"
            onSubmit={handleContactSubmit}
          >
            <div>
              <h3 className="font-display text-lg font-bold text-surface-ink">
                Unlock the full 5-check diagnostic scorecard &amp; emailed prepress checklist
              </h3>
              <p className="mt-1 text-xs leading-5 text-muted">
                Enter your contact details once to reveal every itemized fix for{" "}
                <strong className="text-surface-ink">{outcome.fileName}</strong>, email yourself the tailored checklist, and unlock 1-click PDF/X-1a auto-repair.
              </p>
            </div>

            {/* Hidden anti-bot honeypot field */}
            <div aria-hidden="true" className="hidden">
              <label htmlFor={fieldId("websiteUrlHp")}>Leave this field blank</label>
              <input
                autoComplete="off"
                id={fieldId("websiteUrlHp")}
                name="websiteUrlHp"
                tabIndex={-1}
                type="text"
              />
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
                Your PDF stays local in your browser. See our{" "}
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
                    setGateLocked(false);
                    setOutcome(null);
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
                  Unlock full report &amp; email checklist
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : null}

      {/* Full Unlocked Scorecard + 1-Click Fix My Existing PDF CTA */}
      {!gateLocked && outcome ? (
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
                  {outcome.minPlacedImageDpi !== undefined ? ` · Min placed DPI: ${outcome.minPlacedImageDpi}` : ""}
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

            {/* Dual Action Conversion Bridge: Path A (1-Click Fix Existing PDF) + Path B (Interactive Print Studio) */}
            <div className="flex flex-col gap-3 rounded-[8px] border border-brand/35 bg-brand-soft/45 p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="text-xs leading-5">
                <p className="font-display text-sm font-bold text-surface-ink">
                  {outcome.overallStatus === "passed"
                    ? "Your PDF passed preflight — need exterior crop marks, a new ICC profile, or a fresh 2-sided layout?"
                    : `Auto-repair ${outcome.fileName}: add 0.125 in mirrored bleed, exterior crop marks & convert RGB to verified CMYK PDF/X-1a:2001`}
                </p>
                <p className="mt-0.5 text-muted">
                  Keep 100% of your existing Canva, Figma, Illustrator, or Word vector layout—or design from scratch in our 2-sided print studio with SVG/PNG logo placement &amp; native 4K AI artwork.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Link
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[8px] bg-accent px-4 text-xs font-bold text-accent-ink transition hover:opacity-95"
                  href={fixPdfHref}
                  onClick={() => {
                    if (lastInspectedBytesRef.current) {
                      stashPdfForOneClickFix(
                        lastInspectedBytesRef.current,
                        outcome.fileName,
                        outcome.matchedProduct
                      );
                    }
                    trackEvent("fix_pdf_bridge_clicked", {
                      source: `pdf_inspector_${source}`,
                      issue_count: outcome.issueCount,
                      matched_product: targetProduct ?? "default"
                    });
                  }}
                >
                  <Wrench aria-hidden className="h-3.5 w-3.5" />
                  1-Click Fix This PDF
                </Link>
                <Link
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[8px] border border-border bg-surface px-3.5 text-xs font-bold text-surface-ink transition hover:border-surface-ink"
                  href={studioHref}
                  onClick={() =>
                    trackEvent("dummy_proof_started", {
                      source: `pdf_inspector_${source}`,
                      matched_product: targetProduct ?? "default"
                    })
                  }
                >
                  <Sparkles aria-hidden className="h-3.5 w-3.5" />
                  {targetProfile ? `Open ${targetProfile.label.toLowerCase()} studio` : "Open live print studio"}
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
