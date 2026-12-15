/**
 * Central site + AdSense configuration.
 *
 * The AdSense publisher ID is public by design (it appears in every page's HTML),
 * so it is safe to keep in source. Ad *unit* IDs and the contact e-mail are read
 * from environment variables so they can be set in Vercel without a code change
 * (see `.env.example`).
 */
export const SITE_NAME = "Photo Frame Generator";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://photoframegenerator.com").replace(
  /\/$/,
  "",
);
export const SITE_HOST = new URL(SITE_URL).hostname.replace(/^www\./, "");

export const ADSENSE_CLIENT = "ca-pub-6822589791037601";
export const ADSENSE_PUBLISHER = "pub-6822589791037601";

/** Master switch: set NEXT_PUBLIC_ADS_ENABLED=false to turn all ads off. */
export const ADS_ENABLED =
  process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_ADS_ENABLED !== "false";

/** Ad unit (slot) IDs created in AdSense → Ads → By ad unit → Display ads. */
export const AD_SLOTS = {
  top: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP ?? "",
  middle: process.env.NEXT_PUBLIC_ADSENSE_SLOT_MIDDLE ?? "",
  bottom: process.env.NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM ?? "",
} as const;

export type AdSlotName = keyof typeof AD_SLOTS;

export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "";

/** Shown on the legal pages. Update when you change them. */
export const LEGAL_UPDATED = "December 16, 2026";
