import type { ButtonHTMLAttributes, ReactNode } from "react";

export const fieldClass =
  "w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 transition focus:border-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-300/40";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-linear-to-b from-gold-200 to-gold-500 text-night-950 shadow-[0_8px_30px_-8px_rgba(245,194,66,0.6)] hover:brightness-110",
  secondary: "border border-white/15 bg-white/[0.07] text-white hover:bg-white/[0.13]",
  ghost: "text-white/75 hover:bg-white/10 hover:text-white",
  danger: "border border-rose-400/30 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20",
};

export function Button({
  variant = "secondary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}

export function Slider({
  id,
  label,
  value,
  min,
  max,
  step,
  disabled,
  format,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
  format?: (value: number) => string;
  onChange: (value: number) => void;
}) {
  return (
    <div className={disabled ? "opacity-45" : ""}>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <label htmlFor={id} className="font-medium text-white/80">
          {label}
        </label>
        <span className="tabular-nums text-white/50">{format ? format(value) : value}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-6 w-full cursor-pointer accent-gold-400 disabled:cursor-not-allowed"
      />
    </div>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-gold-200/80">
      {children}
    </h3>
  );
}

export function Chip({
  active,
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`rounded-full border px-3.5 py-2 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 ${
        active
          ? "border-gold-300 bg-gold-300/15 text-gold-100"
          : "border-white/15 bg-white/[0.05] text-white/75 hover:bg-white/10"
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
