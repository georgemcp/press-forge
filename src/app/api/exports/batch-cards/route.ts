import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";
import { z } from "zod";
import { getAccountSessionFromCookies } from "@/lib/auth/account-server";
import {
  claimSubscriptionExport,
  finalizeSubscriptionExport,
  releaseSubscriptionExport,
  verifyPaidCheckoutSession
} from "@/lib/billing/paid-session";
import { resolveLayoutAssets } from "@/lib/print/assets";
import { cleanupStaleProofJobs, deliveryManifestFileName, writeProofDeliveryManifest } from "@/lib/print/delivery-manifest";
import { persistExportToVault } from "@/lib/print/export-vault";
import { layoutSpecSchema, type LayoutSpec } from "@/lib/print/layout-spec";
import { exportLayoutPdf, validatePrintableText } from "@/lib/print/pdf-export";
import { runPreflight } from "@/lib/print/preflight";
import { renderProofPreview } from "@/lib/print/preview";
import { publicPreflightReport } from "@/lib/print/proof";
import { checkRateLimit, getRequestIp, rateLimitResponse } from "@/lib/security/request";
import { describeServerError } from "@/lib/security/server-error";

export const runtime = "nodejs";

const batchRowSchema = z.object({
  name: z.string().trim().min(1).max(80),
  title: z.string().trim().max(100).optional(),
  email: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(40).optional(),
  qrUrl: z.string().trim().max(400).optional()
});

const batchRequestSchema = z.object({
  spec: layoutSpecSchema,
  rows: z.array(batchRowSchema).min(1).max(25),
  checkoutSessionId: z.string().min(4).max(255).regex(/^cs_[A-Za-z0-9_]+$/)
});

function substituteCardRow(baseSpec: LayoutSpec, row: z.infer<typeof batchRowSchema>): LayoutSpec {
  const contactParts = [row.email, row.phone].filter((v): v is string => Boolean(v && v.trim()));
  const contactLine = contactParts.join("  ·  ");
  const substituteBlocks = (blocks: LayoutSpec["textBlocks"], includeHeadlineFallback: boolean) => {
    const mapped = blocks.map((block) => {
      if (block.id === "name" || block.role === "headline") {
        return { ...block, content: row.name };
      }
      if ((block.id === "tagline" || block.role === "subhead") && row.title) {
        return { ...block, content: row.title };
      }
      if ((block.id === "contact" || block.role === "contact") && contactParts.length > 0) {
        return { ...block, content: contactLine };
      }
      return block;
    });
    if (!includeHeadlineFallback || mapped.some((b) => b.id === "name" || b.role === "headline")) {
      return mapped;
    }
    return mapped.map((b, idx) =>
      idx === 1 ? { ...b, content: `${row.name}${row.title ? ` — ${row.title}` : ""}` } : b
    );
  };

  const finalBlocks = substituteBlocks(baseSpec.textBlocks, true);

  const updateQrSlots = (slots: LayoutSpec["assetSlots"]) =>
    slots.map((s) =>
      s.kind === "qr" && row.qrUrl
        ? { ...s, qrPayload: row.qrUrl, prompt: row.qrUrl }
        : s
    );

  return {
    ...baseSpec,
    textBlocks: finalBlocks,
    assetSlots: updateQrSlots(baseSpec.assetSlots),
    ...(baseSpec.backPage
      ? {
          backPage: {
            ...baseSpec.backPage,
            textBlocks: substituteBlocks(baseSpec.backPage.textBlocks, false),
            assetSlots: updateQrSlots(baseSpec.backPage.assetSlots)
          }
        }
      : {})
  };
}

async function fitRowSpec(candidate: LayoutSpec): Promise<LayoutSpec> {
  let working = candidate;
  for (let step = 0; step < 6; step += 1) {
    try {
      await validatePrintableText(working);
      return working;
    } catch {
      working = {
        ...working,
        textBlocks: working.textBlocks.map((b) =>
          b.fontSize > 6.5 ? { ...b, fontSize: Number((b.fontSize * 0.9).toFixed(1)) } : b
        ),
        ...(working.backPage
          ? {
              backPage: {
                ...working.backPage,
                textBlocks: working.backPage.textBlocks.map((b) =>
                  b.fontSize > 6.5 ? { ...b, fontSize: Number((b.fontSize * 0.9).toFixed(1)) } : b
                )
              }
            }
          : {})
      };
    }
  }
  await validatePrintableText(working);
  return working;
}

export async function POST(request: Request) {
  const account = await getAccountSessionFromCookies();
  if (!account) {
    return NextResponse.json({ error: "Sign in to export batch business cards." }, { status: 401 });
  }

  const rateLimit = checkRateLimit({
    namespace: "batch-cards",
    key: `${account.userId}:${getRequestIp(request)}`,
    limit: 8,
    windowMs: 60 * 60 * 1000
  });
  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit, "Batch export limit reached. Try again later.");
  }

  const parsed = batchRequestSchema.safeParse(await request.json().catch(() => undefined));
  if (!parsed.success) {
    return NextResponse.json({ error: "Provide a valid business card layout and 1-25 CSV team rows." }, { status: 400 });
  }
  if (parsed.data.spec.productType !== "business_card") {
    return NextResponse.json({ error: "CSV batch export is strictly for business_card layouts." }, { status: 400 });
  }

  let paidSession;
  try {
    paidSession = await verifyPaidCheckoutSession(parsed.data.checkoutSessionId, account);
  } catch (error) {
    console.error("Batch cards session verification failed", { error: describeServerError(error) });
    return NextResponse.json({ error: "Pro subscription could not be verified." }, { status: 402 });
  }

  if (!paidSession || paidSession.entitlement !== "subscription") {
    return NextResponse.json(
      { error: "CSV team business-card batching is an active Trim Proof Pro subscription feature." },
      { status: 402 }
    );
  }

  const jobId = randomUUID();
  let claimed = false;
  let finalizationAttempted = false;

  try {
    await claimSubscriptionExport(paidSession, account.userId, jobId);
    claimed = true;
  } catch (error) {
    console.error("Batch cards subscription claim failed", { jobId, error: describeServerError(error) });
    return NextResponse.json({ error: "Pro monthly export allowance could not be claimed." }, { status: 402 });
  }

  const generatedRoot = process.env.TRIMPROOF_GENERATED_DIR ?? path.join(process.cwd(), ".trimproof-generated");
  const outputDir = path.join(generatedRoot, jobId);

  try {
    await cleanupStaleProofJobs(generatedRoot);
    await fs.mkdir(outputDir, { recursive: true });

    // Resolve shared background/logo assets ONCE across the entire team batch!
    const sharedAssets = await resolveLayoutAssets(parsed.data.spec, outputDir, {
      watermarkDemoArt: false,
      allowModelAssets: true,
      ownerUserId: account.userId
    });

    const combinedPdf = await PDFDocument.create();
    combinedPdf.registerFontkit(fontkit);
    combinedPdf.setTitle(`Trim Proof Team Batch Business Cards (${parsed.data.rows.length} members)`);
    combinedPdf.setProducer("Trim Proof deterministic prepress engine");
    combinedPdf.setCreator("Trim Proof");

    for (let i = 0; i < parsed.data.rows.length; i += 1) {
      const rowSpec = await fitRowSpec(substituteCardRow(parsed.data.spec, parsed.data.rows[i]));
      const rowDir = path.join(outputDir, `member-${i + 1}`);
      const exported = await exportLayoutPdf(rowSpec, {
        outputDir: rowDir,
        fileBaseName: `member-${i + 1}`,
        assets: sharedAssets
      });
      const memberDoc = await PDFDocument.load(await fs.readFile(exported.sourcePdfPath));
      const copiedPages = await combinedPdf.copyPages(memberDoc, memberDoc.getPageIndices());
      for (const p of copiedPages) {
        combinedPdf.addPage(p);
      }
      await fs.rm(rowDir, { recursive: true, force: true }).catch(() => undefined);
    }

    const sourcePdfPath = path.join(outputDir, "pressforge-batch-cards.source.pdf");
    await fs.writeFile(sourcePdfPath, await combinedPdf.save({ useObjectStreams: false }));

    const report = await runPreflight(sourcePdfPath, parsed.data.spec, outputDir, sharedAssets);
    const cleanedReport = publicPreflightReport(report);
    const reportPath = path.join(outputDir, "preflight-report.json");
    await fs.writeFile(reportPath, JSON.stringify(cleanedReport, null, 2));
    const previewPath = await renderProofPreview(report.pdfPath, outputDir, false, 1).catch(() => undefined);

    if (report.status !== "passed") {
      if (claimed) {
        await releaseSubscriptionExport(jobId, false);
        claimed = false;
      }
      return NextResponse.json(
        {
          error: "Batch preflight checks did not pass. Your Pro export allowance has been restored.",
          report: cleanedReport
        },
        { status: 422 }
      );
    }

    await fs.access(report.pdfPath, fs.constants.R_OK);
    const manifest = await writeProofDeliveryManifest(outputDir, "advanced", account.userId, report.status);

    finalizationAttempted = true;
    await finalizeSubscriptionExport(jobId);

    const fileBase = `/api/exports/proof/files/${jobId}`;
    const vaultId = await persistExportToVault({
      userId: account.userId,
      jobId,
      exportKind: "batch_csv",
      title: `Team Batch Business Cards (${parsed.data.rows.length} cards)`,
      productType: "business_card",
      printProfile: parsed.data.spec.printProfile,
      entitlementSource: "subscription",
      pdfxFilePath: report.pdfPath,
      sourcePdfFilePath: sourcePdfPath,
      previewPngFilePath: previewPath,
      reportFilePath: reportPath,
      report: cleanedReport,
      layoutSpec: parsed.data.spec
    });

    return NextResponse.json({
      jobId,
      vaultId,
      mode: "advanced",
      memberCount: parsed.data.rows.length,
      pageCount: combinedPdf.getPageCount(),
      productionDownloadLocked: !manifest.canDownloadProductionFiles,
      report: cleanedReport,
      downloadUrl: `${fileBase}/${path.basename(report.pdfPath)}`,
      sourceUrl: `${fileBase}/${path.basename(sourcePdfPath)}`,
      reportUrl: `${fileBase}/${path.basename(reportPath)}`,
      ...(previewPath ? { previewUrl: `${fileBase}/${path.basename(previewPath)}` } : {})
    });
  } catch (error) {
    await fs.rm(path.join(outputDir, deliveryManifestFileName), { force: true }).catch(() => undefined);
    if (claimed) {
      await releaseSubscriptionExport(jobId, finalizationAttempted).catch(() => undefined);
    }
    console.error("Batch cards export failed", { jobId, error: describeServerError(error) });
    return NextResponse.json({ error: "Batch business-card export failed. Check row copy length and try again." }, { status: 500 });
  }
}
