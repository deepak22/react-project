import type { CSSProperties } from "react";
import Countdown from "./Countdown";
import FireworksSky from "./FireworksSky";

interface Floater {
  emoji: string;
  className: string;
  tilt: string;
  delay: string;
}

const FLOATERS: Floater[] = [
  { emoji: "🥂", className: "left-[6%] top-[26%] text-5xl sm:text-6xl", tilt: "-12deg", delay: "0s" },
  { emoji: "🎆", className: "right-[7%] top-[22%] text-5xl sm:text-6xl", tilt: "10deg", delay: "1.2s" },
  { emoji: "🪩", className: "left-[10%] bottom-[16%] text-5xl sm:text-6xl", tilt: "8deg", delay: "2.1s" },
  { emoji: "🎊", className: "right-[11%] bottom-[18%] text-5xl sm:text-6xl", tilt: "-9deg", delay: "0.6s" },
  { emoji: "✨", className: "left-[24%] top-[14%] text-3xl", tilt: "0deg", delay: "1.8s" },
  { emoji: "🎉", className: "right-[25%] top-[12%] text-3xl", tilt: "14deg", delay: "2.6s" },
];

export default function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden px-4 pb-20 pt-32 text-center sm:pb-28 sm:pt-44">
      <FireworksSky />

      {FLOATERS.map((f) => (
        <span
          key={f.emoji}
          aria-hidden="true"
          className={`pointer-events-none absolute -z-0 hidden animate-float select-none opacity-90 drop-shadow-[0_8px_20px_rgba(0,0,0,0.5)] sm:block ${f.className}`}
          style={{ "--tilt": f.tilt, animationDelay: f.delay } as CSSProperties}
        >
          {f.emoji}
        </span>
      ))}

      <div className="relative z-10 mx-auto max-w-4xl animate-rise">
        <p className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-gold-100 backdrop-blur sm:text-sm">
          <span aria-hidden="true">🎇</span> Free New Year photo frames
        </p>

        <h1 className="text-balance font-display text-4xl font-black leading-[1.08] tracking-tight sm:text-7xl">
          Ring in the New Year
          <span className="mt-1 block animate-shimmer bg-linear-to-r from-gold-200 via-pink-300 to-gold-200 bg-clip-text pb-2 text-transparent [background-size:200%_auto]">
            in a frame made for you
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/75 sm:text-xl">
          Add your photo, pick a sparkling frame, sprinkle on some stickers and share it on
          WhatsApp, Gmail, Instagram and more, in under a minute.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href="#maker"
            className="animate-glow inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-linear-to-b from-gold-200 to-gold-500 px-8 py-3 text-base font-bold text-night-950 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-300 active:scale-[0.98]"
          >
            Create my card
            <span aria-hidden="true">→</span>
          </a>
          <a
            href="#how"
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/20 px-7 py-3 text-base font-semibold text-white/90 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-300"
          >
            How it works
          </a>
        </div>

        <div className="mt-14">
          <Countdown />
        </div>

        <p className="mt-8 text-xs text-white/45 sm:text-sm">
          Tap anywhere on the sky for fireworks <span aria-hidden="true">🎆</span>
        </p>
      </div>
    </section>
  );
}
