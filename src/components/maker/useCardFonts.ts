"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { fontLoadSpecs, type FontFamilies } from "@/lib/drawCard";

let cached: FontFamilies | null = null;

/**
 * Resolves the canvas font stacks from the CSS variables next/font defines on <html>.
 * next/font hashes the real family names, so the canvas can't hard-code them.
 */
function readFontFamilies(): FontFamilies {
  if (cached) return cached;
  const styles = getComputedStyle(document.documentElement);
  const pick = (variable: string, fallback: string) => {
    const value = styles.getPropertyValue(variable).trim();
    return value ? `${value}, ${fallback}` : fallback;
  };
  cached = {
    script: pick("--font-great-vibes", "cursive"),
    serif: pick("--font-playfair", "Georgia, serif"),
    playful: pick("--font-fredoka", "system-ui, sans-serif"),
    sans: pick("--font-geist-sans", "system-ui, sans-serif"),
  };
  return cached;
}

const subscribe = () => () => {};

/**
 * Returns the card font stacks (null on the server) and a `version` that bumps once
 * the web fonts have finished loading, so the canvas can redraw with real glyphs.
 */
export function useCardFonts(): { fonts: FontFamilies | null; version: number } {
  const fonts = useSyncExternalStore(subscribe, readFontFamilies, () => null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!fonts || !document.fonts) return;
    let cancelled = false;
    const sample = "Happy New Year 0123456789 Año";
    Promise.allSettled(fontLoadSpecs(fonts).map((spec) => document.fonts.load(spec, sample))).then(
      () => {
        if (!cancelled) setVersion((v) => v + 1);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [fonts]);

  return { fonts, version };
}
