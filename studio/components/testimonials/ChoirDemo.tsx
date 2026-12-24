"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { dprFor, mix, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import s from "./choir.module.css";

/* ------------------------------------------------------------------ */
/* T10. The choir. Nine people who say they couldn't sing. Press one and */
/* they do, and you read what joining did for them. Press more and it's   */
/* a chord. They watch where you point, and singing louder is just        */
/* pointing higher, like a conductor. The sound is off until you ask.     */
/* ------------------------------------------------------------------ */

type Singer = { name: string; what: string; line: string; note: number; skin: string; shade: string; rx: number; ry: number; hair: ReactNode; back?: ReactNode; extra?: ReactNode; under?: ReactNode };
const INK = "#2a1016";
const SINGERS: Singer[] = [
  {
    name: "Berta", what: "drives the 14 bus", note: 349.23, skin: "#f0bf9c", shade: "#dd9c78", rx: 60, ry: 72,
    line: "I mimed for the first month and nobody minded. In week five something came out, and it was in tune.",
    back: <path d="M44 120C30 40 78 18 112 20C150 20 192 44 176 122C190 168 170 196 160 200H60C44 190 32 168 44 120Z" fill="#c8542a" />,
    hair: <path d="M50 104C48 52 84 38 118 40C98 60 78 76 50 104ZM118 40C150 42 172 62 170 104C158 80 138 60 118 40Z" fill="#c8542a" />,
  },
  {
    name: "Anselmo", what: "71, retired", note: 87.31, skin: "#e8b08a", shade: "#d08f66", rx: 58, ry: 74,
    line: "The doctor told me to take up something for my lungs. He meant swimming. He comes to the concerts now.",
    hair: <path d="M50 96C40 88 40 72 50 66C54 74 54 84 54 96ZM170 96C180 88 180 72 170 66C166 74 166 84 166 96Z" fill="#f4ece4" />,
    under: <path d="M54 128C56 192 84 214 110 214C136 214 164 192 166 128C156 150 140 146 110 146C80 146 64 150 54 128Z" fill="#f4ece4" />,
    extra: <path d="M82 146C92 136 104 138 110 144C116 138 128 136 138 146C128 152 118 152 110 149C102 152 92 152 82 146Z" fill="#fffaf4" />,
  },
  {
    name: "Noor", what: "came with her sister", note: 523.25, skin: "#c98a5e", shade: "#ab6c42", rx: 54, ry: 68,
    line: "I only came to drop my sister off. I’ve got the solo at Easter.",
    back: <path d="M110 24C166 24 184 74 180 130C180 190 172 226 190 262H30C48 226 40 190 40 130C36 74 54 24 110 24Z" fill="#1f8a86" />,
    hair: <path d="M110 34C64 34 48 74 54 124C60 84 80 60 110 60C140 60 160 84 166 124C172 74 156 34 110 34Z" fill="#26a29d" />,
  },
  {
    name: "Paco", what: "baker", note: 130.81, skin: "#f2c6a4", shade: "#e09a78", rx: 68, ry: 66,
    line: "I was asked to leave the school choir in 1983. I’ve sent them a ticket.",
    hair: <path d="M44 92C42 50 74 40 110 40C146 40 178 50 176 92C166 70 152 62 110 62C68 62 54 70 44 92Z" fill="#33201c" />,
    extra: <path d="M72 146C84 132 102 134 110 142C118 134 136 132 148 146C140 156 122 152 110 148C98 152 80 156 72 146Z" fill="#33201c" />,
  },
  {
    name: "Lidia", what: "three children", note: 440, skin: "#8a5636", shade: "#6d3f24", rx: 57, ry: 70,
    line: "Two hours on a Tuesday when nobody asks me where anything is.",
    back: <path d="M110 4C176 2 204 50 192 104C200 142 176 162 160 160H60C44 162 20 142 28 104C16 50 44 6 110 4Z" fill="#24120f" />,
    hair: <path d="M54 92C58 58 84 46 110 46C136 46 162 58 166 92C150 72 130 66 110 66C90 66 70 72 54 92Z" fill="#24120f" />,
    extra: <><circle cx="50" cy="146" r="9" fill="#ffc93c" /><circle cx="170" cy="146" r="9" fill="#ffc93c" /></>,
  },
  {
    name: "Tomé", what: "electrician", note: 174.61, skin: "#e5a882", shade: "#cc875e", rx: 55, ry: 78,
    line: "I can’t read music. It turns out you can stand next to somebody who can.",
    hair: <path d="M54 96C44 44 78 22 118 28C160 24 176 58 166 98C162 78 156 66 146 62C120 72 84 66 70 58C60 68 56 80 54 96Z" fill="#7a4a22" />,
    under: <path d="M55 130C58 186 86 206 110 206C134 206 162 186 165 130C160 156 146 170 110 172C74 170 60 156 55 130Z" fill="#7a4a22" opacity=".55" />,
  },
  {
    name: "Greta", what: "sings flat", note: 261.63, skin: "#f6d2b8", shade: "#e6a78c", rx: 60, ry: 64,
    line: "I sing flat. There are three of us who do, so they wrote us our own line.",
    back: <path d="M46 60C30 60 26 82 44 96C38 130 42 164 52 178H168C178 164 182 130 176 96C194 82 190 60 174 60C160 26 60 26 46 60Z" fill="#f1d26a" />,
    hair: <path d="M48 104C46 60 74 44 110 44C146 44 174 60 172 104H160C158 84 152 78 144 76H76C68 78 62 84 60 104Z" fill="#f1d26a" />,
    extra: (
      <g fill="none" stroke={INK} strokeWidth="5">
        <circle cx="83" cy="110" r="21" />
        <circle cx="137" cy="110" r="21" />
        <path d="M104 108Q110 104 116 108" />
      </g>
    ),
  },
  {
    name: "Ifé", what: "nurse", note: 392, skin: "#6b3f28", shade: "#4f2b18", rx: 55, ry: 70,
    line: "I cried in the car after the first week. Good crying. I’d recommend it to anyone.",
    back: <path d="M74 40C60 18 78-2 98 8C106-8 134-6 136 12C158 8 164 32 148 44Z" fill="#160b0a" />,
    hair: <path d="M54 98C52 56 78 40 110 40C142 40 168 56 166 98C156 70 136 58 110 58C84 58 64 70 54 98Z" fill="#160b0a" />,
    extra: <path d="M66 50C86 36 134 36 154 50L150 62C132 50 88 50 70 62Z" fill="#ff7a59" />,
  },
  {
    name: "Bruno", what: "very shy", note: 220, skin: "#efbd98", shade: "#d99871", rx: 62, ry: 70,
    line: "I hid behind Paco until Christmas. Then he had a cold, and there I was.",
    back: <path d="M42 110C30 60 60 26 110 26C160 26 190 60 178 110Z" fill="#4a5a2c" />,
    hair: <><path d="M40 88C40 46 72 28 110 28C148 28 180 46 180 88Z" fill="#6b8238" /><rect x="36" y="80" width="148" height="18" rx="9" fill="#4a5a2c" /><circle cx="110" cy="22" r="13" fill="#f4ece4" /></>,
  },
];
const N = SINGERS.length;
/** Back row of four, front row of five; on a phone, three rows of three. */
const WIDE = [[20, 1], [40, 1], [60, 1], [80, 1], [10, 0], [30, 0], [50, 0], [70, 0], [90, 0]];
const TALL = [[18, 2], [50, 2], [82, 2], [18, 1], [50, 1], [82, 1], [18, 0], [50, 0], [82, 0]];

/** An "ah", more or less: a buzz with the three peaks a throat puts on it. */
function voice(ac: AudioContext, out: AudioNode, hz: number) {
  const o = ac.createOscillator();
  const g = ac.createGain();
  const wob = ac.createOscillator();
  const deep = ac.createGain();
  o.type = "sawtooth";
  o.frequency.value = hz;
  wob.frequency.value = 4.8 + Math.random();
  deep.gain.value = hz * 0.007;
  wob.connect(deep).connect(o.frequency);
  g.gain.value = 0;
  const high = hz > 240;
  for (const [f, q, v] of high ? [[850, 9, 1], [1220, 11, 0.6], [2810, 12, 0.22]] : [[700, 8, 1], [1080, 10, 0.55], [2450, 12, 0.2]]) {
    const b = ac.createBiquadFilter();
    const bg = ac.createGain();
    b.type = "bandpass";
    b.frequency.value = f;
    b.Q.value = q;
    bg.gain.value = v;
    o.connect(b).connect(bg).connect(g);
  }
  g.connect(out);
  o.start();
  wob.start();
  return g;
}

export function ChoirDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audio = useRef<{ ac: AudioContext; out: GainNode; voices: GainNode[] } | null>(null);
  const [on, setOn] = useState<boolean[]>(() => Array(N).fill(false));
  const [last, setLast] = useState(-1);
  const [loud, setLoud] = useState(false);
  const [saved, setSaved] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    on: Array(N).fill(false) as boolean[],
    loud: false,
    vol: 0.7,
    left: 12,
    t: 0,
    at: null as null | { x: number; y: number },
    parts: [] as { head: Element | null; eyes: Element | null; lids: Element | null; mouth: Element | null; brows: Element | null; body: Element | null; x: number; y: number; k: number }[],
    s: SINGERS.map(() => ({ open: { x: 0, v: 0 } as Spring, tilt: { x: 0, v: 0 } as Spring, ex: { x: 0, v: 0 } as Spring, ey: { x: 0, v: 0 } as Spring, blink: 0 })),
  });

  const pose = (dt: number) => {
    const c = st.current;
    c.t += dt;
    let busy = false;
    const singing = c.on.some(Boolean);
    const lead = c.on.lastIndexOf(true);
    c.parts.forEach((p, i) => {
      const q = c.s[i];
      const sing = c.on[i];
      // They look at whoever's pointing, or failing that at whoever's singing.
      const to = c.at ?? (singing && lead !== i && c.parts[lead] ? { x: c.parts[lead].x, y: c.parts[lead].y } : null);
      const dx = to ? clamp((to.x - p.x) / (c.w * 0.3), -1, 1) : 0;
      const dy = to ? clamp((to.y - p.y) / (c.h * 0.4), -1, 1) : 0.15;
      const beat = Math.sin(c.t * 2.1 + i * 0.4);
      const wide = sing ? (0.62 + 0.3 * c.vol + 0.08 * Math.sin(c.t * 31 + i)) : 0;
      spring(q.open, wide, sing ? 240 : 170, sing ? 19 : 22, dt);
      spring(q.tilt, dx * 5 + (sing ? beat * 4.5 : 0), 60, 9, dt);
      spring(q.ex, dx, 190, 24, dt);
      spring(q.ey, dy, 190, 24, dt);
      q.blink = Math.max(0, q.blink - dt * 7);
      if (Math.random() < dt * 0.22) q.blink = 1;
      const o = Math.max(0, q.open.x);
      p.head?.setAttribute("transform", `rotate(${q.tilt.x.toFixed(2)} 110 206) translate(0 ${(-o * 7).toFixed(2)})`);
      p.body?.setAttribute("transform", `translate(${(q.tilt.x * 0.4).toFixed(2)} ${(-o * 3).toFixed(2)})`);
      p.eyes?.setAttribute("transform", `translate(${(q.ex.x * 6).toFixed(2)} ${(q.ey.x * 5).toFixed(2)})`);
      // Eyes shut on the good notes.
      const shut = Math.max(q.blink > 0 ? 1 - Math.abs(q.blink * 2 - 1) : 0, clamp((o - 0.72) * 5));
      p.lids?.setAttribute("transform", `translate(0 95) scale(1 ${shut.toFixed(3)})`);
      p.brows?.setAttribute("transform", `translate(0 ${(-o * 11).toFixed(2)})`);
      const m = p.mouth;
      if (m) {
        m.children[0].setAttribute("ry", (1.5 + o * 25).toFixed(1));
        m.children[0].setAttribute("rx", mix(20, 15.5, clamp(o)).toFixed(1));
        m.children[1].setAttribute("opacity", o > 0.24 ? "1" : "0");
        m.children[2].setAttribute("opacity", o > 0.3 ? "1" : "0");
        m.children[2].setAttribute("cy", (6 + o * 14).toFixed(1));
        m.children[3].setAttribute("opacity", o > 0.12 ? "0" : "1");
      }
      if (sing || o > 0.004 || q.blink > 0 || Math.abs(q.tilt.v) > 0.05 || Math.abs(q.ex.v) > 0.01) busy = true;
    });

    // What's coming out of them: a ribbon each, wound tighter the higher they sing.
    const g = canvasRef.current?.getContext("2d");
    if (g) {
      g.setTransform(c.k, 0, 0, c.k, 0, 0);
      g.clearRect(0, 0, c.w, c.h);
      g.lineCap = "round";
      c.parts.forEach((p, i) => {
        const o = c.s[i].open.x;
        if (o < 0.03) return;
        const hz = SINGERS[i].note;
        const long = Math.min(p.y - 8, c.h * 0.62) * clamp(o * 1.5);
        const wind = 0.012 + (Math.log2(hz / 87) / 2.6) * 0.038;
        const fat = (9 - Math.log2(hz / 87) * 2.3) * p.k * 1.5;
        g.strokeStyle = SINGERS[i].note > 300 ? "#ffd45e" : SINGERS[i].note > 150 ? "#ff9d7a" : "#ffe9d6";
        const steps = 46;
        for (let n = 0; n < steps; n++) {
          const pt = (m: number) => {
            const d = (m / steps) * long;
            const sway = (10 + d * 0.11) * p.k * 2 * (0.5 + c.vol * 0.7);
            return [p.x + Math.sin(d * wind - c.t * 7.5) * Math.min(1, d / 40) * sway + d * 0.06 * Math.sin(i * 2.1), p.y - d];
          };
          const [x1, y1] = pt(n);
          const [x2, y2] = pt(n + 1);
          g.globalAlpha = clamp(1.15 - n / steps) * 0.9 * clamp(o * 2);
          g.lineWidth = Math.max(0.6, fat * (1 - n / steps) * o * 1.3);
          g.beginPath();
          g.moveTo(x1, y1);
          g.lineTo(x2, y2);
          g.stroke();
        }
      });
      g.globalAlpha = 1;
    }
    return busy;
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.parts.length) return false;
    const want = c.at ? clamp(1.15 - c.at.y / c.h, 0.25, 1) : 0.7;
    c.vol += (want - c.vol) * (1 - Math.exp(-dt * 8));
    const a = audio.current;
    if (a) a.out.gain.setTargetAtTime(c.loud ? 0.1 + c.vol * 0.42 : 0, a.ac.currentTime, 0.06);
    c.left -= dt;
    // They'll hold it for as long as you're there, but a small card gets its breath back.
    return pose(dt) && (full || c.left > 0);
  });

  const settle = () => {
    const c = st.current;
    c.s.forEach((q, i) => {
      q.open = { x: c.on[i] ? 0.7 : 0, v: 0 };
      q.tilt = { x: 0, v: 0 };
      q.blink = 0;
    });
    pose(0.0001);
  };

  const measure = () => {
    const c = st.current;
    const f = frameRef.current;
    if (!f) return;
    c.parts = Array.from(f.querySelectorAll<HTMLElement>("[data-singer]"), (b) => {
      const svg = b.querySelector("svg");
      const q = (n: string) => b.querySelector(`[data-p="${n}"]`);
      const k = (svg?.clientWidth || b.offsetWidth) / 220;
      const host = b.offsetParent as HTMLElement | null;
      return { head: q("head"), eyes: q("eyes"), lids: q("lids"), mouth: q("mouth"), brows: q("brows"), body: q("body"), k, x: (host?.offsetLeft ?? 0) + b.offsetLeft + 110 * k, y: (host?.offsetTop ?? 0) + b.offsetTop + 160 * k };
    });
  };
  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    c.k = dprFor(w, h, 1.8e6);
    const cv = canvasRef.current;
    if (cv) {
      cv.width = Math.round(w * c.k);
      cv.height = Math.round(h * c.k);
    }
    measure();
    settle();
    wake();
  });
  useEffect(
    () => () => {
      audio.current?.ac.close();
      audio.current = null;
    },
    [],
  );

  const tune = () => {
    const a = audio.current;
    if (!a) return;
    st.current.on.forEach((v, i) => a.voices[i].gain.setTargetAtTime(v ? 0.24 : 0, a.ac.currentTime, v ? 0.09 : 0.16));
  };

  const press = (i: number) => {
    const c = st.current;
    const next = c.on.map((v, k) => (k === i ? !v : v));
    c.on = next;
    c.left = 12;
    setOn(next);
    setLast(next[i] ? i : next.lastIndexOf(true));
    setSaved(false);
    tune();
    if (still()) settle();
    else wake();
  };
  const all = (v: boolean) => {
    const c = st.current;
    c.on = Array(N).fill(v);
    c.left = 12;
    setOn([...c.on]);
    if (!v) setLast(-1);
    tune();
    if (still()) settle();
    else wake();
  };

  const sound = () => {
    const v = !loud;
    setLoud(v);
    st.current.loud = v;
    if (v && !audio.current) {
      const ac = new AudioContext();
      const out = ac.createGain();
      out.gain.value = 0;
      const echo = ac.createDelay(1);
      const back = ac.createGain();
      echo.delayTime.value = 0.11;
      back.gain.value = 0.34;
      out.connect(ac.destination);
      out.connect(echo).connect(back).connect(echo);
      echo.connect(ac.destination);
      audio.current = { ac, out, voices: SINGERS.map((x) => voice(ac, out, x.note)) };
      tune();
    }
    if (v) {
      audio.current?.ac.resume();
      if (!st.current.on.some(Boolean)) press(6);
    }
    audio.current?.out.gain.setTargetAtTime(v ? 0.35 : 0, audio.current.ac.currentTime, 0.05);
    wake();
  };

  useReset(playKey, () => {
    all(false);
    setSaved(false);
    st.current.at = null;
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    const at = (i: number) => f.querySelector(`[data-singer="${i}"] [data-p="mouth"]`);
    await g.wait(600);
    await g.move(at(6), 900);
    await g.click();
    await g.wait(2100);
    await g.move(at(1), 700);
    await g.click();
    await g.wait(1900);
    for (const i of [4, 7, 2, 0]) {
      await g.move(at(i), 380);
      await g.click();
      await g.wait(180);
    }
    await g.wait(700);
    await g.move(f.querySelector("[data-all]"), 700);
    await g.click();
    await g.move([0.6, 0.12], 900);
    await g.wait(700);
    await g.move([0.6, 0.7], 900);
    await g.move([0.55, 0.1], 800);
    await g.wait(900);
  });

  const many = on.filter(Boolean).length;
  const who = last >= 0 ? SINGERS[last] : null;

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.ch)}
      onPointerMove={(e) => {
        const f = frameRef.current;
        if (!f || still()) return;
        st.current.at = localPoint(f, e.clientX, e.clientY);
        wake();
      }}
      onPointerLeave={() => {
        st.current.at = null;
        wake();
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className={s.words}>
        <p className={s.brand}>
          <b>Boca Abierta</b> <span>A choir for people who can’t sing</span>
        </p>
        <div key={many === N ? "all" : last} className={s.say} aria-live="polite">
          {many === N ? (
            <>
              <h3>That’s an F major.</h3>
              <p>Nine people who couldn’t. Tuesdays at eight, and there’s a chair for you.</p>
            </>
          ) : who ? (
            <blockquote>
              <h3>{who.line}</h3>
              <p>
                <b>{who.name}</b>, {who.what}
                {many > 1 && ` (and ${many - 1} more)`}
              </p>
            </blockquote>
          ) : (
            <>
              <h3>None of them could sing.</h3>
              <p>Press one. Then press a few more. Point higher and they’re louder.</p>
            </>
          )}
        </div>
      </div>

      <div className={s.stage}>
        {SINGERS.map((x, i) => (
          <button
            key={x.name}
            type="button"
            data-singer={i}
            aria-pressed={on[i]}
            aria-label={`${x.name}, ${x.what}`}
            className={s.singer}
            style={{ "--x": WIDE[i][0], "--row": WIDE[i][1], "--px": TALL[i][0], "--prow": TALL[i][1] } as CSSProperties}
            onClick={() => press(i)}
          >
            <svg viewBox="0 0 220 330" aria-hidden="true">
              <g data-p="body">
                <path d="M2 336C4 252 58 226 110 226C162 226 216 252 218 336Z" fill="#f6b62c" />
                <path d="M84 230L110 262L136 230C128 226 92 226 84 230Z" fill="#fff3df" />
                <path d="M110 262V336" stroke="#d6921a" strokeWidth="4" />
              </g>
              <g data-p="head">
                {x.back}
                <path d="M88 170H132V226C132 244 88 244 88 226Z" fill={x.shade} />
                <ellipse cx={110 - x.rx} cy="122" rx="11" ry="16" fill={x.shade} />
                <ellipse cx={110 + x.rx} cy="122" rx="11" ry="16" fill={x.shade} />
                <ellipse cx="110" cy="122" rx={x.rx} ry={x.ry} fill={x.skin} />
                <circle cx={110 - x.rx * 0.6} cy="146" r="12" fill={x.shade} opacity=".55" />
                <circle cx={110 + x.rx * 0.6} cy="146" r="12" fill={x.shade} opacity=".55" />
                {x.under}
                <ellipse cx="83" cy="110" rx="13" ry="14" fill="#fff" />
                <ellipse cx="137" cy="110" rx="13" ry="14" fill="#fff" />
                <g data-p="eyes" fill={INK}>
                  <circle cx="83" cy="110" r="7" />
                  <circle cx="137" cy="110" r="7" />
                </g>
                <g data-p="lids" transform="translate(0 95) scale(1 0)">
                  <path d="M68 0H98V31C90 36 76 36 68 31ZM122 0H152V31C144 36 130 36 122 31Z" fill={x.skin} />
                  <path d="M70 26Q83 35 96 26M124 26Q137 35 150 26" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
                </g>
                <path data-p="brows" d="M70 88Q82 80 95 87M125 87Q138 80 150 88" fill="none" stroke={i === 1 ? "#f4ece4" : INK} strokeWidth="6" strokeLinecap="round" />
                <path d="M106 118C102 130 102 136 113 135" fill="none" stroke={x.shade} strokeWidth="5" strokeLinecap="round" />
                {x.hair}
                {x.extra}
                <g data-p="mouth" transform="translate(110 162)">
                  <ellipse rx="20" ry="1.5" fill={INK} />
                  <path d="M-11-11Q0-18 11-11L9-6Q0-11-9-6Z" fill="#fff" opacity="0" />
                  <ellipse cx="0" cy="8" rx="9" ry="6" fill="#e0566a" opacity="0" />
                  <path d="M-19-3Q0 11 19-3" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
                </g>
              </g>
              <path d="M34 306L110 322L186 306V344H34Z" fill="#4c0d1b" />
              <path d="M110 322V344" stroke="#7d1c31" strokeWidth="4" />
            </svg>
          </button>
        ))}
      </div>

      <div className={s.acts}>
        <button type="button" data-all onClick={() => all(many < N)}>
          {many === N ? "Shh" : "Everybody"}
        </button>
        <button type="button" aria-pressed={loud} onClick={sound}>
          Sound {loud ? "on" : "off"}
        </button>
        {many === N && (
          <button type="button" className={s.go} onClick={() => setSaved(true)}>
            {saved ? "Tuesday, then" : "Save me a chair"}
          </button>
        )}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
