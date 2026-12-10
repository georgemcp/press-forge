import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { cmyk, PDFDocument } from "pdf-lib";
import sharp from "sharp";
import { inspectPdfBytes } from "./client-pdf-inspector";
import {
  inchesToPoints,
  PRODUCT_PROFILES,
  type PrintProfileId,
  type ProductType
} from "./constants";
import type { PdfBoxes } from "./ghostscript";
import { drawExteriorCropMarks } from "./pdf-export";
import { runPreflight, type PreflightReport } from "./preflight";
import { backProofPreviewFileName, renderProofPreview } from "./preview";
import { publicPreflightReport } from "./proof";

const execFileAsync = promisify(execFile);

export interface FixExistingPdfOptions {
  outputDir: string;
  fileName?: string;
  targetProductType?: ProductType;
  printProfile?: PrintProfileId;
  cropMarks?: boolean;
  bleedMode?: "mirror" | "extend";
  watermarkDemo?: boolean;
}

export interface FixExistingPdfResult {
  outputDir: string;
  sourcePdfPath: string;
  reportPath: string;
  previewPath?: string;
  backPreviewPath?: string;
  report: PreflightReport;
  pageCount: number;
  trimWidthIn: number;
  trimHeightIn: number;
  addedBleed: boolean;
  boxes: PdfBoxes;
}

const MAX_FIX_PDF_BYTES = 50 * 1024 * 1024;
const MAX_FIX_PDF_PAGES = 24;

async function buildMirroredBleedUnderlayPng(
  inputPdfPath: string,
  pageNumber: number,
  workDir: string,
  bleedMode: "mirror" | "extend"
): Promise<Buffer | undefined> {
  try {
    const prefix = path.join(workDir, `bleed-src-p${pageNumber}`);
    // Render at 200 DPI for crisp edge-strip synthesis while keeping memory bounded across large posters
    await execFileAsync(
      "pdftoppm",
      ["-f", String(pageNumber), "-l", String(pageNumber), "-singlefile", "-r", "200", "-png", inputPdfPath, prefix],
      { timeout: 45_000 }
    );
    const renderedPath = `${prefix}.png`;
    const renderedBytes = await fs.readFile(renderedPath);
    const meta = await sharp(renderedBytes).metadata();
    if (!meta.width || !meta.height) {
      return undefined;
    }
    // At 200 DPI, 0.125 in bleed = 25 px on each of the 4 sides
    const padPx = Math.max(4, Math.round(0.125 * 200));
    const extended = await sharp(renderedBytes)
      .extend({
        top: padPx,
        bottom: padPx,
        left: padPx,
        right: padPx,
        extendWith: bleedMode === "mirror" ? "mirror" : "copy"
      })
      .jpeg({ quality: 88, mozjpeg: true })
      .toBuffer();
    await fs.rm(renderedPath, { force: true }).catch(() => undefined);
    return extended;
  } catch {
    return undefined;
  }
}

export async function fixExistingPdf(
  inputBytes: Uint8Array,
  options: FixExistingPdfOptions
): Promise<FixExistingPdfResult> {
  if (!inputBytes || inputBytes.byteLength === 0) {
    throw new Error("Uploaded PDF is empty.");
  }
  if (inputBytes.byteLength > MAX_FIX_PDF_BYTES) {
    throw new Error("Uploaded PDF exceeds the 50 MB limit.");
  }

  const inspection = await inspectPdfBytes(inputBytes, options.fileName ?? "uploaded.pdf");
  if (!inspection.ok) {
    throw new Error(inspection.error);
  }
  if (inspection.pageCount > MAX_FIX_PDF_PAGES) {
    throw new Error(`Uploaded PDF has ${inspection.pageCount} pages (maximum ${MAX_FIX_PDF_PAGES} pages per single print job).`);
  }

  await fs.mkdir(options.outputDir, { recursive: true });
  const rawInputPath = path.join(options.outputDir, "uploaded-input.pdf");
  await fs.writeFile(rawInputPath, inputBytes);

  const srcDoc = await PDFDocument.load(inputBytes, { updateMetadata: false });
  const srcPages = srcDoc.getPages();

  // Determine target finished trim dimensions
  const matchedProduct: ProductType = options.targetProductType ?? inspection.matchedProduct ?? "flyer";
  let trimWidthIn = inspection.trimWidthIn;
  let trimHeightIn = inspection.trimHeightIn;
  let sourceAlreadyIncludesFullBleedSheet = false;

  if (options.targetProductType) {
    const profile = PRODUCT_PROFILES[options.targetProductType];
    trimWidthIn = profile.trimWidthIn;
    trimHeightIn = profile.trimHeightIn;
  } else if (inspection.matchedProduct && !inspection.hasExplicitTrimBox) {
    const matchedProfile = PRODUCT_PROFILES[inspection.matchedProduct];
    // Detect Canva / VistaPrint / MOO flat full-bleed sheets exported without /TrimBox tags
    const extraW = inspection.mediaWidthIn - matchedProfile.trimWidthIn;
    const extraH = inspection.mediaHeightIn - matchedProfile.trimHeightIn;
    if (extraW >= 0.09 && extraW <= 0.35 && extraH >= 0.09 && extraH <= 0.35) {
      trimWidthIn = matchedProfile.trimWidthIn;
      trimHeightIn = matchedProfile.trimHeightIn;
      sourceAlreadyIncludesFullBleedSheet = true;
    }
  }

  const trimWidthPt = inchesToPoints(trimWidthIn);
  const trimHeightPt = inchesToPoints(trimHeightIn);
  const bleedPt = inchesToPoints(0.125); // 9 pt
  const slugPt = inchesToPoints(0.25); // 18 pt
  const mediaWidthPt = trimWidthPt + 2 * (bleedPt + slugPt);
  const mediaHeightPt = trimHeightPt + 2 * (bleedPt + slugPt);

  const boxes: PdfBoxes = {
    mediaBox: { x: 0, y: 0, width: mediaWidthPt, height: mediaHeightPt },
    bleedBox: { x: slugPt, y: slugPt, width: trimWidthPt + 2 * bleedPt, height: trimHeightPt + 2 * bleedPt },
    trim: { x: slugPt + bleedPt, y: slugPt + bleedPt, width: trimWidthPt, height: trimHeightPt }
  };

  const hasNativeBleed =
    sourceAlreadyIncludesFullBleedSheet ||
    (inspection.hasExplicitBleedBox && inspection.detectedBleedPerSideIn >= 0.115);

  const outDoc = await PDFDocument.create();
  outDoc.setTitle(`Trim Proof Fixed PDF/X-1a — ${options.fileName ?? "document.pdf"}`);
  outDoc.setProducer("Trim Proof deterministic PDF/X-1a prepress fixer");
  outDoc.setCreator("Trim Proof");

  const bleedMode = options.bleedMode ?? "mirror";
  const cropMarks = options.cropMarks !== false;

  for (let idx = 0; idx < srcPages.length; idx += 1) {
    const srcPage = srcPages[idx];
    const outPage = outDoc.addPage([mediaWidthPt, mediaHeightPt]);
    outPage.setMediaBox(0, 0, mediaWidthPt, mediaHeightPt);
    outPage.setCropBox(0, 0, mediaWidthPt, mediaHeightPt);
    outPage.setBleedBox(boxes.bleedBox.x, boxes.bleedBox.y, boxes.bleedBox.width, boxes.bleedBox.height);
    outPage.setTrimBox(boxes.trim.x, boxes.trim.y, boxes.trim.width, boxes.trim.height);

    // Pure white CMYK paper backing inside BleedBox
    outPage.drawRectangle({
      x: boxes.bleedBox.x,
      y: boxes.bleedBox.y,
      width: boxes.bleedBox.width,
      height: boxes.bleedBox.height,
      color: cmyk(0, 0, 0, 0)
    });

    if (!srcPage.node.Contents()) {
      if (cropMarks) {
        drawExteriorCropMarks(outPage, { bleed: bleedPt, trim: boxes.trim });
      }
      continue;
    }

    if (hasNativeBleed) {
      const srcTrim = srcPage.getTrimBox();
      const srcMedia = srcPage.getMediaBox();
      const srcBleed = srcPage.getBleedBox();
      const scaleX = boxes.trim.width / Math.max(1, srcTrim.width);
      const scaleY = boxes.trim.height / Math.max(1, srcTrim.height);
      // Clip excess bleed strictly at 0.125 in beyond source TrimBox while anchoring TrimBox 1:1 (never shrinks finished artwork)
      const bleedSrcAllowX = bleedPt / scaleX;
      const bleedSrcAllowY = bleedPt / scaleY;
      const clipLeft = Math.max(srcMedia.x, srcBleed.x, srcTrim.x - bleedSrcAllowX);
      const clipBottom = Math.max(srcMedia.y, srcBleed.y, srcTrim.y - bleedSrcAllowY);
      const clipRight = Math.min(srcMedia.x + srcMedia.width, srcBleed.x + srcBleed.width, srcTrim.x + srcTrim.width + bleedSrcAllowX);
      const clipTop = Math.min(srcMedia.y + srcMedia.height, srcBleed.y + srcBleed.height, srcTrim.y + srcTrim.height + bleedSrcAllowY);
      const clipW = Math.max(1, clipRight - clipLeft);
      const clipH = Math.max(1, clipTop - clipBottom);
      const embedded = await outDoc.embedPage(srcPage, {
        left: clipLeft,
        bottom: clipBottom,
        right: clipRight,
        top: clipTop
      });
      outPage.drawPage(embedded, {
        x: boxes.trim.x - (srcTrim.x - clipLeft) * scaleX,
        y: boxes.trim.y - (srcTrim.y - clipBottom) * scaleY,
        width: clipW * scaleX,
        height: clipH * scaleY
      });
    } else {
      const srcTrim = srcPage.getTrimBox();
      const embeddedTrim = await outDoc.embedPage(srcPage, {
        left: srcTrim.x,
        bottom: srcTrim.y,
        right: srcTrim.x + srcTrim.width,
        top: srcTrim.y + srcTrim.height
      });

      // 1. Edge-mirrored / extended bleed ring underlay filling BleedBox [18, 18, trimW + 18, trimH + 18]
      const mirroredJpg = await buildMirroredBleedUnderlayPng(rawInputPath, idx + 1, options.outputDir, bleedMode);
      if (mirroredJpg) {
        const bleedImg = await outDoc.embedJpg(mirroredJpg);
        outPage.drawImage(bleedImg, {
          x: boxes.bleedBox.x,
          y: boxes.bleedBox.y,
          width: boxes.bleedBox.width,
          height: boxes.bleedBox.height
        });
      } else {
        // Fallback when pdftoppm is absent: vector bleed expansion underlay behind 1:1 TrimBox
        outPage.drawPage(embeddedTrim, {
          x: boxes.bleedBox.x,
          y: boxes.bleedBox.y,
          width: boxes.bleedBox.width,
          height: boxes.bleedBox.height
        });
      }

      // 2. Crisp 1:1 lossless vector original page over exact TrimBox [27, 27, trimW, trimH]
      outPage.drawPage(embeddedTrim, {
        x: boxes.trim.x,
        y: boxes.trim.y,
        width: boxes.trim.width,
        height: boxes.trim.height
      });
    }

    if (cropMarks) {
      drawExteriorCropMarks(outPage, { bleed: bleedPt, trim: boxes.trim });
    }
  }

  const sourcePdfPath = path.join(options.outputDir, "pressforge-fixed-pdf.source.pdf");
  await fs.writeFile(sourcePdfPath, await outDoc.save({ useObjectStreams: false }));
  await fs.rm(rawInputPath, { force: true }).catch(() => undefined);

  const printProfile = options.printProfile ?? "USWebCoatedSWOP";
  const report = await runPreflight(
    sourcePdfPath,
    {
      productType: matchedProduct,
      printProfile,
      pdfxLevel: "PDF/X-1a:2001"
    },
    options.outputDir,
    [],
    {
      customBoxes: boxes,
      requireFonts: false
    }
  );

  const reportPath = path.join(options.outputDir, "preflight-report.json");
  await fs.writeFile(reportPath, JSON.stringify(publicPreflightReport(report), null, 2));

  const previewPath = await renderProofPreview(
    report.pdfPath,
    options.outputDir,
    options.watermarkDemo === true,
    1
  ).catch(() => undefined);

  const backPreviewPath =
    srcPages.length > 1
      ? await renderProofPreview(
          report.pdfPath,
          options.outputDir,
          options.watermarkDemo === true,
          2,
          backProofPreviewFileName
        ).catch(() => undefined)
      : undefined;

  return {
    outputDir: options.outputDir,
    sourcePdfPath,
    reportPath,
    previewPath,
    backPreviewPath,
    report,
    pageCount: srcPages.length,
    trimWidthIn,
    trimHeightIn,
    addedBleed: !hasNativeBleed,
    boxes
  };
}
