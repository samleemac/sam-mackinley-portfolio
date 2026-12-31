"use client";

import { useCallback, useEffect, useRef } from "react";
import { reducedMotion } from "../transitions/motion";

// The few things all ten showpiece navs share: a frame loop that sleeps, a
// spring, a size watcher and a little WebGL plumbing. Everything that gives
// a demo its character lives in its own file.

/** One frame of work. Say true to be called again, false to go to sleep. */
export type Step = (dt: number, now: number) => boolean;

/**
 * A loop that runs only while there's something to do and the demo is on
 * screen. Call the function it returns to wake it.
 */
export function useLoop(frameRef: React.RefObject<HTMLElement | null>, step: Step) {
  const stepRef = useRef(step);
  const st = useRef({ raf: 0, last: 0, seen: true, want: true });
  useEffect(() => {
    stepRef.current = step;
  });

  const wake = useCallback(() => {
    const s = st.current;
    s.want = true;
    if (s.raf || !s.seen) return;
    s.last = 0;
    const tick = (now: number) => {
      // A dropped frame or a sleeping tab must not fling the springs.
      const dt = s.last ? Math.min(0.05, (now - s.last) / 1000) : 1 / 60;
      s.last = now;
      s.want = stepRef.current(dt, now);
      s.raf = s.want && s.seen ? requestAnimationFrame(tick) : 0;
    };
    s.raf = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const el = frameRef.current;
    const s = st.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      s.seen = e.isIntersecting;
      if (s.seen && s.want) wake();
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [frameRef, wake]);

  return wake;
}

export type Spring = { x: number; v: number };

/** Move a spring towards `to`. Stepped finely, so stiff ones stay steady. */
export function spring(s: Spring, to: number, stiff: number, damp: number, dt: number) {
  const n = Math.max(1, Math.ceil(dt / 0.006));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    s.v += (stiff * (to - s.x) - damp * s.v) * h;
    s.x += s.v * h;
  }
  return s.x;
}

export const settled = (s: Spring, to: number, near = 0.001) => Math.abs(s.x - to) < near && Math.abs(s.v) < near * 8;

/** The same scatter of numbers, 0 to 1, on the server and in every browser. (Math.sin isn't.) */
export function scatter(i: number, k: number) {
  let t = (i * 374761393 + k * 668265263 + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return Math.round((((t ^ (t >>> 14)) >>> 0) / 4294967296) * 1000) / 1000;
}

/** Calls back with the frame's own size, now and whenever it changes. */
export function useFrameSize(frameRef: React.RefObject<HTMLElement | null>, onSize: (w: number, h: number) => void) {
  const cb = useRef(onSize);
  useEffect(() => {
    cb.current = onSize;
  });
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => cb.current(el.offsetWidth, el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [frameRef]);
}

/** Runs `reset` each time the gallery asks for a replay. */
export function useReset(playKey: number, reset: () => void) {
  const cb = useRef(reset);
  useEffect(() => {
    cb.current = reset;
  });
  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => cb.current(), 0);
    return () => window.clearTimeout(id);
  }, [playKey]);
}

/** Backing-store scale: sharp, but never more pixels than a laptop can push. */
export const dprFor = (w: number, h: number, cap = 2.6e6) => Math.min(2, window.devicePixelRatio || 1, Math.sqrt(cap / Math.max(1, w * h)));

/** The real family name behind one of the page's font variables, for canvas. */
export const family = (el: HTMLElement, name: string) => getComputedStyle(el).getPropertyValue(name).trim() || "sans-serif";

/** Waits for that font. Never fails: the fallback face may not exist on this machine, and that's fine. */
export const fontReady = (el: HTMLElement, name: string, weight = "400") =>
  document.fonts.load(`${weight} 60px ${family(el, name).split(",")[0]}`).then(
    () => undefined,
    () => undefined,
  );

export const still = reducedMotion;

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* ---------- WebGL ---------- */

export function program(gl: WebGLRenderingContext, vs: string, fs: string) {
  const p = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const sh = gl.createShader(type);
    if (!sh) throw new Error("no shader");
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
    gl.attachShader(p, sh);
  }
  gl.linkProgram(p);
  const seen = new Map<string, WebGLUniformLocation | null>();
  const u = (name: string) => {
    if (!seen.has(name)) seen.set(name, gl.getUniformLocation(p, name));
    return seen.get(name) ?? null;
  };
  return { p, u };
}

export function texture(gl: WebGLRenderingContext, src: TexImageSource | null, mip = false) {
  const tx = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tx);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
  return tx;
}

export const loadImage = (name: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = no;
    im.src = `/studio/media/${name}.webp`;
  });
