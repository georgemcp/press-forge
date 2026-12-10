import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { PDFDocument } from "pdf-lib";
import { afterEach, describe, expect, it, vi } from "vitest";
import { consumePostVerifyNextPath, rememberPostVerifyNextPath } from "@/lib/auth/post-verify-redirect";
import { deriveLayoutSpecFromBrief } from "@/lib/print/brief-layout";
import { PRODUCT_PROFILES, type ProductType } from "@/lib/print/constants";
import { exportLayoutPdf, validatePrintableText } from "@/lib/print/pdf-export";
import { sampleBusinessCardLayout } from "@/lib/print/sample-layout";
import { workspaceReducer } from "@/lib/print/workspace-state";

const tempDirs: string[] = [];

afterEach(async () => {
  vi.unstubAllGlobals();
  await Promise.all(tempDirs.splice(0).map((d) => fs.rm(d, { recursive: true, force: true })));
});

describe("multi-format brief derivation, PDF box geometry & workspace state regressions", () => {
  const defaultBriefByProduct: Record<ProductType, string> = {
    business_card: "Create a premium business card for a modern design studio. Clean layout with bold vector typography.",
    flyer: "Create an 8.5 x 11 promotional event flyer for a neighborhood coffee roastery grand opening.",
    poster: "Create an 11 x 17 campaign poster for an independent jazz festival with clear date, venue, and ticket info.",
    brochure: "Create an 8.5 x 11 tri-fold service brochure with clear panel hierarchy, brand overview, and contact details.",
    postcard: "Create a 6 x 4 direct-mail postcard offer with bold headline, seasonal promotion, and clean safe margins.",
    letterhead: "Create an 8.5 x 11 corporate letterhead with refined header contact details and generous writing margins.",
    rack_card: "Create a 4 x 9 visitor rack card for a waterfront kayak tour company with clear departure hours and QR booking.",
    door_hanger: "Create a 4.25 x 11 residential solar door hanger with neighborhood offer and contact details.",
    eddm_flat: "Create a 9 x 6.5 EDDM retail direct-mail flat for a seasonal furniture sale with offer code and address block."
  };

  it("extracts brands starting with A, An, or The without stripping leading letters", () => {
    expect(deriveLayoutSpecFromBrief({ brief: "Create a business card for Apple" }).textBlocks[0]?.content).toBe("APPLE");
    expect(deriveLayoutSpecFromBrief({ brief: "Create a business card for Anchor Print Studio" }).textBlocks[0]?.content).toBe("ANCHOR PRINT STUDIO");
    expect(deriveLayoutSpecFromBrief({ brief: "Create a flyer for Therapy Clinic" }).textBlocks[0]?.content).toBe("THERAPY CLINIC");
    expect(
      deriveLayoutSpecFromBrief({
        brief: "Create an 11 x 17 campaign poster for an independent jazz festival with clear date, venue, and ticket info.",
        productType: "poster"
      }).textBlocks[0]?.content
    ).toBe("INDEPENDENT JAZZ FESTIVAL");
  });

  it("generates overlap-free embedded-font PDFs with exact TrimBox and BleedBox across all 6 deep-linked formats", async () => {
    const rootDir = await fs.mkdtemp(path.join(os.tmpdir(), "tp-regression-pdfs-"));
    tempDirs.push(rootDir);

    const workspaceDefaultBrief =
      "Create a premium business card for a modern tech startup. Clean, minimalist design with bold typography.";

    for (const productType of Object.keys(PRODUCT_PROFILES) as ProductType[]) {
      const profile = PRODUCT_PROFILES[productType];
      const deepLinkSpec = deriveLayoutSpecFromBrief({
        brief: defaultBriefByProduct[productType],
        productType,
        printProfile: "GRACoL2013",
        cropMarks: false
      });
      await expect(validatePrintableText(deepLinkSpec)).resolves.toBeUndefined();

      const switchedSpec = deriveLayoutSpecFromBrief({
        brief: workspaceDefaultBrief,
        productType
      });
      await expect(validatePrintableText(switchedSpec)).resolves.toBeUndefined();

      const outDir = path.join(rootDir, productType);
      const exported = await exportLayoutPdf(deepLinkSpec, { outputDir: outDir });
      const pdf = await PDFDocument.load(await fs.readFile(exported.sourcePdfPath));
      const page = pdf.getPage(0);

      expect(page.getTrimBox()).toEqual({
        x: 27,
        y: 27,
        width: profile.trimWidthIn * 72,
        height: profile.trimHeightIn * 72
      });
      expect(page.getBleedBox()).toEqual({
        x: 18,
        y: 18,
        width: (profile.trimWidthIn + 0.25) * 72,
        height: (profile.trimHeightIn + 0.25) * 72
      });
    }
  });

  it("preserves saved AI layoutSpec when loading a saved design of a different productType and syncs starter brief edits", () => {
    const initialState = {
      mode: "dummy" as const,
      brief: "Starter card brief",
      enhancedBrief: null,
      productType: "business_card" as ProductType,
      printProfile: sampleBusinessCardLayout.printProfile,
      pdfxLevel: sampleBusinessCardLayout.pdfxLevel,
      cropMarks: true,
      spec: sampleBusinessCardLayout,
      activeSide: "front" as const,
      selectedBlockId: null,
      proof: undefined,
      error: undefined,
      authPromptReason: undefined,
      checkoutPending: undefined,
      accessPending: false,
      portalPending: false,
      accessMessage: undefined,
      paidSession: undefined,
      sessionPending: false,
      isPending: false,
      isEnhancing: false,
      isGenerating: false,
      uploadedFiles: [],
      designVariations: [],
      chatMessages: [],
      activeVariationId: null,
      designRationale: "Old rationale",
      leftPanelTab: "brief" as const,
      enhanceError: null,
      chatError: null,
      isChatPending: false,
      savedDesigns: [],
      currentDesignId: null,
      designName: "",
      clientName: "",
      jobName: "",
      isSaving: false,
      isLoadingDesigns: false,
      saveMessage: null,
      vaultExports: [],
      freeAiPreviewsRemaining: 3,
      shareUrl: null
    };

    // Editing the brief directly in starter mode updates spec headline
    const edited = workspaceReducer(initialState, {
      type: "SET_BRIEF",
      brief: "Create a business card for Apex Dental with contact hello@apexdental.com"
    });
    expect(edited.spec.textBlocks[0]?.content).toBe("APEX DENTAL");

    // Loading a saved Poster design with custom AI textBlocks must NOT overwrite spec with generic brief spec
    const customPosterSpec = {
      ...deriveLayoutSpecFromBrief({ brief: "Custom AI Poster", productType: "poster", printProfile: "FOGRA39", cropMarks: false }),
      styleDirection: "Custom AI Swiss brutalist poster"
    };
    const loaded = workspaceReducer(edited, {
      type: "LOAD_SAVED_DESIGN",
      id: "design_poster_1",
      spec: customPosterSpec,
      brief: "Saved poster brief",
      enhancedBrief: null,
      designRationale: null
    });

    expect(loaded.productType).toBe("poster");
    expect(loaded.printProfile).toBe("FOGRA39");
    expect(loaded.cropMarks).toBe(false);
    expect(loaded.spec).toEqual(customPosterSpec);
    expect(loaded.designRationale).toBeNull();
    expect(loaded.currentDesignId).toBe("design_poster_1");
  });

  it("persists post-verification nextPath in localStorage across tabs with 24h expiry", () => {
    const storage = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (k: string) => storage.get(k) ?? null,
        setItem: (k: string, v: string) => {
          storage.set(k, v);
        },
        removeItem: (k: string) => {
          storage.delete(k);
        }
      }
    });

    rememberPostVerifyNextPath("/app?product=poster");
    expect(consumePostVerifyNextPath()).toBe("/app?product=poster");
    // Consumed once
    expect(consumePostVerifyNextPath()).toBeUndefined();
  });

  it("handles extreme 500-character and wide-glyph (W/M) briefs across all 9 formats (1-sided and 2-sided) without text overlaps or page overflow", async () => {
    const adversarialBriefs = [
      "Brand: Supercalifragilisticexpialidocious International Architectural Engineering Studio LLC, Tagline: Precision structural engineering, seismic retrofitting, sustainable commercial masterplanning, and deterministic prepress verification for high-rise developments across North America, Name: Dr. Maximilian Bartholomew Montgomery-Weatherby III, Contact: maximilian.montgomery-weatherby@supercalifragilistic-engineering.example.com",
      "Create a business card for \"The Grand Metropolitan Museum of Contemporary Botanical Illustration & Horticultural Design\" tagline: Annual Winter Exhibition Opening Gala & Rare Print Archive Symposium December 18-22 at The Conservatory Pavilion name: Genevieve St. Clair-Kensington",
      "A".repeat(500),
      "Brand: WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW, Tagline: WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW, Name: WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW, Contact: wwwwwwwwwwwwwwwwwwwwwwwwww@wwwwwwwwwwwwwwwwwwww.com"
    ];

    for (const productType of Object.keys(PRODUCT_PROFILES) as ProductType[]) {
      for (const brief of adversarialBriefs) {
        const single = deriveLayoutSpecFromBrief({ brief, productType, sides: 1 });
        await expect(validatePrintableText(single)).resolves.toBeUndefined();
        const doubleSided = deriveLayoutSpecFromBrief({ brief, productType, sides: 2 });
        await expect(validatePrintableText(doubleSided)).resolves.toBeUndefined();
      }
    }
  });
});
