// Shared by the second set of footers: a loop that sleeps, pointer positions
// that survive the scaled-down previews, and a few small readers.

import { reducedMotion, type Mode } from "../engine";

export type RGB = [number, number, number];

/** A palette colour as three numbers from 0 to 1. */
export function rgb(root: HTMLElement, name: string): RGB {
  const v = getComputedStyle(root).getPropertyValue(name).trim();
  return hex(v);
}
export function hex(v: string): RGB {
  const n = parseInt(v.replace("#", "").slice(0, 6), 16) || 0;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
export const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const css = (c: RGB, a = 1) => `rgb(${Math.round(c[0] * 255)} ${Math.round(c[1] * 255)} ${Math.round(c[2] * 255)} / ${a})`;

/** The same run of "random" numbers every time, so nothing jumps on a rebuild. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Where a pointer is inside an element, in the element's own pixels. */
export function at(el: HTMLElement, e: { clientX: number; clientY: number }) {
  const r = el.getBoundingClientRect();
  const z = el.offsetWidth / (r.width || 1);
  return { x: (e.clientX - r.left) * z, y: (e.clientY - r.top) * z };
}

/** Links in the demos are real links that go nowhere. */
export function still(root: HTMLElement) {
  root.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).closest("a")) e.preventDefault();
  });
}

export function whenFont(root: HTMLElement, el: HTMLElement, text: string, then: (family: string) => void) {
  const s = getComputedStyle(el);
  const go = () => {
    if (root.isConnected) then(s.fontFamily);
  };
  loadFont(s.fontFamily, text, `${s.fontStyle} ${s.fontWeight}`).then(go);
}

/** Only the first family: the metric fallbacks behind it can fail to load. */
export const loadFont = (family: string, text: string, style = "400") =>
  document.fonts.load(`${style} 100px ${family.split(",")[0]}`, text || "A").then(() => true, () => false);

/** How many canvas pixels per CSS pixel: previews are shown at under half size. */
export const density = (mode: Mode, cap = 2) => (mode === "preview" ? 0.75 : Math.min(cap, window.devicePixelRatio || 1));

/**
 * Sizes a canvas to its box. True when it changed. Resizing wipes a canvas,
 * so the old picture is stretched over the new one until the next frame:
 * without it, a slow phone shows a blank footer each time it asks for less.
 */
export function fitCanvas(cv: HTMLCanvasElement, k: number, box: HTMLElement = cv) {
  const w = Math.max(2, Math.round(box.clientWidth * k));
  const h = Math.max(2, Math.round(box.clientHeight * k));
  if (cv.width === w && cv.height === h) return false;
  let old: HTMLCanvasElement | null = null;
  if (cv.dataset.sized) {
    old = document.createElement("canvas");
    old.width = cv.width;
    old.height = cv.height;
    old.getContext("2d")?.drawImage(cv, 0, 0);
  }
  cv.width = w;
  cv.height = h;
  cv.dataset.sized = "1";
  if (old) cv.getContext("2d")?.drawImage(old, 0, 0, w, h);
  return true;
}

export type Ticker = { wake: () => void; poke: () => void; stop: () => void; seen: () => boolean };

/**
 * One loop per footer. It runs while the footer is on screen and frame()
 * keeps returning true, and sleeps otherwise. In the gallery it also stops
 * when the page's own preview loop does (that's what poke is for), so
 * nothing runs behind an open test drive.
 */
export function ticker(root: HTMLElement, el: HTMLElement, mode: Mode, frame: (dt: number, now: number) => boolean, cap = 0.05): Ticker {
  let raf = 0;
  let last = 0;
  let seen = false;
  let poked = 0;
  let asleep = false;
  let dead = false;
  const allowed = () => !dead && seen && root.isConnected && !document.hidden && (mode === "live" || performance.now() - poked < 300);
  const run = (now: number) => {
    raf = 0;
    if (!allowed()) return;
    const dt = Math.min(cap, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (frame(dt, now / 1000) && !reducedMotion()) raf = requestAnimationFrame(run);
    else asleep = true;
  };
  const go = () => {
    if (raf || !allowed()) return;
    last = 0;
    asleep = false;
    raf = requestAnimationFrame(run);
  };
  const io = new IntersectionObserver((list) => {
    seen = list[list.length - 1].isIntersecting;
    if (seen) go();
  });
  io.observe(el);
  const shown = () => !document.hidden && go();
  document.addEventListener("visibilitychange", shown);
  return {
    wake: go,
    poke() {
      poked = performance.now();
      if (!asleep) go();
    },
    stop() {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", shown);
    },
    seen: () => seen,
  };
}

/** Watches how long frames take and asks for fewer pixels when they're slow. */
export function thrift(lower: () => void) {
  let n = 0;
  let sum = 0;
  let k = 1;
  return {
    k: () => k,
    note(dt: number) {
      sum += dt;
      if (++n < 40) return;
      if (sum / n > 0.024 && k > 0.45) {
        k *= 0.75;
        lower();
      }
      n = 0;
      sum = 0;
    },
  };
}

/**
 * Sets a name as large as its box allows, on two lines when it has a space
 * and that makes it bigger. Returns the size used.
 */
export function fitName(el: HTMLElement, box: HTMLElement, name: string, max: number, tall = Infinity, leading = 0.9) {
  const words = name.split(" ").filter(Boolean);
  const ways = [[name]];
  for (let i = 1; i < words.length; i++) ways.push([words.slice(0, i).join(" "), words.slice(i).join(" ")]);
  el.style.whiteSpace = "nowrap";
  el.style.width = "max-content";
  el.style.fontSize = "100px";
  let best = { size: 0, lines: ways[0] };
  for (const lines of ways) {
    let w = 0;
    for (const l of lines) {
      el.textContent = l;
      w = Math.max(w, el.offsetWidth);
    }
    const size = Math.min(max, (box.clientWidth * 99.5) / Math.max(1, w), tall / lines.length / leading);
    if (size > best.size * 1.15) best = { size, lines };
  }
  el.style.width = "";
  el.style.fontSize = `${best.size.toFixed(1)}px`;
  el.replaceChildren(...best.lines.flatMap((l, i) => (i ? [document.createElement("br"), l] : [l])));
  return best.size;
}
