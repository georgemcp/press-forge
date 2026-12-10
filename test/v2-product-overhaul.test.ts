import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
import { afterEach, describe, expect, it } from "vitest";
import { resolveLayoutAssets } from "@/lib/print/assets";
import { inspectPdfBytes } from "@/lib/print/client-pdf-inspector";
import {
  PRINT_FONT_FAMILIES,
  PRINT_FONT_FAMILY_IDS,
  PRINT_PROFILES,
  PRODUCT_PROFILES,
  PRODUCT_TYPES,
  TRIFOLD_BROCHURE_PANELS,
  getPageGeometry
} from "@/lib/print/constants";
import { deriveBackPageForSpec, deriveLayoutSpecFromBrief } from "@/lib/print/brief-layout";
import { loadStaticFontBytes } from "@/lib/print/fonts";
import { convertToPdfX, locateCmykProfile, writePdfxDefinition } from "@/lib/print/ghostscript";
import { getLayoutPages } from "@/lib/print/layout-spec";
import { sampleBusinessCardLayout } from "@/lib/print/sample-layout";
import { fixExistingPdf } from "@/lib/print/pdf-fixer";
import { exportLayoutPdf } from "@/lib/print/pdf-export";
import { encodeQrMatrix } from "@/lib/print/qr-code";
import { sanitizeUploadedSvg } from "@/lib/print/svg-upload";
import { selectGeminiAspectRatio } from "@/lib/providers/gemini-image-provider";
import { selectOpenAi4kSize } from "@/lib/providers/openai-image-provider";
import {
  hasTriggeredHoneypot,
  isBotDisposableEmailDomain,
  isGibberishBotSignupProfile,
  isRandomGibberishToken
} from "@/lib/security/bot-defense";

const tempDirs: string[] = [];

async function makeTempDir(prefix = "trimproof-v2-") {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((dir) => fs.rm(dir, { recursive: true, force: true })));
});

describe("P0.1 true PDF/X-1a:2001, ICC profiles, fonts, and crop marks", () => {
  it("bundles 3 distinct ICC profiles and generates PDF/X-1a:2001 PostScript pdfmark without %PDF-1.7 rewrite", async () => {
    const hashes = new Set<string>();
    for (const profileId of Object.keys(PRINT_PROFILES) as Array<keyof typeof PRINT_PROFILES>) {
      const iccPath = await locateCmykProfile(profileId);
      expect(iccPath).toBeTruthy();
      const iccBytes = await fs.readFile(iccPath!);
      hashes.add(createHash("sha256").update(iccBytes).digest("hex"));
    }
    expect(hashes.size).toBe(3);

    const outDir = await makeTempDir();
    const iccPath = await locateCmykProfile("GRACoL2013");
    const psPath = await writePdfxDefinition(outDir, "GRACoL2013", iccPath, {
      mediaBox: { x: 0, y: 0, width: 306, height: 198 },
      bleedBox: { x: 18, y: 18, width: 270, height: 162 },
      trim: { x: 27, y: 27, width: 252, height: 144 }
    });
    const ps = await fs.readFile(psPath, "utf8");
    expect(ps).toContain("/GTS_PDFXConformance (PDF/X-1a:2001)");
    expect(ps).toContain("/OutputConditionIdentifier (CGATS21-2-CRPC6)");
    expect(ps).toContain("/TrimBox [27 27 279 171]");
    expect(ps).toContain("/BleedBox [18 18 288 180]");
  });

  it("outputs a real %PDF-1.3 file when Ghostscript is installed", async () => {
    const outDir = await makeTempDir("trimproof-v2-gs-");
    const spec = deriveLayoutSpecFromBrief({
      brief: "Meridian Advisory Group business card navy and brass meridian.example",
      productType: "business_card",
      sides: 2
    });
    const exported = await exportLayoutPdf(spec, { outputDir: outDir });
    const geom = getPageGeometry("business_card");
    const gsResult = await convertToPdfX(
      exported.sourcePdfPath,
      outDir,
      { mediaBox: geom.mediaBox, bleedBox: geom.bleedBox, trim: geom.trim },
      "GRACoL2013"
    );
    if (!gsResult.available) {
      return;
    }
    expect(gsResult.error).toBeUndefined();
    const pdfBytes = await fs.readFile(gsResult.outputPdfPath!);
    const head = pdfBytes.subarray(0, 64).toString("latin1");
    expect(head.startsWith("%PDF-1.3")).toBe(true);
    const fullLatin1 = pdfBytes.toString("latin1");
    expect(fullLatin1).toContain("PDF/X-1a:2001");
    const loaded = await PDFDocument.load(pdfBytes, { updateMetadata: false });
    expect(loaded.getPageCount()).toBe(2);
    expect(loaded.getPage(0).getTrimBox()).toEqual({ x: 27, y: 27, width: 252, height: 144 });
    expect(loaded.getPage(0).getBleedBox()).toEqual({ x: 18, y: 18, width: 270, height: 162 });
  });

  it("ships all 24 static print font faces across 6 font families", async () => {
    expect(PRINT_FONT_FAMILY_IDS).toHaveLength(6);
    for (const familyId of PRINT_FONT_FAMILY_IDS) {
      expect(PRINT_FONT_FAMILIES[familyId].label).toBeTruthy();
      for (const suffix of ["Regular", "Medium", "Bold", "Italic"] as const) {
        const bytes = await loadStaticFontBytes(familyId, suffix);
        expect(bytes.byteLength).toBeGreaterThan(10_000);
      }
    }
  });

  it("uses 100% K for small body copy, disables accentBar by default, and embeds data URIs in standalone SVG masters", async () => {
    const spec = deriveLayoutSpecFromBrief({
      brief: "Kestrel Roasters business card espressobar@kestrel.example",
      productType: "business_card"
    });
    expect(spec.accentBar).toBe(false);
    const smallBlocks = spec.textBlocks.filter((b) => b.fontSize < 12);
    expect(smallBlocks.length).toBeGreaterThan(0);
    for (const block of smallBlocks) {
      expect(block.color.c).toBe(0);
      expect(block.color.m).toBe(0);
      expect(block.color.y).toBe(0);
    }
    const outDir = await makeTempDir();
    const resolved = await resolveLayoutAssets(spec, outDir, {
      cacheDir: path.join(outDir, "cache"),
      watermarkDemoArt: false
    });
    const exported = await exportLayoutPdf(spec, { outputDir: outDir, assets: resolved });
    const svg = await fs.readFile(exported.svgMasterPath, "utf8");
    expect(svg).toContain("data:image/");
    expect(svg).not.toMatch(/href="\/[^"]+"/);
  }, 15_000);
});

describe("P0.2 native 4K provider sizing and pre-resize optical DPI honesty", () => {
  it("selects native 4K aspect ratios for Gemini and aspect-matched 4K dimensions for OpenAI", () => {
    expect(selectGeminiAspectRatio(11.25, 8.75)).toBe("4:3");
    expect(selectGeminiAspectRatio(4.25, 9.25)).toBe("9:16");
    const landscape4k = selectOpenAi4kSize(11.25, 8.75);
    expect(landscape4k.widthPx % 16).toBe(0);
    expect(landscape4k.heightPx % 16).toBe(0);
    expect(landscape4k.widthPx).toBeGreaterThan(landscape4k.heightPx);
    expect(landscape4k.widthPx * landscape4k.heightPx).toBeGreaterThan(6_000_000);
  });

  it("measures raw optical DPI before upscaling uploaded images", async () => {
    const outDir = await makeTempDir();
    const lowResPng = await sharp({
      create: { width: 150, height: 100, channels: 4, background: { r: 24, g: 48, b: 96, alpha: 1 } }
    })
      .png()
      .toBuffer();

    const spec = {
      ...sampleBusinessCardLayout,
      assetSlots: [
        {
          id: "bg-upload",
          kind: "background" as const,
          prompt: "Uploaded art",
          providerHint: "upload" as const,
          sourceUploadId: "11111111-1111-4111-8111-111111111111",
          x: -0.125,
          y: -0.125,
          width: 3.75,
          height: 2.25,
          minimumDpi: 300
        }
      ]
    };

    const resolved = await resolveLayoutAssets(spec, outDir, {
      ownerUserId: "user-123",
      loadUploadedBytes: async () => lowResPng
    });
    expect(resolved).toHaveLength(1);
    expect(resolved[0].sourceWidthPx).toBe(150);
    expect(resolved[0].sourceHeightPx).toBe(100);
    expect(resolved[0].effectiveDpi).toBeLessThan(50);
  });
});

describe("P1.4 client RGB vector + placed DPI inspector & 1-click fixExistingPdf", () => {
  it("flags RGB vector paths in browser PDF inspection and repairs trim-only RGB PDFs into print-ready output", async () => {
    const outDir = await makeTempDir("trimproof-fixer-");
    const doc = await PDFDocument.create();
    const page = doc.addPage([612, 792]); // 8.5 x 11 trim-only, no bleed
    page.drawRectangle({
      x: 36,
      y: 36,
      width: 540,
      height: 720,
      borderWidth: 2
    });
    const rawPdf = await doc.save();

    const inspection = await inspectPdfBytes(rawPdf, "canva-flyer.pdf");
    expect(inspection.ok).toBe(true);
    if (inspection.ok) {
      expect(inspection.hasRgbVectors).toBe(true);
      expect(inspection.issueCount).toBeGreaterThanOrEqual(2);
      expect(inspection.matchedProduct).toBe("flyer");
    }

    const fixed = await fixExistingPdf(rawPdf, {
      outputDir: outDir,
      fileName: "canva-flyer.pdf",
      cropMarks: true,
      bleedMode: "mirror"
    });
    expect(fixed.addedBleed).toBe(true);
    expect(fixed.pageCount).toBe(1);
    expect(fixed.trimWidthIn).toBeCloseTo(8.5);
    expect(fixed.trimHeightIn).toBeCloseTo(11);
    const fixedDoc = await PDFDocument.load(await fs.readFile(fixed.sourcePdfPath));
    expect(fixedDoc.getPage(0).getTrimBox()).toEqual({ x: 27, y: 27, width: 612, height: 792 });
    expect(fixedDoc.getPage(0).getBleedBox()).toEqual({ x: 18, y: 18, width: 630, height: 810 });

    // Oversized 0.25 in native bleed around a 3.5 x 2.0 in card must clip excess bleed instead of shrinking TrimBox scale
    const oversizedDoc = await PDFDocument.create();
    const ovPage = oversizedDoc.addPage([288, 180]); // 4.0 x 2.5 in = 3.5 x 2.0 + 0.25 in bleed/side
    ovPage.setTrimBox(18, 18, 252, 144);
    ovPage.setBleedBox(0, 0, 288, 180);
    ovPage.drawRectangle({ x: 18, y: 18, width: 252, height: 144, borderWidth: 1 });
    const ovOutDir = await makeTempDir("trimproof-fixer-oversized-");
    const fixedOv = await fixExistingPdf(await oversizedDoc.save(), {
      outputDir: ovOutDir,
      fileName: "oversized-bleed-card.pdf",
      targetProductType: "business_card",
      cropMarks: true
    });
    const ovFixedDoc = await PDFDocument.load(await fs.readFile(fixedOv.sourcePdfPath));
    expect(ovFixedDoc.getPage(0).getTrimBox()).toEqual({ x: 27, y: 27, width: 252, height: 144 });
    expect(ovFixedDoc.getPage(0).getBleedBox()).toEqual({ x: 18, y: 18, width: 270, height: 162 });
  });
});

describe("P2.5 QR code, SVG upload sanitization, bot defense, and P2.6 2-sided 9-format suite", () => {
  it("encodes valid ISO 18004 QR matrices with finder patterns and strips active SVG threats", () => {
    const matrix = encodeQrMatrix("https://trimproof.com/share/test-proof");
    expect(matrix.version).toBeGreaterThanOrEqual(2);
    expect(matrix.size).toBe(matrix.version * 4 + 17);
    // Top-left finder core [2..4][2..4] must be all dark modules
    expect(matrix.modules[3][3]).toBe(true);
    expect(matrix.modules[1][1]).toBe(false);

    const safeSvg = sanitizeUploadedSvg(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>`));
    expect(safeSvg.toString("utf8")).toContain("<circle");

    expect(() =>
      sanitizeUploadedSvg(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>`))
    ).toThrow();
    expect(() =>
      sanitizeUploadedSvg(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg"><rect onload="alert(1)"/></svg>`))
    ).toThrow();
  });

  it("detects honeypots, disposable bot domains, and automated gibberish signup profiles without false positives", () => {
    expect(hasTriggeredHoneypot({ websiteUrlHp: "http://spam.example" })).toBe(true);
    expect(hasTriggeredHoneypot({ websiteUrlHp: "" })).toBe(false);
    expect(isBotDisposableEmailDomain("bot@immenseignite.info")).toBe(true);
    expect(isBotDisposableEmailDomain("alex@acmedesign.com")).toBe(false);
    expect(isRandomGibberishToken("xkqvzjmprt")).toBe(true);
    expect(isRandomGibberishToken("designer", true)).toBe(false);
    expect(
      isGibberishBotSignupProfile({
        email: "nospam123@example.org",
        fullName: "qzxvjmkrpt",
        companyName: "wplkjhfdgs",
        role: "zxcvbnmlkj"
      })
    ).toBe(true);
    expect(
      isGibberishBotSignupProfile({
        email: "maya@northstarprint.com",
        fullName: "Maya Lin",
        companyName: "Northstar Print Studio",
        role: "owner"
      })
    ).toBe(false);
  });

  it("supports all 9 commercial formats, asymmetric brochure roll-fold panels, USPS postcard overlays, and 2-page PDFs", async () => {
    expect(PRODUCT_TYPES).toHaveLength(9);
    expect(PRODUCT_PROFILES.rack_card).toMatchObject({ trimWidthIn: 4, trimHeightIn: 9 });
    expect(PRODUCT_PROFILES.door_hanger).toMatchObject({ trimWidthIn: 4.25, trimHeightIn: 11 });
    expect(PRODUCT_PROFILES.eddm_flat).toMatchObject({ trimWidthIn: 9, trimHeightIn: 6.5 });
    expect(TRIFOLD_BROCHURE_PANELS.outside.panels.map((p) => p.widthIn)).toEqual([3.6875, 3.6875, 3.625]);
    expect(TRIFOLD_BROCHURE_PANELS.inside.panels.map((p) => p.widthIn)).toEqual([3.625, 3.6875, 3.6875]);

    const brochure = deriveLayoutSpecFromBrief({ brief: "Harbor Dental tri-fold brochure", productType: "brochure", sides: 2 });
    expect(getLayoutPages(brochure)).toHaveLength(2);
    expect(brochure.backPage?.label).toBe("Inside (3 panels)");

    const eddm = deriveLayoutSpecFromBrief({ brief: "Oakridge Roofing EDDM mailer", productType: "eddm_flat", sides: 2 });
    expect(eddm.backPage?.uspsMailingOverlay).toBe(true);
    const derivedBack = deriveBackPageForSpec(eddm);
    expect(derivedBack.textBlocks.some((b) => b.content.includes("EDDM RETAIL"))).toBe(true);
  });
});
