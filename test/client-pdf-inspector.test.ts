import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { degrees, PDFDocument, PDFName } from "pdf-lib";
import sharp from "sharp";
import { afterEach, describe, expect, it } from "vitest";
import {
  buildSamplePressReadyBoxesPdfBytes,
  buildSampleProblemPdfBytes,
  inspectPdfBytes
} from "@/lib/print/client-pdf-inspector";
import { cmykToCssRgb, getCropMarkSegments, wrapDraftTextLines } from "@/lib/print/draft-preview";
import { exportLayoutPdf } from "@/lib/print/pdf-export";
import { sampleBusinessCardLayout } from "@/lib/print/sample-layout";

const tempDirs: string[] = [];

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((dir) => fs.rm(dir, { recursive: true, force: true })));
});

describe("browser-local client-side PDF preflight inspector & live draft wrapper", () => {
  it("handles empty, non-PDF, corrupt, and oversized inputs without throwing", async () => {
    const empty = await inspectPdfBytes(new Uint8Array(0), "empty.pdf");
    expect(empty.ok).toBe(false);
    if (!empty.ok) {
      expect(empty.error).toContain("empty");
    }

    const nonPdf = await inspectPdfBytes(new TextEncoder().encode("<html>not a pdf</html>"), "fake.pdf");
    expect(nonPdf.ok).toBe(false);
    if (!nonPdf.ok) {
      expect(nonPdf.error).toContain("%PDF-");
    }

    const corrupt = await inspectPdfBytes(new TextEncoder().encode("%PDF-1.7\nbroken-xref"), "corrupt.pdf");
    expect(corrupt.ok).toBe(false);
    if (!corrupt.ok) {
      expect(corrupt.error).toContain("Could not parse PDF");
    }

    const fakeOversized = { byteLength: 55 * 1024 * 1024 } as unknown as Uint8Array;
    const oversized = await inspectPdfBytes(fakeOversized, "huge.pdf");
    expect(oversized.ok).toBe(false);
    if (!oversized.ok) {
      expect(oversized.error).toContain("50 MB");
    }
  });

  it("flags missing BleedBox, missing TrimBox, unembedded fonts, and missing PDF/X on flat screen-first PDFs", async () => {
    const bytes = await buildSampleProblemPdfBytes();
    const res = await inspectPdfBytes(bytes, "canva-style-flyer.pdf");
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.overallStatus).toBe("failed");
    expect(res.hasExplicitTrimBox).toBe(false);
    expect(res.hasExplicitBleedBox).toBe(false);
    expect(res.trimWidthIn).toBe(8.5);
    expect(res.trimHeightIn).toBe(11);
    expect(res.matchedProduct).toBe("flyer");
    expect(res.allFontsEmbedded).toBe(false);
    expect(res.fonts.some((f) => f.name.includes("Helvetica") && !f.embedded)).toBe(true);
    expect(res.isPdfx).toBe(false);
  });

  it("passes all 5 checks on a full-bleed PDF/X-tagged business card specimen", async () => {
    const bytes = await buildSamplePressReadyBoxesPdfBytes();
    const res = await inspectPdfBytes(bytes, "ready-card.pdf");
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.overallStatus).toBe("passed");
    expect(res.hasExplicitTrimBox).toBe(true);
    expect(res.hasExplicitBleedBox).toBe(true);
    expect(res.trimWidthIn).toBe(3.5);
    expect(res.trimHeightIn).toBe(2);
    expect(res.bleedWidthIn).toBe(3.75);
    expect(res.bleedHeightIn).toBe(2.25);
    expect(res.detectedBleedPerSideIn).toBe(0.125);
    expect(res.matchedProduct).toBe("business_card");
    expect(res.allFontsEmbedded).toBe(true);
    expect(res.isPdfx).toBe(true);
    expect(res.outputCondition).toContain("SWOP");
  });

  it("recognizes embedded TrueType fonts and explicit boxes from exportLayoutPdf and detects RGB raster streams & VistaPrint canvases", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "tp-client-inspector-"));
    tempDirs.push(dir);

    const exported = await exportLayoutPdf(sampleBusinessCardLayout, { outputDir: dir });
    const sourceBytes = await fs.readFile(exported.sourcePdfPath);
    const sourceInspection = await inspectPdfBytes(new Uint8Array(sourceBytes), "source.pdf");
    expect(sourceInspection.ok).toBe(true);
    if (sourceInspection.ok) {
      expect(sourceInspection.hasExplicitTrimBox).toBe(true);
      expect(sourceInspection.hasExplicitBleedBox).toBe(true);
      expect(sourceInspection.detectedBleedPerSideIn).toBe(0.125);
      expect(sourceInspection.allFontsEmbedded).toBe(true);
      expect(sourceInspection.fonts.length).toBeGreaterThanOrEqual(2);
      expect(sourceInspection.matchedProduct).toBe("business_card");
    }

    // Create a VistaPrint 3.61 x 2.11 in (259.92 x 151.92 pt) PDF containing an embedded RGB PNG image
    const vpDoc = await PDFDocument.create();
    const vpPage = vpDoc.addPage([259.92, 151.92]);
    const rgbPng = await sharp({
      create: { width: 64, height: 64, channels: 3, background: { r: 20, g: 120, b: 220 } }
    })
      .png()
      .toBuffer();
    const embeddedPng = await vpDoc.embedPng(rgbPng);
    vpPage.drawImage(embeddedPng, { x: 0, y: 0, width: 100, height: 100 });
    const vpRes = await inspectPdfBytes(await vpDoc.save(), "vistaprint-upload.pdf");
    expect(vpRes.ok).toBe(true);
    if (vpRes.ok) {
      expect(vpRes.matchedProduct).toBe("business_card");
      expect(vpRes.matchedFormatLabel).toContain("VistaPrint");
      expect(vpRes.imageCount).toBe(1);
      expect(vpRes.rgbImageCount).toBe(1);
      expect(vpRes.checks.find((c) => c.id === "color_and_images")?.status).toBe("needs_attention");
    }
  });

  it("wraps live vector draft lines cleanly across paragraphs and long unspaced strings and computes 8 crop marks", () => {
    const wrapped = wrapDraftTextLines(
      "NORTHSTAR COFFEE ROASTERY\nhttps://trimproof.com/tools/extremely-long-prepress-specification-slug",
      140,
      14,
      "bold"
    );
    expect(wrapped.length).toBeGreaterThanOrEqual(3);
    expect(wrapDraftTextLines("", 120, 12, "regular")).toEqual([""]);
    expect(cmykToCssRgb({ c: 0, m: 0, y: 0, k: 1 })).toBe("rgb(0, 0, 0)");
    expect(getCropMarkSegments(sampleBusinessCardLayout)).toHaveLength(8);
  });

  it("detects 3-channel sRGB ICCBased & Indexed-RGB images, direct inline font dicts, /Rotate 90 brochures, /CropBox, and multi-page missing bleed", async () => {
    // 1. 3-channel sRGB ICCBased (/N 3) + Indexed RGB vs 4-channel CMYK ICCBased (/N 4)
    const srgbDoc = await PDFDocument.create();
    const srgbPage = srgbDoc.addPage([612, 792]);
    const srgbIccRef = srgbDoc.context.register(
      srgbDoc.context.flateStream(new Uint8Array(32), { N: 3, Alternate: "DeviceRGB" })
    );
    const srgbImgRef = srgbDoc.context.register(
      srgbDoc.context.flateStream(new Uint8Array(64 * 64 * 3), {
        Type: "XObject",
        Subtype: "Image",
        Width: 64,
        Height: 64,
        BitsPerComponent: 8,
        ColorSpace: srgbDoc.context.obj(["ICCBased", srgbIccRef])
      })
    );
    const indexedImgRef = srgbDoc.context.register(
      srgbDoc.context.flateStream(new Uint8Array(64 * 64), {
        Type: "XObject",
        Subtype: "Image",
        Width: 64,
        Height: 64,
        BitsPerComponent: 8,
        ColorSpace: srgbDoc.context.obj(["Indexed", "DeviceRGB", 255, srgbDoc.context.flateStream(new Uint8Array(768))])
      })
    );
    const cmykIccRef = srgbDoc.context.register(
      srgbDoc.context.flateStream(new Uint8Array(32), { N: 4, Alternate: "DeviceCMYK" })
    );
    const cmykImgRef = srgbDoc.context.register(
      srgbDoc.context.flateStream(new Uint8Array(64 * 64 * 4), {
        Type: "XObject",
        Subtype: "Image",
        Width: 64,
        Height: 64,
        BitsPerComponent: 8,
        ColorSpace: srgbDoc.context.obj(["ICCBased", cmykIccRef])
      })
    );
    const directInlineFont = srgbDoc.context.obj({
      Type: "Font",
      Subtype: "Type1",
      BaseFont: "Helvetica"
    });
    srgbPage.node.set(
      PDFName.of("Resources"),
      srgbDoc.context.obj({
        Font: srgbDoc.context.obj({ F1: directInlineFont }),
        XObject: srgbDoc.context.obj({ Im1: srgbImgRef, Im2: indexedImgRef, Im3: cmykImgRef })
      })
    );
    const srgbRes = await inspectPdfBytes(await srgbDoc.save({ useObjectStreams: true }), "canva-srgb.pdf");
    expect(srgbRes.ok).toBe(true);
    if (srgbRes.ok) {
      expect(srgbRes.imageCount).toBe(3);
      expect(srgbRes.rgbImageCount).toBe(2);
      expect(srgbRes.cmykOrIccImageCount).toBe(1);
      expect(srgbRes.checks.find((c) => c.id === "color_and_images")?.status).toBe("needs_attention");
      expect(srgbRes.fonts).toEqual([{ name: "Helvetica", subtype: "Type1", embedded: false }]);
      expect(srgbRes.checks.find((c) => c.id === "fonts")?.status).toBe("failed");
    }

    // 2. Rotated /Rotate 90 landscape Tri-Fold Brochure (612 x 792 pt rotated 90 -> 11.0 x 8.5 in)
    const rotDoc = await PDFDocument.create();
    const rotPage = rotDoc.addPage([612, 792]);
    rotPage.setRotation(degrees(90));
    const rotRes = await inspectPdfBytes(await rotDoc.save(), "rotated-trifold.pdf");
    expect(rotRes.ok).toBe(true);
    if (rotRes.ok) {
      expect(rotRes.trimWidthIn).toBe(11);
      expect(rotRes.trimHeightIn).toBe(8.5);
      expect(rotRes.matchedProduct).toBe("brochure");
    }

    // 3. Cropped PDF (/CropBox 3.5 x 2.0 in inside 8.5 x 11.0 in /MediaBox)
    const cropDoc = await PDFDocument.create();
    const cropPage = cropDoc.addPage([612, 792]);
    cropPage.setCropBox(18, 18, 252, 144);
    const cropRes = await inspectPdfBytes(await cropDoc.save(), "cropped.pdf");
    expect(cropRes.ok).toBe(true);
    if (cropRes.ok) {
      expect(cropRes.checks.find((c) => c.id === "dimensions")?.summary).toContain("Cropped PDF");
      expect(cropRes.matchedProduct).toBe("business_card");
    }

    // 4. Multi-page PDF where Page 1 has 0.125 in BleedBox and Page 2 omits bleed
    const multiDoc = await PDFDocument.load(await buildSamplePressReadyBoxesPdfBytes());
    multiDoc.addPage([252, 144]);
    const multiRes = await inspectPdfBytes(await multiDoc.save(), "two-sided-card.pdf");
    expect(multiRes.ok).toBe(true);
    if (multiRes.ok) {
      expect(multiRes.pageCount).toBe(2);
      expect(multiRes.hasExplicitBleedBox).toBe(false);
      const bleedCheck = multiRes.checks.find((c) => c.id === "bleed");
      expect(bleedCheck?.status).toBe("failed");
      expect(bleedCheck?.summary).toContain("Page 2 of 2 is missing 0.125 in bleed");
    }
  });
});
