"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { dprFor, family, fontReady, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { makeDeck, mumble, peak, RATE, type Deck } from "./lathe";
import s from "./record.module.css";

/* ------------------------------------------------------------------ */
/* C10. Cut a record. Talking is easier than writing, so you talk, and  */
/* your voice is cut into a blank disc as you go: the wiggle in the      */
/* groove is the sound itself. Then the needle goes back to the start.   */
/* Hold the disc and turn it and you hear yourself backwards. Your name  */
/* and number are what's written on the label.                           */
/* ------------------------------------------------------------------ */

const TAU = Math.PI * 2;
const MAX = 24;
/** Turns a second: seventy-eight a minute, so a short message still fills some disc. */
const RPS = 78 / 60;
const STEP = (TAU * RPS) / RATE;
/** The groove starts and ends here, as fractions of the disc. */
const OUT = 0.945;
const IN = 0.43;
const LABEL = 0.34;
const PITCH = (OUT - IN) / (MAX * RPS);
const SAMPLE = "Hello, it's Inés. We're a five-piece from Betanzos, four songs, no drummer. Are you free in March?";

type Phase = "idle" | "ready" | "cutting" | "cut" | "playing" | "sent";
const clock = (sec: number) => `0:${String(Math.min(MAX, Math.floor(sec))).padStart(2, "0")}`;

export function RecordContactDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const deck = useRef<Deck | null>(null);
  const [phase, setPhaseState] = useState<Phase>("idle");
  const [typing, setTyping] = useState(false);
  const [words, setWords] = useState("");
  const [note, setNote] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [bad, setBad] = useState("");
  const st = useRef({
    phase: "idle" as Phase,
    w: 0,
    h: 0,
    k: 1,
    cx: 0,
    cy: 0,
    R: 100,
    // The disc: where it's turned to, where the groove began, how fast it's going.
    angle: 0,
    base: 0,
    spin: { x: 0, v: 0 } as Spring,
    // Where it will come to rest, with the label the right way up.
    rest: 0,
    pos: 0,
    // The sound: all of it for a mumble, or as much as the microphone has sent.
    pcm: new Float32Array(0) as Float32Array,
    got: 0,
    sr: 8000,
    live: false,
    n: 0,
    drawn: 0,
    groove: null as HTMLCanvasElement | null,
    face: null as HTMLCanvasElement | null,
    lift: { x: 0, v: 0 } as Spring,
    sleeve: { x: 0, v: 0 } as Spring,
    seek: false,
    drag: null as null | { a: number; pos: number },
    rate: 0,
    swarf: [] as { x: number; y: number; vx: number; vy: number; a: number }[],
    name: "",
    phone: "",
    type: "sans-serif",
    hand: "cursive",
  });

  const setPhase = useCallback((p: Phase) => {
    st.current.phase = p;
    setPhaseState(p);
  }, []);

  /** Where groove point i lies on the disc itself, before the disc is turned. */
  const at = (i: number) => {
    const c = st.current;
    const v = clamp(peak(c.pcm, c.sr, i) * 1.9, -1, 1);
    const r = OUT - PITCH * ((i * STEP) / TAU) + Math.sign(v) * Math.pow(Math.abs(v), 0.7) * PITCH * 0.72;
    // The cutter sits at twelve o'clock and the disc goes round under it.
    const a = -Math.PI / 2 - (c.base + i * STEP);
    return [Math.cos(a) * r * c.R, Math.sin(a) * r * c.R] as const;
  };

  const cutTo = (n: number) => {
    const c = st.current;
    const g = c.groove?.getContext("2d");
    if (!g || n <= c.drawn) return;
    g.setTransform(c.k, 0, 0, c.k, c.R * c.k, c.R * c.k);
    g.lineJoin = "round";
    g.lineWidth = Math.max(0.8, c.R / 380);
    g.strokeStyle = "rgba(226, 236, 229, .82)";
    g.beginPath();
    for (let i = Math.max(0, c.drawn - 1); i <= n; i++) {
      const [x, y] = at(i);
      if (i === Math.max(0, c.drawn - 1)) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
    c.drawn = n;
  };

  /** Lacquer, seen once: the black, the label, and the light that never turns with it. */
  const paint = () => {
    const c = st.current;
    const d = Math.max(2, Math.round(c.R * 2 * c.k));
    c.groove = document.createElement("canvas");
    c.groove.width = c.groove.height = d;
    c.face = document.createElement("canvas");
    c.face.width = c.face.height = d;
    const g = c.face.getContext("2d");
    if (!g) return;
    g.setTransform(c.k, 0, 0, c.k, c.R * c.k, c.R * c.k);
    const R = c.R;
    g.fillStyle = "#121314";
    g.beginPath();
    g.arc(0, 0, R, 0, TAU);
    g.fill();
    const shine = g.createConicGradient(-2.5, 0, 0);
    const stops: [number, number][] = [[0, 0], [0.05, 0.3], [0.1, 0.02], [0.2, 0], [0.46, 0], [0.545, 0.2], [0.6, 0.02], [0.75, 0], [1, 0]];
    for (const [o, a] of stops) shine.addColorStop(o, `rgba(214, 232, 222, ${a})`);
    g.fillStyle = shine;
    g.beginPath();
    g.arc(0, 0, R * 0.985, 0, TAU);
    g.fill();
    g.strokeStyle = "rgba(0, 0, 0, .55)";
    g.lineWidth = R * 0.012;
    g.beginPath();
    g.arc(0, 0, R * 0.982, 0, TAU);
    g.stroke();
    const n = c.drawn;
    c.drawn = 0;
    cutTo(n);
  };

  const label = (g: CanvasRenderingContext2D, r: number) => {
    const c = st.current;
    g.fillStyle = "#f2482d";
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.fill();
    g.fillStyle = "#fbe9d2";
    g.beginPath();
    g.arc(0, 0, r, 0.0, Math.PI);
    g.fill();
    g.fillStyle = "#fbe9d2";
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    g.font = `700 ${r * 0.36}px ${c.type}`;
    g.fillText("Surco", 0, -r * 0.42);
    g.font = `500 ${r * 0.115}px ${c.type}`;
    g.fillText("Side A, one of one", 0, -r * 0.2);
    g.fillStyle = "#191310";
    g.font = `500 ${r * 0.105}px ${c.type}`;
    g.fillText(c.n ? `${clock(c.n / RATE)}, 78 rpm` : "Blank", 0, r * 0.82);
    if (c.name) {
      g.font = `600 ${Math.min(r * 0.36, (r * 2.9) / Math.max(5, c.name.length))}px ${c.hand}`;
      g.fillText(c.name, 0, r * 0.4);
    }
    if (c.phone) {
      g.font = `500 ${r * 0.2}px ${c.hand}`;
      g.fillText(c.phone, 0, r * 0.62);
    }
    g.fillStyle = "#bcd2c5";
    g.beginPath();
    g.arc(0, 0, r * 0.055, 0, TAU);
    g.fill();
  };

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w || !c.face || !c.groove) return;
    const { R } = c;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    const turn = still() ? c.base : c.angle;
    // The platter, with the ring of dots that stands still when the speed's right.
    g.save();
    g.translate(c.cx, c.cy);
    g.fillStyle = "rgba(16, 32, 26, .2)";
    g.beginPath();
    g.ellipse(-R * 0.02, R * 0.05, R * 1.1, R * 1.1, 0, 0, TAU);
    g.fill();
    g.fillStyle = "#8ea699";
    g.beginPath();
    g.arc(0, 0, R * 1.075, 0, TAU);
    g.fill();
    g.save();
    g.rotate(turn);
    g.fillStyle = "#10201a";
    for (let i = 0; i < 90; i++) {
      g.rotate(TAU / 90);
      g.fillRect(R * 1.026, -R * 0.008, R * 0.028, R * 0.016);
    }
    g.restore();
    g.drawImage(c.face, -R, -R, R * 2, R * 2);
    g.save();
    g.rotate(turn);
    g.drawImage(c.groove, -R, -R, R * 2, R * 2);
    label(g, R * LABEL);
    g.restore();
    g.restore();

    // What's cut away comes off as one long black hair.
    if (c.swarf.length > 2) {
      g.strokeStyle = "#121314";
      g.lineWidth = Math.max(1, R / 300);
      g.beginPath();
      c.swarf.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
      g.stroke();
    }

    // The carriage: two rods from off the top to the middle, and the head that
    // rides them. Drawn lying on its side, then stood up.
    const r = OUT - PITCH * ((c.pos * STEP) / TAU);
    const hx = -R * (1.13 + (r - 1.13) * clamp(c.lift.x));
    const rod = R * (0.965 + 0.3);
    g.save();
    g.translate(c.cx + (1 - c.lift.x) * R * 0.03, c.cy - c.sleeve.x * R * 1.9);
    g.rotate(Math.PI / 2);
    g.shadowColor = "rgba(8, 16, 12, .5)";
    g.shadowBlur = R * 0.03 * c.k;
    g.shadowOffsetX = R * (0.05 - c.lift.x * 0.025) * c.k;
    g.shadowOffsetY = R * 0.02 * c.k;
    g.fillStyle = "#e6ece7";
    g.fillRect(-rod, -R * 0.034, rod - R * LABEL * 1.14, R * 0.014);
    g.fillRect(-rod, R * 0.02, rod - R * LABEL * 1.14, R * 0.014);
    g.fillStyle = "#33463d";
    g.beginPath();
    g.roundRect(-R * LABEL * 1.24, -R * 0.055, R * 0.05, R * 0.11, R * 0.015);
    g.fill();
    g.fillStyle = "#f5f7f4";
    g.beginPath();
    g.roundRect(hx - R * 0.055, -R * 0.1, R * 0.11, R * 0.2, R * 0.018);
    g.fill();
    g.restore();
    g.save();
    g.translate(c.cx + (1 - c.lift.x) * R * 0.03, c.cy - c.sleeve.x * R * 1.9);
    g.rotate(Math.PI / 2);
    g.fillStyle = "#33463d";
    g.fillRect(hx - R * 0.032, -R * 0.07, R * 0.008, R * 0.06);
    g.fillRect(hx - R * 0.012, -R * 0.07, R * 0.008, R * 0.06);
    g.beginPath();
    g.arc(hx, R * 0.05, R * 0.021, 0, TAU);
    g.fillStyle = c.phase === "cutting" ? "#f2482d" : c.phase === "playing" ? "#3f8f63" : "#a9b8af";
    g.fill();
    // The stylus.
    g.fillStyle = "#121314";
    g.beginPath();
    g.moveTo(hx - R * 0.014, R * 0.1);
    g.lineTo(hx + R * 0.014, R * 0.1);
    g.lineTo(hx, R * 0.135);
    g.fill();
    g.restore();

    // The sleeve comes over it, with a hole for the label.
    if (c.sleeve.x > 0.002) {
      const side = R * 2.14;
      const sx = c.cx - side / 2 + (1 - c.sleeve.x) * (c.w - c.cx + side / 2 + 40);
      const sy = c.cy - side / 2;
      g.save();
      g.shadowColor = "rgba(8, 16, 12, .45)";
      g.shadowBlur = R * 0.09 * c.k;
      g.fillStyle = "#f2482d";
      g.beginPath();
      g.rect(sx, sy, side, side);
      g.arc(sx + side / 2, sy + side / 2, R * LABEL * 0.98, 0, TAU, true);
      g.fill("evenodd");
      g.restore();
      g.fillStyle = "#fbe9d2";
      g.textAlign = "left";
      g.textBaseline = "top";
      g.font = `700 ${R * 0.4}px ${c.type}`;
      const inX = Math.max(sx + R * 0.12, 0);
      const inY = Math.max(sy, 0) + R * 0.1;
      g.fillText("Surco", inX, inY);
      g.textBaseline = "alphabetic";
      g.font = `500 ${R * 0.085}px ${c.type}`;
      const by = Math.min(sy + side, c.h) - R * 0.1;
      g.fillText(`A message from ${c.name || "you"}`, inX, by - R * 0.11);
      g.fillText(`${clock(c.n / RATE)} long. Please play it loud.`, inX, by);
    }
  };

  const runDown = () => {
    const c = st.current;
    c.rest = TAU * Math.ceil((c.angle + (still() ? 0 : 2.6)) / TAU);
    if (still()) c.angle = c.rest;
  };

  const wipe = useCallback(() => {
    const c = st.current;
    c.pos = c.n = c.drawn = c.got = 0;
    c.swarf = [];
    c.drag = null;
    c.seek = false;
    c.groove?.getContext("2d")?.reset();
  }, []);

  const stop = () => {
    const c = st.current;
    if (c.phase !== "cutting") return;
    deck.current?.hush();
    c.pcm = c.pcm.slice(0, Math.min(c.pcm.length, Math.ceil((c.n / RATE) * c.sr)));
    deck.current?.load(c.pcm);
    setTyping(false);
    runDown();
    setPhase(c.n > RATE * 0.4 ? "cut" : "idle");
    if (c.n <= RATE * 0.4) {
      wipe();
      setNote("That was a very short message. Try again?");
    }
  };
  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    const calm = still();
    const was = c.pos;
    const down = c.phase === "cutting" || c.phase === "playing";
    spring(c.lift, down || c.phase === "cut" ? 1 : 0, 120, 17, dt);
    spring(c.sleeve, c.phase === "sent" ? 1 : 0, 46, 12.5, dt);
    if (calm) {
      c.sleeve.x = c.phase === "sent" ? 1 : 0;
      c.lift.x = down || c.phase === "cut" ? 1 : 0;
    }
    if (c.phase === "cutting") {
      const have = Math.floor((c.got / c.sr) * RATE);
      c.pos = Math.min(MAX * RATE, have, c.pos + dt * RATE);
      cutTo(Math.floor(c.pos));
      c.n = Math.floor(c.pos);
      c.angle = c.base + c.pos * STEP;
      c.spin.x = 1;
      const loud = Math.abs(peak(c.pcm, c.sr, c.n));
      const r = OUT - PITCH * ((c.pos * STEP) / TAU);
      c.swarf.push({ x: c.cx - c.R * 0.05, y: c.cy - r * c.R, vx: -c.R * 0.5 - Math.random() * 50, vy: -40 + (Math.random() - 0.5) * 300 * (0.3 + loud), a: 0 });
      if (c.swarf.length > 70) c.swarf.shift();
      if (c.pos >= MAX * RATE || (!c.live && c.pos >= have - 1)) stop();
    } else if (c.drag) {
      c.angle = c.base + c.pos * STEP;
    } else if (c.phase === "playing") {
      if (c.seek) {
        // Bring the start of the groove round to the needle, then let it down.
        const gap = (((c.base - c.angle) % TAU) + TAU) % TAU;
        const go = Math.min(gap, dt * TAU * 1.5);
        c.angle += go;
        if (gap - go < 0.002) {
          c.seek = false;
          c.pos = 0;
          c.spin.x = 1;
          deck.current?.turn(c.sr / (deck.current.sr || 1), 0, true);
        }
      } else {
        spring(c.spin, 1, 60, 15, dt);
        c.pos += dt * RATE * c.spin.x;
        c.angle = c.base + c.pos * STEP;
        if (c.pos >= c.n) {
          c.pos = c.n;
          runDown();
          setPhase("cut");
        }
      }
    } else {
      // Nothing touching it: it runs down by itself.
      c.angle += (c.rest - c.angle) * (1 - Math.exp(-dt * 2.3));
    }
    if (c.phase !== "cutting") {
      const d = deck.current;
      const rate = c.seek || (c.phase !== "playing" && !c.drag) ? 0 : (c.pos - was) / Math.max(dt, 0.004) / RATE;
      c.rate += (rate - c.rate) * 0.5;
      if (d) d.turn((c.rate * c.sr) / d.sr, (c.pos / RATE) * c.sr);
      if (c.swarf.length) c.swarf.shift();
    }
    c.swarf = c.swarf.map((p) => {
      const vx = p.vx * (1 - 2.2 * dt);
      const vy = p.vy * (1 - 2.5 * dt) + Math.sin(p.a * 9 + p.x * 0.05) * 420 * dt;
      return { x: p.x + vx * dt, y: p.y + vy * dt, vx, vy, a: p.a + dt };
    });
    if (timeRef.current) timeRef.current.textContent = clock((c.phase === "cut" ? c.n : c.pos) / RATE);
    draw();
    return (
      down ||
      !!c.drag ||
      c.swarf.length > 0 ||
      Math.abs(c.rest - c.angle) > 0.002 ||
      !settled(c.lift, c.phase === "cut" ? 1 : 0) ||
      !settled(c.sleeve, c.phase === "sent" ? 1 : 0)
    );
  });

  const begin = (pcm: Float32Array | null, sr: number) => {
    const c = st.current;
    wipe();
    c.live = !pcm;
    c.sr = sr;
    c.pcm = pcm ?? new Float32Array(sr * (MAX + 1));
    c.got = pcm?.length ?? 0;
    c.base = c.angle;
    setPhase("cutting");
    if (still() && pcm) {
      c.n = c.pos = Math.min(MAX * RATE, Math.floor((c.got / sr) * RATE) - 1);
      cutTo(c.n);
      setPhase("cut");
    }
    wake();
  };

  const getDeck = async () => {
    deck.current ??= await makeDeck((chunk) => {
      const c = st.current;
      if (c.phase !== "cutting" || !c.live) return;
      c.pcm.set(chunk.subarray(0, Math.max(0, c.pcm.length - c.got)), c.got);
      c.got = Math.min(c.pcm.length, c.got + chunk.length);
    });
    return deck.current;
  };

  const record = async (real: boolean) => {
    setNote("");
    if (!real) {
      begin(mumble(SAMPLE), 8000);
      return;
    }
    setPhase("ready");
    try {
      const d = await getDeck();
      await d.listen();
      if (st.current.phase !== "ready") return d.hush();
      begin(null, d.sr);
    } catch {
      setPhase("idle");
      setTyping(true);
      setNote("We can’t hear you: your browser is keeping the microphone to itself. Type it and we’ll cut that instead.");
    }
  };

  const cutWords = async () => {
    if (!words.trim()) {
      setNote("Give us a few words to cut.");
      return;
    }
    setNote("");
    // Made now, while the press still counts as permission to make a noise.
    await getDeck().catch(() => null);
    begin(mumble(words.slice(0, 220)), 8000);
  };

  const play = () => {
    const c = st.current;
    if (c.phase === "playing") {
      runDown();
      setPhase("cut");
      return;
    }
    c.seek = true;
    c.pos = 0;
    if (still()) {
      c.seek = false;
      deck.current?.turn(c.sr / (deck.current.sr || 1), 0, true);
    }
    setPhase("playing");
    wake();
  };

  const again = () => {
    wipe();
    setPhase("idle");
    setNote("");
    wake();
  };

  const send = () => {
    const digits = phone.replace(/\D/g, "").length;
    if (!name.trim() || digits < 9) {
      setBad(!name.trim() ? "Whose voice is it? Put a name on the label." : "That number’s a digit or two short.");
      if (!name.trim()) nameRef.current?.focus();
      return;
    }
    setBad("");
    if (st.current.phase === "playing") runDown();
    setPhase("sent");
    wake();
  };

  useEffect(() => {
    const c = st.current;
    c.name = name;
    c.phone = phone;
    wake();
  }, [name, phone, wake]);

  const measure = () => {
    const c = st.current;
    const f = frameRef.current;
    if (!c.w || !f) return;
    c.type = `${family(f, "--ct-familjen")}, sans-serif`;
    c.hand = `${family(f, "--tx-hand")}, cursive`;
    const tall = c.w < c.h;
    c.R = tall ? Math.min(c.w * 0.5, c.h * (c.h < 680 ? 0.232 : 0.262)) : Math.min(c.h * 0.545, c.w * 0.31);
    c.cx = tall ? c.w * 0.5 : c.w - c.R * 0.98;
    c.cy = tall ? c.R * 1.13 : c.h * 0.5;
    paint();
    draw();
  };
  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    c.k = dprFor(w, h);
    const cv = canvasRef.current;
    if (cv) {
      cv.width = Math.round(w * c.k);
      cv.height = Math.round(h * c.k);
    }
    measure();
  });
  const later = useRef(measure);
  useEffect(() => {
    later.current = measure;
  });
  useEffect(() => {
    const f = frameRef.current;
    if (!f) return;
    let on = true;
    Promise.all([fontReady(f, "--ct-familjen", "700"), fontReady(f, "--tx-hand", "600")]).then(() => window.setTimeout(() => on && later.current(), 30));
    return () => {
      on = false;
      deck.current?.close();
      deck.current = null;
    };
  }, []);

  useReset(playKey, () => {
    const c = st.current;
    deck.current?.hush();
    wipe();
    c.angle = c.rest = c.spin.x = 0;
    c.lift = { x: 0, v: 0 };
    c.sleeve = { x: 0, v: 0 };
    setPhase("idle");
    setTyping(false);
    setName("");
    setPhone("");
    setNote("");
    setBad("");
    draw();
  });

  /** Hold the disc and it stops; turn it and the sound goes with it. */
  const hold = (e: React.PointerEvent) => {
    const c = st.current;
    const f = frameRef.current;
    if (!f || (c.phase !== "cut" && c.phase !== "playing") || c.seek) return;
    const p = localPoint(f, e.clientX, e.clientY);
    if (Math.hypot(p.x - c.cx, p.y - c.cy) > c.R) return;
    if (c.phase === "cut") {
      // Pick up wherever it stopped: the disc may have run on.
      const turned = Math.round((c.angle - c.base) / STEP);
      c.pos = clamp(turned % Math.max(1, c.n), 0, c.n);
      c.base = c.angle - c.pos * STEP;
      if (c.drawn) paint();
    }
    c.drag = { a: Math.atan2(p.y - c.cy, p.x - c.cx), pos: c.pos };
    if (e.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
    wake();
  };
  const turnBy = (e: React.PointerEvent) => {
    const c = st.current;
    const f = frameRef.current;
    if (!f || !c.drag) return;
    const p = localPoint(f, e.clientX, e.clientY);
    const a = Math.atan2(p.y - c.cy, p.x - c.cx);
    let d = a - c.drag.a;
    if (d > Math.PI) d -= TAU;
    if (d < -Math.PI) d += TAU;
    c.drag.a = a;
    c.pos = clamp(c.pos + d / STEP, 0, c.n);
  };
  const letGo = () => {
    const c = st.current;
    if (!c.drag) return;
    c.drag = null;
    c.spin = { x: clamp(c.rate, -1, 2), v: 0 };
    if (c.pos < c.n) setPhase("playing");
    else runDown();
    wake();
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    const q = (x: string) => f.querySelector(x);
    await g.wait(700);
    await g.move(q("[data-rec]"), 800);
    await g.click();
    await g.wait(4600);
    await g.move(q("[data-rec]"), 300);
    await g.click();
    await g.wait(500);
    // Give it a scratch.
    const c = st.current;
    const X = (k: number) => (c.cx + c.R * 0.62 * Math.cos(k)) / c.w;
    const Y = (k: number) => (c.cy + c.R * 0.62 * Math.sin(k)) / c.h;
    await g.move([X(2.5), Y(2.5)], 700);
    g.down();
    for (const k of [2.2, 1.8, 2.5, 1.7, 2.6]) await g.move([X(k), Y(k)], 260);
    g.up();
    await g.wait(1200);
    await g.move(q("[data-name]"), 700);
    for (const n of ["I", "In", "Iné", "Inés", "Inés V", "Inés Vil", "Inés Vila"]) {
      setName(n);
      await g.wait(90);
    }
    await g.move(q("[data-phone]"), 400);
    for (const n of ["60", "600 5", "600 55", "600 555 0", "600 555 01", "600 555 012"]) {
      setPhone(n);
      await g.wait(90);
    }
    await g.wait(300);
    await g.move(q("[data-send]"), 600);
    await g.click();
    await g.wait(1800);
  });

  const done = phase === "cut" || phase === "playing";

  return (
    <div ref={frameRef} className={cx(t.frame, s.rc)}>
      <canvas ref={canvasRef} className={cx(done && s.grab)} aria-hidden="true" onPointerDown={hold} onPointerMove={turnBy} onPointerUp={letGo} onPointerCancel={letGo} />
      <div className={s.panel}>
        <p className={s.brand}>
          <b>Surco</b> Recording rooms, and a lathe
        </p>
        <div className={s.talk}>
          {phase === "sent" ? (
            <>
              <h3>It’s in the pile.</h3>
              <p aria-live="polite">
                Nuno plays the pile at six every evening. He’ll ring you on {phone} by noon the day after, {name.split(" ")[0]}, drummer or no drummer.
              </p>
              <button type="button" className={s.soft} onClick={again}>
                Cut another
              </button>
            </>
          ) : done ? (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <h3>Now sign the label.</h3>
              <div className={s.row}>
                <button type="button" className={s.mid} data-play aria-pressed={phase === "playing"} onClick={play}>
                  {phase === "playing" ? "Stop" : "Play it back"}
                </button>
                <button type="button" className={s.soft} onClick={again}>
                  Start again
                </button>
                <span ref={timeRef} className={s.time}>
                  0:00
                </span>
              </div>
              <div className={s.fields}>
                <label>
                  Name
                  <input ref={nameRef} data-name autoComplete="name" maxLength={26} value={name} onChange={(e) => (setName(e.target.value), setBad(""))} />
                </label>
                <label>
                  Phone
                  <input data-phone type="tel" autoComplete="tel" maxLength={18} value={phone} onChange={(e) => (setPhone(e.target.value), setBad(""))} />
                </label>
              </div>
              <p className={s.note} role="alert">
                {bad}
              </p>
              <button type="submit" data-send className={s.big}>
                Send the record
              </button>
            </form>
          ) : (
            <>
              <h3>Don’t write. Say&nbsp;it.</h3>
              <p>Tell us about the songs, the dates and the drummer situation. You’ve got {MAX} seconds, and it all goes on one side.</p>
              {typing && phase !== "cutting" ? (
                <form
                  className={s.type}
                  onSubmit={(e) => {
                    e.preventDefault();
                    cutWords();
                  }}
                >
                  <label htmlFor="rec-words">Your message</label>
                  <textarea id="rec-words" rows={3} maxLength={220} value={words} onChange={(e) => setWords(e.target.value)} />
                  <button type="submit" className={s.big}>
                    Cut it
                  </button>
                </form>
              ) : (
                <button type="button" data-rec className={cx(s.big, phase === "cutting" && s.live)} disabled={phase === "ready"} onClick={(e) => (phase === "cutting" ? stop() : record(e.isTrusted))}>
                  {phase === "cutting" ? "That’s everything" : phase === "ready" ? "Lowering the head" : "Start talking"}
                  {phase === "cutting" && <span ref={timeRef}>0:00</span>}
                </button>
              )}
              <p className={s.note} role="status">
                {note}
              </p>
              {phase !== "cutting" && (
                <button type="button" className={s.soft} onClick={() => (setTyping(!typing), setNote(""))}>
                  {typing ? "I’ll say it instead" : "I’d rather type it"}
                </button>
              )}
            </>
          )}
        </div>
        <p className={s.foot}>{done ? "Hold the disc and turn it, either way." : "It stays on this page until you send it."}</p>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
