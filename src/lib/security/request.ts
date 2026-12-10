import { createHash } from "node:crypto";
import Redis from "ioredis";
import { NextResponse } from "next/server";

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

export interface RateLimitOptions {
  namespace: string;
  key: string;
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
  resetAt: number;
}

const rateLimitBuckets = new Map<string, RateLimitBucket>();

function normalizeOrigin(value: string | undefined) {
  if (!value) {
    return undefined;
  }
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return undefined;
    }
    return url.origin;
  } catch {
    return undefined;
  }
}

export function getConfiguredAppOrigin() {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim() || process.env.APP_URL?.trim();
  return normalizeOrigin(configured);
}

export function getTrustedAppOrigin(request: Request) {
  const configured = getConfiguredAppOrigin();
  if (configured) {
    return configured;
  }

  // A request-derived origin comes from the Host header, which a misrouted
  // reverse-proxy request can forge. Refuse to trust it in production and let
  // callers fail closed instead.
  if (process.env.NODE_ENV === "production") {
    return undefined;
  }
  return normalizeOrigin(request.url);
}

export function isSameOriginMutation(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
  if (fetchSite === "cross-site") {
    return false;
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    return fetchSite !== "cross-site";
  }

  const trustedOrigin = getTrustedAppOrigin(request);
  return Boolean(trustedOrigin) && normalizeOrigin(origin) === trustedOrigin;
}

export function getForwardedIp(headers: Headers) {
  const realIp = headers.get("x-real-ip")?.trim();
  const forwarded = headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  const candidate = realIp || forwarded || "unknown";
  return candidate.slice(0, 128);
}

export function getRequestIp(request: Request) {
  return getForwardedIp(request.headers);
}

function bucketKey(options: RateLimitOptions) {
  const digest = createHash("sha256").update(options.key).digest("base64url");
  return `${options.namespace}:${digest}`;
}

export function checkRateLimit(options: RateLimitOptions, now = Date.now()): RateLimitResult {
  const key = bucketKey(options);
  const existing = rateLimitBuckets.get(key);
  const bucket = !existing || existing.resetAt <= now
    ? { count: 0, resetAt: now + options.windowMs }
    : existing;

  bucket.count += 1;
  rateLimitBuckets.set(key, bucket);

  if (rateLimitBuckets.size > 10_000) {
    for (const [candidate, value] of rateLimitBuckets) {
      if (value.resetAt <= now) {
        rateLimitBuckets.delete(candidate);
      }
    }
  }

  return {
    allowed: bucket.count <= options.limit,
    limit: options.limit,
    remaining: Math.max(0, options.limit - bucket.count),
    retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    resetAt: bucket.resetAt
  };
}

export function rateLimitResponse(result: RateLimitResult, message = "Too many requests. Try again later.") {
  return NextResponse.json(
    { error: message },
    {
      status: 429,
      headers: {
        "Cache-Control": "no-store",
        "Retry-After": String(result.retryAfterSeconds),
        "X-RateLimit-Limit": String(result.limit),
        "X-RateLimit-Remaining": String(result.remaining)
      }
    }
  );
}

export function clearRateLimitState() {
  rateLimitBuckets.clear();
}

let sharedRateLimitRedis: Redis | null | undefined;

function getRateLimitRedis(): Redis | null {
  if (process.env.VITEST) {
    return null;
  }
  if (sharedRateLimitRedis !== undefined) {
    return sharedRateLimitRedis;
  }
  const redisUrl = process.env.REDIS_URL?.trim();
  if (!redisUrl) {
    sharedRateLimitRedis = null;
    return null;
  }
  try {
    const client = new Redis(redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      connectTimeout: 800,
      commandTimeout: 800,
      enableOfflineQueue: false
    });
    client.on("error", () => {
      // Fall back gracefully to in-memory buckets when Redis is unreachable.
    });
    sharedRateLimitRedis = client;
    return client;
  } catch {
    sharedRateLimitRedis = null;
    return null;
  }
}

export async function checkDistributedRateLimit(
  options: RateLimitOptions,
  now = Date.now()
): Promise<RateLimitResult> {
  const redis = getRateLimitRedis();
  if (!redis) {
    return checkRateLimit(options, now);
  }

  const key = `tp:rl:${bucketKey(options)}`;
  try {
    if (redis.status === "wait") {
      await redis.connect();
    }
    const count = await redis.incr(key);
    if (count === 1) {
      await redis.pexpire(key, options.windowMs);
    }
    let ttlMs = await redis.pttl(key);
    if (ttlMs <= 0) {
      await redis.pexpire(key, options.windowMs);
      ttlMs = options.windowMs;
    }
    const resetAt = now + ttlMs;
    return {
      allowed: count <= options.limit,
      limit: options.limit,
      remaining: Math.max(0, options.limit - count),
      retryAfterSeconds: Math.max(1, Math.ceil(ttlMs / 1000)),
      resetAt
    };
  } catch {
    return checkRateLimit(options, now);
  }
}
