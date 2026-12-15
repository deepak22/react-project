# New Year Photo Frame Maker 🎆

A web app (desktop and mobile) for making a sparkling New Year photo card and
sharing it on WhatsApp, Gmail, Telegram, Instagram and more.

**Stack:** Next.js 16 (App Router, Cache Components) · React 19 · TypeScript ·
Tailwind CSS 4 · HTML Canvas (card generation) · html2canvas (image export)

## Features

- **Photo** – choose, take a selfie (phones), drag & drop, or paste from the clipboard.
  Drag to move, pinch / two-finger twist on touch screens, <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + scroll
  to zoom, arrow keys / `+` `-` `[` `]` for keyboard control. Zoom, rotate, flip sliders.
- **6 frame themes** – Midnight Gold, Neon Party, Champagne Toast, Winter Frost,
  Confetti Pop, Ruby Glam – each with its own procedurally drawn decorations.
- **3 sizes** – Square 1080×1080, Portrait 1080×1350, Story 1080×1920 (WhatsApp status / Instagram story).
- **4 photo shapes** – rounded, circle, arch, heart.
- **Text** – greeting, year (auto-detected), a wish, and a signed name. Greeting and wish presets.
- **Stickers** – 20 emoji stickers; drag, pinch to resize/rotate, delete.
- **Share** – native share sheet with the image on phones (Web Share API), download PNG, copy
  image to clipboard, plus WhatsApp / Gmail / Email / Telegram / Facebook / X links.
- **Fun** – live countdown, tap-anywhere fireworks, confetti on success. All animation
  respects `prefers-reduced-motion`.
- **Private** – photos never leave the browser; there is no backend.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
npm run lint
```

## How it works

1. `src/lib/drawCard.ts` paints the card on a 2D canvas at its native resolution. The static
   layer (background, decorations, frame, text) is cached on an offscreen canvas; only the
   photo and stickers are re-composited while dragging.
2. `src/components/maker/CardPreview.tsx` hosts the canvas, pointer / pinch / keyboard gestures
   and the selection overlay.
3. `src/lib/exportCard.ts` uses **html2canvas** to capture the card element at exactly its native
   size (`scale: 1`, clone resized in `onclone`) and encodes it as a PNG. Overlay UI is marked
   `data-html2canvas-ignore`. If html2canvas ever fails, the raw canvas is exported instead.
4. `src/components/maker/ShareDialog.tsx` + `src/lib/share.ts` handle sharing.

### Customising

- **Add a theme:** append an entry to `THEMES` in `src/lib/themes.ts` (and its id to `ThemeId`
  in `src/lib/types.ts`). Reuse an existing `decor` kind or add one in `drawDecor`.
- **Add a card size:** add to `ASPECTS` and `LAYOUTS` in `src/lib/layout.ts`.
- **Change greetings / wishes / stickers:** `src/lib/content.ts`.
- **Fonts:** loaded with `next/font` in `src/app/layout.tsx`; the canvas reads the resulting
  CSS variables at runtime (`useCardFonts`).

## Notes for contributors

- This project enables `cacheComponents`. Don't call `Date.now()`, `new Date()` or `Math.random()`
  while rendering – use `useSyncExternalStore` / effects / event handlers (see `src/lib/clientTime.ts`)
  or the seeded PRNG in `src/lib/prng.ts`.
- html2canvas 1.4 can't parse modern CSS colour functions (`oklch`, `color-mix`, …). Keep the
  export node (`exportRef` in `CardPreview`) free of Tailwind colour utilities with opacity
  modifiers; put decoration on elements *outside* that node.
- Link-based share buttons can't attach a local image (browsers don't allow it); the image
  travels via the native share sheet, copy, or download.
