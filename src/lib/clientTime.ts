"use client";

import { useSyncExternalStore } from "react";
import { getNewYearInfo, type NewYearInfo } from "./newYear";

/*
 * Client-only clocks built on useSyncExternalStore.
 *
 * With Cache Components, reading the current time while rendering would break
 * prerendering. useSyncExternalStore renders the server snapshot (`null`) on the
 * server and during hydration, then switches to the live value on the client,
 * so the static shell stays deterministic and there is no hydration mismatch.
 */

const noopSubscribe = () => () => {};

/** The New Year the visitor is (about to be) celebrating, or null on the server. */
export function useTargetYear(): number | null {
  return useSyncExternalStore(
    noopSubscribe,
    () => getNewYearInfo(new Date()).year,
    () => null,
  );
}

let cachedSeconds: number | null = null;

function subscribeToSeconds(onChange: () => void) {
  cachedSeconds = Math.floor(Date.now() / 1000);
  const id = setInterval(() => {
    cachedSeconds = Math.floor(Date.now() / 1000);
    onChange();
  }, 1000);
  return () => clearInterval(id);
}

function getSecondsSnapshot(): number {
  if (cachedSeconds === null) cachedSeconds = Math.floor(Date.now() / 1000);
  return cachedSeconds;
}

/** Info about the upcoming New Year, ticking once per second. Null on the server. */
export function useNewYearCountdown(): NewYearInfo | null {
  const seconds = useSyncExternalStore(
    subscribeToSeconds,
    getSecondsSnapshot,
    () => null,
  );
  return seconds === null ? null : getNewYearInfo(new Date(seconds * 1000));
}
