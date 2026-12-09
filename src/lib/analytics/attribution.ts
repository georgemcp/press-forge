export interface AnalyticsAttribution {
  gaClientId?: string;
  gaSessionId?: string;
  pagePath?: string;
  trafficSource?: string;
}

const ALLOWED_QUERY_KEYS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "intent",
  "mode",
  "product",
  "ref"
]);

const FIRST_TOUCH_STORAGE_KEY = "trimproof_first_touch_ref";

const NON_REFERRAL_HOSTS = [
  "trimproof.com",
  "stripe.com",
  "supabase.co"
];

const NON_ORGANIC_GOOGLE_SUBDOMAINS = new Set([
  "mail.google.com",
  "docs.google.com",
  "drive.google.com",
  "calendar.google.com",
  "ads.google.com",
  "analytics.google.com",
  "search.google.com",
  "tagassistant.google.com"
]);

function matchesDomainOrSubdomain(host: string, rootDomain: string) {
  return host === rootDomain || host.endsWith(`.${rootDomain}`);
}

export function isAdminAnalyticsBlockedPath(pathname?: string | null): boolean {
  if (!pathname) {
    return false;
  }
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

export function classifyReferrerSource(referrer?: string | null): string | undefined {
  if (!referrer) {
    return undefined;
  }
  let host: string;
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {
    return undefined;
  }
  if (!host || NON_REFERRAL_HOSTS.some((domain) => matchesDomainOrSubdomain(host, domain))) {
    return undefined;
  }
  if (matchesDomainOrSubdomain(host, "chatgpt.com") || matchesDomainOrSubdomain(host, "openai.com")) return "chatgpt.com";
  if (matchesDomainOrSubdomain(host, "perplexity.ai")) return "perplexity.ai";
  if (matchesDomainOrSubdomain(host, "claude.ai") || matchesDomainOrSubdomain(host, "anthropic.com")) return "claude.ai";
  if (host === "gemini.google.com") return "gemini.google.com";
  if (host === "copilot.microsoft.com") return "copilot.microsoft.com";
  if (NON_ORGANIC_GOOGLE_SUBDOMAINS.has(host)) return host;
  if (/^(?:www\.)?google\.[a-z.]{2,6}$/.test(host)) return "google_organic";
  if (matchesDomainOrSubdomain(host, "bing.com")) return "bing_organic";
  if (matchesDomainOrSubdomain(host, "duckduckgo.com")) return "duckduckgo_organic";
  return host.slice(0, 64);
}

/**
 * Scrubs emails, tokens, and Stripe session IDs from browser paths while
 * preserving real marketing/product query params without inventing fake URLs.
 */
export function sanitizeAnalyticsPath(pathname?: string | null, search?: string | null): string | undefined {
  if (!pathname || isAdminAnalyticsBlockedPath(pathname)) {
    return undefined;
  }
  const cleanSearch = new URLSearchParams();
  if (search) {
    const incoming = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
    for (const [key, rawVal] of incoming.entries()) {
      const normalizedKey = key.trim();
      const val = rawVal.trim();
      if (!val || val.includes("@")) {
        continue;
      }
      if (normalizedKey === "checkout" && (val === "success" || val === "cancelled")) {
        cleanSearch.set("checkout", val);
        continue;
      }
      if (ALLOWED_QUERY_KEYS.has(normalizedKey)) {
        cleanSearch.set(normalizedKey, val.slice(0, 80));
      }
    }
  }
  const qs = cleanSearch.toString();
  return `${pathname}${qs ? `?${qs}` : ""}`.slice(0, 240);
}

export function rememberFirstTouchSource(): string | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }
  try {
    const existing = window.sessionStorage.getItem(FIRST_TOUCH_STORAGE_KEY);
    if (existing) {
      return existing;
    }
    const detected = classifyReferrerSource(typeof document !== "undefined" ? document.referrer : undefined);
    if (detected) {
      window.sessionStorage.setItem(FIRST_TOUCH_STORAGE_KEY, detected);
      return detected;
    }
  } catch {
    // sessionStorage can throw in restricted contexts; fail open cleanly.
  }
  return undefined;
}

function getCookieValue(name: string) {
  if (typeof document === "undefined") {
    return undefined;
  }
  return document.cookie
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}

export function parseGaClientId(cookieValue?: string) {
  if (!cookieValue) {
    return undefined;
  }
  let decoded = cookieValue;
  try {
    decoded = decodeURIComponent(cookieValue);
  } catch {
    // Keep raw value if malformed URI escape
  }
  const parts = decoded.split(".");
  if (parts.length < 4) {
    return undefined;
  }
  return `${parts.at(-2)}.${parts.at(-1)}`;
}

export function parseGaSessionId(cookieValue?: string) {
  if (!cookieValue) {
    return undefined;
  }
  let decoded = cookieValue;
  try {
    decoded = decodeURIComponent(cookieValue);
  } catch {
    // Keep raw value if malformed URI escape
  }
  const oldFormat = decoded.match(/^GS\d+\.\d+\.(\d+)\./);
  if (oldFormat?.[1]) {
    return oldFormat[1];
  }
  const newFormat = decoded.match(/[.$]s(\d+)/);
  return newFormat?.[1];
}

export function getAnalyticsAttribution(): AnalyticsAttribution | undefined {
  if (typeof window !== "undefined" && isAdminAnalyticsBlockedPath(window.location?.pathname)) {
    return undefined;
  }
  const gaClientId = parseGaClientId(getCookieValue("_ga"));
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.replace(/^G-/, "");
  const gaSessionId = measurementId ? parseGaSessionId(getCookieValue(`_ga_${measurementId}`)) : undefined;
  const trafficSource = rememberFirstTouchSource();
  const pagePath =
    typeof window === "undefined"
      ? undefined
      : sanitizeAnalyticsPath(window.location.pathname, window.location.search);

  if (!gaClientId && !gaSessionId && !pagePath && !trafficSource) {
    return undefined;
  }

  return {
    gaClientId,
    gaSessionId,
    pagePath,
    ...(trafficSource ? { trafficSource } : {})
  };
}
