import { NextResponse } from "next/server";
import { z } from "zod";
import { isAccountAuthConfigured } from "@/lib/auth/account-session";
import { createAnonSupabaseClient } from "@/lib/db/supabase";
import { hasTriggeredHoneypot } from "@/lib/security/bot-defense";
import { safeInternalPath } from "@/lib/security/navigation";
import {
  checkDistributedRateLimit,
  getRequestIp,
  getTrustedAppOrigin,
  isSameOriginMutation,
  rateLimitResponse
} from "@/lib/security/request";
import { describeServerError } from "@/lib/security/server-error";

export const runtime = "nodejs";

const magicLinkSchema = z.object({
  email: z.string().trim().email().max(180),
  nextPath: z.string().max(300).optional()
});

export async function POST(request: Request) {
  const appOrigin = getTrustedAppOrigin(request);
  if (!appOrigin) {
    return NextResponse.json({ error: "Magic link sign-in is temporarily unavailable." }, { status: 503 });
  }
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ error: "Cross-site requests are not allowed." }, { status: 403 });
  }

  const rateLimit = await checkDistributedRateLimit({
    namespace: "magic-link",
    key: getRequestIp(request),
    limit: 5,
    windowMs: 60 * 60 * 1000
  });
  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit, "Too many sign-in link requests. Try again later.");
  }

  if (!isAccountAuthConfigured()) {
    return NextResponse.json({ error: "Magic link sign-in is not configured." }, { status: 503 });
  }

  const payload = await request.json().catch(() => undefined);
  if (hasTriggeredHoneypot(payload)) {
    return NextResponse.json({ error: "Enter a valid work email." }, { status: 400 });
  }
  const parsed = magicLinkSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter your account email address." }, { status: 400 });
  }

  const supabase = createAnonSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Account sign-in service is unavailable." }, { status: 503 });
  }

  const nextPath = safeInternalPath(parsed.data.nextPath);
  try {
    const callbackUrl = new URL("/auth/callback", appOrigin);
    callbackUrl.searchParams.set("next", nextPath);
    await supabase.auth.signInWithOtp({
      email: parsed.data.email.toLowerCase(),
      options: {
        shouldCreateUser: false,
        emailRedirectTo: callbackUrl.toString()
      }
    });
  } catch (error) {
    console.error("Trim Proof magic link request failed", { error: describeServerError(error) });
  }

  return NextResponse.json(
    {
      ok: true,
      message: "If an account exists for that email, a one-click sign-in link has been sent."
    },
    { status: 202 }
  );
}
