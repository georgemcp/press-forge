import fs from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { cmyk, PDFDocument, PDFPage } from "pdf-lib";
import sharp from "sharp";
import {
  getPageGeometry,
  inchesToPoints,
  PRINT_FONT_FAMILIES,
  TRIFOLD_BROCHURE_PANELS
} from "./constants";
import { embedSpecFonts, lookupEmbeddedFont } from "./fonts";
import {
  getLayoutPages,
  resolveBlockFontFamily,
  type AssetSlot,
  type CmykColor,
  type LayoutSpec,
  type NormalizedLayoutPage
} from "./layout-spec";
import type { ResolvedAsset } from "./assets";
import { encodeQrMatrix } from "./qr-code";
import { layoutPageText, type LaidOutText } from "./text-layout";

export interface PdfExportResult {
  sourcePdfPath: string;
  svgMasterPath: string;
  geometry: ReturnType<typeof getPageGeometry>;
  pageCount: number;
}

interface PdfExportOptions {
  outputDir: string;
  fileBaseName?: string;
  assets?: ResolvedAsset[];
}

function toPdfCmyk(color: CmykColor) {
  return cmyk(color.c, color.m, color.y, color.k);
}

function svgColor(color: CmykColor) {
  const r = Math.round((1 - Math.min(1, color.c * (1 - color.k) + color.k)) * 255);
  const g = Math.round((1 - Math.min(1, color.m * (1 - color.k) + color.k)) * 255);
  const b = Math.round((1 - Math.min(1, color.y * (1 - color.k) + color.k)) * 255);
  return `rgb(${r} ${g} ${b})`;
}

export function escapeSvgText(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function validateTrifoldPanelClearance(spec: LayoutSpec) {
  if (spec.productType !== "brochure" || !spec.backPage) {
    return;
  }
  const pages = getLayoutPages(spec);
  for (const page of pages) {
    const creases =
      page.side === "front"
        ? TRIFOLD_BROCHURE_PANELS.outside.creasesIn
        : TRIFOLD_BROCHURE_PANELS.inside.creasesIn;
    for (const block of page.textBlocks) {
      const leftIn = block.x;
      const rightIn = block.x + block.width;
      for (const creaseIn of creases) {
        if (leftIn < creaseIn - 0.04 && rightIn > creaseIn + 0.04) {
          throw new Error(
            `Brochure text block "${block.id}" crosses the ${creaseIn} in roll-fold crease. Keep text inside a single panel.`
          );
        }
      }
    }
  }
}

export async function validatePrintableText(spec: LayoutSpec) {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const fonts = await embedSpecFonts(doc, spec);
  for (const page of getLayoutPages(spec)) {
    layoutPageText(spec.productType, page.textBlocks, page.assetSlots, fonts);
  }
  validateTrifoldPanelClearance(spec);
}

async function embedAssetImage(pdfDoc: PDFDocument, asset: ResolvedAsset) {
  const isTransparentSlot = asset.slot.kind === "logo" || asset.slot.kind === "icon";
  if (!isTransparentSlot && asset.widthPx * asset.heightPx > 4_000_000) {
    const jpg = await sharp(Buffer.from(asset.bytes)).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
    return pdfDoc.embedJpg(jpg);
  }

  return pdfDoc.embedPng(asset.bytes);
}

export function drawExteriorCropMarks(
  page: PDFPage,
  geometry: {
    bleed: number;
    trim: { x: number; y: number; width: number; height: number };
  }
) {
  const mark = inchesToPoints(0.08);
  const color = cmyk(0, 0, 0, 1);
  const thickness = 0.45;
  const left = geometry.trim.x;
  const right = geometry.trim.x + geometry.trim.width;
  const bottom = geometry.trim.y;
  const top = geometry.trim.y + geometry.trim.height;
  // Strictly exterior crop marks starting 0.5 pt outside the BleedBox edge so even stroke width stays clear of bleed
  const bleedGap = geometry.bleed + 0.5;

  const segments: Array<[number, number, number, number]> = [
    [left - bleedGap - mark, bottom, left - bleedGap, bottom],
    [left, bottom - bleedGap - mark, left, bottom - bleedGap],
    [right + bleedGap, bottom, right + bleedGap + mark, bottom],
    [right, bottom - bleedGap - mark, right, bottom - bleedGap],
    [left - bleedGap - mark, top, left - bleedGap, top],
    [left, top + bleedGap, left, top + bleedGap + mark],
    [right + bleedGap, top, right + bleedGap + mark, top],
    [right, top + bleedGap, right, top + bleedGap + mark]
  ];

  for (const [x1, y1, x2, y2] of segments) {
    page.drawLine({
      start: { x: x1, y: y1 },
      end: { x: x2, y: y2 },
      thickness,
      color
    });
  }
}

function drawVectorQrOnPdfPage(
  page: PDFPage,
  geometry: ReturnType<typeof getPageGeometry>,
  slot: AssetSlot
) {
  const payload = (slot.qrPayload || slot.prompt).trim();
  const qr = encodeQrMatrix(payload);
  const boxX = geometry.trim.x + inchesToPoints(slot.x);
  const boxY = geometry.trim.y + inchesToPoints(slot.y);
  const boxW = inchesToPoints(slot.width);
  const boxH = inchesToPoints(slot.height);
  const side = Math.min(boxW, boxH);
  const originX = boxX + (boxW - side) / 2;
  const originY = boxY + (boxH - side) / 2;

  // Crisp pure white quiet-zone pad behind 100% K vector modules
  page.drawRectangle({
    x: originX,
    y: originY,
    width: side,
    height: side,
    color: cmyk(0, 0, 0, 0)
  });

  const quietModules = 2;
  const totalGrid = qr.size + quietModules * 2;
  const cell = side / totalGrid;
  const pureBlackK = cmyk(0, 0, 0, 1);

  for (let r = 0; r < qr.size; r += 1) {
    let runStart = -1;
    for (let c = 0; c <= qr.size; c += 1) {
      const dark = c < qr.size ? qr.modules[r][c] : false;
      if (dark && runStart === -1) {
        runStart = c;
      } else if (!dark && runStart !== -1) {
        const runLen = c - runStart;
        const rx = originX + (quietModules + runStart) * cell;
        const ry = originY + side - (quietModules + r + 1) * cell;
        page.drawRectangle({
          x: rx,
          y: ry,
          width: runLen * cell + 0.02,
          height: cell + 0.02,
          color: pureBlackK
        });
        runStart = -1;
      }
    }
  }
}

function drawUspsMailingOverlayOnPdfPage(
  page: PDFPage,
  geometry: ReturnType<typeof getPageGeometry>
) {
  const pureK = cmyk(0, 0, 0, 1);
  const midX = geometry.trim.x + geometry.trim.width * 0.5;
  page.drawRectangle({
    x: midX - 0.3,
    y: geometry.trim.y + inchesToPoints(0.35),
    width: 0.6,
    height: Math.max(12, geometry.trim.height - inchesToPoints(0.7)),
    color: pureK
  });

  // Top-right postage / permit indicia frame (0.85 x 0.75 in)
  const stampW = inchesToPoints(0.85);
  const stampH = inchesToPoints(0.75);
  const stampX = geometry.trim.x + geometry.trim.width - inchesToPoints(0.32) - stampW;
  const stampY = geometry.trim.y + geometry.trim.height - inchesToPoints(0.32) - stampH;
  const rule = 0.55;
  page.drawRectangle({ x: stampX, y: stampY, width: stampW, height: rule, color: pureK });
  page.drawRectangle({ x: stampX, y: stampY + stampH - rule, width: stampW, height: rule, color: pureK });
  page.drawRectangle({ x: stampX, y: stampY, width: rule, height: stampH, color: pureK });
  page.drawRectangle({ x: stampX + stampW - rule, y: stampY, width: rule, height: stampH, color: pureK });
}

function renderVectorQrSvg(
  geometry: ReturnType<typeof getPageGeometry>,
  pageTopOffset: number,
  pageHeight: number,
  slot: AssetSlot
): string {
  const payload = (slot.qrPayload || slot.prompt).trim();
  const qr = encodeQrMatrix(payload);
  const boxX = geometry.trim.x + inchesToPoints(slot.x);
  const boxY = pageTopOffset + (pageHeight - geometry.trim.y - inchesToPoints(slot.y) - inchesToPoints(slot.height));
  const boxW = inchesToPoints(slot.width);
  const boxH = inchesToPoints(slot.height);
  const side = Math.min(boxW, boxH);
  const originX = boxX + (boxW - side) / 2;
  const originY = boxY + (boxH - side) / 2;

  const quietModules = 2;
  const totalGrid = qr.size + quietModules * 2;
  const cell = side / totalGrid;
  const rects: string[] = [
    `<rect x="${originX.toFixed(2)}" y="${originY.toFixed(2)}" width="${side.toFixed(2)}" height="${side.toFixed(2)}" fill="rgb(255 255 255)"/>`
  ];

  for (let r = 0; r < qr.size; r += 1) {
    let runStart = -1;
    for (let c = 0; c <= qr.size; c += 1) {
      const dark = c < qr.size ? qr.modules[r][c] : false;
      if (dark && runStart === -1) {
        runStart = c;
      } else if (!dark && runStart !== -1) {
        const runLen = c - runStart;
        const rx = originX + (quietModules + runStart) * cell;
        const ry = originY + (quietModules + r) * cell;
        rects.push(
          `<rect x="${rx.toFixed(2)}" y="${ry.toFixed(2)}" width="${(runLen * cell + 0.02).toFixed(2)}" height="${(cell + 0.02).toFixed(2)}" fill="rgb(0 0 0)"/>`
        );
        runStart = -1;
      }
    }
  }
  return rects.join("\n  ");
}

function createSvgMaster(
  spec: LayoutSpec,
  pagesLayout: Array<{ page: NormalizedLayoutPage; textLayout: LaidOutText[] }>,
  assets: ResolvedAsset[] = []
) {
  const geometry = getPageGeometry(spec.productType);
  const width = geometry.mediaBox.width;
  const singleHeight = geometry.mediaBox.height;
  const gap = pagesLayout.length > 1 ? 24 : 0;
  const totalHeight = pagesLayout.length * singleHeight + (pagesLayout.length - 1) * gap;

  const pageGroups = pagesLayout
    .map(({ page, textLayout }, idx) => {
      const topOffset = idx * (singleHeight + gap);
      const pageAssets = assets.filter((a) => (a.pageIndex ?? 0) === page.index);
      const assetImages = pageAssets
        .map((asset) => {
          const x = geometry.trim.x + inchesToPoints(asset.slot.x);
          const y = topOffset + (singleHeight - geometry.trim.y - inchesToPoints(asset.slot.y) - inchesToPoints(asset.slot.height));
          const dataUri = `data:${asset.mimeType};base64,${Buffer.from(asset.bytes).toString("base64")}`;
          const preserve = asset.slot.kind === "logo" || asset.slot.kind === "icon" ? "xMidYMid meet" : "xMidYMid slice";
          return `<image href="${dataUri}" x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${inchesToPoints(asset.slot.width).toFixed(2)}" height="${inchesToPoints(asset.slot.height).toFixed(2)}" preserveAspectRatio="${preserve}"/>`;
        })
        .join("\n  ");

      const qrVectors = page.assetSlots
        .filter((slot) => slot.kind === "qr")
        .map((slot) => renderVectorQrSvg(geometry, topOffset, singleHeight, slot))
        .join("\n  ");

      const accentRect = spec.accentBar
        ? `<rect x="${(geometry.trim.x + geometry.trim.width - inchesToPoints(0.3)).toFixed(2)}" y="${(topOffset + singleHeight - geometry.trim.y - geometry.trim.height + inchesToPoints(0.16)).toFixed(2)}" width="${inchesToPoints(0.1).toFixed(2)}" height="${(geometry.trim.height - inchesToPoints(0.32)).toFixed(2)}" fill="${svgColor(spec.palette.accent)}"/>`
        : "";

      const text = textLayout
        .map(({ block, lines, lineXOffsets, lineHeight }) => {
          const baseX = geometry.trim.x + inchesToPoints(block.x);
          const y = topOffset + (singleHeight - geometry.trim.y - inchesToPoints(block.y));
          const family = PRINT_FONT_FAMILIES[resolveBlockFontFamily(block)].svgFamily;
          const fontWeight = block.weight === "bold" ? "700" : block.weight === "medium" ? "500" : "400";
          const fontStyleAttr = block.italic ? ' font-style="italic"' : "";
          return `<text font-family="${family}" font-size="${block.fontSize}" font-weight="${fontWeight}"${fontStyleAttr} fill="${svgColor(block.color)}">${lines
            .map(
              (line, lineIdx) =>
                `<tspan x="${(baseX + (lineXOffsets[lineIdx] ?? 0)).toFixed(2)}" y="${(y + lineIdx * lineHeight).toFixed(2)}">${escapeSvgText(line)}</tspan>`
            )
            .join("")}</text>`;
        })
        .join("\n  ");

      return [
        `<rect x="${geometry.bleedBox.x}" y="${topOffset + singleHeight - geometry.bleedBox.y - geometry.bleedBox.height}" width="${geometry.bleedBox.width}" height="${geometry.bleedBox.height}" fill="${svgColor(spec.palette.paper)}"/>`,
        assetImages,
        qrVectors,
        accentRect,
        text
      ]
        .filter(Boolean)
        .join("\n  ");
    })
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${totalHeight}" viewBox="0 0 ${width} ${totalHeight}">
  ${pageGroups}
</svg>
`;
}

export async function exportLayoutPdf(spec: LayoutSpec, options: PdfExportOptions): Promise<PdfExportResult> {
  await fs.mkdir(options.outputDir, { recursive: true });
  const fileBaseName = options.fileBaseName ?? "trimproof-proof";
  const sourcePdfPath = path.join(options.outputDir, `${fileBaseName}.source.pdf`);
  const svgMasterPath = path.join(options.outputDir, `${fileBaseName}.master.svg`);
  const geometry = getPageGeometry(spec.productType);
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);
  pdfDoc.setTitle("Trim Proof print-ready proof");
  pdfDoc.setProducer("Trim Proof deterministic prepress engine");
  pdfDoc.setCreator("Trim Proof");

  const fontCache = await embedSpecFonts(pdfDoc, spec);
  const pages = getLayoutPages(spec);
  const svgPagesLayout: Array<{ page: NormalizedLayoutPage; textLayout: LaidOutText[] }> = [];

  for (const specPage of pages) {
    const page = pdfDoc.addPage([geometry.mediaBox.width, geometry.mediaBox.height]);
    page.setMediaBox(0, 0, geometry.mediaBox.width, geometry.mediaBox.height);
    page.setCropBox(0, 0, geometry.mediaBox.width, geometry.mediaBox.height);
    page.setBleedBox(geometry.bleedBox.x, geometry.bleedBox.y, geometry.bleedBox.width, geometry.bleedBox.height);
    page.setTrimBox(geometry.trim.x, geometry.trim.y, geometry.trim.width, geometry.trim.height);

    page.drawRectangle({
      x: geometry.bleedBox.x,
      y: geometry.bleedBox.y,
      width: geometry.bleedBox.width,
      height: geometry.bleedBox.height,
      color: toPdfCmyk(spec.palette.paper)
    });

    const pageAssets = (options.assets ?? []).filter((asset) => (asset.pageIndex ?? 0) === specPage.index);
    for (const asset of pageAssets) {
      const image = await embedAssetImage(pdfDoc, asset);
      page.drawImage(image, {
        x: geometry.trim.x + inchesToPoints(asset.slot.x),
        y: geometry.trim.y + inchesToPoints(asset.slot.y),
        width: inchesToPoints(asset.slot.width),
        height: inchesToPoints(asset.slot.height)
      });
    }

    for (const qrSlot of specPage.assetSlots.filter((s) => s.kind === "qr")) {
      drawVectorQrOnPdfPage(page, geometry, qrSlot);
    }

    if (specPage.uspsMailingOverlay) {
      drawUspsMailingOverlayOnPdfPage(page, geometry);
    }

    if (spec.accentBar) {
      page.drawRectangle({
        x: geometry.trim.x + geometry.trim.width - inchesToPoints(0.3),
        y: geometry.trim.y + inchesToPoints(0.16),
        width: inchesToPoints(0.1),
        height: geometry.trim.height - inchesToPoints(0.32),
        color: toPdfCmyk(spec.palette.accent)
      });
    }

    const textLayout = layoutPageText(spec.productType, specPage.textBlocks, specPage.assetSlots, fontCache);
    svgPagesLayout.push({ page: specPage, textLayout });

    for (const { block, lines, lineXOffsets, lineHeight } of textLayout) {
      const font = lookupEmbeddedFont(fontCache, block);
      if (!font) {
        throw new Error(`Missing embedded font for ${block.weight}`);
      }
      const baseX = geometry.trim.x + inchesToPoints(block.x);
      lines.forEach((line, index) => {
        page.drawText(line, {
          x: baseX + (lineXOffsets[index] ?? 0),
          y: geometry.trim.y + inchesToPoints(block.y) - index * lineHeight,
          size: block.fontSize,
          font,
          color: toPdfCmyk(block.color),
          lineHeight
        });
      });
    }

    if (spec.cropMarks) {
      drawExteriorCropMarks(page, geometry);
    }
  }

  const pdfBytes = await pdfDoc.save({ useObjectStreams: false });
  await fs.writeFile(sourcePdfPath, pdfBytes);
  await fs.writeFile(svgMasterPath, createSvgMaster(spec, svgPagesLayout, options.assets));

  return {
    sourcePdfPath,
    svgMasterPath,
    geometry,
    pageCount: pages.length
  };
}
