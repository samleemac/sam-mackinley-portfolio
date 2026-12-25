import { sheet } from "../canvas2d";

// Fridge letters: chunky, plastic, a bit chewed. Drawn once each.

const PLASTIC = [
  ["#ff5a4a", "#e02a24", "#97120f"],
  ["#ffd63d", "#f5b400", "#a87200"],
  ["#4bb5ff", "#1687ea", "#0a4f94"],
  ["#56d07a", "#1fa651", "#0d642e"],
  ["#ff9a3d", "#f5710c", "#a34402"],
  ["#c98bff", "#9447e6", "#56229a"],
];

export type Sprite = { face: HTMLCanvasElement; shade: HTMLCanvasElement; w: number; pad: number };

/** One letter at `px` tall, with its shadow kept apart so it can be picked up. */
export function magnet(ch: string, colour: number, px: number, k: number, font: string): Sprite {
  const [hi, mid, low] = PLASTIC[colour % PLASTIC.length];
  const probe = sheet(4, 4).g;
  probe.font = `400 ${px}px ${font}`;
  const w = probe.measureText(ch).width;
  const pad = px * 0.24;
  const W = w + pad * 2;
  const H = px * 0.76 + pad * 2;
  const base = pad + px * 0.74;
  const at = (g: CanvasRenderingContext2D, dx = 0, dy = 0) => g.fillText(ch, pad + dx, base + dy);
  const set = (g: CanvasRenderingContext2D) => {
    g.font = `400 ${px}px ${font}`;
    g.textBaseline = "alphabetic";
    g.lineJoin = "round";
  };
  const face = sheet(W, H, k);
  {
    const { g } = face;
    set(g);
    // The sides, going down.
    const deep = px * 0.075;
    g.fillStyle = low;
    for (let d = deep; d > 0; d -= 0.6) at(g, d * 0.25, d);
    // The top, and the light rolling over its edge.
    const f = g.createLinearGradient(0, pad, 0, base);
    f.addColorStop(0, hi);
    f.addColorStop(0.55, mid);
    f.addColorStop(1, mid);
    g.fillStyle = f;
    at(g);
    const edge = sheet(W, H, k);
    set(edge.g);
    edge.g.fillStyle = "#fff";
    at(edge.g);
    edge.g.globalCompositeOperation = "destination-out";
    at(edge.g, px * 0.018, px * 0.03);
    g.globalAlpha = 0.62;
    g.drawImage(edge.c, 0, 0, W, H);
    const under = sheet(W, H, k);
    set(under.g);
    under.g.fillStyle = low;
    at(under.g);
    under.g.globalCompositeOperation = "destination-out";
    at(under.g, -px * 0.014, -px * 0.026);
    g.globalAlpha = 0.5;
    g.drawImage(under.c, 0, 0, W, H);
    // A window reflected in the middle of it.
    const shine = sheet(W, H, k);
    set(shine.g);
    at(shine.g);
    shine.g.globalCompositeOperation = "source-in";
    const s = shine.g.createLinearGradient(pad, pad, pad + w * 0.75, base);
    s.addColorStop(0, "rgba(255,255,255,.5)");
    s.addColorStop(0.36, "rgba(255,255,255,.14)");
    s.addColorStop(0.37, "rgba(255,255,255,0)");
    shine.g.fillStyle = s;
    shine.g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
    g.drawImage(shine.c, 0, 0, W, H);
  }
  const shade = sheet(W, H, k * 0.5);
  set(shade.g);
  shade.g.filter = `blur(${(px * 0.035 * k * 0.5).toFixed(1)}px)`;
  shade.g.fillStyle = "#1d4550";
  at(shade.g, 0, px * 0.05);
  return { face: face.c, shade: shade.c, w, pad };
}
