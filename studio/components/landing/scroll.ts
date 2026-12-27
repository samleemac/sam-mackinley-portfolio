"use client";

import { useEffect, useRef } from "react";

// The one scroll engine all seven landing pages share. A page says which of
// its sections stay put while you scroll (pin) and which just pass by (pass),
// and gets back a number from 0 to 1 for each, eased a little so a mouse
// wheel's clicks don't show. It sleeps whenever nothing's moving.

export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** How far v has got from a to b, 0 to 1. */
export const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
/** The same, with a soft start and a soft stop. */
export const ease = (v: number, a = 0, b = 1) => {
  const t = span(v, a, b);
  return t * t * (3 - 2 * t);
};
/** Up from a to b, holds, then back down from c to d. */
export const hump = (v: number, a: number, b: number, c: number, d: number) => Math.min(ease(v, a, b), 1 - ease(v, c, d));

type Draw = (p: number, s: Scroller) => void;
type Track = { el: HTMLElement; draw: Draw; kind: "pin" | "pass"; top: number; height: number; last: number; still: number };

export class Scroller {
  /** Eased scroll position, and how fast it's moving in pixels a second. */
  y = 0;
  v = 0;
  w = 0;
  h = 0;
  /** True when the visitor's asked for less movement. Pages then lay flat. */
  still = false;
  private tracks: Track[] = [];
  private ticks: ((dt: number, s: Scroller) => boolean | void)[] = [];
  private raf = 0;
  private last = 0;
  private offs: (() => void)[] = [];
  private dead = false;

  constructor(public root: HTMLElement) {
    this.still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /** A tall section with something sticky inside: 0 as it sticks, 1 as it lets go. */
  pin(el: HTMLElement | null, draw: Draw, still = 1) {
    if (el) this.tracks.push({ el, draw, kind: "pin", top: 0, height: 0, last: NaN, still });
  }
  /** Any section: 0 as its top edge comes in at the bottom, 1 as its bottom edge leaves at the top. */
  pass(el: HTMLElement | null, draw: Draw, still = 0.5) {
    if (el) this.tracks.push({ el, draw, kind: "pass", top: 0, height: 0, last: NaN, still });
  }
  /** Runs every frame while the page is awake. Say true to keep it awake. */
  tick(fn: (dt: number, s: Scroller) => boolean | void) {
    this.ticks.push(fn);
  }
  on<K extends keyof WindowEventMap>(name: K, fn: (e: WindowEventMap[K]) => void) {
    window.addEventListener(name, fn, { passive: true });
    this.offs.push(() => window.removeEventListener(name, fn));
  }

  measure() {
    // The layout viewport, so a phone's address bar sliding away doesn't make everything jump.
    this.w = this.root.clientWidth;
    this.h = window.innerHeight;
    for (const t of this.tracks) {
      const r = t.el.getBoundingClientRect();
      t.top = r.top + window.scrollY;
      t.height = r.height;
      t.last = NaN;
    }
  }

  start() {
    this.y = window.scrollY;
    this.measure();
    this.root.dataset.awake = "";
    const again = () => {
      if (this.dead) return;
      this.measure();
      this.wake();
    };
    const ro = new ResizeObserver(again);
    ro.observe(this.root);
    this.offs.push(() => ro.disconnect());
    this.on("scroll", () => this.wake());
    this.on("resize", again);
    this.wake();
  }

  wake = () => {
    if (this.raf || this.dead) return;
    this.last = 0;
    this.raf = requestAnimationFrame(this.step);
  };

  private step = (now: number) => {
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 1 / 60;
    this.last = now;
    const to = window.scrollY;
    const was = this.y;
    this.y = this.still || Math.abs(to - this.y) < 0.4 ? to : this.y + (to - this.y) * (1 - Math.exp(-dt * 11));
    this.v = (this.y - was) / dt;
    for (const t of this.tracks) {
      const p = this.still
        ? t.still
        : t.kind === "pin"
          ? clamp((this.y - t.top) / Math.max(1, t.height - this.h))
          : clamp((this.y + this.h - t.top) / Math.max(1, t.height + this.h));
      if (p !== t.last) {
        t.last = p;
        t.draw(p, this);
      }
    }
    let more = this.y !== to;
    for (const f of this.ticks) if (f(dt, this) && !this.still) more = true;
    this.raf = more ? requestAnimationFrame(this.step) : 0;
  };

  stop() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.offs.forEach((f) => f());
  }

  /** Scroll so that a pinned section sits at p. For buttons that jump to a moment. */
  goto(el: HTMLElement | null, p: number) {
    const t = this.tracks.find((x) => x.el === el);
    if (!t) return;
    if (this.still) {
      // Nothing's pinned when the page lies flat, so just show that moment.
      t.still = p;
      t.last = NaN;
      this.wake();
      return;
    }
    window.scrollTo({ top: t.top + p * Math.max(0, t.height - this.h), behavior: "smooth" });
  }
}

/** Sets a page up once, and tidies it away when the visitor leaves. */
export function useScroller(root: React.RefObject<HTMLElement | null>, setup: (s: Scroller, $: <T extends HTMLElement = HTMLElement>(sel: string) => T) => void | (() => void)) {
  const api = useRef<Scroller | null>(null);
  const run = useRef(setup);
  useEffect(() => {
    if (!root.current) return;
    const s = new Scroller(root.current);
    api.current = s;
    const el = root.current;
    const off = run.current(s, (sel) => el.querySelector(sel) as never);
    s.start();
    return () => {
      s.stop();
      off?.();
      api.current = null;
    };
  }, [root]);
  return api;
}

/* ---------- Film: a clip you scroll through ---------- */

/**
 * A short clip as numbered pictures on a canvas. They load coarse to fine
 * (every eighth, then every fourth, and so on), so there's always something
 * close to draw however fast somebody scrolls.
 */
export class Film {
  private imgs: (HTMLImageElement | null)[];
  private ctx: CanvasRenderingContext2D;
  private started = false;
  private dead = false;
  at = 0;
  constructor(
    public canvas: HTMLCanvasElement,
    private dir: string,
    private count: number,
    private onLoad: () => void,
    /** Where to hold the picture when the screen's a different shape from it. */
    private place: (cw: number, ch: number, iw: number, ih: number, f: number) => [number, number, number, number] = cover(),
    /** What shows round the picture, if it doesn't fill the canvas. */
    private fill = "#000",
  ) {
    this.imgs = new Array(count).fill(null);
    this.ctx = canvas.getContext("2d", { alpha: false })!;
  }
  load() {
    if (this.started) return;
    this.started = true;
    const small = window.innerWidth * Math.min(2, window.devicePixelRatio || 1) < 1500;
    const order: number[] = [];
    const seen = new Set<number>();
    for (const step of [this.count - 1, 16, 8, 4, 2, 1])
      for (let i = 0; i < this.count; i += step)
        if (!seen.has(i)) {
          seen.add(i);
          order.push(i);
        }
    let next = 0;
    const one = () => {
      if (this.dead || next >= order.length) return;
      const i = order[next++];
      const im = new Image();
      im.decoding = "async";
      im.onload = () => {
        const done = () => {
          this.imgs[i] = im;
          if (!this.dead && Math.abs(i - this.at * (this.count - 1)) < 9) this.onLoad();
          one();
        };
        im.decode().then(done, done);
      };
      im.onerror = one;
      im.src = `${this.dir}/${small ? "s" : ""}${String(i).padStart(3, "0")}.webp`;
    };
    for (let k = 0; k < 5; k++) one();
  }
  size() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const d = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / Math.max(1, w * h)));
    const cw = Math.round(w * d);
    const ch = Math.round(h * d);
    if (cw && (this.canvas.width !== cw || this.canvas.height !== ch)) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }
  }
  private near(i: number) {
    for (let d = 0; d < this.count; d++) {
      const a = this.imgs[i - d] ?? this.imgs[i + d];
      if (a) return a;
    }
    return null;
  }
  /** Draw the clip at f, 0 to 1. */
  draw(f: number) {
    this.at = f;
    this.size();
    const { width: w, height: h } = this.canvas;
    const x = clamp(f) * (this.count - 1);
    const i = Math.floor(x);
    const a = this.near(i);
    if (!a || !w) return;
    const [dx, dy, dw, dh] = this.place(w, h, a.naturalWidth, a.naturalHeight, f);
    this.ctx.globalAlpha = 1;
    if (dx > 0 || dy > 0 || dx + dw < w || dy + dh < h) {
      this.ctx.fillStyle = this.fill;
      this.ctx.fillRect(0, 0, w, h);
    }
    this.ctx.drawImage(a, dx, dy, dw, dh);
    // Between two pictures, show some of both: it reads as smoother movement.
    const b = this.imgs[i] ? this.imgs[i + 1] : null;
    if (b && x - i > 0.04) {
      this.ctx.globalAlpha = x - i;
      this.ctx.drawImage(b, dx, dy, dw, dh);
      this.ctx.globalAlpha = 1;
    }
  }
  stop() {
    this.dead = true;
    this.imgs = [];
  }
}

/** Fill the canvas, keeping the point (fx, fy) of the picture as near the middle as it'll go. */
export const cover =
  (fx = 0.5, fy = 0.5, zoom = 1) =>
  (cw: number, ch: number, iw: number, ih: number): [number, number, number, number] => {
    const k = Math.max(cw / iw, ch / ih) * zoom;
    const w = iw * k;
    const h = ih * k;
    return [clamp(cw / 2 - w * fx, cw - w, 0), clamp(ch / 2 - h * fy, ch - h, 0), w, h];
  };

/** Where the layout lives on the web. */
export const LP = "/studio/media/lp";
export const src = (path: string) => `${LP}/${path}.webp`;
/** A big and a small file of the same picture, for srcSet. */
export const set = (path: string, big: number, small: number) => `${LP}/${path}-s.webp ${small}w, ${LP}/${path}.webp ${big}w`;
