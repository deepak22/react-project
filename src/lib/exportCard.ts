/**
 * Turns the on-screen card into a PNG.
 *
 * The card is composed on a <canvas>; html2canvas then captures the card element
 * (the canvas plus its wrapper) at exactly the card's native pixel size. If
 * html2canvas fails for any reason (an unsupported CSS feature, for instance) the
 * raw canvas pixels are exported instead, so the download never fails outright.
 */

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not encode the image."))),
      "image/png",
    );
  });
}

/** Makes sure the exported bitmap is exactly width × height. */
function normalize(source: HTMLCanvasElement, width: number, height: number): HTMLCanvasElement {
  if (source.width === width && source.height === height) return source;
  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  const ctx = out.getContext("2d");
  if (!ctx) return source;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, width, height);
  return out;
}

export async function exportCardToBlob(
  node: HTMLElement,
  width: number,
  height: number,
): Promise<Blob> {
  try {
    const { default: html2canvas } = await import("html2canvas");
    const rendered = await html2canvas(node, {
      // 1 CSS px = 1 output px. The clone is resized to the card's native size below.
      scale: 1,
      backgroundColor: null,
      logging: false,
      onclone: (_document, cloned) => {
        cloned.style.width = `${width}px`;
        cloned.style.height = `${height}px`;
        cloned.style.maxWidth = "none";
        cloned.style.aspectRatio = "auto";
        cloned.style.margin = "0";
      },
    });
    return await canvasToBlob(normalize(rendered, width, height));
  } catch (error) {
    console.warn("html2canvas export failed; exporting the canvas directly.", error);
    const canvas = node.querySelector("canvas");
    if (!canvas) throw error;
    return canvasToBlob(normalize(canvas, width, height));
  }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Give the browser a moment to start the download before releasing the blob.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
