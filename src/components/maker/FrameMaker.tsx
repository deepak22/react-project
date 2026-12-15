"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
} from "react";
import { launchConfetti } from "@/lib/celebrate";
import { useTargetYear } from "@/lib/clientTime";
import { WISHES } from "@/lib/content";
import { downloadBlob, exportCardToBlob } from "@/lib/exportCard";
import { getLayout } from "@/lib/layout";
import type { StickerKind } from "@/lib/stickers";
import { loadPhoto } from "@/lib/photo";
import {
  DEFAULT_TRANSFORM,
  MAX_STICKERS,
  type AspectId,
  type CardState,
  type PhotoTransform,
  type ShapeId,
  type Sticker,
  type ThemeId,
} from "@/lib/types";
import CardPreview from "./CardPreview";
import FramePanel from "./panels/FramePanel";
import PhotoPanel from "./panels/PhotoPanel";
import StickerPanel from "./panels/StickerPanel";
import TextPanel from "./panels/TextPanel";
import ShareDialog from "./ShareDialog";
import { Button } from "./ui";
import { useCardFonts } from "./useCardFonts";

const TABS = [
  { id: "photo", label: "Photo", icon: "📷" },
  { id: "frame", label: "Frame", icon: "🖼️" },
  { id: "text", label: "Text", icon: "✍️" },
  { id: "stickers", label: "Stickers", icon: "✨" },
] as const;

type TabId = (typeof TABS)[number]["id"];

interface ExportResult {
  blob: Blob;
  url: string;
  filename: string;
}

type Notice = { kind: "ok" | "error"; text: string } | null;

const INITIAL_CARD: CardState = {
  themeId: "midnight",
  aspectId: "portrait",
  shape: "rounded",
  greeting: "Happy New Year",
  year: null,
  message: WISHES[0],
  name: "",
  photo: null,
  transform: DEFAULT_TRANSFORM,
  stickers: [],
};

/** Where new stickers land, as fractions of the photo window (corners first). */
const STICKER_SLOTS: Array<{ x: number; y: number; rotation: number }> = [
  { x: 0.04, y: 0.02, rotation: -12 },
  { x: 0.96, y: 0.02, rotation: 10 },
  { x: 0.96, y: 0.98, rotation: -8 },
  { x: 0.04, y: 0.98, rotation: 14 },
  { x: 0.5, y: 0.0, rotation: 0 },
];

export default function FrameMaker() {
  const [card, setCard] = useState<CardState>(INITIAL_CARD);
  const [tab, setTab] = useState<TabId>("photo");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [busy, setBusy] = useState<"download" | "share" | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [result, setResult] = useState<ExportResult | null>(null);
  const [dragging, setDragging] = useState(false);

  const exportRef = useRef<HTMLDivElement>(null);
  const pickerRef = useRef<HTMLInputElement>(null);
  const selfieRef = useRef<HTMLInputElement>(null);
  const nextStickerId = useRef(1);

  const { fonts, version: fontsVersion } = useCardFonts();
  const autoYear = useTargetYear();
  const year = card.year ?? (autoYear === null ? "" : String(autoYear));
  const layout = getLayout(card.aspectId);
  const selected = card.stickers.find((s) => s.id === selectedId) ?? null;
  const filename = `new-year-${year.trim() || "card"}.png`;

  /* ------------------------------ state helpers ------------------------------ */

  const update = useCallback((patch: Partial<CardState>) => {
    setCard((c) => ({ ...c, ...patch }));
  }, []);

  const setTransform = useCallback((transform: PhotoTransform) => {
    setCard((c) => ({ ...c, transform }));
  }, []);

  const changeSticker = useCallback((id: number, patch: Partial<Sticker>) => {
    setCard((c) => ({
      ...c,
      stickers: c.stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  const removeSticker = useCallback((id: number) => {
    setCard((c) => ({ ...c, stickers: c.stickers.filter((s) => s.id !== id) }));
    setSelectedId((current) => (current === id ? null : current));
  }, []);

  const addSticker = (kind: StickerKind) => {
    if (card.stickers.length >= MAX_STICKERS) return;
    const win = layout.window;
    const count = card.stickers.length;
    const base = STICKER_SLOTS[count % STICKER_SLOTS.length];
    // Each further lap around the corners moves inward so stickers don't stack.
    const inward = Math.min(0.6, Math.floor(count / STICKER_SLOTS.length) * 0.22);
    const slot = {
      x: base.x + (0.5 - base.x) * inward,
      y: base.y + (0.5 - base.y) * inward,
      rotation: base.rotation,
    };
    const id = nextStickerId.current++;
    const sticker: Sticker = {
      id,
      kind,
      x: (win.x + win.w * slot.x) / layout.width,
      y: (win.y + win.h * slot.y) / layout.height,
      size: 0.15,
      rotation: slot.rotation,
    };
    setCard((c) => ({ ...c, stickers: [...c.stickers, sticker] }));
    setSelectedId(id);
  };

  /* ------------------------------ photo intake ------------------------------ */

  const handleFile = useCallback(async (file: File | undefined) => {
    if (!file) return;
    try {
      const photo = await loadPhoto(file);
      setCard((c) => ({ ...c, photo, transform: DEFAULT_TRANSFORM }));
      setNotice(null);
    } catch (error) {
      setNotice({
        kind: "error",
        text: error instanceof Error ? error.message : "We couldn't open that photo.",
      });
    }
  }, []);

  // Paste an image straight from the clipboard.
  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /^(input|textarea|select)$/i.test(target.tagName)) return;
      const file = Array.from(event.clipboardData?.files ?? []).find((f) =>
        f.type.startsWith("image/"),
      );
      if (file) {
        event.preventDefault();
        void handleFile(file);
      }
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [handleFile]);

  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!Array.from(event.dataTransfer.types).includes("Files")) return;
    event.preventDefault();
    setDragging(true);
  };
  const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
  };
  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    void handleFile(event.dataTransfer.files[0]);
  };

  /* ------------------------------ export & share ------------------------------ */

  const createImage = async (mode: "download" | "share") => {
    if (!card.photo || busy) return;
    const node = exportRef.current;
    if (!node) return;
    setBusy(mode);
    setNotice(null);
    try {
      const blob = await exportCardToBlob(node, layout.width, layout.height);
      if (mode === "download") {
        downloadBlob(blob, filename);
        launchConfetti();
        setNotice({ kind: "ok", text: "Saved! Check your downloads folder. 🎉" });
      } else {
        setResult({ blob, url: URL.createObjectURL(blob), filename });
      }
    } catch (error) {
      console.error(error);
      setNotice({
        kind: "error",
        text: "Something went wrong while creating your card. Please try again.",
      });
    } finally {
      setBusy(null);
    }
  };

  const closeResult = () => {
    if (result) URL.revokeObjectURL(result.url);
    setResult(null);
  };

  /* --------------------------------- tabs --------------------------------- */

  const onTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = TABS.findIndex((t) => t.id === tab);
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % TABS.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = TABS.length - 1;
    else return;
    event.preventDefault();
    setTab(TABS[next].id);
    document.getElementById(`maker-tab-${TABS[next].id}`)?.focus();
  };

  const hasPhoto = card.photo !== null;

  return (
    <section id="maker" aria-labelledby="maker-title" className="mx-auto w-full max-w-6xl scroll-mt-6 px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-300">Frame studio</p>
        <h2 id="maker-title" className="mt-3 font-display text-3xl font-bold sm:text-5xl">
          Design your New Year card
        </h2>
        <p className="mt-4 text-sm text-white/60 sm:text-base">
          Everything updates live. Drag your photo, tweak the frame, add a wish.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start lg:gap-12">
        {/* ------------------------------ preview ------------------------------ */}
        <div className="lg:sticky lg:top-6">
          <div
            className="relative"
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
          >
            <CardPreview
              card={card}
              year={year}
              fonts={fonts}
              fontsVersion={fontsVersion}
              selectedId={selectedId}
              exportRef={exportRef}
              onSelect={setSelectedId}
              onTransform={setTransform}
              onStickerChange={changeSticker}
              onStickerRemove={removeSticker}
              onRequestPhoto={() => pickerRef.current?.click()}
            />
            {dragging && (
              <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center rounded-2xl border-2 border-dashed border-gold-300 bg-night-950/80 text-lg font-semibold text-gold-100 backdrop-blur-sm">
                Drop your photo here 📸
              </div>
            )}
          </div>

          <div className="mx-auto mt-6 max-w-md">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                variant="primary"
                className="flex-1 animate-glow disabled:animate-none"
                disabled={!hasPhoto || busy !== null}
                onClick={() => createImage("share")}
              >
                {busy === "share" ? "Creating your card…" : "🎉 Finish & share"}
              </Button>
              <Button
                className="flex-1"
                disabled={!hasPhoto || busy !== null}
                onClick={() => createImage("download")}
              >
                {busy === "download" ? "Saving…" : "⬇ Download PNG"}
              </Button>
            </div>
            <p
              role="status"
              aria-live="polite"
              className={`mt-3 min-h-5 text-center text-sm ${
                notice?.kind === "error" ? "text-rose-300" : notice ? "text-emerald-300" : "text-white/45"
              }`}
            >
              {notice?.text ??
                (hasPhoto
                  ? `${layout.width} × ${layout.height}px · high-resolution PNG`
                  : "Add a photo to unlock download & share.")}
            </p>
          </div>
        </div>

        {/* ------------------------------ controls ------------------------------ */}
        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm sm:p-6">
          <div
            role="tablist"
            aria-label="Card settings"
            onKeyDown={onTabKeyDown}
            className="mb-6 grid grid-cols-4 gap-1.5 rounded-2xl bg-night-950/60 p-1.5"
          >
            {TABS.map((t) => {
              const active = t.id === tab;
              return (
                <button
                  key={t.id}
                  id={`maker-tab-${t.id}`}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  aria-controls={`maker-panel-${t.id}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setTab(t.id)}
                  className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-gold-300 sm:flex-row sm:gap-2 sm:text-sm ${
                    active
                      ? "bg-linear-to-b from-gold-200 to-gold-500 text-night-950 shadow-lg"
                      : "text-white/65 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span aria-hidden="true">{t.icon}</span>
                  {t.label}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`maker-panel-${tab}`}
            aria-labelledby={`maker-tab-${tab}`}
            tabIndex={0}
            className="focus-visible:outline-none"
          >
            {tab === "photo" && (
              <PhotoPanel
                photo={card.photo}
                transform={card.transform}
                onTransform={setTransform}
                onPick={() => pickerRef.current?.click()}
                onSelfie={() => selfieRef.current?.click()}
                onRemove={() => update({ photo: null, transform: DEFAULT_TRANSFORM })}
              />
            )}
            {tab === "frame" && (
              <FramePanel
                themeId={card.themeId}
                aspectId={card.aspectId}
                shape={card.shape}
                onTheme={(themeId: ThemeId) => update({ themeId })}
                onAspect={(aspectId: AspectId) => update({ aspectId })}
                onShape={(shape: ShapeId) => update({ shape })}
              />
            )}
            {tab === "text" && (
              <TextPanel
                greeting={card.greeting}
                year={year}
                message={card.message}
                name={card.name}
                onGreeting={(greeting) => update({ greeting })}
                onYear={(value) => update({ year: value })}
                onMessage={(message) => update({ message })}
                onName={(name) => update({ name })}
                onSurprise={() => {
                  const others = WISHES.filter((w) => w !== card.message);
                  update({ message: others[Math.floor(Math.random() * others.length)] });
                }}
              />
            )}
            {tab === "stickers" && (
              <StickerPanel
                stickers={card.stickers}
                selected={selected}
                onAdd={addSticker}
                onChange={changeSticker}
                onRemove={removeSticker}
                onClear={() => {
                  update({ stickers: [] });
                  setSelectedId(null);
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Hidden file inputs. The second one asks phones for the front camera. */}
      <input
        ref={pickerRef}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <input
        ref={selfieRef}
        type="file"
        accept="image/*"
        capture="user"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {result && (
        <ShareDialog
          blob={result.blob}
          url={result.url}
          filename={result.filename}
          greeting={card.greeting}
          year={year}
          onClose={closeResult}
        />
      )}
    </section>
  );
}
