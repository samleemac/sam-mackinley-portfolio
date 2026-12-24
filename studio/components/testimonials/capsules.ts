import { seeded } from "../transitions/motion";

// Capsules in a glass globe. Each is a circle that remembers where it was a
// moment ago, which is all the speed it needs, and they're pushed apart until
// nobody's inside anybody else.

export type Ball = { x: number; y: number; px: number; py: number; a: number; w: number; c: number };
export type Globe = { x: number; y: number; r: number };

export function fill(n: number, r: number, kinds: number): Ball[] {
  const rnd = seeded(12);
  return Array.from({ length: n }, (_, i) => {
    const a = rnd() * 6.28;
    const d = Math.sqrt(rnd()) * 0.62;
    const x = Math.cos(a) * d * 100;
    const y = Math.sin(a) * d * 100 - 10;
    return { x, y, px: x, py: y, a: rnd() * 6.28, w: 0, c: i % kinds, r } as Ball;
  });
}

/** One tick, in units where the globe is 100 across the middle. Says how much they're still moving. */
export function shake(balls: Ball[], r: number, dt: number, stir: number, rnd: () => number) {
  let most = 0;
  const h = dt / 3;
  for (let s = 0; s < 3; s++) {
    for (const b of balls) {
      let vx = (b.x - b.px) * 0.994;
      let vy = (b.y - b.py) * 0.994;
      // The paddle at the bottom, turned by the handle.
      if (stir && b.y > 18) {
        vx += stir * h * h * 2600 * (b.y / 100);
        vy -= Math.abs(stir) * h * h * (900 + rnd() * 3600);
      }
      b.px = b.x;
      b.py = b.y;
      b.x += vx;
      b.y += vy + 980 * h * h;
    }
    for (let k = 0; k < 5; k++) {
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        for (let j = i + 1; j < balls.length; j++) {
          const q = balls[j];
          const dx = q.x - b.x;
          const dy = q.y - b.y;
          const d = Math.hypot(dx, dy) || 0.01;
          if (d >= r * 2) continue;
          const m = ((r * 2 - d) / d) * 0.5;
          b.x -= dx * m;
          b.y -= dy * m;
          q.x += dx * m;
          q.y += dy * m;
        }
        const d = Math.hypot(b.x, b.y);
        if (d > 98 - r) {
          b.x *= (98 - r) / d;
          b.y *= (98 - r) / d;
        }
        // The hopper's floor.
        if (b.y > 86 - r) b.y = 86 - r;
      }
    }
  }
  for (const b of balls) {
    const vx = (b.x - b.px) / h;
    const vy = (b.y - b.py) / h;
    const v = Math.hypot(vx, vy);
    // Not proper friction, but they roll the way you'd expect.
    b.w += (vx / r - b.w) * 0.12;
    b.a += b.w * dt;
    most = Math.max(most, v);
  }
  return most;
}

/** One capsule: see-through lid, solid cup, a slip of paper inside. */
export function capsule(g: CanvasRenderingContext2D, x: number, y: number, r: number, a: number, colour: string, part: "all" | "lid" | "cup" = "all") {
  g.save();
  g.translate(x, y);
  g.save();
  g.rotate(a);
  if (part !== "lid") {
    g.fillStyle = "#fffaf3";
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI);
    g.fill();
    g.fillStyle = "rgb(60 20 70 / 0.12)";
    g.beginPath();
    g.arc(0, 0, r, 0.12, Math.PI - 0.12);
    g.arc(-r * 0.12, -r * 0.2, r * 1.02, Math.PI - 0.35, 0.55, true);
    g.fill();
  }
  if (part === "all") {
    g.fillStyle = "#fff";
    g.beginPath();
    g.roundRect(-r * 0.52, -r * 0.62, r * 1.04, r * 0.6, r * 0.08);
    g.fill();
  }
  if (part === "cup") {
    g.fillStyle = "#d9cfdd";
    g.beginPath();
    g.ellipse(0, 0, r, r * 0.24, 0, 0, 7);
    g.fill();
  }
  if (part !== "cup") {
    g.globalAlpha = 0.86;
    g.fillStyle = colour;
    g.beginPath();
    g.arc(0, 0, r, Math.PI, 0);
    g.fill();
    g.globalAlpha = 1;
    g.fillStyle = colour;
    g.beginPath();
    g.roundRect(-r * 1.03, -r * 0.13, r * 2.06, r * 0.22, r * 0.1);
    g.fill();
    g.fillStyle = "rgb(50 10 60 / 0.16)";
    g.fillRect(-r * 1.0, -r * 0.01, r * 2, r * 0.08);
  }
  g.restore();
  // The light stays where it is, however it's rolling.
  if (part === "all") {
    g.fillStyle = "rgb(255 255 255 / 0.75)";
    g.beginPath();
    g.ellipse(-r * 0.4, -r * 0.5, r * 0.24, r * 0.13, -0.75, 0, 7);
    g.fill();
  }
  g.restore();
}
