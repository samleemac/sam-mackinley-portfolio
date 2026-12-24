"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { dprFor, mix, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "./showpiece";
import s from "./orbit.module.css";

/* ------------------------------------------------------------------ */
/* N23. Orbit nav. Twenty pages is too many for a bar, so they're a     */
/* paint-chart fan on a pin, half off the edge. Drag it, throw it,      */
/* scroll it or use the arrows: it runs on, clicks past a sprung        */
/* pointer and settles. Whatever stops there gets rolled onto the wall. */
/* Spin it hard and the colours go across the room in stripes.          */
/* ------------------------------------------------------------------ */

type Paint = { name: string; hex: string; dark: boolean; line: string; good: string };
const PAINTS: Paint[] = [
  { name: "Harbour", hex: "#2b5a87", dark: true, line: "The blue every boat here is, two winters in.", good: "Studies, front doors" },
  { name: "Brine", hex: "#5b9bab", dark: false, line: "Cold at breakfast, green by teatime.", good: "South-facing bathrooms" },
  { name: "Fog", hex: "#b9c4c2", dark: false, line: "Grey for people who have been let down by grey.", good: "Hallways" },
  { name: "Kelp", hex: "#2c4a3e", dark: true, line: "Nearly black until the lamp goes on.", good: "Dining rooms" },
  { name: "Bottle", hex: "#14614a", dark: true, line: "Makes any old wood look expensive.", good: "Kitchens, panelling" },
  { name: "Moss", hex: "#6d7734", dark: true, line: "The north side of the shed, faithfully.", good: "Boot rooms" },
  { name: "Pear", hex: "#c3c763", dark: false, line: "Cheerful without going on about it.", good: "Small, dim rooms" },
  { name: "Peat", hex: "#3b2c24", dark: true, line: "For hiding a television.", good: "Snugs" },
  { name: "Putty", hex: "#a99b86", dark: false, line: "Goes with everything, including the dog.", good: "Anywhere with a dog" },
  { name: "Chalk", hex: "#e9e4d6", dark: false, line: "White, but it’s been outside.", good: "Ceilings" },
  { name: "Butter", hex: "#f0d27a", dark: false, line: "Morning light, for rooms that don’t get any.", good: "North-facing kitchens" },
  { name: "Gorse", hex: "#e6a817", dark: false, line: "A lot. That’s the point of it.", good: "One wall, or be brave" },
  { name: "Marmalade", hex: "#d9772b", dark: false, line: "Thick cut. Better with white woodwork.", good: "Playrooms" },
  { name: "Ember", hex: "#b8392a", dark: true, line: "Everyone looks well in a red room.", good: "Dinner" },
  { name: "Rust", hex: "#8e3d25", dark: true, line: "The old barn roof, matched by eye.", good: "Fireplaces" },
  { name: "Shell", hex: "#e8b9ae", dark: false, line: "Pink, with its feet on the ground.", good: "Bedrooms" },
  { name: "Foxglove", hex: "#a83a62", dark: true, line: "Sounds like a mistake. Isn’t.", good: "Downstairs loos" },
  { name: "Plum", hex: "#5b2a45", dark: true, line: "Two coats, then don’t touch it for a day.", good: "Libraries" },
  { name: "Dusk", hex: "#665b80", dark: true, line: "Quiet, a little sad, very restful.", good: "Sleeping in" },
  { name: "Ink", hex: "#1d2540", dark: true, line: "Navy that has read a book.", good: "Ceilings, if you dare" },
];
const N = PAINTS.length;
const wrap = (i: number) => ((Math.round(i) % N) + N) % N;
/** Uneven starts, so the wall is rolled in strokes, not wiped. */
const LANES = [0.1, 0.02, 0.16, 0, 0.08, 0.2, 0.05];

export function OrbitNavDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const wallRef = useRef<HTMLCanvasElement>(null);
  const wheelRef = useRef<HTMLUListElement>(null);
  const nibRef = useRef<HTMLSpanElement>(null);
  const blades = useRef<Array<HTMLLIElement | null>>([]);
  const links = useRef<Array<HTMLAnchorElement | null>>([]);
  const [at, setAt] = useState(0);
  const [pots, setPots] = useState<number[]>([]);
  const st = useRef({
    w: 0,
    h: 0,
    tall: false,
    // Measured in blades, not degrees: 3.5 is halfway between two.
    pos: { x: 0, v: 0 } as Spring,
    to: 0,
    nib: { x: 0, v: 0 } as Spring,
    outs: PAINTS.map((_, i) => ({ x: i ? 0 : 1, v: 0 }) as Spring),
    last: 0,
    base: 0,
    bands: [] as { i: number; p: number }[],
    drag: null as null | { id: number; a: number; pos: number; t: number; v: number; moved: number },
    moved: 0,
    roll: 0,
    rollAt: 0,
  });

  const hub = () => {
    const c = st.current;
    return c.tall ? { x: c.w / 2, y: c.h + c.w * 0.5, r: c.w * 1.14 } : { x: -c.h * 0.26, y: c.h * 0.5, r: c.h * 0.82 };
  };

  const paintWall = () => {
    const c = st.current;
    const g = wallRef.current?.getContext("2d");
    if (!g || !c.w) return;
    const fill = (i: number, x: number, y: number, w: number, h: number, r: number) => {
      g.fillStyle = PAINTS[i].hex;
      g.beginPath();
      g.roundRect(x, y, w, h, r);
      g.fill();
    };
    fill(c.base, 0, 0, c.w, c.h, 0);
    const n = LANES.length;
    for (const b of c.bands)
      LANES.forEach((lag, j) => {
        const q = Math.min(1, Math.max(0, (b.p - lag) / 0.8));
        if (q <= 0) return;
        const e = 1 - Math.pow(1 - q, 2.4);
        if (c.tall) {
          const w = c.w / n;
          const len = (c.h + 40) * e;
          fill(b.i, j * w - 1, c.h - len, w + 2, len + 40, 12);
        } else {
          const h = (c.h * 0.86) / n;
          fill(b.i, -40, j * h - 1, (c.w + 80) * e, h + 2, 14);
        }
      });
  };

  const place = () => {
    const c = st.current;
    if (wheelRef.current) wheelRef.current.style.transform = `rotate(${(-c.pos.x * (360 / N) + (c.tall ? -90 : 0)).toFixed(3)}deg)`;
    blades.current.forEach((el, i) => {
      if (el) el.style.transform = `rotate(${((i * 360) / N).toFixed(2)}deg) translateX(${(c.outs[i].x * (c.tall ? 26 : c.h * 0.052)).toFixed(2)}px)`;
    });
    if (nibRef.current) nibRef.current.style.rotate = `${c.nib.x.toFixed(2)}deg`;
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (c.drag) {
      const d = c.drag;
      d.v *= Math.exp(-dt * 6);
    } else spring(c.pos, c.to, 46, 12.4, dt);
    const here = Math.round(c.pos.x);
    if (here !== c.last) {
      const way = here > c.last ? 1 : -1;
      // Every blade that goes by knocks the pointer and throws its colour.
      for (let k = c.last + way; ; k += way) {
        c.bands.push({ i: wrap(k), p: 0 });
        c.nib.v -= way * 420;
        if (k === here) break;
      }
      c.last = here;
      setAt(wrap(here));
    }
    spring(c.nib, 0, 520, 15, dt);
    let busy = !!c.drag || !settled(c.pos, c.to, 0.002) || Math.abs(c.nib.x) > 0.05 || Math.abs(c.nib.v) > 1;
    c.outs.forEach((o, i) => {
      const want = i === wrap(here) ? 1 : 0;
      spring(o, want, 260, 17, dt);
      if (!settled(o, want, 0.003)) busy = true;
    });
    c.bands.forEach((b) => (b.p += dt * 1.25));
    // Only the last finished coat matters: drop everything under it.
    let done = -1;
    c.bands.forEach((b, i) => {
      if (b.p >= 1.02) done = i;
    });
    if (done >= 0) {
      c.base = c.bands[done].i;
      c.bands.splice(0, done + 1);
    }
    if (c.bands.length || done >= 0) paintWall();
    place();
    return busy || c.bands.length > 0;
  });

  /** Turn to a paint by the short way round. */
  const turnTo = (i: number) => {
    const c = st.current;
    const now = Math.round(c.drag ? c.pos.x : c.to);
    let d = (((i - now) % N) + N) % N;
    if (d > N / 2) d -= N;
    jump(now + d);
  };
  const jump = (to: number) => {
    const c = st.current;
    c.to = to;
    if (still()) {
      c.pos = { x: to, v: 0 };
      c.last = to;
      c.base = wrap(to);
      c.bands = [];
      c.outs.forEach((o, i) => ((o.x = i === c.base ? 1 : 0), (o.v = 0)));
      setAt(c.base);
      paintWall();
      place();
      return;
    }
    wake();
  };

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    c.tall = w < h;
    const u = hub();
    const f = frameRef.current;
    f?.style.setProperty("--hx", `${u.x.toFixed(1)}px`);
    f?.style.setProperty("--hy", `${u.y.toFixed(1)}px`);
    f?.style.setProperty("--r", `${u.r.toFixed(1)}px`);
    const cv = wallRef.current;
    if (cv) {
      const k = Math.min(1, dprFor(w, h, 1.2e6));
      cv.width = Math.round(w * k);
      cv.height = Math.round(h * k);
      cv.getContext("2d")?.setTransform(k, 0, 0, k, 0, 0);
    }
    paintWall();
    place();
  });

  const jumpRef = useRef(jump);
  useEffect(() => {
    jumpRef.current = jump;
  });

  // The page only gives up its wheel when the demo is full size.
  useEffect(() => {
    const f = frameRef.current;
    if (!f || !full) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const c = st.current;
      if (e.timeStamp - c.rollAt > 180) c.roll = 0;
      c.rollAt = e.timeStamp;
      c.roll += (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode ? 30 : 1);
      const n = Math.trunc(c.roll / 70);
      if (n) {
        c.roll -= n * 70;
        jumpRef.current(Math.round(c.to) + n);
      }
    };
    f.addEventListener("wheel", onWheel, { passive: false });
    return () => f.removeEventListener("wheel", onWheel);
  }, [full]);

  useReset(playKey, () => {
    const c = st.current;
    c.pos = { x: 0, v: 0 };
    c.to = c.last = c.base = 0;
    c.bands = [];
    c.drag = null;
    c.outs.forEach((o, i) => ((o.x = i ? 0 : 1), (o.v = 0)));
    setAt(0);
    setPots([]);
    paintWall();
    place();
  });

  const angle = (e: React.PointerEvent) => {
    const f = frameRef.current;
    if (!f) return 0;
    const p = localPoint(f, e.clientX, e.clientY);
    const u = hub();
    return (Math.atan2(p.y - u.y, p.x - u.x) / (Math.PI * 2)) * N;
  };

  const release = () => {
    const c = st.current;
    const d = c.drag;
    if (!d) return;
    c.drag = null;
    c.moved = d.moved;
    c.pos.v = d.v;
    // Where a throw this hard would run to, then the nearest click.
    c.to = Math.round(c.pos.x + Math.max(-14, Math.min(14, d.v * 0.62)));
    wake();
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    const tall = f.offsetWidth < f.offsetHeight;
    const spots: [number, number][] = tall ? [[0.8, 0.82], [0.2, 0.82]] : [[0.24, 0.72], [0.24, 0.3]];
    await g.wait(700);
    await g.move(spots[0], 700);
    g.down();
    await g.move(spots[1], 620);
    g.up();
    await g.wait(2300);
    await g.move(spots[0], 500);
    g.down();
    await g.move(spots[1], 260);
    g.up();
    await g.wait(2900);
    await g.move(spots[1], 200);
    g.down();
    await g.move([mix(spots[1][0], spots[0][0], 0.6), mix(spots[1][1], spots[0][1], 0.6)], 700);
    g.up();
    await g.wait(1300);
    await g.move(f.querySelector("[data-pot]"), 700);
    await g.click();
    await g.wait(1500);
  });

  const p = PAINTS[at];
  const has = pots.includes(at);

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.or, p.dark && s.dark)}
      onPointerMove={(e) => {
        const c = st.current;
        const d = c.drag;
        if (!d) return;
        const a = angle(e);
        let da = a - d.a;
        if (da > N / 2) da -= N;
        if (da < -N / 2) da += N;
        d.a = a;
        const dt = Math.max(0.004, (e.timeStamp - d.t) / 1000);
        d.t = e.timeStamp;
        c.pos.x -= da;
        d.moved += Math.abs(da);
        d.v = mix(d.v, -da / dt, 0.45);
        wake();
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
    >
      <canvas ref={wallRef} className={s.wall} aria-hidden="true" />
      <div className={s.light} aria-hidden="true" />
      <div className={s.floor} aria-hidden="true" />

      <header className={s.top}>
        <b>Tarry &amp; Daughters</b>
        <span aria-live="polite">{pots.length ? `${pots.length} tester ${pots.length === 1 ? "pot" : "pots"}, €${pots.length * 4}` : "Twenty paints, no more"}</span>
      </header>

      <div className={s.page} aria-live="polite">
        <h3 key={p.name} className={s.name}>
          {p.name}
        </h3>
        <div className={s.chip}>
          <i style={{ background: p.hex }} />
          <p>{p.line}</p>
          <small>Good for: {p.good.charAt(0).toLowerCase() + p.good.slice(1)}</small>
          <button type="button" data-pot aria-pressed={has} onClick={() => setPots((v) => (has ? v.filter((x) => x !== at) : [...v, at]))}>
            {has ? "In your box" : "Send me a pot, €4"}
          </button>
        </div>
      </div>

      <nav
        className={s.nav}
        aria-label="Paints"
        onPointerDown={(e) => {
          if (still()) return;
          const c = st.current;
          c.moved = 0;
          c.drag = { id: e.pointerId, a: angle(e), pos: c.pos.x, t: e.timeStamp, v: 0, moved: 0 };
          c.pos.v = 0;
          wake();
        }}
        onKeyDown={(e) => {
          const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, PageDown: 5, PageUp: -5 }[e.key];
          if (!k) return;
          e.preventDefault();
          const to = Math.round(st.current.to) + k;
          jump(to);
          links.current[wrap(to)]?.focus({ preventScroll: true });
        }}
      >
        <ul ref={wheelRef}>
          {PAINTS.map((q, i) => (
            <li
              key={q.name}
              ref={(el) => {
                blades.current[i] = el;
              }}
              style={{ background: q.hex, color: q.dark ? "#fff" : "#1c1a17" }}
            >
              <a
                ref={(el) => {
                  links.current[i] = el;
                }}
                href={`#${q.name.toLowerCase()}`}
                draggable={false}
                tabIndex={i === at ? 0 : -1}
                aria-current={i === at ? "page" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  // The end of a throw isn't a press.
                  if (st.current.moved > 0.35) return;
                  turnTo(i);
                }}
              >
                {q.name}
              </a>
            </li>
          ))}
        </ul>
        <span ref={nibRef} className={s.nib} aria-hidden="true" />
      </nav>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
