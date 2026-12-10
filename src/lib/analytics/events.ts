"use client";

import { isAdminAnalyticsBlockedPath } from "./attribution";

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  __trimproofGtmOnly?: boolean;
  __trimproofLoadVendorScripts?: () => void;
};

export type PressForgeEvent =
  | "dummy_proof_started"
  | "advanced_mode_selected"
  | "proof_export_started"
  | "proof_export_completed"
  | "checkout_started"
  | "checkout_verified"
  | "subscription_portal_started"
  | "email_signup_submitted"
  | "sign_up"
  | "login"
  | "brief_enhance_started"
  | "brief_enhance_completed"
  | "design_generation_started"
  | "design_generation_completed"
  | "reference_image_uploaded"
  | "pdf_inspector_teaser_shown"
  | "pdf_inspector_completed"
  | "fix_pdf_bridge_clicked"
  | "pdf_fix_completed"
  | "proof_share_created"
  | "batch_cards_exported";

/** @deprecated Use PressForgeEvent instead */
export type TrimProofEvent = PressForgeEvent;

export interface TrackEventOptions {
  /**
   * When true, pushes to window.dataLayer for local listeners/tests without
   * sending a second browser gtag('event') call when the server already
   * recorded the authoritative GA4 Measurement Protocol event.
   */
  skipGtag?: boolean;
}

function scrubEventParams(params: Record<string, string | number | boolean | undefined>) {
  const clean: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) {
      continue;
    }
    if (typeof value === "string") {
      // Never send email addresses or long raw input strings to GA4.
      if (value.includes("@")) {
        continue;
      }
      clean[key] = value.slice(0, 100);
    } else {
      clean[key] = value;
    }
  }
  return clean;
}

export function trackEvent(
  event: PressForgeEvent,
  params: Record<string, string | number | boolean | undefined> = {},
  options: TrackEventOptions = {}
) {
  if (typeof window === "undefined") {
    return;
  }
  if (isAdminAnalyticsBlockedPath(window.location?.pathname)) {
    return;
  }
  const cleanParams = scrubEventParams(params);
  const analyticsWindow = window as AnalyticsWindow;
  analyticsWindow.dataLayer?.push({
    event,
    ...cleanParams
  });
  if (!options.skipGtag) {
    analyticsWindow.__trimproofLoadVendorScripts?.();
    if (!analyticsWindow.__trimproofGtmOnly) {
      analyticsWindow.gtag?.("event", event, cleanParams);
    }
  }
}

/**
 * Used right before full-page navigations (login redirect, Stripe Checkout,
 * Stripe Customer Portal) so deferred gtag.js is loaded immediately and given
 * a bounded window to download and flush the event beacon without blocking
 * navigation if analytics is disabled or ad-blocked.
 */
export async function trackEventAndFlush(
  event: PressForgeEvent,
  params: Record<string, string | number | boolean | undefined> = {},
  options: TrackEventOptions & { timeoutMs?: number } = {}
): Promise<void> {
  if (typeof window === "undefined" || isAdminAnalyticsBlockedPath(window.location?.pathname)) {
    return;
  }
  const analyticsWindow = window as AnalyticsWindow;
  const cleanParams = scrubEventParams(params);
  analyticsWindow.dataLayer?.push({
    event,
    ...cleanParams
  });

  if (options.skipGtag) {
    return;
  }

  analyticsWindow.__trimproofLoadVendorScripts?.();

  if (analyticsWindow.__trimproofGtmOnly || typeof analyticsWindow.gtag !== "function") {
    return;
  }

  const scriptEl =
    typeof document !== "undefined"
      ? (document.getElementById("trimproof-gtag-js") as HTMLScriptElement | null)
      : null;

  if (scriptEl?.dataset?.error === "1") {
    analyticsWindow.gtag("event", event, { ...cleanParams, transport_type: "beacon" });
    return;
  }

  const scriptReady = scriptEl?.dataset?.loaded === "1";
  const timeoutMs = options.timeoutMs ?? (scriptReady || !scriptEl ? 240 : 750);

  await new Promise<void>((resolve) => {
    let settled = false;
    const finish = () => {
      if (!settled) {
        settled = true;
        scriptEl?.removeEventListener("error", onScriptError);
        resolve();
      }
    };
    const onScriptError = () => {
      window.clearTimeout(timer);
      finish();
    };
    if (scriptEl && !scriptReady) {
      scriptEl.addEventListener("error", onScriptError, { once: true });
    }
    const timer = window.setTimeout(finish, timeoutMs);
    analyticsWindow.gtag?.("event", event, {
      ...cleanParams,
      transport_type: "beacon",
      event_callback: () => {
        window.clearTimeout(timer);
        finish();
      }
    });
  });
}
