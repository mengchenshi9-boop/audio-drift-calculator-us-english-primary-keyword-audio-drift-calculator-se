"use client";

import { useEffect } from "react";
import { siteConfig } from "@/lib/site-config";

// Renders nothing. On the production build only, this reads the owner's
// analyticsTags once and appends each vendor's loader script to <head>,
// writing each vendor's bootstrap as ordinary code (never script text).
// A module-level guard keeps the effect from appending twice if it ever
// runs more than once.
let analyticsAppended = false;

export default function AnalyticsTags() {
  useEffect(() => {
    if (analyticsAppended) return;
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = siteConfig?.analyticsTags;
    if (!tags || typeof tags !== "object") return;
    analyticsAppended = true;

    const script = (src: string) => {
      const el = document.createElement("script");
      el.src = src;
      el.async = true;
      document.head.appendChild(el);
    };

    if (typeof tags.ga4 === "string" && tags.ga4) {
      const w = window as unknown as {
        dataLayer?: unknown[];
        gtag?: (...args: unknown[]) => void;
      };
      w.dataLayer = w.dataLayer || [];
      w.gtag = function gtag(...args: unknown[]) {
        w.dataLayer!.push(args);
      };
      w.gtag("js", new Date());
      w.gtag("config", tags.ga4);
      script(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`);
    }

    if (typeof tags.gtm === "string" && tags.gtm) {
      const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      script(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtm)}`);
    }

    if (typeof tags.clarity === "string" && tags.clarity) {
      const w = window as unknown as {
        clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
      };
      w.clarity =
        w.clarity ||
        function clarity(...args: unknown[]) {
          (w.clarity!.q = w.clarity!.q || []).push(args);
        };
      script(`https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity)}`);
    }

    if (typeof tags.cloudflare === "string" && tags.cloudflare) {
      const el = document.createElement("script");
      el.src = "https://static.cloudflareinsights.com/beacon.min.js";
      el.defer = true;
      el.setAttribute("data-cf-beacon", JSON.stringify({ token: tags.cloudflare }));
      document.head.appendChild(el);
    }

    const plausible = tags.plausible as { src?: unknown; domain?: unknown } | undefined;
    if (plausible && typeof plausible.src === "string" && plausible.src) {
      try {
        if (new URL(plausible.src).protocol === "https:" && typeof plausible.domain === "string" && plausible.domain) {
          const el = document.createElement("script");
          el.src = plausible.src;
          el.defer = true;
          el.setAttribute("data-domain", plausible.domain);
          document.head.appendChild(el);
        }
      } catch {
        // An invalid plausible.src is skipped, never thrown.
      }
    }
  }, []);

  return null;
}
