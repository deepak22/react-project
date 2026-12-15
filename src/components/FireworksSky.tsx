"use client";

import { useEffect, useRef } from "react";

interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  hue: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  hue: number;
  size: number;
}

/**
 * Fireworks that fill their (positioned) parent. Rockets launch on their own and
 * on every tap/click inside the parent. Pauses off-screen and in hidden tabs, and
 * does nothing at all when the visitor prefers reduced motion.
 */
export default function FireworksSky({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !parent || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMotion.matches) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let lastTime = 0;
    let nextLaunch = 0;
    let onScreen = true;
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const launch = (x = 0.1 * width + Math.random() * 0.8 * width) => {
      rockets.push({
        x,
        y: height + 10,
        vy: -(7 + Math.random() * 3),
        targetY: height * (0.12 + Math.random() * 0.4),
        hue: Math.floor(Math.random() * 360),
      });
    };

    const explode = (x: number, y: number, hue: number) => {
      const count = 70 + Math.floor(Math.random() * 40);
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.2;
        const speed = 1.5 + Math.random() * 3.6;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.008 + Math.random() * 0.01,
          hue: hue + (Math.random() - 0.5) * 40,
          size: 1.2 + Math.random() * 1.6,
        });
      }
    };

    const tick = (time: number) => {
      frame = 0;
      if (!onScreen || document.hidden) {
        lastTime = 0;
        return;
      }
      const dt = lastTime ? Math.min(2.5, (time - lastTime) / 16.67) : 1;
      lastTime = time;

      // Fade the previous frame into transparency to leave glowing trails.
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      if (time > nextLaunch) {
        launch();
        nextLaunch = time + 700 + Math.random() * 1400;
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy * dt;
        r.vy += 0.02 * dt;
        ctx.fillStyle = `hsl(${r.hue} 100% 80%)`;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
        ctx.fill();
        if (r.y <= r.targetY || r.vy >= -1) {
          explode(r.x, r.y, r.hue);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.vx *= 0.985;
        s.vy = s.vy * 0.985 + 0.035 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= s.decay * dt;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `hsl(${s.hue} 100% ${55 + s.life * 25}% / ${s.life})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (0.6 + s.life * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }

      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (target?.closest("a, button, input, textarea, select, [data-no-fireworks]")) return;
      const rect = canvas.getBoundingClientRect();
      launch(event.clientX - rect.left);
      start();
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) start();
    });

    const onVisibility = () => {
      if (!document.hidden) start();
    };

    resize();
    observer.observe(canvas);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    parent.addEventListener("pointerdown", onPointerDown);
    start();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      parent.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
