import { createHmac, timingSafeEqual } from "node:crypto";
import { ACCOUNT_SESSION_COOKIE } from "./account-session";

export const RECOVERY_SESSION_COOKIE = "trimproof_recovery";
const RECOVERY_TTL_MS = 15 * 60 * 1000;

function signingKey(): Buffer {
  const secret =
    process.env.TRIMPROOF_AUTH_SESSION_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    "trimproof-dev-recovery-fallback";
  return createHmac("sha256", secret).update("press-forge:recovery-session:v1").digest();
}

export function createRecoveryCookieValue(user: { userId: string; email: string }): string {
  const expiresAt = Date.now() + RECOVERY_TTL_MS;
  const encode = (v: string) => Buffer.from(v, "utf8").toString("base64url");
  const payload = `r1.${expiresAt}.${encode(user.userId)}.${encode(user.email.toLowerCase())}`;
  const sig = createHmac("sha256", signingKey()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function parseRecoveryCookieValue(raw?: string | null): { userId: string; email: string } | undefined {
  if (!raw) return undefined;
  const parts = raw.split(".");
  if (parts.length !== 5 || parts[0] !== "r1") return undefined;
  const [, expRaw, uidEnc, emailEnc, sig] = parts;
  const payload = `r1.${expRaw}.${uidEnc}.${emailEnc}`;
  const expected = createHmac("sha256", signingKey()).update(payload).digest();
  const actual = Buffer.from(sig, "base64url");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return undefined;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp <= Date.now()) return undefined;
  const userId = Buffer.from(uidEnc, "base64url").toString("utf8");
  const email = Buffer.from(emailEnc, "base64url").toString("utf8");
  return userId && email ? { userId, email } : undefined;
}

export function getRecoveryCookieOptions(maxAgeSeconds = 900) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
    // Ensure unrelated routes ignore it
    domain: undefined,
    nameHint: ACCOUNT_SESSION_COOKIE
  };
}
