import { NextResponse } from "next/server";
import {
  ACCOUNT_SESSION_COOKIE,
  createAccountSessionValue,
  getAccountSessionCookieOptions
} from "@/lib/auth/account-session";
import { createAnonSupabaseClient } from "@/lib/db/supabase";
import { createRecoveryCookieValue, getRecoveryCookieOptions, RECOVERY_SESSION_COOKIE } from "@/lib/auth/recovery-session";
import { safeInternalPath } from "@/lib/security/navigation";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const nextPath = safeInternalPath(url.searchParams.get("next") ?? "/app");
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");

  const anon = createAnonSupabaseClient();
  if (anon && (code || tokenHash)) {
    try {
      let user: { id: string; email?: string | null } | null = null;
      if (tokenHash && (type === "magiclink" || type === "email" || type === "signup" || type === "recovery")) {
        const { data, error } = await anon.auth.verifyOtp({
          token_hash: tokenHash,
          type: type === "signup" ? "signup" : type === "recovery" ? "recovery" : "magiclink"
        });
        if (!error && data.user) {
          user = data.user;
        }
      } else if (code) {
        const { data, error } = await anon.auth.exchangeCodeForSession(code);
        if (!error && data.user) {
          user = data.user;
        }
      }

      if (user?.id && user.email) {
        const dest = type === "recovery" ? "/reset-password?recovery=1" : nextPath;
        const response = new NextResponse(null, {
          status: 303,
          headers: { Location: dest, "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" }
        });
        response.cookies.set(
          ACCOUNT_SESSION_COOKIE,
          createAccountSessionValue({ userId: user.id, email: user.email }),
          getAccountSessionCookieOptions()
        );
        if (type === "recovery") {
          const opts = getRecoveryCookieOptions();
          response.cookies.set(
            RECOVERY_SESSION_COOKIE,
            createRecoveryCookieValue({ userId: user.id, email: user.email }),
            {
              httpOnly: opts.httpOnly,
              sameSite: opts.sameSite,
              secure: opts.secure,
              path: opts.path,
              maxAge: opts.maxAge
            }
          );
        }
        return response;
      }
    } catch {
      // Fall through to client hash handoff / login redirect.
    }
  }

  // Handle implicit fragment (#access_token=...) from Supabase magic-link / recovery redirects
  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"/><meta name="robots" content="noindex,nofollow"/><title>Signing in — Trim Proof</title></head>
<body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#f8fafc;color:#17202c">
<p id="msg" style="font-weight:600">Completing sign-in…</p>
<script>
(async function () {
  var next = ${JSON.stringify(nextPath)};
  var hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  var token = hash.get("access_token");
  var kind = hash.get("type");
  if (!token) { window.location.replace("/login?next=" + encodeURIComponent(next)); return; }
  if (kind === "recovery") { window.location.replace("/reset-password" + window.location.hash); return; }
  try {
    var res = await fetch("/api/auth/session-exchange", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessToken: token })
    });
    window.location.replace(res.ok ? next : "/login?next=" + encodeURIComponent(next));
  } catch (e) {
    window.location.replace("/login?next=" + encodeURIComponent(next));
  }
})();
</script>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow"
    }
  });
}
