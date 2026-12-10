import { Worker } from "bullmq";
import { writeProofDeliveryManifest } from "@/lib/print/delivery-manifest";
import { layoutSpecSchema } from "@/lib/print/layout-spec";
import { generateProof } from "@/lib/print/proof";
import { describeServerError } from "@/lib/security/server-error";
import {
  createWorkerProofOutputDir,
  startWorkerProofRetention,
  workerGeneratedProofRoot
} from "./runtime";

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  console.error("REDIS_URL is required to start the Trim Proof worker.");
  process.exit(1);
}

const parsedRedisUrl = new URL(redisUrl);
const connection = {
  host: parsedRedisUrl.hostname,
  port: Number(parsedRedisUrl.port || 6379),
  username: parsedRedisUrl.username || undefined,
  password: parsedRedisUrl.password || undefined,
  db: parsedRedisUrl.pathname ? Number(parsedRedisUrl.pathname.slice(1) || 0) : 0,
  maxRetriesPerRequest: null
};

const generatedRoot = workerGeneratedProofRoot();

try {
  await startWorkerProofRetention(generatedRoot, (error) => {
    console.error(`Trim Proof worker proof cleanup failed: ${describeServerError(error)}`);
  });
} catch (error) {
  console.error(`Trim Proof worker startup cleanup failed: ${describeServerError(error)}`);
  process.exit(1);
}

const worker = new Worker(
  "trimproof-exports",
  async (job) => {
    const spec = layoutSpecSchema.parse(job.data.spec);
    const mode = job.data.mode === "dummy" ? "dummy" : "advanced";
    const ownerUserId = typeof job.data.ownerUserId === "string" ? job.data.ownerUserId : undefined;
    const outputDir = createWorkerProofOutputDir(generatedRoot);
    const proof = await generateProof(spec, outputDir, {
      watermarkDemoArt: mode === "dummy",
      allowModelAssets: mode === "advanced",
      ownerUserId
    });
    if (ownerUserId) {
      await writeProofDeliveryManifest(outputDir, mode, ownerUserId, proof.report.status);
    }
    if (proof.report.status === "failed") {
      throw new Error(`Preflight failed for job ${job.id}`);
    }
    return {
      outputDir,
      report: proof.report,
      pdfPath: proof.report.pdfPath
    };
  },
  { connection }
);

worker.on("completed", (job) => {
  console.info(`Trim Proof export job ${job.id} completed.`);
});

worker.on("failed", (job, error) => {
  console.error(`Trim Proof export job ${job?.id ?? "unknown"} failed: ${describeServerError(error)}`);
});
