"use client";

import { useNewYearCountdown } from "@/lib/clientTime";
import { splitDuration } from "@/lib/newYear";

const UNITS = ["days", "hours", "minutes", "seconds"] as const;

const pad = (n: number) => String(n).padStart(2, "0");

/** Live countdown to 1 January (or a celebration message during January). */
export default function Countdown() {
  const info = useNewYearCountdown();

  if (info?.celebrating) {
    return (
      <p
        role="status"
        className="mx-auto inline-flex items-center gap-2 rounded-full border border-gold-300/30 bg-gold-300/10 px-5 py-2.5 text-base font-medium text-gold-200 sm:text-lg"
      >
        <span aria-hidden="true">🎉</span>
        It&apos;s {info.year}! Wishing you a sparkling year ahead
      </p>
    );
  }

  const parts = info ? splitDuration(info.msLeft) : null;

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-xs font-medium uppercase tracking-[0.28em] text-gold-200/80">
        {info ? `Countdown to ${info.year}` : "Countdown to the New Year"}
      </p>
      <div role="timer" aria-live="off" className="grid grid-cols-4 gap-2.5 sm:gap-4">
        {UNITS.map((unit) => (
          <div
            key={unit}
            className="flex w-[4.4rem] flex-col items-center rounded-2xl border border-white/10 bg-white/[0.06] py-3 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.6)] backdrop-blur-md sm:w-24 sm:py-4"
          >
            <span className="font-display text-3xl font-bold tabular-nums text-white sm:text-5xl">
              {parts ? (unit === "days" ? parts[unit] : pad(parts[unit])) : "--"}
            </span>
            <span className="mt-1 text-[0.65rem] uppercase tracking-widest text-white/55 sm:text-xs">
              {unit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
