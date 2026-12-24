"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { mix, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { plumage, quill, type Feather } from "./parrot";
import s from "./parrot.module.css";

/* ------------------------------------------------------------------ */
/* Q2. The parrot at the ticket window. A frequently asked question is   */
/* one that's been said so often that the bird knows it. Ask, and he     */
/* repeats it back in your voice, then gives you the answer in his.      */
/* You can also stroke him, which isn't information, but you'll stay.     */
/* ------------------------------------------------------------------ */

const ASKED = [
  { q: "When’s the last boat back?", a: "Seven! Seven! Miss it and it’s the bench.", more: "19:00 every day, 21:30 on Saturdays in summer. We count everyone back on, so if you’re late we’ll have noticed." },
  { q: "Can I bring the dog?", a: "Bring the dog! Leave the cat!", more: "Dogs go free, on a lead, and there’s a bowl by the stairs. The parrot isn’t consulted about cats." },
  { q: "Do I have to book?", a: "August! Book in August!", more: "In July and August, yes. The rest of the year, turn up ten minutes before and there’ll be room." },
  { q: "Will I be sick?", a: "Sit outside! Look at the island!", more: "It’s twenty-five minutes and mostly flat. Outside, facing forwards, eyes on the island. It works on nearly everyone." },
  { q: "Where’s the toilet?", a: "Behind you! Behind you!", more: "Behind you, past the ice-cream freezer. There’s one on the boat too, but you’ll wish you’d gone here." },
];

export function ParrotDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pick, setPick] = useState(-1);
  const [said, setSaid] = useState(0);
  const [loud, setLoud] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    t: 0,
    left: 14,
    /** The bird's own scale and where his feet are. */
    z: 1,
    x: 0,
    y: 0,
    birds: [] as Feather[],
    beak: { x: 0, v: 0 } as Spring,
    head: { x: 0, v: 0 } as Spring,
    bob: { x: 0, v: 0 } as Spring,
    lean: { x: 0, v: 0 } as Spring,
    puff: { x: 0, v: 0 } as Spring,
    eye: { x: 0, y: 0 },
    look: null as null | { x: number; y: number },
    tiltTo: 0,
    blink: 0,
    /** What he's part-way through saying. */
    line: "",
    at: 0,
    wait: 0,
    loud: false,
    lastCh: 0,
    last: null as null | { x: number; y: number },
  });

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.birds.length) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    // Perch: a brass rail with the paint worn off where he sits.
    const py = c.y;
    g.fillStyle = "rgb(4 60 62 / 0.4)";
    g.fillRect(0, py + 16 * c.z, c.w, 9 * c.z);
    const bar = g.createLinearGradient(0, py - 11 * c.z, 0, py + 13 * c.z);
    ["#fbe3a0", "#d9a63e", "#8a5a16", "#c08a2c"].forEach((v, i) => bar.addColorStop(i / 3, v));
    g.fillStyle = bar;
    g.fillRect(0, py - 10 * c.z, c.w, 22 * c.z);

    const z = c.z;
    const breathe = still() ? 0 : Math.sin(c.t * 1.7) * 0.006;
    g.save();
    g.translate(c.x, py);
    g.scale(z, z);
    g.rotate(c.lean.x);
    g.translate(-198, -520 + c.bob.x);
    const puff = 1 + clamp(c.puff.x, -0.2, 1.4) * 0.16 + breathe;
    const lay = (part: number) => {
      for (const f of c.birds) {
        if (f.part !== part) continue;
        quill(g, f, f.s.x + (puff - 1) * 1.6 * Math.sign(190 - f.x) * (part === 1 || part === 3 ? 1 : 0.25));
      }
    };
    // Tail goes behind the rail, or behind the counter on a phone, where the words are.
    if (c.w > c.h) lay(0);
    g.save();
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.beginPath();
    g.rect(c.x - 80 * z, py - 10 * z, 170 * z, 22 * z);
    g.fillStyle = bar;
    g.fill();
    g.restore();
    // Body under the feathers, so no gaps show.
    g.fillStyle = "#a81518";
    g.beginPath();
    g.ellipse(182, 372, 92 * puff, 150, 0.06, 0, 7);
    g.fill();
    lay(1);
    g.fillStyle = "#0d55ad";
    g.beginPath();
    g.ellipse(262, 372, 40, 86, -0.18, 0, 7);
    g.fill();
    lay(2);
    // Feet, hooked over the rail.
    for (const x of [150, 214]) {
      for (const u of [-15, 0, 15]) {
        const tilt = u * 0.5;
        g.fillStyle = "#3c3942";
        g.beginPath();
        g.moveTo(x + u * 0.5 - 8, 496);
        g.bezierCurveTo(x + u - 9, 506, x + u - 8 + tilt, 524, x + u - 5 + tilt, 536);
        g.lineTo(x + u + 5 + tilt, 536);
        g.bezierCurveTo(x + u + 8 + tilt, 524, x + u + 9, 506, x + u * 0.5 + 8, 496);
        g.fill();
        g.strokeStyle = "#6d6974";
        g.lineWidth = 2;
        for (const y of [508, 515, 522]) {
          g.beginPath();
          g.moveTo(x + u - 5 + tilt * 0.5, y);
          g.lineTo(x + u + 5 + tilt * 0.5, y);
          g.stroke();
        }
        g.fillStyle = "#17151b";
        g.beginPath();
        g.moveTo(x + u - 5 + tilt, 535);
        g.quadraticCurveTo(x + u - 3 + tilt, 550, x + u + 2 + tilt, 556);
        g.quadraticCurveTo(x + u + 7 + tilt, 546, x + u + 5 + tilt, 535);
        g.fill();
      }
    }
    // Head turns on the neck, with the face going along with it.
    g.save();
    g.translate(184, 246);
    g.rotate(c.head.x);
    g.translate(-184, -246);
    g.fillStyle = "#c91a1d";
    g.beginPath();
    g.ellipse(184, 180, 76 * puff, 92 * puff, 0, 0, 7);
    g.fill();
    lay(3);
    // The crown, smooth.
    g.fillStyle = "#e5281e";
    g.beginPath();
    g.ellipse(180, 134, 64, 52, 0, Math.PI, 0);
    g.fill();
    // Bare white cheek with its lines of tiny feathers.
    g.fillStyle = "#fff8f0";
    g.beginPath();
    g.moveTo(92, 120);
    g.bezierCurveTo(116, 88, 180, 92, 198, 130);
    g.bezierCurveTo(212, 172, 176, 216, 132, 214);
    g.bezierCurveTo(104, 210, 92, 170, 92, 120);
    g.fill();
    g.strokeStyle = "#d8463a";
    g.lineWidth = 2.6;
    g.lineCap = "round";
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 6; i++) {
        const x = 126 + i * 11 + r * 2;
        const y = 158 + r * 13 + Math.sin(i * 0.9) * 3;
        if (Math.hypot((x - 150) / 52, (y - 160) / 52) > 0.94) continue;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 6, y - 2);
        g.stroke();
      }
    // Eye: pale ring, and a pupil that shrinks when he's excited.
    const open = 1 - c.blink;
    g.fillStyle = "#ffe07a";
    g.beginPath();
    g.ellipse(148, 134, 17, 17 * Math.max(0.08, open), 0, 0, 7);
    g.fill();
    g.strokeStyle = "#3a2a2a";
    g.lineWidth = 2.5;
    g.stroke();
    if (open > 0.3) {
      const keen = clamp(c.puff.x);
      g.fillStyle = "#120b12";
      g.beginPath();
      g.arc(148 + c.eye.x * 6, 134 + c.eye.y * 6, mix(9.5, 5.4, keen), 0, 7);
      g.fill();
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(145 + c.eye.x * 6, 130 + c.eye.y * 6, 3, 0, 7);
      g.fill();
    }
    // The beak. Top half hardly moves; the bottom does the talking.
    const b = clamp(c.beak.x, -0.05, 1.15);
    g.save();
    g.translate(108, 178);
    g.rotate(-b * 0.5);
    g.translate(-108, -178);
    g.fillStyle = "#26222b";
    g.beginPath();
    g.moveTo(112, 172);
    g.bezierCurveTo(84, 182, 66, 206, 74, 232);
    g.bezierCurveTo(98, 236, 124, 218, 128, 190);
    g.closePath();
    g.fill();
    g.fillStyle = "#6b5560";
    g.beginPath();
    g.ellipse(94, 196, 20, 8, -0.5, 0, 7);
    if (b > 0.12) g.fill();
    g.restore();
    g.save();
    g.translate(110, 130);
    g.rotate(b * 0.13);
    g.translate(-110, -130);
    const horn = g.createLinearGradient(40, 90, 110, 220);
    horn.addColorStop(0, "#fff6e4");
    horn.addColorStop(0.62, "#eccfa6");
    horn.addColorStop(1, "#2b2229");
    g.fillStyle = horn;
    g.beginPath();
    g.moveTo(122, 96);
    g.bezierCurveTo(70, 84, 26, 124, 34, 178);
    g.bezierCurveTo(37, 206, 46, 226, 58, 238);
    g.bezierCurveTo(62, 208, 78, 190, 122, 184);
    g.bezierCurveTo(132, 160, 132, 120, 122, 96);
    g.fill();
    g.strokeStyle = "rgb(70 40 30 / 0.45)";
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = "#4b3830";
    g.beginPath();
    g.ellipse(106, 110, 5, 3.4, 0.4, 0, 7);
    g.fill();
    g.fillStyle = "rgb(255 255 255 / 0.6)";
    g.beginPath();
    g.ellipse(66, 124, 7, 20, 0.62, 0, 7);
    g.fill();
    g.restore();
    g.restore();
    g.restore();
  };

  /** Not a recording: two reedy tones and a wobble, one squawk a syllable. */
  const squawk = (high: boolean) => {
    const ac = audio.current;
    if (!ac || !st.current.loud) return;
    const now = ac.currentTime;
    const o = ac.createOscillator();
    const m = ac.createOscillator();
    const mg = ac.createGain();
    const f = ac.createBiquadFilter();
    const g = ac.createGain();
    o.type = "sawtooth";
    m.type = "square";
    const hz = (high ? 760 : 560) * (0.86 + Math.random() * 0.34);
    o.frequency.setValueAtTime(hz * 1.3, now);
    o.frequency.exponentialRampToValueAtTime(hz * 0.82, now + 0.09);
    m.frequency.value = 74;
    mg.gain.value = hz * 0.3;
    m.connect(mg).connect(o.frequency);
    f.type = "bandpass";
    f.frequency.value = 1750;
    f.Q.value = 1.6;
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    o.connect(f).connect(g).connect(ac.destination);
    o.start(now);
    m.start(now);
    o.stop(now + 0.14);
    m.stop(now + 0.14);
  };

  const ruffle = (force: number) => {
    const c = st.current;
    c.birds.forEach((f, i) => (f.s.v += (((i * 37) % 17) / 17 - 0.5) * force));
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.birds.length) return false;
    c.t += dt;
    c.left -= dt;
    // Saying it: a letter at a time, mouth open on the vowels.
    let mouth = 0;
    if (c.line && c.at < c.line.length) {
      if (c.wait > 0) c.wait -= dt;
      else {
        const was = Math.floor(c.at);
        c.at = Math.min(c.line.length, c.at + dt * 19);
        const now = Math.floor(c.at);
        if (now !== was) {
          setSaid(now);
          const ch = c.line[now - 1] ?? "";
          if (/[aeiou]/i.test(ch) && c.t - c.lastCh > 0.1) {
            c.lastCh = c.t;
            c.beak.v += 23;
            c.bob.v -= 60;
            c.head.v += (now % 2 ? 1 : -1) * 0.5;
            squawk(ch === ch.toUpperCase());
          }
          if (/[!?]/.test(ch)) {
            c.wait = 0.32;
            c.puff.v += 5;
            ruffle(5);
          }
        }
      }
      mouth = 0.1;
    }
    spring(c.beak, mouth, 330, 21, dt);
    spring(c.bob, 0, 170, 12, dt);
    spring(c.puff, 0, 34, 7, dt);
    const p = c.look;
    const hx = c.x - 30 * c.z;
    const hy = c.y - 380 * c.z;
    const tx = p ? clamp((p.x - hx) / (c.w * 0.4), -1, 1) : 0;
    const ty = p ? clamp((p.y - hy) / (c.h * 0.5), -1, 1) : 0;
    c.eye.x += (tx - c.eye.x) * (1 - Math.exp(-dt * 12));
    c.eye.y += (ty - c.eye.y) * (1 - Math.exp(-dt * 12));
    // Birds look at things with their head on one side.
    spring(c.head, c.tiltTo + ty * -0.12 + tx * 0.09, 70, 9.5, dt);
    spring(c.lean, tx * -0.03, 40, 9, dt);
    c.blink = Math.max(0, c.blink - dt * 7);
    if (!still() && Math.random() < dt * 0.3) c.blink = 1;
    let moving = false;
    for (const f of c.birds) {
      if (!f.s.x && !f.s.v) continue;
      spring(f.s, 0, 150, 7, dt);
      if (Math.abs(f.s.x) < 0.002 && Math.abs(f.s.v) < 0.02) f.s = { x: 0, v: 0 };
      else moving = true;
    }
    draw();
    const talking = c.at < c.line.length;
    return talking || moving || !settled(c.beak, 0, 0.01) || c.blink > 0 || (!still() && (full || c.left > 0));
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h);
    const up = w < h;
    const low = !up && h < 430;
    if (!c.birds.length) c.birds = plumage();
    c.z = up ? Math.min((h * 0.44) / 440, (w * 0.62) / 300) : (h * (low ? 0.78 : 0.76)) / 440;
    c.x = up ? w * 0.6 : w * 0.77;
    c.y = up ? h * 0.545 : h * (low ? 0.86 : 0.83);
    frameRef.current?.style.setProperty("--rail", `${c.y}px`);
    draw();
    wake();
  });
  useEffect(
    () => () => {
      audio.current?.close();
      audio.current = null;
    },
    [],
  );

  const ask = (i: number) => {
    const c = st.current;
    const line = ASKED[i].a;
    c.line = line;
    c.at = still() ? line.length : 0;
    c.wait = 0.55;
    c.left = 14;
    // First he thinks about it.
    c.tiltTo = i % 2 ? 0.17 : -0.2;
    c.puff.v += 3;
    ruffle(3);
    window.setTimeout(() => {
      st.current.tiltTo = 0;
    }, 480);
    setPick(i);
    setSaid(still() ? line.length : 0);
    wake();
  };

  const sound = () => {
    const v = !loud;
    setLoud(v);
    st.current.loud = v;
    if (v) {
      audio.current ??= new AudioContext();
      audio.current.resume();
      if (pick >= 0) ask(pick);
      else squawk(true);
    }
  };

  useReset(playKey, () => {
    const c = st.current;
    c.line = "";
    c.at = 0;
    c.look = null;
    c.left = 14;
    setPick(-1);
    setSaid(0);
    wake();
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1000);
    for (const [i, hold] of [[0, 4300], [1, 3800]]) {
      await g.move(f.querySelector(`[data-ask="${i}"]`), 800);
      await g.click();
      await g.wait(hold);
    }
    const c = st.current;
    const body = (x: number, y: number): [number, number] => [(c.x + (x - 198) * c.z) / c.w, (c.y + (y - 520) * c.z) / c.h];
    await g.move(body(120, 260), 800);
    for (const [x, y] of [[230, 330], [130, 380], [250, 420], [140, 300]]) await g.move(body(x, y), 420);
    await g.wait(500);
    await g.move(f.querySelector('[data-ask="4"]'), 900);
    await g.click();
  });

  const w = pick >= 0 ? ASKED[pick] : null;
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.pt)}
      onPointerMove={(e) => {
        const c = st.current;
        const f = frameRef.current;
        if (!f || still()) return;
        const p = localPoint(f, e.clientX, e.clientY);
        const l = c.last ?? p;
        c.last = p;
        c.look = p;
        // Stroke him and the feathers go with you.
        const bx = (p.x - c.x) / c.z + 198;
        const by = (p.y - c.y) / c.z + 520;
        const push = clamp((p.x - l.x) / c.z, -26, 26);
        const down = clamp((p.y - l.y) / c.z, -26, 26);
        if (bx > 60 && bx < 340 && by > 80 && by < 800) {
          c.birds.forEach((q) => {
            const d = Math.hypot(q.x - bx, q.y + q.l * 0.5 - by);
            if (d < 62) q.s.v += (-push + (down < 0 ? down * Math.sign(q.x - bx) : 0)) * 0.34 * (1 - d / 62);
          });
          if (Math.abs(push) + Math.abs(down) > 6 && by < 480) c.puff.v += 0.4;
        }
        c.left = 14;
        wake();
      }}
      onPointerLeave={() => {
        st.current.look = null;
        wake();
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <p className={s.brand}>
        <b>Lanchas Pardela</b> <span>boats to the island</span>
      </p>
      <div className={s.say}>
        {w ? (
          <>
            {/* The whole thing for anyone listening, a letter at a time for anyone watching. */}
            <p className={s.hear} aria-live="polite">
              {w.q} {w.a} {w.more}
            </p>
            <h3 key={pick} aria-hidden="true">
              {w.a.slice(0, said)}
              <span>{w.a.slice(said)}</span>
            </h3>
            <p key={`m${pick}`} className={cx(s.more, said >= w.a.length && s.on)} aria-hidden="true">
              {w.more}
            </p>
          </>
        ) : (
          <>
            <h3>He’s heard it before.</h3>
            <p className={cx(s.more, s.on)}>Ask the parrot. Everybody else does.</p>
          </>
        )}
      </div>
      <div className={s.asks}>
        {ASKED.map((q, i) => (
          <button key={q.q} type="button" data-ask={i} aria-pressed={pick === i} onClick={() => ask(i)}>
            {q.q}
          </button>
        ))}
      </div>
      <button type="button" className={s.sound} aria-pressed={loud} onClick={sound}>
        Squawk {loud ? "on" : "off"}
      </button>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

