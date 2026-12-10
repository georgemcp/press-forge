"use client";

import Image from "next/image";
import type { Dispatch, RefObject } from "react";
import {
  Download,
  FileUp,
  ImagePlus,
  Loader2,
  Play,
  QrCode,
  Trash2,
  Upload,
  Users,
  Wrench
} from "lucide-react";
import {
  PRINT_FONT_FAMILIES,
  PRINT_FONT_FAMILY_IDS,
  PRINT_PROFILES,
  PRODUCT_PROFILES,
  type PrintFontFamilyId,
  type PrintProfileId,
  type ProductType
} from "@/lib/print/constants";
import {
  cmykToHex,
  hexToCmyk,
  PURE_BLACK_100K,
  resolveBlockFontFamily,
  type TextBlock
} from "@/lib/print/layout-helpers";
import type {
  ActivePageSide,
  LeftPanelTab,
  PdfxLevel,
  UploadedFile,
  WorkspaceAction,
  WorkspaceState
} from "@/lib/print/workspace-state";

export interface FixPdfResultState {
  previewUrl?: string;
  backPreviewUrl?: string;
  downloadUrl?: string;
  sourceUrl?: string;
  reportUrl?: string;
  pageCount: number;
  trimWidthIn: number;
  trimHeightIn: number;
  productionDownloadLocked?: boolean;
  error?: string;
}

interface WorkspaceSecondaryTabsProps {
  tab: Exclude<LeftPanelTab, "brief">;
  state: WorkspaceState;
  pagesCount: number;
  activePageBlocks: TextBlock[];
  selectedBlock: TextBlock | undefined;
  dispatch: Dispatch<WorkspaceAction>;
  qrInputUrl: string;
  setQrInputUrl: (value: string) => void;
  addVectorQrCode: () => void;
  fileInputRef: RefObject<HTMLInputElement | null>;
  handleUpload: (file: File) => Promise<void>;
  handleDeleteUpload: (fileId: string) => Promise<void>;
  placeLogoOnCanvas: (file: UploadedFile) => void;
  fixPdfInputRef: RefObject<HTMLInputElement | null>;
  fixPdfFile: File | null;
  setFixPdfFile: (file: File | null) => void;
  fixPdfProduct: string;
  setFixPdfProduct: (value: string) => void;
  fixPdfBleedMode: "mirror" | "extend";
  setFixPdfBleedMode: (value: "mirror" | "extend") => void;
  fixPdfPending: boolean;
  fixPdfResult: FixPdfResultState | null;
  setFixPdfResult: (value: FixPdfResultState | null) => void;
  handleFixPdfSubmit: (mode: "preview" | "export") => Promise<void>;
  csvInputRef: RefObject<HTMLInputElement | null>;
  csvBatchPending: boolean;
  csvBatchResult: { downloadUrl?: string; cardCount?: number; error?: string } | null;
  handleCsvBatchUpload: (file: File) => Promise<void>;
}

function activeSideLabel(side: ActivePageSide) {
  return side;
}

export default function WorkspaceSecondaryTabs({
  tab,
  state,
  pagesCount,
  activePageBlocks,
  selectedBlock,
  dispatch,
  qrInputUrl,
  setQrInputUrl,
  addVectorQrCode,
  fileInputRef,
  handleUpload,
  handleDeleteUpload,
  placeLogoOnCanvas,
  fixPdfInputRef,
  fixPdfFile,
  setFixPdfFile,
  fixPdfProduct,
  setFixPdfProduct,
  fixPdfBleedMode,
  setFixPdfBleedMode,
  fixPdfPending,
  fixPdfResult,
  setFixPdfResult,
  handleFixPdfSubmit,
  csvInputRef,
  csvBatchPending,
  csvBatchResult,
  handleCsvBatchUpload
}: WorkspaceSecondaryTabsProps) {
  if (tab === "canvas") {
    return (
      <div className="space-y-3 p-3">
        {/* 2-Sided Page Toggle */}
        <div className="flex items-center justify-between rounded-[8px] border border-border bg-surface p-2.5 text-xs">
          <div>
            <p className="font-bold text-surface-ink">2-Sided Print Layout</p>
            <p className="text-[11px] text-muted">
              {pagesCount > 1 ? `Editing ${activeSideLabel(state.activeSide)} page` : "Single-sided (Front only)"}
            </p>
          </div>
          <button
            aria-pressed={Boolean(state.spec.backPage)}
            className={`rounded-[6px] border px-2.5 py-1 font-bold ${
              state.spec.backPage ? "border-brand bg-brand-soft text-brand" : "border-border bg-background text-surface-ink"
            }`}
            onClick={() => dispatch({ type: "TOGGLE_BACK_SIDE", enabled: !state.spec.backPage })}
            type="button"
          >
            {state.spec.backPage ? "2-Sided On" : "+ Add Back"}
          </button>
        </div>

        {/* Block Picker */}
        <div>
          <label className="text-xs font-semibold uppercase text-muted" htmlFor="canvas-block-select">
            Text Block ({state.activeSide})
          </label>
          <select
            className="mt-1 h-9 w-full rounded-[8px] border border-border bg-surface px-2.5 text-xs font-semibold text-surface-ink"
            id="canvas-block-select"
            onChange={(e) => dispatch({ type: "SET_SELECTED_BLOCK", blockId: e.target.value })}
            value={selectedBlock?.id ?? ""}
          >
            {activePageBlocks.map((block) => (
              <option key={block.id} value={block.id}>
                {block.role.toUpperCase()} — {block.content.slice(0, 32)}
              </option>
            ))}
          </select>
        </div>

        {selectedBlock ? (
          <div className="space-y-2.5 rounded-[8px] border border-border bg-surface p-3 text-xs">
            <div>
              <label className="font-semibold text-muted" htmlFor="canvas-block-content">Copy text</label>
              <textarea
                className="mt-1 h-16 w-full resize-none rounded-[6px] border border-border bg-background p-2 text-xs text-surface-ink"
                id="canvas-block-content"
                onChange={(e) =>
                  dispatch({
                    type: "UPDATE_TEXT_BLOCK",
                    side: state.activeSide,
                    blockId: selectedBlock.id,
                    patch: { content: e.target.value || " " }
                  })
                }
                value={selectedBlock.content}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold text-muted" htmlFor="canvas-font-family">Font family</label>
                <select
                  className="mt-1 h-8 w-full rounded-[6px] border border-border bg-background px-2 text-xs font-semibold text-surface-ink"
                  id="canvas-font-family"
                  onChange={(e) =>
                    dispatch({
                      type: "UPDATE_TEXT_BLOCK",
                      side: state.activeSide,
                      blockId: selectedBlock.id,
                      patch: { fontFamily: e.target.value as PrintFontFamilyId }
                    })
                  }
                  value={resolveBlockFontFamily(selectedBlock)}
                >
                  {PRINT_FONT_FAMILY_IDS.map((fid) => (
                    <option key={fid} value={fid}>
                      {PRINT_FONT_FAMILIES[fid].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-muted" htmlFor="canvas-font-weight">Weight</label>
                <select
                  className="mt-1 h-8 w-full rounded-[6px] border border-border bg-background px-2 text-xs font-semibold text-surface-ink"
                  id="canvas-font-weight"
                  onChange={(e) =>
                    dispatch({
                      type: "UPDATE_TEXT_BLOCK",
                      side: state.activeSide,
                      blockId: selectedBlock.id,
                      patch: { weight: e.target.value as TextBlock["weight"] }
                    })
                  }
                  value={selectedBlock.weight}
                >
                  <option value="regular">Regular (400)</option>
                  <option value="medium">Medium (500)</option>
                  <option value="bold">Bold (700)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="font-semibold text-muted" htmlFor="canvas-align">Align</label>
                <select
                  className="mt-1 h-8 w-full rounded-[6px] border border-border bg-background px-1.5 text-xs font-semibold text-surface-ink"
                  id="canvas-align"
                  onChange={(e) =>
                    dispatch({
                      type: "UPDATE_TEXT_BLOCK",
                      side: state.activeSide,
                      blockId: selectedBlock.id,
                      patch: { align: e.target.value as NonNullable<TextBlock["align"]> }
                    })
                  }
                  value={selectedBlock.align ?? "left"}
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-muted" htmlFor="canvas-fontsize">Size (pt)</label>
                <input
                  className="mt-1 h-8 w-full rounded-[6px] border border-border bg-background px-2 text-xs font-semibold text-surface-ink"
                  id="canvas-fontsize"
                  max={140}
                  min={5}
                  onChange={(e) => {
                    const nextSize = Number(e.target.value);
                    if (Number.isFinite(nextSize) && nextSize >= 4) {
                      dispatch({
                        type: "UPDATE_TEXT_BLOCK",
                        side: state.activeSide,
                        blockId: selectedBlock.id,
                        patch: { fontSize: nextSize }
                      });
                    }
                  }}
                  step={0.5}
                  type="number"
                  value={selectedBlock.fontSize}
                />
              </div>

              <div>
                <label className="font-semibold text-muted" htmlFor="canvas-italic">Style</label>
                <button
                  aria-pressed={Boolean(selectedBlock.italic)}
                  className={`mt-1 h-8 w-full rounded-[6px] border text-xs font-semibold ${
                    selectedBlock.italic ? "border-brand bg-brand-soft text-brand" : "border-border bg-background text-surface-ink"
                  }`}
                  id="canvas-italic"
                  onClick={() =>
                    dispatch({
                      type: "UPDATE_TEXT_BLOCK",
                      side: state.activeSide,
                      blockId: selectedBlock.id,
                      patch: { italic: !selectedBlock.italic }
                    })
                  }
                  type="button"
                >
                  {selectedBlock.italic ? "Italic On" : "Italic"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="font-semibold text-muted" htmlFor="canvas-pos-x">X (in)</label>
                <input
                  className="mt-1 h-8 w-full rounded-[6px] border border-border bg-background px-2 text-xs"
                  id="canvas-pos-x"
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) {
                      dispatch({ type: "UPDATE_TEXT_BLOCK", side: state.activeSide, blockId: selectedBlock.id, patch: { x: v } });
                    }
                  }}
                  step={0.05}
                  type="number"
                  value={selectedBlock.x}
                />
              </div>
              <div>
                <label className="font-semibold text-muted" htmlFor="canvas-pos-y">Y (in)</label>
                <input
                  className="mt-1 h-8 w-full rounded-[6px] border border-border bg-background px-2 text-xs"
                  id="canvas-pos-y"
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) {
                      dispatch({ type: "UPDATE_TEXT_BLOCK", side: state.activeSide, blockId: selectedBlock.id, patch: { y: v } });
                    }
                  }}
                  step={0.05}
                  type="number"
                  value={selectedBlock.y}
                />
              </div>
              <div>
                <label className="font-semibold text-muted" htmlFor="canvas-width">W (in)</label>
                <input
                  className="mt-1 h-8 w-full rounded-[6px] border border-border bg-background px-2 text-xs"
                  id="canvas-width"
                  min={0.4}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v) && v >= 0.4) {
                      dispatch({ type: "UPDATE_TEXT_BLOCK", side: state.activeSide, blockId: selectedBlock.id, patch: { width: v } });
                    }
                  }}
                  step={0.05}
                  type="number"
                  value={selectedBlock.width}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                <label className="font-semibold text-muted" htmlFor="canvas-color-hex">Color</label>
                <input
                  aria-label="Text color hex"
                  className="h-7 w-9 cursor-pointer rounded border border-border bg-background p-0.5"
                  id="canvas-color-hex"
                  onChange={(e) =>
                    dispatch({
                      type: "UPDATE_TEXT_BLOCK",
                      side: state.activeSide,
                      blockId: selectedBlock.id,
                      patch: { color: hexToCmyk(e.target.value) }
                    })
                  }
                  type="color"
                  value={cmykToHex(selectedBlock.color)}
                />
              </div>
              <button
                className="rounded-[6px] border border-border bg-background px-2 py-1 text-[11px] font-bold text-surface-ink hover:border-brand"
                onClick={() =>
                  dispatch({
                    type: "UPDATE_TEXT_BLOCK",
                    side: state.activeSide,
                    blockId: selectedBlock.id,
                    patch: { color: PURE_BLACK_100K }
                  })
                }
                type="button"
              >
                Use 100% K Black
              </button>
            </div>
          </div>
        ) : null}

        {/* Vector 100% K QR Code Builder */}
        <div className="space-y-2 rounded-[8px] border border-border bg-surface p-3 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-surface-ink">
            <QrCode aria-hidden className="h-4 w-4 text-brand" />
            <span>Vector 100% K QR Code</span>
          </div>
          <label className="sr-only" htmlFor="canvas-qr-payload">QR destination URL or text</label>
          <input
            className="h-8 w-full rounded-[6px] border border-border bg-background px-2.5 text-xs text-surface-ink"
            id="canvas-qr-payload"
            onChange={(e) => setQrInputUrl(e.target.value)}
            placeholder="https://yourcompany.com/offer"
            type="text"
            value={qrInputUrl}
          />
          <button
            className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-[6px] bg-surface-ink px-3 text-xs font-bold text-white"
            onClick={addVectorQrCode}
            type="button"
          >
            <QrCode aria-hidden className="h-3.5 w-3.5" />
            Place QR code on {state.activeSide} side
          </button>
        </div>

        {/* Optional Decorative Accent Bar */}
        <label className="flex items-center justify-between rounded-[8px] border border-border bg-surface p-2.5 text-xs font-semibold text-surface-ink">
          <span>Decorative right-edge accent stripe</span>
          <input
            checked={Boolean(state.spec.accentBar)}
            className="h-4 w-4 accent-brand"
            onChange={(e) => dispatch({ type: "SET_ACCENT_BAR", accentBar: e.target.checked })}
            type="checkbox"
          />
        </label>
      </div>
    );
  }

  if (tab === "uploads") {
    return (
      <div className="space-y-3 p-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-surface-ink">Logos &amp; Brand Assets</h2>
          <span className="text-xs text-muted">{state.uploadedFiles.length} files</span>
        </div>
        <p className="text-xs text-muted">
          Upload vector <strong className="text-surface-ink">.svg</strong> logos or 300+ DPI <strong className="text-surface-ink">.png/.jpg/.webp</strong> assets and place them directly onto the active side.
        </p>

        <button
          className="flex h-10 w-full items-center justify-center gap-2 rounded-[8px] border-2 border-dashed border-border bg-surface px-4 text-sm font-semibold text-surface-ink transition hover:border-accent hover:text-accent"
          onClick={() => fileInputRef.current?.click()}
          type="button"
        >
          <Upload aria-hidden className="h-4 w-4" />
          Upload SVG / PNG Logo
        </button>
        <input
          ref={fileInputRef}
          aria-label="Upload SVG, PNG, JPEG, or WebP logo or reference image"
          className="hidden"
          type="file"
          accept=".svg,image/svg+xml,image/png,image/jpeg,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleUpload(file);
            e.target.value = "";
          }}
        />

        {state.uploadedFiles.length > 0 ? (
          <div className="space-y-2">
            {state.uploadedFiles.map((file) => (
              <div key={file.id} className="space-y-2 rounded-[8px] border border-border bg-surface p-2">
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-[6px] bg-surface-strong">
                    <Image
                      src={file.url}
                      alt={file.name}
                      width={40}
                      height={40}
                      className="h-full w-full object-contain"
                      unoptimized
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold text-surface-ink">{file.name}</div>
                    <div className="text-[11px] text-muted">
                      {(file.size / 1024).toFixed(0)} KB
                      {file.widthPx && file.heightPx ? ` · ${file.widthPx}×${file.heightPx}px` : ""}
                    </div>
                  </div>
                  <button
                    aria-label={`Delete uploaded file ${file.name}`}
                    className="shrink-0 rounded-[4px] p-1 text-muted hover:bg-danger/10 hover:text-danger"
                    onClick={() => void handleDeleteUpload(file.id)}
                    type="button"
                  >
                    <Trash2 aria-hidden className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  className="inline-flex h-7 w-full items-center justify-center rounded-[6px] bg-brand-soft text-[11px] font-bold text-brand hover:opacity-90"
                  onClick={() => placeLogoOnCanvas(file)}
                  type="button"
                >
                  Place as Logo on {state.activeSide} side
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-[8px] border border-border bg-surface p-6 text-center">
            <ImagePlus aria-hidden className="mx-auto h-8 w-8 text-muted/40" />
            <p className="mt-2 text-xs text-muted">No logos or reference assets uploaded yet</p>
          </div>
        )}
      </div>
    );
  }

  if (tab === "fix_pdf") {
    return (
      <div className="space-y-3 p-3 text-xs">
        <div>
          <h2 className="font-display text-sm font-bold text-surface-ink">1-Click Fix Existing Canva / Figma PDF</h2>
          <p className="mt-1 leading-5 text-muted">
            Keep 100% of your existing artwork while Trim Proof adds <strong className="text-surface-ink">0.125 in bleed</strong>, stamps <strong className="text-surface-ink">TrimBox/BleedBox</strong>, draws exterior crop marks, and converts RGB to verified <strong className="text-surface-ink">ISO PDF/X-1a:2001 CMYK</strong>.
          </p>
        </div>

        <button
          className="flex h-11 w-full items-center justify-center gap-2 rounded-[8px] border-2 border-dashed border-brand/40 bg-surface px-3 font-bold text-surface-ink hover:border-brand"
          onClick={() => fixPdfInputRef.current?.click()}
          type="button"
        >
          <FileUp aria-hidden className="h-4 w-4 text-brand" />
          <span className="truncate">{fixPdfFile ? fixPdfFile.name : "Choose existing PDF (.pdf)"}</span>
        </button>
        <input
          ref={fixPdfInputRef}
          accept="application/pdf,.pdf"
          aria-label="Choose an existing PDF file to repair for commercial print"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              setFixPdfFile(f);
              setFixPdfResult(null);
            }
            e.target.value = "";
          }}
          type="file"
        />

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="font-semibold text-muted" htmlFor="fixpdf-target-product">Target trim</label>
            <select
              className="mt-1 h-8 w-full rounded-[6px] border border-border bg-surface px-2 font-semibold text-surface-ink"
              id="fixpdf-target-product"
              onChange={(e) => setFixPdfProduct(e.target.value)}
              value={fixPdfProduct}
            >
              <option value="auto">Auto-detect PDF size</option>
              {(Object.keys(PRODUCT_PROFILES) as ProductType[]).map((pid) => (
                <option key={pid} value={pid}>
                  {PRODUCT_PROFILES[pid].label} ({PRODUCT_PROFILES[pid].trimWidthIn}×{PRODUCT_PROFILES[pid].trimHeightIn})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-semibold text-muted" htmlFor="fixpdf-bleed-mode">Bleed synthesis</label>
            <select
              className="mt-1 h-8 w-full rounded-[6px] border border-border bg-surface px-2 font-semibold text-surface-ink"
              id="fixpdf-bleed-mode"
              onChange={(e) => setFixPdfBleedMode(e.target.value as "mirror" | "extend")}
              value={fixPdfBleedMode}
            >
              <option value="mirror">Mirror edges (+0.125 in)</option>
              <option value="extend">Clamp edges (+0.125 in)</option>
            </select>
          </div>
        </div>

        <div className="grid gap-2">
          <button
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[8px] border border-border bg-surface font-bold text-surface-ink hover:border-brand disabled:opacity-50"
            disabled={!fixPdfFile || fixPdfPending}
            onClick={() => void handleFixPdfSubmit("preview")}
            type="button"
          >
            {fixPdfPending ? <Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" /> : <Play aria-hidden className="h-3.5 w-3.5" />}
            Preview watermarked repair (Free)
          </button>
          <button
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-[8px] bg-accent font-bold text-accent-ink hover:opacity-95 disabled:opacity-50"
            disabled={!fixPdfFile || fixPdfPending}
            onClick={() => void handleFixPdfSubmit("export")}
            type="button"
          >
            <Wrench aria-hidden className="h-3.5 w-3.5" />
            Export clean fixed PDF/X-1a ($12 / Pro)
          </button>
        </div>

        {fixPdfResult ? (
          <div className="space-y-2 rounded-[8px] border border-border bg-surface p-3">
            {fixPdfResult.error ? (
              <p className="font-semibold text-danger">{fixPdfResult.error}</p>
            ) : (
              <p className="font-bold text-brand">
                Repaired {fixPdfResult.pageCount}p · {fixPdfResult.trimWidthIn}×{fixPdfResult.trimHeightIn} in + 0.125 in bleed
              </p>
            )}
            {fixPdfResult.previewUrl ? (
              <a className="block font-semibold text-surface-ink underline" href={fixPdfResult.previewUrl} target="_blank" rel="noreferrer">
                Open rendered proof preview
              </a>
            ) : null}
            {fixPdfResult.downloadUrl ? (
              <a className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-[6px] bg-surface-ink font-bold text-white" href={fixPdfResult.downloadUrl}>
                <Download aria-hidden className="h-3.5 w-3.5" />
                Download fixed PDF/X-1a
              </a>
            ) : null}
            {fixPdfResult.sourceUrl ? (
              <a className="block font-semibold text-muted underline" href={fixPdfResult.sourceUrl}>
                Download repaired source PDF
              </a>
            ) : null}
            {fixPdfResult.reportUrl ? (
              <a className="block font-semibold text-brand underline" download href={fixPdfResult.reportUrl}>
                Download preflight certificate
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-3 p-3">
      <div>
        <p className="text-xs font-semibold uppercase text-muted">Product (9 Commercial Formats)</p>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {(Object.keys(PRODUCT_PROFILES) as ProductType[]).map((product) => (
            <button
              key={product}
              className={`rounded-[8px] border px-2.5 py-1.5 text-left text-xs font-semibold ${
                state.productType === product ? "border-brand bg-brand-soft text-brand" : "border-border bg-surface text-muted"
              }`}
              onClick={() => dispatch({ type: "SET_PRODUCT_TYPE", productType: product })}
              type="button"
            >
              {PRODUCT_PROFILES[product].label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase text-muted">Proof mode</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(["dummy", "advanced"] as const).map((mode) => (
            <button
              key={mode}
              className={`rounded-[8px] border px-3 py-1.5 text-left text-xs font-semibold ${
                state.mode === mode ? "border-accent bg-accent/10 text-accent" : "border-border bg-surface text-muted"
              }`}
              onClick={() => dispatch({ type: "SET_MODE", mode })}
              type="button"
            >
              {mode === "dummy" ? "Demo preview" : "Clean PDF/X"}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 rounded-[8px] border border-brand/30 bg-brand-soft/60 p-3">
        <h2 className="font-display text-sm font-semibold text-brand">Prepress Output Settings</h2>
        <div>
          <label className="text-xs font-semibold uppercase text-muted" htmlFor="workspace-pdfx-target">
            PDF/X standard
          </label>
          <select
            id="workspace-pdfx-target"
            className="mt-1 h-8 w-full rounded-[8px] border border-border bg-surface px-2 text-xs font-semibold text-surface-ink"
            value="PDF/X-1a:2001"
            onChange={(e) => dispatch({ type: "SET_PDFX_LEVEL", pdfxLevel: e.target.value as PdfxLevel })}
          >
            <option value="PDF/X-1a:2001">ISO 15930-1 (PDF/X-1a:2001)</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold uppercase text-muted" htmlFor="workspace-output-profile">
            CMYK ICC Profile
          </label>
          <select
            id="workspace-output-profile"
            className="mt-1 h-8 w-full rounded-[8px] border border-border bg-surface px-2 text-xs font-semibold text-surface-ink"
            value={state.printProfile}
            onChange={(e) => dispatch({ type: "SET_PRINT_PROFILE", printProfile: e.target.value as PrintProfileId })}
          >
            {(Object.keys(PRINT_PROFILES) as PrintProfileId[]).map((profile) => (
              <option key={profile} value={profile}>
                {PRINT_PROFILES[profile].label}
              </option>
            ))}
          </select>
        </div>
        <button
          aria-pressed={state.cropMarks}
          className={`flex h-8 w-full items-center justify-between rounded-[8px] border px-3 text-xs font-semibold ${
            state.cropMarks ? "border-success bg-success/10 text-success" : "border-border bg-surface text-muted"
          }`}
          onClick={() => dispatch({ type: "SET_CROP_MARKS", cropMarks: !state.cropMarks })}
          type="button"
        >
          <span>Exterior crop marks</span>
          <span>{state.cropMarks ? "On" : "Off"}</span>
        </button>
      </div>

      {/* Pro CSV Team Cards Batching */}
      {state.productType === "business_card" ? (
        <div className="space-y-2 rounded-[8px] border border-border bg-surface p-3 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-surface-ink">
            <Users aria-hidden className="h-4 w-4 text-brand" />
            <span>CSV Team Card Batch (Pro)</span>
          </div>
          <p className="text-[11px] text-muted">
            Upload CSV (<code className="font-mono">name,title,email,phone,qrUrl</code>) to generate a multi-page PDF/X-1a deck for up to 25 team members.
          </p>
          <button
            className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-[6px] border border-border bg-background font-bold text-surface-ink hover:border-brand disabled:opacity-50"
            disabled={csvBatchPending}
            onClick={() => csvInputRef.current?.click()}
            type="button"
          >
            {csvBatchPending ? <Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" /> : <Upload aria-hidden className="h-3.5 w-3.5" />}
            Upload Team CSV
          </button>
          <input
            ref={csvInputRef}
            accept=".csv,text/csv"
            aria-label="Upload team CSV for batch business card PDF/X export"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleCsvBatchUpload(file);
              e.target.value = "";
            }}
            type="file"
          />
          {csvBatchResult?.error ? <p className="font-semibold text-danger">{csvBatchResult.error}</p> : null}
          {csvBatchResult?.downloadUrl ? (
            <a className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-[6px] bg-surface-ink font-bold text-white" href={csvBatchResult.downloadUrl}>
              <Download aria-hidden className="h-3.5 w-3.5" />
              Download {csvBatchResult.cardCount}-card PDF/X-1a
            </a>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
