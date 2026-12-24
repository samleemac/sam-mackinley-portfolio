import { dprFor } from "./navs/showpiece";

/** Size a canvas to its frame, sharp but not wasteful. Says how many real pixels go to one of ours. */
export function fit(cv: HTMLCanvasElement | null, w: number, h: number, cap?: number) {
  const k = dprFor(w, h, cap);
  if (cv) {
    cv.width = Math.round(w * k);
    cv.height = Math.round(h * k);
  }
  return k;
}

/** An off-screen canvas, already scaled. */
export function sheet(w: number, h: number, k = 1) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w * k));
  c.height = Math.max(1, Math.ceil(h * k));
  const g = c.getContext("2d")!;
  g.scale(k, k);
  return { c, g };
}
