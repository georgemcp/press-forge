import Link from "next/link";
import type { Metadata } from "next";
import { Box } from "lucide-react";
import { ForgotPasswordForm } from "@/components/account/account-access-form";
import { safeInternalPath } from "@/lib/security/navigation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reset Your Password",
  description: "Request a password reset link for your Trim Proof print studio account.",
  alternates: {
    canonical: "/forgot-password"
  },
  robots: {
    index: false,
    follow: false
  }
};

export default async function ForgotPasswordPage({
  searchParams
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const nextPath = safeInternalPath(params.next);

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 py-8 text-foreground">
      <section className="w-full max-w-md rounded-[8px] border border-border bg-surface p-6 shadow-[0_18px_60px_oklch(0.18_0.02_252_/_0.12)]">
        <Link className="mb-6 inline-flex items-center gap-3" href="/">
          <span className="grid h-10 w-10 place-items-center rounded-[8px] bg-surface-ink text-white">
            <Box aria-hidden className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-bold text-surface-ink">Trim Proof</span>
        </Link>
        <h1 className="font-display text-2xl font-bold text-surface-ink">Reset your password</h1>
        <p className="mt-1 mb-5 text-sm leading-6 text-muted">
          Enter your account email and we&apos;ll send a secure link to choose a new password.
        </p>
        <ForgotPasswordForm nextPath={nextPath} />
      </section>
    </main>
  );
}
