// A run of dominoes, real enough to need tipping. Each one turns about its
// front edge, leans on the next, and passes on its speed. The last straight
// has the name on the backs, so it's only there to read once they're down.

import { clamp, esc, q, reducedMotion, type Ctx, type FooterDemo, type Mode, type Wired } from "../engine";
import { at, css, density, fitCanvas, loadFont, mix, rgb, still, ticker, type RGB } from "./kit";

type V3 = [number, number, number];
type Tile = { x: number; z: number; dx: number; dz: number; a: number; w: number; ch: string; flip: boolean; pips: [number, number] };
type P2 = { x: number; y: number };

const PITCH = 0.92;
const CP = Math.cos(PITCH);
const SP = Math.sin(PITCH);
const SPOTS: [number, number][][] = [
  [],
  [[0, 0]],
  [[-1, -1], [1, 1]],
  [[-1, -1], [0, 0], [1, 1]],
  [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
];

const NIGHTS: [string, string][] = [
  ["Thu 19:00", "Thursday it is. Beginners' table, by the window."],
  ["Fri 20:00", "Friday it is. Bring someone who can lose."],
  ["Sat 18:00", "Saturday it is. We'll have the soup on."],
];

function wire(root: HTMLElement, vp: HTMLElement, c: Ctx, mode: Mode): Partial<Wired> {
  still(root);
  const foot = q(root, ".foot");
  const table = q(root, ".table");
  const cv = root.querySelector("canvas") as HTMLCanvasElement;
  const g = cv.getContext("2d") as CanvasRenderingContext2D;
  const key = q(root, ".key") as HTMLButtonElement;
  const tip = q(root, ".tip") as HTMLButtonElement;
  const ask = q(root, ".ask");
  const face = q(root, ".f");
  const calm = reducedMotion();
  const name = (root.dataset.name ?? "").toUpperCase();
  const first = ask.innerHTML;
  const col = { felt: rgb(root, "--felt"), tile: rgb(root, "--tile"), back: rgb(root, "--under"), ink: rgb(root, "--mark") };
  let W = 1;
  let H = 1;
  let k = 1;
  let D = 1500;
  let cx = 0;
  let cy = 0;
  let s = 60;
  let th = 110;
  let tw = 64;
  let tt = 18;
  let tiles: Tile[] = [];
  let rise = 0;
  let waited = 0;
  let touched = false;
  let pressed = false;
  let near = false;
  let family = "sans-serif";
  let hold: { i: number; x: number; y: number; moved: number } | null = null;

  // ---- camera -------------------------------------------------------------
  const view = (p: V3): P2 & { d: number } => {
    const up = p[1] * CP + p[2] * SP;
    const d = p[2] * CP - p[1] * SP;
    const m = D / (D + d);
    return { x: cx + p[0] * m, y: cy - up * m, d };
  };
  /** The point on the table under a point on screen. */
  const drop = (x: number, y: number): [number, number] => {
    const v = (cy - y) / D;
    const z = (v * D) / (SP - v * CP);
    const m = D / (D + z * CP);
    return [(x - cx) / m, z];
  };

  // ---- laying them out ----------------------------------------------------
  const lay = () => {
    W = table.clientWidth;
    H = table.clientHeight;
    k = density(mode, 2);
    fitCanvas(cv, k, table);
    const small = W < 760;
    const words = name.split(" ").filter(Boolean);
    let lines = [name];
    if (small && name.length > 7) {
      if (words.length > 1) {
        let cut = 1;
        let best = 1e9;
        for (let i = 1; i < words.length; i++) {
          const m = Math.max(words.slice(0, i).join(" ").length, words.slice(i).join(" ").length);
          if (m < best) {
            best = m;
            cut = i;
          }
        }
        lines = [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
      } else lines = [name.slice(0, Math.ceil(name.length / 2)), name.slice(Math.ceil(name.length / 2))];
    }
    const most = Math.max(...lines.map((l) => l.length));
    D = Math.max(1100, W * 1.15);
    const keyBox = { x: key.offsetLeft, y: key.offsetTop, w: key.offsetWidth, h: key.offsetHeight };
    const rows = lines.length;
    cx = W / 2;
    const left = small ? 38 : W * 0.085;
    const bend = small ? 40 : 78;
    // The last one falls short of the label: far enough to knock the button,
    // not far enough to lie on it. That space comes out of the tile size.
    const span = small ? W - 38 - left - bend * 1.15 : keyBox.x - left - bend;
    s = clamp(span / (most + (small ? 1.3 : 3.6)), small ? 12 : 26, small ? 42 : 88);
    tw = s * 1.12;
    th = s * 1.86;
    tt = s * 0.3;
    const right = small ? W - 38 : keyBox.x - th * 1.03;
    const base = small ? keyBox.y - 38 - th * 0.62 : keyBox.y + keyBox.h * 0.66;
    cy = base;
    // The route, in screen terms: along the back, round, and home.
    const top = th * 0.6 + (small ? 34 : Math.max(26, H * 0.05) + 22);
    const gap = rows > 1 ? Math.max(84, s * 2.15) : 0;
    const pts: [number, number][] = [];
    const add = (x: number, y: number) => pts.push(drop(x, y));
    const lineAt: number[] = [];
    const y0 = base - gap;
    const turn = (x: number, a: number, b: number, side: number, r: number) => {
      for (let i = 1; i < 12; i++) {
        const an = (i / 12) * Math.PI;
        add(x + side * Math.sin(an) * r, a + ((b - a) * (1 - Math.cos(an))) / 2);
      }
    };
    const run = (x0: number, x1: number, y: number, wob = 0) => {
      const n = 24;
      for (let i = 0; i <= n; i++) add(x0 + ((x1 - x0) * i) / n, y + Math.sin((i / n) * Math.PI * 2) * wob);
    };
    const start = small ? W - 34 : W * 0.95;
    run(start, left + bend, top, small ? 13 : 30);
    turn(left + bend, top, y0, -1, bend);
    lineAt.push(pts.length);
    run(left + bend, right - (rows > 1 ? bend : small ? bend : 0), y0);
    if (rows > 1) {
      turn(right - bend, y0, base, 1, bend);
      lineAt.push(pts.length);
      run(right - bend, left + bend, base);
    }
    const end = pts.length;
    if (small) {
      // Round towards you, so the last one comes down on the button.
      const side = rows > 1 ? -1 : 1;
      const x = rows > 1 ? left + bend : right - bend;
      for (let i = 1; i < 9; i++) {
        const an = ((i / 8) * Math.PI) / 2;
        add(x + side * Math.sin(an) * bend * 0.7, base + (1 - Math.cos(an)) * 44);
      }
    }
    // Walk it, putting one down every s.
    const far = [0];
    for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const spot = (d: number) => {
      let i = 1;
      while (i < far.length - 1 && far[i] < d) i++;
      const f = clamp((d - far[i - 1]) / (far[i] - far[i - 1] || 1));
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
    };
    const total = far[far.length - 1];
    const n = Math.floor(total / s);
    // Count back from the end, so the last one always lands where it should.
    const first1 = total - n * s;
    tiles = [];
    for (let i = 0; i <= n; i++) {
      const d = first1 + i * s;
      const p = spot(d);
      const b = spot(Math.min(total, d + 4));
      const a = spot(Math.max(0, d - 4));
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      tiles.push({ x: p[0], z: p[1], dx: (b[0] - a[0]) / l, dz: (b[1] - a[1]) / l, a: 0, w: 0, ch: "", flip: false, pips: [(i * 5 + 3) % 7, (i * 3 + 1) % 7] });
    }
    lines.forEach((text, r) => {
      const from = far[lineAt[r]];
      const to = far[r + 1 < lineAt.length ? lineAt[r + 1] - 12 : end - 1];
      const inside = tiles.map((t, i) => i).filter((i) => {
        const d = first1 + i * s;
        return d >= from - s * 0.6 && d <= to + s * 0.4;
      });
      const back = r % 2 === 1;
      const slack = Math.max(0, inside.length - text.length);
      // Leave room at the far end for the ones that finish the job.
      const skip = small ? Math.max(0, Math.min(Math.round(slack / 2), slack - 1)) : Math.max(0, slack - 2);
      [...text].forEach((_, j) => {
        const i = inside[Math.min(inside.length - 1, skip + j)];
        if (i === undefined) return;
        tiles[i].ch = back ? text[text.length - 1 - j] : text[j];
        tiles[i].flip = back;
      });
    });
    if (calm) rest();
  };

  // ---- the physics --------------------------------------------------------
  // How far one can lean before it meets the next, given how far that one
  // is over; and the same question the other way about.
  const limit = (b: number) => b + Math.asin(clamp((s * Math.cos(b) - tt) / th, -1, 1));
  const shove = (a: number) => {
    if (limit(0) >= a) return 0;
    let lo = 0;
    let hi = Math.PI / 2;
    for (let i = 0; i < 16; i++) {
      const m = (lo + hi) / 2;
      if (limit(m) < a) lo = m;
      else hi = m;
    }
    return hi;
  };
  const last = () => (W < 760 ? 1.3 : 1.2);
  const step = (h: number) => {
    const a0 = Math.atan(tt / th);
    const grav = 52;
    let busy = false;
    for (const t of tiles) {
      if (t.a > 0 || t.w) {
        t.w += Math.sin(t.a - a0) * grav * h;
        t.a += t.w * h;
        if (t.a <= 0) {
          // Rocks back onto its base.
          t.a = 0;
          t.w = t.w < -0.5 ? -t.w * 0.3 : 0;
        }
        busy = true;
      }
    }
    for (let i = 0; i < tiles.length - 1; i++) {
      const a = tiles[i];
      const b = tiles[i + 1];
      const m = shove(a.a);
      if (m > b.a) {
        const v = Math.max(a.w * 0.9, b.w);
        if (b.a === 0) a.w *= 0.82;
        b.a = m;
        b.w = Math.max(b.w, v);
      }
    }
    const e = tiles[tiles.length - 1];
    if (e && e.a > last()) {
      e.a = last();
      if (!pressed) press(true);
      e.w = 0;
    }
    for (let i = tiles.length - 2; i >= 0; i--) {
      const m = Math.min(1.5, limit(tiles[i + 1].a));
      if (tiles[i].a > m) {
        tiles[i].a = m;
        tiles[i].w = Math.min(tiles[i].w, tiles[i + 1].w);
      }
    }
    return busy;
  };
  const rest = () => {
    tiles[tiles.length - 1].a = last();
    for (let i = tiles.length - 2; i >= 0; i--) tiles[i].a = Math.min(1.5, limit(tiles[i + 1].a));
    tiles.forEach((t) => (t.w = 0));
  };

  // ---- drawing ------------------------------------------------------------
  const light: V3 = [-0.42, 0.78, -0.46];
  const lit = (n: V3) => 0.62 + 0.42 * Math.max(-0.4, n[0] * light[0] + n[1] * light[1] + n[2] * light[2]);
  const poly = (p: P2[]) => {
    g.beginPath();
    p.forEach((v, i) => (i ? g.lineTo(v.x, v.y) : g.moveTo(v.x, v.y)));
    g.closePath();
  };
  const draw = () => {
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    const make = (t: Tile) => {
      const ca = Math.cos(t.a);
      const sa = Math.sin(t.a);
      const rx = -t.dz;
      const rz = t.dx;
      return (u: number, v: number, w: number): V3 => {
        const f = u * ca + v * sa;
        return [t.x + t.dx * f + rx * w, v * ca - u * sa, t.z + t.dz * f + rz * w];
      };
    };
    // All the shadows in one go, so where they overlap isn't darker.
    g.fillStyle = css(mix(col.felt, [0, 0, 0.04], 0.62), 0.5);
    g.beginPath();
    for (const t of tiles) {
      const at3 = make(t);
      const pts: P2[] = [];
      for (const u of [-tt, 0]) for (const v of [0, th]) for (const w of [-tw / 2, tw / 2]) {
        const p = at3(u, v, w);
        pts.push(view([p[0] + p[1] * 0.5, 0, p[2] + p[1] * 0.42]));
      }
      pts.sort((a, b) => a.x - b.x || a.y - b.y);
      const half = (list: P2[]) => {
        const o: P2[] = [];
        for (const p of list) {
          while (o.length > 1) {
            const a = o[o.length - 2];
            const b = o[o.length - 1];
            if ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) <= 0) o.pop();
            else break;
          }
          o.push(p);
        }
        o.pop();
        return o;
      };
      const hull = [...half(pts), ...half([...pts].reverse())];
      hull.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
      g.closePath();
    }
    g.fill();

    // Nearest last. Two neighbours swap once one is lying on the other.
    const order: number[] = [0];
    for (let i = 1; i < tiles.length; i++) {
      const a = tiles[i - 1];
      const b = tiles[i];
      const lean = a.a > limit(0) * 0.8;
      const da = Math.hypot(a.x, (a.z + D * 0.6) * 1.2);
      const db = Math.hypot(b.x, (b.z + D * 0.6) * 1.2);
      const before = lean ? true : db > da;
      const at2 = order.indexOf(i - 1);
      order.splice(before ? at2 : at2 + 1, 0, i);
    }
    g.lineJoin = "round";
    for (const i of order) {
      const t = tiles[i];
      if (rise < 1 && i / tiles.length > rise * 1.3) continue;
      const at3 = make(t);
      const ca = Math.cos(t.a);
      const sa = Math.sin(t.a);
      const F: V3 = [t.dx * ca, -sa, t.dz * ca];
      const U: V3 = [t.dx * sa, ca, t.dz * sa];
      const S: V3 = [-t.dz, 0, t.dx];
      const no = (v: V3): V3 => [-v[0], -v[1], -v[2]];
      const q0 = tw / 2;
      const m = -tt * 0.42;
      const faces: [V3, [number, number, number][], RGB][] = [
        [F, [[0, 0, -q0], [0, 0, q0], [0, th, q0], [0, th, -q0]], col.back],
        [S, [[m, 0, q0], [0, 0, q0], [0, th, q0], [m, th, q0]], col.back],
        [no(S), [[m, 0, -q0], [0, 0, -q0], [0, th, -q0], [m, th, -q0]], col.back],
        [U, [[m, th, -q0], [0, th, -q0], [0, th, q0], [m, th, q0]], col.back],
        [S, [[-tt, 0, q0], [m, 0, q0], [m, th, q0], [-tt, th, q0]], col.tile],
        [no(S), [[-tt, 0, -q0], [m, 0, -q0], [m, th, -q0], [-tt, th, -q0]], col.tile],
        [U, [[-tt, th, -q0], [m, th, -q0], [m, th, q0], [-tt, th, q0]], col.tile],
        [no(F), [[-tt, 0, -q0], [-tt, 0, q0], [-tt, th, q0], [-tt, th, -q0]], col.tile],
      ];
      for (const [n, corners, tone] of faces) {
        const p3 = corners.map((o) => at3(...o));
        // Facing the camera or not, from where the eye really is.
        const eye: V3 = [-p3[0][0], D * SP - p3[0][1], -D * CP - p3[0][2]];
        if (n[0] * eye[0] + n[1] * eye[1] + n[2] * eye[2] <= 0) continue;
        const p = p3.map(view);
        const shade = css(mix([0, 0, 0], tone, Math.min(1, lit(n))));
        poly(p);
        g.fillStyle = shade;
        g.fill();
        g.strokeStyle = shade;
        g.lineWidth = Math.max(1, s * 0.035);
        g.stroke();
        if (n[0] === -F[0] && n[1] === -F[1] && tone === col.tile) mark(t, at3, lit(n));
      }
    }
  };
  /** Pips or a letter, laid flat on the back of a tile. */
  const mark = (t: Tile, at3: (u: number, v: number, w: number) => V3, l: number) => {
    const put = (v: number, w: number) => {
      const o = view(at3(-tt, v, w));
      const a = view(at3(-tt, v + 1, w));
      const b = view(at3(-tt, v, w + 1));
      return { o, a: { x: a.x - o.x, y: a.y - o.y }, b: { x: b.x - o.x, y: b.y - o.y } };
    };
    const ink = css(mix([0, 0, 0], col.ink, Math.min(1, l)));
    g.fillStyle = ink;
    if (t.ch.trim()) {
      const { o, a, b } = put(th - s * 0.5, 0);
      const f = t.flip ? -1 : 1;
      g.save();
      g.transform(a.x * f, a.y * f, -b.x * f, -b.y * f, o.x, o.y);
      g.font = `800 ${s * 1.06}px ${family}`;
      g.textAlign = "center";
      g.textBaseline = "alphabetic";
      const w = g.measureText(t.ch).width;
      const fit = Math.min(1, (s * 0.92) / w);
      g.scale(fit, 1);
      g.fillText(t.ch, 0, s * 0.37);
      g.restore();
      return;
    }
    const dot = (v: number, w: number, r: number) => {
      const { o, a, b } = put(v, w);
      g.save();
      g.transform(a.x, a.y, b.x, b.y, o.x, o.y);
      g.beginPath();
      g.arc(0, 0, r, 0, 7);
      g.restore();
      g.fill();
    };
    const e = tw * 0.27;
    t.pips.forEach((n, h) => SPOTS[n].forEach(([x, y]) => dot(th * (h ? 0.75 : 0.25) + y * e * 0.92, x * e, tw * 0.082)));
    const p1 = view(at3(-tt, th / 2, -tw * 0.36));
    const p2 = view(at3(-tt, th / 2, tw * 0.36));
    g.strokeStyle = ink;
    g.lineWidth = Math.max(1, s * 0.03);
    g.beginPath();
    g.moveTo(p1.x, p1.y);
    g.lineTo(p2.x, p2.y);
    g.stroke();
  };

  // ---- the button ---------------------------------------------------------
  const press = (v: boolean) => {
    pressed = v;
    root.classList.toggle("down", v);
    key.setAttribute("aria-expanded", String(v));
    if (v) {
      ask.innerHTML = `<h4>Which evening?</h4><div class="nights">${NIGHTS.map(([n]) => `<button type="button">${n}</button>`).join("")}</div>`;
      ask.querySelectorAll("button").forEach((b, i) => b.addEventListener("click", () => {
        ask.innerHTML = `<h4 class="set">${NIGHTS[i][1]}</h4><p>Four seats, held till ten past.</p>`;
      }));
    } else ask.innerHTML = first;
  };
  const setup = () => {
    press(false);
    waited = 0;
    rise = calm ? 1 : 0;
    tiles.forEach((t) => {
      t.a = 0;
      t.w = 0;
    });
    label();
    loop.wake();
  };
  const down = () => tiles.some((t) => t.a > 0.3);
  const label = () => {
    const d = down();
    const text = d ? "Stand them up again" : "Tip the first one";
    if (tip.textContent !== text) tip.textContent = text;
  };
  const nudge = (i: number, v = 2.6) => {
    if (!tiles[i] || tiles[i].a > 0.3) return;
    tiles[i].w = Math.max(tiles[i].w, v);
    loop.wake();
  };

  let spare = 0;
  const loop = ticker(root, table, mode, (dt) => {
    if (!tiles.length) return false;
    rise = Math.min(1, rise + dt * 0.9);
    let busy = rise < 1 || !!hold;
    if (near && !touched && !down() && rise >= 1 && !calm) {
      const was = waited;
      waited += dt;
      const due = mode === "preview" ? 0.1 : 2.6;
      // It teeters first, in case you'd like the honour.
      if (mode === "live" && ((was < 0.9 && waited >= 0.9) || (was < 1.8 && waited >= 1.8))) tiles[0].w = 0.9;
      if (waited >= due) nudge(0);
      busy = true;
    }
    if (!calm) {
      spare = Math.min(0.05, spare + dt);
      while (spare > 0) {
        if (hold) tiles[hold.i].w = 0;
        busy = step(1 / 240) || busy;
        spare -= 1 / 240;
      }
      if (busy && tiles.every((t) => Math.abs(t.w) < 0.02 || t.a > 1) && down() && tiles[tiles.length - 1].a >= last()) busy = waited < 0;
    }
    draw();
    label();
    return busy;
  });

  const hit = (x: number, y: number) => {
    let best = -1;
    let d0 = Math.max(26, s * 0.75);
    tiles.forEach((t, i) => {
      const p = view([t.x + t.dx * Math.sin(t.a) * th * 0.5, Math.cos(t.a) * th * 0.5, t.z + t.dz * Math.sin(t.a) * th * 0.5]);
      const d = Math.hypot(p.x - x, (p.y - y) * 0.7);
      if (d < d0) {
        d0 = d;
        best = i;
      }
    });
    return best;
  };
  table.addEventListener("pointerdown", (e) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const p = at(table, e);
    const i = hit(p.x, p.y);
    if (i < 0 || calm) return;
    touched = true;
    hold = { i, x: p.x, y: p.y, moved: 0 };
    table.setPointerCapture(e.pointerId);
  });
  table.addEventListener("pointermove", (e) => {
    const p = at(table, e);
    if (!hold) {
      if (e.pointerType === "mouse") table.style.cursor = hit(p.x, p.y) >= 0 ? "grab" : "";
      return;
    }
    const t = tiles[hold.i];
    // Along the way it would fall: that's the only way it'll go.
    const o = view([t.x, 0, t.z]);
    const f = view([t.x + t.dx * 10, 0, t.z + t.dz * 10]);
    const l = Math.hypot(f.x - o.x, f.y - o.y) || 1;
    const d = ((p.x - hold.x) * (f.x - o.x) + (p.y - hold.y) * (f.y - o.y)) / l;
    hold.moved = Math.max(hold.moved, Math.abs(d));
    if (t.a < 0.3) {
      t.a = clamp(d / th, 0, 0.32);
      if (t.a > 0.27) {
        const i = hold.i;
        hold = null;
        nudge(i, 1.6);
      }
    }
    loop.wake();
  });
  const up = (e: PointerEvent) => {
    if (!hold) return;
    const { i, moved } = hold;
    hold = null;
    if (moved < 6 && e.type === "pointerup") nudge(i);
    loop.wake();
  };
  table.addEventListener("pointerup", up);
  table.addEventListener("pointercancel", up);
  tip.addEventListener("click", () => {
    touched = true;
    if (down()) setup();
    else if (calm) {
      rest();
      press(true);
      draw();
      label();
    } else nudge(0);
  });
  key.addEventListener("click", () => {
    touched = true;
    if (!pressed) press(true);
    ask.querySelector("button")?.focus({ preventScroll: true });
  });

  let was = "";
  const size = () => {
    const now = `${table.clientWidth}x${table.clientHeight}x${key.offsetTop}x${family.length}`;
    if (now === was) return;
    was = now;
    const fallen = down();
    lay();
    if (fallen) {
      rest();
      rise = 1;
    }
    label();
    draw();
    loop.wake();
  };
  const ff = getComputedStyle(face).fontFamily;
  void loadFont(ff, name, "800").then(() => {
    if (!root.isConnected) return;
    family = ff;
    size();
    if (calm) press(true);
  });
  return {
    start: () => Math.max(0, c.top(foot) - c.H() * 0.75),
    fit: size,
    update() {
      loop.poke();
      const p = c.end(foot.offsetHeight * 0.8);
      const was2 = near;
      near = p > 0.72;
      if (near && !was2) loop.wake();
      if (p <= 0.02 && down() && !calm) {
        touched = false;
        setup();
      } else if (p <= 0.02 && !calm) touched = false;
      if (p > 0.05) loop.wake();
    },
    stop: () => loop.stop(),
  };
}

export const domino: FooterDemo = {
  id: "domino",
  title: "Dominoes",
  brand: "Doble Seis",
  who: "a board-game café",
  tags: ["Tip the first one", "Chain reaction", "Presses the button"],
  desc: "A run of dominoes goes round the table and stops at the booking button. Tip the first and they go down one after another, round the bend, spelling your name on their backs as they land. The last one hits the button and the evenings come up to choose from.",
  hint: "Scroll to the bottom and tip the first domino.",
  pals: [
    { n: "Ketchup", v: { "--felt": "#d23016", "--tile": "#fff8ea", "--under": "#1c1716", "--mark": "#1c1716", "--ink": "#fff8ea", "--key": "#ffd23e", "--key2": "#c98d00", "--on": "#1c1716", "--page": "#ffd23e" } },
    { n: "Baize", v: { "--felt": "#0f7350", "--tile": "#fbf7ec", "--under": "#c4232f", "--mark": "#c4232f", "--ink": "#f6f5e6", "--key": "#ff8fb0", "--key2": "#c2476e", "--on": "#2c0713", "--page": "#ff8fb0" } },
    { n: "Custard", v: { "--felt": "#ffd84a", "--tile": "#26221f", "--under": "#f5f0e4", "--mark": "#ffd84a", "--ink": "#26221f", "--key": "#2f5bff", "--key2": "#1631a5", "--on": "#ffffff", "--page": "#2f5bff" } },
  ],
  sw: (p) => [p["--felt"], p["--tile"], p["--key"]],
  build: (n, s) => `<div class="dom" data-name="${esc(n)}"><i class="f" hidden></i>
<section class="pre"><h3>Four hundred games. One rule: no phones on the table.</h3><p>${esc(n)} does toasties, vermouth and gentle explaining of the rules.</p></section>
<footer class="foot">
 <div class="table"><canvas role="img" aria-label="Dominoes that spell ${esc(n)} when they fall"></canvas>
  <div class="ask" aria-live="polite"><h4>Go on.</h4><p>It ends at the button.</p></div>
  <button class="key" type="button" aria-expanded="false"><span>Book a table</span></button>
 </div>
 <div class="base"><button class="tip" type="button">Tip the first one</button><p>Wed to Sun, from 17:00</p><p>Rúa da Sorte 6</p><p><a href="#">600 555 066</a></p><p><a href="#">hola@${s}.es</a></p><p><a href="#">Games</a></p><p>© 2026 ${esc(n)}</p></div>
</footer></div>`,
  css: `
.dom{background:var(--page);color:var(--ink);font-family:var(--fx-bricolage),"Bricolage Grotesque",sans-serif;letter-spacing:-.02em;
 & a:focus-visible,& button:focus-visible{outline:3px solid currentColor;outline-offset:4px}
 & .pre{display:flex;flex-direction:column;justify-content:space-between;gap:34px;min-height:calc(var(--h)*.72);padding:max(26px,3.6cqw) max(18px,3cqw);background:var(--page);color:var(--on)}
 & .pre h3{max-width:15ch;font-size:clamp(46px,8.6cqw,142px);font-weight:800;line-height:.86;letter-spacing:-.06em;font-stretch:75%}
 & .pre p{max-width:34ch;font-size:clamp(17px,1.5cqw,22px);line-height:1.35}
 & .foot{display:flex;flex-direction:column;height:max(620px,var(--h));background:radial-gradient(90% 80% at 42% 38%,color-mix(in srgb,var(--felt),#fff 4%),var(--felt) 60%,color-mix(in srgb,var(--felt),#000 12%))}
 & .table{position:relative;flex:1;min-height:0;touch-action:pan-y;user-select:none;-webkit-user-select:none}
 & canvas{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}
 & .ask{position:absolute;z-index:3;left:19cqw;top:34%;width:56cqw;pointer-events:none}
 & .ask h4{font-size:clamp(34px,6cqw,100px);font-weight:800;line-height:.9;letter-spacing:-.055em;font-stretch:80%;text-wrap:balance}
 & .ask p{margin-top:.3em;font-size:clamp(17px,1.5cqw,22px)}
 & .nights{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
 & .nights button{pointer-events:auto;min-height:48px;padding:0 18px;border:0;border-radius:8px;background:var(--ink);color:var(--felt);font:700 clamp(16px,1.3cqw,19px) var(--fx-bricolage),sans-serif;letter-spacing:-.025em;cursor:pointer;animation:dom-in .5s cubic-bezier(.2,1.7,.4,1) both}
 & .nights button:nth-child(2){animation-delay:.06s}& .nights button:nth-child(3){animation-delay:.12s}
 & .nights button:hover{filter:brightness(1.08)}
 & .key{position:absolute;right:max(18px,3cqw);bottom:max(30px,3.4cqw);width:15cqw;min-width:150px;aspect-ratio:1.5;padding:0;border:0;background:none;color:var(--on);font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
 & .key::before{content:"";position:absolute;inset:14px -8px -14px;border-radius:26px;background:color-mix(in srgb,var(--felt),#000 34%)}
 & .key::after{content:"";position:absolute;inset:16px 0 0;border-radius:20px;background:var(--key2)}
 & .key span{position:absolute;inset:0 0 16px;z-index:1;display:grid;align-items:center;justify-items:center;text-align:center;padding:0 .5em;border-radius:20px;background:linear-gradient(170deg,color-mix(in srgb,var(--key),#fff 24%),var(--key) 42%);box-shadow:inset 0 2px 0 rgb(255 255 255/.55);font-size:clamp(20px,1.9cqw,31px);font-weight:800;line-height:1;letter-spacing:-.045em;transition:transform .5s cubic-bezier(.2,2.4,.4,1)}
 & .key:active span,&.down .key span{transform:translateY(12px);transition:transform .07s}
 &.down .key span{transform:translateY(7px);animation:dom-knock .75s cubic-bezier(.3,.5,.3,1)}
 &.down .key{animation:dom-hop .55s .05s cubic-bezier(.3,.6,.4,1)}
 & .base{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:2px 24px;padding:max(8px,.9cqw) max(18px,3cqw) max(12px,1.2cqw);font-size:clamp(15px,1.15cqw,17px);font-weight:500}
 & .base a{display:inline-block;padding:9px 0}
 & .tip{min-height:46px;padding:0;border:0;background:none;color:inherit;font:800 clamp(17px,1.4cqw,21px) var(--fx-bricolage),sans-serif;letter-spacing:-.035em;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.2em;cursor:pointer;min-width:10.5em;text-align:left}
 @container (max-width:760px){
  & .pre{min-height:0;padding:30px 18px 40px}
  & .foot{height:max(780px,var(--h))}
  & .ask{left:18px;right:18px;width:auto;top:auto;bottom:8px;height:98px}
  & .ask h4{font-size:31px}
  & .nights button{flex:1}
  & .nights{gap:6px;margin-top:8px}
  & .nights button{min-height:44px;padding:0 13px;font-size:15px}
  & .key{left:18px;right:18px;bottom:124px;width:auto;height:76px;aspect-ratio:auto}
  & .key::before{inset:12px -5px -8px}
  & .key span{font-size:25px}
  & .ask .set{font-size:23px}
  & .base{font-size:14px}
  & .base p{white-space:nowrap}
  & .base a{display:inline-flex;align-items:center;min-height:44px;padding-top:0;padding-bottom:0}
  & .tip{min-width:0}
  & .base{display:grid;grid-template-columns:1fr auto;padding:10px 18px 14px}
  & .base p:nth-child(even){text-align:right}
  & .base p:last-child{grid-column:1/-1;text-align:left}
 }
 @media (prefers-reduced-motion:reduce){& .nights button,&.down .key,&.down .key span{animation:none}}
}
@keyframes dom-knock{0%{transform:none}14%{transform:translateY(16px)}38%{transform:translateY(-5px)}62%{transform:translateY(10px)}100%{transform:translateY(7px)}}
@keyframes dom-hop{0%,100%{transform:none}35%{transform:translate(5px,-13px) rotate(1.6deg)}70%{transform:translate(1px,2px) rotate(-.5deg)}}
@keyframes dom-in{from{transform:scale(.6) translateY(14px);opacity:0}}
`,
  wire,
};
