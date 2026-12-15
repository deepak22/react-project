export interface SocialTarget {
  id: string;
  label: string;
  href: string;
  /** Brand-ish background colour for the button. */
  color: string;
  /** Opens in a new tab (everything except mailto:). */
  external: boolean;
}

interface ShareCopy {
  text: string;
  url: string;
  subject: string;
}

/**
 * Link-based share targets. Browsers can't attach a local image through a URL, so
 * these carry the message + site link; the image itself is shared through the
 * native share sheet, "Copy image", or by attaching the downloaded file.
 */
export function buildSocialTargets({ text, url, subject }: ShareCopy): SocialTarget[] {
  const t = encodeURIComponent(text);
  const u = encodeURIComponent(url);
  const s = encodeURIComponent(subject);
  const both = encodeURIComponent(`${text} ${url}`);

  return [
    {
      id: "whatsapp",
      label: "WhatsApp",
      href: `https://wa.me/?text=${both}`,
      color: "#1fa855",
      external: true,
    },
    {
      id: "gmail",
      label: "Gmail",
      href: `https://mail.google.com/mail/?view=cm&fs=1&su=${s}&body=${both}`,
      color: "#d93025",
      external: true,
    },
    {
      id: "email",
      label: "Email",
      href: `mailto:?subject=${s}&body=${both}`,
      color: "#5b6478",
      external: false,
    },
    {
      id: "telegram",
      label: "Telegram",
      href: `https://t.me/share/url?url=${u}&text=${t}`,
      color: "#229ed9",
      external: true,
    },
    {
      id: "facebook",
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${u}&quote=${t}`,
      color: "#1877f2",
      external: true,
    },
    {
      id: "x",
      label: "X",
      href: `https://twitter.com/intent/tweet?text=${t}&url=${u}`,
      color: "#1c1c1f",
      external: true,
    },
  ];
}

/** True when the browser can share this file through the native share sheet. */
export function canShareFile(file: File): boolean {
  try {
    return typeof navigator !== "undefined" && typeof navigator.canShare === "function"
      ? navigator.canShare({ files: [file] })
      : false;
  } catch {
    return false;
  }
}

export type ShareOutcome = "shared" | "cancelled";

export async function shareFile(file: File, title: string, text: string): Promise<ShareOutcome> {
  try {
    await navigator.share({ files: [file], title, text });
    return "shared";
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
    throw error;
  }
}

export async function copyImage(blob: Blob): Promise<void> {
  if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) {
    throw new Error("Copying images isn't supported in this browser. Use Download instead.");
  }
  await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
}

export async function copyText(text: string): Promise<void> {
  if (!navigator.clipboard?.writeText) {
    throw new Error("Copying isn't supported in this browser.");
  }
  await navigator.clipboard.writeText(text);
}
