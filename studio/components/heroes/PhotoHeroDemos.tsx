"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import s from "./photoheroes.module.css";

/* Four heroes for photographers, all made from one set of real travel     */
/* photos. Each keeps the hero rules (one headline, one line, one button)  */
/* and lets the photos be the thing you play with.                         */

const big = (n: string) => `/studio/media/ph-${n}.webp`;
const small = (n: string) => `/studio/media/ph-${n}-s.webp`;
const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Photo = { id: string; city: string; title: string };
const PHOTOS: Photo[] = [
  { id: "madrid", city: "Madrid", title: "Balconies in bloom" },
  { id: "lisbon-dome", city: "Lisbon", title: "Over the Tagus" },
  { id: "paris", city: "Paris", title: "Under the arch" },
  { id: "dunes", city: "Galicia", title: "Through the dunes" },
  { id: "sofia-domes", city: "Sofia", title: "Copper and gold" },
  { id: "newyork", city: "New York", title: "Steam on Fifth" },
  { id: "copenhagen-palace", city: "Copenhagen", title: "Fountain day" },
  { id: "boston", city: "Boston", title: "Brownstone morning" },
  { id: "canal", city: "England", title: "Mist on the canal" },
  { id: "lisbon-tower", city: "Lisbon", title: "Up on the roof" },
  { id: "boardwalk", city: "Galicia", title: "The way to the sea" },
  { id: "sofia-hall", city: "Sofia", title: "Columns and blue" },
  { id: "copenhagen-dome", city: "Copenhagen", title: "The marble dome" },
  { id: "field", city: "Galicia", title: "Late summer meadow" },
  { id: "sofia-sun", city: "Sofia", title: "Into the sun" },
];
const photo = (id: string) => PHOTOS.find((p) => p.id === id) ?? PHOTOS[0];

/** Runs a callback every frame while the element is on screen. */
function useVisibleLoop(ref: React.RefObject<HTMLElement | null>, tick: (dt: number) => void) {
  const cb = useRef(tick);
  useEffect(() => {
    cb.current = tick;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let last = 0;
    let on = false;
    const loop = (now: number) => {
      const dt = last ? Math.min(50, now - last) : 16;
      last = now;
      cb.current(dt);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) {
        on = true;
        last = 0;
        raf = requestAnimationFrame(loop);
      } else if (!e.isIntersecting && on) {
        on = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [ref]);
}

/* ------------------------------------------------------------------ */
/* PH1. Deep field. The pattern behind a lot of this year's award       */
/* winning portfolios: an endless space of photos you move through.     */
/* Drag to wander sideways, scroll (or let it drift) to fly forward;    */
/* nearer photos grow and sharpen, far ones fade into the dark. Click   */
/* one and it comes forward with its story. Plain CSS 3D, no WebGL.     */
/* ------------------------------------------------------------------ */

const DF_N = 30;
const DF_DEPTH = 3200;
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const DF = Array.from({ length: DF_N }, (_, i) => ({
  p: PHOTOS[i % PHOTOS.length],
  x: hash(i) - 0.5,
  y: hash(i + 50) - 0.5,
  z: -(i / DF_N) * DF_DEPTH,
  k: 0.85 + hash(i + 99) * 0.4,
}));
const wrap = (v: number, span: number) => ((((v + span / 2) % span) + span) % span) - span / 2;

export function DeepFieldHeroDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const depthRef = useRef<HTMLSpanElement>(null);
  const capRef = useRef<HTMLSpanElement>(null);
  const cam = useRef({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, px: 0, py: 0, travelled: 0 });
  const drag = useRef<{ x: number; y: number; sx: number; sy: number; t: number; moved: number; id?: number } | null>(null);
  const hoverRef = useRef(false);
  const [focus, setFocus] = useState<Photo | null>(null);
  const focusRef = useRef(false);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    focusRef.current = !!focus;
  }, [focus]);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setFocus(null);
      Object.assign(cam.current, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 });
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  // In the full-size view the wheel flies you forward; in a card it scrolls the page.
  useEffect(() => {
    const el = frameRef.current;
    if (!el || !full) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cam.current.vz += e.deltaY * 0.09;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [full]);

  useVisibleLoop(frameRef, (dt) => {
    const f = frameRef.current;
    const w = worldRef.current;
    if (!f || !w) return;
    const W = f.offsetWidth;
    const H = f.offsetHeight;
    const c = cam.current;
    const k = dt / 16.7;
    const calm = reduce();
    if (!drag.current && !focusRef.current) {
      // Over a photo, the field all but stops, so it stays put to be clicked.
      if (hoverRef.current) {
        c.vx *= 0.8;
        c.vy *= 0.8;
      }
      c.x += c.vx * k;
      c.y += c.vy * k;
      c.vx *= 0.94;
      c.vy *= 0.94;
    }
    const drift = calm || focusRef.current || hoverRef.current ? 0 : 1.1;
    c.vz += (drift - c.vz) * (hoverRef.current ? 0.12 : 0.035) * k;
    c.z += c.vz * k * 2;
    c.travelled += Math.abs(c.vz * k * 2);
    // Pointer parallax eases in, so the field leans toward where you look.
    const ox = c.px * W * 0.05;
    const oy = c.py * H * 0.05;
    const spanX = W * 1.9;
    const spanY = H * 1.7;
    const size = W * 0.15;
    w.style.perspective = `${Math.round(W * 0.85)}px`;
    let best = -Infinity;
    let bestP: Photo | null = null;
    DF.forEach((d, i) => {
      const el = itemRefs.current[i];
      if (!el) return;
      const rz = ((((d.z + c.z) % DF_DEPTH) + DF_DEPTH) % DF_DEPTH) - DF_DEPTH + W * 0.42;
      const rx = wrap(d.x * spanX - c.x - ox * (1 + rz / 2000), spanX);
      const ry = wrap(d.y * spanY - c.y - oy * (1 + rz / 2000), spanY);
      const far = Math.min(1, Math.max(0, (rz + DF_DEPTH - W * 0.42) / 700));
      const near = Math.min(1, Math.max(0, (W * 0.42 - rz) / 260));
      const o = far * near;
      el.style.transform = `translate3d(${(rx - (size * d.k) / 2).toFixed(1)}px, ${(ry - (size * d.k * 4) / 6).toFixed(1)}px, ${rz.toFixed(1)}px)`;
      el.style.width = `${(size * d.k).toFixed(1)}px`;
      el.style.opacity = o.toFixed(3);
      el.style.zIndex = String(Math.round(rz + DF_DEPTH));
      if (o > 0.6 && rz > best && Math.abs(rx) < W * 0.5 && Math.abs(ry) < H * 0.5) {
        best = rz;
        bestP = d.p;
      }
    });
    if (depthRef.current) depthRef.current.textContent = String(Math.round(c.travelled / 10)).padStart(4, "0");
    const nearest = bestP as Photo | null;
    if (capRef.current && nearest) capRef.current.textContent = `${nearest.city} · ${nearest.title}`;
  });

  // Which photo is under a point. Browsers hit-test 3D layers unreliably
  // (it fails outright in some containers), so this measures the photos'
  // projected boxes itself and takes the nearest one.
  const pickAt = (x: number, y: number) => {
    let best: number | undefined;
    let z = -Infinity;
    itemRefs.current.forEach((el, i) => {
      if (!el || Number(el.style.opacity) < 0.4) return;
      const r = el.getBoundingClientRect();
      const zi = Number(el.style.zIndex);
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && zi > z) {
        z = zi;
        best = i;
      }
    });
    return best;
  };

  const onDown = (e: React.PointerEvent) => {
    if (focus || (e.target as HTMLElement).closest("[data-ui]")) return;
    drag.current = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: e.timeStamp, moved: 0, id: pickAt(e.clientX, e.clientY) };
    cam.current.vx = 0;
    cam.current.vy = 0;
    if (e.isTrusted) (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const f = frameRef.current;
    if (!f) return;
    const r = f.getBoundingClientRect();
    cam.current.px = (e.clientX - r.left) / r.width - 0.5;
    cam.current.py = (e.clientY - r.top) / r.height - 0.5;
    // A real pointer with no button down can't be dragging. (The replay can
    // leave a drag half-done if you move in mid-way; this clears it.)
    if (e.isTrusted && e.buttons === 0) drag.current = null;
    if (!focus && !(e.target as HTMLElement).closest("[data-ui]")) {
      const i = drag.current ? undefined : pickAt(e.clientX, e.clientY);
      hoverRef.current = i !== undefined;
      setHover(i ?? null);
    }
    const d = drag.current;
    if (!d) return;
    const kk = f.offsetWidth / (r.width || 1);
    const dx = (e.clientX - d.x) * kk;
    const dy = (e.clientY - d.y) * kk;
    d.x = e.clientX;
    d.y = e.clientY;
    d.moved += Math.abs(dx) + Math.abs(dy);
    cam.current.x -= dx * 1.4;
    cam.current.y -= dy * 1.4;
    cam.current.vx = -dx * 1.4;
    cam.current.vy = -dy * 1.4;
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    // A click is a short press that barely moved on screen. Trackpads and
    // touch wobble a few pixels, so the allowance is generous.
    const dist = Math.hypot(e.clientX - d.sx, e.clientY - d.sy);
    if (dist > 14 && e.timeStamp - d.t > 220) return;
    if (dist > 28) return;
    const id = d.id ?? pickAt(e.clientX, e.clientY);
    if (id !== undefined) {
      hoverRef.current = false;
      setFocus(DF[id].p);
    }
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1600);
    await g.move([0.72, 0.62], 800);
    g.down();
    await g.move([0.4, 0.5], 1100);
    g.up();
    await g.wait(1600);
    // Pick the nearest photo that's well inside the frame.
    const f = frameRef.current;
    let pick: HTMLButtonElement | null = null;
    let z = -1;
    itemRefs.current.forEach((el) => {
      if (!el || !f) return;
      const r = el.getBoundingClientRect();
      const fr = f.getBoundingClientRect();
      const inside = r.left > fr.left + fr.width * 0.15 && r.right < fr.right - fr.width * 0.15 && r.top > fr.top + fr.height * 0.15 && r.bottom < fr.bottom - fr.height * 0.1;
      const zi = Number(el.style.zIndex);
      if (inside && Number(el.style.opacity) > 0.8 && zi > z) {
        z = zi;
        pick = el;
      }
    });
    if (pick) {
      await g.move(pick, 800);
      await g.click();
      await g.wait(2600);
      await g.move(f?.querySelector("[data-close]") ?? null, 700);
      await g.click();
    }
  });

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.df, hover !== null && !focus && s.dfPoint)}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={() => (drag.current = null)}
      onPointerLeave={() => {
        cam.current.px = 0;
        cam.current.py = 0;
        hoverRef.current = false;
        setHover(null);
      }}
    >
      <div ref={worldRef} className={s.dfWorld}>
        {DF.map((d, i) => (
          <button
            key={i}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            type="button"
            className={s.dfItem}
            data-on={hover === i ? "" : undefined}
            data-photo={d.p.id}
            aria-label={`${d.p.title}, ${d.p.city}`}
            tabIndex={-1}
            onKeyDown={(e) => e.key === "Enter" && setFocus(d.p)}
          >
            <img src={small(d.p.id)} alt="" draggable={false} />
          </button>
        ))}
      </div>
      <span className={s.dfVignette} aria-hidden="true" />

      <header className={s.dfBar} data-ui>
        <b>ATLAS</b>
        <nav>
          <span>Work</span>
          <span>Prints</span>
          <span>About</span>
        </nav>
        <button type="button" className={s.dfBook}>
          Book a shoot
        </button>
      </header>

      <div className={s.dfTitle}>
        <small>Travel &amp; architecture photography</small>
        <h3>
          Go further <em>in.</em>
        </h3>
        <p>Nine cities, one way of seeing. Drag to wander{full ? ", scroll to fly" : ""}, click a photo to step inside it.</p>
      </div>

      <footer className={s.dfFoot} data-ui>
        <span>
          <i aria-hidden="true" /> Now passing: <b ref={capRef}>Madrid · Balconies in bloom</b>
        </span>
        <span className={s.dfDepth}>
          <span ref={depthRef}>0000</span> m in
        </span>
      </footer>

      {hover !== null && !focus && (
        <span key={hover} className={s.dfHover} aria-hidden="true">
          {DF[hover].p.city}
        </span>
      )}

      {focus && (
        <div className={s.dfFocus} data-ui onClick={() => setFocus(null)}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={big(focus.id)} alt={`${focus.title}, ${focus.city}`} />
            <figcaption>
              <small>{focus.city}</small>
              <b>{focus.title}</b>
              <span>Shot on a walk, no tripod, just good light. Prints from €60.</span>
              <button type="button" className={s.dfBook}>
                Book a shoot like this
              </button>
            </figcaption>
            <button type="button" className={s.dfClose} data-close aria-label="Close" onClick={() => setFocus(null)}>
              ×
            </button>
          </figure>
        </div>
      )}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* PH2. Sticker book. An album with numbered spaces and a sheet of      */
/* photo stickers to peel. Drag one into its space (or just tap it and  */
/* it flies there); wrong space and it springs back. Fill the page and  */
/* the album says so, with the booking button.                          */
/* ------------------------------------------------------------------ */

const SB = ["madrid", "lisbon-dome", "paris", "newyork", "sofia-domes", "copenhagen-dome", "boston", "boardwalk"].map((id, i) => ({
  ...photo(id),
  n: i + 1,
  // Where it sits on the sheet: shuffled, so it isn't in album order.
  cell: [5, 2, 7, 0, 3, 6, 1, 4][i],
  rot: [-6, 4, -3, 5, -5, 3, 2, -4][i],
  shape: i % 3 === 1 ? "round" : i % 3 === 2 ? "scallop" : "card",
}));

type Rect = { x: number; y: number; w: number; h: number };

function sbLayout(W: number, H: number) {
  const tall = H > W * 0.9;
  const pad = W * 0.035;
  const albumTop = tall ? H * 0.06 : H * 0.12;
  const albumH = H - albumTop - pad;
  const left: Rect = tall ? { x: pad, y: albumTop, w: W - pad * 2, h: albumH * 0.46 } : { x: pad, y: albumTop, w: W / 2 - pad, h: albumH };
  const right: Rect = tall ? { x: pad, y: albumTop + albumH * 0.46, w: W - pad * 2, h: albumH * 0.54 } : { x: W / 2, y: albumTop, w: W / 2 - pad, h: albumH };
  // Sticker size: four across a page with room for numbers.
  const sw = Math.min((left.w * 0.86) / 4.4, (left.h * 0.7) / 2 / 1.25);
  const sh = sw * 1.25;
  const gx = (left.w - sw * 4) / 5;
  const slotTop = left.y + (tall ? left.h * 0.12 : left.h * 0.2);
  const gy = Math.max(sh * 0.12, (left.y + left.h - slotTop - sh * 2) / 3);
  const slots: Rect[] = SB.map((_, i) => ({ x: left.x + gx + (i % 4) * (sw + gx), y: slotTop + gy * 0.5 + Math.floor(i / 4) * (sh + gy), w: sw, h: sh }));
  const sheet: Rect = tall
    ? { x: right.x + right.w * 0.05, y: right.y + right.h * 0.42, w: right.w * 0.9, h: right.h * 0.54 }
    : { x: right.x + right.w * 0.07, y: right.y + right.h * 0.47, w: right.w * 0.86, h: right.h * 0.48 };
  // A sheet holds them in a loose grid, four across, scaled to fit.
  const k = Math.min(1, (sheet.w * 0.94) / (sw * 4.3), (sheet.h * 0.94) / (sh * 2.2));
  const hw = sw * k;
  const hh = sh * k;
  const hgx = (sheet.w - hw * 4) / 5;
  const hgy = (sheet.h - hh * 2) / 3;
  const home: Rect[] = SB.map((st) => ({ x: sheet.x + hgx + (st.cell % 4) * (hw + hgx), y: sheet.y + hgy + Math.floor(st.cell / 4) * (hh + hgy), w: hw, h: hh }));
  return { tall, left, right, slots, sheet, home, sw, sh };
}

export function StickerBookHeroDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const stickRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [size, setSize] = useState({ W: 960, H: 600 });
  const [stuck, setStuck] = useState<boolean[]>(() => SB.map((_, i) => i === 2 || i === 5));
  const [held, setHeld] = useState<number | null>(null);
  const [nope, setNope] = useState<number | null>(null);
  const [fresh, setFresh] = useState<number | null>(null);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const drag = useRef<{ i: number; x: number; y: number; moved: number } | null>(null);

  useEffect(() => {
    const f = frameRef.current;
    if (!f) return;
    const fit = () => setSize({ W: f.offsetWidth, H: f.offsetHeight });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(f);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => setStuck(SB.map((_, i) => i === 2 || i === 5)), 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  const L = sbLayout(size.W, size.H);
  const count = stuck.filter(Boolean).length;
  const done = count === SB.length;

  const stick = (i: number) => {
    setStuck((s0) => s0.map((v, k) => (k === i ? true : v)));
    setFresh(i);
    window.setTimeout(() => setFresh((f) => (f === i ? null : f)), 700);
  };

  const onDown = (i: number) => (e: React.PointerEvent) => {
    if (stuck[i]) return;
    const f = frameRef.current;
    if (!f) return;
    const p = localPoint(f, e.clientX, e.clientY);
    drag.current = { i, x: p.x, y: p.y, moved: 0 };
    setHeld(i);
    setOff({ x: 0, y: 0 });
    if (e.isTrusted) f.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const f = frameRef.current;
    if (!d || !f) return;
    if (e.isTrusted && e.buttons === 0) {
      // A replayed drag cut short by a real pointer: put the sticker back.
      drag.current = null;
      setHeld(null);
      setOff({ x: 0, y: 0 });
      return;
    }
    const p = localPoint(f, e.clientX, e.clientY);
    d.moved = Math.max(d.moved, Math.hypot(p.x - d.x, p.y - d.y));
    setOff({ x: p.x - d.x, y: p.y - d.y });
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    setHeld(null);
    const i = d.i;
    if (d.moved < 6) {
      // A tap: it peels off and flies to its own space.
      setOff({ x: 0, y: 0 });
      stick(i);
      return;
    }
    const h = L.home[i];
    const cx0 = h.x + h.w / 2 + off.x;
    const cy0 = h.y + h.h / 2 + off.y;
    const over = L.slots.findIndex((r) => cx0 > r.x - r.w * 0.2 && cx0 < r.x + r.w * 1.2 && cy0 > r.y - r.h * 0.2 && cy0 < r.y + r.h * 1.2);
    setOff({ x: 0, y: 0 });
    if (over === i) stick(i);
    else if (over >= 0 && !stuck[over]) {
      setNope(i);
      window.setTimeout(() => setNope((n) => (n === i ? null : n)), 1400);
    }
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1300);
    // Drag Madrid into space 01.
    await g.move(stickRefs.current[0], 800);
    g.down();
    await g.wait(250);
    await g.move([(L.slots[0].x + L.slots[0].w / 2) / size.W, (L.slots[0].y + L.slots[0].h / 2) / size.H], 1300);
    g.up();
    await g.wait(1000);
    // Tap two more and they fly in.
    for (const i of [1, 3]) {
      await g.move(stickRefs.current[i], 800);
      await g.click();
      await g.wait(1000);
    }
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.sb, done && s.sbDone)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
      <header className={s.sbBar}>
        <b>Pegatina</b>
        <span>photo club</span>
        <button type="button" className={s.sbBook}>
          Book a shoot
        </button>
      </header>
      <div className={s.sbPage} style={{ left: L.left.x, top: L.left.y, width: L.left.w, height: L.left.h }}>
        <p className={s.sbPageHead}>
          <span>My album · 2026</span>
          <b>
            {count} / {SB.length} stuck
          </b>
        </p>
      </div>
      <div className={cx(s.sbPage, s.sbRight)} style={{ left: L.right.x, top: L.right.y, width: L.right.w, height: L.right.h }}>
        <div className={s.sbCopy}>
          <small>Travel photos you can keep</small>
          <h3>{done ? "Album complete!" : "Collect the places."}</h3>
          <p>{done ? "Now let's make a page about you. Shoots from €180, anywhere in Galicia." : "Peel a sticker and put it in its space, or just tap one."}</p>
          {done && (
            <button type="button" className={s.sbBook}>
              Book your page
            </button>
          )}
        </div>
      </div>
      <div className={s.sbSheet} style={{ left: L.sheet.x, top: L.sheet.y, width: L.sheet.w, height: L.sheet.h }} aria-hidden="true">
        <span>Sheet 1 · peel here</span>
      </div>
      {!L.tall && <span className={s.sbSpine} style={{ left: size.W / 2 - 14, top: L.left.y, height: L.left.h }} aria-hidden="true" />}

      {L.slots.map((r, i) => (
        <div key={SB[i].id} className={cx(s.sbSlot, held !== null && held !== i && !stuck[i] && s.sbSlotDim, held === i && s.sbSlotWant)} style={{ left: r.x, top: r.y, width: r.w, height: r.h }}>
          <b>{String(SB[i].n).padStart(2, "0")}</b>
          <small>{SB[i].city}</small>
        </div>
      ))}

      {SB.map((st, i) => {
        const r = stuck[i] ? L.slots[i] : L.home[i];
        const lifted = held === i;
        return (
          <button
            key={st.id}
            ref={(el) => {
              stickRefs.current[i] = el;
            }}
            type="button"
            className={cx(s.sbSticker, s[`sb_${st.shape}`], lifted && s.sbLift, stuck[i] && s.sbStuck, fresh === i && s.sbThwack, nope === i && s.sbNope)}
            style={{
              left: r.x,
              top: r.y,
              width: r.w,
              height: r.h,
              ["--r" as string]: `${stuck[i] ? st.rot / 3 : st.rot}deg`,
              transform: lifted ? `translate(${off.x}px, ${off.y}px) rotate(${st.rot / 2}deg) scale(1.08)` : undefined,
              zIndex: lifted ? 40 : stuck[i] ? 5 : 10 + i,
            }}
            aria-label={stuck[i] ? `${st.city}, stuck in space ${st.n}` : `Sticker ${st.n}: ${st.city}. Tap to stick it in.`}
            onPointerDown={onDown(i)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && !stuck[i] && stick(i)}
          >
            <span className={s.sbPhoto}>
              <img src={small(st.id)} alt="" draggable={false} />
            </span>
            <span className={s.sbLabel}>{st.city}</span>
            <i className={s.sbCurl} aria-hidden="true" />
          </button>
        );
      })}
      {nope !== null && (
        <p className={s.sbToast} role="status">
          That one goes in space {String(SB[nope].n).padStart(2, "0")}
        </p>
      )}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* PH3. Postcards. Cards fly in from where they were shot, each along   */
/* a dashed route that draws behind it, and land on a loose pile. The   */
/* front is an old large-letter postcard with the city cut out of the   */
/* photo; click the top one to turn it over and read the back.          */
/* ------------------------------------------------------------------ */

const PC = [
  { id: "lisbon-dome", from: [-0.3, 1.2], km: "1,400", msg: "The light here at six is unreal. Walked up to the roof just as the ship came in." },
  { id: "sofia-domes", from: [1.3, 0.1], km: "2,900", msg: "Gold domes, green copper, a sky that blue. Got here at seven before the crowds." },
  { id: "newyork", from: [-0.35, 0.2], km: "5,200", msg: "Steam out of the road, yellow cab right on cue. Took eleven frames for this one." },
  { id: "copenhagen-palace", from: [0.6, -0.4], km: "2,300", msg: "Picnics, geese and one very determined fountain. Spring arrived on the day I did." },
  { id: "paris", from: [0.3, -0.45], km: "1,100", msg: "Stood in the middle of the road for this (briefly). Worth it for the clouds." },
  { id: "boston", from: [-0.4, 0.6], km: "5,000", msg: "Rain all morning, then brick that glows. Bay windows for days." },
  { id: "madrid", from: [0.5, 1.4], km: "500", msg: "Every balcony on the street is a garden. Shot at 9 when the sun hits the corner." },
  { id: "dunes", from: [-0.4, -0.2], km: "home", msg: "Back home: dunes, rope fences and the harbour beyond. Never gets old." },
];

export function PostcardsHeroDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const pileRef = useRef<HTMLDivElement>(null);
  const [pile, setPile] = useState<{ k: number; i: number; rot: number; dx: number; dy: number }[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [route, setRoute] = useState<{ k: number; d: string; city: string; km: string } | null>(null);
  const [mail, setMail] = useState("");
  const [joined, setJoined] = useState(false);
  const next = useRef(0);
  const count = useRef(0);
  const flippedRef = useRef(false);
  const hoverRef = useRef(false);

  useEffect(() => {
    flippedRef.current = flipped;
  }, [flipped]);

  const send = useCallback(() => {
    const f = frameRef.current;
    const p = pileRef.current;
    if (!f || !p) return;
    const i = next.current % PC.length;
    next.current += 1;
    count.current += 1;
    const k = count.current;
    const rot = (hash(k) - 0.5) * 16;
    const dx = (hash(k + 7) - 0.5) * f.offsetWidth * 0.03;
    const dy = (hash(k + 9) - 0.5) * f.offsetHeight * 0.03;
    setFlipped(false);
    setPile((pl) => [...pl.slice(-4), { k, i, rot, dx, dy }]);
    // The dashed route, from off-screen to the pile.
    const W = f.offsetWidth;
    const H = f.offsetHeight;
    const px = p.offsetLeft + p.offsetWidth / 2;
    const py = p.offsetTop + p.offsetHeight / 2;
    const sx = PC[i].from[0] * W;
    const sy = PC[i].from[1] * H;
    const mx = (sx + px) / 2 + (py - sy) * 0.25;
    const my = Math.min(sy, py) - H * 0.25;
    setRoute({ k, d: `M${sx.toFixed(0)} ${sy.toFixed(0)} Q${mx.toFixed(0)} ${my.toFixed(0)} ${px.toFixed(0)} ${py.toFixed(0)}`, city: photo(PC[i].id).city, km: PC[i].km });
  }, []);

  // Each new card flies in along the same curve the route draws.
  useEffect(() => {
    const f = frameRef.current;
    const p = pileRef.current;
    const top = pile[pile.length - 1];
    if (!f || !p || !top) return;
    const el = p.querySelector<HTMLElement>(`[data-k="${top.k}"]`);
    if (!el || reduce()) return;
    const W = f.offsetWidth;
    const H = f.offsetHeight;
    const px = p.offsetLeft + p.offsetWidth / 2;
    const py = p.offsetTop + p.offsetHeight / 2;
    const c = PC[top.i];
    const sx = c.from[0] * W - px;
    const sy = c.from[1] * H - py;
    const mx = sx / 2 + -sy * 0.25;
    const my = Math.min(sy, 0) - H * 0.25;
    const pts = [0, 0.25, 0.5, 0.75, 1].map((u) => {
      const x = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * mx;
      const y = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * my;
      return { u, x, y };
    });
    el.animate(
      pts.map(({ u, x, y }) => ({
        transform: `translate(${(x + top.dx * u).toFixed(1)}px, ${(y + top.dy * u).toFixed(1)}px) rotate(${(top.rot + (1 - u) * 160 * (sx < 0 ? -1 : 1)).toFixed(1)}deg) rotateY(${((1 - u) * 50).toFixed(1)}deg) scale(${(1 + (1 - u) * 0.5).toFixed(3)})`,
        offset: u,
        boxShadow: `0 ${(8 + (1 - u) * 50).toFixed(0)}px ${(20 + (1 - u) * 60).toFixed(0)}px -10px rgb(0 0 0 / ${(0.35 - (1 - u) * 0.15).toFixed(2)})`,
      })),
      { duration: 1500, easing: "cubic-bezier(0.25, 0.7, 0.25, 1)", fill: "backwards" },
    );
  }, [pile]);

  useEffect(() => {
    const id0 = window.setTimeout(send, 500);
    const id = window.setInterval(() => {
      if (!flippedRef.current && !hoverRef.current && frameRef.current?.isConnected) send();
    }, 3400);
    return () => {
      window.clearTimeout(id0);
      window.clearInterval(id);
    };
  }, [send]);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setJoined(false);
      setMail("");
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(2400);
    const top = () => pileRef.current?.querySelector("[data-top]") ?? null;
    await g.move(top(), 900);
    await g.click();
    await g.wait(3000);
    await g.click();
    await g.wait(600);
    g.leave();
  });

  const topCard = pile[pile.length - 1];
  return (
    <div ref={frameRef} className={cx(t.frame, s.pc)}>
      <svg className={s.pcMap} aria-hidden="true">
        {route && <path key={route.k} d={route.d} pathLength={1} />}
      </svg>
      <header className={s.pcBar}>
        <b>Correo</b>
        <span>studio</span>
        <nav>
          <span>Places</span>
          <span>Prints</span>
          <span>Journal</span>
        </nav>
      </header>
      <div className={s.pcCopy}>
        <small>Travel photographer · based in Galicia, Spain</small>
        <h3>
          Postcards from <em>everywhere</em> I&apos;ve worked.
        </h3>
        <p>Weddings, hotels and brands that want their place to look the way it feels. Click a card to read the back.</p>
        <div className={s.pcCtas}>
          <button type="button" className={s.pcBook}>
            Book a shoot
          </button>
          <form
            className={s.pcJoin}
            onSubmit={(e) => {
              e.preventDefault();
              if (/@/.test(mail)) setJoined(true);
            }}
          >
            {joined ? (
              <span>✓ First postcard lands next month</span>
            ) : (
              <>
                <input value={mail} onChange={(e) => setMail(e.target.value)} placeholder="Email for a monthly postcard" aria-label="Email" />
                <button type="submit">Send me one</button>
              </>
            )}
          </form>
        </div>
      </div>
      {route && (
        <p key={route.k} className={s.pcFrom} aria-live="polite">
          <i aria-hidden="true">✈</i> Arriving from <b>{route.city}</b>
          {route.km !== "home" ? ` · ${route.km} km` : " · home"}
        </p>
      )}
      <div ref={pileRef} className={s.pcPile} onPointerEnter={() => (hoverRef.current = true)} onPointerLeave={() => (hoverRef.current = false)}>
        {pile.map((c, n) => {
          const p = photo(PC[c.i].id);
          const isTop = c === topCard;
          return (
            <button
              key={c.k}
              type="button"
              data-k={c.k}
              data-top={isTop ? "" : undefined}
              className={cx(s.pcCard, isTop && flipped && s.pcFlip)}
              style={{ transform: `translate(${c.dx}px, ${c.dy}px) rotate(${isTop && flipped ? 0 : c.rot}deg)`, zIndex: n }}
              tabIndex={isTop ? 0 : -1}
              aria-label={isTop ? `Postcard from ${p.city}. ${flipped ? "Turn back over" : "Turn over to read it"}` : undefined}
              aria-hidden={!isTop}
              onClick={() => isTop && setFlipped((v) => !v)}
            >
              <span className={s.pcInner}>
                <span className={s.pcFront}>
                  <img src={small(p.id)} alt="" draggable={false} />
                  <span className={s.pcGreet}>
                    <small>Greetings from</small>
                    <b style={{ backgroundImage: `url(${small(p.id)})` }}>{p.city}</b>
                  </span>
                </span>
                <span className={s.pcBack}>
                  <span className={s.pcMsg}>
                    <em>{PC[c.i].msg}</em>
                    <small>x, Correo</small>
                  </span>
                  <span className={s.pcAddr}>
                    <span className={s.pcStamp}>
                      <img src={small(p.id)} alt="" />
                    </span>
                    <span className={s.pcPost}>
                      {p.city.toUpperCase()}
                      <br />
                      2026
                    </span>
                    <i>To you</i>
                    <i />
                    <i />
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <button type="button" className={s.pcNext} onClick={send}>
        Next postcard →
      </button>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* PH4. Cameras. Four cameras on a turntable; flick through them, then  */
/* look through one. The view flies into its lens (or its screen) and   */
/* the shutter opens on what it shot. Press the shutter to wind on.     */
/* Each camera shoots its own way: blades, a blink, or a print.         */
/* ------------------------------------------------------------------ */

type Cam = { id: string; name: string; year: string; kind: "iris" | "print" | "screen"; shots: string[]; ox: number; oy: number; info: string };
const CAMS: Cam[] = [
  { id: "range", name: "The rangefinder", year: "1962 · 35mm", kind: "iris", shots: ["paris", "newyork", "madrid", "boston"], ox: 0.5, oy: 0.6, info: "1/250 · f/8 · 400" },
  { id: "tlr", name: "Twin lens", year: "1958 · 120 film", kind: "iris", shots: ["sofia-domes", "copenhagen-dome", "sofia-hall", "lisbon-tower"], ox: 0.5, oy: 0.7, info: "1/125 · f/11 · 100" },
  { id: "instant", name: "The instant", year: "1979 · prints", kind: "print", shots: ["boardwalk", "dunes", "field", "copenhagen-palace"], ox: 0.425, oy: 0.58, info: "Auto · flash off" },
  { id: "digital", name: "The digital", year: "2026 · 61 MP", kind: "screen", shots: ["lisbon-dome", "canal", "sofia-sun"], ox: 0.4325, oy: 0.57, info: "1/1000 · f/4 · 64" },
];

function CameraArt({ id, shot }: { id: string; shot: string }) {
  if (id === "range")
    return (
      <svg viewBox="0 0 400 260" aria-hidden="true">
        <defs>
          <linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f4f4f2" />
            <stop offset="0.45" stopColor="#b9bab8" />
            <stop offset="0.55" stopColor="#d9dad7" />
            <stop offset="1" stopColor="#8e8f8c" />
          </linearGradient>
          <pattern id="leather" width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill="#1b1a19" />
            <circle cx="2" cy="2" r="1.1" fill="#262523" />
            <circle cx="5" cy="5" r="0.9" fill="#121110" />
          </pattern>
          <radialGradient id="glass" cx="0.4" cy="0.35" r="0.75">
            <stop offset="0" stopColor="#6a7cb8" />
            <stop offset="0.35" stopColor="#2a2f58" />
            <stop offset="0.8" stopColor="#0c0d18" />
            <stop offset="1" stopColor="#000" />
          </radialGradient>
        </defs>
        <rect x="58" y="40" width="44" height="18" rx="4" fill="url(#chrome)" />
        <rect x="282" y="34" width="56" height="24" rx="5" fill="url(#chrome)" />
        <rect x="190" y="46" width="40" height="12" rx="2" fill="url(#chrome)" />
        <rect x="20" y="56" width="360" height="176" rx="20" fill="url(#chrome)" />
        <rect x="20" y="104" width="360" height="114" fill="url(#leather)" />
        <rect x="64" y="70" width="30" height="24" rx="4" fill="#222" stroke="#555" />
        <rect x="160" y="72" width="40" height="20" rx="3" fill="#e9e6dc" stroke="#888" />
        <rect x="258" y="66" width="60" height="30" rx="5" fill="url(#glass)" stroke="#666" />
        <circle cx="200" cy="156" r="70" fill="#121212" />
        <circle cx="200" cy="156" r="70" fill="none" stroke="#2c2c2c" strokeWidth="8" strokeDasharray="3 3" />
        <circle cx="200" cy="156" r="56" fill="url(#chrome)" />
        <circle cx="200" cy="156" r="46" fill="#151515" />
        <circle cx="200" cy="156" r="46" fill="none" stroke="#e8e8e8" strokeWidth="1" strokeDasharray="1 7" />
        <circle cx="200" cy="156" r="34" fill="url(#glass)" />
        <ellipse cx="186" cy="142" rx="12" ry="7" fill="#fff" opacity="0.35" transform="rotate(-30 186 142)" />
        <circle cx="214" cy="170" r="4" fill="#fff" opacity="0.18" />
      </svg>
    );
  if (id === "tlr")
    return (
      <svg viewBox="0 0 400 260" aria-hidden="true">
        <defs>
          <linearGradient id="tchrome" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8e8f8c" />
            <stop offset="0.4" stopColor="#f0f0ed" />
            <stop offset="1" stopColor="#9fa09d" />
          </linearGradient>
          <pattern id="tleather" width="5" height="5" patternUnits="userSpaceOnUse">
            <rect width="5" height="5" fill="#191817" />
            <circle cx="1.5" cy="1.5" r="1" fill="#24221f" />
          </pattern>
          <radialGradient id="tglass" cx="0.4" cy="0.35" r="0.75">
            <stop offset="0" stopColor="#7c6fae" />
            <stop offset="0.4" stopColor="#2b2550" />
            <stop offset="1" stopColor="#030308" />
          </radialGradient>
        </defs>
        <rect x="126" y="2" width="148" height="18" rx="3" fill="#111" />
        <rect x="118" y="14" width="164" height="240" rx="14" fill="url(#tleather)" />
        <rect x="118" y="14" width="164" height="240" rx="14" fill="none" stroke="#333" strokeWidth="2" />
        <rect x="140" y="30" width="120" height="196" rx="8" fill="url(#tchrome)" opacity="0.96" />
        <rect x="150" y="122" width="100" height="16" rx="3" fill="#1a1a1a" />
        <text x="200" y="134" textAnchor="middle" fontSize="10" fill="#ddd" letterSpacing="3" fontFamily="serif">
          DUO
        </text>
        <rect x="284" y="110" width="16" height="40" rx="5" fill="url(#tchrome)" />
        <circle cx="200" cy="78" r="42" fill="#151515" />
        <circle cx="200" cy="78" r="30" fill="url(#tglass)" />
        <ellipse cx="190" cy="68" rx="9" ry="5" fill="#fff" opacity="0.3" transform="rotate(-30 190 68)" />
        <circle cx="200" cy="182" r="46" fill="#151515" />
        <circle cx="200" cy="182" r="46" fill="none" stroke="#e5e5e5" strokeWidth="1" strokeDasharray="1 6" />
        <circle cx="200" cy="182" r="33" fill="url(#tglass)" />
        <ellipse cx="189" cy="171" rx="10" ry="6" fill="#fff" opacity="0.3" transform="rotate(-30 189 171)" />
      </svg>
    );
  if (id === "instant")
    return (
      <svg viewBox="0 0 400 260" aria-hidden="true">
        <defs>
          <radialGradient id="iglass" cx="0.4" cy="0.35" r="0.75">
            <stop offset="0" stopColor="#5f7a8f" />
            <stop offset="0.4" stopColor="#22303d" />
            <stop offset="1" stopColor="#020406" />
          </radialGradient>
          <linearGradient id="ibody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6f1e7" />
            <stop offset="1" stopColor="#dcd3c3" />
          </linearGradient>
        </defs>
        <rect x="40" y="34" width="320" height="206" rx="30" fill="url(#ibody)" />
        <rect x="40" y="170" width="320" height="70" rx="0" fill="#c4b190" />
        <rect x="40" y="200" width="320" height="40" rx="30" fill="#c4b190" />
        <rect x="70" y="226" width="260" height="6" rx="3" fill="#6b5b44" />
        <rect x="250" y="56" width="84" height="40" rx="8" fill="#fff" stroke="#bbb" />
        <rect x="256" y="62" width="72" height="28" rx="5" fill="#eaeef2" />
        <rect x="70" y="58" width="40" height="32" rx="6" fill="#222" />
        <circle cx="300" cy="130" r="12" fill="#d9472f" />
        <circle cx="170" cy="150" r="66" fill="#262626" />
        <circle cx="170" cy="150" r="56" fill="#1b1b1b" stroke="#444" strokeWidth="2" />
        <circle cx="170" cy="150" r="40" fill="url(#iglass)" />
        <ellipse cx="156" cy="136" rx="12" ry="7" fill="#fff" opacity="0.3" transform="rotate(-30 156 136)" />
      </svg>
    );
  return (
    <svg viewBox="0 0 400 260" aria-hidden="true">
      <defs>
        <linearGradient id="dbody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3b3e" />
          <stop offset="1" stopColor="#1c1d1f" />
        </linearGradient>
        <clipPath id="dscreen">
          <rect x="58" y="80" width="232" height="140" rx="8" />
        </clipPath>
      </defs>
      <rect x="64" y="14" width="96" height="44" rx="10" fill="#2a2b2e" />
      <rect x="84" y="22" width="56" height="26" rx="8" fill="#0b0b0c" />
      <rect x="30" y="44" width="340" height="196" rx="24" fill="url(#dbody)" />
      <rect x="300" y="44" width="70" height="196" rx="24" fill="#18191b" />
      <rect x="52" y="74" width="244" height="152" rx="12" fill="#050505" />
      <image href={small(shot)} x="58" y="80" width="232" height="140" preserveAspectRatio="xMidYMid slice" clipPath="url(#dscreen)" />
      <rect x="58" y="80" width="232" height="140" rx="8" fill="url(#dbody)" opacity="0.08" />
      <circle cx="334" cy="100" r="18" fill="#2b2c2f" stroke="#555" />
      <circle cx="334" cy="100" r="7" fill="#111" />
      <circle cx="334" cy="156" r="22" fill="#232427" stroke="#4a4a4a" />
      <circle cx="334" cy="200" r="7" fill="#c8402d" />
      <rect x="248" y="22" width="34" height="18" rx="9" fill="#2a2b2e" />
    </svg>
  );
}

export function CamerasHeroDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const camRefs = useRef<Array<HTMLDivElement | null>>([]);
  const nextRef = useRef<HTMLButtonElement>(null);
  const lookRef = useRef<HTMLButtonElement>(null);
  const shutterRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const [a, setA] = useState(0);
  const [phase, setPhase] = useState<"shelf" | "in" | "view" | "out">("shelf");
  const [shot, setShot] = useState(0);
  const [fire, setFire] = useState(0);
  const [entry, setEntry] = useState(-1);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const busy = useRef(false);
  const swipe = useRef<{ x: number } | null>(null);
  const cam = CAMS[a];

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setA(0);
      setPhase("shelf");
      setShot(0);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  const flick = (d: number) => phase === "shelf" && setA((x) => (x + d + CAMS.length) % CAMS.length);

  const look = () => {
    if (phase !== "shelf") return;
    const f = frameRef.current;
    const el = camRefs.current[a]?.querySelector("svg");
    if (f && el) {
      const fr = f.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      setOrigin({ x: ((r.left + r.width * cam.ox - fr.left) / fr.width) * 100, y: ((r.top + r.height * cam.oy - fr.top) / fr.height) * 100 });
    }
    setShot(0);
    setFire(fire + 1);
    setEntry(fire + 1);
    if (reduce()) return setPhase("view");
    setPhase("in");
    window.setTimeout(() => setPhase((p) => (p === "in" ? "view" : p)), 900);
  };
  const shoot = () => {
    if (phase !== "view" || busy.current) return;
    busy.current = true;
    setFire((n) => n + 1);
    const mid = cam.kind === "iris" ? 520 : cam.kind === "print" ? 260 : 180;
    window.setTimeout(() => setShot((x) => (x + 1) % cam.shots.length), mid);
    window.setTimeout(() => (busy.current = false), cam.kind === "print" ? 1400 : 1100);
  };
  const back = () => {
    if (phase !== "view") return;
    setPhase("out");
    window.setTimeout(() => setPhase("shelf"), 700);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1200);
    await g.move(nextRef.current, 800);
    await g.click();
    await g.wait(900);
    await g.click();
    await g.wait(900);
    await g.move(lookRef.current, 700);
    await g.click();
    await g.wait(2200);
    await g.move(shutterRef.current, 700);
    await g.click();
    await g.wait(2000);
    await g.click();
    await g.wait(2000);
    await g.move(backRef.current, 700);
    await g.click();
  });

  const showing = phase !== "shelf";
  const p = photo(cam.shots[shot]);
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.cm, showing && s.cmOn)}
      onPointerDown={(e) => {
        if (phase === "shelf" && !(e.target as HTMLElement).closest("button")) swipe.current = { x: e.clientX };
      }}
      onPointerUp={(e) => {
        const sw = swipe.current;
        swipe.current = null;
        if (sw && Math.abs(e.clientX - sw.x) > 30) flick(e.clientX < sw.x ? 1 : -1);
      }}
    >
      <header className={s.cmBar}>
        <b>Obturador</b>
        <nav>
          <span>Work</span>
          <span>Kit</span>
          <span>Prints</span>
        </nav>
        <button type="button" className={s.cmBook}>
          Book a shoot
        </button>
      </header>

      <div className={cx(s.cmShelf, phase === "in" && s.cmDive, phase === "view" && s.cmGone, phase === "out" && s.cmBack)} style={{ transformOrigin: `${origin.x}% ${origin.y}%` }}>
        <div className={s.cmCopy}>
          <small>Film and digital photography</small>
          <h3>
            Pick a camera. <em>Look through it.</em>
          </h3>
        </div>
        <div className={s.cmTurn}>
          {CAMS.map((c, i) => {
            let d = i - a;
            if (d > 2) d -= CAMS.length;
            if (d < -1) d += CAMS.length;
            return (
              <div
                key={c.id}
                ref={(el) => {
                  camRefs.current[i] = el;
                }}
                className={cx(s.cmCam, d === 0 && s.on)}
                style={{ ["--d" as string]: d, zIndex: 10 - Math.abs(d) }}
                onClick={() => (d === 0 ? look() : setA(i))}
                aria-hidden={d !== 0}
              >
                <CameraArt id={c.id} shot={c.shots[0]} />
              </div>
            );
          })}
          <span className={s.cmFloor} aria-hidden="true" />
        </div>
        <div className={s.cmPick}>
          <button type="button" aria-label="Previous camera" onClick={() => flick(-1)}>
            ←
          </button>
          <span key={a}>
            <b>{cam.name}</b>
            <small>
              {cam.year} · {cam.shots.length} frames
            </small>
          </span>
          <button ref={nextRef} type="button" aria-label="Next camera" onClick={() => flick(1)}>
            →
          </button>
          <button ref={lookRef} type="button" className={s.cmLook} onClick={look}>
            Look through it
          </button>
        </div>
      </div>

      {showing && (
        <div className={cx(s.cmView, phase === "out" && s.cmViewOut, s[`cm_${cam.kind}`])} style={{ ["--ox" as string]: `${origin.x}%`, ["--oy" as string]: `${origin.y}%` }}>
          {cam.kind === "print" ? (
            <>
              <img className={s.cmBlur} src={small(cam.shots[(shot + cam.shots.length - 1) % cam.shots.length])} alt="" />
              <figure key={`${shot}-${fire}`} className={s.cmPrint}>
                <img src={big(p.id)} alt={`${p.title}, ${p.city}`} />
                <figcaption>
                  {p.city}, {p.title.toLowerCase()}
                </figcaption>
              </figure>
            </>
          ) : (
            <img key={shot} className={cx(s.cmPhoto, cam.kind === "screen" && s.cmSlide)} src={big(p.id)} alt={`${p.title}, ${p.city}`} />
          )}
          {cam.kind === "iris" && (
            <div key={fire} className={cx(s.cmIris, fire === entry && s.cmIrisOpen)} aria-hidden="true">
              {Array.from({ length: 8 }, (_, i) => (
                <i key={i} style={{ ["--a" as string]: `${i * 45}deg` }} />
              ))}
            </div>
          )}
          {cam.kind === "screen" && <span key={fire} className={s.cmBlink} aria-hidden="true" />}
          {cam.kind === "print" && <span key={fire} className={s.cmFlash} aria-hidden="true" />}
          <div className={cx(s.cmHud, cam.kind === "screen" && s.cmHudScreen)}>
            <span className={s.cmCorners} aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            <p className={s.cmTop}>
              <span>{cam.name}</span>
              <span>
                {String(shot + 1).padStart(2, "0")} / {String(cam.shots.length).padStart(2, "0")}
              </span>
            </p>
            <p className={s.cmInfo}>
              <span>
                <b>{p.city}</b> · {p.title}
              </span>
              <span>{cam.info}</span>
            </p>
            <div className={s.cmCtl}>
              <button ref={backRef} type="button" onClick={back}>
                ← Cameras
              </button>
              <button ref={shutterRef} type="button" className={s.cmShutter} aria-label="Press the shutter" onClick={shoot}>
                <i />
              </button>
              <button type="button" className={s.cmBook}>
                Book a shoot
              </button>
            </div>
          </div>
        </div>
      )}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* PH5. Darkroom. Under a red safelight a sheet of paper lies in the    */
/* developer tray. Rock the tray (move over it, or press and hold) and  */
/* the picture comes up out of the white, the liquid wobbling as you    */
/* go. When it's done it's pegged on the line to dry, in full colour,   */
/* and a fresh sheet goes in. Hold-to-reveal, made about the craft.     */
/* ------------------------------------------------------------------ */

const DR = ["canal", "lisbon-tower", "boston", "sofia-sun", "field", "newyork"];

export function DarkroomHeroDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);
  const printRef = useRef<HTMLDivElement>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);
  const turbRef = useRef<SVGFETurbulenceElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const fid = `dr${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const st = useRef({ p: 0, energy: 0, hold: false, last: null as null | { x: number; y: number }, t: 0, fixing: false });
  const [sheet, setSheet] = useState(0);
  const [line, setLine] = useState<number[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const [fixed, setFixed] = useState(false);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      Object.assign(st.current, { p: 0, energy: 0, hold: false, t: 0, fixing: false });
      setSheet(0);
      setLine([]);
      setOpen(null);
      setFixed(false);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  const finish = useCallback(() => {
    const s0 = st.current;
    s0.fixing = true;
    setFixed(true);
    window.setTimeout(() => {
      setLine((l) => [...l.slice(-3), sheet]);
      setSheet((n) => n + 1);
      setFixed(false);
      Object.assign(st.current, { p: 0, energy: 0, t: 0, fixing: false });
    }, 1300);
  }, [sheet]);

  useVisibleLoop(frameRef, (dt) => {
    const s0 = st.current;
    const k = dt / 16.7;
    if (s0.hold) s0.energy = Math.min(1, s0.energy + 0.05 * k);
    s0.energy *= Math.pow(0.95, k);
    if (!s0.fixing && s0.p < 1) {
      s0.p = Math.min(1, s0.p + s0.energy * 0.006 * k);
      if (s0.energy > 0.05) s0.t += dt;
      if (s0.p >= 1) finish();
    }
    const pr = printRef.current;
    if (pr) pr.style.setProperty("--p", s0.p.toFixed(3));
    if (dispRef.current) dispRef.current.setAttribute("scale", (2 + s0.energy * 26).toFixed(1));
    if (turbRef.current) {
      const ph = performance.now() / 1000;
      turbRef.current.setAttribute("baseFrequency", `${(0.012 + Math.sin(ph * 1.3) * 0.002).toFixed(4)} ${(0.03 + Math.cos(ph) * 0.004).toFixed(4)}`);
    }
    if (trayRef.current) trayRef.current.style.setProperty("--tilt", `${(Math.sin(performance.now() / 260) * s0.energy * 3).toFixed(2)}deg`);
    if (timeRef.current) {
      const sec = Math.floor(s0.t / 1000);
      timeRef.current.textContent = `0:${String(sec).padStart(2, "0")}`;
    }
    if (ringRef.current) ringRef.current.style.strokeDashoffset = (1 - s0.p).toFixed(3);
  });

  const rock = (e: React.PointerEvent) => {
    const f = frameRef.current;
    if (!f) return;
    const pnt = localPoint(f, e.clientX, e.clientY);
    const s0 = st.current;
    if (s0.last) {
      const d = Math.hypot(pnt.x - s0.last.x, pnt.y - s0.last.y) / f.offsetWidth;
      s0.energy = Math.min(1, s0.energy + d * 2.2);
    }
    s0.last = pnt;
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(1200);
    // Rock the tray in loops until the first print comes up.
    for (let i = 0; i < 9 && g.alive(); i++) {
      await g.move([0.6, 0.45], 300);
      await g.move([0.82, 0.6], 300);
      await g.move([0.62, 0.72], 300);
      await g.move([0.8, 0.42], 300);
      if (st.current.fixing || line.length) break;
    }
    await g.wait(1800);
    const peg = frameRef.current?.querySelector("[data-peg]");
    if (peg) {
      await g.move(peg, 900);
      await g.click();
      await g.wait(2400);
      await g.move(frameRef.current?.querySelector("[data-close]") ?? null, 700);
      await g.click();
    }
  });

  const cur = DR[sheet % DR.length];
  const cp = photo(cur);
  return (
    <div ref={frameRef} className={cx(t.frame, s.dr)}>
      <svg className={s.drDefs} aria-hidden="true">
        <filter id={fid} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence ref={turbRef} type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="2" seed="3" />
          <feDisplacementMap ref={dispRef} in="SourceGraphic" scale="2" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <span className={s.drLamp} aria-hidden="true" />
      <header className={s.drBar}>
        <b>Plata</b>
        <span>hand-printed photography</span>
        <button type="button" className={s.drBook}>
          Book a shoot
        </button>
      </header>

      <div className={s.drLine} aria-label="Prints drying on the line">
        <span className={s.drString} aria-hidden="true" />
        {line.length === 0 && <small className={s.drEmpty}>Prints dry here</small>}
        {line.map((n, i) => {
          const ph = photo(DR[n % DR.length]);
          return (
            <button key={n} type="button" data-peg className={s.drPeg} style={{ ["--i" as string]: i }} onClick={() => setOpen(n)} aria-label={`Open the print: ${ph.title}, ${ph.city}`}>
              <i aria-hidden="true" />
              <img src={small(ph.id)} alt="" />
            </button>
          );
        })}
      </div>

      <div className={s.drCopy}>
        <small>Film, printed by hand in Galicia</small>
        <h3>
          Watch it <em>come up.</em>
        </h3>
        <p>Rock the tray: move over it, or press and hold. Every print I sell is made like this, one at a time.</p>
        <div className={s.drCtas}>
          <button type="button" className={s.drBook}>
            Book a shoot
          </button>
          <span>Prints from €60</span>
        </div>
      </div>

      <div
        ref={trayRef}
        className={s.drTray}
        onPointerMove={rock}
        onPointerLeave={() => {
          st.current.last = null;
          st.current.hold = false;
        }}
        onPointerDown={(e) => {
          st.current.hold = true;
          if (e.isTrusted) (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        }}
        onPointerUp={() => (st.current.hold = false)}
        onPointerCancel={() => (st.current.hold = false)}
        role="img"
        aria-label={`A print developing in the tray: ${cp.title}, ${cp.city}`}
      >
        <div className={s.drLiquid} style={{ filter: `url(#${fid})` }}>
          <div key={sheet} ref={printRef} className={cx(s.drPrint, fixed && s.drLift)}>
            <img src={big(cur)} alt="" draggable={false} />
          </div>
        </div>
        <span className={s.drSheen} aria-hidden="true" />
      </div>

      <div className={s.drTimer} aria-hidden="true">
        <svg viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="17" pathLength={1} />
          <circle ref={ringRef} cx="20" cy="20" r="17" pathLength={1} />
        </svg>
        <span>
          <small>Developer</small>
          <b ref={timeRef}>0:00</b>
        </span>
      </div>
      {fixed && (
        <p className={s.drFix} role="status">
          Fixed. Hanging it up to dry.
        </p>
      )}

      {open !== null && (
        <div className={s.drOpen} onClick={() => setOpen(null)}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={big(DR[open % DR.length])} alt={`${photo(DR[open % DR.length]).title}, ${photo(DR[open % DR.length]).city}`} />
            <figcaption>
              <small>{photo(DR[open % DR.length]).city}</small>
              <b>{photo(DR[open % DR.length]).title}</b>
              <span>Silver gelatin print, 30 × 40 cm, signed. €60.</span>
              <button type="button" className={s.drBook}>
                Buy this print
              </button>
            </figcaption>
            <button type="button" data-close className={s.drClose} aria-label="Close" onClick={() => setOpen(null)}>
              ×
            </button>
          </figure>
        </div>
      )}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
