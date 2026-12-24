"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "./showpiece";
import { CLOTHS } from "./cloths";
import s from "./minimap.module.css";

/* ------------------------------------------------------------------ */
/* N28. Minimap nav. Sixty-five years of cloth on one long roll, and    */
/* the roll again in miniature down the side. Hold it and it swells     */
/* under your finger like cloth over a thumb; drag and the page runs    */
/* with you. It's live: cut a swatch and there's a hole in both.        */
/* ------------------------------------------------------------------ */

const N = CLOTHS.length;

/** Fisheye about y0 with both ends pinned. m = 0 is no bend at all. */
const bend = (y: number, y0: number, H: number, m: number) => {
  const up = y < y0;
  const R = up ? y0 : H - y0;
  if (R < 1) return y;
  const x = Math.abs(y - y0) / R;
  const g = ((m + 1) * x) / (m * x + 1);
  return up ? y0 - g * R : y0 + g * R;
};
const unbend = (y: number, y0: number, H: number, m: number) => {
  const up = y < y0;
  const R = up ? y0 : H - y0;
  if (R < 1) return y;
  const g = Math.abs(y - y0) / R;
  const x = g / (m + 1 - m * g);
  return up ? y0 - x * R : y0 + x * R;
};

type Spot = { w: number; h: number; pos: Spring; cards: { x: number; y: number; w: number; h: number }[] };
/** The nearest height to y where a label this tall touches no card, or null if there isn't one. */
function clearOf(c: Spot, y: number, th: number, x0: number, x1: number, top: HTMLElement | null) {
  const gap = 12 + Math.min(1, Math.abs(c.pos.v) / 5200) * 74;
  const solid = c.cards.filter((r) => r.x < x1 && r.x + r.w > x0).map((r) => [r.y - c.pos.x - gap, r.y + r.h - c.pos.x + gap]);
  if (top && top.offsetWidth > x0) solid.push([-99, top.offsetHeight + 8]);
  const half = th / 2;
  const ok = (v: number) => v - half >= 8 && v + half <= c.h - 8 && solid.every(([a, b]) => v + half <= a || v - half >= b);
  const at = clamp(y, half + 8, c.h - half - 8);
  if (ok(at)) return at;
  const tries = solid.flatMap(([a, b]) => [a - half, b + half]).filter(ok);
  tries.sort((a, b) => Math.abs(a - at) - Math.abs(b - at));
  return tries.length && Math.abs(tries[0] - at) < c.h * 0.42 ? tries[0] : null;
}

export function MinimapNavDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLElement>(null);
  const cuts = useRef<Array<HTMLButtonElement | null>>([]);
  const links = useRef<Array<HTMLAnchorElement | null>>([]);
  const secs = useRef<Array<HTMLElement | null>>([]);
  const [tiles, setTiles] = useState<string[]>([]);
  const [cut, setCut] = useState<number[]>([]);
  const [here, setHere] = useState(0);
  const [tip, setTip] = useState(0);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    thin: 56,
    wide: 210,
    strip: null as HTMLCanvasElement | null,
    tops: [] as { y: number; h: number }[],
    total: 1,
    pos: { x: 0, v: 0 } as Spring,
    to: null as number | null,
    soft: false,
    y0: { x: 100, v: 0 } as Spring,
    yTo: 100,
    m: { x: 0, v: 0 } as Spring,
    held: false,
    over: false,
    focus: -1,
    cut: [] as number[],
    here: 0,
    tip: 0,
    // Where the page's own cards are, so the floating name can keep off them.
    cards: [] as { x: number; y: number; w: number; h: number }[],
    tipY: 0,
    tipO: 0,
  });

  /** The whole roll, printed small from the same blocks. */
  const print = () => {
    const c = st.current;
    const sc = scRef.current;
    if (!sc || !c.w) return;
    c.total = sc.scrollHeight;
    c.tops = secs.current.map((e) => ({ y: e?.offsetTop ?? 0, h: e?.offsetHeight ?? 1 }));
    c.cards = secs.current.flatMap((e) => {
      const l = e?.querySelector<HTMLElement>("[data-label]");
      return e && l ? [{ x: l.offsetLeft, y: e.offsetTop + l.offsetTop, w: l.offsetWidth, h: l.offsetHeight }] : [];
    });
    const k0 = c.wide / c.w;
    const px = Math.min(c.k, 12000 / (c.total * k0));
    const cv = document.createElement("canvas");
    cv.width = Math.round(c.wide * px);
    cv.height = Math.round(c.total * k0 * px);
    const g = cv.getContext("2d");
    if (!g) return;
    const k = cv.width / c.w;
    CLOTHS.forEach((cl, i) => {
      const r = c.tops[i];
      const size = Math.max(4, Math.round(cl.tile * k));
      const tc = document.createElement("canvas");
      tc.width = tc.height = size;
      const tg = tc.getContext("2d");
      if (!tg) return;
      tg.scale(size / cl.tile, size / cl.tile);
      cl.paint(tg, cl.tile);
      const pat = g.createPattern(tc, "repeat");
      g.fillStyle = pat ?? cl.patch;
      g.save();
      g.translate(0, r.y * k);
      g.fillRect(0, 0, cv.width, r.h * k + 1);
      g.restore();
      const label = secs.current[i]?.querySelector<HTMLElement>("[data-label]");
      if (label) {
        g.fillStyle = cl.patch;
        const [x, y, w, h] = [label.offsetLeft * k, (r.y + label.offsetTop) * k, label.offsetWidth * k, label.offsetHeight * k];
        g.fillRect(x, y, w, h);
        const name = label.querySelector("h3");
        const size2 = name ? parseFloat(getComputedStyle(name).fontSize) : 60;
        g.fillStyle = cl.ink;
        if (name) {
          g.font = `800 ${size2 * k}px ${getComputedStyle(name).fontFamily}`;
          g.textBaseline = "top";
          g.fillText(cl.name, x + name.offsetLeft * k, y + name.offsetTop * k, w * 0.86);
        }
      }
      if (c.cut.includes(i)) {
        // The hole where the swatch was.
        const o = secs.current[i]?.querySelector<HTMLElement>("[data-hole]");
        g.fillStyle = "#fff";
        if (o) g.fillRect(o.offsetLeft * k, (r.y + o.offsetTop) * k, o.offsetWidth * k, o.offsetHeight * k);
      }
    });
    c.strip = cv;
  };

  const drawMap = (dt: number) => {
    const c = st.current;
    const cv = canvasRef.current;
    const g = cv?.getContext("2d");
    const im = c.strip;
    if (!g || !cv || !im) return;
    const H = cv.height / c.k;
    const W = cv.width / c.k;
    const m = Math.max(0, c.m.x) * 2.4;
    const y0 = c.y0.x;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, W, H);
    const step = m > 0.01 ? 2 : 4;
    const swell = (y: number) => c.thin + (c.wide - c.thin) * clamp(c.m.x) * Math.exp(-Math.pow((y - y0) / Math.min(105, H * 0.15), 2));
    // A strip of shade first, so the swelling lifts off the page.
    g.shadowColor = "rgb(0 0 0 / 0.45)";
    g.shadowBlur = 22 * c.k;
    g.shadowOffsetX = -3 * c.k;
    g.fillStyle = "#fff";
    g.beginPath();
    g.moveTo(W + 20, -20);
    g.lineTo(W - c.thin - 3, -20);
    for (let y = 0; y <= H; y += 6) g.lineTo(W - swell(y) - 3, y);
    g.lineTo(W - c.thin - 3, H + 20);
    g.lineTo(W + 20, H + 20);
    g.fill();
    g.shadowColor = "transparent";
    for (let y = 0; y < H; y += step) {
      const a = unbend(y, y0, H, m) / H;
      const b = unbend(Math.min(H, y + step), y0, H, m) / H;
      const w = swell(y + step / 2);
      g.drawImage(im, 0, a * im.height, im.width, Math.max(0.5, (b - a) * im.height), W - w, y, w, step + 0.6);
    }
    // The part of the roll that's on screen.
    const v0 = bend((c.pos.x / c.total) * H, y0, H, m);
    const v1 = bend(((c.pos.x + c.h) / c.total) * H, y0, H, m);
    const mid = (v0 + v1) / 2;
    const fw = swell(mid);
    g.lineWidth = 7;
    g.strokeStyle = "#111";
    g.strokeRect(W - fw - 1, v0, fw + 12, Math.max(8, v1 - v0));
    g.lineWidth = 3;
    g.strokeStyle = "#fff";
    g.strokeRect(W - fw - 1, v0, fw + 12, Math.max(8, v1 - v0));
    const el = tipRef.current;
    if (el) {
      const o = clamp(c.m.x);
      const th = el.offsetHeight;
      const x1 = c.w - swell(y0) - 18;
      const x0 = x1 - el.offsetWidth - 50;
      const free = clearOf(c, y0, th, x0, x1, topRef.current);
      // A small move is followed. A jump past a card is made out of sight.
      const jump = free === null || Math.abs(free - c.tipY) > 40;
      if (free !== null && (!jump || c.tipO < 0.04)) c.tipY = free;
      const to = free === null || Math.abs(free - c.tipY) > 40 ? 0 : 1;
      c.tipO += (to - c.tipO) * (1 - Math.exp(-dt * (to ? 16 : 40)));
      if (Math.abs(to - c.tipO) < 0.01) c.tipO = to;
      // While it fades it mustn't sit on anything, so it only shows where it's clear.
      el.style.opacity = (to ? o * c.tipO : 0).toFixed(3);
      el.style.transform = `translate(${(-(swell(y0) + 18) + (1 - o) * 50).toFixed(1)}px, ${c.tipY.toFixed(1)}px) translateY(-50%)`;
    }
    const p = unbend(y0, y0, H, m) / H;
    const at = Math.max(0, c.tops.findIndex((r) => p * c.total < r.y + r.h));
    if (at !== c.tip) {
      c.tip = at;
      setTip(at);
    }
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    const sc = scRef.current;
    if (!sc) return false;
    let busy = false;
    if (c.to !== null) {
      spring(c.pos, c.to, c.soft ? 34 : 260, c.soft ? 11.6 : 32, dt);
      sc.scrollTop = c.pos.x;
      busy = true;
      if (!c.held && settled(c.pos, c.to, 0.4)) c.to = null;
    } else {
      c.pos.v = (sc.scrollTop - c.pos.x) / Math.max(dt, 0.001);
      c.pos.x = sc.scrollTop;
    }
    // Labels are pinned on, not printed, so they trail when the roll runs.
    const drag = clamp(c.pos.v / 5200, -1, 1);
    sc.style.setProperty("--drag", drag.toFixed(3));
    if (Math.abs(drag) > 0.004) busy = true;
    const want = c.held || c.focus >= 0 ? 1 : c.over ? 0.72 : 0;
    spring(c.m, want, 190, 19, dt);
    spring(c.y0, c.yTo, 420, 36, dt);
    if (!settled(c.m, want, 0.002) || !settled(c.y0, c.yTo, 0.1)) busy = true;
    const mid = c.pos.x + c.h * 0.5;
    const at = Math.max(0, c.tops.findIndex((r) => mid < r.y + r.h));
    if (at !== c.here) {
      c.here = at;
      setHere(at);
    }
    drawMap(dt);
    return busy || (c.m.x > 0.01 && c.tipO < 1 && c.tipO > 0);
  });

  const ready = useRef(print);
  useEffect(() => {
    ready.current = () => {
      print();
      wake();
    };
  });

  // Blocks are cut once, after mount, and handed to CSS to repeat.
  useEffect(() => {
    const id = window.setTimeout(() => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      setTiles(
        CLOTHS.map((c) => {
          const cv = document.createElement("canvas");
          cv.width = cv.height = c.tile * d;
          const g = cv.getContext("2d");
          g?.scale(d, d);
          if (g) c.paint(g, c.tile);
          return cv.toDataURL("image/png");
        }),
      );
    }, 0);
    const again = window.setTimeout(() => ready.current(), 900);
    return () => {
      window.clearTimeout(id);
      window.clearTimeout(again);
    };
  }, []);

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const cv = canvasRef.current;
    if (!cv || !w) return;
    c.w = w;
    c.h = h;
    const tall = w < h;
    c.thin = tall ? (w < 600 ? 40 : 56) : Math.max(56, w * 0.05);
    c.wide = tall ? (w < 600 ? 128 : 200) : Math.max(170, w * 0.155);
    c.k = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round((c.wide + 40) * c.k);
    cv.height = Math.round(h * c.k);
    cv.style.width = `${c.wide + 40}px`;
    ready.current();
  });

  const toY = (y: number, soft = false) => {
    const c = st.current;
    c.to = clamp((y / c.h) * c.total - c.h / 2, 0, c.total - c.h);
    c.soft = soft;
  };
  const go = (i: number) => {
    const c = st.current;
    const sc = scRef.current;
    const r = c.tops[i];
    if (!r || !sc) return;
    const to = clamp(r.y + (r.h - c.h) / 2, 0, c.total - c.h);
    if (still()) {
      sc.scrollTop = to;
      wake();
      return;
    }
    c.pos.x = sc.scrollTop;
    c.to = to;
    c.soft = true;
    wake();
  };

  useReset(playKey, () => {
    const c = st.current;
    c.to = null;
    c.held = c.over = false;
    c.focus = -1;
    c.cut = [];
    c.pos = { x: 0, v: 0 };
    if (scRef.current) scRef.current.scrollTop = 0;
    setCut([]);
    ready.current();
  });

  const snip = (i: number) => {
    const c = st.current;
    c.cut = c.cut.includes(i) ? c.cut.filter((x) => x !== i) : [...c.cut, i];
    setCut(c.cut);
    // After React has cut it out of the page.
    window.setTimeout(() => ready.current(), 30);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    const x = 1 - (st.current.thin * 0.5) / f.offsetWidth;
    await g.wait(700);
    await g.move([x, 0.1], 900);
    await g.wait(300);
    g.down();
    await g.move([x, 0.62], 2600);
    await g.move([x, 0.33], 1200);
    await g.wait(300);
    g.up();
    await g.wait(500);
    const b = cuts.current[st.current.here];
    await g.move(b, 800);
    await g.click();
    await g.wait(900);
    await g.move([x, 0.5], 700);
    g.down();
    await g.move([x, 0.97], 1500);
    g.up();
    await g.wait(300);
    await g.move([0.4, 0.6], 700);
    await g.wait(900);
  });

  const local = (e: React.PointerEvent) => {
    const m = mapRef.current;
    return m ? clamp(localPoint(m, e.clientX, e.clientY).y, 0, st.current.h) : 0;
  };
  const drop = () => {
    const c = st.current;
    c.held = false;
    wake();
  };
  const cost = cut.length * 2;

  return (
    <div ref={frameRef} className={cx(t.frame, s.mm)}>
      <div
        ref={scRef}
        className={cx(t.scroller, full && t.free, s.roll)}
        onScroll={wake}
        onWheel={() => (st.current.to = null)}
        onPointerDown={() => (st.current.to = null)}
      >
        {CLOTHS.map((c, i) => (
          <section
            key={c.name}
            ref={(el) => {
              secs.current[i] = el;
            }}
            className={cx(s.cloth, c.side === "r" && s.right)}
            style={{ ["--tall" as string]: c.tall, ["--patch" as string]: c.patch, ["--ink" as string]: c.ink, zIndex: N - i, backgroundImage: tiles[i] ? `url(${tiles[i]})` : undefined, backgroundSize: `${c.tile}px`, backgroundColor: c.patch }}
          >
            {cut.includes(i) && <i className={s.hole} data-hole aria-hidden="true" />}
            <div className={s.label} data-label>
              <b>{c.year}</b>
              <h3>{c.name}</h3>
              <p>{c.line}</p>
              <div>
                <span>&euro;{c.price} a metre</span>
                <button
                  ref={(el) => {
                    cuts.current[i] = el;
                  }}
                  type="button"
                  aria-pressed={cut.includes(i)}
                  onClick={() => snip(i)}
                >
                  {cut.includes(i) ? "Swatch cut" : "Cut me a swatch"}
                </button>
              </div>
            </div>
          </section>
        ))}
      </div>

      <header ref={topRef} className={s.top}>
        <b>Halloran Mill</b>
        <span aria-live="polite">{cut.length ? `${cut.length} ${cut.length === 1 ? "swatch" : "swatches"}, €${cost} posted` : "Every cloth since 1961"}</span>
      </header>

      <nav
        ref={mapRef}
        className={s.map}
        aria-label="Cloths by year"
        onPointerEnter={(e) => {
          if (e.pointerType === "touch") return;
          const c = st.current;
          c.over = true;
          c.yTo = local(e);
          if (c.m.x < 0.05) c.y0 = { x: c.yTo, v: 0 };
          wake();
        }}
        onPointerDown={(e) => {
          const c = st.current;
          if (e.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
          c.held = true;
          c.yTo = local(e);
          if (c.m.x < 0.05) c.y0 = { x: c.yTo, v: 0 };
          c.pos.x = scRef.current?.scrollTop ?? 0;
          toY(c.yTo);
          wake();
        }}
        onPointerMove={(e) => {
          const c = st.current;
          c.yTo = local(e);
          if (c.held) toY(c.yTo);
          wake();
        }}
        onPointerUp={drop}
        onPointerCancel={drop}
        onPointerLeave={() => {
          st.current.over = false;
          drop();
        }}
        onKeyDown={(e) => {
          const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
          if (!d) return;
          e.preventDefault();
          const at = links.current.findIndex((a) => a === document.activeElement);
          links.current[clamp(at + d, 0, N - 1)]?.focus({ preventScroll: true });
        }}
      >
        <canvas ref={canvasRef} aria-hidden="true" />
        <ul>
          {CLOTHS.map((c, i) => (
            <li key={c.name}>
              <a
                ref={(el) => {
                  links.current[i] = el;
                }}
                href={`#${c.name.toLowerCase().replace(/ /g, "-")}`}
                draggable={false}
                aria-current={here === i ? "location" : undefined}
                onFocus={(e) => {
                  if (!e.currentTarget.matches(":focus-visible")) return;
                  const k = st.current;
                  const r = k.tops[i];
                  k.focus = i;
                  k.yTo = r ? ((r.y + r.h / 2) / k.total) * k.h : 0;
                  wake();
                }}
                onBlur={() => {
                  st.current.focus = -1;
                  wake();
                }}
                onClick={(e) => {
                  e.preventDefault();
                  // A press has already gone there; this is for keyboards.
                  if (e.detail === 0) go(i);
                }}
              >
                {c.year}, {c.name}
              </a>
            </li>
          ))}
        </ul>
        <div ref={tipRef} className={s.tip} aria-hidden="true">
          <b>{CLOTHS[tip].year}</b>
          {CLOTHS[tip].name}
        </div>
      </nav>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
