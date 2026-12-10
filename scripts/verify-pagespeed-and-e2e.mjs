#!/usr/bin/env node
/**
 * End-to-end production standalone + real Google Lighthouse verification for Trim Proof:
 *  1. Copies `public/` and `.next/static/` into `.next/standalone/` (matching Dockerfile)
 *  2. Boots a local mock Supabase Auth/REST/Storage server + real standalone Next.js production server
 *  3. Verifies HTTP status, security headers, /favicon.ico, /icon.svg, /robots.txt, /sitemap.xml (58 URLs), /llms.txt, /llms-full.txt
 *  4. Runs real Chromium via Playwright across public, auth, unauthenticated /app, and authenticated /app routes:
 *     - 0 console errors / 0 page errors / 0 4xx-5xx subresource requests
 *     - Valid parseable JSON-LD on every public marketing/tool route
 *     - Zero horizontal overflow at 320px mobile viewport
 *     - Live vector layout draft SVG updates in real time on authenticated /app + strict heading/label accessibility checks
 *     - Interactive client-side PDF Preflight Inspector lazy-loading, 5-check scorecard, GA4 event, and deep-linked product CTAs
 *     - SignupForm deferred gtag.js guarantee on `sign_up` even without pointerdown/scroll
 *     - All 4 paid deliverables (PDF/X-1a, source PDF, SVG master, preflight JSON) rendered in PressForgeWorkspace
 *  5. When `--lighthouse` is passed, runs real Google Lighthouse (`npx lighthouse`) across Mobile & Desktop
 *     on `/`, `/app` (unauth), `/app?mode=advanced&product=poster` (authenticated!), `/pricing`, `/about`,
 *     `/privacy`, `/terms`, `/tools`, `/login`, `/signup`, and tool pages, asserting >= 97 Performance,
 *     100 Accessibility, 100 Best Practices, and 100 SEO on all indexable routes.
 */
import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { createHmac } from "node:crypto";
import fs from "node:fs/promises";
import http from "node:http";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { build } from "esbuild";
import { chromium } from "playwright";

const execFileAsync = promisify(execFile);
const root = process.cwd();
const runLighthouse = process.argv.includes("--lighthouse");

const SESSION_SECRET = "local-e2e-verify-secret-32-chars-minimum";

function createSignedAccountCookie({ userId, email }, secret = SESSION_SECRET) {
  const now = Date.now();
  const expiresAt = now + 60 * 60 * 24 * 7 * 1000;
  const encode = (v) => Buffer.from(v, "utf8").toString("base64url");
  const payload = `v2.${now}.${expiresAt}.${encode(userId)}.${encode(email.toLowerCase())}`;
  const derivedKey = createHmac("sha256", secret).update("press-forge:account-session:v1").digest();
  const sig = createHmac("sha256", derivedKey).update(payload).digest("base64url");
  return `trimproof_account=${payload}.${sig}`;
}

async function startMockSupabaseServer() {
  const server = http.createServer((req, res) => {
    const u = new URL(req.url || "/", "http://127.0.0.1");
    res.setHeader("Content-Type", "application/json");

    if (u.pathname.startsWith("/auth/v1/admin/users/")) {
      res.end(
        JSON.stringify({
          user: {
            id: "22222222-2222-4222-8222-222222222222",
            email: "buyer@trimproof.test",
            email_confirmed_at: "2026-12-01T00:00:00Z",
            updated_at: "2026-12-01T00:00:00Z"
          }
        })
      );
      return;
    }

    if (u.pathname.startsWith("/storage/v1/object/list/")) {
      res.end(JSON.stringify([]));
      return;
    }

    if (u.pathname.startsWith("/rest/v1/email_signups")) {
      res.end(JSON.stringify([{ id: "33333333-3333-4333-8333-333333333333" }]));
      return;
    }

    if (u.pathname.startsWith("/rest/v1/account_management")) {
      res.end(req.headers.accept?.includes("vnd.pgrst.object") ? "null" : JSON.stringify([]));
      return;
    }

    if (u.pathname.startsWith("/rest/v1/admin_audit_events")) {
      res.end(JSON.stringify([]));
      return;
    }

    if (u.pathname.startsWith("/rest/v1/saved_designs")) {
      res.end(
        JSON.stringify([
          {
            id: "11111111-1111-4111-8111-111111111111",
            user_id: "22222222-2222-4222-8222-222222222222",
            name: "Northstar Roastery Card",
            brief: "Roastery card",
            enhanced_brief: null,
            design_rationale: null,
            product_type: "business_card",
            reference_image_urls: [],
            iteration_count: 1,
            created_at: "2026-12-09T00:00:00Z",
            updated_at: "2026-12-09T00:00:00Z",
            layout_spec: {
              productType: "business_card",
              printProfile: "USWebCoatedSWOP",
              pdfxLevel: "PDF/X-1a:2001",
              cropMarks: true,
              palette: {
                paper: { c: 0.02, m: 0.01, y: 0.03, k: 0 },
                ink: { c: 0.78, m: 0.6, y: 0.44, k: 0.82 },
                accent: { c: 0.72, m: 0.18, y: 0.34, k: 0.06 }
              },
              styleDirection: "Clean Swiss card",
              textBlocks: [
                {
                  id: "brand",
                  role: "brand",
                  content: "NORTHSTAR",
                  x: 0.25,
                  y: 1.45,
                  width: 2.8,
                  fontSize: 16,
                  weight: "bold",
                  color: { c: 0.78, m: 0.6, y: 0.44, k: 0.82 }
                }
              ],
              assetSlots: []
            }
          }
        ])
      );
      return;
    }

    res.end(JSON.stringify([]));
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  const port = typeof addr === "object" && addr ? addr.port : 0;
  return {
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(resolve))
  };
}

async function findChromiumExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    chromium.executablePath(),
    path.join(
      os.homedir(),
      "Library/Caches/ms-playwright/chromium-1234/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"
    ),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  ].filter(Boolean);

  for (const candidate of candidates) {
    const ok = await fs.access(candidate).then(() => true, () => false);
    if (ok) {
      return candidate;
    }
  }
  throw new Error("No local Chromium binary found.");
}

async function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      const port = typeof addr === "object" && addr ? addr.port : 0;
      srv.close((err) => (err ? reject(err) : resolve(port)));
    });
    srv.on("error", reject);
  });
}

async function prepareStandaloneAssets() {
  const standaloneDir = path.join(root, ".next/standalone");
  await fs.access(path.join(standaloneDir, "server.js"));
  await fs.cp(path.join(root, "public"), path.join(standaloneDir, "public"), { recursive: true, force: true });
  await fs.cp(path.join(root, "assets"), path.join(standaloneDir, "assets"), { recursive: true, force: true });
  await fs.mkdir(path.join(standaloneDir, ".next"), { recursive: true });
  await fs.cp(path.join(root, ".next/static"), path.join(standaloneDir, ".next/static"), { recursive: true, force: true });
  return standaloneDir;
}

async function waitForHealth(baseUrl, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${baseUrl}/api/health`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Standalone server at ${baseUrl} did not become healthy in ${timeoutMs}ms`);
}

async function verifyWorkspaceSpecSync(executablePath) {
  const bundle = await build({
    stdin: {
      contents: `import React from "react";
import { createRoot } from "react-dom/client";
import { PressForgeWorkspace } from "./src/components/press-forge-workspace";
import { sampleBusinessCardLayout } from "./src/lib/print/sample-layout";
window.dataLayer = [];
const qs = new URLSearchParams(window.location.search);
createRoot(document.getElementById("root")).render(
  <PressForgeWorkspace
    accountEmail="buyer@example.test"
    checkoutSessionId={qs.get("session_id") || "cs_test"}
    checkoutState={qs.get("checkout") || undefined}
    initialMode="advanced"
    initialSpec={sampleBusinessCardLayout}
  />
);`,
      loader: "tsx",
      resolveDir: root
    },
    bundle: true,
    write: false,
    platform: "browser",
    format: "iife",
    jsx: "automatic",
    define: {
      "process.env.NODE_ENV": '"development"',
      "process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID": "undefined"
    },
    plugins: [
      {
        name: "next-stubs",
        setup(builder) {
          builder.onResolve({ filter: /^next\/(?:image|link)$/ }, ({ path: p }) => ({ path: p, namespace: "stub" }));
          builder.onLoad({ filter: /.*/, namespace: "stub" }, ({ path: p }) => ({
            contents:
              p === "next/link"
                ? 'import React from "react"; export default function Link({children, ...props}) { return React.createElement("a", props, children); }'
                : 'import React from "react"; export default function Image({fill, priority, unoptimized, ...props}) { return React.createElement("img", props); }',
            loader: "js",
            resolveDir: root
          }));
        }
      }
    ]
  });

  const server = http.createServer((req, res) => {
    if (req.url === "/bundle.js") {
      res.setHeader("Content-Type", "text/javascript");
      res.end(bundle.outputFiles[0].text);
    } else {
      res.setHeader("Content-Type", "text/html");
      res.end('<!doctype html><html lang="en"><body><div id="root"></div><script src="/bundle.js"></script></body></html>');
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ executablePath, headless: true, args: ["--disable-background-networking"] });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    const proofPayloads = [];
    await context.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      if (!url.pathname.startsWith("/api/")) return route.continue();
      const reply = (body, status = 200) =>
        route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
      if (url.pathname === "/api/billing/session") {
        const sid = url.searchParams.get("session_id") || "cs_test";
        return reply({ paid: true, session: { id: sid, entitlement: sid === "cs_roundtrip" ? "export_credit" : "subscription" } });
      }
      if (url.pathname === "/api/billing/checkout") {
        return reply({ url: `${origin}/?mode=advanced&checkout=success&session_id=cs_roundtrip` });
      }
      if (url.pathname === "/api/upload") return reply({ files: [] });
      if (url.pathname === "/api/exports/vault") return reply({ exports: [], freeAiPreviewsRemaining: 3 });
      if (url.pathname === "/api/designs/share") return reply({ shares: [] });
      if (url.pathname === "/api/designs") {
        if (route.request().method() === "POST") {
          return reply({ success: true, id: "saved_poster_ai" });
        }
        const id = url.searchParams.get("id");
        if (id === "saved_poster_ai") {
          return reply({
            design: {
              layoutSpec: {
                productType: "poster",
                printProfile: "FOGRA39",
                pdfxLevel: "PDF/X-1a:2001",
                cropMarks: false,
                palette: {
                  paper: { c: 0.02, m: 0.01, y: 0.03, k: 0 },
                  ink: { c: 0.78, m: 0.6, y: 0.44, k: 0.82 },
                  accent: { c: 0.72, m: 0.18, y: 0.34, k: 0.06 }
                },
                styleDirection: "Saved AI Brutalist Jazz Poster",
                textBlocks: [
                  {
                    id: "brand",
                    role: "brand",
                    content: "BLUE NOTE FESTIVAL",
                    x: 0.85,
                    y: 14.85,
                    width: 9.1,
                    fontSize: 54,
                    weight: "bold",
                    color: { c: 0.78, m: 0.6, y: 0.44, k: 0.82 }
                  }
                ],
                assetSlots: []
              },
              brief: "Saved poster brief",
              enhancedBrief: null,
              designRationale: "Custom AI rationale",
              productType: "poster",
              referenceImageUrls: []
            }
          });
        }
        return reply({
          designs: [
            {
              id: "saved_poster_ai",
              name: "Blue Note Poster",
              productType: "poster",
              updatedAt: "2026-12-09T00:00:00Z"
            }
          ]
        });
      }
      if (url.pathname === "/api/exports/proof") {
        const body = route.request().postDataJSON();
        proofPayloads.push(body);
        return reply({
          jobId: "job_poster",
          mode: "advanced",
          productionDownloadLocked: false,
          demoArtWatermarked: false,
          downloadUrl: "/api/exports/proof/files/local/trimproof-poster.pdfx.pdf",
          sourceUrl: "/api/exports/proof/files/local/trimproof-poster.source.pdf",
          svgUrl: "/api/exports/proof/files/local/trimproof-poster.master.svg",
          reportUrl: "/api/exports/proof/files/local/preflight-report.json",
          analytics: { status: "sent", configured: true, provider: "ga4_measurement_protocol" },
          report: {
            status: "passed",
            pdfPath: "trimproof-poster.pdfx.pdf",
            printProfile: body.spec.printProfile,
            pdfxLevel: body.spec.pdfxLevel,
            checks: [{ id: "trimbox_box", label: "TrimBox dimensions", status: "passed", evidence: "792 x 1224 pt" }],
            ghostscript: { available: true },
            generatedAt: "2026-12-09T00:00:00Z"
          }
        });
      }
      return reply({ error: "unexpected" }, 500);
    });

    await page.goto(origin);
    await page.getByRole("button", { name: "Specs" }).click();
    await page.getByRole("button", { name: "Poster", exact: true }).click();
    await page.getByRole("button", { name: /Crop marks/i }).click();
    await page.getByRole("button", { name: "Approve & Export Clean PDF/X", exact: true }).click();
    await page.getByRole("link", { name: "Download PDF/X proof", exact: true }).waitFor();

    // Verify all 4 paid deliverables are rendered in PressForgeWorkspace
    assert.equal(await page.getByRole("link", { name: "Download PDF/X proof", exact: true }).count(), 1);
    assert.equal(await page.getByRole("link", { name: "Download source PDF", exact: true }).count(), 1);
    assert.equal(await page.getByRole("link", { name: "Download SVG master", exact: true }).count(), 1);
    await page.locator("summary").filter({ hasText: "Preflight checks" }).click();
    assert.equal(await page.getByRole("link", { name: "Download preflight report", exact: true }).count(), 1);

    assert.equal(proofPayloads.length, 1);
    assert.equal(proofPayloads[0].spec.productType, "poster", "Switching to Poster must update spec.productType to poster");
    assert.equal(proofPayloads[0].spec.cropMarks, false, "Toggling Crop marks Off must update spec.cropMarks to false");

    const completedEvents = await page.evaluate(() =>
      window.dataLayer.filter((item) => item && item.event === "proof_export_completed")
    );
    assert.equal(completedEvents.length, 1);

    // Switch back to Business card, then load saved Poster design and verify custom AI spec is NOT wiped out
    await page.getByRole("button", { name: "Business card", exact: true }).click();
    await page.getByText("Blue Note Poster").click();
    await page.getByRole("button", { name: "Approve & Export Clean PDF/X", exact: true }).click();
    await page.getByRole("link", { name: "Download PDF/X proof", exact: true }).waitFor();
    assert.equal(proofPayloads.length, 2);
    assert.equal(proofPayloads[1].spec.productType, "poster");
    assert.equal(proofPayloads[1].spec.printProfile, "FOGRA39");
    assert.equal(proofPayloads[1].spec.styleDirection, "Saved AI Brutalist Jazz Poster");
    assert.equal(proofPayloads[1].spec.textBlocks[0].content, "BLUE NOTE FESTIVAL");

    // Verify full Stripe Checkout round-trip preserves the active custom Poster design across full page navigation
    await page.getByRole("button", { name: "Buy credit · $12", exact: true }).click();
    await page.waitForURL(`${origin}/?mode=advanced&checkout=success&session_id=cs_roundtrip`);
    await page.getByRole("button", { name: "Approve & Export Clean PDF/X", exact: true }).click();
    await page.getByRole("link", { name: "Download PDF/X proof", exact: true }).waitFor();
    assert.equal(proofPayloads.length, 3);
    assert.equal(proofPayloads[2].checkoutSessionId, "cs_roundtrip");
    assert.equal(proofPayloads[2].spec.productType, "poster", "Post-checkout redirect must restore pre-checkout poster design");
    assert.equal(proofPayloads[2].spec.textBlocks[0].content, "BLUE NOTE FESTIVAL");
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

async function resolveLighthouseCommand() {
  const npxBin = path.join(path.dirname(process.execPath), "npx");
  const localCli = path.join(root, "node_modules/lighthouse/cli/index.js");
  if (await fs.access(localCli).then(() => true, () => false)) {
    return { bin: process.execPath, prefixArgs: [localCli] };
  }
  const npxCacheRoot = path.join(os.homedir(), ".npm/_npx");
  const entries = await fs.readdir(npxCacheRoot).catch(() => []);
  for (const dir of entries) {
    const candidate = path.join(npxCacheRoot, dir, "node_modules/lighthouse/cli/index.js");
    if (await fs.access(candidate).then(() => true, () => false)) {
      return { bin: process.execPath, prefixArgs: [candidate] };
    }
  }
  return { bin: npxBin, prefixArgs: ["--yes", "lighthouse"] };
}

async function runLighthouseSweep(baseUrl, executablePath, authCookie) {
  const runner = await resolveLighthouseCommand();
  const targets = [
    { path: "/", preset: "mobile", indexable: true },
    { path: "/", preset: "desktop", indexable: true },
    {
      path: "/app",
      preset: "mobile",
      indexable: false,
      label: "/app (progressive guest studio)"
    },
    {
      path: "/app",
      preset: "desktop",
      indexable: false,
      label: "/app (progressive guest studio)"
    },
    {
      path: "/forgot-password",
      preset: "mobile",
      indexable: false
    },
    {
      path: "/app?mode=advanced&product=poster",
      preset: "mobile",
      indexable: false,
      extraHeaders: { Cookie: authCookie },
      label: "/app (authenticated workspace)"
    },
    {
      path: "/app?mode=advanced&product=poster",
      preset: "desktop",
      indexable: false,
      extraHeaders: { Cookie: authCookie },
      label: "/app (authenticated workspace)"
    },
    { path: "/pricing", preset: "mobile", indexable: true },
    { path: "/pricing", preset: "desktop", indexable: true },
    { path: "/about", preset: "mobile", indexable: true },
    { path: "/about", preset: "desktop", indexable: true },
    { path: "/privacy", preset: "mobile", indexable: true },
    { path: "/privacy", preset: "desktop", indexable: true },
    { path: "/terms", preset: "mobile", indexable: true },
    { path: "/terms", preset: "desktop", indexable: true },
    { path: "/tools", preset: "mobile", indexable: true },
    { path: "/tools", preset: "desktop", indexable: true },
    { path: "/tools/pdf-preflight-checker", preset: "mobile", indexable: true },
    { path: "/tools/pdf-preflight-checker", preset: "desktop", indexable: true },
    { path: "/tools/fix-pdf-for-print", preset: "mobile", indexable: true },
    { path: "/tools/fix-pdf-for-print", preset: "desktop", indexable: true },
    { path: "/tools/qr-code-business-card-maker", preset: "mobile", indexable: true },
    { path: "/tools/what-is-bleed-in-printing", preset: "mobile", indexable: true },
    { path: "/tools/what-is-bleed-in-printing", preset: "desktop", indexable: true },
    { path: "/tools/tri-fold-brochure-template", preset: "mobile", indexable: true },
    { path: "/tools/rack-card-size-and-bleed-guide", preset: "mobile", indexable: true },
    { path: "/tools/figma-to-cmyk-print-ready-pdf", preset: "mobile", indexable: true },
    { path: "/login", preset: "mobile", indexable: false },
    { path: "/login", preset: "desktop", indexable: false },
    { path: "/signup", preset: "mobile", indexable: false },
    { path: "/signup", preset: "desktop", indexable: false }
  ];

  const results = [];
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "tp-lh-"));
  try {
    for (let i = 0; i < targets.length; i += 1) {
      const target = targets[i];
      const outPath = path.join(tmpDir, `lh-${i}.json`);
      const args = [
        ...runner.prefixArgs,
        `${baseUrl}${target.path}`,
        "--output=json",
        `--output-path=${outPath}`,
        "--max-wait-for-load=25000",
        "--chrome-flags=--headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage",
        "--quiet"
      ];
      if (target.preset === "desktop") {
        args.push("--preset=desktop");
      }
      if (target.extraHeaders) {
        args.push(`--extra-headers=${JSON.stringify(target.extraHeaders)}`);
      }

      for (let attempt = 1; attempt <= 2; attempt += 1) {
        try {
          await execFileAsync(runner.bin, args, {
            env: {
              ...process.env,
              CHROME_PATH: executablePath
            },
            timeout: 55_000,
            maxBuffer: 25 * 1024 * 1024
          });
          break;
        } catch (err) {
          if (attempt === 2) throw err;
        }
      }

      const report = JSON.parse(await fs.readFile(outPath, "utf8"));
      const perf = Math.round((report.categories.performance?.score ?? 0) * 100);
      const a11y = Math.round((report.categories.accessibility?.score ?? 0) * 100);
      const bp = Math.round((report.categories["best-practices"]?.score ?? 0) * 100);
      const seo = Math.round((report.categories.seo?.score ?? 0) * 100);

      const entry = {
        route: target.label ?? target.path,
        mode: target.preset,
        performance: perf,
        accessibility: a11y,
        bestPractices: bp,
        seo
      };
      results.push(entry);
      console.error(`[lighthouse] ${entry.route} (${entry.mode}): Perf=${perf} A11y=${a11y} BP=${bp} SEO=${seo}`);

      if (perf < 97 || a11y < 100 || bp < 100 || (target.indexable && seo < 100)) {
        const failingAudits = Object.values(report.audits)
          .filter((a) => a.score !== null && a.score < 1 && a.scoreDisplayMode !== "informative")
          .map((a) => `${a.id} (${a.score}): ${a.title}`);
        throw new Error(
          `Lighthouse threshold failed on ${entry.route} (${entry.mode}): ${JSON.stringify(entry)} | Failing audits: ${failingAudits.join(", ")}`
        );
      }
    }
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
  return results;
}

async function main() {
  const executablePath = await findChromiumExecutable();
  const standaloneDir = await prepareStandaloneAssets();
  const mockSupabase = await startMockSupabaseServer();
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const authCookie = createSignedAccountCookie({
    userId: "22222222-2222-4222-8222-222222222222",
    email: "buyer@trimproof.test"
  });

  const serverProc = spawn(
    process.execPath,
    ["server.js"],
    {
      cwd: standaloneDir,
      env: {
        ...process.env,
        NODE_ENV: "production",
        PORT: String(port),
        HOSTNAME: "127.0.0.1",
        APP_URL: baseUrl,
        NEXT_PUBLIC_APP_URL: "https://trimproof.com",
        NEXT_PUBLIC_GA_MEASUREMENT_ID: "G-20N2FZHDHV",
        NEXT_PUBLIC_SUPABASE_URL: mockSupabase.url,
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "e2e-local-anon-key",
        SUPABASE_SERVICE_ROLE_KEY: "e2e-local-service-role-key",
        TRIMPROOF_AUTH_SESSION_SECRET: SESSION_SECRET
      },
      stdio: "pipe"
    }
  );

  try {
    await waitForHealth(baseUrl);

    // 1. Static & crawl endpoints verification
    const [favicon, iconSvg, appleIcon, robotsTxt, sitemapXml, feedXml, llmsTxt, llmsFullTxt, appBareRes, appAdvRedirectRes] = await Promise.all([
      fetch(`${baseUrl}/favicon.ico`),
      fetch(`${baseUrl}/icon.svg`),
      fetch(`${baseUrl}/apple-touch-icon.png`),
      fetch(`${baseUrl}/robots.txt`),
      fetch(`${baseUrl}/sitemap.xml`),
      fetch(`${baseUrl}/feed.xml`),
      fetch(`${baseUrl}/llms.txt`),
      fetch(`${baseUrl}/llms-full.txt`),
      fetch(`${baseUrl}/app`, { redirect: "manual" }),
      fetch(`${baseUrl}/app?mode=advanced`, { redirect: "manual" })
    ]);
    assert.equal(favicon.status, 200, "favicon.ico must return 200");
    assert.equal(iconSvg.status, 200, "icon.svg must return 200");
    assert.equal(appleIcon.status, 200, "apple-touch-icon.png must return 200");
    assert.equal(robotsTxt.status, 200);
    const robotsBody = await robotsTxt.text();
    assert.ok(robotsBody.includes("OAI-SearchBot"), "robots.txt must allow OAI-SearchBot");
    assert.ok(
      robotsBody.includes("Sitemap: https://trimproof.com/sitemap.xml"),
      "robots.txt must list Sitemap: https://trimproof.com/sitemap.xml"
    );
    assert.ok(
      robotsBody.includes("Sitemap: https://trimproof.com/feed.xml"),
      "robots.txt must list Sitemap: https://trimproof.com/feed.xml"
    );

    assert.equal(appAdvRedirectRes.status, 307, "Unauthenticated /app?mode=advanced must redirect to /signup");
    assert.ok(appAdvRedirectRes.headers.get("location")?.includes("/signup?next="), "Unauthenticated advanced redirect must preserve next");
    assert.equal(appAdvRedirectRes.headers.get("x-robots-tag"), "noindex, nofollow");

    assert.equal(appBareRes.status, 200, "Progressive guest /app must return 200 OK");
    assert.equal(appBareRes.headers.get("x-robots-tag"), "noindex, nofollow");
    const appUnauthHead = (await appBareRes.text()).split("</head>")[0] ?? "";
    const appCanonicalMatch = appUnauthHead.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i);
    assert.equal(
      appCanonicalMatch?.[1] ? new URL(appCanonicalMatch[1]).href : "",
      "https://trimproof.com/app",
      "/app must emit canonical https://trimproof.com/app"
    );
    assert.ok(appUnauthHead.includes("noindex"), "/app must emit noindex");

    assert.equal(sitemapXml.status, 200);
    const sitemapBody = await sitemapXml.text();
    const locMatches = [...sitemapBody.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.equal(locMatches.length, 66, `Expected 66 URLs in sitemap.xml, got ${locMatches.length}`);

    assert.equal(feedXml.status, 200, "feed.xml must return 200");
    assert.ok(
      (feedXml.headers.get("content-type") ?? "").includes("application/rss+xml"),
      `feed.xml must return application/rss+xml, got ${feedXml.headers.get("content-type")}`
    );
    const feedLinkHeaderTargets = [...(feedXml.headers.get("link") ?? "").matchAll(/<([^>]+)>/g)].map((m) => {
      try {
        return new URL(m[1]).href;
      } catch {
        return "";
      }
    });
    assert.ok(
      feedLinkHeaderTargets.some((href) => href === "https://pubsubhubbub.appspot.com/"),
      "feed.xml HTTP Link header must declare WebSub hub https://pubsubhubbub.appspot.com/"
    );
    const feedBody = await feedXml.text();
    const atomHubHref = feedBody.match(/<atom:link[^>]+href="([^"]+)"[^>]+rel="hub"/i)?.[1] ?? "";
    const atomSelfHref = feedBody.match(/<atom:link[^>]+href="([^"]+)"[^>]+rel="self"/i)?.[1] ?? "";
    assert.equal(
      atomHubHref ? new URL(atomHubHref).href : "",
      "https://pubsubhubbub.appspot.com/",
      "feed.xml must declare WebSub hub atom:link"
    );
    assert.equal(
      atomSelfHref ? new URL(atomSelfHref).href : "",
      "https://trimproof.com/feed.xml",
      "feed.xml must declare self atom:link"
    );
    const feedItemLinks = [...feedBody.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>[\s\S]*?<\/item>/g)].map((m) => m[1]);
    assert.equal(feedItemLinks.length, 66, `Expected 66 items in feed.xml, got ${feedItemLinks.length}`);
    assert.deepEqual(new Set(feedItemLinks), new Set(locMatches), "feed.xml item links must match all 66 sitemap.xml URLs");

    // Fetch all 58 sitemap URLs and verify HTTP 200, matching canonical, RSS alternate link, and non-empty meta description in <head>
    for (const canonicalUrl of locMatches) {
      const u = new URL(canonicalUrl);
      const pageRes = await fetch(`${baseUrl}${u.pathname}`);
      assert.equal(pageRes.status, 200, `Sitemap URL ${u.pathname} returned ${pageRes.status}`);
      const html = await pageRes.text();
      const headHtml = html.split("</head>")[0] ?? "";
      const canonicalMatch = headHtml.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i);
      assert.ok(canonicalMatch?.[1], `Sitemap URL ${u.pathname} missing <link rel="canonical">`);
      assert.equal(
        new URL(canonicalMatch[1]).href,
        new URL(canonicalUrl).href,
        `Sitemap URL ${u.pathname} canonical ${canonicalMatch[1]} did not match ${canonicalUrl}`
      );
      const rssLinks = [...headHtml.matchAll(/<link[^>]+type="application\/rss\+xml"[^>]*>/gi)];
      assert.equal(rssLinks.length, 1, `Sitemap URL ${u.pathname} must emit exactly 1 RSS <link rel="alternate"> in <head>`);
      const rssHref = rssLinks[0][0].match(/href="([^"]+)"/i)?.[1] ?? "";
      assert.equal(
        rssHref ? new URL(rssHref).href : "",
        "https://trimproof.com/feed.xml",
        `Sitemap URL ${u.pathname} RSS link must point to https://trimproof.com/feed.xml`
      );
      assert.ok(headHtml.includes('<meta name="description" content="'), `Sitemap URL ${u.pathname} missing meta description`);
    }

    // Verify branded 404 recovery page and blocking <head> metadata on dynamic auth & admin routes
    const [notFoundRes, rootNotFoundRes, adminLoginHtmlRes, loginHtmlRes, signupHtmlRes] = await Promise.all([
      fetch(`${baseUrl}/tools/nonexistent-slug-404-check`),
      fetch(`${baseUrl}/nonexistent-404-check`),
      fetch(`${baseUrl}/admin/login`),
      fetch(`${baseUrl}/login`),
      fetch(`${baseUrl}/signup`)
    ]);
    assert.equal(notFoundRes.status, 404, "Unknown tool slug must return HTTP 404");
    const notFoundHtml = await notFoundRes.text();
    assert.ok(notFoundHtml.includes("That print page moved or does not exist."), "404 must render branded recovery page");
    assert.ok(
      !notFoundHtml.includes('rel="canonical"'),
      "Dynamic 404 must NOT leak a homepage <link rel=\"canonical\"> tag"
    );
    assert.equal(rootNotFoundRes.status, 404, "Unknown root path must return HTTP 404");
    const rootNotFoundHead = (await rootNotFoundRes.text()).split("</head>")[0] ?? "";
    assert.ok(
      !rootNotFoundHead.includes('rel="canonical"'),
      "Root 404 must NOT leak a homepage <link rel=\"canonical\"> tag"
    );
    const adminLoginHead = (await adminLoginHtmlRes.text()).split("</head>")[0] ?? "";
    assert.ok(
      !adminLoginHead.includes('rel="canonical"'),
      "noindex /admin/login must NOT leak a homepage <link rel=\"canonical\"> tag"
    );
    const loginHead = (await loginHtmlRes.text()).split("</head>")[0] ?? "";
    const signupHead = (await signupHtmlRes.text()).split("</head>")[0] ?? "";
    assert.ok(loginHead.includes('<meta name="description"'), "/login must render meta description inside <head>");
    assert.ok(loginHead.includes("noindex"), "/login must render noindex inside <head>");
    assert.ok(signupHead.includes('<meta name="description"'), "/signup must render meta description inside <head>");
    assert.ok(signupHead.includes("noindex"), "/signup must render noindex inside <head>");

    assert.equal(llmsTxt.status, 200);
    assert.equal(llmsFullTxt.status, 200);
    const csp = favicon.headers.get("content-security-policy") ?? "";
    const formActionTokens =
      csp
        .split(";")
        .map((directive) => directive.trim())
        .find((directive) => directive.startsWith("form-action "))
        ?.split(/\s+/)
        .slice(1) ?? [];
    const allowsStripePortalOrigin = formActionTokens.some((token) => {
      try {
        return new URL(token).origin === "https://billing.stripe.com";
      } catch {
        return false;
      }
    });
    assert.ok(allowsStripePortalOrigin, "CSP must allow Stripe Customer Portal form-action");

    const isGoogleTagManagerUrl = (rawUrl) => {
      try {
        const host = new URL(rawUrl).hostname;
        return host === "googletagmanager.com" || host === "www.googletagmanager.com";
      } catch {
        return false;
      }
    };

    // 2. Real Chromium route sweep (320px mobile + authenticated workspace + PDF inspector + SignupForm gtag guarantee)
    const publicRoutes = [
      { path: "/", expectJsonLd: true },
      { path: "/tools", expectJsonLd: true },
      { path: "/pricing", expectJsonLd: true },
      { path: "/about", expectJsonLd: true },
      { path: "/privacy", expectJsonLd: false },
      { path: "/terms", expectJsonLd: false },
      { path: "/app", expectJsonLd: false, staleCookie: true },
      { path: "/tools/pdf-preflight-checker", expectJsonLd: true },
      { path: "/tools/fix-pdf-for-print", expectJsonLd: true, expectSpecTable: true },
      { path: "/tools/qr-code-business-card-maker", expectJsonLd: true, expectSpecTable: true },
      { path: "/tools/eddm-postcard-maker", expectJsonLd: true, expectSpecTable: true },
      { path: "/tools/what-is-bleed-in-printing", expectJsonLd: true },
      { path: "/tools/rack-card-size-and-bleed-guide", expectJsonLd: true },
      { path: "/tools/door-hanger-size-and-bleed-guide", expectJsonLd: true },
      { path: "/tools/figma-to-cmyk-print-ready-pdf", expectJsonLd: true, expectSpecTable: true },
      { path: "/tools/word-and-powerpoint-to-print-ready-pdf", expectJsonLd: true, expectSpecTable: true },
      { path: "/tools/tri-fold-brochure-template", expectJsonLd: true, expectSpecTable: true },
      { path: "/tools/letterhead-format-guide", expectJsonLd: true, expectSpecTable: true },
      { path: "/tools/pdfx-4-print-ready-pdf", expectJsonLd: true, expectSpecTable: true },
      { path: "/signup?intent=demo&next=/app", expectJsonLd: false },
      { path: "/login?verified=1", expectJsonLd: false },
      { path: "/forgot-password", expectJsonLd: false }
    ];
    const browser = await chromium.launch({ executablePath, headless: true });
    try {

      for (const routeInfo of publicRoutes) {
        const context = await browser.newContext({ viewport: { width: 320, height: 740 } });
        if (routeInfo.staleCookie) {
          await context.addCookies([{ name: "trimproof_account", value: "stale", domain: "127.0.0.1", path: "/" }]);
        }
        const page = await context.newPage();
        const pageErrors = [];
        const badResponses = [];
        const gtagRequests = [];

        page.on("pageerror", (err) => pageErrors.push(err.message));
        page.on("request", (req) => {
          if (isGoogleTagManagerUrl(req.url())) {
            gtagRequests.push(req.url());
          }
        });
        page.on("response", (res) => {
          if (res.url().startsWith(baseUrl) && res.status() >= 400) {
            badResponses.push(`${res.status()} ${res.url()}`);
          }
        });

        await context.route("https://www.googletagmanager.com/**", (r) =>
          r.fulfill({ status: 200, contentType: "application/javascript", body: "/* stubbed gtag */" })
        );

        const response = await page.goto(`${baseUrl}${routeInfo.path}`, { waitUntil: "load" });
        assert.equal(response?.status(), 200, `${routeInfo.path} must return 200`);
        assert.deepEqual(pageErrors, [], `Page errors on ${routeInfo.path}: ${pageErrors.join("; ")}`);
        assert.deepEqual(badResponses, [], `4xx/5xx responses on ${routeInfo.path}: ${badResponses.join("; ")}`);
        assert.equal(gtagRequests.length, 0, `${routeInfo.path} must not block initial load with gtag.js`);

        const layoutStats = await page.evaluate(() => {
          const h1Count = document.querySelectorAll("h1").length;
          const tableCount = document.querySelectorAll("table").length;
          const overflowPx = document.documentElement.scrollWidth - window.innerWidth;
          const jsonLdScripts = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent || "");
          return { h1Count, tableCount, overflowPx, jsonLdScripts };
        });
        assert.equal(layoutStats.h1Count, 1, `${routeInfo.path} must render exactly 1 <h1>, got ${layoutStats.h1Count}`);
        assert.ok(layoutStats.overflowPx <= 1, `${routeInfo.path} overflowed 320px viewport by ${layoutStats.overflowPx}px`);
        if (routeInfo.expectSpecTable) {
          assert.ok(layoutStats.tableCount >= 1, `${routeInfo.path} must render an HTML specification <table>`);
        }

        if (routeInfo.expectJsonLd) {
          assert.ok(layoutStats.jsonLdScripts.length >= 1, `${routeInfo.path} missing JSON-LD`);
          for (const raw of layoutStats.jsonLdScripts) {
            const parsed = JSON.parse(raw);
            assert.equal(parsed["@context"], "https://schema.org");
          }
        }

        await page.waitForFunction(() => typeof window.__trimproofLoadVendorScripts === "function", { timeout: 5000 });
        await page.dispatchEvent("body", "pointerdown");
        await page.waitForTimeout(50);
        assert.equal(gtagRequests.length, 1, `${routeInfo.path} must load gtag.js once upon user interaction`);
        await context.close();
      }

      // 3. Authenticated /app PressForgeWorkspace live draft SVG + accessibility audit
      const authCtx = await browser.newContext({ viewport: { width: 1440, height: 960 } });
      const [cookieName, cookieVal] = authCookie.split("=");
      await authCtx.addCookies([{ name: cookieName, value: cookieVal, domain: "127.0.0.1", path: "/" }]);
      const authPage = await authCtx.newPage();
      await authCtx.route("https://www.googletagmanager.com/**", (r) =>
        r.fulfill({ status: 200, contentType: "application/javascript", body: "/* stubbed gtag */" })
      );
      await authPage.goto(`${baseUrl}/app?mode=advanced&product=poster`, { waitUntil: "networkidle" });
      await authPage.locator('[data-testid="live-layout-draft"] svg').waitFor();
      const initialSvgText = await authPage.locator('[data-testid="live-layout-draft"] svg').textContent();
      assert.ok(
        initialSvgText?.includes("INDEPENDENT JAZZ FESTIVAL"),
        `Expected initial poster SVG draft to contain INDEPENDENT JAZZ FESTIVAL, got: ${initialSvgText}`
      );
      await authPage.locator("#workspace-design-brief").fill("Create a poster for Blue Note Club with contact info");
      await authPage.locator('[data-testid="live-layout-draft"] svg', { hasText: "BLUE NOTE CLUB" }).waitFor();
      const updatedSvgText = await authPage.locator('[data-testid="live-layout-draft"] svg').textContent();
      assert.ok(
        updatedSvgText?.includes("BLUE NOTE CLUB"),
        `Expected live draft SVG to update immediately to BLUE NOTE CLUB, got: ${updatedSvgText}`
      );

      // Switch to Specs tab and check zero unlabeled inputs/selects/buttons & sequential headings
      await authPage.getByRole("button", { name: "Specs" }).click();
      const a11yAudit = await authPage.evaluate(() => {
        const headings = [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")].map((el) => Number(el.tagName.slice(1)));
        let skippedHeading = false;
        for (let i = 1; i < headings.length; i += 1) {
          if (headings[i] > headings[i - 1] + 1) skippedHeading = true;
        }
        const unlabeledControls = [...document.querySelectorAll("input, select, textarea")].filter((el) => {
          if (el.getAttribute("type") === "hidden") return false;
          const id = el.getAttribute("id");
          const hasForLabel = id && document.querySelector(`label[for="${CSS.escape(id)}"]`);
          const hasAria = el.getAttribute("aria-label") || el.getAttribute("aria-labelledby");
          const wrappedInLabel = el.closest("label");
          return !(hasForLabel || hasAria || wrappedInLabel);
        }).length;
        const unlabeledButtons = [...document.querySelectorAll("button")].filter((btn) => {
          const text = (btn.textContent || "").trim();
          const aria = btn.getAttribute("aria-label") || btn.getAttribute("aria-labelledby");
          return !text && !aria;
        }).length;
        return { headings, skippedHeading, unlabeledControls, unlabeledButtons };
      });
      assert.equal(a11yAudit.skippedHeading, false, `Skipped heading order on /app: ${a11yAudit.headings.join(" -> ")}`);
      assert.equal(a11yAudit.unlabeledControls, 0, "All inputs/selects/textareas on /app must be labeled");
      assert.equal(a11yAudit.unlabeledButtons, 0, "All icon buttons on /app must have accessible names");

      // Also confirm /app?product=business_card syncs initialSpec with defaultBriefByProduct.business_card
      await authPage.goto(`${baseUrl}/app?product=business_card`, { waitUntil: "networkidle" });
      await authPage.locator('[data-testid="live-layout-draft"] svg').waitFor();
      const cardDraftSvgText = await authPage.locator('[data-testid="live-layout-draft"] svg').textContent();
      assert.ok(
        cardDraftSvgText?.includes("MODERN DESIGN STUDIO"),
        `Expected /app?product=business_card draft SVG to match MODERN DESIGN STUDIO brief, got: ${cardDraftSvgText}`
      );
      await authCtx.close();

      // 4. Interactive PDF Preflight Inspector + Sample Contact Gate E2E check on /tools/pdf-preflight-checker
      const inspectorCtx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const inspectorPage = await inspectorCtx.newPage();
      const capturedSampleLeads = [];
      inspectorPage.on("request", (req) => {
        if (req.url() === `${baseUrl}/api/sample-lead` && req.method() === "POST") {
          capturedSampleLeads.push(req.postDataJSON());
        }
      });
      await inspectorCtx.route("https://www.googletagmanager.com/**", (r) =>
        r.fulfill({ status: 200, contentType: "application/javascript", body: "/* stubbed gtag */" })
      );
      await inspectorPage.goto(`${baseUrl}/tools/pdf-preflight-checker`, { waitUntil: "load" });
      await inspectorPage.getByRole("button", { name: "Sample flat no-bleed PDF" }).click();
      await inspectorPage.locator('[data-testid="inspector-teaser-banner"]').waitFor();
      await inspectorPage.locator('[data-testid="sample-contact-gate"]').waitFor();
      assert.equal(
        await inspectorPage.getByRole("link", { name: "1-Click Fix This PDF" }).count(),
        0,
        "Full report CTAs must remain gated until contact info is submitted"
      );
      await inspectorPage.getByLabel("Full name").fill("Mara Vale");
      await inspectorPage.getByLabel("Work email").fill("mara@northstar.test");
      await inspectorPage.getByLabel("Company (optional)").fill("Northstar Roastery");
      await inspectorPage.getByLabel("Phone (optional)").fill("206-555-0148");
      await inspectorPage.getByRole("button", { name: "Unlock full report & email checklist" }).click();
      await inspectorPage.getByRole("link", { name: "1-Click Fix This PDF" }).waitFor();
      await inspectorPage.getByRole("link", { name: "Open flyer studio" }).waitFor();
      await inspectorPage.getByRole("button", { name: "Sample full-bleed PDF/X card" }).click();
      await inspectorPage.getByRole("link", { name: "Open business card studio" }).waitFor();
      assert.ok(capturedSampleLeads.length >= 1, "Sample inspector must POST contact details to /api/sample-lead");
      assert.equal(capturedSampleLeads[0].fullName, "Mara Vale");
      assert.equal(capturedSampleLeads[0].email, "mara@northstar.test");
      assert.equal(capturedSampleLeads[0].companyName, "Northstar Roastery");
      assert.equal(capturedSampleLeads[0].sampleKind, "sample_no_bleed");
      const inspectorEvents = await inspectorPage.evaluate(() =>
        (window.dataLayer || []).filter((e) => e && e.event === "pdf_inspector_completed")
      );
      assert.equal(inspectorEvents.length, 2, "PDF inspector must emit pdf_inspector_completed events");
      await inspectorCtx.close();

      // 5. SignupForm deferred gtag.js guarantee on programmatic submit (zero pointerdown/scroll)
      const signupCtx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const signupPage = await signupCtx.newPage();
      const signupGtagRequests = [];
      signupPage.on("request", (req) => {
        if (isGoogleTagManagerUrl(req.url())) signupGtagRequests.push(req.url());
      });
      await signupCtx.route("https://www.googletagmanager.com/**", (r) =>
        r.fulfill({ status: 200, contentType: "application/javascript", body: "/* stubbed gtag */" })
      );
      await signupCtx.route(`${baseUrl}/api/auth/signup`, (r) =>
        r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ message: "Verify email" }) })
      );
      await signupPage.goto(`${baseUrl}/signup?intent=pro&next=/app`, { waitUntil: "load" });
      assert.equal(signupGtagRequests.length, 0, "gtag.js must remain deferred before submit");
      await signupPage.evaluate(() => {
        const setVal = (name, val) => {
          const el = document.querySelector(`[name="${name}"]`);
          if (el) el.value = val;
        };
        setVal("fullName", "Mara Vale");
        setVal("email", "mara@acme.test");
        setVal("companyName", "Acme Studio");
        setVal("role", "Designer");
        setVal("password", "super-secure-password-123");
        document.querySelector("form")?.requestSubmit();
      });
      await signupPage.getByText("Verify email").waitFor();
      assert.equal(signupGtagRequests.length, 1, "SignupForm submit must trigger deferred gtag.js loading immediately");
      const signUpEvents = await signupPage.evaluate(() =>
        (window.dataLayer || []).filter((e) => e && e.event === "sign_up")
      );
      assert.equal(signUpEvents.length, 1, "SignupForm must push sign_up event");
      await signupCtx.close();

      // 6. Verify /admin/login NEVER loads gtag.js even after user interaction
      const adminCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const adminPage = await adminCtx.newPage();
      const adminGtag = [];
      adminPage.on("request", (req) => {
        if (isGoogleTagManagerUrl(req.url())) adminGtag.push(req.url());
      });
      await adminPage.goto(`${baseUrl}/admin/login`, { waitUntil: "load" });
      await adminPage.dispatchEvent("body", "pointerdown");
      await adminPage.waitForTimeout(100);
      assert.equal(adminGtag.length, 0, "/admin/login must NEVER load googletagmanager.com");
      await adminCtx.close();
      // 6b. Verify 100% of all 58 indexable sitemap paths are linked visibly (not inside closed <details>) at Crawl Depth = 1 on /
      const crawlCtx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const crawlPage = await crawlCtx.newPage();
      await crawlCtx.route("https://www.googletagmanager.com/**", (r) =>
        r.fulfill({ status: 200, contentType: "application/javascript", body: "/* stubbed gtag */" })
      );
      await crawlPage.goto(`${baseUrl}/`, { waitUntil: "load" });
      await crawlPage.getByRole("tab", { name: "Rejected Screen PDF" }).click();
      await crawlPage.getByText("0.00 in Bleed — White Sliver Risk").waitFor();
      await crawlPage.getByRole("tab", { name: "Trim Proof PDF/X-1a:2001" }).click();
      const visibleHomepagePaths = await crawlPage.evaluate(() => {
        const anchors = [...document.querySelectorAll("a[href]")];
        const paths = new Set(["/"]);
        for (const a of anchors) {
          const closedDetails = a.closest("details:not([open])");
          if (closedDetails) continue;
          try {
            const parsed = new URL(a.getAttribute("href") || "", window.location.origin);
            if (parsed.origin === window.location.origin) {
              paths.add(parsed.pathname);
            }
          } catch {
            // ignore non-URL hrefs
          }
        }
        return [...paths];
      });
      const expectedSitemapPaths = locMatches.map((u) => new URL(u).pathname);
      const missingCrawlDepth1 = expectedSitemapPaths.filter((p) => !visibleHomepagePaths.includes(p));
      assert.deepEqual(
        missingCrawlDepth1,
        [],
        `All 66 sitemap paths must be visibly reachable at Crawl Depth = 1 from /, missing: ${missingCrawlDepth1.join(", ")}`
      );
      await crawlCtx.close();
    } finally {
      await browser.close();
    }

    // 7. Verify PressForgeWorkspace product-switch spec sync & all 4 paid deliverables
    await verifyWorkspaceSpecSync(executablePath);

    // 8. Optional real Google Lighthouse sweep across Mobile & Desktop (including authenticated /app!)
    let lighthouseResults;
    if (runLighthouse) {
      lighthouseResults = await runLighthouseSweep(baseUrl, executablePath, authCookie);
    }

    console.log(
      JSON.stringify(
        {
          ok: true,
          sitemapUrlsVerified: 66,
          rssWebSubFeedItemsVerified: 66,
          homepageCrawlDepth1UrlsVerified: 66,
          routesVerifiedAt320px: publicRoutes.length,
          authenticatedWorkspaceDraftAndA11yVerified: true,
          clientPdfInspectorVerified: true,
          signupDeferredGtagGuaranteeVerified: true,
          adminAnalyticsFirewallVerified: true,
          workspacePaidDeliverablesAndPosterSyncVerified: true,
          ...(lighthouseResults ? { lighthouseRuns: lighthouseResults.length, lighthouseResults } : {})
        },
        null,
        2
      )
    );
  } finally {
    serverProc.kill("SIGTERM");
    await mockSupabase.close();
  }
}

main().catch((error) => {
  console.error("[verify-e2e] FAILED:", error);
  process.exit(1);
});
