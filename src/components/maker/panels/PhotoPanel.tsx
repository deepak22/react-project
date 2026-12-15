import { DEFAULT_TRANSFORM, PHOTO_SCALE_MAX, PHOTO_SCALE_MIN, type PhotoSource, type PhotoTransform } from "@/lib/types";
import { Button, SectionTitle, Slider } from "../ui";

interface Props {
  photo: PhotoSource | null;
  transform: PhotoTransform;
  onTransform: (transform: PhotoTransform) => void;
  onPick: () => void;
  onSelfie: () => void;
  onRemove: () => void;
}

export default function PhotoPanel({ photo, transform, onTransform, onPick, onSelfie, onRemove }: Props) {
  const has = photo !== null;
  const patch = (change: Partial<PhotoTransform>) => onTransform({ ...transform, ...change });

  return (
    <div className="space-y-6">
      <div>
        <SectionTitle>Your photo</SectionTitle>
        {has ? (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
            <span aria-hidden="true" className="text-2xl">
              🖼️
            </span>
            <p className="min-w-0 flex-1 truncate text-sm text-white/80" title={photo.name}>
              {photo.name}
            </p>
            <Button onClick={onPick}>Change</Button>
            <Button variant="danger" onClick={onRemove}>
              Remove
            </Button>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/20 bg-white/[0.03] p-6 text-center">
            <p aria-hidden="true" className="text-4xl">
              📸
            </p>
            <p className="mt-2 text-sm text-white/70">
              Choose a photo, drag &amp; drop one onto the card, or paste from your clipboard.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Button variant="primary" onClick={onPick}>
                Choose photo
              </Button>
              <Button className="hidden pointer-coarse:inline-flex" onClick={onSelfie}>
                Take a selfie
              </Button>
            </div>
          </div>
        )}
      </div>

      <div>
        <SectionTitle>Adjust</SectionTitle>
        <div className="space-y-4">
          <Slider
            id="photo-zoom"
            label="Zoom"
            value={transform.scale}
            min={PHOTO_SCALE_MIN}
            max={PHOTO_SCALE_MAX}
            step={0.01}
            disabled={!has}
            format={(v) => `${v.toFixed(2)}×`}
            onChange={(scale) => patch({ scale })}
          />
          <Slider
            id="photo-rotate"
            label="Rotate"
            value={transform.rotation}
            min={-180}
            max={180}
            step={1}
            disabled={!has}
            format={(v) => `${Math.round(v)}°`}
            onChange={(rotation) => patch({ rotation })}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              disabled={!has}
              onClick={() => patch({ rotation: ((transform.rotation + 90 + 180) % 360) - 180 })}
            >
              ↻ Rotate 90°
            </Button>
            <Button disabled={!has} onClick={() => patch({ flipped: !transform.flipped })}>
              ⇋ Flip
            </Button>
            <Button variant="ghost" disabled={!has} onClick={() => onTransform(DEFAULT_TRANSFORM)}>
              Reset
            </Button>
          </div>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-white/45">
          Tip: drag the photo on the card to reposition it. On a phone, pinch with two fingers to zoom
          and twist. On desktop, hold Ctrl (or ⌘) and scroll to zoom.
        </p>
      </div>
    </div>
  );
}
