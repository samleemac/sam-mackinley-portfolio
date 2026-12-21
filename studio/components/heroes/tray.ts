// The developer tray, worked out rather than drawn. Two small simulations
// share one grid: the liquid is a height field that follows the wave
// equation, and the paper under it keeps a separate development time for
// every spot. Liquid that moves brings fresh developer, so the parts of the
// picture you rock over come up first, shadows before highlights, which is
// how a real print behaves. Drawn on the processor, so it needs no WebGL.

const GW = 132;
const TW = 330;
const TH = 440;
/** Average development time at which the print is done. */
const DONE = 3.4;

export type Tray = {
  resize: (w: number, h: number) => void;
  setPhoto: (img: HTMLImageElement) => void;
  /** Drop a new sheet in, blank, with a splash. */
  drop: () => void;
  /** Take the sheet out, leaving only liquid. */
  lift: () => void;
  /** Push the liquid at a point (fractions of the tray). */
  stir: (x: number, y: number, force: number) => void;
  step: (dt: number, tilt: number) => number;
  draw: () => void;
  finishAll: () => void;
  /** Where the paper is, as fractions of the tray. */
  paper: () => { w: number; h: number };
};

export function makeTray(canvas: HTMLCanvasElement): Tray | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  let W = 0;
  let H = 0;
  let GH = 100;
  let h0 = new Float32Array(0);
  let h1 = new Float32Array(0);
  let dev = new Float32Array(0);
  let img: ImageData | null = null;
  let lum: Float32Array | null = null;
  let grain = new Float32Array(0);
  let slopeX = new Float32Array(0);
  let slopeY = new Float32Array(0);
  let alpha = 0;
  let want = 0;
  let drift = 0;
  let done = 0;
  let paperW = 0.6;
  let paperH = 0.9;

  const stir = (x: number, y: number, force: number) => {
    const cx = x * GW;
    const cy = y * GH;
    const r = 7;
    for (let j = Math.max(1, Math.floor(cy - r)); j < Math.min(GH - 1, cy + r); j++) {
      for (let i = Math.max(1, Math.floor(cx - r)); i < Math.min(GW - 1, cx + r); i++) {
        const d = ((i - cx) ** 2 + (j - cy) ** 2) / (r * r);
        if (d < 1) h1[j * GW + i] -= force * (1 - d) * (1 - d);
      }
    }
  };

  return {
    paper: () => ({ w: paperW, h: paperH }),
    stir,
    resize(w, h) {
      const k = Math.min(1, 540 / w);
      const nw = Math.max(60, Math.round(w * k));
      const nh = Math.max(60, Math.round(h * k));
      if (nw === W && nh === H) return;
      const kept = dev.length ? dev.reduce((a, b) => a + b, 0) / dev.length : 0;
      W = canvas.width = nw;
      H = canvas.height = nh;
      GH = Math.max(24, Math.round((GW * H) / W));
      h0 = new Float32Array(GW * GH);
      h1 = new Float32Array(GW * GH);
      dev = new Float32Array(GW * GH).fill(kept);
      slopeX = new Float32Array(GW * GH);
      slopeY = new Float32Array(GW * GH);
      img = ctx.createImageData(W, H);
      grain = new Float32Array(W * H);
      let s = 9;
      for (let i = 0; i < grain.length; i++) {
        s = (s * 16807) % 2147483647;
        grain[i] = (s / 2147483647 - 0.5) * 0.07;
      }
      // As big as the tray allows, always 3:4.
      paperH = 0.92;
      paperW = (paperH * H * 0.75) / W;
      if (paperW > 0.88) {
        paperW = 0.88;
        paperH = (paperW * W) / 0.75 / H;
      }
    },
    setPhoto(el) {
      const c = document.createElement("canvas");
      c.width = TW;
      c.height = TH;
      const x = c.getContext("2d", { willReadFrequently: true });
      if (!x) return;
      x.drawImage(el, 0, 0, TW, TH);
      const d = x.getImageData(0, 0, TW, TH).data;
      const out = new Float32Array(TW * TH);
      const hist = new Uint32Array(256);
      for (let i = 0; i < out.length; i++) {
        const v = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
        out[i] = v;
        hist[v | 0]++;
      }
      // Stretch to a full range of tones, the way a printer picks the paper grade.
      let lo = 0;
      let hi = 255;
      for (let a = 0; lo < 254 && (a += hist[lo]) < out.length * 0.01; lo++);
      for (let a = 0; hi > lo + 1 && (a += hist[hi]) < out.length * 0.01; hi--);
      for (let i = 0; i < out.length; i++) {
        const v = Math.min(1, Math.max(0, (out[i] - lo) / (hi - lo)));
        out[i] = 0.04 + 0.94 * (v * 0.55 + v * v * (3 - 2 * v) * 0.45);
      }
      lum = out;
    },
    drop() {
      dev.fill(0);
      done = 0;
      want = 1;
      for (let k = 0; k <= 10; k++) {
        const t = k / 10 - 0.5;
        stir(0.5 + t * paperW, 0.5 - paperH / 2, 0.16);
        stir(0.5 + t * paperW, 0.5 + paperH / 2, 0.16);
        stir(0.5 - paperW / 2, 0.5 + t * paperH, 0.16);
        stir(0.5 + paperW / 2, 0.5 + t * paperH, 0.16);
      }
    },
    lift() {
      want = 0;
      alpha = 0;
      stir(0.5, 0.5, 0.6);
      stir(0.5, 0.25, 0.45);
      stir(0.5, 0.75, 0.45);
    },
    finishAll() {
      dev.fill(12);
      alpha = want = 1;
      h0.fill(0);
      h1.fill(0);
    },
    step(dt, tilt) {
      const k = dt / 16.7;
      alpha += (want - alpha) * Math.min(1, 0.09 * k);
      drift += (tilt * 0.012 - drift) * Math.min(1, 0.08 * k);
      const damp = Math.pow(0.986, k);
      for (let n = 0; n < 2; n++) {
        for (let j = 0; j < GH; j++) {
          const up = j ? -GW : 0;
          const dn = j < GH - 1 ? GW : 0;
          for (let i = 0; i < GW; i++) {
            const o = j * GW + i;
            const v = h1[o];
            const lap = h1[o + (i ? -1 : 0)] + h1[o + (i < GW - 1 ? 1 : 0)] + h1[o + up] + h1[o + dn] - 4 * v;
            h0[o] = v + (v - h0[o]) * damp + lap * 0.21;
          }
        }
        const t = h0;
        h0 = h1;
        h1 = t;
        // Tilting the tray piles the liquid up at one end; it then runs back.
        if (tilt) {
          for (let j = 0; j < GH; j++) for (let i = 0; i < 5; i++) {
            h1[j * GW + i] += tilt * 0.012;
            h1[j * GW + GW - 1 - i] -= tilt * 0.012;
          }
        }
      }
      if (want && alpha > 0.7) {
        let sum = 0;
        let count = 0;
        const x0 = Math.floor((0.5 - paperW / 2) * GW);
        const x1 = Math.ceil((0.5 + paperW / 2) * GW);
        const y0 = Math.max(0, Math.floor((0.5 - paperH / 2) * GH));
        const y1 = Math.min(GH, Math.ceil((0.5 + paperH / 2) * GH));
        for (let j = y0; j < y1; j++) {
          for (let i = x0; i < x1; i++) {
            const o = j * GW + i;
            const moved = Math.min(0.12, Math.abs(h1[o] - h0[o]));
            dev[o] += (0.0009 + moved * 0.15) * k;
            sum += Math.min(DONE * 1.25, dev[o]);
            count++;
          }
        }
        done = Math.min(1, sum / count / DONE);
      }
      return done;
    },
    draw() {
      if (!img) return;
      const px = img.data;
      // Slopes at every grid point, blended between them below, so the
      // surface is smooth and not a mesh of flat facets.
      for (let j = 0; j < GH; j++) {
        const up = j ? GW : 0;
        const dn = j < GH - 1 ? GW : 0;
        for (let i = 0; i < GW; i++) {
          const o = j * GW + i;
          slopeX[o] = (h1[o + (i < GW - 1 ? 1 : 0)] - h1[o - (i ? 1 : 0)]) * 0.5;
          slopeY[o] = (h1[o + dn] - h1[o - up]) * 0.5;
        }
      }
      const pw = paperW * W;
      const ph = paperH * H;
      const cx = W / 2 + drift * W;
      const cy = H / 2;
      const ca = Math.cos(-0.03);
      const sa = Math.sin(-0.03);
      const gx = (GW - 1) / W;
      const gy = (GH - 1) / H;
      for (let y = 0; y < H; y++) {
        const v = y * gy;
        const j = Math.min(GH - 2, v | 0);
        const fv = v - j;
        for (let x = 0; x < W; x++) {
          const u = x * gx;
          const i = Math.min(GW - 2, u | 0);
          const fu = u - i;
          const o = j * GW + i;
          const wa = (1 - fu) * (1 - fv);
          const wb = fu * (1 - fv);
          const wc = (1 - fu) * fv;
          const wd = fu * fv;
          // The slope of the liquid bends what you see through it.
          const sx = slopeX[o] * wa + slopeX[o + 1] * wb + slopeX[o + GW] * wc + slopeX[o + GW + 1] * wd;
          const sy = slopeY[o] * wa + slopeY[o + 1] * wb + slopeY[o + GW] * wc + slopeY[o + GW + 1] * wd;
          const rx = x - sx * 90 - cx;
          const ry = y - sy * 90 - cy;
          const qx = rx * ca + ry * sa;
          const qy = ry * ca - rx * sa;
          const ex = Math.abs(qx) - pw / 2;
          const ey = Math.abs(qy) - ph / 2;
          const out = Math.max(ex, ey);
          let val = 0.13 + (Math.abs(((qx + 4000) % 34) - 17) < 1.4 ? 0.05 : 0);
          if (out > 0 && out < 14) val *= 1 - alpha * 0.6 * (1 - out / 14);
          else if (out <= 0 && alpha > 0.01) {
            let paper = 0.97;
            const bx = qx + pw / 2 - pw * 0.035;
            const by = qy + ph / 2 - pw * 0.035;
            const iw = pw * 0.93;
            const ih = ph - pw * 0.07;
            if (lum && bx >= 0 && by >= 0 && bx < iw && by < ih) {
              const L = lum[(((by / ih) * TH) | 0) * TW + (((bx / iw) * TW) | 0)];
              const time = dev[o] * wa + dev[o + 1] * wb + dev[o + GW] * wc + dev[o + GW + 1] * wd;
              const e = time * (0.3 + 1.5 * (1 - L) * (1 - L));
              // Nothing for a moment, then it comes fast, as it does in a tray.
              const come = 1 - 1 / (1 + e * e * 1.3);
              paper = 0.97 - (0.97 - L) * come + grain[y * W + x] * come;
            }
            val += (paper - val) * alpha;
          }
          // Ripples focus the lamp into bright lines and glint on top.
          const lean = sx * 0.75 + sy;
          val *= 1 + Math.max(-0.3, Math.min(0.4, lean * 5));
          const glint = Math.max(0, lean * 14 - 0.55);
          const g = Math.min(0.8, glint * glint * 1.3);
          const n = (y * W + x) * 4;
          px[n] = 22 + val * 225 + g * 120;
          px[n + 1] = 4 + val * 50 + val * val * 26 + g * 95;
          px[n + 2] = 3 + val * 34 + val * val * 22 + g * 80;
          px[n + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    },
  };
}
