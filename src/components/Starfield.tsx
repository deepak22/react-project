import { mulberry32 } from "@/lib/prng";

interface Star {
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
}

// Deterministic, so the server HTML is stable (no Math.random during prerender).
const STARS: Star[] = (() => {
  const rand = mulberry32(2027);
  return Array.from({ length: 70 }, () => ({
    left: `${(rand() * 100).toFixed(2)}%`,
    top: `${(rand() * 100).toFixed(2)}%`,
    size: 1 + Math.round(rand() * 2),
    delay: `${(rand() * 6).toFixed(2)}s`,
    duration: `${(2.4 + rand() * 3.2).toFixed(2)}s`,
  }));
})();

/** Fixed night-sky backdrop: gradient wash + twinkling stars. Purely decorative. */
export default function Starfield() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 55% at 50% -5%, rgba(86,64,200,0.45), transparent 60%), radial-gradient(ellipse 60% 40% at 90% 40%, rgba(255,92,207,0.12), transparent 60%), radial-gradient(ellipse 60% 45% at 5% 75%, rgba(245,194,66,0.10), transparent 60%)",
        }}
      />
      {STARS.map((star, i) => (
        <span
          key={i}
          className="absolute animate-twinkle rounded-full bg-white"
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            animationDelay: star.delay,
            animationDuration: star.duration,
          }}
        />
      ))}
    </div>
  );
}
