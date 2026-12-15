"use client";

import { useEffect, useRef } from "react";
import { drawStickerShape, type StickerKind } from "@/lib/stickers";

/** Small canvas preview of a sticker, drawn with the same code as the card. */
export default function StickerThumb({ kind, size = 44 }: { kind: StickerKind; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.translate(size / 2, size / 2);
    drawStickerShape(ctx, kind, size * 0.92);
  }, [kind, size]);

  return <canvas ref={ref} aria-hidden="true" style={{ width: size, height: size }} />;
}
