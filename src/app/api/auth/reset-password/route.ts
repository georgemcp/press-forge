import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ACCOUNT_SESSION_COOKIE,
  createAccountSessionValue,
  getAccountSessionCookieOptions,
  isAccountAuthConfigured
} from "@/lib/auth/account-session";
import { parseRecoveryCookieValue, RECOVERY_SESSION_COOKIE } from "@/lib/auth/recovery-session";
import { createAnonSupabaseClient, createServiceSupabaseClient } from "@/lib/db/supabase";
import {
  checkDistributedRateLimit,
  getRequestIp,
  isSameOriginMutation,
  rateLimitResponse
} from "@/lib/security/request";
import { describeServerError } from "@/lib/security/server-error";

export const runtime = "nodejs";

const resetSchema = z.object({
  password: z.string().min(12).max(120),
  accessToken: z.string().min(10).max(4096).optional(),
  tokenHash: z.string().min(10).max(512).optional(),
  code: z.string().min(6).max(512).optional()
});

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ error: "Cross-site password reset requests are not allowed." }, { status: 403 });
  }

  const rateLimit = await checkDistributedRateLimit({
    namespace: "reset-password",
    key: getRequestIp(request),
    limit: 8,
    windowMs: 15 * 60 * 1000
  });
  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit, "Too many reset attempts. Try again in a few minutes.");
  }

  if (!isAccountAuthConfigured()) {
    return NextResponse.json({ error: "Password reset is not configured." }, { status: 503 });
  }

  const cookieStore = await cookies();
  const recoverySession = parseRecoveryCookieValue(cookieStore.get(RECOVERY_SESSION_COOKIE)?.value);
  const parsed = resetSchema.safeParse(await request.json().catch(() => undefined));
  if (!parsed.success || (!parsed.data.accessToken && !parsed.data.tokenHash && !parsed.data.code && !recoverySession)) {
    return NextResponse.json(
      { error: "Open the password reset link from your email and enter a password of at least 12 characters." },
      { status: 400 }
    );
  }

  const anon = createAnonSupabaseClient();
  const service = createServiceSupabaseClient();
  if (!anon || !service) {
    return NextResponse.json({ error: "Account recovery service is unavailable." }, { status: 503 });
  }

  try {
    let user: { id: string; email?: string | null } | null = null;
    if (parsed.data.tokenHash) {
      const { data, error } = await anon.auth.verifyOtp({
        token_hash: parsed.data.tokenHash,
        type: "recovery"
      });
      if (!error && data.user) {
        user = data.user;
      }
    } else if (parsed.data.code) {
      const { data, error } = await anon.auth.exchangeCodeForSession(parsed.data.code);
      if (!error && data.user) {
        user = data.user;
      }
    } else if (parsed.data.accessToken) {
      const { data, error } = await anon.auth.getUser(parsed.data.accessToken);
      if (!error && data.user) {
        user = data.user;
      }
    } else if (recoverySession) {
      user = { id: recoverySession.userId, email: recoverySession.email };
    }

    if (!user?.id || !user.email) {
      return NextResponse.json(
        { error: "This password reset link is expired or invalid. Request a fresh link." },
        { status: 401 }
      );
    }

    const { error: updateError } = await service.auth.admin.updateUserById(user.id, {
      password: parsed.data.password
    });
    if (updateError) {
      return NextResponse.json({ error: "Password could not be updated. Choose a different password." }, { status: 400 });
    }

    const response = NextResponse.json({
      ok: true,
      account: { id: user.id, email: user.email }
    });
    response.cookies.set(
      ACCOUNT_SESSION_COOKIE,
      createAccountSessionValue({ userId: user.id, email: user.email }),
      getAccountSessionCookieOptions()
    );
    response.cookies.set(RECOVERY_SESSION_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0
    });
    return response;
  } catch (error) {
    console.error("Trim Proof password reset failed", { error: describeServerError(error) });
    return NextResponse.json({ error: "Password reset failed. Request a new link and try again." }, { status: 500 });
  }
}
