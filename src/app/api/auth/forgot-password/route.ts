import { NextResponse } from "next/server";
import { z } from "zod";
import { isAccountAuthConfigured } from "@/lib/auth/account-session";
import { createAnonSupabaseClient } from "@/lib/db/supabase";
import { hasTriggeredHoneypot } from "@/lib/security/bot-defense";
import {
  checkDistributedRateLimit,
  getRequestIp,
  getTrustedAppOrigin,
  isSameOriginMutation,
  rateLimitResponse
} from "@/lib/security/request";
import { describeServerError } from "@/lib/security/server-error";

export const runtime = "nodejs";

const forgotSchema = z.object({
  email: z.string().trim().email().max(180)
});

export async function POST(request: Request) {
  const appOrigin = getTrustedAppOrigin(request);
  if (!appOrigin) {
    return NextResponse.json({ error: "Password reset is temporarily unavailable." }, { status: 503 });
  }
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ error: "Cross-site requests are not allowed." }, { status: 403 });
  }

  const rateLimit = await checkDistributedRateLimit({
    namespace: "forgot-password",
    key: getRequestIp(request),
    limit: 5,
    windowMs: 60 * 60 * 1000
  });
  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit, "Too many password reset requests. Try again later.");
  }

  if (!isAccountAuthConfigured()) {
    return NextResponse.json({ error: "Account recovery is not configured." }, { status: 503 });
  }

  const payload = await request.json().catch(() => undefined);
  if (hasTriggeredHoneypot(payload)) {
    return NextResponse.json({ error: "Enter a valid work email." }, { status: 400 });
  }
  const parsed = forgotSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter your account email address." }, { status: 400 });
  }

  const supabase = createAnonSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Account recovery service is unavailable." }, { status: 503 });
  }

  try {
    const redirectTo = new URL("/reset-password", appOrigin).toString();
    await supabase.auth.resetPasswordForEmail(parsed.data.email.toLowerCase(), { redirectTo });
  } catch (error) {
    console.error("Trim Proof password reset request failed", { error: describeServerError(error) });
  }

  return NextResponse.json(
    {
      ok: true,
      message: "If an account exists for that email, a password reset link has been sent."
    },
    { status: 202 }
  );
}
