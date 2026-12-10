"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Building2, Loader2, LockKeyhole, Mail, Phone, Sparkles, UserRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { trackEventAndFlush } from "@/lib/analytics/events";
import {
  consumePostVerifyNextPath,
  inferPrimaryUseCaseFromNextPath,
  rememberPostVerifyNextPath
} from "@/lib/auth/post-verify-redirect";

type PlanInterest = "demo" | "single_export" | "pro";

interface SignupFormProps {
  nextPath: string;
  planInterest: PlanInterest;
}

interface LoginFormProps {
  nextPath: string;
}

const planLabels: Record<PlanInterest, string> = {
  demo: "Create account and start studio",
  single_export: "Create account for export",
  pro: "Create account for Pro"
};

async function parseError(response: Response) {
  const payload = (await response.json().catch(() => undefined)) as { error?: string } | undefined;
  return payload?.error ?? "Something went wrong. Try again.";
}

export function SignupForm({ nextPath, planInterest }: SignupFormProps) {
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    setNotice(undefined);
    setPending(true);
    const form = new FormData(event.currentTarget);
    const hp = String(form.get("websiteUrlHp") ?? "").trim();
    const payload = {
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
      fullName: String(form.get("fullName") ?? ""),
      companyName: String(form.get("companyName") ?? ""),
      role: String(form.get("role") ?? ""),
      companyWebsite: String(form.get("companyWebsite") ?? ""),
      phone: String(form.get("phone") ?? ""),
      monthlyPrintJobs: String(form.get("monthlyPrintJobs") ?? "1-3"),
      primaryUseCase: String(form.get("primaryUseCase") ?? "business_cards"),
      planInterest,
      marketingConsent: form.get("marketingConsent") === "on",
      ...(hp ? { websiteUrlHp: hp } : {})
    };

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        setError(await parseError(response));
        return;
      }
      const result = (await response.json().catch(() => undefined)) as { message?: string } | undefined;
      rememberPostVerifyNextPath(nextPath);
      await trackEventAndFlush("sign_up", {
        method: "email",
        plan_interest: planInterest,
        primary_use_case: payload.primaryUseCase
      });
      setNotice(result?.message ?? "Check your email and verify your address before signing in.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form action="/api/auth/signup" className="grid gap-4" method="post" onSubmit={submit}>
      <input name="nextPath" type="hidden" value={nextPath} />
      <input name="planInterest" type="hidden" value={planInterest} />
      <div aria-hidden="true" className="hidden">
        <label htmlFor="account-websiteUrlHp">Leave this field blank</label>
        <input autoComplete="off" id="account-websiteUrlHp" name="websiteUrlHp" tabIndex={-1} type="text" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field icon={UserRound} label="Full name" name="fullName" placeholder="Mara Vale" required />
        <Field icon={Mail} label="Work email" name="email" placeholder="you@company.com" required type="email" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field icon={Building2} label="Company" name="companyName" placeholder="Acme Print Studio" required />
        <Field label="Role" name="role" placeholder="Owner, designer, production lead" required />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Company website (optional)" name="companyWebsite" placeholder="company.com" />
        <Field icon={Phone} label="Phone (optional)" name="phone" placeholder="Optional" type="tel" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField label="Monthly print jobs" name="monthlyPrintJobs">
          <option value="1-3">1-3 jobs</option>
          <option value="4-10">4-10 jobs</option>
          <option value="11-25">11-25 jobs</option>
          <option value="26-plus">26+ jobs</option>
        </SelectField>
        <SelectField defaultValue={inferPrimaryUseCaseFromNextPath(nextPath)} label="Primary use case" name="primaryUseCase">
          <option value="business_cards">Business cards</option>
          <option value="flyers">Flyers</option>
          <option value="posters">Posters</option>
          <option value="brochures">Tri-fold brochures</option>
          <option value="postcards">Postcards</option>
          <option value="letterhead">Letterhead</option>
          <option value="rack_cards">Rack cards (4 × 9 in)</option>
          <option value="door_hangers">Door hangers (4.25 × 11 in)</option>
          <option value="eddm_flats">EDDM direct-mail flats</option>
          <option value="pdf_preflight">Fix existing Canva / Figma PDFs</option>
          <option value="mixed_print">Mixed print work</option>
        </SelectField>
      </div>
      <Field icon={LockKeyhole} label="Password" minLength={12} name="password" placeholder="At least 12 characters" required type="password" />

      <label className="flex gap-3 text-sm leading-6 text-muted">
        <input className="mt-1 h-4 w-4 rounded border-border accent-surface-ink" name="marketingConsent" type="checkbox" />
        <span>Email me Trim Proof product updates and print tips (optional).</span>
      </label>
      <p className="text-sm leading-6 text-muted">
        Account verification and essential account emails are sent separately from product updates. By creating an account, you agree to the{" "}
        <Link className="font-semibold text-surface-ink underline underline-offset-2" href="/terms" prefetch={false}>
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link className="font-semibold text-surface-ink underline underline-offset-2" href="/privacy" prefetch={false}>
          Privacy Policy
        </Link>
        .
      </p>

      {error ? <p className="rounded-[8px] border border-danger/30 bg-danger/10 px-3 py-2 text-sm font-semibold text-danger">{error}</p> : null}
      {notice ? <p className="rounded-[8px] border border-success/30 bg-success/10 px-3 py-2 text-sm font-semibold text-success">{notice}</p> : null}

      <button className="inline-flex h-12 items-center justify-center gap-2 rounded-[8px] bg-surface-ink px-5 text-sm font-bold text-white disabled:opacity-60" disabled={pending} type="submit">
        {pending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <ArrowRight aria-hidden className="h-4 w-4" />}
        {planLabels[planInterest]}
      </button>
      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link className="font-bold text-surface-ink hover:underline" href={`/login?next=${encodeURIComponent(nextPath)}`} prefetch={false}>
          Sign in
        </Link>
      </p>
    </form>
  );
}

export function LoginForm({ nextPath }: LoginFormProps) {
  const [emailInput, setEmailInput] = useState("");
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [pending, setPending] = useState(false);
  const [magicPending, setMagicPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    setNotice(undefined);
    setPending(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(form.get("email") ?? ""),
          password: String(form.get("password") ?? "")
        })
      });
      if (!response.ok) {
        setError(await parseError(response));
        return;
      }
      await trackEventAndFlush("login", { method: "email" });
      let destination = nextPath;
      const storedNext = consumePostVerifyNextPath();
      if (storedNext && destination === "/app") {
        destination = storedNext;
      }
      window.location.assign(destination);
    } finally {
      setPending(false);
    }
  }

  async function requestMagicLink() {
    const cleanEmail = emailInput.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Enter your work email above first to receive a magic sign-in link.");
      return;
    }
    setError(undefined);
    setNotice(undefined);
    setMagicPending(true);
    try {
      const response = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, nextPath })
      });
      if (!response.ok) {
        setError(await parseError(response));
        return;
      }
      const payload = (await response.json().catch(() => undefined)) as { message?: string } | undefined;
      setNotice(payload?.message ?? "If an account exists for that email, a one-click sign-in link has been sent.");
    } finally {
      setMagicPending(false);
    }
  }

  return (
    <form action="/api/auth/login" className="grid gap-4" method="post" onSubmit={submit}>
      <input name="nextPath" type="hidden" value={nextPath} />
      <Field
        icon={Mail}
        label="Work email"
        name="email"
        onChange={(e) => setEmailInput(e.target.value)}
        placeholder="you@company.com"
        required
        type="email"
        value={emailInput}
      />
      <div className="grid gap-1">
        <Field icon={LockKeyhole} label="Password" name="password" placeholder="Your password" required type="password" />
        <div className="flex justify-end">
          <Link
            className="text-xs font-semibold text-brand hover:underline"
            href={`/forgot-password?next=${encodeURIComponent(nextPath)}`}
            prefetch={false}
          >
            Forgot password?
          </Link>
        </div>
      </div>

      {error ? <p className="rounded-[8px] border border-danger/30 bg-danger/10 px-3 py-2 text-sm font-semibold text-danger">{error}</p> : null}
      {notice ? <p className="rounded-[8px] border border-success/30 bg-success/10 px-3 py-2 text-sm font-semibold text-success">{notice}</p> : null}

      <button className="inline-flex h-12 items-center justify-center gap-2 rounded-[8px] bg-surface-ink px-5 text-sm font-bold text-white disabled:opacity-60" disabled={pending || magicPending} type="submit">
        {pending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <ArrowRight aria-hidden className="h-4 w-4" />}
        Sign in and continue
      </button>

      <button
        className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] border border-border bg-background px-4 text-xs font-bold text-surface-ink transition hover:border-brand disabled:opacity-60"
        disabled={pending || magicPending}
        onClick={() => void requestMagicLink()}
        type="button"
      >
        {magicPending ? <Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" /> : <Sparkles aria-hidden className="h-3.5 w-3.5 text-brand" />}
        Email me a one-click sign-in link instead
      </button>

      <p className="text-center text-sm text-muted">
        New to Trim Proof?{" "}
        <Link className="font-bold text-surface-ink hover:underline" href={`/signup?next=${encodeURIComponent(nextPath)}`} prefetch={false}>
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm({ nextPath }: { nextPath: string }) {
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    setNotice(undefined);
    setPending(true);
    const form = new FormData(event.currentTarget);
    const hp = String(form.get("websiteUrlHp") ?? "").trim();
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(form.get("email") ?? ""),
          ...(hp ? { websiteUrlHp: hp } : {})
        })
      });
      if (!response.ok) {
        setError(await parseError(response));
        return;
      }
      const payload = (await response.json().catch(() => undefined)) as { message?: string } | undefined;
      setNotice(payload?.message ?? "If an account exists for that email, a password reset link has been sent.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="grid gap-4" onSubmit={submit}>
      <div aria-hidden="true" className="hidden">
        <label htmlFor="forgot-websiteUrlHp">Leave blank</label>
        <input autoComplete="off" id="forgot-websiteUrlHp" name="websiteUrlHp" tabIndex={-1} type="text" />
      </div>
      <Field icon={Mail} label="Work email" name="email" placeholder="you@company.com" required type="email" />
      {error ? <p className="rounded-[8px] border border-danger/30 bg-danger/10 px-3 py-2 text-sm font-semibold text-danger">{error}</p> : null}
      {notice ? <p className="rounded-[8px] border border-success/30 bg-success/10 px-3 py-2 text-sm font-semibold text-success">{notice}</p> : null}
      <button className="inline-flex h-11 items-center justify-center gap-2 rounded-[8px] bg-surface-ink px-5 text-sm font-bold text-white disabled:opacity-60" disabled={pending} type="submit">
        {pending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <ArrowRight aria-hidden className="h-4 w-4" />}
        Send password reset link
      </button>
      <p className="text-center text-sm text-muted">
        Remembered your password?{" "}
        <Link className="font-bold text-surface-ink hover:underline" href={`/login?next=${encodeURIComponent(nextPath)}`}>
          Back to sign in
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm({
  tokenHash,
  code,
  hasRecoverySession = false
}: {
  tokenHash?: string;
  code?: string;
  hasRecoverySession?: boolean;
}) {
  const [accessToken, setAccessToken] = useState<string>();
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const token = hashParams.get("access_token");
    if (token) {
      setAccessToken(token);
    }
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    setNotice(undefined);
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirmPassword = String(form.get("confirmPassword") ?? "");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          ...(accessToken ? { accessToken } : {}),
          ...(tokenHash ? { tokenHash } : {}),
          ...(code ? { code } : {})
        })
      });
      if (!response.ok) {
        setError(await parseError(response));
        return;
      }
      setNotice("Password updated. Redirecting to your workspace…");
      window.location.assign("/app");
    } finally {
      setPending(false);
    }
  }

  const missingToken = !accessToken && !tokenHash && !code && !hasRecoverySession;

  return (
    <form className="grid gap-4" onSubmit={submit}>
      {missingToken ? (
        <p className="rounded-[8px] border border-border bg-background px-3 py-2.5 text-xs leading-5 text-muted">
          Open this page directly from the password reset link emailed to you, or{" "}
          <Link className="font-bold text-brand underline" href="/forgot-password">
            request a fresh reset link
          </Link>
          .
        </p>
      ) : null}
      <Field icon={LockKeyhole} label="New password" minLength={12} name="password" placeholder="At least 12 characters" required type="password" />
      <Field icon={LockKeyhole} label="Confirm new password" minLength={12} name="confirmPassword" placeholder="Repeat new password" required type="password" />
      {error ? <p className="rounded-[8px] border border-danger/30 bg-danger/10 px-3 py-2 text-sm font-semibold text-danger">{error}</p> : null}
      {notice ? <p className="rounded-[8px] border border-success/30 bg-success/10 px-3 py-2 text-sm font-semibold text-success">{notice}</p> : null}
      <button
        className="inline-flex h-11 items-center justify-center gap-2 rounded-[8px] bg-surface-ink px-5 text-sm font-bold text-white disabled:opacity-60"
        disabled={pending || missingToken}
        type="submit"
      >
        {pending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <ArrowRight aria-hidden className="h-4 w-4" />}
        Update password &amp; sign in
      </button>
    </form>
  );
}

function Field({
  icon: Icon,
  label,
  name,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  icon?: LucideIcon;
  label: string;
  name: string;
}) {
  const id = `account-${name}`;

  return (
    <div className="grid gap-1.5 text-sm font-semibold text-surface-ink">
      <label htmlFor={id}>{label}</label>
      <span className="relative">
        {Icon ? <Icon aria-hidden className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /> : null}
        <input
          className={`h-11 w-full rounded-[8px] border border-border bg-surface px-3 text-sm font-medium text-surface-ink outline-none transition focus:border-brand ${Icon ? "pl-9" : ""}`}
          id={id}
          name={name}
          {...props}
        />
      </span>
    </div>
  );
}

function SelectField({
  children,
  defaultValue,
  label,
  name
}: {
  children: React.ReactNode;
  defaultValue?: string;
  label: string;
  name: string;
}) {
  const id = `account-${name}`;

  return (
    <div className="grid gap-1.5 text-sm font-semibold text-surface-ink">
      <label htmlFor={id}>{label}</label>
      <select
        className="h-11 w-full rounded-[8px] border border-border bg-surface px-3 text-sm font-medium text-surface-ink outline-none transition focus:border-brand"
        defaultValue={defaultValue}
        id={id}
        name={name}
      >
        {children}
      </select>
    </div>
  );
}
