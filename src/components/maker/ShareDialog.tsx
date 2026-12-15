"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { launchConfetti } from "@/lib/celebrate";
import { downloadBlob } from "@/lib/exportCard";
import {
  buildSocialTargets,
  canShareFile,
  copyImage,
  copyText,
  shareFile,
} from "@/lib/share";
import { Button } from "./ui";

interface Props {
  blob: Blob;
  /** Object URL of the blob, used for the preview image. */
  url: string;
  filename: string;
  greeting: string;
  year: string;
  onClose: () => void;
}

type Status = { kind: "ok" | "error"; text: string } | null;

function SocialIcon({ id, color }: { id: string; color: string }) {
  const common = { viewBox: "0 0 24 24", className: "size-6", "aria-hidden": true } as const;
  switch (id) {
    case "whatsapp":
      return (
        <svg {...common}>
          <path fill="#fff" d="M12 2.8a9.2 9.2 0 0 0-7.9 13.9L3 21.2l4.6-1.2A9.2 9.2 0 1 0 12 2.8z" />
          <circle cx="8.6" cy="12" r="1.15" fill={color} />
          <circle cx="12" cy="12" r="1.15" fill={color} />
          <circle cx="15.4" cy="12" r="1.15" fill={color} />
        </svg>
      );
    case "gmail":
    case "email":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2.5" fill="#fff" />
          <path d="M4.5 7.5 12 13l7.5-5.5" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "telegram":
      return (
        <svg {...common}>
          <path fill="#fff" d="M21 4.2 3.2 11.1c-.8.3-.8 1.4 0 1.7l4.4 1.5 1.7 5.2c.2.7 1.1.9 1.6.4l2.4-2.3 4.3 3.2c.6.4 1.4.1 1.6-.6L22.2 5.5c.2-.8-.5-1.6-1.2-1.3z" />
          <path d="m8 14 9.6-6.3-7.4 7.6-.6 3.6z" fill={color} />
        </svg>
      );
    case "facebook":
      return (
        <svg {...common}>
          <path fill="#fff" d="M13.6 21.5v-8h2.7l.4-3.1h-3.1V8.5c0-.9.3-1.5 1.6-1.5h1.7V4.2c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.3H7.8v3.1h2.7v8h3.1z" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M5.5 4.5 18.5 19.5M18.5 4.5 5.5 19.5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </svg>
      );
  }
}

export default function ShareDialog({ blob, url, filename, greeting, year, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<Status>(null);

  // The dialog only mounts after a click, so reading `window` here is safe.
  const [pageUrl] = useState(() => `${window.location.origin}${window.location.pathname}`);

  const file = useMemo(() => new File([blob], filename, { type: blob.type || "image/png" }), [blob, filename]);
  const [nativeShare] = useState(() => canShareFile(file));

  const heading = [greeting.trim() || "Happy New Year", year.trim()].filter(Boolean).join(" ");
  const shareText = `🎆 ${heading}! I made you a New Year card ✨ Make yours too:`;
  const subject = `${heading}! 🎉`;
  const targets = useMemo(
    () => buildSocialTargets({ text: shareText, url: pageUrl, subject }),
    [shareText, pageUrl, subject],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    launchConfetti();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const run = async (task: () => Promise<string | void>) => {
    try {
      const message = await task();
      if (message) setStatus({ kind: "ok", text: message });
    } catch (error) {
      setStatus({
        kind: "error",
        text: error instanceof Error ? error.message : "Something went wrong. Please try again.",
      });
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="share-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto max-h-[94dvh] w-[min(94vw,54rem)] animate-pop overflow-y-auto rounded-3xl border border-white/15 bg-night-900 p-0 text-white shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)]"
    >
      <div className="grid gap-6 p-5 sm:p-8 md:grid-cols-[minmax(0,17rem)_1fr]">
        <div className="mx-auto w-full max-w-[17rem] md:max-w-none">
          {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
          <img
            src={url}
            alt="Your finished New Year card"
            className="max-h-[60dvh] w-full rounded-2xl object-contain shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/15"
          />
          <p className="mt-3 text-center text-xs text-white/45">
            On a phone? Press and hold the image to save it.
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 id="share-title" className="font-display text-2xl font-bold sm:text-3xl">
                Your card is ready! 🎉
              </h3>
              <p className="mt-1 text-sm text-white/60">Download it or send it to someone special.</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="grid size-10 shrink-0 place-items-center rounded-full border border-white/15 text-xl text-white/70 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-gold-300"
            >
              ×
            </button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {nativeShare && (
              <Button
                variant="primary"
                className="flex-1"
                onClick={() =>
                  run(async () => {
                    const outcome = await shareFile(file, heading, `${shareText} ${pageUrl}`);
                    return outcome === "shared" ? "Shared! 🎉" : undefined;
                  })
                }
              >
                📲 Share image…
              </Button>
            )}
            <Button
              variant={nativeShare ? "secondary" : "primary"}
              className="flex-1"
              onClick={() =>
                run(async () => {
                  downloadBlob(blob, filename);
                  return "Saved to your downloads.";
                })
              }
            >
              ⬇ Download PNG
            </Button>
          </div>

          <div>
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-gold-200/80">
              Send a message with the link
            </p>
            <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 md:grid-cols-3 lg:grid-cols-6">
              {targets.map((target) => (
                <li key={target.id}>
                  <a
                    href={target.href}
                    {...(target.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] px-1 py-3 text-[0.7rem] font-medium text-white/85 transition hover:-translate-y-0.5 hover:bg-white/[0.1] focus-visible:outline-2 focus-visible:outline-gold-300"
                  >
                    <span
                      className="grid size-11 place-items-center rounded-full shadow-lg"
                      style={{ backgroundColor: target.color }}
                    >
                      <SocialIcon id={target.id} color={target.color} />
                    </span>
                    {target.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-white/45">
              These links share the message and the site link. To send the picture itself, use{" "}
              <strong className="font-semibold text-white/65">Share image</strong> on a phone, or
              download / copy it and attach it in WhatsApp, Gmail or Instagram.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button
              onClick={() =>
                run(async () => {
                  await copyImage(blob);
                  return "Image copied. Paste it into your chat or email.";
                })
              }
            >
              📋 Copy image
            </Button>
            <Button
              onClick={() =>
                run(async () => {
                  await copyText(`${shareText} ${pageUrl}`);
                  return "Message and link copied.";
                })
              }
            >
              🔗 Copy message
            </Button>
          </div>

          <p
            role="status"
            aria-live="polite"
            className={`min-h-5 text-sm ${status?.kind === "error" ? "text-rose-300" : "text-emerald-300"}`}
          >
            {status?.text}
          </p>
        </div>
      </div>
    </dialog>
  );
}
