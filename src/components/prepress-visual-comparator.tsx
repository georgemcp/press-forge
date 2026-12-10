"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, Layers3, ShieldCheck, Wrench, XCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics/events";

type ComparatorMode = "rejected" | "verified";
type SpecimenKey = "business_card" | "brochure" | "eddm_flat";

const specimens: Record<
  SpecimenKey,
  {
    pill: string;
    title: string;
    trim: string;
    bleed: string;
    panelNote: string;
    accentColor: string;
    productParam: SpecimenKey;
  }
> = {
  business_card: {
    pill: "2-Sided Card + Vector QR (3.5 × 2 in)",
    title: "Northstar Roastery — Front + Back",
    trim: "3.50 × 2.00 in",
    bleed: "3.75 × 2.25 in (+0.125 in)",
    panelNote: "100% K pure single-plate type + crisp 100% K vector QR code + .svg logo",
    accentColor: "#0c6352",
    productParam: "business_card"
  },
  brochure: {
    pill: '6-Panel Roll-Fold Brochure (3.6875" / 3.6875" / 3.625")',
    title: "Valley Dental Care — Outside + Inside Panels",
    trim: "11.00 × 8.50 in",
    bleed: "11.25 × 8.75 in (+0.125 in)",
    panelNote: "Asymmetric roll-fold flap clearances (3.6875\" / 3.6875\" / 3.625\") across 2 pages",
    accentColor: "#9e1151",
    productParam: "brochure"
  },
  eddm_flat: {
    pill: "USPS EDDM Direct-Mail Flat (9 × 6.5 in Front + Back)",
    title: "Harbor HVAC — Postal Carrier Route Mailer",
    trim: "9.00 × 6.50 in",
    bleed: "9.25 × 6.75 in (+0.125 in)",
    panelNote: "Front 4K promo art + Back EDDM Retail / Postal Patron Zone safeties",
    accentColor: "#1d4ed8",
    productParam: "eddm_flat"
  }
};

export function PrepressVisualComparator() {
  const [mode, setMode] = useState<ComparatorMode>("verified");
  const [specimenKey, setSpecimenKey] = useState<SpecimenKey>("business_card");
  const activeSpecimen = specimens[specimenKey];

  const isRejected = mode === "rejected";

  return (
    <div className="paper-card registration-corner overflow-hidden rounded-[12px] p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-[6px] bg-brand-soft px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-brand">
            <Layers3 aria-hidden className="h-3.5 w-3.5" />
            <span>Prepress Diff Inspector</span>
          </div>
          <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-surface-ink sm:text-4xl">
            Why printers reject screen PDFs—versus verified ISO <code className="rounded bg-surface-strong px-1.5 py-0.5 text-2xl sm:text-3xl">PDF/X-1a:2001</code>
          </h2>
          <p className="mt-2.5 text-sm leading-6 text-muted sm:text-base">
            Switch views below to inspect the structural geometry, ink separation, and crop-mark placement that commercial presses check before loading paper.
          </p>
        </div>

        <div
          aria-label="Compare rejected screen PDF vs verified Trim Proof PDF/X-1a"
          className="inline-flex shrink-0 flex-wrap gap-1.5 rounded-[10px] border border-border bg-surface-strong p-1.5"
          role="tablist"
        >
          <button
            aria-selected={isRejected}
            className={`inline-flex h-10 items-center gap-1.5 rounded-[7px] px-3.5 text-xs font-bold transition sm:text-sm ${
              isRejected
                ? "bg-danger text-white shadow-sm"
                : "text-surface-ink hover:bg-surface"
            }`}
            onClick={() => setMode("rejected")}
            role="tab"
            type="button"
          >
            <XCircle aria-hidden className="h-4 w-4" />
            Rejected Screen PDF
          </button>
          <button
            aria-selected={!isRejected}
            className={`inline-flex h-10 items-center gap-1.5 rounded-[7px] px-3.5 text-xs font-bold transition sm:text-sm ${
              !isRejected
                ? "bg-brand text-white shadow-sm"
                : "text-surface-ink hover:bg-surface"
            }`}
            onClick={() => setMode("verified")}
            role="tab"
            type="button"
          >
            <CheckCircle2 aria-hidden className="h-4 w-4" />
            Trim Proof PDF/X-1a:2001
          </button>
        </div>
      </div>

      {!isRejected ? (
        <div className="mt-5 flex flex-wrap gap-2">
          {(Object.keys(specimens) as SpecimenKey[]).map((key) => {
            const item = specimens[key];
            const active = key === specimenKey;
            return (
              <button
                key={key}
                aria-pressed={active}
                className={`rounded-[7px] border px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? "border-surface-ink bg-surface-ink text-white"
                    : "border-border bg-surface text-surface-ink hover:border-brand"
                }`}
                onClick={() => setSpecimenKey(key)}
                type="button"
              >
                {item.pill}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-stretch">
        {/* Left: Press Sheet Specimen Visualizer */}
        <div className="relative flex flex-col justify-between rounded-[10px] border border-border bg-[#0d131c] p-4 text-white sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                isRejected ? "bg-danger/25 text-[#fecaca]" : "bg-[#065f46] text-[#a7f3d0]"
              }`}
            >
              {isRejected ? "PREFLIGHT HOLD · 4 ERRORS" : "9/9 CHECKS PASSED · %PDF-1.3"}
            </span>
            <span className="font-mono text-[11px] text-white/80">
              {isRejected ? "canva-flyer-v1-srgb.pdf (%PDF-1.7)" : `trimproof-${activeSpecimen.productParam}.pdfx.pdf`}
            </span>
          </div>

          {/* Interactive Print Geometry Mockup */}
          <div className="relative my-5 rounded-[8px] border border-dashed border-white/25 bg-[#131c29] p-4 sm:p-5">
            {!isRejected ? (
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider">
                <span className="text-[#7dd3fc]">Slug: +0.25 in · Exterior 0.45 pt Crop Marks</span>
                <span className="text-[#f472b6]">BleedBox: {activeSpecimen.bleed}</span>
              </div>
            ) : (
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider">
                <span className="text-[#fca5a5]">No BleedBox · Single-Box Trim Cutoff</span>
                <span className="text-[#fcd34d]">sRGB Vector + Raster Text</span>
              </div>
            )}

            <div
              className={`relative rounded-[6px] p-4 text-[#121822] transition-all ${
                isRejected
                  ? "border-4 border-[#ffffff] bg-[#f3f4f6] shadow-inner"
                  : "border-2 border-[#f472b6] bg-[#fcf9f3]"
              }`}
            >
              {isRejected ? (
                <div className="mb-2 rounded bg-danger/10 px-2.5 py-1 text-[11px] font-bold text-danger">
                  White paper edge sliver exposed when guillotine shifts ±1/16 in
                </div>
              ) : null}

              <div
                className={`rounded-[4px] p-3.5 ${
                  isRejected ? "border border-danger/35 bg-white" : "border border-dashed border-[#0c6352]/60 bg-white"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <span
                      className="inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
                      style={{ backgroundColor: isRejected ? "#991b1b" : activeSpecimen.accentColor }}
                    >
                      {isRejected ? "Missing SVG / 72 DPI Screen Text" : `Safe Margin Verified · Trim ${activeSpecimen.trim}`}
                    </span>
                    <p className="mt-2 font-display text-lg font-bold leading-snug text-[#121822]">
                      {isRejected ? "Blurry Logo & 4-Plate Rich Black Halo" : activeSpecimen.title}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#454f5e]">
                      {isRejected
                        ? "7 pt address uses C75 M68 Y67 K90 (290% total ink) — text smears on offset coated stock."
                        : activeSpecimen.panelNote}
                    </p>
                  </div>

                  {/* Mini inline vector QR graphic comparison */}
                  <div
                    className={`grid h-14 w-14 shrink-0 place-items-center rounded border p-1 ${
                      isRejected ? "border-danger/40 bg-danger/5 opacity-60 blur-[0.7px]" : "border-border bg-white"
                    }`}
                  >
                    <svg aria-hidden className="h-full w-full text-[#121822]" viewBox="0 0 21 21">
                      <rect fill="currentColor" height="7" width="7" x="0" y="0" />
                      <rect fill="#ffffff" height="3" width="3" x="2" y="2" />
                      <rect fill="currentColor" height="7" width="7" x="14" y="0" />
                      <rect fill="#ffffff" height="3" width="3" x="16" y="2" />
                      <rect fill="currentColor" height="7" width="7" x="0" y="14" />
                      <rect fill="#ffffff" height="3" width="3" x="2" y="16" />
                      <rect fill="currentColor" height="3" width="3" x="9" y="9" />
                      <rect fill="currentColor" height="2" width="4" x="9" y="2" />
                      <rect fill="currentColor" height="4" width="2" x="14" y="10" />
                      <rect fill="currentColor" height="3" width="5" x="14" y="16" />
                      <rect fill="currentColor" height="2" width="3" x="9" y="15" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/80">
            <span>
              {isRejected
                ? "OutputIntent: Missing · Font Emb: Mixed / Outlined"
                : "OutputIntent: SWOP v2 / GRACoL2013 / FOGRA39 · 24 Static Print Fonts (emb=yes)"}
            </span>
          </div>
        </div>

        {/* Right: Technical Callout Checklist & Instant Conversion Bridge */}
        <div className="flex flex-col justify-between gap-4">
          <div className="grid gap-3">
            {(isRejected
              ? [
                  [
                    "0.00 in Bleed — White Sliver Risk",
                    "Flat single-box exports clip artwork right at the cut line. Standard guillotine drift (±1/16 in) leaves stark white edges."
                  ],
                  [
                    "Unprofiled sRGB Colors Shift Muddy on Press",
                    "Canva, Figma, and Word default to sRGB or rich 4-color black (rg/RG operators), shifting bright teals and blacks when converted at the press."
                  ],
                  [
                    "4-Plate Micro Text & Rasterized QR Codes",
                    "Small 6–9 pt copy built from C+M+Y+K blurs under minor plate misregistration; raster QR screenshots fail phone camera focus."
                  ],
                  [
                    "%PDF-1.7 Missing /TrimBox & /BleedBox",
                    "Portal uploaders flag unprofiled PDFs lacking ISO 15930-1 (%PDF-1.3) conformance and explicit box geometry."
                  ]
                ]
              : [
                  [
                    "+0.125 in Full Bleed & Exterior Crop Marks",
                    "Stamps exact PDF /TrimBox & /BleedBox at 72 pt/in and keeps 0.45 pt trim marks strictly outside BleedBox (never bleeding onto trimmed corners)."
                  ],
                  [
                    "True ISO PDF/X-1a:2001 (%PDF-1.3) + CMYK ICC",
                    "Ghostscript embeds GRACoL 2013, US Web Coated SWOP v2, or FOGRA39 OutputIntent—with toggleable crop marks for local offset shops vs. VistaPrint/MOO."
                  ],
                  [
                    "100% K Vector Micro-Type & Vector QR Codes",
                    "Small copy defaults to crisp single-plate 100% K across 24 static print font styles plus sharp inline SVG logos and scannable 100% K QR vectors."
                  ],
                  [
                    "Pre-Resize Optical 300 DPI Gate & Vault Re-Exports",
                    "Checks raw optical image resolution prior to placement so blurry art fails before spending credits—plus 14-day free copy/typo re-exports in your Export Vault."
                  ]
                ]
            ).map(([heading, detail]) => (
              <div
                key={heading}
                className={`rounded-[8px] border p-3.5 ${
                  isRejected ? "border-danger/30 bg-danger/5" : "border-border bg-surface"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {isRejected ? (
                    <AlertTriangle aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                  ) : (
                    <ShieldCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  )}
                  <div>
                    <h3 className="font-display text-sm font-bold text-surface-ink">{heading}</h3>
                    <p className="mt-1 text-xs leading-5 text-muted">{detail}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
            <Link
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[8px] bg-accent px-4 text-sm font-bold text-accent-ink transition hover:opacity-95"
              href="/app?tab=fix_pdf"
              onClick={() => trackEvent("fix_pdf_bridge_clicked", { source: "homepage_comparator" })}
            >
              <Wrench aria-hidden className="h-4 w-4" />
              1-Click Fix My Existing PDF
            </Link>
            <Link
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[8px] bg-surface-ink px-4 text-sm font-bold text-white transition hover:opacity-92"
              href={`/app?product=${activeSpecimen.productParam}`}
              onClick={() => trackEvent("dummy_proof_started", { source: "homepage_comparator" })}
            >
              Open Live Studio (No Signup)
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
