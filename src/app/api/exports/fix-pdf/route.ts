import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getAccountSessionFromCookies } from "@/lib/auth/account-server";
import {
  claimExportCredit,
  claimSubscriptionExport,
  finalizeExportCredit,
  finalizeSubscriptionExport,
  releaseExportCredit,
  releaseSubscriptionExport,
  type PaidCheckoutSession,
  verifyPaidCheckoutSession
} from "@/lib/billing/paid-session";
import { PRINT_PROFILES, PRODUCT_PROFILES, type PrintProfileId, type ProductType } from "@/lib/print/constants";
import { cleanupStaleProofJobs, deliveryManifestFileName, writeProofDeliveryManifest } from "@/lib/print/delivery-manifest";
import { persistExportToVault } from "@/lib/print/export-vault";
import { fixExistingPdf } from "@/lib/print/pdf-fixer";
import { publicPreflightReport } from "@/lib/print/proof";
import { checkRateLimit, getRequestIp, rateLimitResponse } from "@/lib/security/request";
import { describeServerError } from "@/lib/security/server-error";

export const runtime = "nodejs";

const MAX_UPLOAD_PDF_BYTES = 50 * 1024 * 1024;
const checkoutSessionPattern = /^cs_[A-Za-z0-9_]+$/;

export async function POST(request: Request) {
  const account = await getAccountSessionFromCookies();
  if (!account) {
    return NextResponse.json(
      { error: "Sign in or create a free account before repairing a PDF." },
      { status: 401 }
    );
  }

  const rateLimit = checkRateLimit({
    namespace: "fix-pdf",
    key: `${account.userId}:${getRequestIp(request)}`,
    limit: 16,
    windowMs: 60 * 60 * 1000
  });
  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit, "PDF repair limit reached. Try again later.");
  }

  const formData = await request.formData().catch(() => undefined);
  const file = formData?.get("file");
  if (!(file instanceof File) || file.size <= 0) {
    return NextResponse.json({ error: "Select a PDF file to repair." }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_PDF_BYTES) {
    return NextResponse.json({ error: "PDF file exceeds the 50 MB limit." }, { status: 413 });
  }

  const modeRaw = String(formData?.get("mode") ?? "preview").trim();
  const mode: "dummy" | "advanced" = modeRaw === "export" || modeRaw === "advanced" ? "advanced" : "dummy";
  const printProfileRaw = String(formData?.get("printProfile") ?? "USWebCoatedSWOP").trim();
  const printProfile: PrintProfileId =
    printProfileRaw in PRINT_PROFILES ? (printProfileRaw as PrintProfileId) : "USWebCoatedSWOP";
  const productRaw = String(formData?.get("targetProductType") ?? "").trim();
  const targetProductType: ProductType | undefined =
    productRaw && productRaw in PRODUCT_PROFILES ? (productRaw as ProductType) : undefined;
  const cropMarks = String(formData?.get("cropMarks") ?? "true") !== "false";
  const bleedMode: "mirror" | "extend" = String(formData?.get("bleedMode") ?? "mirror") === "extend" ? "extend" : "mirror";
  const checkoutSessionRaw = String(formData?.get("checkoutSessionId") ?? "").trim();
  const checkoutSessionId = checkoutSessionPattern.test(checkoutSessionRaw) ? checkoutSessionRaw : undefined;

  let paidSession: PaidCheckoutSession | undefined;
  if (mode === "advanced") {
    try {
      paidSession = await verifyPaidCheckoutSession(checkoutSessionId, account);
    } catch (error) {
      console.error("Fix-PDF checkout verification failed", { error: describeServerError(error) });
      return NextResponse.json({ error: "Checkout session could not be verified. Try again later." }, { status: 402 });
    }
    if (!paidSession) {
      return NextResponse.json(
        { error: "Clean PDF/X-1a export requires an active export credit or Pro subscription." },
        { status: 402 }
      );
    }
    if (paidSession.entitlement === "export_credit" && paidSession.consumed) {
      return NextResponse.json({ error: "This export credit has already been used." }, { status: 402 });
    }
  }

  const jobId = randomUUID();
  let claimedExportCredit = false;
  let claimedSubscriptionExport = false;
  let finalizationAttempted = false;

  if (paidSession?.entitlement === "export_credit") {
    try {
      await claimExportCredit(paidSession.id, jobId);
      claimedExportCredit = true;
    } catch (error) {
      console.error("Fix-PDF export credit claim failed", { jobId, error: describeServerError(error) });
      return NextResponse.json({ error: "This export credit could not be claimed. Try again later." }, { status: 402 });
    }
  } else if (paidSession?.entitlement === "subscription") {
    try {
      await claimSubscriptionExport(paidSession, account.userId, jobId);
      claimedSubscriptionExport = true;
    } catch (error) {
      console.error("Fix-PDF subscription claim failed", { jobId, error: describeServerError(error) });
      return NextResponse.json({ error: "This subscription export could not be claimed. Try again later." }, { status: 402 });
    }
  }

  const generatedRoot = process.env.TRIMPROOF_GENERATED_DIR ?? path.join(process.cwd(), ".trimproof-generated");
  const outputDir = path.join(generatedRoot, jobId);

  async function releaseClaimedEntitlement() {
    if (claimedExportCredit && paidSession?.entitlement === "export_credit") {
      await releaseExportCredit(paidSession.id, jobId, finalizationAttempted);
      claimedExportCredit = false;
    }
    if (claimedSubscriptionExport && paidSession?.entitlement === "subscription") {
      await releaseSubscriptionExport(jobId, finalizationAttempted);
      claimedSubscriptionExport = false;
    }
  }

  try {
    await cleanupStaleProofJobs(generatedRoot);
    const inputBytes = new Uint8Array(await file.arrayBuffer());
    const safeFileName = file.name.replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 140) || "uploaded.pdf";
    const fixed = await fixExistingPdf(inputBytes, {
      outputDir,
      fileName: safeFileName,
      targetProductType,
      printProfile,
      cropMarks,
      bleedMode,
      watermarkDemo: mode === "dummy"
    });

    if (mode === "advanced" && fixed.report.status === "passed") {
      await Promise.all([fixed.report.pdfPath, fixed.sourcePdfPath].map((p) => fs.access(p, fs.constants.R_OK)));
    }

    const manifest = await writeProofDeliveryManifest(outputDir, mode, account.userId, fixed.report.status);
    const fileBase = `/api/exports/proof/files/${jobId}`;
    const cleanedReport = publicPreflightReport(fixed.report);

    const result: Record<string, unknown> = {
      jobId,
      mode,
      productionDownloadLocked: !manifest.canDownloadProductionFiles,
      demoArtWatermarked: mode === "dummy",
      report: cleanedReport,
      pageCount: fixed.pageCount,
      trimWidthIn: fixed.trimWidthIn,
      trimHeightIn: fixed.trimHeightIn,
      addedBleed: fixed.addedBleed,
      ...(fixed.previewPath ? { previewUrl: `${fileBase}/${path.basename(fixed.previewPath)}` } : {}),
      ...(fixed.backPreviewPath ? { backPreviewUrl: `${fileBase}/${path.basename(fixed.backPreviewPath)}` } : {}),
      reportUrl: `${fileBase}/${path.basename(fixed.reportPath)}`,
      ...(manifest.canDownloadProductionFiles
        ? {
            downloadUrl: `${fileBase}/${path.basename(fixed.report.pdfPath)}`,
            sourceUrl: `${fileBase}/${path.basename(fixed.sourcePdfPath)}`
          }
        : {})
    };

    if (mode === "advanced" && fixed.report.status !== "passed") {
      await releaseClaimedEntitlement();
      return NextResponse.json(
        {
          ...result,
          error:
            "PDF/X-1a conversion checks did not pass. Production downloads are locked and your export allowance has been restored."
        },
        { status: 422 }
      );
    }

    if (paidSession?.entitlement === "export_credit") {
      finalizationAttempted = true;
      await finalizeExportCredit(paidSession.id, jobId);
    } else if (paidSession?.entitlement === "subscription") {
      finalizationAttempted = true;
      await finalizeSubscriptionExport(jobId);
    }

    if (mode === "advanced" && manifest.canDownloadProductionFiles && paidSession) {
      const vaultId = await persistExportToVault({
        userId: account.userId,
        jobId,
        exportKind: "pdf_fix",
        title: `Fixed PDF/X-1a: ${safeFileName}`,
        productType: fixed.report.productType,
        printProfile,
        entitlementSource: paidSession.entitlement,
        pdfxFilePath: fixed.report.pdfPath,
        sourcePdfFilePath: fixed.sourcePdfPath,
        previewPngFilePath: fixed.previewPath,
        backPreviewPngFilePath: fixed.backPreviewPath,
        reportFilePath: fixed.reportPath,
        report: cleanedReport
      });
      if (vaultId) {
        result.vaultId = vaultId;
      }
    }

    return NextResponse.json(result);
  } catch (error) {
    await fs.rm(path.join(outputDir, deliveryManifestFileName), { force: true }).catch(() => undefined);
    await releaseClaimedEntitlement().catch((releaseError) => {
      console.error("Fix-PDF allowance release failed", { jobId, error: describeServerError(releaseError) });
    });
    console.error("Fix-PDF conversion failed", { jobId, error: describeServerError(error) });
    const clientMsg =
      error instanceof Error &&
      /empty|50 MB|%PDF-|password-encrypted|0 pages|maximum 24 pages|Could not parse PDF/i.test(error.message)
        ? error.message
        : "PDF conversion failed. Provide a valid unencrypted PDF under 50 MB.";
    return NextResponse.json({ error: clientMsg }, { status: 400 });
  }
}
