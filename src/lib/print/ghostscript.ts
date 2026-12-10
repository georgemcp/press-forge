import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { PRINT_PROFILES, type PrintProfileId } from "./constants";

const execFileAsync = promisify(execFile);
const commandTimeoutMs = 90_000;

export interface GhostscriptResult {
  available: boolean;
  outputPdfPath?: string;
  iccProfilePath?: string;
  command?: string[];
  stdout?: string;
  stderr?: string;
  error?: string;
}

export interface PdfBoxes {
  mediaBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  bleedBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  trim: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

const OUTPUT_CONDITION_IDENTIFIERS: Record<PrintProfileId, string> = {
  USWebCoatedSWOP: "CGATS TR 001",
  GRACoL2013: "CGATS21-2-CRPC6",
  FOGRA39: "FOGRA39"
};

async function commandExists(command: string) {
  try {
    await execFileAsync("which", [command]);
    return true;
  } catch {
    return false;
  }
}

async function firstExisting(paths: string[]) {
  for (const candidate of paths) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // Keep looking.
    }
  }
  return undefined;
}

export async function locateCmykProfile(printProfile: PrintProfileId = "USWebCoatedSWOP") {
  const explicit = process.env.CMYK_ICC_PROFILE_PATH?.trim();
  const profile = PRINT_PROFILES[printProfile];
  const bundledPath = path.join(process.cwd(), "assets", "icc", profile.iccFileName);
  const candidates = [
    explicit,
    bundledPath,
    "/opt/homebrew/Cellar/ghostscript/10.07.1/share/ghostscript/iccprofiles/default_cmyk.icc",
    "/opt/homebrew/share/ghostscript/iccprofiles/default_cmyk.icc",
    "/opt/homebrew/share/ghostscript/10.07.1/iccprofiles/default_cmyk.icc",
    "/usr/local/share/ghostscript/iccprofiles/default_cmyk.icc",
    "/usr/share/color/icc/ghostscript/default_cmyk.icc",
    "/usr/share/ghostscript/iccprofiles/default_cmyk.icc"
  ].filter(Boolean) as string[];

  return firstExisting(candidates);
}

function postScriptString(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function fmtPt(n: number) {
  return Number(n.toFixed(4)).toString();
}

export async function writePdfxDefinition(
  outputDir: string,
  printProfile: PrintProfileId,
  iccPath?: string,
  boxes?: PdfBoxes
) {
  const profile = PRINT_PROFILES[printProfile];
  const conditionIdentifier = OUTPUT_CONDITION_IDENTIFIERS[printProfile];

  const lines: string[] = [
    "%!PS",
    "% Trim Proof deterministic ISO 15930-1 (PDF/X-1a:2001) PostScript pdfmark definition",
    "[ /GTS_PDFXVersion (PDF/X-1a:2001)",
    "  /GTS_PDFXConformance (PDF/X-1a:2001)",
    "  /Title (Trim Proof Print-Ready Proof)",
    "  /Trapped /False",
    "/DOCINFO pdfmark"
  ];

  if (iccPath) {
    lines.push(
      "[/_objdef {icc_PDFX} /type /stream /OBJ pdfmark",
      "[{icc_PDFX} << /N 4 /Alternate /DeviceCMYK >> /PUT pdfmark",
      `[{icc_PDFX} (${postScriptString(iccPath)}) (r) file /PUT pdfmark`
    );
  }

  lines.push(
    "[/_objdef {OutputIntent_PDFX} /type /dict /OBJ pdfmark",
    "[{OutputIntent_PDFX} <<",
    "  /Type /OutputIntent",
    "  /S /GTS_PDFX",
    `  /OutputCondition (${postScriptString(profile.market)})`,
    `  /Info (${postScriptString(profile.label)})`,
    `  /OutputConditionIdentifier (${postScriptString(conditionIdentifier)})`,
    "  /RegistryName (http://www.color.org)",
    ...(iccPath ? ["  /DestOutputProfile {icc_PDFX}"] : []),
    ">> /PUT pdfmark",
    "[{Catalog} << /OutputIntents [ {OutputIntent_PDFX} ] >> /PUT pdfmark"
  );

  if (boxes) {
    const mx1 = fmtPt(boxes.mediaBox.x);
    const my1 = fmtPt(boxes.mediaBox.y);
    const mx2 = fmtPt(boxes.mediaBox.x + boxes.mediaBox.width);
    const my2 = fmtPt(boxes.mediaBox.y + boxes.mediaBox.height);
    const bx1 = fmtPt(boxes.bleedBox.x);
    const by1 = fmtPt(boxes.bleedBox.y);
    const bx2 = fmtPt(boxes.bleedBox.x + boxes.bleedBox.width);
    const by2 = fmtPt(boxes.bleedBox.y + boxes.bleedBox.height);
    const tx1 = fmtPt(boxes.trim.x);
    const ty1 = fmtPt(boxes.trim.y);
    const tx2 = fmtPt(boxes.trim.x + boxes.trim.width);
    const ty2 = fmtPt(boxes.trim.y + boxes.trim.height);

    // Stamp CropBox, BleedBox, and TrimBox directly inside Ghostscript pdfwrite on every page
    // without post-modifying the file in pdf-lib (preserving pure %PDF-1.3 ISO 15930-1 conformance).
    lines.push(
      `<< /EndPage { exch pop 2 lt { [ /CropBox [${mx1} ${my1} ${mx2} ${my2}] /BleedBox [${bx1} ${by1} ${bx2} ${by2}] /TrimBox [${tx1} ${ty1} ${tx2} ${ty2}] /PAGE pdfmark true } { false } ifelse } >> setpagedevice`
    );
  }

  const customPath = path.join(outputDir, "PDFX_def.trimproof.ps");
  await fs.writeFile(customPath, `${lines.join("\n")}\n`, "utf8");
  return customPath;
}

export async function convertToPdfX(
  sourcePdfPath: string,
  outputDir: string,
  boxes?: PdfBoxes,
  printProfile: PrintProfileId = "USWebCoatedSWOP"
): Promise<GhostscriptResult> {
  const available = await commandExists("gs");
  if (!available) {
    return {
      available: false,
      error: "Ghostscript is not installed or not on PATH."
    };
  }

  await fs.mkdir(outputDir, { recursive: true });
  const outputPdfPath = path.join(outputDir, `${path.basename(sourcePdfPath, ".source.pdf")}.pdfx.pdf`);
  const iccPath = await locateCmykProfile(printProfile);
  const pdfxDefinitionPath = await writePdfxDefinition(outputDir, printProfile, iccPath, boxes);

  const args = [
    "-dPDFX",
    "-dBATCH",
    "-dNOPAUSE",
    "-dSAFER",
    ...(iccPath ? [`--permit-file-read=${iccPath}`] : []),
    "-sDEVICE=pdfwrite",
    "-dCompatibilityLevel=1.3",
    "-dPDFSETTINGS=/prepress",
    "-dEmbedAllFonts=true",
    "-dSubsetFonts=false",
    "-dCompressFonts=true",
    "-sColorConversionStrategy=CMYK",
    "-dProcessColorModel=/DeviceCMYK",
    "-dConvertCMYKImagesToRGB=false",
    "-dDetectDuplicateImages=true",
    `-sOutputFile=${outputPdfPath}`,
    pdfxDefinitionPath,
    sourcePdfPath
  ];

  try {
    const result = await execFileAsync("gs", args, {
      maxBuffer: 1024 * 1024 * 8,
      timeout: commandTimeoutMs,
      killSignal: "SIGKILL"
    });
    return {
      available: true,
      outputPdfPath,
      iccProfilePath: iccPath,
      command: ["gs", ...args],
      stdout: result.stdout,
      stderr: result.stderr
    };
  } catch (error) {
    const err = error as Error & { stdout?: string; stderr?: string };
    return {
      available: true,
      outputPdfPath,
      iccProfilePath: iccPath,
      command: ["gs", ...args],
      stdout: err.stdout,
      stderr: err.stderr,
      error: err.message
    };
  }
}
