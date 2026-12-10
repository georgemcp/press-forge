import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ACCOUNT_SESSION_COOKIE,
  createAccountSessionValue,
  getAccountSessionCookieOptions,
  isAccountAuthConfigured
} from "@/lib/auth/account-session";
import { createAnonSupabaseClient } from "@/lib/db/supabase";
import {
  checkDistributedRateLimit,
  getRequestIp,
  isSameOriginMutation,
  rateLimitResponse
} from "@/lib/security/request";

export const runtime = "nodejs";

const exchangeSchema = z.object({
  accessToken: z.string().min(10).max(4096)
});

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ error: "Cross-site session exchange is not allowed." }, { status: 403 });
  }

  const rateLimit = await checkDistributedRateLimit({
    namespace: "session-exchange",
    key: getRequestIp(request),
    limit: 12,
    windowMs: 15 * 60 * 1000
  });
  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit, "Too many sign-in attempts. Try again later.");
  }

  if (!isAccountAuthConfigured()) {
    return NextResponse.json({ error: "Account authentication is not configured." }, { status: 503 });
  }

  const parsed = exchangeSchema.safeParse(await request.json().catch(() => undefined));
  if (!parsed.success) {
    return NextResponse.json({ error: "Missing sign-in token." }, { status: 400 });
  }

  const anon = createAnonSupabaseClient();
  if (!anon) {
    return NextResponse.json({ error: "Account service is unavailable." }, { status: 503 });
  }

  const { data, error } = await anon.auth.getUser(parsed.data.accessToken);
  if (error || !data.user?.id || !data.user.email) {
    return NextResponse.json({ error: "Sign-in link is expired or invalid." }, { status: 401 });
  }

  const response = NextResponse.json({
    ok: true,
    account: { id: data.user.id, email: data.user.email }
  });
  response.cookies.set(
    ACCOUNT_SESSION_COOKIE,
    createAccountSessionValue({ userId: data.user.id, email: data.user.email }),
    getAccountSessionCookieOptions()
  );
  return response;
}
