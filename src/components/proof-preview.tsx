"use client";

import Image from "next/image";
import { lazy, Suspense, useId, useState } from "react";
import {
  getPageGeometry,
  inchesToPoints,
  PRINT_FONT_FAMILIES,
  PRINT_PROFILES,
  PRODUCT_PROFILES,
  TRIFOLD_BROCHURE_PANELS
} from "@/lib/print/constants";
import {
  cmykToCssRgb,
  estimateTextWidthPt,
  getCropMarkSegments,
  wrapDraftTextLines
} from "@/lib/print/draft-preview";
import {
  getLayoutPages,
  resolveBlockFontFamily,
  type LayoutSpec
} from "@/lib/print/layout-helpers";

const DraftQrVector = lazy(() => import("./draft-qr-vector"));

export function VectorLayoutDraft({
  spec,
  activeSide = "front",
  selectedBlockId,
  onSelectBlock,
  showGuides = true
}: {
  spec: LayoutSpec;
  activeSide?: "front" | "back";
  selectedBlockId?: string | null;
  onSelectBlock?: (blockId: string | null) => void;
  showGuides?: boolean;
}) {
  const profile = PRODUCT_PROFILES[spec.productType];
  const geometry = getPageGeometry(spec.productType);
  const width = geometry.mediaBox.width;
  const height = geometry.mediaBox.height;

  const pages = getLayoutPages(spec);
  const activePage = (activeSide === "back" && pages[1] ? pages[1] : pages[0])!;

  const bleedRect = {
    x: geometry.bleedBox.x,
    y: height - geometry.bleedBox.y - geometry.bleedBox.height,
    width: geometry.bleedBox.width,
    height: geometry.bleedBox.height
  };
  const trimRect = {
    x: geometry.trim.x,
    y: height - geometry.trim.y - geometry.trim.height,
    width: geometry.trim.width,
    height: geometry.trim.height
  };
  const safeRect = {
    x: geometry.safeBox.x,
    y: height - geometry.safeBox.y - geometry.safeBox.height,
    width: geometry.safeBox.width,
    height: geometry.safeBox.height
  };
  const accentBar = {
    x: geometry.trim.x + geometry.trim.width - inchesToPoints(0.3),
    y: height - geometry.trim.y - geometry.trim.height + inchesToPoints(0.16),
    width: inchesToPoints(0.1),
    height: Math.max(4, geometry.trim.height - inchesToPoints(0.32))
  };

  const guideStroke = Math.max(0.65, Math.min(width, height) * 0.0032);
  const cropSegments = spec.cropMarks ? getCropMarkSegments(spec) : [];
  const rawId = useId();
  const clipId = `draft-bleed-clip-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const paperR = 1 - Math.min(1, spec.palette.paper.c * (1 - spec.palette.paper.k) + spec.palette.paper.k);
  const paperG = 1 - Math.min(1, spec.palette.paper.m * (1 - spec.palette.paper.k) + spec.palette.paper.k);
  const paperB = 1 - Math.min(1, spec.palette.paper.y * (1 - spec.palette.paper.k) + spec.palette.paper.k);
  const isDarkPaper = 0.2126 * paperR + 0.7152 * paperG + 0.0722 * paperB < 0.35;

  const brochureCreasesIn =
    spec.productType === "brochure"
      ? activePage.side === "back"
        ? TRIFOLD_BROCHURE_PANELS.inside.creasesIn
        : TRIFOLD_BROCHURE_PANELS.outside.creasesIn
      : [];

  return (
    <div
      className="relative flex w-full max-w-[860px] items-center justify-center"
      data-testid="live-layout-draft"
    >
      <svg
        aria-label={`${profile.label} (${activePage.label}) live vector layout draft showing ${activePage.textBlocks.length} text blocks, ${profile.trimWidthIn} by ${profile.trimHeightIn} inch TrimBox, ${profile.bleedIn} inch BleedBox, and ${profile.safeMarginIn} inch safe area`}
        className="max-h-[68vh] w-full rounded-[4px] bg-white shadow-[0_16px_44px_rgba(18,24,34,0.16)]"
        onClick={() => onSelectBlock?.(null)}
        role="img"
        viewBox={`0 0 ${width} ${height}`}
      >
        <defs>
          <clipPath id={clipId}>
            <rect
              height={bleedRect.height}
              width={bleedRect.width}
              x={bleedRect.x}
              y={bleedRect.y}
            />
          </clipPath>
        </defs>

        {/* Outer MediaBox slug sheet */}
        <rect fill="#f8fafc" height={height} width={width} x={0} y={0} />

        {/* BleedBox paper canvas */}
        <rect
          fill={cmykToCssRgb(spec.palette.paper)}
          height={bleedRect.height}
          width={bleedRect.width}
          x={bleedRect.x}
          y={bleedRect.y}
        />

        {/* Clipped artwork slots, QR codes, USPS overlay, optional accent bar, and vector text blocks */}
        <g clipPath={`url(#${clipId})`}>
          {activePage.assetSlots.map((slot) => {
            const slotX = geometry.trim.x + inchesToPoints(slot.x);
            const slotY = height - geometry.trim.y - inchesToPoints(slot.y) - inchesToPoints(slot.height);
            const slotW = inchesToPoints(slot.width);
            const slotH = inchesToPoints(slot.height);
            const isBackground = slot.kind === "background";
            const uploadHref =
              slot.sourceUploadUrl ||
              (slot.sourceUploadId ? `/api/upload?file_id=${encodeURIComponent(slot.sourceUploadId)}` : undefined);

            if (slot.kind === "qr") {
              return (
                <Suspense key={slot.id} fallback={null}>
                  <DraftQrVector
                    slot={slot}
                    slotH={slotH}
                    slotW={slotW}
                    slotX={slotX}
                    slotY={slotY}
                  />
                </Suspense>
              );
            }

            if (uploadHref) {
              return (
                <image
                  key={slot.id}
                  height={slotH}
                  href={uploadHref}
                  preserveAspectRatio={slot.kind === "logo" || slot.kind === "icon" ? "xMidYMid meet" : "xMidYMid slice"}
                  width={slotW}
                  x={slotX}
                  y={slotY}
                />
              );
            }

            return (
              <g key={slot.id}>
                <rect
                  fill={cmykToCssRgb(spec.palette.accent)}
                  fillOpacity={isBackground ? 0.06 : 0.11}
                  height={slotH}
                  stroke={isBackground ? "none" : cmykToCssRgb(spec.palette.accent)}
                  strokeDasharray={`${guideStroke * 4} ${guideStroke * 3}`}
                  strokeOpacity={0.45}
                  strokeWidth={guideStroke}
                  width={slotW}
                  x={slotX}
                  y={slotY}
                />
              </g>
            );
          })}

          {/* USPS Mailing Back keep-out & divider overlay */}
          {activePage.uspsMailingOverlay ? (
            <g>
              <line
                stroke="#121822"
                strokeWidth={0.7}
                x1={trimRect.x + trimRect.width * 0.5}
                x2={trimRect.x + trimRect.width * 0.5}
                y1={trimRect.y + inchesToPoints(0.35)}
                y2={trimRect.y + trimRect.height - inchesToPoints(0.35)}
              />
              <rect
                fill="none"
                height={inchesToPoints(0.75)}
                stroke="#121822"
                strokeWidth={0.65}
                width={inchesToPoints(0.85)}
                x={trimRect.x + trimRect.width - inchesToPoints(0.32 + 0.85)}
                y={trimRect.y + inchesToPoints(0.32)}
              />
              {showGuides ? (
                <g>
                  {/* USPS address + IMb barcode clear zone indicator */}
                  <rect
                    fill="#0c6352"
                    fillOpacity={0.04}
                    height={inchesToPoints(1.85)}
                    stroke="#0c6352"
                    strokeDasharray={`${guideStroke * 3} ${guideStroke * 3}`}
                    strokeOpacity={0.55}
                    strokeWidth={guideStroke}
                    width={trimRect.width * 0.44}
                    x={trimRect.x + trimRect.width * 0.53}
                    y={trimRect.y + trimRect.height - inchesToPoints(2.1)}
                  />
                  <text
                    fill="#0c6352"
                    fillOpacity={0.72}
                    fontFamily="var(--font-body), sans-serif"
                    fontSize={6.5}
                    fontWeight={600}
                    x={trimRect.x + trimRect.width * 0.55}
                    y={trimRect.y + trimRect.height - inchesToPoints(0.38)}
                  >
                    USPS ADDRESS &amp; IMb BARCODE CLEAR ZONE
                  </text>
                </g>
              ) : null}
            </g>
          ) : null}

          {/* Optional vertical right-edge accent bar */}
          {spec.accentBar ? (
            <rect
              fill={cmykToCssRgb(spec.palette.accent)}
              height={accentBar.height}
              width={accentBar.width}
              x={accentBar.x}
              y={accentBar.y}
            />
          ) : null}

          {/* Live clickable vector typography blocks */}
          {activePage.textBlocks.map((block) => {
            const baseX = geometry.trim.x + inchesToPoints(block.x);
            const baselineY = height - geometry.trim.y - inchesToPoints(block.y);
            const maxWidth = Math.max(
              inchesToPoints(0.4),
              Math.min(inchesToPoints(block.width), geometry.trim.width - inchesToPoints(block.x))
            );
            const lines = wrapDraftTextLines(block.content, maxWidth, block.fontSize, block.weight);
            const lineHeight = block.fontSize * 1.22;
            const familyMeta = PRINT_FONT_FAMILIES[resolveBlockFontFamily(block)];
            const fontWeight = block.weight === "bold" ? 700 : block.weight === "medium" ? 500 : 400;
            const align = block.align ?? "left";
            const isSelected = selectedBlockId === block.id;
            const boxTop = baselineY - block.fontSize * 0.9;
            const boxHeight = (lines.length - 1) * lineHeight + block.fontSize * 1.25;

            return (
              <g
                key={block.id}
                className={onSelectBlock ? "cursor-pointer" : undefined}
                onClick={(e) => {
                  if (onSelectBlock) {
                    e.stopPropagation();
                    onSelectBlock(block.id);
                  }
                }}
              >
                {isSelected ? (
                  <rect
                    fill="#0c6352"
                    fillOpacity={0.07}
                    height={boxHeight}
                    rx={2}
                    stroke="#0c6352"
                    strokeDasharray={`${guideStroke * 3} ${guideStroke * 2}`}
                    strokeWidth={guideStroke * 1.2}
                    width={maxWidth}
                    x={baseX - 2}
                    y={boxTop}
                  />
                ) : null}
                <text
                  fill={cmykToCssRgb(block.color)}
                  fontFamily={familyMeta.cssStack}
                  fontSize={block.fontSize}
                  fontStyle={block.italic ? "italic" : "normal"}
                  fontWeight={fontWeight}
                >
                  {lines.map((line, index) => {
                    const estLineW = estimateTextWidthPt(line, block.fontSize, block.weight);
                    const xOffset =
                      align === "center"
                        ? Math.max(0, (maxWidth - estLineW) / 2)
                        : align === "right"
                          ? Math.max(0, maxWidth - estLineW)
                          : 0;
                    return (
                      <tspan key={`${block.id}-${index}`} x={baseX + xOffset} y={baselineY + index * lineHeight}>
                        {index < lines.length - 1 ? `${line} ` : line}
                      </tspan>
                    );
                  })}
                </text>
              </g>
            );
          })}
        </g>

        {/* Asymmetric roll-fold Tri-Fold Brochure panel crease guides */}
        {showGuides && brochureCreasesIn.length > 0
          ? brochureCreasesIn.map((creaseIn) => {
              const foldX = trimRect.x + inchesToPoints(creaseIn);
              return (
                <line
                  key={creaseIn}
                  stroke="#0c6352"
                  strokeDasharray={`${guideStroke * 4} ${guideStroke * 4}`}
                  strokeOpacity={0.62}
                  strokeWidth={guideStroke}
                  x1={foldX}
                  x2={foldX}
                  y1={trimRect.y}
                  y2={trimRect.y + trimRect.height}
                />
              );
            })
          : null}

        {/* Door hanger die-cut 1.25 in knob hole keep-out guide */}
        {showGuides && spec.productType === "door_hanger" ? (
          <circle
            cx={trimRect.x + trimRect.width / 2}
            cy={trimRect.y + inchesToPoints(1.25)}
            fill="none"
            r={inchesToPoints(0.625)}
            stroke="#0c6352"
            strokeDasharray={`${guideStroke * 3} ${guideStroke * 3}`}
            strokeOpacity={0.6}
            strokeWidth={guideStroke}
          />
        ) : null}

        {/* Prepress box overlays: BleedBox (magenta), TrimBox (ink), Safe Area (teal) */}
        {showGuides ? (
          <>
            <rect
              fill="none"
              height={bleedRect.height}
              stroke={isDarkPaper ? "#f472b6" : "#9e1151"}
              strokeDasharray={`${guideStroke * 4} ${guideStroke * 3}`}
              strokeOpacity={0.78}
              strokeWidth={guideStroke}
              width={bleedRect.width}
              x={bleedRect.x}
              y={bleedRect.y}
            />
            <rect
              fill="none"
              height={trimRect.height}
              stroke={isDarkPaper ? "#f8fafc" : "#17202c"}
              strokeOpacity={isDarkPaper ? 0.75 : 0.55}
              strokeWidth={guideStroke}
              width={trimRect.width}
              x={trimRect.x}
              y={trimRect.y}
            />
            <rect
              fill="none"
              height={safeRect.height}
              stroke={isDarkPaper ? "#5eead4" : "#0c6352"}
              strokeDasharray={`${guideStroke * 3} ${guideStroke * 3}`}
              strokeOpacity={isDarkPaper ? 0.8 : 0.65}
              strokeWidth={guideStroke}
              width={safeRect.width}
              x={safeRect.x}
              y={safeRect.y}
            />
          </>
        ) : null}

        {/* Strictly exterior hairline crop marks in outer 0.25 in slug */}
        {cropSegments.map((seg, idx) => (
          <line
            key={idx}
            stroke="#121822"
            strokeWidth={Math.max(0.55, guideStroke * 0.85)}
            x1={seg.x1}
            x2={seg.x2}
            y1={seg.y1}
            y2={seg.y2}
          />
        ))}
      </svg>
    </div>
  );
}

export function ProofPreview({
  spec,
  activeSide = "front",
  onSideChange,
  selectedBlockId,
  onSelectBlock,
  previewUrl,
  backPreviewUrl,
  demoArtWatermarked
}: {
  spec: LayoutSpec;
  activeSide?: "front" | "back";
  onSideChange?: (side: "front" | "back") => void;
  selectedBlockId?: string | null;
  onSelectBlock?: (blockId: string | null) => void;
  previewUrl?: string;
  backPreviewUrl?: string;
  demoArtWatermarked?: boolean;
}) {
  const [preferEditableCanvas, setPreferEditableCanvas] = useState(false);
  const profile = PRODUCT_PROFILES[spec.productType];
  const iccLabel = PRINT_PROFILES[spec.printProfile]?.label ?? spec.printProfile;
  const pages = getLayoutPages(spec);
  const isTwoSided = pages.length > 1;
  const activeRenderedUrl = activeSide === "back" ? backPreviewUrl : previewUrl;
  const showingRendered = Boolean(activeRenderedUrl) && !preferEditableCanvas;

  return (
    <section className="flex min-h-0 flex-1 flex-col border-y border-border bg-surface xl:border-x xl:border-y-0">
      <div className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2">
        <div>
          <h2 className="font-display text-sm font-semibold text-surface-ink">
            {profile.label} proof {isTwoSided ? `· ${pages[activeSide === "back" ? 1 : 0]?.label}` : ""}
          </h2>
          <p className="text-xs text-muted">
            {profile.trimWidthIn} × {profile.trimHeightIn} in trim · +{profile.bleedIn} in bleed · {iccLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isTwoSided ? (
            <div className="inline-flex rounded-[6px] border border-border bg-background p-0.5 text-xs font-semibold">
              <button
                aria-pressed={activeSide === "front"}
                className={`rounded-[4px] px-2.5 py-1 transition ${
                  activeSide === "front" ? "bg-surface-ink text-white" : "text-muted hover:text-surface-ink"
                }`}
                onClick={() => onSideChange?.("front")}
                type="button"
              >
                {pages[0]?.label ?? "Front"}
              </button>
              <button
                aria-pressed={activeSide === "back"}
                className={`rounded-[4px] px-2.5 py-1 transition ${
                  activeSide === "back" ? "bg-surface-ink text-white" : "text-muted hover:text-surface-ink"
                }`}
                onClick={() => onSideChange?.("back")}
                type="button"
              >
                {pages[1]?.label ?? "Back"}
              </button>
            </div>
          ) : null}

          {activeRenderedUrl ? (
            <button
              className="rounded-[6px] border border-border bg-background px-2.5 py-1 text-xs font-semibold text-surface-ink transition hover:border-brand"
              onClick={() => setPreferEditableCanvas((prev) => !prev)}
              type="button"
            >
              {preferEditableCanvas ? "View rendered proof" : "Edit on live canvas"}
            </button>
          ) : null}

          {showingRendered ? (
            demoArtWatermarked ? (
              <span className="rounded-[6px] bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand">
                Watermarked AI preview
              </span>
            ) : (
              <span className="rounded-[6px] bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand">
                Rendered PDF/X-1a proof
              </span>
            )
          ) : (
            <span className="rounded-[6px] border border-border bg-background px-2.5 py-1 text-xs font-semibold text-surface-ink">
              Click any text block to edit
            </span>
          )}
        </div>
      </div>

      <div className="print-grid flex min-h-64 flex-1 items-center justify-center overflow-auto p-4">
        {showingRendered && activeRenderedUrl ? (
          <div
            className="relative w-full max-w-[860px] bg-white shadow-lg"
            style={{ aspectRatio: `${profile.trimWidthIn + 0.75} / ${profile.trimHeightIn + 0.75}` }}
          >
            <Image
              alt="Rendered PDF proof showing the generated text, artwork and page layout"
              className="object-contain"
              fill
              sizes="(min-width: 1280px) 52vw, 94vw"
              src={activeRenderedUrl}
              unoptimized
            />
          </div>
        ) : (
          <VectorLayoutDraft
            activeSide={activeSide}
            onSelectBlock={onSelectBlock}
            selectedBlockId={selectedBlockId}
            spec={spec}
          />
        )}
      </div>

      {showingRendered ? (
        <p className="border-t border-border px-4 py-2 text-xs text-muted">
          Check the wording, layout and your printer’s requirements before sending to press. Click &ldquo;Edit on live canvas&rdquo; anytime to tweak copy directly.
        </p>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2 text-xs text-muted">
          <div className="flex flex-wrap items-center gap-3 font-semibold text-surface-ink">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className="inline-block h-2 w-2 rounded-full bg-accent" />
              BleedBox (+{profile.bleedIn} in)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className="inline-block h-2 w-2 rounded-full bg-surface-ink" />
              TrimBox ({profile.trimWidthIn} × {profile.trimHeightIn} in)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className="inline-block h-2 w-2 rounded-full bg-brand" />
              Safe Area ({profile.safeMarginIn} in)
            </span>
            <span>Exterior crop marks: {spec.cropMarks ? "On" : "Off"}</span>
          </div>
          <span>Click any text on the canvas to edit copy, font, alignment, or 100% K / CMYK color.</span>
        </div>
      )}
    </section>
  );
}
