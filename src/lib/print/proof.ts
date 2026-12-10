import fs from "node:fs/promises";
import path from "node:path";
import { layoutSpecSchema, type LayoutSpec } from "./layout-spec";
import { resolveLayoutAssets, type ResolvedAsset } from "./assets";
import { exportLayoutPdf, validatePrintableText } from "./pdf-export";
import { runPreflight, type PreflightReport } from "./preflight";
import { sampleBusinessCardLayout } from "./sample-layout";
import { backProofPreviewFileName, renderProofPreview } from "./preview";

function getProofFileBaseName(productType: LayoutSpec["productType"]) {
  return `pressforge-${productType.replaceAll("_", "-")}`;
}

export interface ProofResult {
  outputDir: string;
  sourcePdfPath: string;
  svgMasterPath: string;
  reportPath: string;
  previewPath: string;
  backPreviewPath?: string;
  report: PreflightReport;
  assets: ResolvedAsset[];
}

export interface GenerateProofOptions {
  watermarkDemoArt?: boolean;
  allowModelAssets?: boolean;
  ownerUserId?: string;
}

export async function generateProof(
  input: LayoutSpec = sampleBusinessCardLayout,
  outputDir = path.join(process.cwd(), "artifacts", "proof"),
  options: GenerateProofOptions = {}
): Promise<ProofResult> {
  const spec = layoutSpecSchema.parse(input);
  // Reject clipped/overlapping copy before paying to generate any artwork.
  await validatePrintableText(spec);
  const assets = await resolveLayoutAssets(spec, outputDir, {
    watermarkDemoArt: options.watermarkDemoArt,
    allowModelAssets: options.allowModelAssets,
    ownerUserId: options.ownerUserId
  });
  const exportResult = await exportLayoutPdf(spec, {
    outputDir,
    fileBaseName: getProofFileBaseName(spec.productType),
    assets
  });
  const report = await runPreflight(exportResult.sourcePdfPath, spec, outputDir, assets);
  const reportPath = path.join(outputDir, "preflight-report.json");
  await fs.writeFile(reportPath, JSON.stringify(publicPreflightReport(report), null, 2));
  const previewPath = await renderProofPreview(report.pdfPath, outputDir, options.watermarkDemoArt === true, 1);
  let backPreviewPath: string | undefined;
  if (exportResult.pageCount > 1) {
    backPreviewPath = await renderProofPreview(
      report.pdfPath,
      outputDir,
      options.watermarkDemoArt === true,
      2,
      backProofPreviewFileName
    ).catch(() => undefined);
  }

  return {
    outputDir,
    sourcePdfPath: exportResult.sourcePdfPath,
    svgMasterPath: exportResult.svgMasterPath,
    reportPath,
    previewPath,
    ...(backPreviewPath ? { backPreviewPath } : {}),
    report,
    assets
  };
}

export function publicPreflightReport(report: PreflightReport): PreflightReport {
  const cleanEvidence = (evidence: string) =>
    evidence
      .replaceAll(report.pdfPath, path.basename(report.pdfPath))
      .replaceAll(report.pdfxPath ?? "\u0000", report.pdfxPath ? path.basename(report.pdfxPath) : "");

  return {
    ...report,
    pdfPath: path.basename(report.pdfPath),
    pdfxPath: report.pdfxPath ? path.basename(report.pdfxPath) : undefined,
    checks: report.checks.map((check) => ({ ...check, evidence: cleanEvidence(check.evidence) })),
    ghostscript: {
      available: report.ghostscript.available,
      outputPdfPath: report.ghostscript.outputPdfPath ? path.basename(report.ghostscript.outputPdfPath) : undefined,
      error: report.ghostscript.error ? "PDF/X conversion did not complete." : undefined
    }
  };
}
