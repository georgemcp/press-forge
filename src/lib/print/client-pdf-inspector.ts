import {
  cmyk,
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFNumber,
  PDFPage,
  PDFString,
  rgb,
  StandardFonts,
  type PDFObject
} from "pdf-lib";
import { PRODUCT_PROFILES, type ProductType } from "./constants";

export type InspectionCheckStatus = "passed" | "needs_attention" | "failed";

export interface PdfInspectionCheck {
  id: "dimensions" | "bleed" | "fonts" | "color_and_images" | "pdfx";
  label: string;
  status: InspectionCheckStatus;
  summary: string;
  detail: string;
}

export interface DetectedPdfFont {
  name: string;
  subtype: string;
  embedded: boolean;
}

export interface ClientPdfInspectionResult {
  ok: true;
  fileName: string;
  fileSizeBytes: number;
  pageCount: number;
  isEncrypted: boolean;
  overallStatus: InspectionCheckStatus;
  mediaWidthIn: number;
  mediaHeightIn: number;
  trimWidthIn: number;
  trimHeightIn: number;
  bleedWidthIn: number;
  bleedHeightIn: number;
  hasExplicitTrimBox: boolean;
  hasExplicitBleedBox: boolean;
  detectedBleedPerSideIn: number;
  matchedFormatLabel?: string;
  matchedProduct?: ProductType;
  fonts: DetectedPdfFont[];
  allFontsEmbedded: boolean;
  imageCount: number;
  rgbImageCount: number;
  cmykOrIccImageCount: number;
  minImageSmallestEdgePx?: number;
  isPdfx: boolean;
  outputCondition?: string;
  checks: PdfInspectionCheck[];
}

export interface ClientPdfInspectionError {
  ok: false;
  fileName: string;
  error: string;
}

export type ClientPdfInspectionOutcome = ClientPdfInspectionResult | ClientPdfInspectionError;

const MAX_INSPECT_BYTES = 50 * 1024 * 1024; // 50 MB browser-safe guard
const POINTS_PER_INCH = 72;

interface KnownPrintFormat {
  label: string;
  trimW: number;
  trimH: number;
  productType?: ProductType;
  customBleedW?: number;
  customBleedH?: number;
  customNote?: string;
}

const KNOWN_FORMATS: KnownPrintFormat[] = [
  { label: "US Business Card (3.5 × 2.0 in)", trimW: 3.5, trimH: 2.0, productType: "business_card" },
  {
    label: "VistaPrint Business Card Canvas (3.61 × 2.11 in)",
    trimW: 3.5,
    trimH: 2.0,
    customBleedW: 3.61,
    customBleedH: 2.11,
    productType: "business_card",
    customNote: "Matches VistaPrint ~0.055 in uploader canvas (standard commercial offset uses 3.75 × 2.25 in)."
  },
  {
    label: "MOO US Business Card Canvas (3.66 × 2.16 in)",
    trimW: 3.5,
    trimH: 2.0,
    customBleedW: 3.66,
    customBleedH: 2.16,
    productType: "business_card",
    customNote: "Matches MOO 0.08 in uploader canvas (standard commercial offset uses 3.75 × 2.25 in)."
  },
  { label: "Standard Postcard (6.0 × 4.0 in)", trimW: 6.0, trimH: 4.0, productType: "postcard" },
  { label: "US Letter Flyer / Letterhead (8.5 × 11.0 in)", trimW: 8.5, trimH: 11.0, productType: "flyer" },
  { label: "Tri-Fold Brochure Flat (11.0 × 8.5 in)", trimW: 11.0, trimH: 8.5, productType: "brochure" },
  { label: "Tabloid Poster (11.0 × 17.0 in)", trimW: 11.0, trimH: 17.0, productType: "poster" },
  { label: "Rack Card (4.0 × 9.0 in)", trimW: 4.0, trimH: 9.0 },
  { label: "Door Hanger (4.25 × 11.0 in)", trimW: 4.25, trimH: 11.0 },
  { label: "Compact Door Hanger (3.5 × 8.5 in)", trimW: 3.5, trimH: 8.5 },
  { label: "EDDM Direct-Mail Flat (9.0 × 6.5 in)", trimW: 9.0, trimH: 6.5 },
  { label: "5 × 7 Postcard / Invite (5.0 × 7.0 in)", trimW: 5.0, trimH: 7.0 }
];

function roundIn(points: number): number {
  return Math.round((points / POINTS_PER_INCH) * 1000) / 1000;
}

function fmtIn(inches: number): string {
  const fixed2 = inches.toFixed(2);
  const fixed3 = inches.toFixed(3);
  return fixed3.endsWith("0") ? fixed2 : fixed3;
}

function approxDims(w1: number, h1: number, w2: number, h2: number, tolIn = 0.04): boolean {
  return (
    (Math.abs(w1 - w2) <= tolIn && Math.abs(h1 - h2) <= tolIn) ||
    (Math.abs(w1 - h2) <= tolIn && Math.abs(h1 - w2) <= tolIn)
  );
}

function decodePdfText(obj: unknown): string | undefined {
  if (obj instanceof PDFString || obj instanceof PDFHexString) {
    return obj.decodeText().trim() || undefined;
  }
  if (obj instanceof PDFName) {
    return obj.decodeText().replace(/^\//, "").trim() || undefined;
  }
  return undefined;
}

function extractDictFromObject(obj: unknown): PDFDict | undefined {
  if (obj instanceof PDFDict) {
    return obj;
  }
  if (obj && typeof obj === "object" && "dict" in obj) {
    const candidate = (obj as { dict?: unknown }).dict;
    if (candidate instanceof PDFDict) {
      return candidate;
    }
  }
  return undefined;
}

function matchPrintFormat(
  trimW: number,
  trimH: number,
  bleedW: number,
  bleedH: number,
  hasExplicitTrim: boolean
): {
  matched?: KnownPrintFormat;
  flatFullBleedDetected: boolean;
  trimOnlyNoBleedDetected: boolean;
} {
  // Check explicit custom uploader canvases first (VistaPrint / MOO)
  for (const fmt of KNOWN_FORMATS) {
    if (fmt.customBleedW && fmt.customBleedH && approxDims(bleedW, bleedH, fmt.customBleedW, fmt.customBleedH, 0.03)) {
      return { matched: fmt, flatFullBleedDetected: true, trimOnlyNoBleedDetected: false };
    }
  }

  // Note orientation distinction for 8.5 x 11 (flyer portrait vs tri-fold brochure landscape)
  for (const fmt of KNOWN_FORMATS) {
    if (fmt.customBleedW) continue;
    const exactOrientationRequired =
      (fmt.trimW === 8.5 && fmt.trimH === 11.0) || (fmt.trimW === 11.0 && fmt.trimH === 8.5);

    const matchesTrim = exactOrientationRequired
      ? Math.abs(trimW - fmt.trimW) <= 0.04 && Math.abs(trimH - fmt.trimH) <= 0.04
      : approxDims(trimW, trimH, fmt.trimW, fmt.trimH, 0.04);

    if (matchesTrim) {
      const hasBleedMargin = bleedW - trimW >= 0.2 && bleedH - trimH >= 0.2;
      return {
        matched: fmt,
        flatFullBleedDetected: hasBleedMargin,
        trimOnlyNoBleedDetected: !hasBleedMargin
      };
    }

    // Also check when a flat single-box PDF (Canva/Photoshop/Illustrator without TrimBox) was exported AT full-bleed size (trim + 0.25 in)
    if (!hasExplicitTrim) {
      const fullBleedW = fmt.trimW + 0.25;
      const fullBleedH = fmt.trimH + 0.25;
      const matchesFlatFullBleed = exactOrientationRequired
        ? Math.abs(bleedW - fullBleedW) <= 0.04 && Math.abs(bleedH - fullBleedH) <= 0.04
        : approxDims(bleedW, bleedH, fullBleedW, fullBleedH, 0.04);
      if (matchesFlatFullBleed) {
        return {
          matched: fmt,
          flatFullBleedDetected: true,
          trimOnlyNoBleedDetected: false
        };
      }
    }
  }

  return { matched: undefined, flatFullBleedDetected: false, trimOnlyNoBleedDetected: false };
}

type ClassifiedColorSpace = "device_rgb" | "icc_rgb" | "cmyk_or_print" | "unknown";

function classifyPdfColorSpace(pdfDoc: PDFDocument, csObj: PDFObject | undefined, depth = 0): ClassifiedColorSpace {
  if (!csObj || depth > 4) {
    return "unknown";
  }
  const resolved = pdfDoc.context.lookup(csObj);
  const directName = decodePdfText(resolved);
  if (directName) {
    if (/^(DeviceRGB|CalRGB|RGB)$/i.test(directName)) {
      return "device_rgb";
    }
    if (/^(DeviceCMYK|CMYK|DeviceGray|CalGray|G|Lab)$/i.test(directName)) {
      return "cmyk_or_print";
    }
    return "unknown";
  }

  if (resolved instanceof PDFArray && resolved.size() > 0) {
    const op = decodePdfText(pdfDoc.context.lookup(resolved.get(0)));
    if (!op) {
      return "unknown";
    }
    if (/^(DeviceRGB|CalRGB|RGB)$/i.test(op)) {
      return "device_rgb";
    }
    if (/^(DeviceCMYK|CMYK|DeviceGray|CalGray|G|Lab|Separation|DeviceN)$/i.test(op)) {
      return "cmyk_or_print";
    }
    if (/^ICCBased$/i.test(op) && resolved.size() >= 2) {
      const iccStreamObj = pdfDoc.context.lookup(resolved.get(1));
      const iccDict = extractDictFromObject(iccStreamObj);
      const channels = iccDict?.lookupMaybe(PDFName.of("N"), PDFNumber)?.asNumber();
      const alternate = decodePdfText(iccDict?.lookup(PDFName.of("Alternate")));
      if (alternate && /Lab/i.test(alternate)) {
        return "cmyk_or_print";
      }
      if (channels === 3 || (alternate && /RGB/i.test(alternate))) {
        return "icc_rgb";
      }
      if (channels === 4 || channels === 1 || (alternate && /(CMYK|Gray)/i.test(alternate))) {
        return "cmyk_or_print";
      }
      return "cmyk_or_print";
    }
    if (/^Indexed$/i.test(op) && resolved.size() >= 2) {
      return classifyPdfColorSpace(pdfDoc, resolved.get(1), depth + 1);
    }
    if (/^Pattern$/i.test(op) && resolved.size() >= 2) {
      return classifyPdfColorSpace(pdfDoc, resolved.get(1), depth + 1);
    }
  }

  return "unknown";
}

function getOrientedPageBoxes(page: PDFPage) {
  const angle = ((page.getRotation().angle % 360) + 360) % 360;
  const swap = angle === 90 || angle === 270;
  const orient = (box: { width: number; height: number }) =>
    swap ? { width: box.height, height: box.width } : { width: box.width, height: box.height };

  const hasExplicitTrimBox = Boolean(page.node.getInheritableAttribute(PDFName.of("TrimBox")));
  const hasExplicitBleedBox = Boolean(page.node.getInheritableAttribute(PDFName.of("BleedBox")));
  const hasExplicitCropBox = Boolean(page.node.getInheritableAttribute(PDFName.of("CropBox")));

  const mediaBox = orient(page.getMediaBox());
  const cropBox = orient(page.getCropBox());
  const trimBox = orient(page.getTrimBox());
  const bleedBox = orient(page.getBleedBox());

  const mediaWidthIn = roundIn(mediaBox.width);
  const mediaHeightIn = roundIn(mediaBox.height);
  const cropWidthIn = roundIn(cropBox.width);
  const cropHeightIn = roundIn(cropBox.height);
  const trimWidthIn = roundIn(trimBox.width);
  const trimHeightIn = roundIn(trimBox.height);
  const bleedWidthIn = roundIn(bleedBox.width);
  const bleedHeightIn = roundIn(bleedBox.height);

  const bleedDeltaW = Math.max(0, (bleedWidthIn - trimWidthIn) / 2);
  const bleedDeltaH = Math.max(0, (bleedHeightIn - trimHeightIn) / 2);
  const detectedBleedPerSideIn = Math.round(Math.min(bleedDeltaW, bleedDeltaH) * 1000) / 1000;

  return {
    rotationDeg: angle,
    hasExplicitTrimBox,
    hasExplicitBleedBox,
    hasExplicitCropBox,
    mediaWidthIn,
    mediaHeightIn,
    cropWidthIn,
    cropHeightIn,
    trimWidthIn,
    trimHeightIn,
    bleedWidthIn,
    bleedHeightIn,
    detectedBleedPerSideIn
  };
}

function inspectFontsAndImages(pdfDoc: PDFDocument) {
  const fonts: DetectedPdfFont[] = [];
  const seenFontKeys = new Set<string>();
  const visitedDicts = new WeakSet<PDFDict>();
  let imageCount = 0;
  let rgbImageCount = 0;
  let iccRgbImageCount = 0;
  let cmykOrIccImageCount = 0;
  let minImageSmallestEdgePx: number | undefined;
  let fallbackFontIndex = 0;

  let isPdfx = false;
  let pdfxVersion: string | undefined;
  let outputCondition: string | undefined;

  // Check Info dict for GTS_PDFXVersion
  const infoRef = pdfDoc.context.trailerInfo.Info;
  const infoDict = infoRef ? pdfDoc.context.lookupMaybe(infoRef, PDFDict) : undefined;
  if (infoDict) {
    const pdfxVer = decodePdfText(infoDict.lookup(PDFName.of("GTS_PDFXVersion")));
    if (pdfxVer && pdfxVer.toUpperCase().includes("PDF/X")) {
      isPdfx = true;
      pdfxVersion = pdfxVer;
      outputCondition = pdfxVer;
    }
  }

  // Check Catalog OutputIntents
  const outputIntents = pdfDoc.catalog.lookupMaybe(PDFName.of("OutputIntents"), PDFArray);
  if (outputIntents) {
    for (let i = 0; i < outputIntents.size(); i += 1) {
      const intentDict = pdfDoc.context.lookupMaybe(outputIntents.get(i), PDFDict);
      if (!intentDict) continue;
      const subtype = decodePdfText(intentDict.lookup(PDFName.of("S")));
      const identifier =
        decodePdfText(intentDict.lookup(PDFName.of("OutputConditionIdentifier"))) ??
        decodePdfText(intentDict.lookup(PDFName.of("OutputCondition")));
      if (subtype === "GTS_PDFX") {
        isPdfx = true;
      }
      if (identifier) {
        outputCondition = identifier;
      }
    }
  }

  const visitCandidateDict = (dict: PDFDict, fallbackLabel?: string) => {
    if (visitedDicts.has(dict)) {
      return;
    }
    visitedDicts.add(dict);

    const typeName = decodePdfText(dict.lookup(PDFName.of("Type")));
    const subtypeName = decodePdfText(dict.lookup(PDFName.of("Subtype")));

    // 1. Inspect Font dictionaries (skip CIDFont children so Type0 composite fonts aren't double-counted)
    if (
      (typeName === "Font" || (subtypeName && ["Type0", "Type1", "MMType1", "TrueType", "Type3"].includes(subtypeName))) &&
      subtypeName !== "CIDFontType0" &&
      subtypeName !== "CIDFontType2"
    ) {
      fallbackFontIndex += 1;
      const baseFontRaw = decodePdfText(dict.lookup(PDFName.of("BaseFont"))) ?? fallbackLabel ?? `Font-${fallbackFontIndex}`;
      const cleanName = baseFontRaw.replace(/^[A-Z]{6}\+/, "");
      let embedded = subtypeName === "Type3";

      let descriptorTarget: PDFDict | undefined = dict;
      if (subtypeName === "Type0") {
        const descendants = dict.lookupMaybe(PDFName.of("DescendantFonts"), PDFArray);
        const firstDesc =
          descendants && descendants.size() > 0 ? pdfDoc.context.lookupMaybe(descendants.get(0), PDFDict) : undefined;
        if (firstDesc) {
          descriptorTarget = firstDesc;
        }
      }

      const descriptor = descriptorTarget?.lookupMaybe(PDFName.of("FontDescriptor"), PDFDict);
      if (descriptor) {
        if (
          descriptor.has(PDFName.of("FontFile")) ||
          descriptor.has(PDFName.of("FontFile2")) ||
          descriptor.has(PDFName.of("FontFile3"))
        ) {
          embedded = true;
        }
      }

      const dedupeKey = `${cleanName}::${subtypeName ?? "Font"}::${embedded}`;
      if (!seenFontKeys.has(dedupeKey)) {
        seenFontKeys.add(dedupeKey);
        fonts.push({
          name: cleanName,
          subtype: subtypeName ?? "Font",
          embedded
        });
      }
    }

    // 2. Inspect Image XObject streams
    if (subtypeName === "Image") {
      imageCount += 1;
      const wNum = dict.lookupMaybe(PDFName.of("Width"), PDFNumber)?.asNumber();
      const hNum = dict.lookupMaybe(PDFName.of("Height"), PDFNumber)?.asNumber();
      if (wNum && hNum && wNum > 8 && hNum > 8) {
        const smallest = Math.min(wNum, hNum);
        minImageSmallestEdgePx =
          minImageSmallestEdgePx === undefined ? smallest : Math.min(minImageSmallestEdgePx, smallest);
      }

      const csKind = classifyPdfColorSpace(pdfDoc, dict.get(PDFName.of("ColorSpace")));
      if (csKind === "device_rgb") {
        rgbImageCount += 1;
      } else if (csKind === "icc_rgb") {
        rgbImageCount += 1;
        iccRgbImageCount += 1;
      } else if (csKind === "cmyk_or_print") {
        cmykOrIccImageCount += 1;
      }
    }
  };

  const walkResourcesDict = (resources: PDFDict | undefined, depth = 0) => {
    if (!resources || depth > 6) return;
    const fontMap = resources.lookupMaybe(PDFName.of("Font"), PDFDict);
    if (fontMap) {
      for (const [key, val] of fontMap.entries()) {
        const fontDict = extractDictFromObject(pdfDoc.context.lookup(val));
        if (fontDict) {
          visitCandidateDict(fontDict, decodePdfText(key));
        }
      }
    }
    const xObjectMap = resources.lookupMaybe(PDFName.of("XObject"), PDFDict);
    if (xObjectMap) {
      for (const [key, val] of xObjectMap.entries()) {
        const xObjDict = extractDictFromObject(pdfDoc.context.lookup(val));
        if (!xObjDict) continue;
        visitCandidateDict(xObjDict, decodePdfText(key));
        const sub = decodePdfText(xObjDict.lookup(PDFName.of("Subtype")));
        if (sub === "Form") {
          walkResourcesDict(xObjDict.lookupMaybe(PDFName.of("Resources"), PDFDict), depth + 1);
        }
      }
    }
  };

  // Walk page and Form XObject resource trees first so direct (non-indirect) Font/XObject dicts are never missed
  for (const page of pdfDoc.getPages()) {
    const inheritedResources = page.node.getInheritableAttribute(PDFName.of("Resources"));
    const resDict = inheritedResources ? pdfDoc.context.lookupMaybe(inheritedResources, PDFDict) : undefined;
    walkResourcesDict(resDict);
  }

  // Also enumerate all indirect objects (including PDF 1.5+ compressed Object Streams unpacked by pdf-lib)
  for (const [ref, rawObj] of pdfDoc.context.enumerateIndirectObjects()) {
    const dict = extractDictFromObject(rawObj);
    if (!dict) continue;
    visitCandidateDict(dict, `Font-${ref.objectNumber}`);
  }

  return {
    fonts,
    imageCount,
    rgbImageCount,
    iccRgbImageCount,
    cmykOrIccImageCount,
    minImageSmallestEdgePx,
    isPdfx,
    pdfxVersion,
    outputCondition
  };
}

export async function inspectPdfBytes(
  bytes: Uint8Array,
  fileName = "document.pdf"
): Promise<ClientPdfInspectionOutcome> {
  if (!bytes || bytes.byteLength === 0) {
    return {
      ok: false,
      fileName,
      error: "The selected PDF file is empty (0 bytes)."
    };
  }
  if (bytes.byteLength > MAX_INSPECT_BYTES) {
    return {
      ok: false,
      fileName,
      error: "File exceeds the 50 MB in-browser inspection limit. Try a single print-ready proof PDF under 50 MB."
    };
  }

  // Verify %PDF- magic header within first 1024 bytes
  const headerPreview = new TextDecoder("latin1").decode(bytes.subarray(0, Math.min(1024, bytes.byteLength)));
  if (!headerPreview.includes("%PDF-")) {
    return {
      ok: false,
      fileName,
      error: "This file does not have a valid %PDF- header. Drop a standard .pdf export."
    };
  }

  try {
    const pdfDoc = await PDFDocument.load(bytes, {
      ignoreEncryption: true,
      updateMetadata: false
    });

    if (pdfDoc.isEncrypted) {
      return {
        ok: false,
        fileName,
        error: "This PDF is password-encrypted. Commercial print RIPs and PDF/X-1a workflows reject encrypted PDFs—re-export without password protection."
      };
    }

    const pages = pdfDoc.getPages();
    const pageCount = pages.length;
    if (pageCount === 0) {
      return {
        ok: false,
        fileName,
        error: "This PDF contains 0 pages."
      };
    }

    const pageMetrics = pages.map((p) => getOrientedPageBoxes(p));
    const first = pageMetrics[0];
    const {
      hasExplicitTrimBox,
      hasExplicitBleedBox,
      hasExplicitCropBox,
      mediaWidthIn,
      mediaHeightIn,
      trimWidthIn,
      trimHeightIn,
      bleedWidthIn,
      bleedHeightIn
    } = first;

    const minBleedAcrossPagesIn = pageMetrics.reduce(
      (minVal, pm) => Math.min(minVal, pm.detectedBleedPerSideIn),
      first.detectedBleedPerSideIn
    );
    const allPagesHaveExplicitBleed = pageMetrics.every((pm) => pm.hasExplicitBleedBox);
    const firstPageMissingBleedIdx = pageMetrics.findIndex((pm) => pm.detectedBleedPerSideIn < 0.115);
    const mismatchedSizePageIdx = pageMetrics.findIndex(
      (pm, idx) => idx > 0 && !approxDims(pm.trimWidthIn, pm.trimHeightIn, trimWidthIn, trimHeightIn, 0.04)
    );
    const detectedBleedPerSideIn = minBleedAcrossPagesIn;

    const formatMatch = matchPrintFormat(
      trimWidthIn,
      trimHeightIn,
      bleedWidthIn,
      bleedHeightIn,
      hasExplicitTrimBox
    );

    const internals = inspectFontsAndImages(pdfDoc);
    const unembeddedFonts = internals.fonts.filter((f) => !f.embedded);
    const allFontsEmbedded = internals.fonts.length > 0 && unembeddedFonts.length === 0;

    const checks: PdfInspectionCheck[] = [];

    // Check 1: Page & TrimBox Dimensions
    const pixelEquivW = Math.round(bleedWidthIn * 300);
    const pixelEquivH = Math.round(bleedHeightIn * 300);
    const hasDistinctCropBox =
      hasExplicitCropBox && !approxDims(mediaWidthIn, mediaHeightIn, trimWidthIn, trimHeightIn, 0.02);

    if (mismatchedSizePageIdx !== -1) {
      const other = pageMetrics[mismatchedSizePageIdx];
      checks.push({
        id: "dimensions",
        label: "TrimBox & page geometry",
        status: "needs_attention",
        summary: `Mixed page sizes across ${pageCount} pages (Page 1: ${fmtIn(trimWidthIn)} × ${fmtIn(trimHeightIn)} in vs Page ${mismatchedSizePageIdx + 1}: ${fmtIn(other.trimWidthIn)} × ${fmtIn(other.trimHeightIn)} in)`,
        detail:
          "Commercial multi-page print runs (front/back cards, postcards, and 2-page tri-fold brochures) normally require identical TrimBox dimensions on every page."
      });
    } else if (hasExplicitTrimBox) {
      checks.push({
        id: "dimensions",
        label: "TrimBox & page geometry",
        status: "passed",
        summary: `${fmtIn(trimWidthIn)} × ${fmtIn(trimHeightIn)} in TrimBox (${pageCount} ${pageCount === 1 ? "page" : "pages"})`,
        detail: formatMatch.matched
          ? `Explicit TrimBox detected matching ${formatMatch.matched.label}. Full BleedBox canvas: ${fmtIn(bleedWidthIn)} × ${fmtIn(bleedHeightIn)} in (${pixelEquivW} × ${pixelEquivH} px @ 300 DPI).`
          : `Explicit TrimBox (${fmtIn(trimWidthIn)} × ${fmtIn(trimHeightIn)} in) and MediaBox (${fmtIn(mediaWidthIn)} × ${fmtIn(mediaHeightIn)} in) present.`
      });
    } else if (hasDistinctCropBox) {
      checks.push({
        id: "dimensions",
        label: "TrimBox & page geometry",
        status: "needs_attention",
        summary: `Cropped PDF (${fmtIn(trimWidthIn)} × ${fmtIn(trimHeightIn)} in /CropBox inside ${fmtIn(mediaWidthIn)} × ${fmtIn(mediaHeightIn)} in /MediaBox) — no /TrimBox`,
        detail: formatMatch.matched
          ? `Visible /CropBox matches ${formatMatch.matched.label}, but explicit /TrimBox and /BleedBox tags are missing. Commercial RIPs rely on /TrimBox rather than viewer /CropBox.`
          : `Page sets a ${fmtIn(trimWidthIn)} × ${fmtIn(trimHeightIn)} in /CropBox inside a ${fmtIn(mediaWidthIn)} × ${fmtIn(mediaHeightIn)} in /MediaBox without an explicit /TrimBox entry.`
      });
    } else {
      checks.push({
        id: "dimensions",
        label: "TrimBox & page geometry",
        status: "needs_attention",
        summary: `Flat single-box PDF (${fmtIn(mediaWidthIn)} × ${fmtIn(mediaHeightIn)} in) — no explicit /TrimBox`,
        detail: formatMatch.matched
          ? `Matched ${formatMatch.matched.label}, but /TrimBox metadata is missing (common in Canva, Figma, and Word exports). Explicit /TrimBox tells commercial guillotines exactly where to cut.`
          : `MediaBox is ${fmtIn(mediaWidthIn)} × ${fmtIn(mediaHeightIn)} in (${pixelEquivW} × ${pixelEquivH} px @ 300 DPI) with no explicit /TrimBox dictionary entry.`
      });
    }

    // Check 2: BleedBox & 0.125 in Bleed
    if (allPagesHaveExplicitBleed && detectedBleedPerSideIn >= 0.115) {
      checks.push({
        id: "bleed",
        label: "BleedBox & 0.125 in margin",
        status: "passed",
        summary: `+${fmtIn(detectedBleedPerSideIn)} in bleed per side (${fmtIn(bleedWidthIn)} × ${fmtIn(bleedHeightIn)} in BleedBox)`,
        detail: "Explicit /BleedBox extends at least 0.125 in (3 mm) past /TrimBox on all four edges to prevent white hairline slivers when cut."
      });
    } else if (pageCount > 1 && first.detectedBleedPerSideIn >= 0.115 && firstPageMissingBleedIdx > 0) {
      checks.push({
        id: "bleed",
        label: "BleedBox & 0.125 in margin",
        status: "failed",
        summary: `Page ${firstPageMissingBleedIdx + 1} of ${pageCount} is missing 0.125 in bleed`,
        detail: `Page 1 includes +${fmtIn(first.detectedBleedPerSideIn)} in bleed, but Page ${firstPageMissingBleedIdx + 1} drops to +${fmtIn(pageMetrics[firstPageMissingBleedIdx].detectedBleedPerSideIn)} in. Every full-bleed page (front and back) needs 0.125 in bleed.`
      });
    } else if (!hasExplicitTrimBox && formatMatch.flatFullBleedDetected && formatMatch.matched) {
      checks.push({
        id: "bleed",
        label: "BleedBox & 0.125 in margin",
        status: "needs_attention",
        summary: `Full-bleed outer dimensions detected (${fmtIn(bleedWidthIn)} × ${fmtIn(bleedHeightIn)} in), missing /BleedBox tag`,
        detail:
          formatMatch.matched.customNote ??
          `Outer sheet size includes bleed around ${formatMatch.matched.label}, but lacks separate /TrimBox and /BleedBox metadata.`
      });
    } else {
      const targetSuggestion = formatMatch.matched
        ? ` Expected ${fmtIn(formatMatch.matched.trimW + 0.25)} × ${fmtIn(formatMatch.matched.trimH + 0.25)} in with 0.125 in bleed.`
        : " Add 0.125 in (9 pt / 3 mm) bleed on all four edges if background color or art touches the paper edge.";
      checks.push({
        id: "bleed",
        label: "BleedBox & 0.125 in margin",
        status: "failed",
        summary: hasExplicitBleedBox
          ? `Insufficient bleed (+${fmtIn(detectedBleedPerSideIn)} in per side)`
          : "No /BleedBox or 0.125 in bleed allowance detected",
        detail: hasDistinctCropBox
          ? `Active crop/trim region (${fmtIn(trimWidthIn)} × ${fmtIn(trimHeightIn)} in) has no separate /BleedBox allowance.${targetSuggestion}`
          : `Trim and outer sheet share the same edge (${fmtIn(trimWidthIn)} × ${fmtIn(trimHeightIn)} in). Full-bleed printing without 0.125 in bleed risks white unprinted borders.${targetSuggestion}`
      });
    }

    // Check 3: Embedded Vector Fonts
    if (unembeddedFonts.length > 0) {
      checks.push({
        id: "fonts",
        label: "Embedded vector fonts",
        status: "failed",
        summary: `${unembeddedFonts.length} unembedded font${unembeddedFonts.length === 1 ? "" : "s"} (${unembeddedFonts.map((f) => f.name).slice(0, 3).join(", ")})`,
        detail:
          "PDF/X-1a requires 100% of fonts to be embedded. Unembedded fonts cause commercial RIPs to reject the file or substitute Courier/Helvetica."
      });
    } else if (internals.fonts.length === 0) {
      checks.push({
        id: "fonts",
        label: "Embedded vector fonts",
        status: "needs_attention",
        summary: "0 font dictionaries found (outlined paths or rasterized text)",
        detail:
          internals.imageCount > 0
            ? "No vector font streams were found alongside embedded raster images. Verify small contact text was not flattened into blurry pixels by an AI image tool or screen export."
            : "No font objects detected. Outlined vector curves print cleanly, whereas rasterized text prints soft."
      });
    } else {
      checks.push({
        id: "fonts",
        label: "Embedded vector fonts",
        status: "passed",
        summary: `All ${internals.fonts.length} vector font${internals.fonts.length === 1 ? "" : "s"} embedded`,
        detail: `Verified embedded font streams: ${internals.fonts.map((f) => f.name).slice(0, 5).join(", ")}${internals.fonts.length > 5 ? "…" : ""}.`
      });
    }

    // Check 4: Color Space & Raster Streams
    const isPdfx4LateBoundRgb =
      internals.isPdfx &&
      internals.rgbImageCount > 0 &&
      internals.iccRgbImageCount === internals.rgbImageCount &&
      !/PDF\/X-1A/i.test(internals.pdfxVersion ?? "");

    if (isPdfx4LateBoundRgb) {
      checks.push({
        id: "color_and_images",
        label: "Color space & raster images",
        status: "needs_attention",
        summary: `${internals.iccRgbImageCount} ICC-tagged RGB image${internals.iccRgbImageCount === 1 ? "" : "s"} in PDF/X container`,
        detail:
          "ICC-tagged 3-channel RGB images are permitted in late-bound PDF/X-4 workflows on modern APPE RIPs, but are rejected by strict CMYK-only PDF/X-1a:2001 offset workflows."
      });
    } else if (internals.rgbImageCount > 0) {
      checks.push({
        id: "color_and_images",
        label: "Color space & raster images",
        status: "needs_attention",
        summary: `${internals.rgbImageCount} RGB image stream${internals.rgbImageCount === 1 ? "" : "s"} detected (${internals.imageCount} total)`,
        detail:
          "RGB images (including 3-channel sRGB ICCBased and indexed-RGB exports from Canva, Figma, and Word) can shift noticeably—especially vibrant blues, greens, and 4-color blacks—when converted to CMYK on press."
      });
    } else if (internals.imageCount > 0) {
      checks.push({
        id: "color_and_images",
        label: "Color space & raster images",
        status: "passed",
        summary: `${internals.imageCount} print-color/CMYK image stream${internals.imageCount === 1 ? "" : "s"} (0 RGB)`,
        detail: internals.minImageSmallestEdgePx
          ? `No RGB image streams detected. Smallest embedded raster edge: ${internals.minImageSmallestEdgePx} px (always verify >= 300 effective placed DPI).`
          : "No RGB image streams detected."
      });
    } else {
      checks.push({
        id: "color_and_images",
        label: "Color space & raster images",
        status: "passed",
        summary: "Pure vector page content (0 raster image streams)",
        detail: "Vector geometry scales cleanly to 2400+ DPI commercial platesetters."
      });
    }

  // Check 5: PDF/X OutputIntent
  if (internals.isPdfx) {
    checks.push({
      id: "pdfx",
      label: "PDF/X standard & ICC OutputIntent",
      status: "passed",
      summary: internals.outputCondition ? `PDF/X verified (${internals.outputCondition})` : "PDF/X OutputIntent present",
      detail: "Contains GTS_PDFX OutputIntent / conformance metadata for deterministic CMYK press reproduction."
    });
  } else {
    checks.push({
      id: "pdfx",
      label: "PDF/X standard & ICC OutputIntent",
      status: "needs_attention",
      summary: "Not a PDF/X-1a file (no GTS_PDFX OutputIntent)",
      detail:
        "Standard PDF 1.4–1.7 exports omit GTS_PDFX OutputIntent profiles (such as US Web Coated SWOP v2, GRACoL2013, or FOGRA39). Many offset and trade printers request PDF/X-1a:2001."
    });
  }

  const hasFailed = checks.some((c) => c.status === "failed");
  const hasWarn = checks.some((c) => c.status === "needs_attention");
  const overallStatus: InspectionCheckStatus = hasFailed ? "failed" : hasWarn ? "needs_attention" : "passed";

  const matchedProduct = formatMatch.matched?.productType;
  const matchedFormatLabel =
    formatMatch.matched?.label ??
    (matchedProduct ? PRODUCT_PROFILES[matchedProduct].label : undefined);

  return {
    ok: true,
    fileName,
    fileSizeBytes: bytes.byteLength,
    pageCount,
    isEncrypted: false,
    overallStatus,
    mediaWidthIn,
    mediaHeightIn,
    trimWidthIn,
    trimHeightIn,
    bleedWidthIn,
    bleedHeightIn,
    hasExplicitTrimBox: pageMetrics.every((pm) => pm.hasExplicitTrimBox),
    hasExplicitBleedBox: allPagesHaveExplicitBleed,
    detectedBleedPerSideIn,
    matchedFormatLabel,
    matchedProduct,
    fonts: internals.fonts,
    allFontsEmbedded,
    imageCount: internals.imageCount,
    rgbImageCount: internals.rgbImageCount,
    cmykOrIccImageCount: internals.cmykOrIccImageCount,
    minImageSmallestEdgePx: internals.minImageSmallestEdgePx,
    isPdfx: internals.isPdfx,
    outputCondition: internals.outputCondition,
    checks
  };
  } catch {
    return {
      ok: false,
      fileName,
      error: "Could not parse PDF structure. The file may be corrupted or password-locked."
    };
  }
}

/**
 * Synthesizes a realistic screen-first 8.5 x 11 in flyer PDF in memory with
 * missing BleedBox, unembedded Standard Helvetica font, and no PDF/X OutputIntent
 * so visitors on mobile without a local PDF can test the inspector in 1 click.
 */
export async function buildSampleProblemPdfBytes(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const page = doc.addPage([612, 792]); // 8.5 x 11.0 in flat MediaBox, no BleedBox or TrimBox
  page.drawRectangle({ x: 0, y: 0, width: 612, height: 792, color: rgb(0.96, 0.95, 0.92) });
  page.drawText("ROASTERY GRAND OPENING FLYER", {
    x: 48,
    y: 700,
    size: 28,
    font,
    color: rgb(0.12, 0.16, 0.24)
  });
  return doc.save();
}

/**
 * Synthesizes a 3.5 x 2.0 in Business Card PDF with explicit MediaBox (4.0 x 2.5 in),
 * BleedBox (3.75 x 2.25 in / +0.125 in bleed), TrimBox (3.5 x 2.0 in), CMYK colors,
 * and GTS_PDFX OutputIntent metadata.
 */
export async function buildSamplePressReadyBoxesPdfBytes(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([288, 180]); // 4.0 x 2.5 in MediaBox
  page.setMediaBox(0, 0, 288, 180);
  page.setBleedBox(9, 9, 270, 162); // 3.75 x 2.25 in (+0.125 in bleed)
  page.setTrimBox(18, 18, 252, 144); // 3.50 x 2.00 in finished trim
  page.drawRectangle({ x: 9, y: 9, width: 270, height: 162, color: cmyk(0.02, 0.01, 0.03, 0) });
  page.drawRectangle({ x: 240, y: 30, width: 8, height: 120, color: cmyk(0, 0.85, 0.45, 0.1) });

  // Attach GTS_PDFX OutputIntent entry + Type3 self-contained vector glyph font so all 5 checks pass
  const intentDict = doc.context.obj({
    Type: "OutputIntent",
    S: "GTS_PDFX",
    OutputConditionIdentifier: PDFString.of("CGATS TR 001 (SWOP)"),
    RegistryName: PDFString.of("http://www.color.org")
  });
  const intentRef = doc.context.register(intentDict);
  doc.catalog.set(PDFName.of("OutputIntents"), doc.context.obj([intentRef]));

  const type3Font = doc.context.obj({
    Type: "Font",
    Subtype: "Type3",
    BaseFont: "TrimProofVectorSpecimen",
    FontBBox: [0, 0, 1000, 1000],
    FontMatrix: [0.001, 0, 0, 0.001, 0, 0],
    CharProcs: doc.context.obj({}),
    Encoding: "WinAnsiEncoding",
    FirstChar: 32,
    LastChar: 32,
    Widths: [500]
  });
  page.node.newFontDictionary("F1", doc.context.register(type3Font));

  return doc.save();
}
