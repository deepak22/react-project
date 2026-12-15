import { STICKERS, stickerLabel, type StickerKind } from "@/lib/stickers";
import { MAX_STICKERS, STICKER_SIZE_MAX, STICKER_SIZE_MIN, type Sticker } from "@/lib/types";
import StickerThumb from "../StickerThumb";
import { Button, SectionTitle, Slider } from "../ui";

interface Props {
  stickers: Sticker[];
  selected: Sticker | null;
  onAdd: (kind: StickerKind) => void;
  onChange: (id: number, patch: Partial<Sticker>) => void;
  onRemove: (id: number) => void;
  onClear: () => void;
}

export default function StickerPanel({ stickers, selected, onAdd, onChange, onRemove, onClear }: Props) {
  const full = stickers.length >= MAX_STICKERS;

  return (
    <div className="space-y-6">
      <div>
        <SectionTitle>Add stickers</SectionTitle>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-7" role="group" aria-label="Sticker picker">
          {STICKERS.map(({ kind, label }) => (
            <button
              key={kind}
              type="button"
              disabled={full}
              onClick={() => onAdd(kind)}
              aria-label={`Add ${label} sticker`}
              title={label}
              className="grid aspect-square place-items-center rounded-xl border border-white/10 bg-white/[0.05] transition hover:scale-110 hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-gold-300 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
            >
              <StickerThumb kind={kind} />
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-white/45">
          {full
            ? `You've reached the limit of ${MAX_STICKERS} stickers.`
            : "Tap a sticker to add it, then drag it anywhere on the card. Pinch to resize and twist."}
        </p>
      </div>

      <div>
        <SectionTitle>Selected sticker</SectionTitle>
        {selected ? (
          <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex items-center gap-3">
              <StickerThumb kind={selected.kind} size={48} />
              <span className="text-sm font-medium text-white/80">{stickerLabel(selected.kind)}</span>
              <Button variant="danger" className="ml-auto" onClick={() => onRemove(selected.id)}>
                Delete
              </Button>
            </div>
            <Slider
              id="sticker-size"
              label="Size"
              value={selected.size}
              min={STICKER_SIZE_MIN}
              max={STICKER_SIZE_MAX}
              step={0.005}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(size) => onChange(selected.id, { size })}
            />
            <Slider
              id="sticker-rotate"
              label="Rotate"
              value={Math.round(selected.rotation)}
              min={-180}
              max={180}
              step={1}
              format={(v) => `${v}°`}
              onChange={(rotation) => onChange(selected.id, { rotation })}
            />
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-white/15 p-4 text-sm text-white/50">
            {stickers.length > 0
              ? "Tap a sticker on the card to edit or delete it."
              : "No stickers yet. Pick one above!"}
          </p>
        )}
      </div>

      {stickers.length > 0 && (
        <Button variant="ghost" onClick={onClear}>
          Clear all stickers
        </Button>
      )}
    </div>
  );
}
