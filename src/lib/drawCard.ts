import {
  getLayout,
  getShapeGeometry,
  roundedRect,
  type CardLayout,
  type Rect,
} from "./layout";
import { hashString, mulberry32 } from "./prng";
import { drawStickerShape } from "./stickers";
import type { FontRole, Theme } from "./themes";
import type {
  AspectId,
  PhotoSource,
  PhotoTransform,
  ShapeId,
  Sticker,
} from "./types";

type Ctx = CanvasRenderingContext2D;

export interface FontFamilies {
  script: string;
  serif: string;
  playful: string;
  sans: string;
}

/** Visible width of the ring around the photo window. */
const RING_WIDTH = 14;

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

/**
 * Removes emoji from card text. Emoji glyphs are drawn from the visitor's OS font
 * (proprietary artwork that differs per device), so they never end up in a card.
 * Stickers are the original-art alternative.
 */
export function cleanCardText(text: string): string {
  return text.replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u20E3]/gu, "").replace(/\s+/g, " ").trim();
}

function linear(
  ctx: Ctx,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: readonly string[],
): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((color, i) =>
    g.addColorStop(stops.length === 1 ? 0 : i / (stops.length - 1), color),
  );
  return g;
}

/** "#rrggbb" + alpha → "rgba(...)". Theme colours are always 6-digit hex. */
function rgba(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

function inside(rects: readonly Rect[], x: number, y: number): boolean {
  return rects.some((r) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h);
}

/** Picks a random point that avoids the given rectangles (best effort). */
function pickPoint(
  rand: () => number,
  w: number,
  h: number,
  avoid: readonly Rect[],
  margin = 24,
): { x: number; y: number } {
  let x = 0;
  let y = 0;
  for (let i = 0; i < 40; i++) {
    x = margin + rand() * (w - margin * 2);
    y = margin + rand() * (h - margin * 2);
    if (!inside(avoid, x, y)) break;
  }
  return { x, y };
}

function fontFamily(fonts: FontFamilies, role: FontRole): string {
  return fonts[role];
}

function star4(ctx: Ctx, x: number, y: number, r: number, fill: string, glow = 0) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.14, y - r * 0.14, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.14, y + r * 0.14, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.14, y + r * 0.14, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.14, y - r * 0.14, x, y - r);
  ctx.closePath();
  if (glow > 0) {
    ctx.shadowColor = fill;
    ctx.shadowBlur = glow;
  }
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* Decorations                                                         */
/* ------------------------------------------------------------------ */

function burst(
  ctx: Ctx,
  cx: number,
  cy: number,
  radius: number,
  colors: readonly string[],
  rand: () => number,
) {
  const rays = 22 + Math.floor(rand() * 8);
  const offset = rand() * Math.PI;
  const main = colors[Math.floor(rand() * colors.length)];

  ctx.save();
  ctx.lineCap = "round";
  for (let i = 0; i < rays; i++) {
    const angle = offset + (i / rays) * Math.PI * 2;
    const r0 = radius * (0.2 + rand() * 0.1);
    const r1 = radius * (0.7 + rand() * 0.3);
    const color = i % 3 === 0 ? colors[Math.floor(rand() * colors.length)] : main;
    const x0 = cx + Math.cos(angle) * r0;
    const y0 = cy + Math.sin(angle) * r0;
    const x1 = cx + Math.cos(angle) * r1;
    const y1 = cy + Math.sin(angle) * r1;

    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, rgba(color, 0));
    g.addColorStop(1, rgba(color, 0.95));
    ctx.strokeStyle = g;
    ctx.lineWidth = 3 + rand() * 2.5;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();

    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x1, y1, 3 + rand() * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.34);
  glow.addColorStop(0, rgba(main, 0.55));
  glow.addColorStop(1, rgba(main, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  ctx.restore();
}

function snowflake(ctx: Ctx, x: number, y: number, r: number, color: string, alpha: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = Math.max(1.8, r * 0.1);
  ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(r * 0.26, -r * 0.8);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(-r * 0.26, -r * 0.8);
    ctx.stroke();
  }
  ctx.restore();
}

function confettiPiece(
  ctx: Ctx,
  x: number,
  y: number,
  color: string,
  rand: () => number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rand() * Math.PI * 2);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.92;
  const kind = Math.floor(rand() * 3);
  if (kind === 0) {
    ctx.fillRect(-11, -6, 22 + rand() * 10, 11 + rand() * 4);
  } else if (kind === 1) {
    ctx.beginPath();
    ctx.arc(0, 0, 7 + rand() * 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const s = 12 + rand() * 8;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s, s * 0.8);
    ctx.lineTo(-s, s * 0.8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function bubble(ctx: Ctx, x: number, y: number, r: number, color: string) {
  ctx.save();
  const fill = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  fill.addColorStop(0, rgba(color, 0.55));
  fill.addColorStop(1, rgba(color, 0.08));
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rgba(color, 0.7);
  ctx.lineWidth = Math.max(1.5, r * 0.07);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = Math.max(1.5, r * 0.09);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x, y, r * 0.68, Math.PI * 1.15, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawDecor(ctx: Ctx, theme: Theme, layout: CardLayout, rand: () => number) {
  const { width: W, height: H } = layout;
  const colors = theme.decorColors;
  const win = layout.window;
  const avoid: Rect[] = [
    ...layout.textBands,
    { x: win.x - 4, y: win.y - 4, w: win.w + 8, h: win.h + 8 },
  ];
  const pick = () => colors[Math.floor(rand() * colors.length)];

  switch (theme.decor) {
    case "fireworks": {
      const spots: Array<[number, number, number]> = [
        [0.13, 0.1, 0.13],
        [0.87, 0.14, 0.15],
        [0.5, 0.03, 0.1],
        [0.07, 0.5, 0.11],
        [0.94, 0.58, 0.12],
        [0.18, 0.93, 0.13],
        [0.84, 0.92, 0.14],
      ];
      for (const [fx, fy, fr] of spots) {
        burst(ctx, fx * W, fy * H, fr * W, colors, rand);
      }
      for (let i = 0; i < 40; i++) {
        const p = pickPoint(rand, W, H, avoid);
        star4(ctx, p.x, p.y, 4 + rand() * 9, "#ffffff", 8);
      }
      break;
    }
    case "sparkles":
    case "glitter": {
      const glitter = theme.decor === "glitter";
      const count = Math.round((glitter ? 150 : 62) * ((W * H) / 1_166_400));
      for (let i = 0; i < count; i++) {
        const p = pickPoint(rand, W, H, avoid);
        const color = pick();
        const roll = rand();
        if (roll < 0.55) {
          star4(ctx, p.x, p.y, (glitter ? 6 : 9) + rand() * (glitter ? 12 : 24), color, 14);
        } else if (roll < 0.85 || glitter) {
          ctx.fillStyle = rgba(color, 0.85);
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.5 + rand() * 4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = rgba(color, 0.8);
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 8 + rand() * 10, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      break;
    }
    case "confetti": {
      const count = Math.round(110 * ((W * H) / 1_166_400));
      for (let i = 0; i < count; i++) {
        const p = pickPoint(rand, W, H, avoid);
        confettiPiece(ctx, p.x, p.y, pick(), rand);
      }
      break;
    }
    case "snow": {
      const count = Math.round(34 * ((W * H) / 1_166_400));
      for (let i = 0; i < count; i++) {
        const p = pickPoint(rand, W, H, avoid);
        snowflake(ctx, p.x, p.y, 12 + rand() * 24, pick(), 0.55 + rand() * 0.4);
      }
      for (let i = 0; i < count * 3; i++) {
        const p = pickPoint(rand, W, H, avoid, 8);
        ctx.fillStyle = rgba(pick(), 0.4 + rand() * 0.5);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2 + rand() * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "bubbles": {
      const count = Math.round(40 * ((W * H) / 1_166_400));
      for (let i = 0; i < count; i++) {
        const p = pickPoint(rand, W, H, avoid);
        bubble(ctx, p.x, p.y, 8 + rand() * rand() * 44, pick());
      }
      break;
    }
  }
}

/* ------------------------------------------------------------------ */
/* Frame, window and text                                              */
/* ------------------------------------------------------------------ */

function drawFrameBorder(ctx: Ctx, theme: Theme, layout: CardLayout) {
  const { width: W, height: H } = layout;
  ctx.save();
  ctx.lineJoin = "round";
  ctx.strokeStyle = linear(ctx, 0, 0, W, H, theme.accent);
  ctx.lineWidth = 10;
  ctx.shadowColor = `rgba(${theme.glow}, 0.7)`;
  ctx.shadowBlur = 22;
  ctx.beginPath();
  roundedRect(ctx, 30, 30, W - 60, H - 60, 46);
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  roundedRect(ctx, 52, 52, W - 104, H - 104, 30);
  ctx.stroke();
  ctx.restore();

  const corners: Array<[number, number]> = [
    [30, 30],
    [W - 30, 30],
    [30, H - 30],
    [W - 30, H - 30],
  ];
  for (const [x, y] of corners) star4(ctx, x, y, 30, theme.accent[0], 16);
}

/** Draws text with extra letter spacing, centred on cx. Returns the total width. */
function spacedText(ctx: Ctx, text: string, cx: number, y: number, spacing: number, draw = true) {
  const chars = Array.from(text);
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * Math.max(0, chars.length - 1);
  if (!draw) return total;
  const align = ctx.textAlign;
  ctx.textAlign = "left";
  let x = cx - total / 2;
  chars.forEach((c, i) => {
    ctx.fillText(c, x, y);
    x += widths[i] + spacing;
  });
  ctx.textAlign = align;
  return total;
}

function wrapLines(ctx: Ctx, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (!line || ctx.measureText(test).width <= maxWidth) {
      line = test;
      continue;
    }
    lines.push(line);
    line = words[i];
    if (lines.length === maxLines - 1) {
      line = words.slice(i).join(" ");
      break;
    }
  }
  if (line) lines.push(line);

  const last = lines.length - 1;
  if (last >= 0 && ctx.measureText(lines[last]).width > maxWidth) {
    let t = lines[last];
    while (t.length > 1 && ctx.measureText(`${t}…`).width > maxWidth) t = t.slice(0, -1);
    lines[last] = `${t.trimEnd()}…`;
  }
  return lines;
}

function drawText(ctx: Ctx, input: BaseInput, layout: CardLayout) {
  const { theme, fonts } = input;
  const W = layout.width;
  const cx = W / 2;

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Greeting
  const greeting = cleanCardText(input.greeting) || "Happy New Year";
  const gFamily = fontFamily(fonts, theme.greetingFont);
  const gWeight = theme.greetingFont === "playful" ? 700 : 400;
  const gFont = (s: number) => `${gWeight} ${s}px ${gFamily}`;
  ctx.font = gFont(layout.greetingSize);
  const gWidth = ctx.measureText(greeting).width;
  const gSize =
    gWidth > W * 0.84
      ? Math.max(layout.greetingSize * 0.4, (layout.greetingSize * W * 0.84) / gWidth)
      : layout.greetingSize;
  ctx.font = gFont(gSize);
  ctx.save();
  ctx.shadowColor = `rgba(${theme.glow}, ${theme.isLight ? 0.5 : 0.8})`;
  ctx.shadowBlur = 30;
  ctx.fillStyle = linear(
    ctx,
    0,
    layout.greetingY - gSize * 0.55,
    0,
    layout.greetingY + gSize * 0.55,
    theme.greetingFill,
  );
  ctx.fillText(greeting, cx, layout.greetingY);
  ctx.restore();

  // Year
  const year = cleanCardText(input.year);
  if (year) {
    const yFamily = fontFamily(fonts, theme.yearFont);
    const yFont = (s: number) => `900 ${s}px ${yFamily}`;
    const spacingFor = (s: number) => s * 0.14;
    ctx.font = yFont(layout.yearSize);
    const yWidth = spacedText(ctx, year, cx, 0, spacingFor(layout.yearSize), false);
    const ySize =
      yWidth > W * 0.8
        ? Math.max(layout.yearSize * 0.4, (layout.yearSize * W * 0.8) / yWidth)
        : layout.yearSize;
    ctx.font = yFont(ySize);
    ctx.save();
    ctx.shadowColor = theme.isLight ? "rgba(90,58,16,0.3)" : "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = linear(
      ctx,
      0,
      layout.yearY - ySize * 0.5,
      0,
      layout.yearY + ySize * 0.5,
      theme.accent,
    );
    const total = spacedText(ctx, year, cx, layout.yearY, spacingFor(ySize));
    ctx.restore();

    // Little flourishes either side of the year.
    const flourish = total / 2 + 44;
    star4(ctx, cx - flourish, layout.yearY, 17, theme.accent[1], 12);
    star4(ctx, cx + flourish, layout.yearY, 17, theme.accent[1], 12);
  }

  // Message
  const message = cleanCardText(input.message);
  if (message) {
    const mFamily = fonts.serif;
    const mFont = (s: number) => `italic 500 ${s}px ${mFamily}`;
    const maxWidth = W * 0.8;
    const normalized = message.replace(/\s+/g, " ");
    let size = layout.messageSize;
    let lines: string[] = [];
    for (let scale = 1; scale >= 0.64; scale -= 0.06) {
      size = layout.messageSize * scale;
      ctx.font = mFont(size);
      lines = wrapLines(ctx, message, maxWidth, 2);
      if (lines.join(" ") === normalized) break;
    }
    ctx.font = mFont(size);
    ctx.fillStyle = theme.text;
    if (!theme.isLight) {
      ctx.shadowColor = "rgba(0,0,0,0.4)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 2;
    }
    const lineHeight = size * 1.3;
    lines.forEach((line, i) => ctx.fillText(line, cx, layout.messageY + i * lineHeight));
    ctx.shadowColor = "transparent";
  }

  // Name (signature)
  const name = cleanCardText(input.name);
  if (name) {
    const nFont = (s: number) => `400 ${s}px ${fonts.script}`;
    ctx.font = nFont(layout.nameSize);
    const nWidth = ctx.measureText(name).width;
    const nSize =
      nWidth > W * 0.62
        ? Math.max(layout.nameSize * 0.45, (layout.nameSize * W * 0.62) / nWidth)
        : layout.nameSize;
    ctx.font = nFont(nSize);
    const width = ctx.measureText(name).width;
    ctx.save();
    ctx.shadowColor = `rgba(${theme.glow}, ${theme.isLight ? 0.4 : 0.6})`;
    ctx.shadowBlur = 18;
    ctx.fillStyle = linear(
      ctx,
      0,
      layout.nameY - nSize * 0.5,
      0,
      layout.nameY + nSize * 0.5,
      theme.greetingFill,
    );
    ctx.fillText(name, cx, layout.nameY);
    ctx.restore();
    star4(ctx, cx - width / 2 - 38, layout.nameY, 14, theme.accent[1], 10);
    star4(ctx, cx + width / 2 + 38, layout.nameY, 14, theme.accent[1], 10);
  }

  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

export interface BaseInput {
  aspectId: AspectId;
  shape: ShapeId;
  theme: Theme;
  fonts: FontFamilies;
  greeting: string;
  year: string;
  message: string;
  name: string;
}

/**
 * Draws the static layer: background, decorations, frame, photo-window ring and
 * all text. It only changes when the theme or text does, so the preview caches
 * it on an offscreen canvas and just re-composites the photo while dragging.
 */
export function drawBase(ctx: Ctx, input: BaseInput) {
  const layout = getLayout(input.aspectId);
  const { width: W, height: H } = layout;
  const { theme } = input;
  const geo = getShapeGeometry(input.shape, layout.window);
  const rand = mulberry32(hashString(`${theme.id}:${input.aspectId}`));

  ctx.clearRect(0, 0, W, H);

  // Background gradient + soft glow behind the photo.
  ctx.fillStyle = linear(ctx, 0, 0, W * 0.2, H, theme.background);
  ctx.fillRect(0, 0, W, H);
  const cy = layout.window.y + layout.window.h / 2;
  const glow = ctx.createRadialGradient(W / 2, cy, 40, W / 2, cy, Math.max(W, H) * 0.72);
  glow.addColorStop(0, `rgba(${theme.glow}, 0.4)`);
  glow.addColorStop(1, `rgba(${theme.glow}, 0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  drawDecor(ctx, theme, layout, rand);
  drawFrameBorder(ctx, theme, layout);

  // Photo window: glow, metallic ring and backdrop. The photo is clipped to the
  // same path, so it covers the inner half of the ring stroke.
  ctx.save();
  ctx.shadowColor = `rgba(${theme.glow}, 0.7)`;
  ctx.shadowBlur = 54;
  ctx.fillStyle = theme.windowBg;
  ctx.fill(geo.path);
  ctx.restore();

  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineWidth = RING_WIDTH * 2;
  ctx.strokeStyle = linear(
    ctx,
    geo.box.x,
    geo.box.y,
    geo.box.x + geo.box.w,
    geo.box.y + geo.box.h,
    theme.accent,
  );
  ctx.stroke(geo.path);
  ctx.restore();

  ctx.fillStyle = theme.windowBg;
  ctx.fill(geo.path);

  drawText(ctx, input, layout);
}

export interface DynamicInput {
  aspectId: AspectId;
  shape: ShapeId;
  theme: Theme;
  fonts: FontFamilies;
  photo: PhotoSource | null;
  transform: PhotoTransform;
  stickers: readonly Sticker[];
  /** Shows the "add your photo" prompt when there is no photo yet. */
  showPlaceholder: boolean;
}

export function drawSticker(ctx: Ctx, sticker: Sticker, width: number, height: number) {
  const px = sticker.size * width;
  ctx.save();
  ctx.translate(sticker.x * width, sticker.y * height);
  ctx.rotate((sticker.rotation * Math.PI) / 180);
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = px * 0.12;
  ctx.shadowOffsetY = px * 0.04;
  drawStickerShape(ctx, sticker.kind, px * 1.1);
  ctx.restore();
}

/** Composites the cached base layer, the photo and the stickers. */
export function drawDynamic(ctx: Ctx, base: CanvasImageSource, input: DynamicInput) {
  const layout = getLayout(input.aspectId);
  const { width: W, height: H } = layout;
  const geo = getShapeGeometry(input.shape, layout.window);
  const { box } = geo;

  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(base, 0, 0);

  ctx.save();
  ctx.clip(geo.path);
  if (input.photo) {
    const { photo, transform: t } = input;
    const cover = Math.max(box.w / photo.width, box.h / photo.height);
    const s = cover * t.scale;
    ctx.translate(box.x + box.w / 2 + t.x * box.w, box.y + box.h / 2 + t.y * box.w);
    ctx.rotate((t.rotation * Math.PI) / 180);
    ctx.scale(t.flipped ? -s : s, s);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(photo.canvas, -photo.width / 2, -photo.height / 2);
  } else if (input.showPlaceholder) {
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    ctx.fillStyle = input.theme.text;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.globalAlpha = 0.9;
    const unit = Math.min(box.w, box.h);
    // Simple drawn "+" badge instead of an emoji.
    ctx.lineWidth = unit * 0.02;
    ctx.strokeStyle = input.theme.text;
    ctx.beginPath();
    ctx.arc(cx, cy - box.h * 0.06, unit * 0.11, 0, Math.PI * 2);
    ctx.moveTo(cx - unit * 0.05, cy - box.h * 0.06);
    ctx.lineTo(cx + unit * 0.05, cy - box.h * 0.06);
    ctx.moveTo(cx, cy - box.h * 0.06 - unit * 0.05);
    ctx.lineTo(cx, cy - box.h * 0.06 + unit * 0.05);
    ctx.stroke();
    ctx.font = `600 ${unit * 0.065}px ${input.fonts.sans}`;
    ctx.fillText("Tap to add your photo", cx, cy + box.h * 0.12);
    ctx.globalAlpha = 0.45;
    ctx.setLineDash([22, 18]);
    ctx.lineWidth = 5;
    ctx.strokeStyle = input.theme.text;
    ctx.stroke(geo.path);
  }
  ctx.restore();

  for (const sticker of input.stickers) drawSticker(ctx, sticker, W, H);
}

/** Topmost sticker under a point (card pixels), if any. */
export function hitSticker(
  stickers: readonly Sticker[],
  width: number,
  height: number,
  x: number,
  y: number,
): Sticker | null {
  for (let i = stickers.length - 1; i >= 0; i--) {
    const s = stickers[i];
    if (Math.hypot(x - s.x * width, y - s.y * height) <= s.size * width * 0.6) return s;
  }
  return null;
}

/** Whether a point (card pixels) lies inside the photo window. */
export function hitWindow(
  ctx: Ctx,
  aspectId: AspectId,
  shape: ShapeId,
  x: number,
  y: number,
): boolean {
  const geo = getShapeGeometry(shape, getLayout(aspectId).window);
  return ctx.isPointInPath(geo.path, x, y);
}

/** Warms up every font face the card uses so the first draw is not a fallback. */
export function fontLoadSpecs(fonts: FontFamilies): string[] {
  return [
    `400 80px ${fonts.script}`,
    `900 80px ${fonts.serif}`,
    `italic 500 40px ${fonts.serif}`,
    `700 80px ${fonts.playful}`,
    `600 40px ${fonts.sans}`,
  ];
}
