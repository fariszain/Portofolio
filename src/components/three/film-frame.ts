/* Shared by the Journey reels: the item shape and the drawn film frame. */

export type RibbonItem = {
  index: string;
  period: string;
  role: string;
  org: string;
  detail: string;
  /** Big month and year for frames without a photo. */
  month: string;
  year: string;
  /** Short name of the place (USK, BPMA...), the title card of a frame without a photo. */
  mark: string;
  photo: { src: string; focus: string } | null;
};

// One frame of film, in world units, and its texture size.
export const FRAME_W = 2.6;
export const FRAME_H = FRAME_W * (1240 / 1024);
const TEX_W = 1024;
const TEX_H = 1240;

/** The picture area inside a drawn frame, in texture pixels. */
export const PICTURE = { x: 36, y: 70, w: TEX_W - 72, h: (TEX_W - 72) * 0.75 };

/** The page's own font stack from a next/font variable, with a generic last resort. */
function fontFrom(variable: string, generic: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return value ? `${value}, ${generic}` : generic;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, width: number, max: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  if (lines.length > max) {
    lines.length = max;
    lines[max - 1] = `${lines[max - 1].replace(/\s+\S*$/, "")}…`;
  }
  return lines;
}

/** Draws one frame of film to a canvas: perforations, picture, caption. */
export async function drawFrame(item: RibbonItem) {
  await document.fonts.ready;
  const display = fontFrom("--font-anton", "Impact, sans-serif");
  const sans = fontFrom("--font-inter-tight", "sans-serif");
  const mono = fontFrom("--font-plex-mono", "monospace");
  // Load the exact weights drawn below; a face that is not loaded yet
  // falls back to the browser's default serif on the canvas.
  await Promise.all([
    document.fonts.load(`400 80px ${display}`),
    document.fonts.load(`400 40px ${sans}`),
    document.fonts.load(`500 40px ${sans}`),
    document.fonts.load(`500 28px ${mono}`),
    document.fonts.load(`400 28px ${mono}`),
  ]).catch(() => undefined);
  await document.fonts.ready;

  const canvas = document.createElement("canvas");
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Film base and perforations.
  ctx.fillStyle = "#08090a";
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  const band = 70;
  ctx.fillStyle = "#2c3237";
  for (let x = 22; x < TEX_W; x += 64) {
    ctx.beginPath();
    ctx.roundRect(x, 20, 34, 30, 6);
    ctx.roundRect(x, TEX_H - 50, 34, 30, 6);
    ctx.fill();
  }

  // Picture area.
  const px = 36;
  const py = band;
  const pw = TEX_W - px * 2;
  const ph = pw * 0.75;
  if (item.photo) {
    try {
      const img = await loadImage(item.photo.src);
      const [fx, fy] = item.photo.focus.split(" ").map((v) => parseFloat(v) / 100);
      const scale = Math.max(pw / img.width, ph / img.height);
      const sw = pw / scale;
      const sh = ph / scale;
      const sx = (img.width - sw) * (fx ?? 0.5);
      const sy = (img.height - sh) * (fy ?? 0.5);
      ctx.drawImage(img, sx, sy, sw, sh, px, py, pw, ph);
    } catch {
      ctx.fillStyle = "#141b20";
      ctx.fillRect(px, py, pw, ph);
    }
  } else {
    // A title card: the place's short name, huge and outlined, on dark
    // steel with a red light, and the date small above it.
    const g = ctx.createRadialGradient(px + pw * 0.2, py + ph * 0.1, 10, px + pw * 0.5, py + ph * 0.6, pw * 0.9);
    g.addColorStop(0, "#4a0b13");
    g.addColorStop(0.55, "#161d22");
    g.addColorStop(1, "#0d1114");
    ctx.fillStyle = g;
    ctx.fillRect(px, py, pw, ph);
    // Fine scan lines, like a projected frame.
    ctx.fillStyle = "rgba(245,241,234,0.035)";
    for (let y = py; y < py + ph; y += 6) ctx.fillRect(px, y, pw, 2);

    let size = 420;
    ctx.font = `400 ${size}px ${display}`;
    while (ctx.measureText(item.mark).width > pw * 0.84 && size > 120) {
      size -= 10;
      ctx.font = `400 ${size}px ${display}`;
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#f5f1ea";
    ctx.strokeText(item.mark, px + pw / 2, py + ph * 0.58);
    // A red copy, offset like a misregistered print.
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = "#e11d2e";
    ctx.fillText(item.mark, px + pw / 2 + 10, py + ph * 0.58 + 8);
    ctx.globalAlpha = 1;
    ctx.strokeText(item.mark, px + pw / 2, py + ph * 0.58);

    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#9fb3c2";
    ctx.font = `500 34px ${mono}`;
    ctx.fillText(`${item.month} ${item.year}`.trim().toUpperCase(), px + pw / 2, py + 96);
    ctx.textAlign = "left";
  }
  // Frame number.
  ctx.fillStyle = "rgba(10,10,10,0.72)";
  ctx.fillRect(px + 18, py + 18, 92, 44);
  ctx.fillStyle = "#f5f1ea";
  ctx.font = `500 26px ${mono}`;
  ctx.fillText(item.index, px + 32, py + 49);

  // Caption.
  let y = py + ph + 70;
  if (item.period) {
    ctx.fillStyle = "#9fb3c2";
    ctx.font = `500 28px ${mono}`;
    ctx.fillText(item.period.toUpperCase(), px + 8, y);
    y += 74;
  } else {
    y += 20;
  }
  ctx.fillStyle = "#f5f1ea";
  ctx.font = `400 74px ${display}`;
  for (const line of wrapLines(ctx, item.role.toUpperCase(), pw - 16, 2)) {
    ctx.fillText(line, px + 8, y);
    y += 74;
  }
  y += 8;
  ctx.font = `500 38px ${sans}`;
  for (const line of wrapLines(ctx, item.org, pw - 16, 1)) {
    ctx.fillText(line, px + 8, y);
    y += 50;
  }
  if (item.detail) {
    ctx.fillStyle = "#c9c4bc";
    ctx.font = `400 32px ${sans}`;
    for (const line of wrapLines(ctx, item.detail, pw - 16, 2)) {
      ctx.fillText(line, px + 8, y);
      y += 42;
    }
  }
  return canvas;
}
