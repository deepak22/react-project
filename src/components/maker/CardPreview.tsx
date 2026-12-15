"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { drawBase, drawDynamic, hitSticker, hitWindow, type FontFamilies } from "@/lib/drawCard";
import { getLayout, getShapeGeometry } from "@/lib/layout";
import { getTheme } from "@/lib/themes";
import {
  clamp,
  PHOTO_SCALE_MAX,
  PHOTO_SCALE_MIN,
  STICKER_SIZE_MAX,
  STICKER_SIZE_MIN,
  type CardState,
  type PhotoTransform,
  type Sticker,
} from "@/lib/types";

interface Metrics {
  cx: number;
  cy: number;
  dist: number;
  angle: number;
  count: number;
}

/**
 * What a drag / pinch currently manipulates. `start` is the value when the pointers
 * last (re)based, `last` the most recently applied one (React state can lag a frame).
 */
type Gesture =
  | { kind: "photo"; start: PhotoTransform; last: PhotoTransform; base: Metrics }
  | { kind: "sticker"; id: number; start: Sticker; last: Sticker; base: Metrics };

type Target = { kind: "photo" } | { kind: "sticker"; id: number };

interface Props {
  card: CardState;
  /** Resolved year text (the card's own value or the auto-detected one). */
  year: string;
  fonts: FontFamilies | null;
  fontsVersion: number;
  selectedId: number | null;
  /** The element html2canvas captures when exporting. */
  exportRef: RefObject<HTMLDivElement | null>;
  onSelect: (id: number | null) => void;
  onTransform: (transform: PhotoTransform) => void;
  onStickerChange: (id: number, patch: Partial<Sticker>) => void;
  onStickerRemove: (id: number) => void;
  onRequestPhoto: () => void;
}

const normalizeAngle = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;

export default function CardPreview(props: Props) {
  const {
    card,
    year,
    fonts,
    fontsVersion,
    selectedId,
    exportRef,
    onSelect,
    onTransform,
    onStickerChange,
    onStickerRemove,
    onRequestPhoto,
  } = props;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const baseRef = useRef<{ key: string; canvas: HTMLCanvasElement } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<Gesture | null>(null);
  const tap = useRef<{ x: number; y: number } | null>(null);
  const latest = useRef(props);

  useLayoutEffect(() => {
    latest.current = props;
  });

  const layout = getLayout(card.aspectId);
  const selected = card.stickers.find((s) => s.id === selectedId) ?? null;

  /* ----------------------------- drawing ----------------------------- */

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !fonts) return;
    const L = getLayout(card.aspectId);
    if (canvas.width !== L.width || canvas.height !== L.height) {
      canvas.width = L.width;
      canvas.height = L.height;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const theme = getTheme(card.themeId);
    const key = [
      card.themeId,
      card.aspectId,
      card.shape,
      card.greeting,
      year,
      card.message,
      card.name,
      fontsVersion,
    ].join("\u0001");

    let base = baseRef.current;
    if (!base || base.key !== key) {
      const offscreen = base?.canvas ?? document.createElement("canvas");
      offscreen.width = L.width;
      offscreen.height = L.height;
      const offCtx = offscreen.getContext("2d");
      if (!offCtx) return;
      drawBase(offCtx, {
        aspectId: card.aspectId,
        shape: card.shape,
        theme,
        fonts,
        greeting: card.greeting,
        year,
        message: card.message,
        name: card.name,
      });
      base = { key, canvas: offscreen };
      baseRef.current = base;
    }

    drawDynamic(ctx, base.canvas, {
      aspectId: card.aspectId,
      shape: card.shape,
      theme,
      fonts,
      photo: card.photo,
      transform: card.transform,
      stickers: card.stickers,
      showPlaceholder: true,
    });
  }, [
    card.themeId,
    card.aspectId,
    card.shape,
    card.greeting,
    card.message,
    card.name,
    card.photo,
    card.transform,
    card.stickers,
    year,
    fonts,
    fontsVersion,
  ]);

  /* ---------------------- Ctrl/⌘ + wheel / pinch zoom ---------------------- */

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Native listener: React's onWheel is passive and could not preventDefault.
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return; // plain scrolling still scrolls the page
      const { card: c, selectedId: sid, onTransform: setTransform, onStickerChange: setSticker } =
        latest.current;
      const factor = Math.exp(clamp(-event.deltaY * 0.01, -0.2, 0.2));
      const sticker = c.stickers.find((s) => s.id === sid);
      if (sticker) {
        event.preventDefault();
        setSticker(sticker.id, {
          size: clamp(sticker.size * factor, STICKER_SIZE_MIN, STICKER_SIZE_MAX),
        });
      } else if (c.photo) {
        event.preventDefault();
        setTransform({
          ...c.transform,
          scale: clamp(c.transform.scale * factor, PHOTO_SCALE_MIN, PHOTO_SCALE_MAX),
        });
      }
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, []);

  /* ------------------------------ gestures ------------------------------ */

  const toCard = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const measure = (): Metrics => {
    const pts = [...pointers.current.values()];
    const count = pts.length;
    const cx = pts.reduce((sum, p) => sum + p.x, 0) / count;
    const cy = pts.reduce((sum, p) => sum + p.y, 0) / count;
    if (count >= 2) {
      const [a, b] = pts;
      return {
        cx,
        cy,
        count,
        dist: Math.hypot(b.x - a.x, b.y - a.y),
        angle: Math.atan2(b.y - a.y, b.x - a.x),
      };
    }
    return { cx, cy, count, dist: 0, angle: 0 };
  };

  /** (Re)starts a gesture from the current pointer positions. */
  const beginGesture = (target: Target | null) => {
    const previous = gesture.current;
    if (!target || pointers.current.size === 0) {
      gesture.current = null;
      return;
    }
    const base = measure();
    const { card: c } = latest.current;
    if (target.kind === "photo") {
      const start = previous?.kind === "photo" ? previous.last : { ...c.transform };
      gesture.current = { kind: "photo", start, last: start, base };
    } else {
      const start =
        previous?.kind === "sticker" && previous.id === target.id
          ? previous.last
          : c.stickers.find((s) => s.id === target.id);
      gesture.current = start ? { kind: "sticker", id: target.id, start, last: start, base } : null;
    }
  };

  const targetOf = (g: Gesture | null): Target | null =>
    !g ? null : g.kind === "photo" ? { kind: "photo" } : { kind: "sticker", id: g.id };

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const canvas = event.currentTarget;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      /* pointer already gone */
    }

    const pos = toCard(event.clientX, event.clientY);
    const isFirst = pointers.current.size === 0;
    pointers.current.set(event.pointerId, pos);
    const { card: c } = latest.current;

    if (isFirst) {
      const L = getLayout(c.aspectId);
      const sticker = hitSticker(c.stickers, L.width, L.height, pos.x, pos.y);
      tap.current = null;
      if (sticker) {
        onSelect(sticker.id);
        beginGesture({ kind: "sticker", id: sticker.id });
      } else if (hitWindow(ctx, c.aspectId, c.shape, pos.x, pos.y)) {
        onSelect(null);
        if (c.photo) beginGesture({ kind: "photo" });
        else {
          gesture.current = null;
          tap.current = pos; // a tap on the empty window opens the file picker
        }
      } else {
        onSelect(null);
        gesture.current = null;
      }
    } else {
      // A second finger joins: pinch whatever the first finger was moving.
      tap.current = null;
      const current = targetOf(gesture.current);
      if (current) beginGesture(current);
      else if (c.photo) beginGesture({ kind: "photo" });
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    const pos = toCard(event.clientX, event.clientY);
    pointers.current.set(event.pointerId, pos);

    const start = tap.current;
    if (start && Math.hypot(pos.x - start.x, pos.y - start.y) > 14) tap.current = null;

    const g = gesture.current;
    if (!g) return;

    const m = measure();
    const dx = m.cx - g.base.cx;
    const dy = m.cy - g.base.cy;
    const pinching = m.count >= 2 && g.base.count >= 2 && g.base.dist > 0;
    const ratio = pinching ? m.dist / g.base.dist : 1;
    const turn = pinching ? ((m.angle - g.base.angle) * 180) / Math.PI : 0;

    const { card: c } = latest.current;
    const L = getLayout(c.aspectId);

    if (g.kind === "photo") {
      const { box } = getShapeGeometry(c.shape, L.window);
      const from = g.start;
      const next: PhotoTransform = {
        ...from,
        x: clamp(from.x + dx / box.w, -1.5, 1.5),
        y: clamp(from.y + dy / box.w, -1.5, 1.5),
        scale: clamp(from.scale * ratio, PHOTO_SCALE_MIN, PHOTO_SCALE_MAX),
        rotation: normalizeAngle(from.rotation + turn),
      };
      g.last = next;
      onTransform(next);
    } else {
      const from = g.start;
      const patch = {
        x: clamp(from.x + dx / L.width, -0.05, 1.05),
        y: clamp(from.y + dy / L.height, -0.05, 1.05),
        size: clamp(from.size * ratio, STICKER_SIZE_MIN, STICKER_SIZE_MAX),
        rotation: from.rotation + turn,
      };
      g.last = { ...from, ...patch };
      onStickerChange(g.id, patch);
    }
  };

  const endPointer = (event: ReactPointerEvent<HTMLCanvasElement>, cancelled: boolean) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.delete(event.pointerId);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }

    if (pointers.current.size === 0) {
      const wasTap = tap.current;
      tap.current = null;
      gesture.current = null;
      if (wasTap && !cancelled) onRequestPhoto();
      return;
    }

    // One finger lifted during a pinch: continue as a plain drag from here.
    beginGesture(targetOf(gesture.current));
  };

  /* ------------------------------ keyboard ------------------------------ */

  const handleKeyDown = (event: KeyboardEvent<HTMLCanvasElement>) => {
    const step = event.shiftKey ? 3 : 1;
    let handled = true;

    const move = (dx: number, dy: number) => {
      if (selected) {
        onStickerChange(selected.id, {
          x: clamp(selected.x + dx * 0.01 * step, -0.05, 1.05),
          y: clamp(selected.y + dy * 0.01 * step, -0.05, 1.05),
        });
      } else if (card.photo) {
        onTransform({
          ...card.transform,
          x: clamp(card.transform.x + dx * 0.02 * step, -1.5, 1.5),
          y: clamp(card.transform.y + dy * 0.02 * step, -1.5, 1.5),
        });
      }
    };
    const zoom = (factor: number) => {
      if (selected) {
        onStickerChange(selected.id, {
          size: clamp(selected.size * factor, STICKER_SIZE_MIN, STICKER_SIZE_MAX),
        });
      } else if (card.photo) {
        onTransform({
          ...card.transform,
          scale: clamp(card.transform.scale * factor, PHOTO_SCALE_MIN, PHOTO_SCALE_MAX),
        });
      }
    };
    const turn = (deg: number) => {
      if (selected) onStickerChange(selected.id, { rotation: selected.rotation + deg });
      else if (card.photo) {
        onTransform({ ...card.transform, rotation: normalizeAngle(card.transform.rotation + deg) });
      }
    };

    switch (event.key) {
      case "ArrowLeft":
        move(-1, 0);
        break;
      case "ArrowRight":
        move(1, 0);
        break;
      case "ArrowUp":
        move(0, -1);
        break;
      case "ArrowDown":
        move(0, 1);
        break;
      case "+":
      case "=":
        zoom(1.06);
        break;
      case "-":
      case "_":
        zoom(1 / 1.06);
        break;
      case "[":
        turn(-5);
        break;
      case "]":
        turn(5);
        break;
      case "Delete":
      case "Backspace":
        if (selected) onStickerRemove(selected.id);
        else handled = false;
        break;
      case "Escape":
        onSelect(null);
        break;
      default:
        handled = false;
    }
    if (handled) event.preventDefault();
  };

  const interactive = card.photo !== null || card.stickers.length > 0;
  const ratio = layout.width / layout.height;

  return (
    <div
      className="mx-auto w-full [--card-max-h:58svh] lg:[--card-max-h:min(72svh,calc(100svh_-_15rem))]"
      style={{ maxWidth: `min(100%, calc(var(--card-max-h) * ${ratio}))` }}
    >
      <div className="overflow-hidden rounded-2xl shadow-[0_30px_80px_-24px_rgba(0,0,0,0.9)] ring-1 ring-white/15">
        {/* html2canvas captures this node. Keep it free of modern CSS colour functions. */}
        <div
          ref={exportRef}
          className="relative"
          style={{ aspectRatio: `${layout.width} / ${layout.height}`, backgroundColor: "#000000" }}
        >
          <canvas
            ref={canvasRef}
            width={layout.width}
            height={layout.height}
            tabIndex={0}
            role="img"
            aria-label={
              card.photo
                ? "New Year card preview. Drag to move your photo, pinch or press plus and minus to zoom."
                : "New Year card preview. Tap the photo area to add a photo."
            }
            className={`block h-full w-full select-none focus-visible:-outline-offset-4 focus-visible:outline-2 focus-visible:outline-gold-300 ${
              interactive ? "touch-none" : "touch-pan-y"
            } ${card.photo ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={(e) => endPointer(e, false)}
            onPointerCancel={(e) => endPointer(e, true)}
            onKeyDown={handleKeyDown}
          />

          {selected && (
            <div data-html2canvas-ignore="true" className="pointer-events-none absolute inset-0">
              <div
                className="absolute rounded-lg border-2 border-dashed border-white/90"
                style={{
                  left: `${selected.x * 100}%`,
                  top: `${selected.y * 100}%`,
                  width: `${selected.size * 125}%`,
                  aspectRatio: "1",
                  transform: `translate(-50%, -50%) rotate(${selected.rotation}deg)`,
                }}
              >
                <button
                  type="button"
                  aria-label="Remove sticker"
                  onClick={() => onStickerRemove(selected.id)}
                  className="pointer-events-auto absolute -right-3.5 -top-3.5 grid size-7 place-items-center rounded-full bg-rose-500 text-sm font-bold text-white shadow-lg transition hover:bg-rose-400 focus-visible:outline-2 focus-visible:outline-white"
                >
                  ×
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
