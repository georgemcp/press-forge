import { cookies } from "next/headers";
import Link from "next/link";
import type { Metadata } from "next";
import { Box } from "lucide-react";
import { ResetPasswordForm } from "@/components/account/account-access-form";
import { parseRecoveryCookieValue, RECOVERY_SESSION_COOKIE } from "@/lib/auth/recovery-session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Choose New Password",
  description: "Set a new password for your Trim Proof account.",
  alternates: {
    canonical: "/reset-password"
  },
  robots: {
    index: false,
    follow: false
  }
};

export default async function ResetPasswordPage({
  searchParams
}: {
  searchParams: Promise<{ token_hash?: string; code?: string }>;
}) {
  const params = await searchParams;
  const cookieStore = await cookies();
  const hasRecoverySession = Boolean(parseRecoveryCookieValue(cookieStore.get(RECOVERY_SESSION_COOKIE)?.value));

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 py-8 text-foreground">
      <section className="w-full max-w-md rounded-[8px] border border-border bg-surface p-6 shadow-[0_18px_60px_oklch(0.18_0.02_252_/_0.12)]">
        <Link className="mb-6 inline-flex items-center gap-3" href="/">
          <span className="grid h-10 w-10 place-items-center rounded-[8px] bg-surface-ink text-white">
            <Box aria-hidden className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-bold text-surface-ink">Trim Proof</span>
        </Link>
        <h1 className="font-display text-2xl font-bold text-surface-ink">Choose a new password</h1>
        <p className="mt-1 mb-5 text-sm leading-6 text-muted">
          Use at least 12 characters. You&apos;ll be signed straight into your workspace.
        </p>
        <ResetPasswordForm code={params.code} hasRecoverySession={hasRecoverySession} tokenHash={params.token_hash} />
      </section>
    </main>
  );
}
