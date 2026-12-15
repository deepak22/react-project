import type { StickerKind } from "./stickers";

export type AspectId = "square" | "portrait" | "story";
export type ShapeId = "rounded" | "circle" | "arch" | "heart";
export type ThemeId =
  | "midnight"
  | "neon"
  | "champagne"
  | "frost"
  | "confetti"
  | "ruby";

/** A user photo, already downscaled to a canvas so redraws stay fast. */
export interface PhotoSource {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  name: string;
}

export interface PhotoTransform {
  /** Offset from the window centre, as a fraction of the window width. */
  x: number;
  y: number;
  /** Multiplier on top of the "cover" scale. */
  scale: number;
  /** Degrees. */
  rotation: number;
  flipped: boolean;
}

export interface Sticker {
  id: number;
  kind: StickerKind;
  /** Centre, as a fraction of card width / height. */
  x: number;
  y: number;
  /** Glyph size as a fraction of card width. */
  size: number;
  /** Degrees. */
  rotation: number;
}

export interface CardState {
  themeId: ThemeId;
  aspectId: AspectId;
  shape: ShapeId;
  greeting: string;
  /** `null` means "use the upcoming New Year automatically". */
  year: string | null;
  message: string;
  name: string;
  photo: PhotoSource | null;
  transform: PhotoTransform;
  stickers: Sticker[];
}

export const PHOTO_SCALE_MIN = 0.5;
export const PHOTO_SCALE_MAX = 4;
export const STICKER_SIZE_MIN = 0.06;
export const STICKER_SIZE_MAX = 0.5;
export const MAX_STICKERS = 24;

export const DEFAULT_TRANSFORM: PhotoTransform = {
  x: 0,
  y: 0,
  scale: 1,
  rotation: 0,
  flipped: false,
};

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
