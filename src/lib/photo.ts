import type { PhotoSource } from "./types";

/** Longest side kept in memory. Plenty for a 1080px card and keeps redraws fast. */
const MAX_DIMENSION = 2400;
const MAX_FILE_BYTES = 40 * 1024 * 1024;

export class PhotoError extends Error {}

/**
 * Decodes an image file and downsizes it onto a canvas.
 * Browsers apply EXIF orientation when decoding, so phone photos arrive upright.
 */
export async function loadPhoto(file: File): Promise<PhotoSource> {
  if (!file.type.startsWith("image/")) {
    throw new PhotoError("That file isn't an image. Please pick a JPG, PNG or WebP photo.");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new PhotoError("That photo is too large. Please choose one under 40 MB.");
  }

  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    try {
      await img.decode();
    } catch {
      throw new PhotoError(
        "We couldn't read that photo. Try a JPG, PNG or WebP image (HEIC isn't supported by every browser).",
      );
    }

    const naturalW = img.naturalWidth;
    const naturalH = img.naturalHeight;
    if (!naturalW || !naturalH) {
      throw new PhotoError("That image looks empty. Please try another one.");
    }

    const ratio = Math.min(1, MAX_DIMENSION / Math.max(naturalW, naturalH));
    const width = Math.max(1, Math.round(naturalW * ratio));
    const height = Math.max(1, Math.round(naturalH * ratio));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new PhotoError("Your browser couldn't prepare the photo.");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, width, height);

    return { canvas, width, height, name: file.name };
  } finally {
    URL.revokeObjectURL(url);
  }
}
