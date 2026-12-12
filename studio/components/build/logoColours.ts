// Pulls the main colours out of an uploaded logo, right in the browser:
// the image is drawn small on a canvas and its pixels counted. Nothing is
// sent anywhere and no service is used.

const hex = (r: number, g: number, b: number) => `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

function satLight(r: number, g: number, b: number) {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const l = (max + min) / 2;
  const s = max === min ? 0 : l > 0.5 ? (max - min) / (2 - max - min) : (max - min) / (max + min);
  return { s, l };
}

export async function logoColours(url: string, max = 4): Promise<string[]> {
  const img = new Image();
  img.src = url;
  await img.decode();
  const size = 72;
  const w = img.naturalWidth || size;
  const h = img.naturalHeight || size;
  const k = size / Math.max(w, h);
  const cw = Math.max(1, Math.round(w * k));
  const ch = Math.max(1, Math.round(h * k));
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  ctx.drawImage(img, 0, 0, cw, ch);
  const { data } = ctx.getImageData(0, 0, cw, ch);

  // Group similar pixels, leaving out see-through ones and the near-white
  // or near-black of most backgrounds and outlines.
  const buckets = new Map<number, { r: number; g: number; b: number; n: number; s: number }>();
  const plain: { r: number; g: number; b: number; n: number }[] = [];
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
    if (a < 200) continue;
    const { s, l } = satLight(r, g, b);
    if (l > 0.93 || l < 0.07 || s < 0.12) {
      if (l < 0.5) plain.push({ r, g, b, n: 1 });
      continue;
    }
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const cell = buckets.get(key) ?? { r: 0, g: 0, b: 0, n: 0, s: 0 };
    cell.r += r;
    cell.g += g;
    cell.b += b;
    cell.n += 1;
    cell.s += s;
    buckets.set(key, cell);
  }

  // Ignore the thin blends along edges: a colour needs a real share of the logo.
  const counted = [...buckets.values()].reduce((sum, cell) => sum + cell.n, 0);
  const ranked = [...buckets.values()]
    .filter((c) => c.n >= Math.max(3, counted * 0.04))
    .map((c) => ({ r: c.r / c.n, g: c.g / c.n, b: c.b / c.n, score: c.n * (0.4 + c.s / c.n) }))
    .sort((a, b) => b.score - a.score);

  const picked: { r: number; g: number; b: number }[] = [];
  for (const c of ranked) {
    if (picked.every((p) => Math.hypot(p.r - c.r, p.g - c.g, p.b - c.b) > 70)) picked.push(c);
    if (picked.length >= max) break;
  }

  // A black or grey logo: offer its dark tone instead.
  if (!picked.length && plain.length) {
    const avg = plain.reduce((acc, p) => ({ r: acc.r + p.r, g: acc.g + p.g, b: acc.b + p.b }), { r: 0, g: 0, b: 0 });
    picked.push({ r: avg.r / plain.length, g: avg.g / plain.length, b: avg.b / plain.length });
  }
  return picked.map((c) => hex(c.r, c.g, c.b));
}
