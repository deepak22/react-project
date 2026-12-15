/**
 * Original vector stickers, drawn with canvas paths.
 *
 * These replace emoji on the card on purpose: emoji glyphs come from the visitor's
 * operating system (Apple / Google / Microsoft artwork), so an exported PNG would
 * embed someone else's proprietary art and look different on every device. Everything
 * here is drawn from scratch, so every card is 100% original and identical everywhere.
 *
 * Each sticker is drawn inside a 100 × 100 unit box centred on (0, 0).
 */

export const STICKERS = [
  { kind: "firework", label: "Firework" },
  { kind: "star", label: "Star" },
  { kind: "sparkle", label: "Sparkle" },
  { kind: "heart", label: "Heart" },
  { kind: "balloon", label: "Balloon" },
  { kind: "gift", label: "Gift" },
  { kind: "bell", label: "Bell" },
  { kind: "snowflake", label: "Snowflake" },
  { kind: "clover", label: "Clover" },
  { kind: "toast", label: "Toast" },
  { kind: "clock", label: "Midnight clock" },
  { kind: "disco", label: "Disco ball" },
  { kind: "note", label: "Music note" },
  { kind: "crown", label: "Crown" },
  { kind: "partyhat", label: "Party hat" },
  { kind: "popper", label: "Party popper" },
] as const;

export type StickerKind = (typeof STICKERS)[number]["kind"];

type Ctx = CanvasRenderingContext2D;

const OUTLINE = 9;

function grad(ctx: Ctx, y0: number, y1: number, stops: string[]): CanvasGradient {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach((c, i) => g.addColorStop(stops.length === 1 ? 0 : i / (stops.length - 1), c));
  return g;
}

/** Fills the current path with a white "sticker" outline behind it. */
function paint(ctx: Ctx, fill: string | CanvasGradient, path?: Path2D) {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.lineWidth = OUTLINE;
  ctx.strokeStyle = "#ffffff";
  if (path) ctx.stroke(path);
  else ctx.stroke();
  ctx.fillStyle = fill;
  if (path) ctx.fill(path);
  else ctx.fill();
  ctx.restore();
}

function strokeOutlined(ctx: Ctx, color: string, width: number) {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = width + 8;
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

function ellipse(ctx: Ctx, x: number, y: number, rx: number, ry: number) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function starPath(ctx: Ctx, r: number, inner: number, points: number) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? r : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function flute(ctx: Ctx) {
  // Glass bowl
  ctx.beginPath();
  ctx.moveTo(-9, -40);
  ctx.lineTo(9, -40);
  ctx.lineTo(6, 8);
  ctx.quadraticCurveTo(0, 14, -6, 8);
  ctx.closePath();
  paint(ctx, "#d8f3ff");
  // Bubbly drink
  ctx.beginPath();
  ctx.moveTo(-8, -22);
  ctx.lineTo(8, -22);
  ctx.lineTo(6, 8);
  ctx.quadraticCurveTo(0, 14, -6, 8);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, -22, 12, ["#fff2a8", "#f6b73c"]);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  for (const [x, y, r] of [[-2, -10, 1.8], [3, -4, 1.4], [-3, 1, 1.2]] as const) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stem + base
  ctx.beginPath();
  ctx.rect(-2.2, 10, 4.4, 26);
  paint(ctx, "#d8f3ff");
  ctx.beginPath();
  ctx.ellipse(0, 38, 13, 4.5, 0, 0, Math.PI * 2);
  paint(ctx, "#d8f3ff");
}

const DRAW: Record<StickerKind, (ctx: Ctx) => void> = {
  firework(ctx) {
    const colors = ["#ffd23f", "#ff5ccf", "#4cc9ff", "#ffffff"];
    const rays = 14;
    ctx.lineCap = "round";
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2;
      const long = i % 2 === 0;
      const r0 = 12;
      const r1 = long ? 44 : 32;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      strokeOutlined(ctx, colors[i % colors.length], 6);
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (r1 + 3), Math.sin(a) * (r1 + 3), long ? 4 : 3, 0, Math.PI * 2);
      ctx.fillStyle = colors[(i + 1) % colors.length];
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    paint(ctx, "#fff7c2");
  },
  star(ctx) {
    starPath(ctx, 44, 19, 5);
    paint(ctx, grad(ctx, -44, 40, ["#fff3a0", "#f7c948", "#e39a1c"]));
    ctx.beginPath();
    ctx.arc(-8, -8, 4, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.fill();
  },
  sparkle(ctx) {
    const big = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.quadraticCurveTo(cx + r * 0.12, cy - r * 0.12, cx + r, cy);
      ctx.quadraticCurveTo(cx + r * 0.12, cy + r * 0.12, cx, cy + r);
      ctx.quadraticCurveTo(cx - r * 0.12, cy + r * 0.12, cx - r, cy);
      ctx.quadraticCurveTo(cx - r * 0.12, cy - r * 0.12, cx, cy - r);
      ctx.closePath();
    };
    big(-6, 4, 40);
    paint(ctx, grad(ctx, -36, 44, ["#ffffff", "#ffc2f0", "#ff7ad9"]));
    big(30, -28, 16);
    paint(ctx, "#fff3a0");
    big(30, 34, 10);
    paint(ctx, "#9fe8ff");
  },
  heart(ctx) {
    ctx.beginPath();
    ctx.moveTo(0, 40);
    ctx.bezierCurveTo(-52, 6, -46, -40, -22, -40);
    ctx.bezierCurveTo(-8, -40, 0, -30, 0, -22);
    ctx.bezierCurveTo(0, -30, 8, -40, 22, -40);
    ctx.bezierCurveTo(46, -40, 52, 6, 0, 40);
    ctx.closePath();
    paint(ctx, grad(ctx, -40, 40, ["#ff8aa8", "#ff3b6b", "#d11b4f"]));
    ctx.beginPath();
    ctx.ellipse(-22, -20, 8, 5, -0.7, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.fill();
  },
  balloon(ctx) {
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.bezierCurveTo(-8, 38, 8, 42, 0, 50);
    strokeOutlined(ctx, "#8a8fa8", 2.5);
    ctx.beginPath();
    ctx.moveTo(0, 28);
    ctx.lineTo(-7, 37);
    ctx.lineTo(7, 37);
    ctx.closePath();
    paint(ctx, "#d6247a");
    ellipse(ctx, 0, -8, 31, 37);
    paint(ctx, grad(ctx, -45, 30, ["#ff8bd0", "#ff3da6", "#c4157a"]));
    ctx.beginPath();
    ctx.ellipse(-12, -22, 6, 11, 0.5, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.fill();
  },
  gift(ctx) {
    ctx.beginPath();
    ctx.rect(-32, -6, 64, 42);
    paint(ctx, grad(ctx, -6, 36, ["#7c5cff", "#4b2fd1"]));
    ctx.beginPath();
    ctx.rect(-37, -22, 74, 18);
    paint(ctx, grad(ctx, -22, -4, ["#9a80ff", "#6a49ee"]));
    ctx.beginPath();
    ctx.rect(-7, -22, 14, 58);
    paint(ctx, "#ffd23f");
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(dir * 14, -31);
      ctx.rotate(dir * 0.35);
      ellipse(ctx, 0, 0, 14, 9);
      paint(ctx, "#ffd23f");
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, -29, 6, 0, Math.PI * 2);
    paint(ctx, "#f2a900");
  },
  bell(ctx) {
    ctx.beginPath();
    ctx.moveTo(-32, 26);
    ctx.bezierCurveTo(-32, -6, -24, -34, 0, -34);
    ctx.bezierCurveTo(24, -34, 32, -6, 32, 26);
    ctx.closePath();
    paint(ctx, grad(ctx, -34, 28, ["#fff0a0", "#f7c948", "#d9962b"]));
    ctx.beginPath();
    ctx.moveTo(-40, 24);
    ctx.lineTo(40, 24);
    ctx.lineTo(40, 32);
    ctx.lineTo(-40, 32);
    ctx.closePath();
    paint(ctx, "#e8a920");
    ctx.beginPath();
    ctx.arc(0, 40, 8, 0, Math.PI * 2);
    paint(ctx, "#c98a14");
    ctx.beginPath();
    ctx.arc(0, -40, 6, 0, Math.PI * 2);
    paint(ctx, "#e8a920");
    ctx.beginPath();
    ctx.ellipse(-14, -10, 5, 14, 0.25, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.fill();
  },
  snowflake(ctx) {
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -42);
      ctx.moveTo(0, -26);
      ctx.lineTo(10, -36);
      ctx.moveTo(0, -26);
      ctx.lineTo(-10, -36);
      strokeOutlined(ctx, "#5ec2ff", 5);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    paint(ctx, "#e6f7ff");
  },
  clover(ctx) {
    ctx.beginPath();
    ctx.moveTo(4, 8);
    ctx.quadraticCurveTo(14, 28, 6, 46);
    strokeOutlined(ctx, "#2f8f3a", 5);
    for (const [x, y] of [[-15, -15], [15, -15], [-15, 15], [15, 15]] as const) {
      ctx.beginPath();
      ctx.arc(x, y, 18, 0, Math.PI * 2);
      paint(ctx, grad(ctx, y - 18, y + 18, ["#6fe27a", "#26a83a"]));
    }
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#1c7a2c";
    ctx.fill();
  },
  toast(ctx) {
    ctx.save();
    ctx.translate(-16, 4);
    ctx.rotate(-0.35);
    flute(ctx);
    ctx.restore();
    ctx.save();
    ctx.translate(16, 4);
    ctx.rotate(0.35);
    flute(ctx);
    ctx.restore();
    ctx.save();
    ctx.translate(0, -40);
    starPath(ctx, 9, 3.5, 4);
    paint(ctx, "#fff3a0");
    ctx.restore();
  },
  clock(ctx) {
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    paint(ctx, grad(ctx, -38, 38, ["#ffe27a", "#e39a1c"]));
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fillStyle = "#fffdf5";
    ctx.fill();
    ctx.strokeStyle = "#3b2a6b";
    ctx.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r0 = i % 3 === 0 ? 22 : 25;
      ctx.lineWidth = i % 3 === 0 ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0);
      ctx.lineTo(Math.sin(a) * 28, -Math.cos(a) * 28);
      ctx.stroke();
    }
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, -22);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, -15);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 2, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ff3b6b";
    ctx.fill();
  },
  disco(ctx) {
    ctx.beginPath();
    ctx.moveTo(0, -50);
    ctx.lineTo(0, -34);
    strokeOutlined(ctx, "#8a8fa8", 3);
    ctx.beginPath();
    ctx.arc(0, 6, 36, 0, Math.PI * 2);
    paint(ctx, grad(ctx, -30, 42, ["#f4f6ff", "#aab3d6", "#6f7ab0"]));
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 6, 36, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = "rgba(60,70,120,0.55)";
    ctx.lineWidth = 1.6;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 6, Math.abs(i) * 10 + 0.1, 36, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-36, 6 + i * 11);
      ctx.lineTo(36, 6 + i * 11);
      ctx.stroke();
    }
    ctx.fillStyle = "#ffffff";
    for (const [x, y] of [[-14, -12], [8, -6], [-4, 16], [18, 20]] as const) {
      ctx.fillRect(x, y, 7, 7);
    }
    ctx.restore();
  },
  note(ctx) {
    ctx.beginPath();
    ctx.moveTo(-8, 26);
    ctx.lineTo(-8, -34);
    ctx.lineTo(26, -42);
    ctx.lineTo(26, 18);
    strokeOutlined(ctx, "#3b2a6b", 7);
    ctx.beginPath();
    ctx.ellipse(-16, 28, 14, 10, -0.35, 0, Math.PI * 2);
    paint(ctx, grad(ctx, 18, 38, ["#8d6bff", "#4b2fd1"]));
    ctx.beginPath();
    ctx.ellipse(18, 20, 14, 10, -0.35, 0, Math.PI * 2);
    paint(ctx, grad(ctx, 10, 30, ["#8d6bff", "#4b2fd1"]));
  },
  crown(ctx) {
    ctx.beginPath();
    ctx.moveTo(-40, 26);
    ctx.lineTo(-44, -22);
    ctx.lineTo(-22, -2);
    ctx.lineTo(0, -34);
    ctx.lineTo(22, -2);
    ctx.lineTo(44, -22);
    ctx.lineTo(40, 26);
    ctx.closePath();
    paint(ctx, grad(ctx, -34, 26, ["#fff0a0", "#f7c948", "#d9962b"]));
    ctx.beginPath();
    ctx.rect(-40, 22, 80, 12);
    paint(ctx, "#e8a920");
    for (const [x, y, c] of [[-22, 14, "#ff3b6b"], [0, 8, "#4cc9ff"], [22, 14, "#ff3b6b"]] as const) {
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
    }
  },
  partyhat(ctx) {
    ctx.beginPath();
    ctx.moveTo(-28, 38);
    ctx.lineTo(28, 38);
    ctx.lineTo(0, -34);
    ctx.closePath();
    paint(ctx, grad(ctx, -34, 38, ["#b58cff", "#7b3dff"]));
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = "#ffd23f";
    ctx.lineWidth = 6;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-34, 12 + i * 20);
      ctx.lineTo(34, -8 + i * 20);
      ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.rect(-30, 34, 60, 9);
    paint(ctx, "#ff5ccf");
    ctx.beginPath();
    ctx.arc(0, -36, 9, 0, Math.PI * 2);
    paint(ctx, "#ffd23f");
  },
  popper(ctx) {
    const pieces: Array<[number, number, string]> = [
      [10, -30, "#ff5ccf"],
      [28, -14, "#4cc9ff"],
      [30, -38, "#ffd23f"],
      [4, -10, "#2ee6c5"],
      [38, 4, "#ff9f1c"],
      [16, -46, "#c8ff5c"],
    ];
    ctx.beginPath();
    ctx.moveTo(-4, -4);
    ctx.bezierCurveTo(10, -20, 24, -6, 36, -22);
    strokeOutlined(ctx, "#ff5ccf", 4);
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.bezierCurveTo(20, 4, 24, 14, 38, 10);
    strokeOutlined(ctx, "#4cc9ff", 4);
    for (const [x, y, c] of pieces) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(x + y);
      ctx.fillStyle = c;
      ctx.fillRect(-4, -2.5, 8, 5);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.moveTo(-40, 42);
    ctx.lineTo(-6, -6);
    ctx.lineTo(8, 8);
    ctx.closePath();
    paint(ctx, grad(ctx, -6, 42, ["#ffd23f", "#f29d1f"]));
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-40, 42);
    ctx.lineTo(-6, -6);
    ctx.lineTo(8, 8);
    ctx.closePath();
    ctx.clip();
    ctx.strokeStyle = "#ff5ccf";
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-34 + i * 14, 44);
      ctx.lineTo(-10 + i * 14, 4);
      ctx.stroke();
    }
    ctx.restore();
  },
};

/** Draws a sticker centred on (0, 0) in a box of `size` pixels. */
export function drawStickerShape(ctx: Ctx, kind: StickerKind, size: number) {
  ctx.save();
  const s = size / 100;
  ctx.scale(s, s);
  DRAW[kind](ctx);
  ctx.restore();
}

export function stickerLabel(kind: StickerKind): string {
  return STICKERS.find((s) => s.kind === kind)?.label ?? kind;
}
