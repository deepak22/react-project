"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { ADSENSE_CLIENT, ADS_ENABLED, AD_SLOTS, SITE_HOST, type AdSlotName } from "@/lib/site";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const noopSubscribe = () => () => {};

/** Current hostname on the client, "" during server render. */
function useHostname(): string {
  return useSyncExternalStore(
    noopSubscribe,
    () => window.location.hostname.replace(/^www\./, ""),
    () => "",
  );
}

/**
 * A responsive Google AdSense display ad, clearly labelled "Advertisement".
 *
 * It renders nothing unless ALL of these hold, which keeps the site policy-safe:
 *  - production build and ads not switched off,
 *  - an ad unit ID is configured for this placement,
 *  - the page is served from the real domain (never localhost, previews or *.vercel.app),
 *    so test traffic can't create invalid impressions.
 *
 * Height is reserved up front to avoid layout shift, and the whole block hides itself if
 * Google reports the slot as unfilled.
 */
export default function AdSlot({ name, className = "" }: { name: AdSlotName; className?: string }) {
  const slot = AD_SLOTS[name];
  const hostname = useHostname();
  const insRef = useRef<HTMLModElement>(null);
  const allowed = ADS_ENABLED && slot !== "" && hostname === SITE_HOST;

  useEffect(() => {
    const el = insRef.current;
    if (!allowed || !el || el.dataset.adsbygoogleStatus) return; // never push twice
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (error) {
      console.error("AdSense error", error);
    }
  }, [allowed]);

  if (!allowed) return null;

  return (
    <aside
      aria-label="Advertisement"
      className={`mx-auto w-full max-w-4xl px-4 sm:px-6 [&:has(ins[data-ad-status=unfilled])]:hidden ${className}`}
    >
      <p className="mb-1.5 text-center text-[0.65rem] font-medium uppercase tracking-[0.2em] text-white/35">
        Advertisement
      </p>
      <div className="min-h-[100px] overflow-hidden rounded-xl sm:min-h-[120px]">
        <ins
          ref={insRef}
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
