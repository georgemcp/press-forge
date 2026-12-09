"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  isAdminAnalyticsBlockedPath,
  rememberFirstTouchSource,
  sanitizeAnalyticsPath
} from "@/lib/analytics/attribution";

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  __trimproofGaConfigured?: boolean;
  __trimproofGaScriptInjected?: boolean;
  __trimproofGtmOnly?: boolean;
  __trimproofLoadVendorScripts?: () => void;
};

function ensureGtagQueue(win: AnalyticsWindow) {
  win.dataLayer = win.dataLayer || [];
  if (typeof win.gtag !== "function") {
    // Must push real `arguments` object so gtag.js processes queued commands.
    win.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      win.dataLayer!.push(arguments);
    };
  }
}

function injectExternalScript(id: string, src: string) {
  if (typeof document === "undefined" || document.getElementById(id)) {
    return;
  }
  const script = document.createElement("script");
  script.id = id;
  script.async = true;
  script.src = src;
  script.addEventListener("load", () => {
    script.dataset.loaded = "1";
  }, { once: true });
  script.addEventListener("error", () => {
    script.dataset.error = "1";
  }, { once: true });
  document.head.appendChild(script);
}

export function AnalyticsTags() {
  const pathname = usePathname();
  const lastTrackedPathRef = useRef<string | null>(null);
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  const gtmId = process.env.NEXT_PUBLIC_GTM_CONTAINER_ID?.trim();
  const blocked = isAdminAnalyticsBlockedPath(pathname);

  useEffect(() => {
    if (blocked || (!gaId && !gtmId) || typeof window === "undefined") {
      return;
    }

    const win = window as AnalyticsWindow;
    // Set GTM-only mode synchronously so early events before lazy load never double-fire.
    win.__trimproofGtmOnly = Boolean(gtmId && !gaId);
    rememberFirstTouchSource();
    ensureGtagQueue(win);

    if (gaId && !win.__trimproofGaConfigured) {
      win.__trimproofGaConfigured = true;
      win.gtag!("js", new Date());
      win.gtag!("config", gaId, {
        send_page_view: false,
        anonymize_ip: true
      });
    }

    let loaded = Boolean(win.__trimproofGaScriptInjected);
    const loadVendorScripts = () => {
      if (loaded || isAdminAnalyticsBlockedPath(window.location?.pathname)) {
        return;
      }
      loaded = true;
      win.__trimproofGaScriptInjected = true;
      if (gaId) {
        injectExternalScript("trimproof-gtag-js", `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`);
      } else if (gtmId) {
        win.dataLayer = win.dataLayer || [];
        win.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
        injectExternalScript("trimproof-gtm-js", `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`);
      }
      cleanupListeners();
    };
    win.__trimproofLoadVendorScripts = loadVendorScripts;

    const interactionEvents = ["pointerdown", "keydown", "touchstart", "scroll", "submit"] as const;
    const cleanupListeners = () => {
      for (const evt of interactionEvents) {
        window.removeEventListener(evt, loadVendorScripts);
      }
    };

    if (!loaded) {
      for (const evt of interactionEvents) {
        window.addEventListener(evt, loadVendorScripts, { once: true, passive: true });
      }
    }

    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    const scheduleAfterLoad = () => {
      idleTimer = setTimeout(() => {
        if ("requestIdleCallback" in window && typeof window.requestIdleCallback === "function") {
          window.requestIdleCallback(() => loadVendorScripts(), { timeout: 1500 });
        } else {
          loadVendorScripts();
        }
      }, 3200);
    };

    if (!loaded) {
      if (document.readyState === "complete") {
        scheduleAfterLoad();
      } else {
        window.addEventListener("load", scheduleAfterLoad, { once: true });
      }
    }

    return () => {
      if (idleTimer) {
        clearTimeout(idleTimer);
      }
      window.removeEventListener("load", scheduleAfterLoad);
      cleanupListeners();
    };
  }, [blocked, gaId, gtmId]);

  useEffect(() => {
    if (blocked || (!gaId && !gtmId) || typeof window === "undefined") {
      return;
    }
    const win = window as AnalyticsWindow;
    ensureGtagQueue(win);
    const firstTouchRef = rememberFirstTouchSource();
    const sanitizedPath = sanitizeAnalyticsPath(pathname, window.location.search);
    if (!sanitizedPath || lastTrackedPathRef.current === sanitizedPath) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      if (
        isAdminAnalyticsBlockedPath(window.location?.pathname) ||
        lastTrackedPathRef.current === sanitizedPath
      ) {
        return;
      }
      lastTrackedPathRef.current = sanitizedPath;
      const pagePayload = {
        page_path: sanitizedPath,
        page_location: `${window.location.origin}${sanitizedPath}`,
        page_title: document.title,
        ...(firstTouchRef ? { traffic_origin: firstTouchRef } : {})
      };
      if (gaId) {
        win.gtag?.("event", "page_view", pagePayload);
      } else if (gtmId) {
        win.dataLayer?.push({
          event: "page_view",
          ...pagePayload
        });
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [blocked, gaId, gtmId, pathname]);

  return null;
}
