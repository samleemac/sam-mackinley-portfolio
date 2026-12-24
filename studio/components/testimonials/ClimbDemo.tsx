"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { clamp, scrollToEased, seeded } from "../transitions/motion";
import { dprFor, family, fontReady, mix, smooth, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { useScrollWatch } from "../howitworks/stage";
import s from "./climb.module.css";

/* ------------------------------------------------------------------ */
/* T17. The way up. Reviews of a climbing wall in the order you'd feel   */
/* them: somebody's first day at the bottom, nine years in at the top.   */
/* Scroll and she climbs, hand over foot, to the next one. Scroll back   */
/* and they let her down on the rope. Wherever you are, there's someone  */
/* one hold ahead who was where you are.                                */
/* ------------------------------------------------------------------ */

const SAID = [
  { when: "First day", name: "Amparo, 58", said: "I got two metres up and announced I was on top of the world." },
  { when: "Third time", name: "Kofi", said: "My forearms gave up before I did. That’s a new one for me." },
  { when: "Four months", name: "Inés", said: "I’m scared of heights. It turns out it’s the ground I mind." },
  { when: "Nine years", name: "Moncho", said: "I still fall off the green one. Everyone does. Come and watch." },
];
const STOPS = SAID.length + 2;
/** Gap between stops, in frame heights, and between holds, in body heights. */
const GAP = 1.2;
const STEP = 0.22;
const INK = "#17142e";
const WALL = ["#ff7d38", "#f96f27", "#ff8d4c", "#ee6119", "#fb7630", "#ff8440"];
const OTHERS = ["#0e8f8a", "#17142e", "#ffd048", "#ff9dc4"];
type P = { x: number; y: number };
type Grip = P & { r: number; a: number; c: string; bump: number[] };

/** Where the elbow or knee goes, given both ends and which way it bends. */
function joint(a: P, b: P, l1: number, l2: number, side: number): P {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.min(Math.hypot(dx, dy) || 0.01, (l1 + l2) * 0.999);
  const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  const n = Math.hypot(dx, dy) || 0.01;
  return { x: a.x + (dx / n) * k - (dy / n) * h * side, y: a.y + (dy / n) * k + (dx / n) * h * side };
}

export function ClimbDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const stopScroll = useRef<() => void>(() => {});
  const [booked, setBooked] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    b: 200,
    p: 0,
    at: 0,
    was: 0,
    hang: 0,
    t: 0,
    held: 0,
    last: 0,
    font: "sans-serif",
    route: [] as Grip[],
    others: [] as Grip[],
    faces: [] as { pts: P[]; c: string }[],
    chalk: [] as (P & { vx: number; vy: number; life: number; r: number })[],
    bell: { x: 0, v: 0 } as Spring,
    rung: false,
  });

  /** The middle of the route at a given height: over to one side at each stop, so there's room to read on the other. */
  const line = (y: number) => {
    const c = st.current;
    const up = c.w < c.h;
    // Close to a straight traverse from side to side, so she never has to do the splits.
    const v = Math.asin(0.96 * Math.cos((Math.PI * (y - 0.7 * c.b)) / (GAP * c.h))) / Math.asin(0.96);
    return c.w * (0.5 + (up ? 0.3 : 0.205) * v);
  };
  const holdY = (k: number) => (0.2 + k * STEP) * st.current.b;

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w || !c.route.length) return;
    const { b, w, h } = c;
    const chestY = 0.7 * b + c.at * (STOPS - 1) * GAP * h;
    const cam = Math.max(-0.07 * h, chestY - 0.5 * h);
    if (worldRef.current) worldRef.current.style.transform = `translate3d(0, ${cam}px, 0)`;
    // From here on, up is up: y grows towards the top of the wall.
    g.setTransform(c.k, 0, 0, -c.k, 0, (h + cam) * c.k);
    const seen = (y: number, r: number) => y > cam - r && y < cam + h + r;

    for (const f of c.faces) {
      if (!f.pts.some((q) => seen(q.y, h * 0.5))) continue;
      g.fillStyle = f.c;
      g.strokeStyle = f.c;
      g.lineWidth = 1;
      g.beginPath();
      f.pts.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
      g.closePath();
      g.fill();
      g.stroke();
    }
    // Bolt holes.
    const gap = b * 0.2;
    g.fillStyle = "rgb(90 25 0 / 0.3)";
    for (let y = Math.max(gap, Math.floor((cam - gap) / gap) * gap); y < cam + h + gap; y += gap)
      for (let x = ((Math.round(y / gap) % 2) * gap) / 2 + gap * 0.2; x < w; x += gap) {
        g.beginPath();
        g.arc(x, y, Math.max(1.2, b * 0.0085), 0, 7);
        g.fill();
      }
    // How high you are, stencilled up the side.
    g.fillStyle = "rgb(90 25 0 / 0.55)";
    g.font = `400 ${b * 0.13}px ${c.font}`;
    for (let m = 2; m <= 14; m += 2) {
      const y = (m / 13) * (STOPS - 1) * GAP * h;
      if (!seen(y, 60)) continue;
      g.save();
      g.translate(w - b * 0.09, y);
      g.scale(1, -1);
      g.textAlign = "right";
      g.fillText(`${m} m`, 0, 0);
      g.fillRect(-b * 0.2, b * 0.035, b * 0.2, b * 0.012);
      g.restore();
    }

    const blob = (q: Grip, dx: number, dy: number, z = 1) => {
      const n = q.bump.length;
      const pt = (i: number) => {
        const a = q.a + (i / n) * Math.PI * 2;
        const r = q.r * q.bump[(i + n) % n] * z;
        return [q.x + dx + Math.cos(a) * r * 1.22, q.y + dy + Math.sin(a) * r * 0.86];
      };
      g.beginPath();
      for (let i = 0; i <= n; i++) {
        const [x1, y1] = pt(i);
        const [x2, y2] = pt(i + 1);
        if (!i) g.moveTo((x1 + x2) / 2, (y1 + y2) / 2);
        else g.quadraticCurveTo(x1, y1, (x1 + x2) / 2, (y1 + y2) / 2);
      }
      g.fill();
    };
    const grip = (q: Grip) => {
      if (!seen(q.y, q.r * 3)) return;
      g.fillStyle = "rgb(110 30 0 / 0.38)";
      blob(q, q.r * 0.24, -q.r * 0.42, 1.04);
      g.fillStyle = q.c;
      blob(q, 0, 0);
      g.save();
      g.clip();
      g.fillStyle = "rgb(20 10 40 / 0.2)";
      blob(q, q.r * 0.1, -q.r * 0.62, 1.05);
      g.fillStyle = "rgb(255 255 255 / 0.4)";
      blob(q, -q.r * 0.22, q.r * 0.7, 0.72);
      g.restore();
      g.fillStyle = "rgb(20 10 40 / 0.55)";
      g.beginPath();
      g.arc(q.x, q.y, q.r * 0.15, 0, 7);
      g.fill();
    };
    c.others.forEach(grip);
    c.route.forEach(grip);

    // The mat.
    if (cam < 0.1 * b) {
      g.fillStyle = INK;
      g.fillRect(0, -h, w, h);
      g.fillStyle = "#2f2a5c";
      g.fillRect(0, -0.045 * b, w, 0.045 * b);
    }

    // Which hold each hand and foot is on, or on its way to.
    const n = (chestY + 0.07 * b) / (STEP * b) + 0.5;
    const i = Math.floor(n);
    const f = n - i;
    const top = c.route.length - 1;
    const on = (k: number): P => {
      const q = c.route[clamp(k, 0, top)];
      const y = holdY(k);
      return y < 0.16 * b || k < 0 ? { x: line(0) + (((k % 2) + 2) % 2 ? 1 : -1) * 0.13 * b, y: 0.025 * b } : { x: q.x, y: q.y + 0.02 * b };
    };
    const limb = (last: number, a: number, z: number): P => {
      const from = on(last);
      const to = on(last + 2);
      const v = smooth(a, z, f);
      const e = Math.sin(v * Math.PI);
      const side = (last % 2 + 2) % 2 ? 1 : -1;
      return { x: mix(from.x, to.x, v) + side * e * 0.055 * b, y: mix(from.y, to.y, v) + e * 0.03 * b };
    };
    // Odd holds are on the right.
    const moving = i - 1;
    const hands = [on(i), limb(moving, 0.02, 0.48)];
    const feet = [on(i - 4), limb(i - 5, 0.5, 0.97)];
    const right = (k: number) => ((k % 2) + 2) % 2 === 1;
    let [hr, hl] = right(i) ? hands : [hands[1], hands[0]];
    let [fr, fl] = right(i - 4) ? feet : [feet[1], feet[0]];
    const hx = (hr.x + hl.x) / 2;
    const fx = (fr.x + fl.x) / 2;
    const sway = Math.sin(n * Math.PI) * 0.035 * b;
    const chest = { x: mix(hx, fx, 0.3) + sway, y: chestY };
    const hip = { x: mix(hx, fx, 0.66) - sway * 0.6, y: chestY - 0.29 * b };
    // Coming down: sit back in the harness, hands on the rope, walk the wall.
    const a = c.hang;
    if (a > 0.001) {
      const walk = Math.sin(chestY * 0.055) * 0.05 * b;
      const go = (q: P, x: number, y: number): P => ({ x: mix(q.x, x, a), y: mix(q.y, y, a) });
      hip.x = mix(hip.x, chest.x, a);
      hr = go(hr, chest.x + 0.03 * b, chest.y + 0.24 * b);
      hl = go(hl, chest.x - 0.02 * b, chest.y + 0.16 * b);
      fr = go(fr, hip.x + 0.15 * b, Math.max(0.025 * b, hip.y - 0.3 * b + walk));
      fl = go(fl, hip.x - 0.15 * b, Math.max(0.025 * b, hip.y - 0.3 * b - walk));
    }

    // The rope: up from her harness, through the ring at the top, and down to whoever's holding it.
    const last = c.route[c.last];
    const ringY = last.y + 0.33 * b;
    // Over her left hand, or on a phone over her head, clear of the words.
    const ringX = (w < h ? line(last.y) - 0.03 * b : last.x) - 0.13 * b;
    g.lineCap = "round";
    g.lineJoin = "round";
    const rope = (fromX: number, fromY: number, toX: number, toY: number, slack: number) => {
      for (const [col, wd] of [["rgb(90 25 0 / 0.28)", 0.02], ["#5b2be0", 0.017]] as const) {
        const o = col === "#5b2be0" ? 0 : 0.035 * b;
        g.strokeStyle = col;
        g.lineWidth = Math.max(2, wd * b);
        g.beginPath();
        g.moveTo(fromX + o, fromY - o);
        g.quadraticCurveTo((fromX + toX) / 2 + slack + o, (fromY + toY) / 2 - o, toX + o, toY - o);
        g.stroke();
      }
    };
    // Only the bit you can see, and straight up, so it isn't drawn through anybody's words.
    const upTo = Math.min(ringY, cam + h * 1.3);
    const near = clamp(1 - (ringY - chestY) / (1.1 * h));
    if (w > h) rope(mix(w * 0.5, ringX, near), upTo, w * 0.5, 0, 0);
    rope(hip.x, hip.y + 0.03 * b, mix(hip.x, ringX, near), upTo, (1 - a) * 0.04 * b);

    // The bell.
    if (seen(ringY, b)) {
      g.fillStyle = INK;
      g.fillRect(ringX - 0.07 * b, ringY - 0.012 * b, 0.32 * b, 0.05 * b);
      g.save();
      g.translate(ringX + 0.13 * b, ringY - 0.01 * b);
      g.rotate(c.bell.x);
      g.fillStyle = "#ffd048";
      g.beginPath();
      g.moveTo(-0.028 * b, 0);
      g.bezierCurveTo(-0.075 * b, -0.02 * b, -0.05 * b, -0.11 * b, -0.09 * b, -0.135 * b);
      g.lineTo(0.09 * b, -0.135 * b);
      g.bezierCurveTo(0.05 * b, -0.11 * b, 0.075 * b, -0.02 * b, 0.028 * b, 0);
      g.fill();
      g.fillStyle = INK;
      g.beginPath();
      g.arc(-c.bell.x * 0.05 * b, -0.15 * b, 0.022 * b, 0, 7);
      g.fill();
      g.restore();
    }

    // Her, from behind, since she's facing the wall.
    const bone = (p1: P, p2: P, w1: number, w2: number, col: string) => {
      const an = Math.atan2(p2.y - p1.y, p2.x - p1.x);
      g.fillStyle = col;
      g.beginPath();
      g.arc(p1.x, p1.y, w1 * b, an + Math.PI / 2, an - Math.PI / 2);
      g.arc(p2.x, p2.y, w2 * b, an - Math.PI / 2, an + Math.PI / 2);
      g.closePath();
      g.fill();
    };
    const skin = "#a5623c";
    const shin = "#8f5030";
    const top_ = "#fff3e2";
    const legs = "#17142e";
    // Her shadow on the wall first.
    const [sx, sy] = [0.055 * b, -0.06 * b];
    const body = (flat?: string) => {
      const o = flat ? { x: sx, y: sy } : { x: 0, y: 0 };
      const m = (q: P): P => ({ x: q.x + o.x, y: q.y + o.y });
      for (const [foot, side] of [[fl, -1], [fr, 1]] as [P, number][]) {
        const h0 = { x: hip.x + side * 0.055 * b, y: hip.y - 0.01 * b };
        const knee = joint(h0, foot, 0.245 * b, 0.25 * b, side);
        bone(m(knee), m({ x: foot.x, y: foot.y + 0.02 * b }), 0.036, 0.022, flat ?? shin);
        bone(m(h0), m(knee), 0.062, 0.043, flat ?? legs);
        // Shoe, toe on the hold.
        bone(m({ x: foot.x - side * 0.004 * b, y: foot.y + 0.024 * b }), m({ x: foot.x + side * 0.03 * b, y: foot.y - 0.004 * b }), 0.026, 0.024, flat ?? "#0e8f8a");
      }
      for (const [hand, side] of [[hl, -1], [hr, 1]] as [P, number][]) {
        const sh = { x: chest.x + side * 0.088 * b, y: chest.y };
        const el = joint(sh, hand, 0.19 * b, 0.2 * b, -side);
        bone(m(el), m(hand), 0.028, 0.019, flat ?? skin);
        bone(m(sh), m(el), 0.037, 0.03, flat ?? skin);
        bone(m(sh), m({ x: mix(sh.x, el.x, 0.36), y: mix(sh.y, el.y, 0.36) }), 0.042, 0.043, flat ?? top_);
        bone(m(hand), m({ x: hand.x, y: hand.y + 0.022 * b }), 0.023, 0.017, flat ?? skin);
      }
      // Back, narrower at the waist.
      g.fillStyle = flat ?? top_;
      const A = m({ x: chest.x - 0.115 * b, y: chest.y + 0.012 * b });
      const B = m({ x: chest.x + 0.115 * b, y: chest.y + 0.012 * b });
      const C = m({ x: hip.x + 0.085 * b, y: hip.y + 0.035 * b });
      const D = m({ x: hip.x - 0.085 * b, y: hip.y + 0.035 * b });
      g.beginPath();
      g.moveTo(A.x, A.y);
      g.quadraticCurveTo((A.x + B.x) / 2, A.y + 0.05 * b, B.x, B.y);
      g.quadraticCurveTo((B.x + C.x) / 2 - 0.015 * b, (B.y + C.y) / 2, C.x, C.y);
      g.lineTo(D.x, D.y);
      g.quadraticCurveTo((A.x + D.x) / 2 + 0.015 * b, (A.y + D.y) / 2, A.x, A.y);
      g.fill();
      bone(m({ x: hip.x - 0.045 * b, y: hip.y }), m({ x: hip.x + 0.045 * b, y: hip.y }), 0.062, 0.062, flat ?? legs);
      const neck = m({ x: chest.x, y: chest.y + 0.03 * b });
      const look = clamp((hx - chest.x) / b, -0.3, 0.3);
      const head = m({ x: chest.x + look * 0.1 * b, y: chest.y + 0.125 * b });
      bone(neck, head, 0.032, 0.03, flat ?? shin);
      g.fillStyle = flat ?? "#2a1230";
      g.beginPath();
      g.ellipse(head.x, head.y, 0.062 * b, 0.07 * b, 0, 0, 7);
      g.fill();
      g.beginPath();
      g.arc(head.x - look * 0.12 * b, head.y + 0.072 * b, 0.036 * b, 0, 7);
      g.fill();
      if (flat) return;
      g.strokeStyle = "#ffd048";
      g.lineWidth = 0.014 * b;
      g.beginPath();
      g.arc(head.x - look * 0.12 * b, head.y + 0.046 * b, 0.024 * b, 0.25, Math.PI - 0.25);
      g.stroke();
      // Harness and chalk bag.
      g.strokeStyle = "#5b2be0";
      g.lineWidth = 0.022 * b;
      g.beginPath();
      g.moveTo(hip.x - 0.09 * b, hip.y + 0.028 * b);
      g.lineTo(hip.x + 0.09 * b, hip.y + 0.028 * b);
      g.stroke();
      g.lineWidth = 0.014 * b;
      for (const side of [-1, 1]) {
        g.beginPath();
        g.ellipse(hip.x + side * 0.05 * b, hip.y - 0.045 * b, 0.05 * b, 0.026 * b, side * 0.35, Math.PI, 2 * Math.PI);
        g.stroke();
      }
      g.fillStyle = "#ff9dc4";
      g.beginPath();
      g.roundRect(hip.x - 0.028 * b, hip.y - 0.058 * b, 0.056 * b, 0.078 * b, 0.016 * b);
      g.fill();
      g.fillStyle = "#fff";
      g.beginPath();
      g.ellipse(hip.x, hip.y + 0.02 * b, 0.027 * b, 0.009 * b, 0, 0, 7);
      g.fill();
    };
    body("rgb(110 30 0 / 0.3)");
    body();

    // Chalk, off whichever hand's just landed.
    if (i !== c.held) {
      if (i > c.held && c.held && a < 0.3 && !still()) {
        const q = on(i);
        for (let z = 0; z < 9; z++) {
          const an = (z / 9) * Math.PI * 2;
          c.chalk.push({ x: q.x, y: q.y, vx: Math.cos(an) * b * 0.34, vy: Math.sin(an) * b * 0.24, life: 1, r: b * (0.018 + (z % 3) * 0.008) });
        }
      }
      c.held = i;
    }
    for (const q of c.chalk) {
      g.fillStyle = `rgb(255 255 255 / ${q.life * 0.65})`;
      g.beginPath();
      g.arc(q.x, q.y, q.r * (2.1 - q.life), 0, 7);
      g.fill();
    }
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    c.t += dt;
    const was = c.at;
    c.at += (c.p - c.at) * (1 - Math.exp(-dt * 7));
    if (Math.abs(c.p - c.at) < 0.00015) c.at = c.p;
    const v = (c.at - was) / dt;
    const drop = v < -0.012 ? 1 : 0;
    c.hang += (drop - c.hang) * (1 - Math.exp(-dt * (drop ? 9 : 5)));
    if (c.hang < 0.002) c.hang = 0;
    for (const q of c.chalk) {
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vx *= Math.exp(-dt * 4);
      q.vy = q.vy * Math.exp(-dt * 4) - 40 * dt;
      q.life -= dt * 1.7;
    }
    c.chalk = c.chalk.filter((q) => q.life > 0);
    if (c.at > 0.985 && !c.rung) {
      c.rung = true;
      c.bell.v = 11;
    }
    if (c.at < 0.94) c.rung = false;
    spring(c.bell, 0, 150, 2.4, dt);
    draw();
    return c.at !== c.p || c.hang > 0 || c.chalk.length > 0 || Math.abs(c.bell.v) > 0.03 || Math.abs(c.bell.x) > 0.004;
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const cv = canvasRef.current;
    const f = frameRef.current;
    if (!cv || !f) return;
    c.w = w;
    c.h = h;
    c.k = dprFor(w, h);
    cv.width = Math.round(w * c.k);
    cv.height = Math.round(h * c.k);
    const up = w < h;
    c.b = up ? Math.min(h * 0.31, w * 0.6) : Math.min(h * 0.5, w * 0.33);
    f.style.setProperty("--b", `${c.b}px`);
    const rnd = seeded(23);
    const bump = () => Array.from({ length: 7 }, () => 0.8 + rnd() * 0.42);
    const end = 0.7 * c.b + (STOPS - 1) * GAP * h;
    const many = Math.floor((end + 0.07 * c.b) / (STEP * c.b) + 0.5) + 1;
    c.route = Array.from({ length: many + 1 }, (_, k) => {
      const y = holdY(k);
      return { x: line(y - 0.27 * c.b) + (k % 2 ? 1 : -1) * (0.12 + rnd() * 0.07) * c.b, y, r: (0.052 + rnd() * 0.022) * c.b, a: rnd() * 6, c: "#fff3e2", bump: bump() };
    });
    c.last = many - 1 - (up ? 0 : (many - 1) % 2);
    c.others = [];
    for (let n = 0; n < 190; n++) {
      const q = { x: rnd() * w, y: 0.3 * c.b + rnd() * (end + h * 0.5), r: (0.045 + rnd() * 0.06) * c.b, a: rnd() * 6, c: OTHERS[Math.floor(rnd() * OTHERS.length)], bump: bump() };
      if (Math.abs(q.x - line(q.y - 0.27 * c.b)) < 0.36 * c.b || q.x > w - 0.36 * c.b) continue;
      // Keep off the words.
      const stop = (q.y - 0.7 * c.b) / (GAP * h);
      const away = Math.abs(stop - Math.round(stop)) * GAP * h;
      if (away < h * (up ? 0.27 : 0.3) && Math.sign(q.x - w / 2) !== Math.sign(line(q.y) - w / 2)) continue;
      if (up && away < h * 0.27 && Math.abs(q.x - w / 2) < w * 0.16) continue;
      if (c.others.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < 0.3 * c.b)) continue;
      c.others.push(q);
    }
    // Angled panels, bolted together.
    const rows = Math.ceil((end + h * 1.2) / (h * 0.46));
    const cols = up ? 2 : 4;
    const pt = Array.from({ length: rows + 1 }, (_, r) =>
      Array.from({ length: cols + 1 }, (_, k): P => ({ x: (k / cols) * w + (k && k < cols ? (rnd() - 0.5) * (w / cols) * 0.7 : 0), y: r * h * 0.46 + (r ? (rnd() - 0.5) * h * 0.26 : -2) })),
    );
    c.faces = [];
    for (let r = 0; r < rows; r++)
      for (let k = 0; k < cols; k++) {
        const [q1, q2, q3, q4] = [pt[r][k], pt[r][k + 1], pt[r + 1][k + 1], pt[r + 1][k]];
        const flip = rnd() > 0.5;
        const col = () => WALL[Math.floor(rnd() * WALL.length)];
        c.faces.push({ pts: flip ? [q1, q2, q3] : [q1, q2, q4], c: col() }, { pts: flip ? [q1, q3, q4] : [q2, q3, q4], c: col() });
      }
    c.font = family(f, "--ts-tilt");
    fontReady(f, "--ts-tilt").then(draw);
    draw();
    wake();
  });

  useScrollWatch(scRef, (p) => {
    const c = st.current;
    c.p = p;
    if (still()) c.at = p;
    wake();
  });

  useReset(playKey, () => {
    const c = st.current;
    stopScroll.current();
    if (scRef.current) scRef.current.scrollTop = 0;
    c.p = c.at = 0;
    c.hang = 0;
    c.chalk = [];
    setBooked(false);
    wake();
  });
  useEffect(() => {
    if (!playKey || still()) return;
    let live = true;
    const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));
    (async () => {
      await wait(1100);
      for (let i = 1; i < STOPS; i++) {
        const sc = scRef.current;
        if (!live || !sc) return;
        stopScroll.current();
        stopScroll.current = scrollToEased(sc, ((sc.scrollHeight - sc.clientHeight) * i) / (STOPS - 1), 1900);
        await wait(3300);
      }
    })();
    return () => {
      live = false;
      stopScroll.current();
    };
  }, [playKey]);

  return (
    <div ref={frameRef} className={cx(t.frame, s.cl)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)} tabIndex={full ? 0 : -1} role="region" aria-label="Reviews, from the floor up">
        <div className={s.track}>
          <div className={s.stage}>
            <canvas ref={canvasRef} aria-hidden="true" />
            <div ref={worldRef} className={s.world}>
              <div className={s.stop} style={{ "--i": 0 } as CSSProperties}>
                <h3>Everyone starts on the floor.</h3>
                <p>Scroll to climb. The higher you get, the longer they’ve been coming.</p>
              </div>
              {SAID.map((q, i) => (
                <figure key={q.name} className={cx(s.stop, !(i % 2) && s.right)} style={{ "--i": i + 1 } as CSSProperties}>
                  <p className={s.when}>{q.when}</p>
                  <blockquote>{q.said}</blockquote>
                  <figcaption>{q.name}</figcaption>
                </figure>
              ))}
              <div className={cx(s.stop, STOPS % 2 === 0 && s.right)} style={{ "--i": STOPS - 1 } as CSSProperties}>
                <h3>Ding.</h3>
                <p>Your first go’s on us, and somebody will be holding the rope.</p>
                <button
                  type="button"
                  // Tab to it and you're taken to the top.
                  onFocus={() => {
                    const sc = scRef.current;
                    if (sc && full) sc.scrollTop = sc.scrollHeight;
                  }}
                  onClick={() => setBooked(true)}
                >
                  {booked ? "Demo only" : "Have a go"}
                </button>
              </div>
            </div>
            <p className={s.brand}>Magnesio</p>
          </div>
        </div>
      </div>
    </div>
  );
}
