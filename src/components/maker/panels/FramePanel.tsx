import { ASPECTS } from "@/lib/layout";
import { THEMES } from "@/lib/themes";
import type { AspectId, ShapeId, ThemeId } from "@/lib/types";
import { SectionTitle } from "../ui";

interface Props {
  themeId: ThemeId;
  aspectId: AspectId;
  shape: ShapeId;
  onTheme: (id: ThemeId) => void;
  onAspect: (id: AspectId) => void;
  onShape: (shape: ShapeId) => void;
}

const SHAPES: Array<{ id: ShapeId; label: string; path: string }> = [
  { id: "rounded", label: "Rounded", path: "M7 5h10a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4z" },
  { id: "circle", label: "Circle", path: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z" },
  { id: "arch", label: "Arch", path: "M5 21V11a7 7 0 0 1 14 0v10z" },
  {
    id: "heart",
    label: "Heart",
    path: "M12 20.5S3.5 15.4 3.5 9.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.4c0 6-8.5 11.1-8.5 11.1z",
  },
];

const optionClass = (active: boolean) =>
  `rounded-2xl border p-2.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 ${
    active
      ? "border-gold-300 bg-gold-300/10 shadow-[0_0_0_1px_rgba(245,194,66,0.5)]"
      : "border-white/10 bg-white/[0.04] hover:bg-white/[0.09]"
  }`;

export default function FramePanel({ themeId, aspectId, shape, onTheme, onAspect, onShape }: Props) {
  return (
    <div className="space-y-7">
      <div>
        <SectionTitle>Frame style</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              aria-pressed={theme.id === themeId}
              onClick={() => onTheme(theme.id)}
              className={optionClass(theme.id === themeId)}
            >
              <span
                className="flex h-14 items-center justify-center rounded-xl text-2xl"
                style={{ background: theme.swatch }}
                aria-hidden="true"
              >
                {theme.emoji}
              </span>
              <span className="mt-2 block text-xs font-medium text-white/85">{theme.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <SectionTitle>Card size</SectionTitle>
        <div className="grid grid-cols-3 gap-3">
          {ASPECTS.map((aspect) => {
            const active = aspect.id === aspectId;
            const ratio = aspect.width / aspect.height;
            return (
              <button
                key={aspect.id}
                type="button"
                aria-pressed={active}
                onClick={() => onAspect(aspect.id)}
                className={`${optionClass(active)} flex flex-col items-center gap-2`}
              >
                <span
                  aria-hidden="true"
                  className={`block rounded-[5px] border-2 ${active ? "border-gold-300" : "border-white/40"}`}
                  style={{ height: 40, width: 40 * ratio }}
                />
                <span className="text-center">
                  <span className="block text-xs font-semibold text-white/90">{aspect.label}</span>
                  <span className="block text-[0.65rem] text-white/50">{aspect.note}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <SectionTitle>Photo shape</SectionTitle>
        <div className="grid grid-cols-4 gap-3">
          {SHAPES.map((s) => {
            const active = s.id === shape;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={active}
                onClick={() => onShape(s.id)}
                className={`${optionClass(active)} flex flex-col items-center gap-1.5`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className={`size-8 ${active ? "text-gold-300" : "text-white/55"}`}
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d={s.path} />
                </svg>
                <span className="text-[0.7rem] font-medium text-white/80">{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
