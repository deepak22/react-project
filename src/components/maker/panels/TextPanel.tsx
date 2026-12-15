import { GREETING_PRESETS } from "@/lib/content";
import { Button, Chip, fieldClass, SectionTitle } from "../ui";

interface Props {
  greeting: string;
  year: string;
  message: string;
  name: string;
  onGreeting: (value: string) => void;
  onYear: (value: string) => void;
  onMessage: (value: string) => void;
  onName: (value: string) => void;
  onSurprise: () => void;
}

function Label({ htmlFor, children, hint }: { htmlFor: string; children: string; hint?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline justify-between text-xs font-medium text-white/80">
      {children}
      {hint && <span className="font-normal text-white/40">{hint}</span>}
    </label>
  );
}

export default function TextPanel({
  greeting,
  year,
  message,
  name,
  onGreeting,
  onYear,
  onMessage,
  onName,
  onSurprise,
}: Props) {
  return (
    <div className="space-y-6">
      <div>
        <SectionTitle>Greeting</SectionTitle>
        <Label htmlFor="text-greeting" hint={`${greeting.length}/32`}>
          Headline
        </Label>
        <input
          id="text-greeting"
          className={fieldClass}
          value={greeting}
          maxLength={32}
          placeholder="Happy New Year"
          onChange={(e) => onGreeting(e.target.value)}
        />
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Greeting suggestions">
          {GREETING_PRESETS.map((preset) => (
            <Chip key={preset} active={preset === greeting} onClick={() => onGreeting(preset)}>
              {preset}
            </Chip>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
        <div>
          <Label htmlFor="text-year">Year</Label>
          <input
            id="text-year"
            className={fieldClass}
            value={year}
            maxLength={8}
            inputMode="numeric"
            placeholder="None"
            onChange={(e) => onYear(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="text-name" hint="Optional">
            Your name
          </Label>
          <input
            id="text-name"
            className={fieldClass}
            value={name}
            maxLength={24}
            placeholder="With love, Aanya"
            autoComplete="given-name"
            onChange={(e) => onName(e.target.value)}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="text-message" hint={`${message.length}/90`}>
          Your wish
        </Label>
        <textarea
          id="text-message"
          className={`${fieldClass} min-h-24 resize-y`}
          value={message}
          maxLength={90}
          placeholder="Write something sparkly…"
          onChange={(e) => onMessage(e.target.value)}
        />
        <p className="mt-2 text-xs text-white/40">
          Emoji aren&apos;t printed in card text. Use the Stickers tab for decorations instead.
        </p>
        <Button className="mt-3" onClick={onSurprise}>
          🎲 Surprise me
        </Button>
      </div>
    </div>
  );
}
