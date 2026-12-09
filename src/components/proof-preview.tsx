"use client";

import Image from "next/image";
import { useId } from "react";
import { getPageGeometry, inchesToPoints, PRINT_PROFILES, PRODUCT_PROFILES } from "@/lib/print/constants";
import { cmykToCssRgb, getCropMarkSegments, wrapDraftTextLines } from "@/lib/print/draft-preview";
import type { LayoutSpec } from "@/lib/print/layout-spec";

function VectorLayoutDraft({ spec }: { spec: LayoutSpec }) {
  const profile = PRODUCT_PROFILES[spec.productType];
  const geometry = getPageGeometry(spec.productType);
  const width = geometry.mediaBox.width;
  const height = geometry.mediaBox.height;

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

  return (
    <div
      className="relative flex w-full max-w-[860px] items-center justify-center"
      data-testid="live-layout-draft"
    >
      <svg
        aria-label={`${profile.label} live vector layout draft showing ${spec.textBlocks.length} text blocks, ${profile.trimWidthIn} by ${profile.trimHeightIn} inch TrimBox, ${profile.bleedIn} inch BleedBox, and ${profile.safeMarginIn} inch safe area`}
        className="max-h-[68vh] w-full rounded-[4px] bg-white shadow-[0_16px_44px_rgba(18,24,34,0.16)]"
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

        {/* Clipped artwork slots, accent bar, and vector text blocks */}
        <g clipPath={`url(#${clipId})`}>
          {spec.assetSlots.map((slot) => {
            const slotX = geometry.trim.x + inchesToPoints(slot.x);
            const slotY = height - geometry.trim.y - inchesToPoints(slot.y) - inchesToPoints(slot.height);
            const slotW = inchesToPoints(slot.width);
            const slotH = inchesToPoints(slot.height);
            const isBackground = slot.kind === "background";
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

          {/* Deterministic vertical accent bar matching exportLayoutPdf */}
          <rect
            fill={cmykToCssRgb(spec.palette.accent)}
            height={accentBar.height}
            width={accentBar.width}
            x={accentBar.x}
            y={accentBar.y}
          />

          {/* Live vector typography blocks */}
          {spec.textBlocks.map((block) => {
            const x = geometry.trim.x + inchesToPoints(block.x);
            const baselineY = height - geometry.trim.y - inchesToPoints(block.y);
            const maxWidth = Math.max(
              inchesToPoints(0.4),
              Math.min(inchesToPoints(block.width), geometry.trim.width - inchesToPoints(block.x))
            );
            const lines = wrapDraftTextLines(block.content, maxWidth, block.fontSize, block.weight);
            const lineHeight = block.fontSize * 1.22;
            const fontFamily =
              block.weight === "regular"
                ? "var(--font-body), sans-serif"
                : "var(--font-display), sans-serif";
            const fontWeight = block.weight === "bold" ? 700 : block.weight === "medium" ? 600 : 400;

            return (
              <text
                key={block.id}
                fill={cmykToCssRgb(block.color)}
                fontFamily={fontFamily}
                fontSize={block.fontSize}
                fontWeight={fontWeight}
              >
                {lines.map((line, index) => (
                  <tspan key={`${block.id}-${index}`} x={x} y={baselineY + index * lineHeight}>
                    {index < lines.length - 1 ? `${line} ` : line}
                  </tspan>
                ))}
              </text>
            );
          })}
        </g>

        {/* Tri-fold brochure panel fold guides */}
        {spec.productType === "brochure"
          ? [1 / 3, 2 / 3].map((ratio) => {
              const foldX = trimRect.x + trimRect.width * ratio;
              return (
                <line
                  key={ratio}
                  stroke="#0c6352"
                  strokeDasharray={`${guideStroke * 4} ${guideStroke * 4}`}
                  strokeOpacity={0.5}
                  strokeWidth={guideStroke}
                  x1={foldX}
                  x2={foldX}
                  y1={trimRect.y}
                  y2={trimRect.y + trimRect.height}
                />
              );
            })
          : null}

        {/* Prepress box overlays: BleedBox (magenta), TrimBox (ink), Safe Area (teal) */}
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

        {/* Exterior hairline crop marks */}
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
  previewUrl,
  demoArtWatermarked
}: {
  spec: LayoutSpec;
  previewUrl?: string;
  demoArtWatermarked?: boolean;
}) {
  const profile = PRODUCT_PROFILES[spec.productType];
  const iccLabel = PRINT_PROFILES[spec.printProfile]?.label ?? spec.printProfile;

  return (
    <section className="flex min-h-0 flex-1 flex-col border-y border-border bg-surface xl:border-x xl:border-y-0">
      <div className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-2">
        <div>
          <h2 className="font-display text-sm font-semibold text-surface-ink">{profile.label} proof</h2>
          <p className="text-xs text-muted">
            {profile.trimWidthIn} in × {profile.trimHeightIn} in trim · +{profile.bleedIn} in bleed · {iccLabel}
          </p>
        </div>
        {previewUrl ? (
          demoArtWatermarked ? (
            <span className="rounded-[6px] bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand">
              Watermarked demo
            </span>
          ) : (
            <span className="rounded-[6px] bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand">
              Rendered PDF/X proof
            </span>
          )
        ) : (
          <span className="rounded-[6px] border border-border bg-background px-2.5 py-1 text-xs font-semibold text-surface-ink">
            Live vector layout draft
          </span>
        )}
      </div>

      <div className="print-grid flex min-h-64 flex-1 items-center justify-center overflow-auto p-4">
        {previewUrl ? (
          <div
            className="relative w-full max-w-[860px] bg-white shadow-lg"
            style={{ aspectRatio: `${profile.trimWidthIn + 0.5} / ${profile.trimHeightIn + 0.5}` }}
          >
            <Image
              alt="Rendered PDF proof showing the generated text, artwork and page layout"
              className="object-contain"
              fill
              sizes="(min-width: 1280px) 52vw, 94vw"
              src={previewUrl}
              unoptimized
            />
          </div>
        ) : (
          <VectorLayoutDraft spec={spec} />
        )}
      </div>

      {previewUrl ? (
        <p className="border-t border-border px-4 py-2 text-xs text-muted">
          Check the wording, layout and your printer’s requirements before using this file.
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
            <span>Crop marks: {spec.cropMarks ? "On" : "Off"}</span>
          </div>
          <span>Click &ldquo;Generate press proof&rdquo; to render artwork &amp; run PDF/X-1a preflight.</span>
        </div>
      )}
    </section>
  );
}
