"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { dprFor, mix, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "./showpiece";
import s from "./flick.module.css";

/* ------------------------------------------------------------------ */
/* N30. Flick nav. No bar at all. Hold anywhere and four kites open     */
/* round your finger; flick towards one and the sky moves that way,     */
/* because that's where the page really is. Slow is for learning: once  */
/* you know that lessons are to the right, a quick flick goes there     */
/* before the menu has time to open. The same flick again comes home.   */
/* ------------------------------------------------------------------ */

type Dir = "up" | "right" | "down" | "left";
type Page = { id: string; dir: Dir | null; x: number; y: number; title: string; line: string; rows: [string, string][]; ask?: string; done?: string; dark?: boolean };
const PAGES: Page[] = [
  { id: "Home", dir: null, x: 0, y: 0, title: "Go fly a kite", line: "We make them all winter and lose them all summer. Hold anywhere, then flick.", rows: [] },
  { id: "Kites", dir: "up", x: 0, y: -1, title: "Kites", line: "Three shapes, any colours you like, sewn to outlive the string.", rows: [["The diamond", "€38"], ["The delta", "€54"], ["The six-sider", "€72"]], ask: "Send me the colour card", done: "In tomorrow’s post" },
  { id: "Lessons", dir: "right", x: 1, y: 0, title: "Lessons", line: "Two hours on the sand. You’ll be bad for one of them.", rows: [["Saturdays", "11:00"], ["Each", "€15, kite lent"], ["Under eights", "Bring a runner"]], ask: "Put me down for Saturday", done: "See you on the sand" },
  { id: "Beach", dir: "down", x: 0, y: 1, title: "The beach", line: "Park by the church and walk towards the noise.", rows: [["Best at", "Low tide"], ["Best wind", "North-west"], ["Shop", "The blue shed"]], ask: "Text me when it’s windy", done: "We’ll text by nine", dark: true },
  { id: "Repairs", dir: "left", x: -1, y: 0, title: "Repairs", line: "If it came down in a tree, bring us the tree.", rows: [["A patch", "€6"], ["A new tail", "€4"], ["An apology", "Free"]], ask: "Book mine in", done: "Drop it off any day" },
];
const DIRS: Dir[] = ["up", "right", "down", "left"];
const VEC: Record<Dir, [number, number]> = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
const KEYS: Record<string, Dir> = { ArrowUp: "up", ArrowRight: "right", ArrowDown: "down", ArrowLeft: "left" };
const TONE: Record<Dir, string> = { up: "#ffd23c", right: "#ff5a3c", down: "#fff", left: "#ff9ccb" };
const REACH = 46;
const HOLD = 190;

/* ---------- the sky ---------- */

type Shape = "diamond" | "delta" | "six";
type Kite = { shape: Shape; page: number; at: [number, number]; tall: [number, number]; size: number; lean: number; cols: string[]; tie: [number, number]; patch?: boolean };
const KITES: Kite[] = [
  { shape: "diamond", page: 0, at: [0.72, 0.36], tall: [0.6, 0.3], size: 0.5, lean: 0.24, cols: ["#ff5a3c", "#ffd23c", "#fff", "#ff9ccb"], tie: [0.34, 1.76] },
  { shape: "six", page: 1, at: [0.83, 0.32], tall: [0.74, 0.18], size: 0.36, lean: 0.16, cols: ["#ff9ccb", "#ff5a3c", "#fff", "#ffd23c"], tie: [0.62, 2.4] },
  { shape: "delta", page: 1, at: [0.58, 0.24], tall: [0.3, 0.12], size: 0.32, lean: -0.1, cols: ["#ffd23c", "#ff5a3c", "#fff", "#ff5a3c"], tie: [0.52, 2.4] },
  { shape: "diamond", page: 1, at: [0.63, 0.72], tall: [0.38, 0.35], size: 0.22, lean: 0.3, cols: ["#fff", "#5fd0ff", "#ffd23c", "#fff"], tie: [0.4, 2.4] },
  { shape: "six", page: 4, at: [0.7, 0.4], tall: [0.58, 0.29], size: 0.46, lean: -0.14, cols: ["#fff", "#ffd23c", "#ff5a3c", "#ffd23c"], tie: [0.42, 1.3], patch: true },
  { shape: "delta", page: 3, at: [0.86, 0.2], tall: [0.8, 0.13], size: 0.17, lean: 0.3, cols: ["#ff5a3c", "#fff", "#ff5a3c", "#fff"], tie: [0.6, 0.86] },
  { shape: "diamond", page: 3, at: [0.66, 0.13], tall: [0.55, 0.08], size: 0.11, lean: -0.2, cols: ["#0b2f7d", "#ffd23c", "#0b2f7d", "#ffd23c"], tie: [0.52, 0.82] },
];
/** The lesson: a dozen beginners' kites on one line. */
const TRAIN = Array.from({ length: 9 }, (_, i) => i);
const JOINTS = 13;

function drawKite(g: CanvasRenderingContext2D, k: Kite, z: number) {
  const tri = (c: string, ...p: number[]) => {
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i] * z, p[i + 1] * z);
    g.closePath();
    g.fill();
  };
  const [a, b, c, d] = k.cols;
  if (k.shape === "diamond") {
    tri(a, 0, -0.5, 0, -0.14, -0.4, -0.14);
    tri(b, 0, -0.5, 0.4, -0.14, 0, -0.14);
    tri(c, -0.4, -0.14, 0, -0.14, 0, 0.56);
    tri(d, 0.4, -0.14, 0, 0.56, 0, -0.14);
  } else if (k.shape === "delta") {
    tri(a, 0, -0.34, -0.78, 0.3, -0.26, 0.2);
    tri(d, 0, -0.34, 0.78, 0.3, 0.26, 0.2);
    tri(b, 0, -0.34, -0.26, 0.2, 0, 0.34);
    tri(c, 0, -0.34, 0.26, 0.2, 0, 0.34);
  } else {
    tri(a, 0, -0.56, -0.42, -0.3, 0, -0.3);
    tri(b, 0, -0.56, 0.42, -0.3, 0, -0.3);
    tri(c, -0.42, -0.3, 0, -0.3, 0, 0.3, -0.42, 0.3);
    tri(d, 0.42, -0.3, 0, -0.3, 0, 0.3, 0.42, 0.3);
    tri(b, 0, 0.56, -0.42, 0.3, 0, 0.3);
    tri(a, 0, 0.56, 0.42, 0.3, 0, 0.3);
    if (k.patch) {
      // Mended in whatever was on the bench.
      g.save();
      g.translate(0.17 * z, 0.02 * z);
      g.rotate(0.2);
      g.fillStyle = "#0b2f7d";
      g.fillRect(-0.12 * z, -0.12 * z, 0.24 * z, 0.24 * z);
      g.strokeStyle = "#fff";
      g.lineWidth = Math.max(2, z * 0.011);
      g.setLineDash([z * 0.035, z * 0.028]);
      g.strokeRect(-0.097 * z, -0.097 * z, 0.194 * z, 0.194 * z);
      g.restore();
    }
  }
}

export function FlickNavDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGLineElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const petals = useRef<Array<HTMLAnchorElement | null>>([]);
  const [page, setPage] = useState(0);
  const [menu, setMenu] = useState<{ x: number; y: number; pinned: boolean } | null>(null);
  const [aim, setAim] = useState<Dir | null>(null);
  const [sent, setSent] = useState<{ dir: Dir; x: number; y: number; n: number; label: string } | null>(null);
  const [note, setNote] = useState("");
  const [asked, setAsked] = useState<string[]>([]);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    page: 0,
    cx: { x: 0, v: 0 } as Spring,
    cy: { x: 0, v: 0 } as Spring,
    press: null as null | { x: number; y: number; t: number; open: boolean; timer: number },
    pinned: false,
    aim: null as Dir | null,
    wind: 1,
    t: 0,
    tails: KITES.map(() => null as null | { x: number; y: number; px: number; py: number }[]),
    n: 0,
    fast: 0,
  });

  /** Where a direction leads from here: its page, or home if you're already on it. */
  const lead = (d: Dir) => {
    const i = PAGES.findIndex((p) => p.dir === d);
    return i === st.current.page ? 0 : i;
  };

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w) return;
    const { w, h } = c;
    const tall = w < h;
    const cx = c.cx.x;
    const cy = c.cy.x;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    // One sky for all five pages: space at the top, haze at the bottom.
    const Y = (wy: number) => (wy - cy) * h;
    const sky = g.createLinearGradient(0, Y(-1.35), 0, Y(1.5));
    sky.addColorStop(0, "#081a5c");
    sky.addColorStop(0.26, "#0b3aa0");
    sky.addColorStop(0.5, "#0d66cc");
    sky.addColorStop(0.79, "#1470d2");
    sky.addColorStop(0.835, "#8fd3fb");
    sky.addColorStop(1, "#d6f1ff");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    // Stars, only where it's dark enough.
    if (cy < -0.35) {
      g.fillStyle = "#fff";
      for (let i = 0; i < 46; i++) {
        const x = ((((i * 0.7548776) % 1) * 1.8 - 0.4 - cx * 0.3) * w);
        const y = Y(-1.3 + ((i * 0.5698402) % 1) * 0.78);
        g.globalAlpha = clamp((-cy - 0.35) * 1.6) * (0.35 + (i % 4) * 0.2);
        g.beginPath();
        g.arc(x, y, 1 + (i % 3) * 0.8, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
    }
    // Clouds, nearer ones moving faster.
    const cloud = (wx: number, wy: number, z: number, far: number, col: string) => {
      const x = (wx - cx * far) * w;
      const y = h * wy - cy * far * h;
      const u = z * Math.min(w, h);
      if (x < -u * 2 || x > w + u * 2 || y < -u || y > h + u) return;
      g.fillStyle = col;
      g.beginPath();
      for (const [a, b, r] of [[-0.62, 0.06, 0.2], [-0.3, -0.08, 0.3], [0.08, -0.16, 0.36], [0.44, -0.02, 0.27], [0.72, 0.09, 0.17]]) {
        g.moveTo(x + (a + r) * u, y + b * u);
        g.arc(x + a * u, y + b * u, r * u, 0, 7);
      }
      g.rect(x - 0.62 * u, y, 1.34 * u, 0.26 * u);
      g.fill();
    };
    const drift = c.t * 0.006;
    cloud(1.26 + drift, 0.8, 0.34, 0.55, "#3f92e6");
    cloud(-0.32 + drift, 0.2, 0.3, 0.55, "#3f92e6");
    cloud(1.18 + drift, 0.14, 0.26, 0.6, "#4a9bea");
    cloud(0.12 + drift, 1.1, 0.3, 0.6, "#fff");
    // The beach.
    if (cy > 0.25) {
      const sea = Y(1.36);
      const sand = Y(1.56);
      g.fillStyle = "#25b3ba";
      g.fillRect(0, sea, w, h * 2);
      g.fillStyle = "#7fd8d8";
      for (let i = 0; i < 3; i++) g.fillRect(((i * 0.37 + 0.06 - cx * 0.7) % 1) * w, sea + h * (0.035 + i * 0.045), w * 0.22, Math.max(2, h * 0.005));
      const shore = (off: number, col: string) => {
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(-10, h * 3);
        for (let x = -10; x <= w + 20; x += 20) g.lineTo(x, sand + off + Math.sin((x / w) * 7 + cx * 5 + Math.sin(c.t * 0.7) * 0.5) * h * 0.016);
        g.lineTo(w + 20, h * 3);
        g.fill();
      };
      shore(-h * 0.02, "#fff");
      shore(0, "#f6cf78");
      shore(h * 0.17, "#efbf5c");
      // The shed, blue so you can find it.
      const u = Math.min(w, h) * (tall ? 0.3 : 0.24);
      const bx = (0.86 - cx) * w - (tall ? u * 0.3 : 0);
      const by = sand + h * 0.05;
      g.fillStyle = "#0b2f7d";
      g.fillRect(bx - u * 0.5, by - u * 0.62, u, u * 0.62);
      g.fillStyle = "#1c55c4";
      for (let i = 0; i < 5; i++) g.fillRect(bx - u * 0.5 + (i * u) / 5, by - u * 0.62, u / 10, u * 0.62);
      g.fillStyle = "#ff5a3c";
      g.beginPath();
      g.moveTo(bx - u * 0.62, by - u * 0.6);
      g.lineTo(bx, by - u * 1.0);
      g.lineTo(bx + u * 0.62, by - u * 0.6);
      g.fill();
      g.fillStyle = "#ffd23c";
      g.fillRect(bx - u * 0.13, by - u * 0.4, u * 0.26, u * 0.4);
    }
    // The learners, strung out along one line.
    {
      const u = Math.min(w, h) * 0.13;
      const cols = ["#ffd23c", "#fff", "#ff5a3c", "#ff9ccb"];
      const P = (i: number) => {
        const q = i / (TRAIN.length - 1);
        const lx = tall ? mix(1.06, 0.12, q) : mix(1.04, 0.42, q);
        const ly = tall ? mix(0.5, 0.1, Math.pow(q, 0.7)) : mix(0.92, 0.12, Math.pow(q, 0.62));
        return [(1 + lx - cx) * w + Math.sin(c.t * 1.7 + i * 0.8) * u * 0.12 * c.wind, (ly - cy) * h + Math.cos(c.t * 2.1 + i) * u * 0.14 * c.wind];
      };
      g.strokeStyle = "#fff";
      g.lineWidth = 1.6;
      g.beginPath();
      TRAIN.forEach((i) => g.lineTo(...(P(i) as [number, number])));
      g.stroke();
      TRAIN.forEach((i) => {
        const [x, y] = P(i);
        if (x < -u || x > w + u || y < -u || y > h + u) return;
        g.save();
        g.translate(x, y);
        g.rotate(0.45 + Math.sin(c.t * 2 + i * 1.3) * 0.16 * c.wind + c.cx.v * 0.05);
        // One of them is always upside down.
        if (i === 3) g.rotate(Math.PI * 0.86);
        drawKite(g, { ...KITES[0], cols: [cols[i % 4], cols[(i + 1) % 4], cols[(i + 2) % 4], cols[(i + 1) % 4]] }, u * mix(0.8, 1.5, i / 8));
        g.restore();
      });
    }
    KITES.forEach((k, i) => {
      const p = PAGES[k.page];
      const [lx, ly] = tall ? k.tall : k.at;
      const z = k.size * Math.min(w, h * 0.95) * (tall ? 1.12 : 1);
      const sway = c.wind;
      const x = (p.x + lx - cx) * w + Math.sin(c.t * 0.9 + i * 2) * z * 0.05 * sway;
      const y = (p.y + ly - cy) * h + Math.sin(c.t * 1.3 + i) * z * 0.045 * sway;
      const tail = c.tails[i];
      const off = x < -z * 2.5 || x > w + z * 2.5 || y < -z * 2.5 || y > h + z * 2.5;
      if (off) {
        c.tails[i] = null;
        return;
      }
      const rot = k.lean + Math.sin(c.t * 1.1 + i * 1.7) * 0.06 * sway + clamp(c.cx.v * 0.12, -0.5, 0.5);
      // The string, bellied by the wind.
      const ex = (p.x + k.tie[0] - cx) * w;
      const ey = (p.y + k.tie[1] - cy) * h;
      g.strokeStyle = k.page === 3 ? "#0b2f7d" : "#fff";
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(mix(x, ex, 0.5) + z * 0.18, mix(y, ey, 0.55) + z * 0.12, ex, ey);
      g.stroke();
      const foot = k.shape === "delta" ? 0.34 : 0.56;
      const ax = x - Math.sin(rot) * foot * z;
      const ay = y + Math.cos(rot) * foot * z;
      const seg = z * (k.shape === "delta" ? 0.062 : 0.098);
      const pts = tail ?? Array.from({ length: JOINTS }, (_, j) => ({ x: ax - j * seg * 0.3, y: ay + j * seg, px: ax - j * seg * 0.3, py: ay + j * seg }));
      c.tails[i] = pts;
      pts[0].x = ax;
      pts[0].y = ay;
      for (let j = 1; j < pts.length; j++) {
        const q = pts[j];
        const vx = (q.x - q.px) * 0.93;
        const vy = (q.y - q.py) * 0.93;
        q.px = q.x;
        q.py = q.y;
        q.x += vx + Math.sin(c.t * 3.2 - j * 0.55 + i) * z * 0.0022 * sway - z * 0.0007;
        q.y += vy + z * 0.0017;
      }
      for (let r = 0; r < 3; r++)
        for (let j = 1; j < pts.length; j++) {
          const a = pts[j - 1];
          const b = pts[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 1;
          const f = (d - seg) / d;
          b.x -= dx * f * (j === 1 ? 1 : 0.6);
          b.y -= dy * f * (j === 1 ? 1 : 0.6);
          if (j > 1) {
            a.x += dx * f * 0.4;
            a.y += dy * f * 0.4;
          }
        }
      g.lineWidth = Math.max(1.6, z * 0.008);
      g.beginPath();
      pts.forEach((q) => g.lineTo(q.x, q.y));
      g.stroke();
      for (let j = 2; j < pts.length; j += 2) {
        const a = Math.atan2(pts[j].y - pts[j - 1].y, pts[j].x - pts[j - 1].x);
        const u = z * 0.062;
        g.save();
        g.translate(pts[j].x, pts[j].y);
        g.rotate(a + Math.PI / 2);
        g.fillStyle = k.cols[(j / 2) % 4];
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(-u, -u * 0.6);
        g.lineTo(-u, u * 0.6);
        g.lineTo(0, 0);
        g.lineTo(u, -u * 0.6);
        g.lineTo(u, u * 0.6);
        g.fill();
        g.restore();
      }
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      drawKite(g, k, z);
      g.restore();
    });
    if (worldRef.current) worldRef.current.style.transform = `translate3d(${(-cx * w).toFixed(2)}px, ${(-cy * h).toFixed(2)}px, 0)`;
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    const p = PAGES[c.page];
    // Sags away first, then swings in: a kite on a line, not a slide.
    spring(c.cx, p.x, 44, 10.6, dt);
    spring(c.cy, p.y, 44, 10.6, dt);
    const busy = !settled(c.cx, p.x, 0.0004) || !settled(c.cy, p.y, 0.0004) || !!c.press;
    // The wind blows for a while after anything happens, then drops.
    c.wind = busy ? Math.min(1.25, c.wind + dt * 2) : c.wind * Math.exp(-dt * 0.13);
    c.t += dt * clamp(c.wind * 1.3);
    draw();
    return busy || c.wind > 0.12;
  });

  const shut = () => {
    const c = st.current;
    if (c.press) window.clearTimeout(c.press.timer);
    c.press = null;
    c.pinned = false;
    c.aim = null;
    setMenu(null);
    setAim(null);
  };

  const go = (d: Dir, how: "fast" | "slow" | "key", from?: { x: number; y: number }) => {
    const c = st.current;
    const i = lead(d);
    const o = from ?? { x: c.w / 2, y: c.h / 2 };
    c.page = i;
    c.n++;
    c.wind = 1.25;
    setPage(i);
    if (!still()) setSent({ dir: d, x: o.x, y: o.y, n: c.n, label: PAGES[i].id });
    if (how === "fast") c.fast++;
    // Say what they've just learned, once, in the moment it's useful.
    setNote(how === "fast" ? (c.fast > 1 ? "" : `That’s it. Same flick again to come ${i ? "home" : "back"}.`) : how === "slow" && c.fast < 2 ? `Next time just flick ${d}. No need to wait.` : "");
    shut();
    if (still()) {
      c.cx = { x: PAGES[i].x, v: 0 };
      c.cy = { x: PAGES[i].y, v: 0 };
      draw();
    } else wake();
  };

  const openAt = (x: number, y: number, pinned: boolean) => {
    const c = st.current;
    const m = Math.min(168, c.w * 0.42);
    const o = { x: clamp(x, m, c.w - m), y: clamp(y, m, c.h - m) };
    c.pinned = pinned;
    setMenu({ ...o, pinned });
    return o;
  };

  // While the menu's up it owns the arrows and Escape, wherever focus is: a
  // right-click opens it without focusing anything inside the demo.
  const onKey = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    onKey.current = (e) => {
      const d = KEYS[e.key];
      if (!menu || (!d && e.key !== "Escape")) return;
      e.preventDefault();
      e.stopPropagation();
      if (d) go(d, "key", menu);
      else shut();
      btnRef.current?.focus({ preventScroll: true });
    };
  });
  useEffect(() => {
    if (!menu) return;
    const h = (e: KeyboardEvent) => onKey.current(e);
    window.addEventListener("keydown", h, true);
    return () => window.removeEventListener("keydown", h, true);
  }, [menu]);

  const aimed = (dx: number, dy: number): Dir | null => (Math.hypot(dx, dy) < REACH ? null : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    const cv = canvasRef.current;
    if (!cv || !w) return;
    c.k = dprFor(w, h);
    cv.width = Math.round(w * c.k);
    cv.height = Math.round(h * c.k);
    c.tails.fill(null);
    draw();
    if (still()) for (let i = 0; i < 90; i++) draw();
    else wake();
  });

  useReset(playKey, () => {
    const c = st.current;
    shut();
    c.page = 0;
    c.cx = { x: 0, v: 0 };
    c.cy = { x: 0, v: 0 };
    c.wind = 1;
    c.fast = 0;
    c.tails.fill(null);
    setPage(0);
    setSent(null);
    setNote("");
    setAsked([]);
    wake();
  });

  useEffect(() => {
    const c = st.current;
    return () => {
      if (c.press) window.clearTimeout(c.press.timer);
    };
  }, []);
  useEffect(() => {
    if (!note) return;
    const id = window.setTimeout(() => setNote(""), 4200);
    return () => window.clearTimeout(id);
  }, [note]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    const W = f.offsetWidth;
    const H = f.offsetHeight;
    const by = (x: number, y: number, dx: number, dy: number): [number, number] => [x + dx / W, y + dy / H];
    await g.wait(700);
    await g.move([0.5, 0.56], 700);
    g.down();
    await g.wait(850);
    await g.move(by(0.5, 0.56, 30, -20), 400);
    await g.move(by(0.5, 0.56, 6, -112), 700);
    await g.wait(250);
    g.up();
    await g.wait(2300);
    // Now it knows: a quick flick, no menu.
    await g.move([0.42, 0.6], 500);
    g.down();
    await g.move(by(0.42, 0.6, 130, 6), 130);
    g.up();
    await g.wait(2200);
    await g.move([0.5, 0.5], 400);
    g.down();
    await g.move(by(0.5, 0.5, 4, 120), 130);
    g.up();
    await g.wait(2500);
  });

  const at = (e: React.PointerEvent | React.MouseEvent) => {
    const f = frameRef.current;
    return f ? localPoint(f, e.clientX, e.clientY) : { x: 0, y: 0 };
  };

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.fk, PAGES[page].dark && s.day)}
      onContextMenu={(e) => {
        e.preventDefault();
        if (st.current.press) return;
        const p = at(e);
        openAt(p.x, p.y, true);
      }}
      onPointerDown={(e) => {
        if (e.button > 0 || (e.target as Element).closest("button, a")) return;
        const c = st.current;
        if (c.pinned) {
          shut();
          return;
        }
        const p = at(e);
        if (e.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
        c.press = {
          ...p,
          t: e.timeStamp,
          open: false,
          timer: window.setTimeout(() => {
            if (!c.press) return;
            c.press.open = true;
            const o = openAt(p.x, p.y, false);
            c.press.x = o.x + (c.press.x - p.x);
            c.press.y = o.y + (c.press.y - p.y);
          }, HOLD),
        };
        c.wind = Math.max(c.wind, 0.6);
        wake();
      }}
      onPointerMove={(e) => {
        const c = st.current;
        const r = c.press;
        if (!r) return;
        const p = at(e);
        const dx = p.x - r.x;
        const dy = p.y - r.y;
        const d = aimed(dx, dy);
        if (r.open) {
          const l = lineRef.current;
          l?.setAttribute("x2", dx.toFixed(1));
          l?.setAttribute("y2", dy.toFixed(1));
        }
        if (d !== c.aim) {
          c.aim = d;
          setAim(d);
        }
      }}
      onPointerUp={(e) => {
        const c = st.current;
        const r = c.press;
        if (!r) return;
        const p = at(e);
        const d = aimed(p.x - r.x, p.y - r.y);
        if (d) go(d, r.open ? "slow" : "fast", { x: r.x, y: r.y });
        else if (r.open) {
          // Let go in the middle: leave it up, so it can be pressed instead.
          window.clearTimeout(r.timer);
          c.press = null;
          openAt(r.x, r.y, true);
        } else shut();
      }}
      onPointerCancel={shut}
      onKeyDown={(e) => {
        const d = KEYS[e.key];
        if (!d || menu || document.activeElement !== btnRef.current) return;
        e.preventDefault();
        go(d, "key");
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <div ref={worldRef} className={s.world}>
        {PAGES.map((p, i) => (
          <section key={p.id} className={cx(s.page, p.dark && s.navy, !i && s.home)} style={{ ["--x" as string]: p.x, ["--y" as string]: p.y }} inert={page !== i} aria-label={p.id}>
            <h3>{p.title}</h3>
            <p>{p.line}</p>
            {p.rows.length > 0 && (
              <dl>
                {p.rows.map(([a, b]) => (
                  <div key={a}>
                    <dt>{a}</dt>
                    <dd>{b}</dd>
                  </div>
                ))}
              </dl>
            )}
            {p.ask && (
              <button type="button" aria-pressed={asked.includes(p.id)} onClick={() => setAsked((v) => (v.includes(p.id) ? v.filter((q) => q !== p.id) : [...v, p.id]))}>
                {asked.includes(p.id) ? p.done : p.ask}
              </button>
            )}
          </section>
        ))}
      </div>
      <b className={s.logo}>Vento</b>

      <div className={cx(s.veil, menu && s.on)} aria-hidden="true" />
      {menu && (
        <nav className={s.menu} style={{ left: menu.x, top: menu.y }} aria-label="Vento">
          <svg aria-hidden="true">
            <line ref={lineRef} x1="0" y1="0" x2="0" y2="0" />
            <circle r="9" />
          </svg>
          {DIRS.map((d, i) => {
            const to = PAGES[PAGES.findIndex((p) => p.dir === d) === page ? 0 : PAGES.findIndex((p) => p.dir === d)];
            return (
              <a
                key={d}
                ref={(el) => {
                  petals.current[i] = el;
                  // Opened by keyboard or the button: start on the first one.
                  if (el && !i && menu.pinned && document.activeElement === btnRef.current) el.focus({ preventScroll: true });
                }}
                href={`#${to.id.toLowerCase()}`}
                draggable={false}
                className={cx(aim === d && s.aimed, aim && aim !== d && s.shy)}
                style={{ ["--dx" as string]: VEC[d][0], ["--dy" as string]: VEC[d][1], ["--tone" as string]: TONE[d] }}
                onClick={(e) => {
                  e.preventDefault();
                  const o = { x: menu.x, y: menu.y };
                  go(d, e.detail === 0 ? "key" : "slow", o);
                  if (e.detail === 0) btnRef.current?.focus();
                }}
              >
                <span>{to.id}</span>
              </a>
            );
          })}
        </nav>
      )}
      {sent && (
        <span
          key={sent.n}
          className={s.sent}
          aria-hidden="true"
          style={{ left: sent.x, top: sent.y, ["--dx" as string]: VEC[sent.dir][0], ["--dy" as string]: VEC[sent.dir][1], ["--tone" as string]: TONE[sent.dir] }}
          onAnimationEnd={() => setSent(null)}
        >
          {sent.label}
        </span>
      )}

      <p className={cx(s.note, note && s.on)} role="status">
        {note}
      </p>
      <button
        ref={btnRef}
        type="button"
        className={s.btn}
        aria-expanded={!!menu}
        aria-label="Menu. Arrow keys work too"
        onClick={() => {
          const c = st.current;
          if (menu) shut();
          else openAt(c.w / 2, c.h * 0.5, true);
        }}
      >
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M20 3l7 9H13z" />
          <path d="M37 20l-9 7V13z" />
          <path d="M20 37l-7-9h14z" />
          <path d="M3 20l9-7v14z" />
        </svg>
      </button>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
