import type { AspectId, ShapeId } from "./types";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface AspectOption {
  id: AspectId;
  label: string;
  note: string;
  width: number;
  height: number;
}

export const ASPECTS: AspectOption[] = [
  { id: "square", label: "Square", note: "Feed · 1:1", width: 1080, height: 1080 },
  { id: "portrait", label: "Portrait", note: "Post · 4:5", width: 1080, height: 1350 },
  { id: "story", label: "Story", note: "Status · 9:16", width: 1080, height: 1920 },
];

export interface CardLayout {
  width: number;
  height: number;
  /** Bounding box of the photo window. */
  window: Rect;
  greetingY: number;
  greetingSize: number;
  yearY: number;
  yearSize: number;
  messageY: number;
  messageSize: number;
  nameY: number;
  nameSize: number;
  /** Areas that hold text; decorations keep out of them. */
  textBands: Rect[];
}

function makeLayout(
  width: number,
  height: number,
  win: Rect,
  t: {
    greetingY: number;
    greetingSize: number;
    yearY: number;
    yearSize: number;
    messageY: number;
    messageSize: number;
    nameY: number;
    nameSize: number;
  },
): CardLayout {
  const headerTop = t.greetingY - t.greetingSize * 0.62;
  const headerBottom = t.yearY + t.yearSize * 0.62;
  const footerTop = t.messageY - t.messageSize * 0.9;
  const footerBottom = t.nameY + t.nameSize * 0.8;
  return {
    width,
    height,
    window: win,
    ...t,
    textBands: [
      { x: 70, y: headerTop, w: width - 140, h: headerBottom - headerTop },
      { x: 70, y: footerTop, w: width - 140, h: footerBottom - footerTop },
    ],
  };
}

const LAYOUTS: Record<AspectId, CardLayout> = {
  square: makeLayout(1080, 1080, { x: 110, y: 268, w: 860, h: 532 }, {
    greetingY: 128,
    greetingSize: 108,
    yearY: 220,
    yearSize: 86,
    messageY: 868,
    messageSize: 36,
    nameY: 982,
    nameSize: 50,
  }),
  portrait: makeLayout(1080, 1350, { x: 100, y: 372, w: 880, h: 660 }, {
    greetingY: 160,
    greetingSize: 124,
    yearY: 288,
    yearSize: 110,
    messageY: 1100,
    messageSize: 42,
    nameY: 1246,
    nameSize: 58,
  }),
  story: makeLayout(1080, 1920, { x: 90, y: 600, w: 900, h: 860 }, {
    greetingY: 342,
    greetingSize: 132,
    yearY: 484,
    yearSize: 124,
    messageY: 1552,
    messageSize: 46,
    nameY: 1704,
    nameSize: 62,
  }),
};

export function getLayout(aspect: AspectId): CardLayout {
  return LAYOUTS[aspect];
}

export interface ShapeGeometry {
  path: Path2D;
  /** The photo is scaled to cover this box. */
  box: Rect;
}

export function roundedRect(
  path: CanvasPath,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  path.moveTo(x + rr, y);
  path.arcTo(x + w, y, x + w, y + h, rr);
  path.arcTo(x + w, y + h, x, y + h, rr);
  path.arcTo(x, y + h, x, y, rr);
  path.arcTo(x, y, x + w, y, rr);
  path.closePath();
}

/** Builds the outline of the photo window for a given shape. Client-only (Path2D). */
export function getShapeGeometry(shape: ShapeId, win: Rect): ShapeGeometry {
  const path = new Path2D();
  const cx = win.x + win.w / 2;
  const cy = win.y + win.h / 2;

  switch (shape) {
    case "circle": {
      const d = Math.min(win.w, win.h);
      path.arc(cx, cy, d / 2, 0, Math.PI * 2);
      return { path, box: { x: cx - d / 2, y: cy - d / 2, w: d, h: d } };
    }
    case "arch": {
      const w = Math.min(win.w, win.h * 0.82);
      const x = cx - w / 2;
      const r = w / 2;
      path.moveTo(x, win.y + win.h);
      path.lineTo(x, win.y + r);
      path.arc(cx, win.y + r, r, Math.PI, 0);
      path.lineTo(x + w, win.y + win.h);
      path.closePath();
      return { path, box: { x, y: win.y, w, h: win.h } };
    }
    case "heart": {
      const w = Math.min(win.w, win.h * 1.05);
      const h = w * 0.92;
      const top = cy - h / 2;
      const curve = h * 0.3;
      path.moveTo(cx, top + curve);
      path.bezierCurveTo(cx, top, cx - w / 2, top, cx - w / 2, top + curve);
      path.bezierCurveTo(
        cx - w / 2,
        top + (h + curve) / 2,
        cx,
        top + (h + curve) / 2,
        cx,
        top + h,
      );
      path.bezierCurveTo(
        cx,
        top + (h + curve) / 2,
        cx + w / 2,
        top + (h + curve) / 2,
        cx + w / 2,
        top + curve,
      );
      path.bezierCurveTo(cx + w / 2, top, cx, top, cx, top + curve);
      path.closePath();
      return { path, box: { x: cx - w / 2, y: top, w, h } };
    }
    default: {
      roundedRect(path, win.x, win.y, win.w, win.h, 64);
      return { path, box: win };
    }
  }
}
