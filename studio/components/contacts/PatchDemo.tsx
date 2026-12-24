"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { dprFor, still, useFrameSize, useLoop, useReset } from "../navs/showpiece";
import s from "./patch.module.css";

/* ------------------------------------------------------------------ */
/* C13. Patch bay. The form is a synthesiser: a cable from what it's     */
/* about to how you'd like an answer, and another from there to when.    */
/* The cables are real enough to swing and sag. Each way of plugging it  */
/* in makes its own noise, which you can see on the screen and hear if   */
/* you turn the sound on. Clicking the sockets does it without dragging. */
/* ------------------------------------------------------------------ */

type Bank = { title: string; jacks: string[] };
const BANKS: Bank[] = [
  { title: "What’s it about?", jacks: ["A repair", "Buying", "Selling", "Lessons"] },
  { title: "How do we answer?", jacks: ["Ring me", "Message", "Email", "I’ll drop in"] },
  { title: "When?", jacks: ["Now-ish", "Today", "This week", "No rush"] },
];
const DOES = ["ring you", "message you", "email you", "put the kettle on for you"];
const TIMES = ["in about ten minutes", "before eight tonight", "by Friday", "once the bench is clear, a week or so"];
const FIELD = [
  { label: "Your number", type: "tel", auto: "tel", hint: "Number" },
  { label: "Your number", type: "tel", auto: "tel", hint: "Number" },
  { label: "Your email", type: "email", auto: "email", hint: "Email" },
  { label: "Your name", type: "text", auto: "name", hint: "Name" },
];
/** A tune for each subject, in steps above a low A. */
const RIFF = [[0, 1, 0, 6, 0, 1, 11, 6], [0, 4, 7, 12, 16, 12, 7, 4], [12, 11, 9, 7, 5, 4, 2, 0], [0, 2, 4, 5, 7, 9, 11, 12]];
const WAVE: OscillatorType[] = ["sawtooth", "square", "triangle", "sine"];
const BEAT = [0.15, 0.24, 0.36, 0.62];
const CORDS = [
  { main: "#ff4f8b", dark: "#b3174f", light: "#ffc0d6" },
  { main: "#ffc526", dark: "#b67a00", light: "#fff0b8" },
];
const NODES = 20;

type Node = { x: number; y: number; px: number; py: number };
type Cord = { on: boolean; n: Node[]; len: number; held: boolean; plugged: number };
type Sel = [number, number, number];

export function PatchContactDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scopeRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  const audio = useRef<{ ac: AudioContext; out: GainNode; wet: GainNode } | null>(null);
  const [sel, setSel] = useState<Sel>([0, -1, -1]);
  const [loud, setLoud] = useState(false);
  const [value, setValue] = useState("");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    big: 1,
    sel: [0, -1, -1] as Sel,
    pair: 13,
    at: [] as { x: number; y: number }[][],
    cords: [0, 1].map((): Cord => ({ on: false, n: [], len: 100, held: false, plugged: 0 })),
    ptr: { x: 0, y: 0 },
    press: null as null | { bank: number; x: number; y: number; moved: boolean },
    quiet: 0,
    flow: 0,
    beat: 0,
    next: 0,
    env: 0,
    note: 0,
    loud: false,
    ph: 0,
  });

  /** Where cord c starts and, if it's plugged in, ends. */
  const ends = (c: number) => {
    const v = st.current;
    const a = v.at[c]?.[v.sel[c]];
    const b = v.at[c + 1]?.[v.sel[c + 1]];
    const side = c === 1 ? v.pair : 0;
    return { a: a && { x: a.x + side, y: a.y }, b: b && { x: b.x - (c === 0 ? v.pair : 0), y: b.y } };
  };

  const hang = (cord: Cord, a: { x: number; y: number }) => {
    cord.n = Array.from({ length: NODES }, (_, i) => ({ x: a.x + i * 2, y: a.y + i, px: a.x + i * 2 - 1.5, py: a.y + i }));
    cord.plugged = 0;
  };

  const move = (cord: Cord, c: number, dt: number) => {
    const v = st.current;
    const { a, b } = ends(c);
    if (!a) return 0;
    const tall = v.w < v.h;
    const to = cord.held ? v.ptr : b;
    const far = to ? Math.hypot(to.x - a.x, to.y - a.y) : 0;
    const want = Math.max(tall ? v.h * 0.13 : v.h * 0.27, far * 1.13 + v.big * 34);
    cord.len += (want - cord.len) * (1 - Math.exp(-dt * 9));
    const seg = cord.len / (NODES - 1);
    const n = cord.n;
    const h = dt / 2;
    let speed = 0;
    for (let sub = 0; sub < 2; sub++) {
      for (let i = 1; i < NODES; i++) {
        const p = n[i];
        const drag = i === NODES - 1 && !to ? 0.995 : 0.985;
        const vx = (p.x - p.px) * drag;
        const vy = (p.y - p.py) * drag;
        p.px = p.x;
        p.py = p.y;
        p.x += vx;
        p.y += vy + v.big * 2300 * h * h;
        speed = Math.max(speed, Math.abs(vx) + Math.abs(vy));
      }
      const tip = n[NODES - 1];
      if (to) {
        // The plug is pulled to the hand or the socket, quicker as it gets close.
        const k = 1 - Math.exp(-h * (cord.held ? 60 : 26));
        tip.x += (to.x - tip.x) * k;
        tip.y += (to.y - tip.y) * k;
        tip.px = tip.x;
        tip.py = tip.y;
      }
      for (let r = 0; r < 10; r++) {
        n[0].x = a.x;
        n[0].y = a.y;
        for (let i = 0; i < NODES - 1; i++) {
          const p = n[i];
          const q = n[i + 1];
          const dx = q.x - p.x;
          const dy = q.y - p.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d <= seg) continue;
          const f = (d - seg) / d;
          const pinP = i === 0;
          const pinQ = i + 1 === NODES - 1 && !!to;
          // A loose plug is heavier than its cable.
          const wq = pinQ ? 0 : i + 1 === NODES - 1 ? 0.25 : pinP ? 1 : 0.5;
          const wp = pinP ? 0 : 1 - wq;
          p.x += dx * f * wp;
          p.y += dy * f * wp;
          q.x -= dx * f * wq;
          q.y -= dy * f * wq;
        }
      }
    }
    const tip = n[NODES - 1];
    const home = !cord.held && b && Math.hypot(tip.x - b.x, tip.y - b.y) < 3;
    if (home && cord.plugged === 0) click();
    cord.plugged = home ? Math.min(1, cord.plugged + dt * 8) : 0;
    return speed;
  };

  const click = () => {
    const v = st.current;
    const A = audio.current;
    if (!A || !v.loud) return;
    const n = A.ac.createBufferSource();
    const buf = A.ac.createBuffer(1, 900, A.ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < 900; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 90) * 0.6;
    n.buffer = buf;
    n.connect(A.out);
    n.start();
  };

  const draw = () => {
    const v = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !v.w) return;
    g.setTransform(v.k, 0, 0, v.k, 0, 0);
    g.clearRect(0, 0, v.w, v.h);
    const z = v.big;
    g.lineCap = g.lineJoin = "round";
    v.cords.forEach((cord, c) => {
      if (!cord.on || !cord.n.length) return;
      const n = cord.n;
      const col = CORDS[c];
      const path = (dx: number, dy: number) => {
        g.beginPath();
        g.moveTo(n[0].x + dx, n[0].y + dy);
        for (let i = 1; i < NODES - 1; i++) g.quadraticCurveTo(n[i].x + dx, n[i].y + dy, (n[i].x + n[i + 1].x) / 2 + dx, (n[i].y + n[i + 1].y) / 2 + dy);
        g.lineTo(n[NODES - 1].x + dx, n[NODES - 1].y + dy);
        g.stroke();
      };
      g.save();
      g.shadowColor = "rgba(20, 26, 34, .45)";
      g.shadowBlur = 12 * z * v.k;
      g.shadowOffsetX = 9 * z * v.k;
      g.shadowOffsetY = 16 * z * v.k;
      g.strokeStyle = col.dark;
      g.lineWidth = 12 * z;
      path(0, 0);
      g.restore();
      g.strokeStyle = col.main;
      g.lineWidth = 9.4 * z;
      path(-0.5 * z, -0.8 * z);
      g.strokeStyle = col.light;
      g.lineWidth = 2.2 * z;
      g.globalAlpha = 0.85;
      path(-2.6 * z, -2.8 * z);
      g.globalAlpha = 1;
      if (v.flow > 0.01) {
        // The signal going down it, a pulse for every beat.
        g.save();
        g.globalAlpha = v.flow;
        g.strokeStyle = "#fff";
        g.lineWidth = 4 * z;
        g.setLineDash([10 * z, 58 * z]);
        g.lineDashOffset = -v.ph * 68 * z;
        path(-0.5 * z, -0.6 * z);
        g.restore();
      }
      const cap = (p: Node, r: number) => {
        g.fillStyle = "rgba(20, 26, 34, .35)";
        g.beginPath();
        g.arc(p.x + 3 * z, p.y + 5 * z, r * 1.05, 0, 7);
        g.fill();
        g.fillStyle = col.dark;
        g.beginPath();
        g.arc(p.x, p.y, r, 0, 7);
        g.fill();
        g.fillStyle = col.main;
        g.beginPath();
        g.arc(p.x - 0.8 * z, p.y - z, r * 0.84, 0, 7);
        g.fill();
        g.fillStyle = col.dark;
        g.beginPath();
        g.arc(p.x, p.y, r * 0.48, 0, 7);
        g.fill();
      };
      cap(n[0], 15 * z);
      const tip = n[NODES - 1];
      if (cord.plugged > 0) cap(tip, (15 + (1 - cord.plugged) * 6) * z);
      else {
        // Out of its socket you see the whole plug: barrel, collar, tip.
        const from = n[NODES - 3];
        g.save();
        g.translate(tip.x, tip.y);
        g.rotate(Math.atan2(tip.y - from.y, tip.x - from.x));
        g.shadowColor = "rgba(20, 26, 34, .4)";
        g.shadowBlur = 10 * z * v.k;
        g.shadowOffsetX = 6 * z * v.k;
        g.shadowOffsetY = 12 * z * v.k;
        g.fillStyle = "#c9cdd1";
        g.beginPath();
        g.roundRect(12 * z, -4.5 * z, 26 * z, 9 * z, 4 * z);
        g.fill();
        g.fillStyle = col.dark;
        g.beginPath();
        g.roundRect(-22 * z, -11 * z, 37 * z, 22 * z, 5 * z);
        g.fill();
        g.shadowColor = "transparent";
        g.fillStyle = col.main;
        g.fillRect(-20 * z, -9 * z, 32 * z, 12 * z);
        g.fillStyle = "#30343a";
        g.fillRect(22 * z, -4.5 * z, 2.4 * z, 9 * z);
        g.fillRect(30 * z, -4.5 * z, 2.4 * z, 9 * z);
        g.restore();
      }
    });
    drawScope();
  };

  /** What the patch sounds like, as a line. */
  const drawScope = () => {
    const v = st.current;
    const cv = scopeRef.current;
    const g = cv?.getContext("2d");
    if (!cv || !g) return;
    const W = cv.width;
    const H = cv.height;
    g.clearRect(0, 0, W, H);
    g.strokeStyle = "#2b1700";
    g.lineWidth = Math.max(2, H * 0.03);
    g.lineJoin = "round";
    g.beginPath();
    const [what, how] = v.sel;
    const wave = (p: number) => {
      const f = p - Math.floor(p);
      if (what === 0) return (1 - 2 * f) * 0.9 + Math.sin(p * 40) * 0.12;
      if (what === 1) return f < 0.5 ? 0.8 : -0.8;
      if (what === 2) return Math.abs(4 * f - 2) - 1;
      return Math.sin(p * Math.PI * 2);
    };
    const live = v.flow * (0.25 + 0.75 * v.env);
    const cycles = 3.2 + v.note * 0.42;
    for (let x = 0; x <= W; x += 3) {
      const u = x / W;
      let y = what < 0 ? 0 : wave(u * cycles + v.ph * 0.35);
      if (how === 0) y *= Math.sin(u * 46);
      if (how === 1) y *= Math.sin(u * 30) > 0 ? 1 : 0.12;
      if (how === 2) y = Math.sin(u * cycles * Math.PI * 2 + v.ph * 2) * 0.8 + y * 0.2;
      if (how === 3) y *= 1 - Math.floor(u * 4) * 0.24;
      const edge = Math.min(1, u * 9, (1 - u) * 9);
      const py = H / 2 - y * edge * H * 0.4 * (what < 0 ? 0 : Math.max(live, 0.12));
      if (x) g.lineTo(x, py);
      else g.moveTo(x, py);
    }
    g.stroke();
  };

  const blip = (step: number, beat: number) => {
    const v = st.current;
    const A = audio.current;
    if (!A || !v.loud) return;
    const { ac } = A;
    const [what, how] = v.sel;
    const at = ac.currentTime + 0.01;
    const o = ac.createOscillator();
    const g = ac.createGain();
    const f = ac.createBiquadFilter();
    o.type = WAVE[what] ?? "sine";
    o.frequency.value = 110 * 2 ** (step / 12) * (how === 1 ? 2 : 1);
    if (what === 0) {
      o.detune.setValueAtTime(-18, at);
      o.detune.linearRampToValueAtTime(14, at + beat);
    }
    f.type = "lowpass";
    f.frequency.setValueAtTime(how === 2 ? 500 : 2600, at);
    f.frequency.exponentialRampToValueAtTime(how === 2 ? 220 : 500, at + beat * 1.4);
    f.Q.value = 6;
    const long = how === 1 ? 0.07 : beat * 1.3;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(what === 3 ? 0.32 : 0.16, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, at + long);
    o.connect(f).connect(g).connect(A.out);
    if (how === 3) g.connect(A.wet);
    if (how === 0) {
      // Something with a bit of bell in it, for ringing.
      const r = ac.createOscillator();
      const rg = ac.createGain();
      r.frequency.value = o.frequency.value * 5.42;
      rg.gain.setValueAtTime(0.09, at);
      rg.gain.exponentialRampToValueAtTime(0.001, at + 0.3);
      r.connect(rg).connect(A.out);
      r.start(at);
      r.stop(at + 0.32);
    }
    o.start(at);
    o.stop(at + long + 0.05);
  };

  const wake = useLoop(frameRef, (dt, now) => {
    const v = st.current;
    if (!v.w) return false;
    let speed = 0;
    v.cords.forEach((cord, c) => {
      const { a } = ends(c);
      if (a && !cord.on) hang(cord, a);
      cord.on = !!a;
      if (a) speed = Math.max(speed, move(cord, c, dt), cord.held ? 1 : 0, cord.plugged > 0 && cord.plugged < 1 ? 1 : 0);
    });
    const live = v.sel.every((x) => x >= 0) && v.cords.every((c) => c.plugged > 0);
    v.flow += ((live ? 1 : 0) - v.flow) * (1 - Math.exp(-dt * 6));
    v.env *= Math.exp(-dt * 5);
    const beat = BEAT[Math.max(0, v.sel[2])];
    v.ph += (dt / beat) * v.flow;
    if (live && now / 1000 > v.next) {
      v.next = now / 1000 + beat;
      v.note = RIFF[v.sel[0]][v.beat++ % 8];
      v.env = 1;
      blip(v.note, beat);
    }
    draw();
    return speed > 0.05 || live || v.flow > 0.02;
  });

  const settle = () => {
    const v = st.current;
    v.cords.forEach((cord, c) => {
      const { a } = ends(c);
      cord.on = !!a;
      if (!a) return;
      hang(cord, a);
      for (let i = 0; i < 260; i++) move(cord, c, 1 / 60);
    });
    v.flow = v.sel.every((x) => x >= 0) ? 0.001 : 0;
    v.env = 1;
    draw();
  };

  const pick = (bank: number, i: number) => {
    const v = st.current;
    const next = [...v.sel] as Sel;
    next[bank] = i;
    const was = v.sel[bank];
    v.sel = next;
    const into = v.cords[bank - 1];
    if (into && was !== i && was >= 0) into.plugged = 0;
    setSel(next);
    setNote("");
    if (still()) settle();
    else wake();
  };

  const measure = () => {
    const v = st.current;
    const f = frameRef.current;
    if (!f || !v.w) return;
    v.at = BANKS.map((b, bi) =>
      b.jacks.map((_, i) => {
        // Offsets, not screen boxes: the card shows the whole thing scaled down.
        let el = f.querySelector<HTMLElement>(`[data-hole="${bi}-${i}"]`);
        const p = { x: (el?.offsetWidth ?? 0) / 2, y: (el?.offsetHeight ?? 0) / 2 };
        while (el && el !== f) {
          p.x += el.offsetLeft;
          p.y += el.offsetTop;
          el = el.offsetParent as HTMLElement | null;
        }
        return p;
      }),
    );
    const two = f.querySelectorAll<HTMLElement>('[data-hole="1-0"] i');
    v.pair = (two[1].offsetLeft - two[0].offsetLeft) / 2;
    const sc = scopeRef.current;
    if (sc) {
      sc.width = Math.round(sc.clientWidth * v.k);
      sc.height = Math.round(sc.clientHeight * v.k);
    }
    settle();
    wake();
  };
  useFrameSize(frameRef, (w, h) => {
    const v = st.current;
    v.w = w;
    v.h = h;
    v.k = dprFor(w, h);
    v.big = clamp(w < h ? w / 450 : Math.min(w / 1080, h / 640), 0.74, 1.7);
    const cv = canvasRef.current;
    if (cv) {
      cv.width = Math.round(w * v.k);
      cv.height = Math.round(h * v.k);
    }
    measure();
  });
  useEffect(
    () => () => {
      audio.current?.ac.close();
      audio.current = null;
    },
    [],
  );

  const reset = useCallback(() => {
    const v = st.current;
    v.sel = [0, -1, -1];
    v.cords.forEach((c) => {
      c.on = c.held = false;
      c.plugged = 0;
    });
    v.flow = 0;
    v.beat = 0;
    setSel([0, -1, -1]);
    setValue("");
    setNote("");
    setSent(false);
    wake();
  }, [wake]);
  useReset(playKey, reset);

  const sound = () => {
    const on = !loud;
    setLoud(on);
    st.current.loud = on;
    if (on && !audio.current) {
      const ac = new AudioContext();
      const out = ac.createGain();
      const wet = ac.createGain();
      const echo = ac.createDelay(1);
      const back = ac.createGain();
      echo.delayTime.value = 0.27;
      back.gain.value = 0.5;
      out.gain.value = 0.7;
      wet.connect(echo).connect(back).connect(echo);
      echo.connect(out);
      out.connect(ac.destination);
      audio.current = { ac, out, wet };
    }
    if (on) {
      audio.current?.ac.resume();
      click();
    }
  };

  /* ---------- Dragging ---------- */

  const down = (e: React.PointerEvent) => {
    const v = st.current;
    const f = frameRef.current;
    if (!f || sent) return;
    const p = localPoint(f, e.clientX, e.clientY);
    v.ptr = p;
    // A plug that's hanging loose comes first, whatever it's hanging in front of.
    const loose = v.cords.findIndex((cord, c) => {
      const tip = cord.n[NODES - 1];
      return cord.on && !cord.plugged && v.sel[c + 1] < 0 && Math.hypot(tip.x - p.x, tip.y - p.y) < 40 * v.big;
    });
    if (loose >= 0) {
      v.cords[loose].held = true;
      v.press = { bank: loose, x: p.x, y: p.y, moved: true };
      wake();
      return;
    }
    const jack = (e.target as HTMLElement).closest<HTMLElement>("[data-jack]");
    if (!jack) return;
    const [bank, i] = (jack.dataset.jack ?? "").split("-").map(Number);
    if (bank < 2) v.press = { bank, x: p.x, y: p.y, moved: false };
    if (bank < 2 && v.sel[bank] !== i) jack.dataset.wait = "1";
  };
  const drag = (e: React.PointerEvent) => {
    const v = st.current;
    const f = frameRef.current;
    if (!f || !v.press) return;
    v.ptr = localPoint(f, e.clientX, e.clientY);
    if (!v.press.moved && Math.hypot(v.ptr.x - v.press.x, v.ptr.y - v.press.y) > 8) {
      v.press.moved = true;
      const bank = v.press.bank;
      const from = f.querySelector<HTMLElement>("[data-wait]");
      const i = v.at[bank].findIndex((q) => Math.hypot(q.x - (v.press?.x ?? 0), q.y - (v.press?.y ?? 0)) < 70 * v.big);
      if (from) pick(bank, Number(from.dataset.jack?.split("-")[1]));
      else if (i >= 0 && v.sel[bank] < 0) pick(bank, i);
      v.cords[bank].held = true;
      if (e.isTrusted) f.setPointerCapture(e.pointerId);
    }
    if (v.press.moved) wake();
  };
  const up = (e: React.PointerEvent) => {
    const v = st.current;
    frameRef.current?.querySelectorAll<HTMLElement>("[data-wait]").forEach((x) => delete x.dataset.wait);
    const press = v.press;
    v.press = null;
    if (!press?.moved) return;
    v.quiet = e.timeStamp;
    const cord = v.cords[press.bank];
    cord.held = false;
    let best = -1;
    let near = 74 * v.big;
    v.at[press.bank + 1].forEach((q, i) => {
      const d = Math.hypot(q.x - v.ptr.x, q.y - v.ptr.y);
      if (d < near) {
        near = d;
        best = i;
      }
    });
    if (best >= 0) pick(press.bank + 1, best);
    else if (v.sel[press.bank + 1] >= 0) {
      // Pulled out and dropped.
      const next = [...v.sel] as Sel;
      next[press.bank + 1] = -1;
      v.sel = next;
      setSel(next);
    }
    if (still()) settle();
    wake();
  };

  const [a, b, c] = sel;
  const ready = a >= 0 && b >= 0 && c >= 0;
  const field = FIELD[Math.max(0, b)];
  const line = [a, b, c].map((v, i) => (v >= 0 ? BANKS[i].jacks[v] : "...")).join(" > ");

  const send = () => {
    const ok = b === 3 ? value.trim().length > 1 : b === 2 ? /\S+@\S+\.\S+/.test(value) : value.replace(/\D/g, "").length >= 9;
    if (!ready || !ok) {
      setNote(!ready ? "There’s a cable loose. Plug it in and we’re away." : b === 3 ? "Who shall we expect?" : `That ${b === 2 ? "email" : "number"} doesn’t look finished.`);
      if (ready) fieldRef.current?.focus();
      return;
    }
    setNote("");
    setSent(true);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    const v = st.current;
    const hole = (q: string) => f.querySelector(`[data-hole="${q}"]`);
    const spot = (bank: number, i: number, dx = 0, dy = 0): [number, number] => [v.at[bank][i].x / v.w + dx, v.at[bank][i].y / v.h + dy];
    await g.wait(1500);
    const loose = v.cords[0].n[NODES - 1];
    await g.move([loose.x / v.w, loose.y / v.h], 900);
    g.down();
    const tall = v.w < v.h;
    await g.move(tall ? spot(1, 2, 0.05, -0.06) : spot(1, 2, -0.08, 0.05), 900);
    await g.move(hole("1-0"), 700);
    g.up();
    await g.wait(700);
    await g.move(hole("1-0"), 300);
    g.down();
    await g.move(tall ? spot(2, 2, 0, 0.02) : spot(2, 3, -0.07, 0), 900);
    await g.move(hole("2-1"), 700);
    g.up();
    await g.wait(2400);
    // Change your mind: one click and the plug goes over by itself.
    await g.move(hole("0-1"), 700);
    await g.click();
    await g.wait(1900);
    await g.move(fieldRef.current, 700);
    for (const n of ["60", "600 5", "600 55", "600 555 0", "600 555 012"]) {
      setValue(n);
      await g.wait(110);
    }
    await g.move(f.querySelector("[data-send]"), 500);
    await g.click();
    await g.wait(1600);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.pb)} onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up}>
      <div className={s.rig}>
      <header className={s.head}>
        <p>
          <b>Zumbido</b> Synths mended, bought and sold
        </p>
        <h3>Patch yourself through.</h3>
        <button type="button" aria-pressed={loud} onClick={sound}>
          <i /> Sound {loud ? "on" : "off"}
        </button>
      </header>

      <div className={s.banks}>
        {BANKS.map((bank, bi) => (
          <div key={bank.title} className={s.bank} role="group" aria-label={bank.title}>
            <h4>{bank.title}</h4>
            {bank.jacks.map((name, i) => (
              <button
                key={name}
                type="button"
                data-jack={`${bi}-${i}`}
                aria-pressed={sel[bi] === i}
                disabled={sent}
                onClick={(e) => {
                  // Letting go of a drag over a socket isn't pressing it.
                  if (e.timeStamp - st.current.quiet > 80) pick(bi, i);
                }}
              >
                <span className={cx(s.hole, bi === 1 && s.two)} data-hole={`${bi}-${i}`}>
                  <i />
                  {bi === 1 && <i />}
                </span>
                <em>{name}</em>
              </button>
            ))}
          </div>
        ))}
      </div>

      <div className={s.screen}>
        <canvas ref={scopeRef} aria-hidden="true" />
        <p aria-live="polite">{sent ? "Coming through loud and clear." : line}</p>
      </div>

      <form
        className={s.out}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        {sent ? (
          <>
            <p className={s.say}>
              Olga will {DOES[b]} {TIMES[c]}.
            </p>
            <button type="button" onClick={reset}>
              Unplug
            </button>
          </>
        ) : (
          <>
            <label>
              {field.label}
              <input ref={fieldRef} type={field.type} autoComplete={field.auto} value={value} aria-invalid={!!note} onChange={(e) => (setValue(e.target.value), setNote(""))} />
            </label>
            <button type="submit" data-send>
              Send
            </button>
            <p role="status">{note || (ready ? `Olga will ${DOES[b]} ${TIMES[c]}.` : b < 0 ? "Take the loose plug, or just press a socket." : "One more. The yellow one says when.")}</p>
          </>
        )}
      </form>
      </div>
      <canvas ref={canvasRef} className={s.cords} aria-hidden="true" />
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
