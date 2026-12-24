"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { dprFor, fontReady, mix, spring, still, useFrameSize, useLoop, useReset, type Spring } from "./showpiece";
import s from "./strings.module.css";

/* ------------------------------------------------------------------ */
/* N25. Strings nav. Five strings, a word standing on each. Brush one   */
/* and it's plucked where you touched it: six harmonics, each dying at  */
/* its own rate. Choose a word and it grows, and its weight drags the   */
/* string down until it's the title and the line the page hangs under.  */
/* The one it replaces lets go, twangs back and tosses its word.        */
/* ------------------------------------------------------------------ */

type Page = { id: string; line: string; rows: [string, string][] };
const PAGES: Page[] = [
  { id: "Season", line: "Eleven concerts between October and June. Clap whenever you like, we do.", rows: [["14 January", "Brahms, badly behaved"], ["4 February", "Two cellos and a storm"], ["4 March", "Bartók, with breaks"]] },
  { id: "Players", line: "Four regulars, and whoever they’ve fallen out with least.", rows: [["Inés Vila", "First violin"], ["Tomás Rey", "The other first violin"], ["Paula Lema", "Cello, and the van"]] },
  { id: "Hall", line: "It used to be a rope works. The echo came with it and we kept it.", rows: [["Seats", "180, none behind a pillar"], ["Doors", "An hour before"], ["Heating", "Yes, now"]] },
  { id: "School", line: "Bring a child and an instrument they haven’t broken yet.", rows: [["Saturdays", "10:00 to 13:00"], ["Ages", "6 to 16"], ["First lesson", "Free, always"]] },
  { id: "Tickets", line: "Eighteen euros, or nine if you’re under thirty. We won’t check.", rows: [["14 January", "Brahms, badly behaved"], ["4 February", "Two cellos and a storm"], ["4 March", "Bartók, with breaks"]] },
];
const N = PAGES.length;
const MODES = 6;
const PITCH = [440, 329.63, 246.94, 185, 123.47];
/** Where along its string each word stands. */
const SPOT = [0.13, 0.36, 0.54, 0.7, 0.86];
const SPOT_TALL = [0.2, 0.42, 0.62, 0.4, 0.75];

/** A plucked string, worked out from noise going round a short delay line. */
function twang(ac: AudioContext, hz: number) {
  const len = Math.floor(ac.sampleRate * 2.2);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  const n = Math.round(ac.sampleRate / hz);
  let low = 0;
  for (let i = 0; i < n; i++) {
    low += ((Math.random() * 2 - 1) - low) * 0.42;
    d[i] = low;
  }
  for (let i = n; i < len; i++) d[i] = 0.4985 * (d[i - n] + d[i - n + 1]);
  for (let i = 0; i < len; i++) d[i] *= Math.min(1, (len - i) / 4000);
  return buf;
}

export function StringsNavDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const links = useRef<Array<HTMLAnchorElement | null>>([]);
  const words = useRef<Array<HTMLSpanElement | null>>([]);
  const audio = useRef<{ ac: AudioContext; bufs: AudioBuffer[]; out: GainNode } | null>(null);
  const [page, setPage] = useState(0);
  const [loud, setLoud] = useState(false);
  const [kept, setKept] = useState<string[]>([]);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    page: 0,
    floor: 0,
    small: 24,
    size: 100,
    loud: false,
    ptr: null as null | { x: number; y: number },
    strings: PAGES.map((_, i) => ({
      y: 0,
      q: new Float32Array(MODES),
      v: new Float32Array(MODES),
      hold: null as null | { x: number; d: number },
      sag: { x: i ? 0 : 1, v: 0 } as Spring,
      grow: { x: i ? 0 : 1, v: 0 } as Spring,
      // The word's width at full size, and where its feet are.
      ww: 100,
      wy: 0,
      wv: 0,
      last: 0,
    })),
  });

  const play = (i: number, amp: number) => {
    const a = audio.current;
    if (!a || !st.current.loud) return;
    const src = a.ac.createBufferSource();
    const g = a.ac.createGain();
    g.gain.value = clamp(amp, 0.08, 1) * 0.55;
    src.buffer = a.bufs[i];
    src.connect(g).connect(a.out);
    src.start();
  };

  const big = (i: number) => {
    const c = st.current;
    const pad = Math.max(16, c.w * 0.04);
    const r = c.strings[i];
    // Leave the string some slack each side, or there's no slope to see.
    const k = Math.min(1, (c.w * (c.w < c.h ? 1 : 0.88) - pad * 2) / r.ww);
    const wide = r.ww * k;
    const want = (c.w < c.h ? SPOT_TALL : SPOT)[i] * c.w;
    return { k, wide, x: clamp(want, pad + wide / 2, c.w - pad - wide / 2) };
  };

  /** Height of string i at x: its rest, the word's weight, a held finger, the ringing. */
  const at = (i: number, x: number) => {
    const c = st.current;
    const r = c.strings[i];
    let y = r.y;
    if (Math.abs(r.sag.x) > 0.0005) {
      const b = big(i);
      const l = b.x - b.wide / 2;
      const e = b.x + b.wide / 2;
      const f = x < l ? x / l : x > e ? (c.w - x) / (c.w - e) : 1;
      y += (c.floor - r.y) * r.sag.x * f;
    }
    if (r.hold) y += r.hold.d * (x < r.hold.x ? x / r.hold.x : (c.w - x) / (c.w - r.hold.x));
    for (let n = 0; n < MODES; n++) if (r.q[n]) y += r.q[n] * Math.sin(((n + 1) * Math.PI * x) / c.w);
    return y;
  };

  /** Let go of a string pulled `d` pixels at x: a triangle, as harmonics. */
  const pluck = (i: number, x: number, d: number) => {
    const r = st.current.strings[i];
    const p = clamp(x / st.current.w, 0.04, 0.96);
    for (let n = 1; n <= MODES; n++) r.q[n - 1] += (2 * d * Math.sin(n * Math.PI * p)) / (n * n * Math.PI * Math.PI * p * (1 - p));
    play(i, Math.abs(d) / 40);
  };

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.fillStyle = "#ff4b22";
    g.fillRect(0, 0, c.w, c.h);
    const stepX = Math.max(6, c.w / 150);
    // Whatever is under the lowest loaded string is paper.
    g.fillStyle = "#ffd3df";
    g.beginPath();
    g.moveTo(0, c.h);
    for (let x = 0; ; x += stepX) {
      const px = Math.min(c.w, x);
      let y = -1;
      c.strings.forEach((r, i) => {
        if (i === c.page || r.sag.x > 0.02) y = Math.max(y, at(i, px));
      });
      g.lineTo(px, y);
      if (px >= c.w) break;
    }
    g.lineTo(c.w, c.h);
    g.fill();
    g.strokeStyle = "#160606";
    g.lineJoin = "round";
    const thick = c.w < c.h ? 0.8 : 1;
    c.strings.forEach((r, i) => {
      const loudest = Math.abs(r.q[0]) + Math.abs(r.q[1]) + Math.abs(r.q[2]);
      const line = () => {
        g.beginPath();
        for (let x = 0; ; x += stepX) {
          const px = Math.min(c.w, x);
          if (x) g.lineTo(px, at(i, px));
          else g.moveTo(px, at(i, px));
          if (px >= c.w) break;
        }
        g.stroke();
      };
      g.lineWidth = (1.4 + i * 1.15) * thick;
      line();
      // A ringing string is a blur: draw where it's just been and where it's going.
      if (loudest > 1.5) {
        const q = r.q;
        g.globalAlpha = 0.2;
        for (const f of [-0.9, 0.3]) {
          r.q = q.map((v, n) => v * f + r.v[n] * 0.012);
          line();
        }
        r.q = q;
        g.globalAlpha = 1;
      }
    });
    c.strings.forEach((r, i) => {
      const el = words.current[i];
      if (!el) return;
      const b = big(i);
      const grow = Math.max(0, r.grow.x);
      const k = mix(c.small / c.size, b.k, grow);
      const x = mix(clamp((c.w < c.h ? SPOT_TALL : SPOT)[i] * c.w, (r.ww * c.small) / c.size / 2 + 14, c.w - 14 - (r.ww * c.small) / c.size / 2), b.x, clamp(grow, 0, 1));
      const slope = Math.atan2(at(i, x + 8) - at(i, x - 8), 16);
      el.style.transform = `translate(${x.toFixed(2)}px, ${(r.wy - (1 + i * 0.6) * thick).toFixed(2)}px) rotate(${(slope * 0.8).toFixed(4)}rad) scale(${k.toFixed(4)}) translate(-50%, -100%)`;
    });
  };

  const settle = () => {
    const c = st.current;
    c.strings.forEach((r, i) => {
      const on = i === c.page ? 1 : 0;
      r.q.fill(0);
      r.v.fill(0);
      r.hold = null;
      r.sag = { x: on, v: 0 };
      r.grow = { x: on, v: 0 };
      const b = big(i);
      r.wy = r.last = at(i, on ? b.x : c.w * 0.5);
      r.wv = 0;
    });
    draw();
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    let busy = false;
    c.strings.forEach((r, i) => {
      const on = i === c.page ? 1 : 0;
      // Heavy going down, sharp coming back.
      spring(r.sag, on, on ? 95 : 190, on ? 8.5 : 9, dt);
      spring(r.grow, on, on ? 90 : 130, on ? 15 : 20, dt);
      const base = 2 * Math.PI * (5.2 - i * 0.55);
      const m = 6;
      for (let n = 0; n < MODES; n++) {
        const w = base * (n + 1);
        const z = 1.5 + n * 1.3;
        const h = dt / m;
        for (let j = 0; j < m; j++) {
          r.v[n] += (-w * w * r.q[n] - 2 * z * r.v[n]) * h;
          r.q[n] += r.v[n] * h;
        }
        if (Math.abs(r.q[n]) > 0.06 || Math.abs(r.v[n]) > 1.5) busy = true;
        else r.q[n] = r.v[n] = 0;
      }
      // The word rests on the string but isn't tied to it.
      const b = big(i);
      const x = mix((c.w < c.h ? SPOT_TALL : SPOT)[i] * c.w, b.x, clamp(r.grow.x));
      const sy = at(i, x);
      const sv = (sy - r.last) / Math.max(dt, 0.001);
      r.last = sy;
      r.wv += 3400 * dt;
      r.wy += r.wv * dt;
      if (r.wy >= sy) {
        r.wy = sy;
        r.wv = Math.min(sv, 0) * 0.62;
      }
      r.wy = Math.max(r.wy, sy - 90);
      if (Math.abs(r.sag.x - on) > 0.0008 || Math.abs(r.sag.v) > 0.01 || Math.abs(r.grow.x - on) > 0.0008 || sy - r.wy > 0.4) busy = true;
    });
    draw();
    return busy;
  });

  const go = (i: number) => {
    const c = st.current;
    if (i === c.page) {
      pluck(i, c.w * 0.3, 16);
      wake();
      return;
    }
    const was = c.page;
    c.page = i;
    setPage(i);
    if (still()) {
      settle();
      return;
    }
    const r = c.strings[i];
    pluck(i, SPOT[i] * c.w, 14);
    r.hold = null;
    // Let go of the old one and the strings in between feel it.
    pluck(was, big(was).x, -26);
    for (let k = Math.min(was, i) + 1; k < Math.max(was, i); k++) pluck(k, c.w * 0.5, 7);
    wake();
  };

  const measure = () => {
    const c = st.current;
    const nav = navRef.current;
    if (!c.w || !nav) return;
    const tall = c.w < c.h;
    const gap = nav.offsetHeight / N;
    c.strings.forEach((r, i) => {
      r.y = Math.round(nav.offsetTop + gap * (i + 0.86)) + 0.5;
      r.ww = words.current[i]?.offsetWidth ?? 100;
    });
    c.size = parseFloat(getComputedStyle(words.current[0] ?? nav).fontSize) || 100;
    c.small = Math.min(gap * 0.66, tall ? 30 : 34);
    c.floor = Math.round(c.h * (tall ? (c.h < 680 ? 0.6 : 0.585) : 0.685));
    settle();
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
  const again = useRef(measure);
  useEffect(() => {
    again.current = measure;
  });
  useEffect(() => {
    const f = frameRef.current;
    if (!f) return;
    let on = true;
    fontReady(f, "--nv-syne", "800").then(() => window.setTimeout(() => on && again.current(), 30));
    return () => {
      on = false;
      audio.current?.ac.close();
      audio.current = null;
    };
  }, []);

  useReset(playKey, () => {
    st.current.page = 0;
    setPage(0);
    setKept([]);
    settle();
  });

  const sound = () => {
    const on = !loud;
    setLoud(on);
    st.current.loud = on;
    if (on && !audio.current) {
      const ac = new AudioContext();
      const out = ac.createGain();
      out.gain.value = 0.8;
      out.connect(ac.destination);
      audio.current = { ac, out, bufs: PITCH.map((hz) => twang(ac, hz)) };
    }
    if (on) {
      audio.current?.ac.resume();
      // A quick run up, so you know it's on.
      for (let i = N - 1; i >= 0; i--) window.setTimeout(() => (pluck(i, st.current.w * 0.4, 12), wake()), (N - 1 - i) * 90);
    }
  };

  /** The pointer has moved: catch, pull or let go of any string on the way. */
  const brush = (x: number, y: number) => {
    const c = st.current;
    const from = c.ptr ?? { x, y };
    c.ptr = { x, y };
    if (still()) return;
    c.strings.forEach((r, i) => {
      if (i === c.page) return;
      const rest = r.y;
      if (r.hold) {
        r.hold.x = clamp(x, c.w * 0.03, c.w * 0.97);
        r.hold.d = y - rest;
        if (Math.abs(r.hold.d) > 15) {
          const { x: hx, d } = r.hold;
          r.hold = null;
          pluck(i, hx, Math.sign(d) * Math.min(24, Math.abs(d)));
        }
        wake();
      } else if ((from.y - rest) * (y - rest) < 0) {
        if (Math.abs(y - rest) < 15) r.hold = { x: clamp(x, c.w * 0.03, c.w * 0.97), d: y - rest };
        else pluck(i, x, clamp(y - from.y, -26, 26));
        wake();
      }
    });
  };
  const letGo = () => {
    const c = st.current;
    c.ptr = null;
    c.strings.forEach((r, i) => {
      if (!r.hold) return;
      const { x, d } = r.hold;
      r.hold = null;
      pluck(i, x, d);
      wake();
    });
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    const nav = navRef.current;
    if (!f || !nav) return;
    const y = (i: number) => (nav.offsetTop + (nav.offsetHeight / N) * (i + 0.5)) / f.offsetHeight;
    await g.wait(500);
    // One slow strum down, one quick one back.
    await g.move([0.6, y(-0.4)], 600);
    await g.move([0.44, y(5)], 1100);
    await g.wait(500);
    await g.move([0.5, y(0.2)], 420);
    await g.wait(700);
    await g.move([0.56, y(2)], 500);
    await g.click();
    await g.wait(2600);
    await g.move([0.8, y(4)], 700);
    await g.click();
    await g.wait(2300);
    await g.move(f.querySelector("[data-keep]"), 800);
    await g.click();
    await g.wait(1500);
  });

  const p = PAGES[page];

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.sr)}
      onPointerMove={(e) => {
        const f = frameRef.current;
        if (!f) return;
        const q = localPoint(f, e.clientX, e.clientY);
        brush(q.x, q.y);
      }}
      onPointerLeave={letGo}
      onPointerUp={(e) => e.pointerType === "touch" && letGo()}
      onPointerCancel={letGo}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <header className={s.top}>
        <b>Cordal</b>
        <span>Chamber music in an old rope works</span>
        <button type="button" aria-pressed={loud} onClick={sound}>
          Sound {loud ? "on" : "off"}
        </button>
      </header>
      <nav ref={navRef} aria-label="Cordal">
        {PAGES.map((x, i) => (
          <a
            key={x.id}
            ref={(el) => {
              links.current[i] = el;
            }}
            href={`#${x.id.toLowerCase()}`}
            draggable={false}
            aria-label={x.id}
            aria-current={page === i ? "page" : undefined}
            onClick={(e) => {
              e.preventDefault();
              go(i);
            }}
          />
        ))}
      </nav>
      {PAGES.map((x, i) => (
        <span
          key={x.id}
          ref={(el) => {
            words.current[i] = el;
          }}
          className={s.word}
          aria-hidden="true"
        >
          {x.id}
        </span>
      ))}
      <section key={p.id} className={s.page} aria-label={p.id} aria-live="polite">
        <p>
          <span>{p.line}</span>
        </p>
        <ul>
          {p.rows.map(([a, b]) => (
            <li key={a}>
              <span>
                <b>{a}</b>
                <em>{b}</em>
                {p.id === "Tickets" && (
                  <button type="button" data-keep aria-pressed={kept.includes(a)} onClick={() => setKept((v) => (v.includes(a) ? v.filter((q) => q !== a) : [...v, a]))}>
                    {kept.includes(a) ? "Two held" : "Hold two"}
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
