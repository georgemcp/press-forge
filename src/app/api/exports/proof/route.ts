import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAccountSessionFromCookies } from "@/lib/auth/account-server";
import { sanitizeValidationIssues } from "@/lib/security/validation-issues";
import { sendServerAnalyticsEvent } from "@/lib/analytics/server-events";
import { PRODUCT_PROFILES } from "@/lib/print/constants";
import {
  checkFreeAiPreviewAllowance,
  persistExportToVault,
  verifyEligibleFreeCopyReexport
} from "@/lib/print/export-vault";
import { generateProof, publicPreflightReport } from "@/lib/print/proof";
import { cleanupStaleProofJobs, deliveryManifestFileName, writeProofDeliveryManifest } from "@/lib/print/delivery-manifest";
import { layoutSpecSchema } from "@/lib/print/layout-spec";
import { sampleBusinessCardLayout } from "@/lib/print/sample-layout";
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
import { checkRateLimit, getRequestIp, rateLimitResponse } from "@/lib/security/request";
import { describeServerError } from "@/lib/security/server-error";

export const runtime = "nodejs";

const proofRequestSchema = z.object({
  spec: layoutSpecSchema.optional(),
  brief: z.string().max(6000).optional(),
  mode: z.enum(["dummy", "advanced"]).optional(),
  previewWithAi: z.boolean().optional(),
  savedDesignId: z.string().uuid().optional(),
  reexportVaultId: z.string().uuid().optional(),
  title: z.string().max(160).optional(),
  checkoutSessionId: z.string().min(4).max(255).regex(/^cs_[A-Za-z0-9_]+$/).optional(),
  analytics: z
    .object({
      gaClientId: z.string().max(120).optional(),
      gaSessionId: z.string().max(120).optional(),
      pagePath: z.string().max(240).optional(),
      trafficSource: z.string().max(80).optional()
    })
    .optional()
});

export async function POST(request: Request) {
  const account = await getAccountSessionFromCookies();
  if (!account) {
    return NextResponse.json(
      { error: "Create an account before generating a Trim Proof demo or export." },
      { status: 401 }
    );
  }

  const rateLimit = checkRateLimit({
    namespace: "proof-export",
    key: `${account.userId}:${getRequestIp(request)}`,
    limit: 20,
    windowMs: 60 * 60 * 1000
  });
  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit, "Proof generation limit reached. Try again later.");
  }

  const parsedRequest = proofRequestSchema.safeParse(await request.json().catch(() => undefined));
  if (!parsedRequest.success) {
    return NextResponse.json(
      {
        error: "Proof request failed validation.",
        issues: sanitizeValidationIssues(parsedRequest.error.issues)
      },
      { status: 400 }
    );
  }
  const payload = parsedRequest.data;
  const spec = payload.spec ?? layoutSpecSchema.parse(sampleBusinessCardLayout);

  const mode = payload.mode === "advanced" ? "advanced" : "dummy";
  let paidSession: PaidCheckoutSession | undefined;
  let freeReexportEligibility: { parentVaultId: string; expiresAt: string } | undefined;

  if (mode === "advanced") {
    if (!payload.checkoutSessionId && (payload.reexportVaultId || payload.savedDesignId)) {
      freeReexportEligibility = await verifyEligibleFreeCopyReexport({
        userId: account.userId,
        reexportVaultId: payload.reexportVaultId,
        savedDesignId: payload.savedDesignId,
        nextSpec: spec
      });
    }

    if (!freeReexportEligibility) {
      try {
        paidSession = await verifyPaidCheckoutSession(payload.checkoutSessionId, account);
      } catch (error) {
        console.error("Proof export checkout verification failed", {
          error: describeServerError(error)
        });
        return NextResponse.json(
          {
            error: "Checkout session could not be verified. Try again later."
          },
          { status: 402 }
        );
      }

      if (!paidSession) {
        return NextResponse.json(
          { error: "Advanced PDF/X export requires a paid checkout session." },
          { status: 402 }
        );
      }
      if (paidSession.entitlement === "export_credit" && paidSession.consumed) {
        return NextResponse.json({ error: "This export credit has already been used." }, { status: 402 });
      }
    }
  }

  let allowModelAssets = mode === "advanced";
  let freeAiPreviewsRemaining: number | undefined;
  if (mode === "dummy" && payload.previewWithAi === true) {
    const allowance = await checkFreeAiPreviewAllowance(account.userId, spec, false);
    allowModelAssets = allowance.allowed;
    freeAiPreviewsRemaining = allowance.remaining;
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
      console.error("Proof export credit claim failed", {
        jobId,
        error: describeServerError(error)
      });
      return NextResponse.json(
        {
          error: "This export credit could not be claimed. Try again later."
        },
        { status: 402 }
      );
    }
  } else if (paidSession?.entitlement === "subscription") {
    try {
      await claimSubscriptionExport(paidSession, account.userId, jobId);
      claimedSubscriptionExport = true;
    } catch (error) {
      console.error("Proof export subscription claim failed", {
        jobId,
        error: describeServerError(error)
      });
      return NextResponse.json(
        {
          error: "This subscription export could not be claimed. Try again later."
        },
        { status: 402 }
      );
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
    const proof = await generateProof(spec, outputDir, {
      watermarkDemoArt: mode === "dummy",
      allowModelAssets,
      ownerUserId: account.userId
    });
    if (mode === "advanced" && proof.report.status === "passed") {
      // Do not spend an allowance unless each promised production artifact is readable.
      await Promise.all(
        [proof.report.pdfPath, proof.sourcePdfPath, proof.svgMasterPath].map((filePath) =>
          fs.access(filePath, fs.constants.R_OK)
        )
      );
    }
    const manifest = await writeProofDeliveryManifest(outputDir, mode, account.userId, proof.report.status);
    const fileBase = `/api/exports/proof/files/${jobId}`;
    const productionUrls = manifest.canDownloadProductionFiles
      ? {
          downloadUrl: `${fileBase}/${path.basename(proof.report.pdfPath)}`,
          sourceUrl: `${fileBase}/${path.basename(proof.sourcePdfPath)}`,
          svgUrl: `${fileBase}/${path.basename(proof.svgMasterPath)}`
        }
      : {};
    const cleanedReport = publicPreflightReport(proof.report);
    const result: Record<string, unknown> = {
      jobId,
      mode,
      productionDownloadLocked: !manifest.canDownloadProductionFiles,
      report: cleanedReport,
      demoArtWatermarked: mode === "dummy",
      previewUrl: `${fileBase}/${path.basename(proof.previewPath)}`,
      ...(proof.backPreviewPath ? { backPreviewUrl: `${fileBase}/${path.basename(proof.backPreviewPath)}` } : {}),
      ...(freeAiPreviewsRemaining !== undefined ? { freeAiPreviewsRemaining } : {}),
      ...productionUrls,
      reportUrl: `${fileBase}/${path.basename(proof.reportPath)}`,
      assetUrls: proof.assets.map((asset) => ({
        slotId: asset.slotId,
        provider: asset.provider,
        url: `${fileBase}/${path.basename(asset.filePath)}`,
        previewUrl: `${fileBase}/${path.basename(asset.previewPath)}`,
        effectiveDpi: asset.effectiveDpi
      }))
    };

    if (mode === "advanced" && proof.report.status !== "passed") {
      await releaseClaimedEntitlement();
      return NextResponse.json(
        {
          ...result,
          error:
            "Print checks did not pass. Production downloads are locked and your export allowance has been restored. Review the preflight checks before trying again."
        },
        { status: 422 }
      );
    }

    // Prepare delivery before spending the allowance, and emit completion only after finalization.
    if (paidSession?.entitlement === "export_credit") {
      finalizationAttempted = true;
      await finalizeExportCredit(paidSession.id, jobId);
    } else if (paidSession?.entitlement === "subscription") {
      finalizationAttempted = true;
      await finalizeSubscriptionExport(jobId);
    }

    // Persist clean paid export (or 14-day free copy re-export) in private Supabase Export Vault (best-effort)
    if (mode === "advanced" && manifest.canDownloadProductionFiles) {
      const vaultId = await persistExportToVault({
        userId: account.userId,
        jobId,
        savedDesignId: payload.savedDesignId ?? null,
        exportKind: "studio",
        title:
          payload.title?.trim() ||
          `${spec.textBlocks[0]?.content?.slice(0, 42) || PRODUCT_PROFILES[spec.productType].label} (${PRODUCT_PROFILES[spec.productType].label})`,
        productType: spec.productType,
        printProfile: spec.printProfile,
        entitlementSource: freeReexportEligibility
          ? "free_reexport"
          : paidSession?.entitlement ?? "export_credit",
        parentVaultId: freeReexportEligibility?.parentVaultId ?? null,
        freeReexportExpiresAt: freeReexportEligibility?.expiresAt,
        pdfxFilePath: proof.report.pdfPath,
        sourcePdfFilePath: proof.sourcePdfPath,
        svgMasterFilePath: proof.svgMasterPath,
        previewPngFilePath: proof.previewPath,
        backPreviewPngFilePath: proof.backPreviewPath,
        reportFilePath: proof.reportPath,
        report: cleanedReport,
        layoutSpec: spec
      });
      if (vaultId) {
        result.vaultId = vaultId;
      }
      if (freeReexportEligibility) {
        result.usedFreeCopyReexport = true;
      }
    }

    const response = NextResponse.json(result);

    try {
      const analytics = await sendServerAnalyticsEvent({
        name: "proof_export_completed",
        clientId: payload.analytics?.gaClientId,
        params: {
          mode,
          product_type: spec.productType,
          report_status: proof.report.status,
          print_profile: proof.report.printProfile,
          pdfx_level: proof.report.pdfxLevel,
          asset_provider: proof.assets[0]?.provider,
          production_download_locked: !manifest.canDownloadProductionFiles,
          entitlement: freeReexportEligibility
            ? "free_reexport"
            : paidSession?.entitlement ?? "dummy",
          page_path: payload.analytics?.pagePath,
          traffic_origin: payload.analytics?.trafficSource,
          session_id: numericSessionId(payload.analytics?.gaSessionId)
        }
      }).catch(() => ({
        status: "failed" as const,
        configured: true,
        provider: "ga4_measurement_protocol" as const,
        reason: "Server analytics request failed."
      }));
      if (analytics.status === "failed") {
        console.error("Trim Proof server analytics event failed", {
          event: "proof_export_completed",
          provider: analytics.provider,
          reason: analytics.reason
        });
      }
      return NextResponse.json({ ...result, analytics });
    } catch {
      return response;
    }
  } catch (error) {
    await fs.rm(path.join(outputDir, deliveryManifestFileName), { force: true }).catch((cleanupError) => {
      console.error("Proof delivery manifest cleanup failed", { jobId, error: describeServerError(cleanupError) });
    });
    try {
      await releaseClaimedEntitlement();
    } catch (releaseError) {
      console.error("Proof export allowance release failed", { jobId, error: describeServerError(releaseError) });
      return NextResponse.json(
        {
          error: "Proof generation failed and the export allowance could not be restored. Contact support before retrying.",
          jobId
        },
        { status: 500 }
      );
    }
    console.error("Proof export generation failed", {
      jobId,
      error: describeServerError(error)
    });
    return NextResponse.json(
      {
        error: "Proof generation failed. Try again later."
      },
      { status: 500 }
    );
  }
}

function numericSessionId(value?: string) {
  const sessionId = Number(value);
  return Number.isFinite(sessionId) && sessionId > 0 ? sessionId : undefined;
}
