#!/usr/bin/env node
/**
 * Reusable DataForSEO v3 API connection client & CLI for Trim Proof (trimproof.com).
 *
 * Credentials resolution order (zero secrets stored in git):
 *   1. DATAFORSEO_LOGIN + DATAFORSEO_PASSWORD environment variables
 *   2. DATAFORSEO_CREDENTIALS_FILE (defaults to ~/.config/dataforseo/credentials.json)
 *
 * Usage examples:
 *   node scripts/dataforseo.mjs account
 *   node scripts/dataforseo.mjs ranked-keywords trimproof.com 50
 *   node scripts/dataforseo.mjs backlinks-summary trimproof.com
 *   node scripts/dataforseo.mjs anchors trimproof.com 25
 *   node scripts/dataforseo.mjs instant-page https://trimproof.com
 *   node scripts/dataforseo.mjs search-volume "print ready pdf" "vistaprint bleed"
 *   node scripts/dataforseo.mjs search-intent "print ready pdf" "business card bleed size"
 *   node scripts/dataforseo.mjs keyword-ideas "print ready pdf" "pdf preflight"
 *   node scripts/dataforseo.mjs serp "print ready pdf"
 *   node scripts/dataforseo.mjs lighthouse https://trimproof.com mobile
 */
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const DATAFORSEO_BASE_URL = "https://api.dataforseo.com";
export const DEFAULT_LOCATION_CODE = 2840; // United States
export const DEFAULT_LANGUAGE_CODE = "en";

export function resolveDataForSeoCredentials(options = {}) {
  const env = options.env ?? process.env;
  const envLogin = env.DATAFORSEO_LOGIN?.trim();
  const envPassword = env.DATAFORSEO_PASSWORD?.trim();
  if (envLogin && envPassword) {
    return { login: envLogin, password: envPassword, source: "env" };
  }

  const filePath =
    options.credentialsFile ??
    env.DATAFORSEO_CREDENTIALS_FILE ??
    join(homedir(), ".config", "dataforseo", "credentials.json");

  if (!existsSync(filePath)) {
    throw new Error(
      `DataForSEO credentials not found. Set DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD or create ${filePath} (chmod 600) with {"login":"...","password":"..."}.`
    );
  }

  const parsed = JSON.parse(readFileSync(filePath, "utf8"));
  const login = typeof parsed?.login === "string" ? parsed.login.trim() : "";
  const password = typeof parsed?.password === "string" ? parsed.password.trim() : "";
  if (!login || !password) {
    throw new Error(
      `DataForSEO credentials file at ${filePath} must contain non-empty "login" and "password" fields.`
    );
  }
  return { login, password, source: filePath };
}

export function buildBasicAuthHeader(login, password) {
  if (!login || !password) {
    throw new Error("Both login and password are required for Basic Auth.");
  }
  const encoded = Buffer.from(`${login}:${password}`, "utf8").toString("base64");
  return `Basic ${encoded}`;
}

export function parseCliArgs(argv = []) {
  let raw = false;
  const positional = [];
  for (const arg of argv) {
    if (arg === "--raw") {
      raw = true;
    } else {
      positional.push(arg);
    }
  }
  const [command = "account", ...args] = positional;
  return { command, args, raw };
}

export function buildCommandRequest(command, rawArgs = []) {
  const args = rawArgs.filter((arg) => arg !== "--raw");
  switch (command) {
    case "account":
    case "status":
      return { method: "GET", path: "/v3/appendix/user_data" };

    case "ranked-keywords": {
      const target = args[0];
      if (!target) {
        throw new Error("Usage: ranked-keywords <domain> [limit]");
      }
      const limit = Math.min(Math.max(Number(args[1] ?? 50) || 50, 1), 200);
      return {
        method: "POST",
        path: "/v3/dataforseo_labs/google/ranked_keywords/live",
        body: [
          {
            target,
            location_code: DEFAULT_LOCATION_CODE,
            language_code: DEFAULT_LANGUAGE_CODE,
            limit
          }
        ]
      };
    }

    case "backlinks-summary": {
      const target = args[0];
      if (!target) {
        throw new Error("Usage: backlinks-summary <domain>");
      }
      return {
        method: "POST",
        path: "/v3/backlinks/summary/live",
        body: [
          {
            target,
            include_subdomains: true
          }
        ]
      };
    }

    case "anchors": {
      const target = args[0];
      if (!target) {
        throw new Error("Usage: anchors <domain> [limit]");
      }
      const limit = Math.min(Math.max(Number(args[1] ?? 25) || 25, 1), 100);
      return {
        method: "POST",
        path: "/v3/backlinks/anchors/live",
        body: [
          {
            target,
            include_subdomains: true,
            limit
          }
        ]
      };
    }

    case "instant-page": {
      const url = args[0];
      if (!url || !/^https?:\/\//i.test(url)) {
        throw new Error("Usage: instant-page <https://url>");
      }
      return {
        method: "POST",
        path: "/v3/on_page/instant_pages",
        body: [
          {
            url,
            enable_javascript: false
          }
        ]
      };
    }

    case "keyword-ideas": {
      if (args.length === 0) {
        throw new Error("Usage: keyword-ideas <seed1> [seed2...]");
      }
      return {
        method: "POST",
        path: "/v3/dataforseo_labs/google/keyword_ideas/live",
        body: [
          {
            keywords: args.slice(0, 20),
            location_code: DEFAULT_LOCATION_CODE,
            language_code: DEFAULT_LANGUAGE_CODE,
            include_serp_info: true,
            limit: 60
          }
        ]
      };
    }

    case "search-intent": {
      if (args.length === 0) {
        throw new Error("Usage: search-intent <keyword1> [keyword2...]");
      }
      return {
        method: "POST",
        path: "/v3/dataforseo_labs/google/search_intent/live",
        body: [
          {
            keywords: args.slice(0, 1000),
            language_code: DEFAULT_LANGUAGE_CODE
          }
        ]
      };
    }

    case "search-volume": {
      if (args.length === 0) {
        throw new Error("Usage: search-volume <keyword1> [keyword2...]");
      }
      return {
        method: "POST",
        path: "/v3/keywords_data/google_ads/search_volume/live",
        body: [
          {
            keywords: args.slice(0, 100),
            location_code: DEFAULT_LOCATION_CODE,
            language_code: DEFAULT_LANGUAGE_CODE
          }
        ]
      };
    }

    case "serp": {
      const keyword = args[0];
      if (!keyword) {
        throw new Error("Usage: serp <query>");
      }
      return {
        method: "POST",
        path: "/v3/serp/google/organic/live/advanced",
        body: [
          {
            keyword,
            location_code: DEFAULT_LOCATION_CODE,
            language_code: DEFAULT_LANGUAGE_CODE,
            device: "desktop",
            os: "macos",
            load_async_ai_overview: true
          }
        ]
      };
    }

    case "lighthouse": {
      const url = args.find((a) => !a.startsWith("-"));
      if (!url || !/^https?:\/\//i.test(url)) {
        throw new Error("Usage: lighthouse <https://url> [mobile|desktop|--mobile|--desktop]");
      }
      const modeArg = args.find((a) => a !== url) ?? "mobile";
      const normalizedMode = modeArg.toLowerCase().replace(/^--+/, "");
      if (normalizedMode !== "mobile" && normalizedMode !== "desktop") {
        throw new Error(`Invalid lighthouse mode "${modeArg}". Expected mobile or desktop.`);
      }
      return {
        method: "POST",
        path: "/v3/on_page/lighthouse/live/json",
        body: [
          {
            url,
            for_mobile: normalizedMode !== "desktop",
            categories: ["performance", "accessibility", "best_practices", "seo"]
          }
        ]
      };
    }

    default:
      throw new Error(
        `Unknown command "${command}". Expected one of: account, status, ranked-keywords, backlinks-summary, anchors, instant-page, keyword-ideas, search-intent, search-volume, serp, lighthouse.`
      );
  }
}

export async function callDataForSeo(requestSpec, options = {}) {
  const creds = options.credentials ?? resolveDataForSeoCredentials(options);
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const baseUrl = options.baseUrl ?? DATAFORSEO_BASE_URL;

  const response = await fetchImpl(`${baseUrl}${requestSpec.path}`, {
    method: requestSpec.method,
    headers: {
      Authorization: buildBasicAuthHeader(creds.login, creds.password),
      "Content-Type": "application/json"
    },
    ...(requestSpec.body ? { body: JSON.stringify(requestSpec.body) } : {})
  });

  if (!response.ok) {
    throw new Error(`DataForSEO HTTP ${response.status} on ${requestSpec.path}`);
  }
  const payload = await response.json();
  if (payload?.status_code && payload.status_code !== 20000) {
    throw new Error(`DataForSEO API status ${payload.status_code}: ${payload.status_message ?? "error"}`);
  }
  if (Array.isArray(payload?.tasks)) {
    for (const task of payload.tasks) {
      if (task?.status_code && task.status_code !== 20000) {
        throw new Error(`DataForSEO task status ${task.status_code}: ${task.status_message ?? "task error"}`);
      }
    }
  }
  return payload;
}

export function summarizeResponse(command, payload) {
  const result = payload?.tasks?.[0]?.result?.[0];
  if (command === "account" || command === "status") {
    return {
      status: "connected",
      login: result?.login ?? "verified",
      balanceUsd: result?.money?.balance ?? null
    };
  }
  if (command === "backlinks-summary") {
    return {
      target: result?.target ?? null,
      rank: result?.rank ?? 0,
      backlinks: result?.backlinks ?? 0,
      referringDomains: result?.referring_domains ?? 0,
      referringMainDomains: result?.referring_main_domains ?? 0,
      brokenBacklinks: result?.broken_backlinks ?? 0,
      firstSeen: result?.first_seen ?? null
    };
  }
  if (command === "anchors") {
    const items = result?.items ?? [];
    return items.map((item) => ({
      anchor: item.anchor,
      backlinks: item.backlinks,
      referringDomains: item.referring_domains,
      firstSeen: item.first_seen
    }));
  }
  if (command === "instant-page") {
    const item = result?.items?.[0] ?? {};
    return {
      url: item.url,
      statusCode: item.status_code,
      onpageScore: item.onpage_score,
      title: item.meta?.title,
      description: item.meta?.description,
      canonical: item.meta?.canonical,
      htags: item.meta?.htags,
      contentRate: item.meta?.content?.plain_text_rate,
      plainTextWordCount: item.meta?.content?.plain_text_word_count,
      fleschKincaidReadability: item.meta?.content?.flesch_kincaid_readability_index,
      checks: item.checks
    };
  }
  if (command === "lighthouse") {
    const cats = result?.categories ?? {};
    return {
      requestedUrl: result?.requestedUrl,
      finalUrl: result?.finalUrl,
      scores: {
        performance: Math.round((cats.performance?.score ?? 0) * 100),
        accessibility: Math.round((cats.accessibility?.score ?? 0) * 100),
        bestPractices: Math.round((cats["best-practices"]?.score ?? 0) * 100),
        seo: Math.round((cats.seo?.score ?? 0) * 100)
      }
    };
  }
  if (command === "search-volume") {
    const items = payload?.tasks?.[0]?.result ?? [];
    return items.map((item) => ({
      keyword: item.keyword,
      searchVolume: item.search_volume,
      cpc: item.cpc,
      competition: item.competition
    }));
  }
  if (command === "search-intent") {
    const items = result?.items ?? [];
    return items.map((item) => ({
      keyword: item.keyword,
      mainIntent: item.keyword_intent?.label ?? null,
      probability: item.keyword_intent?.probability ?? null,
      secondaryIntents: (item.secondary_keyword_intents ?? []).map((s) => s.label)
    }));
  }
  if (command === "ranked-keywords" || command === "keyword-ideas") {
    const items = result?.items ?? [];
    return {
      totalCount: result?.total_count ?? items.length,
      items: items.map((entry) => {
        const kwData = entry.keyword_data ?? entry;
        const info = kwData.keyword_info ?? {};
        return {
          keyword: kwData.keyword,
          searchVolume: info.search_volume ?? null,
          cpc: info.cpc ?? null,
          competition: info.competition_level ?? null,
          difficulty: kwData.keyword_properties?.keyword_difficulty ?? null,
          rankAbsolute: entry.ranked_serp_element?.serp_item?.rank_absolute ?? null,
          rankedUrl: entry.ranked_serp_element?.serp_item?.url ?? null
        };
      })
    };
  }
  if (command === "serp") {
    const items = result?.items ?? [];
    const aiOverview = items.find((i) => i.type === "ai_overview");
    return {
      keyword: result?.keyword,
      seResultsCount: result?.se_results_count,
      hasAiOverview: Boolean(aiOverview),
      aiOverviewMarkdown: aiOverview?.markdown?.slice(0, 1200) ?? null,
      topOrganic: items
        .filter((i) => i.type === "organic")
        .slice(0, 10)
        .map((i) => ({
          rank: i.rank_group,
          domain: i.domain,
          title: i.title,
          url: i.url
        })),
      peopleAlsoAsk: items
        .filter((i) => i.type === "people_also_ask")
        .flatMap((i) => (i.items ?? []).map((q) => q.title))
        .filter(Boolean)
    };
  }
  return payload;
}

async function main() {
  const { command, args, raw } = parseCliArgs(process.argv.slice(2));
  const requestSpec = buildCommandRequest(command, args);
  const payload = await callDataForSeo(requestSpec);
  const output = raw ? payload : summarizeResponse(command, payload);
  console.log(JSON.stringify(output, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(`[dataforseo] ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  });
}
