import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { getPageGeometry, type ProductType } from "./constants";
import { convertToPdfX, type GhostscriptResult, type PdfBoxes } from "./ghostscript";
import type { ResolvedAsset } from "./assets";
import type { LayoutSpec } from "./layout-spec";
import { describeServerError } from "@/lib/security/server-error";

const execFileAsync = promisify(execFile);

export type PreflightStatus = "passed" | "failed" | "needs_attention";

export interface PreflightCheck {
  id: string;
  label: string;
  status: PreflightStatus;
  evidence: string;
}

export interface PreflightReport {
  status: PreflightStatus;
  pdfPath: string;
  pdfxPath?: string;
  productType: ProductType;
  printProfile: LayoutSpec["printProfile"];
  pdfxLevel: LayoutSpec["pdfxLevel"];
  checks: PreflightCheck[];
  ghostscript: GhostscriptResult;
  generatedAt: string;
}

export interface AssetPreflightInput {
  slotId: string;
  provider: ResolvedAsset["provider"];
  widthPx: number;
  heightPx: number;
  sourceWidthPx?: number;
  sourceHeightPx?: number;
  effectiveDpi: number;
  minimumDpi: number;
  slot: {
    width: number;
    height: number;
  };
}

interface Box {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function parseBox(output: string, label: string): Box | undefined {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`${escaped}:\\s+(-?\\d+\\.?\\d*)\\s+(-?\\d+\\.?\\d*)\\s+(-?\\d+\\.?\\d*)\\s+(-?\\d+\\.?\\d*)`);
  const match = output.match(regex);
  if (!match) {
    return undefined;
  }
  return {
    x1: Number(match[1]),
    y1: Number(match[2]),
    x2: Number(match[3]),
    y2: Number(match[4])
  };
}

function near(actual: number, expected: number, tolerance = 0.75) {
  return Math.abs(actual - expected) <= tolerance;
}

function checkBoxDimensions(box: Box | undefined, expectedWidth: number, expectedHeight: number, label: string): PreflightCheck {
  if (!box) {
    return {
      id: `${label.toLowerCase()}_box`,
      label: `${label} present`,
      status: "failed",
      evidence: `${label} was not reported by pdfinfo -box.`
    };
  }
  const width = box.x2 - box.x1;
  const height = box.y2 - box.y1;
  const passed = near(width, expectedWidth) && near(height, expectedHeight);
  return {
    id: `${label.toLowerCase()}_box`,
    label: `${label} dimensions`,
    status: passed ? "passed" : "failed",
    evidence: `${label} ${width.toFixed(2)} x ${height.toFixed(2)} pt; expected ${expectedWidth.toFixed(2)} x ${expectedHeight.toFixed(2)} pt.`
  };
}

async function getCommandOutput(command: string, args: string[]) {
  const result = await execFileAsync(command, args, { maxBuffer: 1024 * 1024 * 8, timeout: 30_000, killSignal: "SIGKILL" });
  return `${result.stdout}\n${result.stderr}`.trim();
}

async function fileExists(filePath: string) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export function checkPlacedRasterDpi(assets: AssetPreflightInput[]): PreflightCheck {
  if (assets.length === 0) {
    return {
      id: "raster_dpi",
      label: "Placed raster DPI",
      status: "passed",
      evidence: "No raster assets were placed in this proof; image DPI floor is vacuously satisfied."
    };
  }

  const failed = assets.filter((asset) => asset.effectiveDpi < asset.minimumDpi);
  return {
    id: "raster_dpi",
    label: "Placed raster DPI",
    status: failed.length === 0 ? "passed" : "failed",
    evidence: assets
      .map((asset) => {
        const srcW = asset.sourceWidthPx ?? asset.widthPx;
        const srcH = asset.sourceHeightPx ?? asset.heightPx;
        return `${asset.slotId} ${asset.provider} ${srcW}x${srcH}px raw over ${asset.slot.width.toFixed(2)}x${asset.slot.height.toFixed(2)} in = ${asset.effectiveDpi.toFixed(0)} dpi; minimum ${asset.minimumDpi} dpi.`;
      })
      .join(" | ")
  };
}

export async function verifyPdfx1aBinaryConformance(pdfPath: string): Promise<PreflightCheck> {
  try {
    const bytes = await fs.readFile(pdfPath);
    const latin = bytes.toString("latin1");
    const header = latin.slice(0, 12).trim().split(/[\r\n]/)[0] ?? "";
    const isPdf13 = header.startsWith("%PDF-1.3");
    const hasVersion = /\/GTS_PDFXVersion\s*\(PDF\/X-1a:2001\)/.test(latin);
    const hasConformance = /\/GTS_PDFXConformance\s*\(PDF\/X-1a:2001\)/.test(latin);
    const hasOutputIntent = /\/S\s*\/GTS_PDFX\b/.test(latin);

    const passed = isPdf13 && hasVersion && hasConformance && hasOutputIntent;
    return {
      id: "iso_15930_conformance",
      label: "ISO 15930-1 binary conformance",
      status: passed ? "passed" : "failed",
      evidence: `Header ${header}; GTS_PDFXVersion=${hasVersion ? "yes" : "no"}; GTS_PDFXConformance=${hasConformance ? "yes" : "no"}; GTS_PDFX OutputIntent=${hasOutputIntent ? "yes" : "no"}.`
    };
  } catch {
    return {
      id: "iso_15930_conformance",
      label: "ISO 15930-1 binary conformance",
      status: "failed",
      evidence: "Could not read PDF binary for ISO 15930-1 header inspection."
    };
  }
}

export async function runPreflight(
  sourcePdfPath: string,
  spec: Pick<LayoutSpec, "productType" | "printProfile" | "pdfxLevel">,
  outputDir: string,
  assets: AssetPreflightInput[] = [],
  options: { customBoxes?: PdfBoxes; requireFonts?: boolean } = {}
): Promise<PreflightReport> {
  const defaultGeometry = getPageGeometry(spec.productType);
  const targetBoxes: PdfBoxes = options.customBoxes ?? {
    mediaBox: defaultGeometry.mediaBox,
    bleedBox: defaultGeometry.bleedBox,
    trim: defaultGeometry.trim
  };

  const normalizedPdfxLevel: LayoutSpec["pdfxLevel"] = "PDF/X-1a:2001";
  const ghostscript = await convertToPdfX(sourcePdfPath, outputDir, targetBoxes, spec.printProfile);
  const hasPdfxOutput = Boolean(ghostscript.outputPdfPath && !ghostscript.error && (await fileExists(ghostscript.outputPdfPath)));
  const pdfPath = hasPdfxOutput && ghostscript.outputPdfPath ? ghostscript.outputPdfPath : sourcePdfPath;
  const checks: PreflightCheck[] = [];

  checks.push({
    id: "pdf_exists",
    label: "PDF created",
    status: (await fileExists(pdfPath)) ? "passed" : "failed",
    evidence: pdfPath
  });

  try {
    const pdfInfo = await getCommandOutput("pdfinfo", ["-box", pdfPath]);
    checks.push(checkBoxDimensions(parseBox(pdfInfo, "TrimBox"), targetBoxes.trim.width, targetBoxes.trim.height, "TrimBox"));
    checks.push(checkBoxDimensions(parseBox(pdfInfo, "BleedBox"), targetBoxes.bleedBox.width, targetBoxes.bleedBox.height, "BleedBox"));
    checks.push(checkBoxDimensions(parseBox(pdfInfo, "MediaBox"), targetBoxes.mediaBox.width, targetBoxes.mediaBox.height, "MediaBox"));
    const subtype = pdfInfo.match(/PDF subtype:\s+(.+)/)?.[1]?.trim();
    checks.push({
      id: "pdfx_subtype",
      label: "PDF/X subtype",
      status: subtype?.includes("PDF/X-1a") ? "passed" : ghostscript.error ? "needs_attention" : "failed",
      evidence: subtype ? `pdfinfo reported ${subtype}; expected ${normalizedPdfxLevel}.` : "pdfinfo did not report a PDF/X subtype."
    });
  } catch (error) {
    console.error("Trim Proof preflight pdfinfo failed", { error: describeServerError(error) });
    checks.push({
      id: "pdfinfo",
      label: "pdfinfo inspection",
      status: "failed",
      evidence: "pdfinfo could not inspect the PDF."
    });
  }

  if (hasPdfxOutput) {
    checks.push(await verifyPdfx1aBinaryConformance(pdfPath));
  }

  try {
    const fontOutput = await getCommandOutput("pdffonts", [pdfPath]);
    const fontRows = fontOutput.split("\n").filter((line) => /yes\s+yes|yes\s+no|no\s+yes|no\s+no/.test(line));
    const requireFonts = options.requireFonts !== false;
    const allEmbedded = fontRows.length > 0 ? fontRows.every((line) => /\s+yes\s+/.test(line)) : !requireFonts;
    checks.push({
      id: "fonts_embedded",
      label: "Fonts embedded",
      status: allEmbedded ? "passed" : "failed",
      evidence:
        fontRows.length > 0
          ? fontRows.join(" | ")
          : requireFonts
            ? "No font rows were reported by pdffonts."
            : "0 font dictionaries present (outlined vector paths or pure graphic artwork)."
    });
  } catch (error) {
    console.error("Trim Proof preflight pdffonts failed", { error: describeServerError(error) });
    checks.push({
      id: "pdffonts",
      label: "pdffonts inspection",
      status: "failed",
      evidence: "pdffonts could not inspect the PDF."
    });
  }

  checks.push(checkPlacedRasterDpi(assets));

  if (ghostscript.error) {
    console.error("Trim Proof preflight Ghostscript conversion failed", { error: describeServerError(ghostscript.error) });
  }
  checks.push({
    id: "ghostscript_pdfx",
    label: "Ghostscript PDF/X conversion",
    status: ghostscript.available && !ghostscript.error ? "passed" : "needs_attention",
    evidence: ghostscript.error
      ? "PDF/X conversion did not complete."
      : `Wrote ${path.basename(ghostscript.outputPdfPath ?? sourcePdfPath)} (${spec.printProfile}).`
  });

  const failed = checks.some((check) => check.status === "failed");
  const attention = checks.some((check) => check.status === "needs_attention");
  const status: PreflightStatus = failed ? "failed" : attention ? "needs_attention" : "passed";

  return {
    status,
    pdfPath,
    pdfxPath: ghostscript.outputPdfPath,
    productType: spec.productType,
    printProfile: spec.printProfile,
    pdfxLevel: normalizedPdfxLevel,
    checks,
    ghostscript,
    generatedAt: new Date().toISOString()
  };
}
