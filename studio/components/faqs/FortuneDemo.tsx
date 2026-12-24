"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp, seeded } from "../transitions/motion";
import { family, fontReady, mix, settled, smooth, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { cross, pose, sub, type V3 } from "./origami";
import s from "./fortune.module.css";

/* ------------------------------------------------------------------ */
/* Q4. Pick a number. The paper game everybody could fold at eight.      */
/* Choose a question and it opens and shuts that many times, lies down   */
/* flat, and the right flap lifts with the answer under it. The answers  */
/* are for the parents. The game is so they read more than one.          */
/* ------------------------------------------------------------------ */

const ASKED = [
  { q: "How many children?", a: "Up to twenty. After that it’s a riot, and I charge more for riots." },
  { q: "What if it rains?", a: "I’ve done it in a garage. I’ve done it in a hallway. We’ll be fine." },
  { q: "How long do you stay?", a: "Two hours. After that it’s the sugar, not me." },
  { q: "What ages?", a: "Four to nine. Threes cry, and tens know how it’s done." },
  { q: "Do you do the cake?", a: "No. I do the candles, the singing and the looking surprised." },
  { q: "Is there a mess?", a: "Yes. I take it home with me." },
  { q: "What does it cost?", a: "€140 anywhere within half an hour, balloon dogs included." },
  { q: "What if mine’s shy?", a: "Then they’re my assistant. It works every time." },
];
/** Which number's on which half: quarter by half. */
const NUM = [[1, 2], [4, 3], [5, 6], [8, 7]];
const PENS = ["#e9322d", "#1f78e0", "#18a558", "#f08a12"];
const INK = "#1c2670";
/** Which side of the square each half's flap is hinged on: 0 right, 1 top, 2 left, 3 bottom. */
const SIDE = [[0, 1], [2, 1], [2, 3], [0, 3]];
const whereIs = (n: number) => {
  for (let q = 0; q < 4; q++) for (let h = 0; h < 2; h++) if (NUM[q][h] === n) return { q, h, side: SIDE[q][h] };
  return { q: 0, h: 0, side: 0 };
};

export function FortuneDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pick, setPick] = useState(0);
  const [told, setTold] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    t: 0,
    left: 14,
    u: 200,
    x: 0,
    y: 0,
    font: "sans-serif",
    pick: 0,
    /** Counting: how many opens are still owed, and how long till the next. */
    owed: 0,
    beat: 0,
    phase: "idle" as "idle" | "shut" | "count" | "lay" | "lift",
    yawnTo: 0.35,
    shut: { x: 1, v: 0 } as Spring,
    yawn: { x: 0.35, v: 0 } as Spring,
    tilt: { x: 1, v: 0 } as Spring,
    spin: { x: 0.5, v: 0 } as Spring,
    spinTo: 0.5,
    lift: { x: 0, v: 0 } as Spring,
    dy: { x: 0, v: 0 } as Spring,
    count: 0,
    pop: 0,
  });

  /** Paper to screen: turn it, tip it, look straight at it. */
  const eye = () => {
    const c = st.current;
    const a = c.spin.x;
    const p = c.tilt.x * 0.92;
    const [ca, sa, cp, sp] = [Math.cos(a), Math.sin(a), Math.cos(p), Math.sin(p)];
    const down = c.tilt.x * 0.52;
    return (v: V3): V3 => {
      const x = v[0] * ca - v[1] * sa;
      const y = v[0] * sa + v[1] * ca;
      const z = v[2] - down;
      // Screen y runs downwards, so the paper's own y does too.
      return [c.x + x * c.u, c.y + c.dy.x + (y * cp - z * sp) * c.u, y * sp + z * cp];
    };
  };

  /** Draw something flat on a triangle, wherever that triangle's got to. */
  const onto = (g: CanvasRenderingContext2D, scr: V3[], q: number[][], fn: () => void) => {
    const c = st.current;
    const [a, b, d] = q;
    const det = (b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1]);
    const [A, B, D] = scr;
    const m = (n: 0 | 1) => {
      const u = ((B[n] - A[n]) * (d[1] - a[1]) - (D[n] - A[n]) * (b[1] - a[1])) / det;
      const v = ((D[n] - A[n]) * (b[0] - a[0]) - (B[n] - A[n]) * (d[0] - a[0])) / det;
      return [u, v, A[n] - u * a[0] - v * a[1]];
    };
    const [x1, x2, x3] = m(0);
    const [y1, y2, y3] = m(1);
    g.save();
    g.setTransform(x1 * c.k, y1 * c.k, x2 * c.k, y2 * c.k, x3 * c.k, y3 * c.k);
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.lineTo(d[0], d[1]);
    g.closePath();
    g.clip();
    fn();
    g.restore();
  };

  /** Felt tip: a lot of strokes, not all of them inside the lines. */
  const scribble = (g: CanvasRenderingContext2D, col: string, seed: number, x0: number, y0: number, x1: number, y1: number) => {
    const rnd = seeded(seed);
    g.strokeStyle = col;
    g.lineWidth = 0.062;
    g.lineCap = "round";
    g.globalAlpha *= 0.86;
    g.beginPath();
    const n = 17;
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      const x = mix(x0, x1, f) + (rnd() - 0.5) * 0.03;
      const top = y0 + (rnd() - 0.5) * 0.04;
      const bot = y1 + (rnd() - 0.5) * 0.04;
      if (i % 2) {
        g.lineTo(x, top);
        g.lineTo(x + 0.02, bot);
      } else {
        g.lineTo(x, bot);
        g.lineTo(x + 0.02, top);
      }
    }
    g.stroke();
  };

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    const see = eye();
    const flat = c.shut.x < 0.02;
    const { faces } = pose(clamp(c.shut.x), c.yawn.x);
    const up = c.lift.x;
    const at = c.pick ? whereIs(c.pick) : null;
    // Shadow on the table.
    g.save();
    g.fillStyle = "rgb(150 84 0 / 0.26)";
    g.beginPath();
    for (const f of faces) {
      const q = f.p.map((v) => see([v[0], v[1], c.tilt.x * 0.52 - 0.05]));
      g.moveTo(q[0][0] + c.u * 0.05, q[0][1] + c.u * 0.09);
      g.lineTo(q[1][0] + c.u * 0.05, q[1][1] + c.u * 0.09);
      g.lineTo(q[2][0] + c.u * 0.05, q[2][1] + c.u * 0.09);
    }
    g.fill();
    g.restore();

    const light: V3 = [-0.36, -0.5, 0.79];
    const list = faces.map((f) => {
      const scr = f.p.map(see) as V3[];
      let n = cross(sub(f.p[1], f.p[0]), sub(f.p[2], f.p[0]));
      const l = Math.hypot(...n) || 1;
      n = [n[0] / l, n[1] / l, n[2] / l];
      // Turned with the paper, then lit from the same corner of the room.
      const a = c.spin.x;
      const nx = n[0] * Math.cos(a) - n[1] * Math.sin(a);
      const ny = n[0] * Math.sin(a) + n[1] * Math.cos(a);
      const face = Math.abs(nx * light[0] + ny * light[1] + n[2] * light[2]);
      return { f, scr, z: (scr[0][2] + scr[1][2] + scr[2][2]) / 3 + (f.inside ? 0.004 : -0.004), li: face };
    });
    list.sort((a, b) => a.z - b.z);
    for (const { f, scr, li } of list) {
      if (flat && !f.inside) continue;
      const num = NUM[f.quarter][f.half];
      const mine = flat && at && f.inside && SIDE[f.quarter][f.half] === at.side && up > 0.01;
      if (mine) continue;
      onto(g, scr, f.q, () => face(g, f.quarter, f.half, f.inside, num, li, c.pick === num));
      g.strokeStyle = "rgb(60 50 90 / 0.32)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(scr[0][0], scr[0][1]);
      g.lineTo(scr[1][0], scr[1][1]);
      g.lineTo(scr[2][0], scr[2][1]);
      g.closePath();
      g.stroke();
    }

    // The flap that's lifting, and what's under it.
    if (flat && at && up > 0.01) {
      const dir: V3 = [[1, 0, 0], [0, 1, 0], [-1, 0, 0], [0, -1, 0]][at.side] as V3;
      const side: V3 = [-dir[1], dir[0], 0];
      const ta: V3 = [dir[0] + side[0], dir[1] + side[1], 0];
      const tb: V3 = [dir[0] - side[0], dir[1] - side[1], 0];
      const a = clamp(up, 0, 1.06) * Math.PI;
      const tip: V3 = [dir[0] * (1 - Math.cos(a)), dir[1] * (1 - Math.cos(a)), Math.sin(a)];
      const tri = (p: V3[], fill: string) => {
        const q = p.map(see);
        g.fillStyle = fill;
        g.beginPath();
        g.moveTo(q[0][0], q[0][1]);
        g.lineTo(q[1][0], q[1][1]);
        g.lineTo(q[2][0], q[2][1]);
        g.closePath();
        g.fill();
        g.strokeStyle = "rgb(60 50 90 / 0.28)";
        g.lineWidth = 1;
        g.stroke();
      };
      tri([[0, 0, 0], ta, tb], "#fffdf6");
      // Shadow the flap throws as it comes over.
      const q = [tip, ta, tb].map((v) => see([v[0] + Math.sin(a) * 0.12, v[1] + Math.sin(a) * 0.12, 0]));
      g.fillStyle = `rgb(90 50 20 / ${0.2 * Math.sin(Math.min(Math.PI, a)) + 0.1})`;
      g.beginPath();
      g.moveTo(q[0][0], q[0][1]);
      g.lineTo(q[1][0], q[1][1]);
      g.lineTo(q[2][0], q[2][1]);
      g.fill();
      const shade = Math.round(255 - 46 * Math.sin(Math.min(Math.PI, a)));
      if (a > Math.PI / 2) tri([tip, ta, tb], `rgb(${shade} ${shade - 2} ${shade - 9})`);
      else {
        // Still showing its printed side.
        for (const n of [0, 1, 2, 3, 4, 5, 6, 7]) {
          const quarter = n >> 1;
          const half = n & 1;
          if (SIDE[quarter][half] !== at.side) continue;
          const T = [[1, 1], [-1, 1], [-1, -1], [1, -1]][quarter];
          const m = half ? [0, T[1]] : [T[0], 0];
          onto(g, [see(tip), see([T[0], T[1], 0]), see([m[0], m[1], 0])], [[0, 0], T, m], () => face(g, quarter, half, true, NUM[quarter][half], 0.9 - 0.3 * Math.sin(a), c.pick === NUM[quarter][half]));
        }
      }
      // The answer, the right way up whichever flap it was, filling the diamond.
      const ink = smooth(0.8, 1, up);
      if (ink > 0) {
        const m = see(dir);
        const size0 = c.u * 0.17;
        g.fillStyle = INK;
        g.globalAlpha = ink;
        g.textAlign = "center";
        g.textBaseline = "middle";
        for (let size = size0; size > 11; size *= 0.94) {
          const lines = pour(g, ASKED[c.pick - 1].a, size);
          if (!lines) continue;
          lines.forEach((l, i) => g.fillText(l, m[0], m[1] + (i - (lines.length - 1) / 2) * size * 1.08));
          break;
        }
        g.globalAlpha = 1;
        g.textAlign = "start";
      }
    }
    // Counting out loud.
    if (c.phase === "count" && c.count > 0) {
      g.font = `800 ${c.u * 0.62}px ${c.font}`;
      g.textAlign = "center";
      g.fillStyle = "#fff";
      g.strokeStyle = INK;
      g.lineWidth = c.u * 0.07;
      g.lineJoin = "round";
      const z = 1 + c.pop * 0.35;
      g.save();
      g.translate(Math.min(c.x + c.u * 1.12, c.w - c.u * 0.34), c.y - c.u * 0.7);
      g.rotate(0.12);
      g.scale(z, z);
      g.strokeText(String(c.count), 0, 0);
      g.fillText(String(c.count), 0, 0);
      g.restore();
      g.textAlign = "start";
    }
  };

  const face = (g: CanvasRenderingContext2D, quarter: number, half: number, inside: boolean, num: number, li: number, on: boolean) => {
    const [sx, sy] = [[1, 1], [-1, 1], [-1, -1], [1, -1]][quarter];
    g.fillStyle = inside ? "#fffdf6" : "#fff";
    g.fillRect(-1.2, -1.2, 2.4, 2.4);
    if (inside) {
      // Each half's got its own pattern, and a number in a bubble.
      const col = PENS[(num * 3 + quarter) % 4];
      const cx0 = half ? sx * 0.34 : sx * 0.69;
      const cy0 = half ? sy * 0.69 : sy * 0.34;
      g.save();
      if (num % 2) {
        g.strokeStyle = col;
        g.lineWidth = 0.05;
        for (let i = 1; i < 9; i++) {
          g.beginPath();
          g.arc(0, 0, i * 0.17, 0, 7);
          g.stroke();
        }
      } else {
        g.fillStyle = col;
        for (let x = -1; x <= 1; x += 0.17)
          for (let y = -1; y <= 1; y += 0.17) {
            g.beginPath();
            g.arc(x + (Math.round(y / 0.17) % 2 ? 0.085 : 0), y, 0.036, 0, 7);
            g.fill();
          }
      }
      g.restore();
      g.fillStyle = on ? col : "#fffdf6";
      g.strokeStyle = INK;
      g.lineWidth = 0.022;
      g.beginPath();
      g.arc(cx0, cy0, 0.2, 0, 7);
      g.fill();
      g.stroke();
      g.save();
      g.translate(cx0, cy0);
      // Read from the middle outwards, as it's always written.
      g.rotate(-st.current.spin.x);
      g.fillStyle = on ? "#fff" : INK;
      g.font = `800 0.28px ${st.current.font}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      // Canvas won't do type under a pixel, so it's set big and shrunk.
      g.scale(0.01, 0.01);
      g.font = `800 28px ${st.current.font}`;
      g.fillText(String(num), 0, 2);
      g.restore();
    } else {
      scribble(g, PENS[quarter], 40 + quarter, sx > 0 ? 0.04 : -0.96, sy > 0 ? 0.04 : -0.96, sx > 0 ? 0.96 : -0.04, sy > 0 ? 0.96 : -0.04);
    }
    g.globalAlpha = 1;
    g.fillStyle = `rgb(40 26 90 / ${clamp(0.4 - li * 0.46, 0, inside ? 0.34 : 0.2)})`;
    g.fillRect(-1.2, -1.2, 2.4, 2.4);
  };

  /** Break the answer to fit a diamond, widest in the middle. */
  const pour = (g: CanvasRenderingContext2D, text: string, size: number) => {
    const c = st.current;
    g.font = `700 ${size}px ${c.font}`;
    const words = text.split(" ");
    for (let n = 2; n < 9; n++) {
      const lines: string[] = [];
      let i = 0;
      for (let l = 0; l < n && i < words.length; l++) {
        const off = Math.abs(l - (n - 1) / 2) * size * 1.08 + size * 0.5;
        const room = 2 * (c.u - off) - size * 0.9;
        let line = "";
        while (i < words.length && g.measureText(line ? `${line} ${words[i]}` : words[i]).width <= room) {
          line = line ? `${line} ${words[i]}` : words[i];
          i++;
        }
        if (!line) break;
        lines.push(line);
      }
      if (i >= words.length && lines.length === n) return lines;
    }
    return null;
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    c.t += dt;
    c.left -= dt;
    c.beat -= dt;
    c.pop = Math.max(0, c.pop - dt * 5);
    const quick = 1 + c.pick * 0.06;
    if (c.phase === "shut" && c.shut.x > 0.94 && c.lift.x < 0.05) {
      c.phase = "count";
      c.beat = 0.05;
    }
    if (c.phase === "count" && c.beat <= 0) {
      if (c.owed > 0) {
        c.owed--;
        c.count++;
        c.pop = 1;
        c.yawnTo = c.count % 2 ? 1 : -1;
        c.beat = 0.3 / quick;
      } else {
        c.phase = "lay";
        c.yawnTo = 0;
        c.beat = 0.16;
        // Bring the flap that's wanted round to the bottom.
        const to = Math.PI / 2 - (whereIs(c.pick).side * Math.PI) / 2;
        const near = Math.round((c.spin.x - to) / (Math.PI * 2)) * Math.PI * 2 + to;
        c.spinTo = near;
      }
    }
    if (c.phase === "lay" && c.shut.x < 0.03 && Math.abs(c.spin.x - c.spinTo) < 0.03) {
      c.phase = "lift";
      setTold(true);
    }
    const down = c.phase === "lay" || c.phase === "lift";
    spring(c.shut, c.phase === "lay" && c.beat > 0 ? 1 : down ? 0 : 1, down ? 62 : 110, down ? 15 : 17, dt);
    const idle = c.phase === "idle" && !still() ? 0.42 + Math.sin(c.t * 1.5) * 0.36 : c.yawnTo;
    spring(c.yawn, c.phase === "idle" ? idle : c.yawnTo, 330 * quick, 23, dt);
    spring(c.tilt, down ? 0 : 1, 44, 12, dt);
    spring(c.spin, c.phase === "idle" ? 0.5 : c.spinTo, 50, 12, dt);
    spring(c.lift, c.phase === "lift" ? 1 : 0, c.phase === "lift" ? 34 : 130, c.phase === "lift" ? 7.6 : 22, dt);
    spring(c.dy, down ? -c.u * 0.42 : 0, 44, 12, dt);
    if (c.shut.x < 0.0005 && down) c.shut = { x: 0, v: 0 };
    draw();
    if (c.phase === "lift") return !settled(c.lift, 1, 0.001) || !settled(c.dy, -c.u * 0.42, 0.1) || !settled(c.spin, c.spinTo);
    return c.phase !== "idle" || (!still() && (full || c.left > 0)) || !settled(c.shut, 1);
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const f = frameRef.current;
    if (!f) return;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h);
    const up = w < h;
    const low = !up && h < 430;
    c.u = up ? Math.min(w * 0.4, h * (h < 680 ? 0.168 : 0.178)) : Math.min(h * (low ? 0.31 : 0.292), w * 0.21);
    c.x = up ? w * 0.5 : w * 0.705;
    // Flat with a flap down it's three halves tall, and all of that has to fit above the questions.
    c.y = up ? 50 + c.u * 1.42 : h * 0.5;
    c.font = family(f, "--fq-grand");
    if (c.phase === "lift") c.dy = { x: -c.u * 0.42, v: 0 };
    fontReady(f, "--fq-grand", "800").then(() => {
      if (!frameRef.current) return;
      draw();
      wake();
    });
  });

  const ask = (n: number) => {
    const c = st.current;
    const same = n === c.pick && c.phase === "lift";
    c.left = 14;
    setTold(false);
    if (!n || same) {
      c.pick = same ? 0 : n;
      c.phase = "idle";
      setPick(0);
      wake();
      return;
    }
    c.pick = n;
    c.owed = n;
    c.count = 0;
    c.phase = "shut";
    c.yawnTo = 0;
    setPick(n);
    if (still()) {
      c.phase = "lift";
      c.shut = { x: 0, v: 0 };
      c.yawn = { x: 0, v: 0 };
      c.tilt = { x: 0, v: 0 };
      c.lift = { x: 1, v: 0 };
      c.spin = { x: Math.PI / 2 - (whereIs(n).side * Math.PI) / 2, v: 0 };
      c.spinTo = c.spin.x;
      c.dy = { x: -c.u * 0.42, v: 0 };
      setTold(true);
      draw();
    } else wake();
  };
  useReset(playKey, () => ask(0));
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1500);
    for (const [n, hold] of [[3, 5200], [7, 6400], [8, 5200]]) {
      await g.move(f.querySelector(`[data-ask="${n}"]`), 800);
      await g.click();
      await g.wait(hold);
    }
  });

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.ft)}
      onClick={(e) => {
        // The numbers on the paper work too, once it's lying flat.
        const c = st.current;
        const f = frameRef.current;
        if (!f || c.phase !== "lift" || (e.target as Element).closest("button")) return;
        const p = localPoint(f, e.clientX, e.clientY);
        const dx = (p.x - c.x) / c.u;
        const dy = (p.y - c.y - c.dy.x) / c.u;
        const x = dx * Math.cos(c.spin.x) + dy * Math.sin(c.spin.x);
        const y = -dx * Math.sin(c.spin.x) + dy * Math.cos(c.spin.x);
        if (Math.abs(x) > 1 || Math.abs(y) > 1) return;
        const quarter = x > 0 ? (y > 0 ? 0 : 3) : y > 0 ? 1 : 2;
        ask(NUM[quarter][Math.abs(y) > Math.abs(x) ? 1 : 0]);
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className={s.side}>
        <p className={s.brand}>
          <b>Tía Merche</b> birthday parties
        </p>
        <h3>Pick a number.</h3>
        <ol>
          {ASKED.map((q, i) => (
            <li key={q.q}>
              <button type="button" data-ask={i + 1} aria-expanded={pick === i + 1 && told} onClick={() => ask(i + 1)} style={{ "--c": PENS[i % 4] } as React.CSSProperties}>
                <i>{i + 1}</i>
                {q.q}
              </button>
            </li>
          ))}
        </ol>
      </div>
      <p className={s.hear} aria-live="polite">
        {told && pick ? ASKED[pick - 1].a : ""}
      </p>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
