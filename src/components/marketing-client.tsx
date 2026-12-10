"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail } from "lucide-react";
import { trackEvent, type PressForgeEvent } from "@/lib/analytics/events";
import { getAnalyticsAttribution } from "@/lib/analytics/attribution";

interface TrackedCtaLinkProps {
  children: React.ReactNode;
  className?: string;
  event: PressForgeEvent;
  href: string;
  source: string;
}

export function TrackedCtaLink({ children, className, event, href, source }: TrackedCtaLinkProps) {
  const disablePrefetch = href.startsWith("/app") || href.startsWith("/signup") || href.startsWith("/login");
  return (
    <Link
      className={className}
      href={href}
      onClick={() => {
        trackEvent(event, { source });
      }}
      prefetch={disablePrefetch ? false : undefined}
    >
      {children}
    </Link>
  );
}

export function EmailCapture({ source = "marketing_home" }: { source?: string }) {
  const [email, setEmail] = useState("");
  const [websiteUrlHp, setWebsiteUrlHp] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">("idle");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    try {
      const response = await fetch("/api/email-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          source,
          ...(websiteUrlHp ? { websiteUrlHp } : {}),
          analytics: getAnalyticsAttribution()
        })
      });
      if (!response.ok) {
        setStatus("error");
        return;
      }
      trackEvent("email_signup_submitted", { source });
      setEmail("");
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div>
      <form className="flex flex-col gap-2.5 sm:flex-row" onSubmit={submit}>
        <div aria-hidden="true" className="hidden">
          <label htmlFor={`hp-${source}`}>Leave blank</label>
          <input
            autoComplete="off"
            id={`hp-${source}`}
            name="websiteUrlHp"
            onChange={(e) => setWebsiteUrlHp(e.target.value)}
            tabIndex={-1}
            type="text"
            value={websiteUrlHp}
          />
        </div>
        <label className="sr-only" htmlFor={`email-${source}`}>
          Work email address
        </label>
        <input
          id={`email-${source}`}
          className="h-11 min-w-0 flex-1 rounded-[8px] border border-border bg-surface px-3.5 text-sm text-surface-ink placeholder:text-muted"
          placeholder="you@printshop.com"
          type="email"
          value={email}
          required
          onChange={(event) => setEmail(event.target.value)}
        />
        <button
          className="inline-flex h-11 items-center justify-center gap-2 rounded-[8px] bg-surface-ink px-5 text-sm font-semibold text-white transition hover:opacity-92 disabled:opacity-60"
          disabled={status === "loading"}
          type="submit"
        >
          <Mail aria-hidden className="h-4 w-4" />
          {status === "loading" ? "Saving..." : "Get prepress updates"}
        </button>
      </form>
      <p aria-live="polite" className="mt-2 min-h-5 text-xs font-semibold text-brand">
        {status === "sent"
          ? "Thanks — you're on the Trim Proof updates list."
          : status === "error"
            ? "Could not save right now. Please try again in a moment."
            : ""}
      </p>
    </div>
  );
}
