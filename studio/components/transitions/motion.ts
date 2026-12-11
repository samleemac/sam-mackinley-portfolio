// Small motion helpers for the transition demos: cubic-bezier easing as a
// function (the curves measured from the reference video), a rAF tween, and
// an eased scroll for the scroll-driven section demos.

export type Ease = (t: number) => number;

export function bezier(x1: number, y1: number, x2: number, y2: number): Ease {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sx = (s: number) => ((ax * s + bx) * s + cx) * s;
  const sy = (s: number) => ((ay * s + by) * s + cy) * s;
  const dx = (s: number) => (3 * ax * s + 2 * bx) * s + cx;
  return (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let s = t;
    for (let i = 0; i < 8; i++) {
      const err = sx(s) - t;
      const d = dx(s);
      if (Math.abs(err) < 1e-5) break;
      if (Math.abs(d) < 1e-6) break;
      s -= err / d;
    }
    if (s < 0 || s > 1 || Math.abs(sx(s) - t) > 1e-3) {
      let lo = 0;
      let hi = 1;
      for (let i = 0; i < 30; i++) {
        s = (lo + hi) / 2;
        if (sx(s) < t) lo = s;
        else hi = s;
      }
    }
    return sy(s);
  };
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

type TweenOptions = {
  duration: number;
  ease?: Ease;
  onUpdate: (value: number) => void;
  onDone?: () => void;
};

// Runs onUpdate(eased 0..1) every frame. Returns a cancel function.
export function tween({ duration, ease = (t) => t, onUpdate, onDone }: TweenOptions) {
  let raf = 0;
  const t0 = performance.now();
  const frame = (now: number) => {
    const t = clamp((now - t0) / duration);
    onUpdate(ease(t));
    if (t < 1) raf = requestAnimationFrame(frame);
    else onDone?.();
  };
  onUpdate(0);
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

// The presenter's scrolls in the video: a quick push, a glide, a soft stop.
export const scrollEase = bezier(0.45, 0.05, 0.2, 1);

// Eased scroll of an element. With reduced motion, a quick fade instead.
export function scrollToEased(
  el: HTMLElement,
  to: number,
  duration: number,
  onDone?: () => void,
): () => void {
  if (reducedMotion()) {
    const anim = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: "forwards" });
    let cancelled = false;
    anim.onfinish = () => {
      if (cancelled) return;
      el.scrollTop = to;
      el.dispatchEvent(new Event("scroll"));
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
      anim.cancel();
      onDone?.();
    };
    return () => {
      cancelled = true;
      anim.cancel();
    };
  }
  const from = el.scrollTop;
  return tween({
    duration,
    ease: scrollEase,
    onUpdate: (v) => {
      el.scrollTop = from + (to - from) * v;
    },
    onDone,
  });
}

// Deterministic pseudo-random numbers (same pattern every visit).
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
