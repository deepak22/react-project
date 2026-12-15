import type { ThemeId } from "./types";

export type DecorKind =
  | "fireworks"
  | "sparkles"
  | "glitter"
  | "confetti"
  | "snow"
  | "bubbles";

export type FontRole = "script" | "serif" | "playful";

export interface Theme {
  id: ThemeId;
  name: string;
  emoji: string;
  /** Light background: text gets no dark drop-shadow. */
  isLight: boolean;
  /** Top → bottom background gradient stops. */
  background: string[];
  /** "r, g, b" used for glows. */
  glow: string;
  /** Metallic gradient for borders (light → dark). */
  accent: string[];
  /** Gradient for the greeting text. */
  greetingFill: string[];
  text: string;
  windowBg: string;
  decor: DecorKind;
  decorColors: string[];
  greetingFont: FontRole;
  yearFont: FontRole;
  /** CSS gradient for the picker swatch. */
  swatch: string;
}

export const THEMES: Theme[] = [
  {
    id: "midnight",
    name: "Midnight Gold",
    emoji: "🎆",
    isLight: false,
    background: ["#04071f", "#0a1352", "#1b1f7a"],
    glow: "255, 205, 90",
    accent: ["#fff3c4", "#f7c948", "#b8791a"],
    greetingFill: ["#fff7d6", "#f9d776", "#d9962b"],
    text: "#fff4d6",
    windowBg: "#0a0f33",
    decor: "fireworks",
    decorColors: ["#ffd86b", "#ff7eb6", "#7fd8ff", "#ffffff"],
    greetingFont: "script",
    yearFont: "serif",
    swatch: "linear-gradient(160deg,#04071f 0%,#1b1f7a 62%,#f7c948 100%)",
  },
  {
    id: "neon",
    name: "Neon Party",
    emoji: "🪩",
    isLight: false,
    background: ["#12002e", "#2b0a63", "#6b12a1"],
    glow: "255, 92, 207",
    accent: ["#ffd6f8", "#ff5ccf", "#7a3dff"],
    greetingFill: ["#ffffff", "#ffb3ec", "#c06bff"],
    text: "#ffe8fb",
    windowBg: "#1a0840",
    decor: "sparkles",
    decorColors: ["#5ef2ff", "#ff5ccf", "#ffffff", "#b388ff"],
    greetingFont: "script",
    yearFont: "serif",
    swatch: "linear-gradient(160deg,#12002e 0%,#6b12a1 60%,#ff5ccf 100%)",
  },
  {
    id: "champagne",
    name: "Champagne Toast",
    emoji: "🥂",
    isLight: true,
    background: ["#fff8ea", "#fbe7c3", "#f0c991"],
    glow: "255, 255, 255",
    accent: ["#fff1b8", "#d9a441", "#9a6212"],
    greetingFill: ["#c68a1f", "#9a6212", "#6e420a"],
    text: "#5b3a10",
    windowBg: "#fff3dc",
    decor: "bubbles",
    decorColors: ["#ffffff", "#f6d58f", "#e5b25d"],
    greetingFont: "script",
    yearFont: "serif",
    swatch: "linear-gradient(160deg,#fff8ea 0%,#f0c991 65%,#d9a441 100%)",
  },
  {
    id: "frost",
    name: "Winter Frost",
    emoji: "❄️",
    isLight: false,
    background: ["#071f3f", "#0f4d80", "#2f8fc0"],
    glow: "190, 230, 255",
    accent: ["#ffffff", "#c4e8ff", "#78bff0"],
    greetingFill: ["#ffffff", "#d3efff", "#8fd0f7"],
    text: "#ecf8ff",
    windowBg: "#0b2c52",
    decor: "snow",
    decorColors: ["#ffffff", "#d7f0ff", "#a8dcff"],
    greetingFont: "script",
    yearFont: "serif",
    swatch: "linear-gradient(160deg,#071f3f 0%,#2f8fc0 65%,#ffffff 100%)",
  },
  {
    id: "confetti",
    name: "Confetti Pop",
    emoji: "🎊",
    isLight: false,
    background: ["#ff8a5c", "#ff4f87", "#7b3dff"],
    glow: "255, 240, 150",
    accent: ["#fff7b0", "#ffd23f", "#ff9f1c"],
    greetingFill: ["#ffffff", "#fff3a8", "#ffd23f"],
    text: "#ffffff",
    windowBg: "#4a1a86",
    decor: "confetti",
    decorColors: ["#ffd23f", "#2ee6c5", "#ffffff", "#4cc9ff", "#ff9f1c", "#c8ff5c"],
    greetingFont: "playful",
    yearFont: "playful",
    swatch: "linear-gradient(160deg,#ff8a5c 0%,#ff4f87 50%,#7b3dff 100%)",
  },
  {
    id: "ruby",
    name: "Ruby Glam",
    emoji: "💎",
    isLight: false,
    background: ["#2a0210", "#650a28", "#a1163f"],
    glow: "255, 180, 150",
    accent: ["#ffe6d8", "#f4ab92", "#c76e58"],
    greetingFill: ["#fff0e6", "#f6b9a3", "#d98a73"],
    text: "#ffeadf",
    windowBg: "#3a0618",
    decor: "glitter",
    decorColors: ["#ffd9c7", "#ffffff", "#f4ab92", "#ffc861"],
    greetingFont: "script",
    yearFont: "serif",
    swatch: "linear-gradient(160deg,#2a0210 0%,#a1163f 62%,#f4ab92 100%)",
  },
];

export function getTheme(id: ThemeId): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}
