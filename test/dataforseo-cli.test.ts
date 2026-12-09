import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildBasicAuthHeader,
  buildCommandRequest,
  callDataForSeo,
  parseCliArgs,
  resolveDataForSeoCredentials,
  summarizeResponse
} from "../scripts/dataforseo.mjs";

const tempFiles: string[] = [];

afterEach(() => {
  for (const file of tempFiles.splice(0)) {
    fs.rmSync(file, { force: true });
  }
});

describe("DataForSEO v3 CLI & API client", () => {
  it("resolves credentials from environment variables first", () => {
    const creds = resolveDataForSeoCredentials({
      env: {
        DATAFORSEO_LOGIN: " login@example.com ",
        DATAFORSEO_PASSWORD: " secret-pass "
      }
    });
    expect(creds).toEqual({
      login: "login@example.com",
      password: "secret-pass",
      source: "env"
    });
  });

  it("resolves credentials from JSON file when env vars are absent", () => {
    const tmpFile = path.join(os.tmpdir(), `dfs-creds-${Date.now()}.json`);
    tempFiles.push(tmpFile);
    fs.writeFileSync(tmpFile, JSON.stringify({ login: "file@example.com", password: "pw" }));

    const creds = resolveDataForSeoCredentials({
      env: {},
      credentialsFile: tmpFile
    });
    expect(creds).toEqual({
      login: "file@example.com",
      password: "pw",
      source: tmpFile
    });
  });

  it("throws a clear error when credentials file is missing or incomplete", () => {
    expect(() =>
      resolveDataForSeoCredentials({
        env: {},
        credentialsFile: "/nonexistent/dataforseo-creds.json"
      })
    ).toThrow(/DataForSEO credentials not found/);

    const badFile = path.join(os.tmpdir(), `dfs-bad-${Date.now()}.json`);
    tempFiles.push(badFile);
    fs.writeFileSync(badFile, JSON.stringify({ login: "only-login" }));
    expect(() =>
      resolveDataForSeoCredentials({
        env: {},
        credentialsFile: badFile
      })
    ).toThrow(/must contain non-empty "login" and "password"/);
  });

  it("builds RFC 7617 Basic Auth headers and parses --raw CLI flags", () => {
    expect(buildBasicAuthHeader("user", "pass")).toBe(
      `Basic ${Buffer.from("user:pass", "utf8").toString("base64")}`
    );
    expect(parseCliArgs(["lighthouse", "https://trimproof.com", "mobile", "--raw"])).toEqual({
      command: "lighthouse",
      args: ["https://trimproof.com", "mobile"],
      raw: true
    });
  });

  it("builds valid DataForSEO v3 request specs for all commands", () => {
    expect(buildCommandRequest("account")).toEqual({
      method: "GET",
      path: "/v3/appendix/user_data"
    });
    expect(buildCommandRequest("status")).toEqual({
      method: "GET",
      path: "/v3/appendix/user_data"
    });
    expect(buildCommandRequest("ranked-keywords", ["trimproof.com", "25"])).toMatchObject({
      method: "POST",
      path: "/v3/dataforseo_labs/google/ranked_keywords/live"
    });
    expect(buildCommandRequest("backlinks-summary", ["trimproof.com"])).toMatchObject({
      method: "POST",
      path: "/v3/backlinks/summary/live"
    });
    expect(buildCommandRequest("lighthouse", ["https://trimproof.com", "desktop"]).body?.[0]).toMatchObject({
      url: "https://trimproof.com",
      for_mobile: false
    });
    expect(buildCommandRequest("lighthouse", ["https://trimproof.com", "--desktop"]).body?.[0]).toMatchObject({
      url: "https://trimproof.com",
      for_mobile: false
    });
    expect(buildCommandRequest("lighthouse", ["https://trimproof.com", "--mobile"]).body?.[0]).toMatchObject({
      url: "https://trimproof.com",
      for_mobile: true
    });
    expect(() => buildCommandRequest("lighthouse", ["ftp://bad"])).toThrow(/Usage: lighthouse/);
    expect(() => buildCommandRequest("unknown-cmd")).toThrow(/Unknown command/);
  });

  it("Rejects non-200 HTTP responses and DataForSEO task-level error codes", async () => {
    await expect(
      callDataForSeo(
        { method: "GET", path: "/v3/appendix/user_data" },
        {
          credentials: { login: "u", password: "p" },
          fetchImpl: vi.fn(async () => new Response("Unauthorized", { status: 401 }))
        }
      )
    ).rejects.toThrow(/DataForSEO HTTP 401/);

    await expect(
      callDataForSeo(
        { method: "GET", path: "/v3/appendix/user_data" },
        {
          credentials: { login: "u", password: "p" },
          fetchImpl: vi.fn(async () =>
            new Response(
              JSON.stringify({
                status_code: 20000,
                tasks: [{ status_code: 40501, status_message: "Invalid Field" }]
              }),
              { status: 200 }
            )
          )
        }
      )
    ).rejects.toThrow(/DataForSEO task status 40501/);
  });

  it("summarizes Lighthouse and SERP AI Overview payloads accurately", () => {
    const lhSummary = summarizeResponse("lighthouse", {
      tasks: [
        {
          result: [
            {
              requestedUrl: "https://trimproof.com/",
              finalUrl: "https://trimproof.com/",
              categories: {
                performance: { score: 0.99 },
                accessibility: { score: 1 },
                "best-practices": { score: 1 },
                seo: { score: 1 }
              }
            }
          ]
        }
      ]
    });
    expect(lhSummary.scores).toEqual({
      performance: 99,
      accessibility: 100,
      bestPractices: 100,
      seo: 100
    });

    const serpSummary = summarizeResponse("serp", {
      tasks: [
        {
          result: [
            {
              keyword: "what is bleed in printing",
              se_results_count: 81,
              items: [
                { type: "ai_overview", markdown: "Bleed extends artwork past trim." },
                { type: "organic", rank_group: 1, domain: "trimproof.com", title: "Bleed Guide", url: "https://trimproof.com/tools/what-is-bleed-in-printing" },
                { type: "people_also_ask", items: [{ title: "How much bleed is 1/8 inch?" }] }
              ]
            }
          ]
        }
      ]
    });
    expect(serpSummary.hasAiOverview).toBe(true);
    expect((serpSummary.topOrganic as Array<{ domain?: string }>)[0]?.domain).toBe("trimproof.com");
    expect(serpSummary.peopleAlsoAsk).toEqual(["How much bleed is 1/8 inch?"]);
  });
});
