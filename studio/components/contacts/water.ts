// Water for the cutaway house: drops that fall, splash, and fill the floor
// they land on. Each room's floor is a row of narrow columns holding how deep
// it is; neighbours level out, so a leak spreads into a puddle on its own.

export type Leak = { x: number; y: number; left: number; right: number; floor: number; rate: number; spray?: number };
export const VIEW = { w: 900, h: 675 };
const COL = 5;

export function makeWater(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d");
  let drops: { x: number; y: number; vx: number; vy: number; r: number; splash: boolean }[] = [];
  let depth = new Float32Array(0);
  let leak: Leak | null = null;
  let flow = 0;
  let want = 0;
  let owed = 0;

  return {
    start(next: Leak) {
      if (leak !== next) {
        drops = [];
        depth = new Float32Array(Math.ceil((next.right - next.left) / COL));
        flow = 0;
      }
      leak = next;
      want = 1;
    },
    stop: () => (want = 0),
    clear() {
      leak = null;
      drops = [];
      flow = want = 0;
      c?.clearRect(0, 0, canvas.width, canvas.height);
    },
    /** One frame. Says whether anything is still wet. */
    step(): boolean {
      if (!c || !leak) return false;
      const L = leak;
      flow += (want - flow) * 0.045;
      owed += flow > 0.02 ? L.rate * flow : 0;
      while (owed > 1) {
        owed--;
        const a = (Math.random() - 0.5) * (L.spray ?? 0.5);
        drops.push({ x: L.x + (Math.random() - 0.5) * 7, y: L.y, vx: a * 3.4, vy: Math.random() * 0.8 - Math.abs(a) * 1.6, r: 0.8 + Math.random() * 1.3, splash: false });
      }
      drops = drops.filter((d) => {
        d.vy += 0.26;
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < L.left + 2 || d.x > L.right - 2) d.vx *= -0.4;
        d.x = Math.min(L.right - 2, Math.max(L.left + 2, d.x));
        const i = Math.min(depth.length - 1, Math.max(0, Math.floor((d.x - L.left) / COL)));
        if (d.y < L.floor - depth[i]) return true;
        depth[i] += d.splash ? 0.05 : 0.36;
        if (!d.splash && d.vy > 3) {
          for (let k = 0; k < 2; k++) drops.push({ x: d.x, y: L.floor - depth[i] - 1, vx: (Math.random() - 0.5) * 3, vy: -1 - Math.random() * 1.9, r: 0.9, splash: true });
        }
        return false;
      });
      // Level out, and once it's off, mop up.
      let most = 0;
      for (let n = 0; n < 3; n++) {
        for (let i = 0; i < depth.length - 1; i++) {
          const m = (depth[i] - depth[i + 1]) * 0.24;
          depth[i] -= m;
          depth[i + 1] += m;
        }
      }
      for (let i = 0; i < depth.length; i++) {
        depth[i] = Math.max(0, Math.min(24, depth[i] - (want ? 0.0012 : 0.075)));
        most = Math.max(most, depth[i]);
      }

      const k = canvas.width / VIEW.w;
      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(0, 0, VIEW.w, VIEW.h);
      if (most > 0.05) {
        c.beginPath();
        c.moveTo(L.left, L.floor);
        for (let i = 0; i < depth.length; i++) c.lineTo(L.left + (i + 0.5) * COL, L.floor - depth[i]);
        c.lineTo(L.right, L.floor);
        c.closePath();
        c.fillStyle = "rgba(70,120,150,.62)";
        c.fill();
        c.beginPath();
        for (let i = 0; i < depth.length; i++) {
          const x = L.left + (i + 0.5) * COL;
          if (i) c.lineTo(x, L.floor - depth[i]);
          else c.moveTo(x, L.floor - depth[i]);
        }
        c.lineWidth = 1.6;
        c.strokeStyle = "rgba(236,248,255,.9)";
        c.stroke();
      }
      c.strokeStyle = "rgba(222,240,250,.78)";
      c.lineCap = "round";
      for (const d of drops) {
        c.lineWidth = d.r * 1.5;
        c.beginPath();
        c.moveTo(d.x, d.y);
        c.lineTo(d.x - d.vx * 0.9, d.y - d.vy * 0.9);
        c.stroke();
      }
      return want > 0 || drops.length > 0 || most > 0.05;
    },
  };
}
