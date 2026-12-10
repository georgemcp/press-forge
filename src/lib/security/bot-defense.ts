const KNOWN_BOT_EMAIL_DOMAINS = new Set([
  "formtests.info",
  "immenseignite.info",
  "mailinator.com",
  "guerrillamail.com",
  "sharklasers.com",
  "10minutemail.com",
  "tempmail.com",
  "yopmail.com"
]);

const KNOWN_SINGLE_WORD_ROLES = new Set([
  "owner",
  "designer",
  "developer",
  "founder",
  "cofounder",
  "director",
  "manager",
  "producer",
  "marketer",
  "marketing",
  "operator",
  "operations",
  "architect",
  "engineer",
  "printer",
  "prepress",
  "production",
  "freelancer",
  "consultant",
  "executive",
  "president",
  "principal",
  "partner",
  "coordinator",
  "specialist",
  "student",
  "teacher",
  "assistant",
  "associate",
  "creative",
  "publisher",
  "editor",
  "buyer",
  "admin",
  "ceo",
  "cto",
  "coo",
  "cmo"
]);

export const HONEYPOT_FIELD_NAMES = ["websiteUrlHp", "companyFaxHp", "_hp"] as const;

export function hasTriggeredHoneypot(payload: unknown): boolean {
  if (!payload || typeof payload !== "object") {
    return false;
  }
  const record = payload as Record<string, unknown>;
  for (const key of HONEYPOT_FIELD_NAMES) {
    const val = record[key];
    if (typeof val === "string" && val.trim().length > 0) {
      return true;
    }
  }
  return false;
}

export function isBotDisposableEmailDomain(email: string): boolean {
  const domain = email.trim().toLowerCase().split("@")[1] ?? "";
  return KNOWN_BOT_EMAIL_DOMAINS.has(domain);
}

export function isRandomGibberishToken(value: string, isRole = false): boolean {
  const trimmed = value.trim();
  if (isRole && KNOWN_SINGLE_WORD_ROLES.has(trimmed.toLowerCase())) {
    return false;
  }
  // Single spaceless ASCII token of 8-18 chars
  if (!/^[a-zA-Z]{8,18}$/.test(trimmed)) {
    return false;
  }
  const lower = trimmed.toLowerCase();
  const vowels = (lower.match(/[aeiouy]/g) ?? []).length;
  const vowelRatio = vowels / lower.length;

  // Hard gibberish signals: 5+ consonants in a row, <= 12% vowels, or unnatural high-entropy clusters (jq, qz, xk, vx, zx, wq, etc.)
  if (/[bcdfghjklmnpqrstvwxz]{5}/.test(lower)) {
    return true;
  }
  if (vowelRatio < 0.14) {
    return true;
  }
  if (/(?:[jqxz]{2}|q[^u]|^[bcdfghjklmnpqrstvwxz]{4}|[bcdfghjklmnpqrstvwxz]{4}$)/.test(lower)) {
    return true;
  }
  return false;
}

export function isGibberishBotSignupProfile(input: {
  email: string;
  fullName: string;
  companyName?: string | null;
  role?: string | null;
}): boolean {
  if (isBotDisposableEmailDomain(input.email)) {
    return true;
  }

  const name = (input.fullName ?? "").trim();
  const company = (input.companyName ?? "").trim();
  const role = (input.role ?? "").trim();

  // Signature of the automated signup bot wave: 3 spaceless 8-14 char lowercase tokens across full_name, company_name, and role
  const allThreeSpacelessLower =
    /^[a-z]{8,16}$/.test(name) &&
    /^[a-z]{8,16}$/.test(company) &&
    /^[a-z]{8,16}$/.test(role) &&
    !KNOWN_SINGLE_WORD_ROLES.has(role);
  if (allThreeSpacelessLower) {
    return true;
  }

  let gibberishHits = 0;
  if (isRandomGibberishToken(name, false)) gibberishHits += 1;
  if (company && isRandomGibberishToken(company, false)) gibberishHits += 1;
  if (role && isRandomGibberishToken(role, true)) gibberishHits += 1;

  // For sample-lead (where only fullName is required), flag blatant single-token gibberish names too
  if (!company && !role && gibberishHits >= 1 && /^[a-z]{8,18}$/.test(name)) {
    return true;
  }

  return gibberishHits >= 2;
}

export async function verifyTurnstileIfConfigured(
  token: string | undefined,
  remoteIp: string
): Promise<{ ok: boolean }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: true };
  }
  if (!token || !token.trim()) {
    return { ok: false };
  }
  try {
    const body = new URLSearchParams({
      secret,
      response: token.trim(),
      ...(remoteIp && remoteIp !== "unknown" ? { remoteip: remoteIp } : {})
    });
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(4000)
    });
    if (!res.ok) {
      // Fail open only on Cloudflare 5xx outage so real customers aren't locked out
      return { ok: res.status >= 500 };
    }
    const data = (await res.json()) as { success?: boolean };
    return { ok: data.success === true };
  } catch {
    return { ok: true };
  }
}
