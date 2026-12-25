"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit, sheet } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { family, fontReady, still, useFrameSize, useLoop, useReset } from "../navs/showpiece";
import { clamp, seeded } from "../transitions/motion";
import k from "./kit.module.css";
import s from "./wrap.module.css";

/* ------------------------------------------------------------------ */
/* Christmas page transition. The page you're on gets wrapped, ribbon, bow  */
/* and a tag saying what's inside, and then the paper's torn off the next.   */
/* ------------------------------------------------------------------ */

const PAGES = [
  { id: "toys", nav: "Toys", h: "Things that fall down stairs well.", p: "Wood, tin and string. Nothing with a battery, so nothing that sings.", next: 1, cta: "See the books", paper: ["#d92b45", "#ffffff", "#ffd45e"] },
  { id: "books", nav: "Books", h: "Something for the quiet bit.", p: "Between the pudding and the washing-up there’s about an hour. We’ve got you.", next: 2, cta: "Now something for me", paper: ["#1c6fc4", "#ffffff", "#ffb3c7"] },
  { id: "grown", nav: "Grown-ups", h: "You were good as well.", p: "Cheese that needs a warning, a bottle that doesn’t, and slippers you’ll defend.", next: 0, cta: "Back to the toys", paper: ["#6b2f9c", "#ffd45e", "#ff9ec2"] },
];
type G = CanvasRenderingContext2D;
/** Seconds: paper over, ribbon round, a look at the tag, and off it comes. */
const FOLD = 0.5;
const TIE = 0.42;
const LOOK = 0.4;
const TEAR = 1.0;
const ALL = FOLD + TIE + LOOK + TEAR;
const ease = (x: number) => x * x * (3 - 2 * x);

function pattern(w: number, h: number, i: number) {
  const { c, g } = sheet(w, h);
  const [bg, a, b] = PAGES[i].paper;
  const u = Math.max(w, h) / 13;
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  if (i === 1) {
    g.strokeStyle = a;
    for (let x = -h; x < w + h; x += u * 0.9) {
      g.lineWidth = u * 0.2;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + h * 0.6, h);
      g.stroke();
    }
    g.strokeStyle = b;
    for (let x = -h + u * 0.45; x < w + h; x += u * 0.9) {
      g.lineWidth = u * 0.07;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + h * 0.6, h);
      g.stroke();
    }
    return c;
  }
  for (let y = -1; y < h / u + 1; y++)
    for (let x = -1; x < w / u + 1; x++) {
      const X = (x + (y & 1) * 0.5) * u;
      const Y = y * u * 0.86;
      g.fillStyle = (x + y) & 1 ? a : b;
      g.beginPath();
      if (i === 0) for (let q = 0; q < 10; q++) g.lineTo(X + Math.sin(q * 0.628) * u * (q % 2 ? 0.11 : 0.25), Y - Math.cos(q * 0.628) * u * (q % 2 ? 0.11 : 0.25));
      else g.arc(X, Y, u * ((x + y) & 1 ? 0.2 : 0.1), 0, 7);
      g.fill();
    }
  return c;
}

export function WrapDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [page, setPage] = useState(0);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    t: -1,
    to: 0,
    swapped: false,
    font: "serif",
    paper: null as null | HTMLCanvasElement,
    /** Paper, ribbon, bow and tag, flattened, for tearing. */
    done: null as null | HTMLCanvasElement,
    jag: [] as number[],
  });

  const ribbon = (g: G, w: number, h: number, q: number) => {
    const b = Math.min(w, h) * 0.085;
    const X = w / 2;
    const Y = h * 0.5;
    const band = (x: number, y: number, bw: number, bh: number, up: boolean) => {
      if (bw <= 0 || bh <= 0) return;
      const f = up ? g.createLinearGradient(x, 0, x + bw, 0) : g.createLinearGradient(0, y, 0, y + bh);
      for (const [o, c] of [[0, "#d9a514"], [0.22, "#fff0a8"], [0.5, "#f2c12e"], [0.8, "#ffe27a"], [1, "#b98406"]] as const) f.addColorStop(o, c);
      g.save();
      g.shadowColor = "rgba(30,0,20,.45)";
      g.shadowBlur = b * 0.3;
      g.shadowOffsetY = b * 0.1;
      g.fillStyle = f;
      g.fillRect(x, y, bw, bh);
      g.restore();
    };
    const a = ease(clamp(q / 0.5));
    band(X - (w / 2) * a, Y - b / 2, w * a, b, false);
    band(X - b / 2, Y - (h / 2) * a, b, h * a, true);
    // Bow.
    const z0 = clamp((q - 0.4) / 0.6);
    if (z0 <= 0) return;
    const z = b * 2.5 * (1 + Math.sin(z0 * Math.PI) * 0.22) * ease(z0);
    g.save();
    g.translate(X, Y);
    g.scale(z, z);
    g.shadowColor = "rgba(30,0,20,.45)";
    g.shadowBlur = 14;
    g.shadowOffsetY = 6;
    for (const d of [-1, 1]) {
      const f = g.createLinearGradient(0, 0, d, 0);
      f.addColorStop(0, "#b98406");
      f.addColorStop(0.45, "#ffe27a");
      f.addColorStop(1, "#dba318");
      g.fillStyle = f;
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(d * 0.16, 0.36, d * 0.4, 0.64, d * 0.56, 0.86);
      g.lineTo(d * 0.62, 0.64);
      g.lineTo(d * 0.82, 0.66);
      g.bezierCurveTo(d * 0.6, 0.38, d * 0.3, 0.16, 0, 0);
      g.fill();
      g.beginPath();
      g.moveTo(0, 0.03);
      g.bezierCurveTo(d * 0.36, -0.7, d * 1.06, -0.64, d * 1.02, -0.14);
      g.bezierCurveTo(d * 1.0, 0.3, d * 0.42, 0.3, 0, 0.03);
      g.fill();
      g.fillStyle = "#94690a";
      g.beginPath();
      g.moveTo(d * 0.16, -0.05);
      g.bezierCurveTo(d * 0.44, -0.42, d * 0.8, -0.42, d * 0.8, -0.14);
      g.bezierCurveTo(d * 0.78, 0.1, d * 0.42, 0.12, d * 0.16, -0.05);
      g.fill();
    }
    g.fillStyle = "#ffe27a";
    g.beginPath();
    g.roundRect(-0.17, -0.17, 0.34, 0.34, 0.12);
    g.fill();
    g.restore();
  };
  const label = (g: G, w: number, h: number, q: number) => {
    if (q <= 0) return;
    const c = st.current;
    const u = Math.min(w, h);
    const tw = u * 0.42;
    const th = u * 0.17;
    g.save();
    g.translate(w / 2 + u * 0.05, h * 0.5 + u * 0.06);
    g.rotate(0.13 + Math.sin(q * 7) * (1 - q) * 0.5);
    g.globalAlpha = clamp(q * 4);
    g.strokeStyle = "#fff3cf";
    g.lineWidth = u * 0.006;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(u * 0.02, u * 0.05, u * 0.075, u * 0.14);
    g.stroke();
    g.translate(u * 0.035, u * 0.055);
    g.shadowColor = "rgba(30,0,20,.4)";
    g.shadowBlur = u * 0.03;
    g.shadowOffsetY = u * 0.012;
    g.fillStyle = "#fffaf0";
    g.beginPath();
    g.moveTo(u * 0.045, 0);
    g.lineTo(tw, 0);
    g.lineTo(tw, th);
    g.lineTo(u * 0.045, th);
    g.lineTo(0, th * 0.72);
    g.lineTo(0, th * 0.28);
    g.fill();
    g.shadowColor = "transparent";
    g.fillStyle = "#c08d13";
    g.beginPath();
    g.arc(u * 0.036, th * 0.5, u * 0.013, 0, 7);
    g.fill();
    g.fillStyle = "#3a1230";
    g.textAlign = "center";
    g.textBaseline = "middle";
    const text = PAGES[c.to].nav;
    let z = th * 0.52;
    g.font = `400 ${z}px ${c.font}`;
    z = Math.min(z, (z * tw * 0.8) / g.measureText(text).width);
    g.font = `400 ${z}px ${c.font}`;
    g.fillText(text, tw * 0.55, th * 0.53);
    g.restore();
  };

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    if (c.t < 0 || !c.paper) return;
    const { w, h } = c;
    if (c.t < FOLD + TIE + LOOK) {
      // In from both sides, a bit of a flap on the leading edge.
      const q = clamp(c.t / FOLD);
      const e = 1 - (1 - q) ** 3;
      for (const d of [-1, 1]) {
        const x = d < 0 ? -w * 0.56 * (1 - e) : w * 0.56 * (1 - e);
        g.save();
        g.shadowColor = "rgba(30,0,20,.5)";
        g.shadowBlur = 40;
        g.beginPath();
        // The right-hand side goes over the left, like a present.
        if (d < 0) g.rect(x - 60, -20, w * 0.52 + 60, h + 40);
        else g.rect(x + w * 0.48, -20, w * 0.52 + 60, h + 40);
        g.fillStyle = PAGES[c.to].paper[0];
        g.fill();
        g.clip();
        g.shadowColor = "transparent";
        g.drawImage(c.paper, x, 0, w, h);
        const edge = d < 0 ? x + w * 0.52 : x + w * 0.48;
        const fw = Math.min(w, h) * 0.12;
        const f = g.createLinearGradient(edge, 0, edge - d * -fw, 0);
        f.addColorStop(0, "rgba(255,255,255,.6)");
        f.addColorStop(0.12, "rgba(255,255,255,.12)");
        f.addColorStop(0.4, `rgba(0,0,0,${0.22 * (1 - e)})`);
        f.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = f;
        g.fillRect(d < 0 ? edge - fw : edge, 0, fw, h);
        g.restore();
      }
      ribbon(g, w, h, clamp((c.t - FOLD * 0.86) / TIE));
      label(g, w, h, clamp((c.t - FOLD - TIE * 0.55) / (LOOK * 0.8)));
      return;
    }
    if (!c.done) return;
    // Rip. It starts at the top and runs down, and each side curls away.
    const q = (c.t - FOLD - TIE - LOOK) / TEAR;
    const n = c.jag.length - 1;
    const front = q * 1.75;
    const off = (j: number) => {
      const a = clamp((front - (j / n) * 0.8) / 0.95);
      return a * a * (w * 0.62) + a * w * 0.03;
    };
    const slide = ease(clamp((q - 0.4) / 0.6)) * h * 0.16;
    for (const d of [-1, 1]) {
      const px = (j: number) => w / 2 + c.jag[j] + d * off(j);
      const ys = (j: number) => (j / n) * h + slide;
      const p = new Path2D();
      p.moveTo(d < 0 ? -80 : w + 80, ys(0) - 4);
      for (let j = 0; j <= n; j++) p.lineTo(px(j), ys(j) - (j ? 0 : 4));
      p.lineTo(d < 0 ? -80 : w + 80, ys(n));
      p.closePath();
      g.save();
      g.shadowColor = "rgba(20,0,20,.5)";
      g.shadowBlur = 36;
      g.shadowOffsetX = -d * 4;
      g.fillStyle = "#fff";
      g.fill(p);
      g.restore();
      g.save();
      g.clip(p);
      const kk = c.done.width / w;
      for (let j = 0; j < n; j++) {
        const y0 = (j / n) * h;
        const bh = h / n;
        // Each strip leans into the next, so the print bends and doesn't step.
        g.save();
        g.transform(1, 0, (d * (off(j + 1) - off(j))) / bh, 1, d * off(j), y0 + slide);
        g.drawImage(c.done, 0, y0 * kk, c.done.width, Math.min(bh + 1, h - y0) * kk, 0, 0, w, Math.min(bh + 1, h - y0));
        g.restore();
      }
      // Paper's white in the middle.
      const edge = new Path2D();
      for (let j = 0; j <= n; j++) if (off(j) > 0.5) edge.lineTo(px(j), ys(j));
      g.lineJoin = "round";
      g.strokeStyle = "rgba(40,0,30,.25)";
      g.lineWidth = Math.min(w, h) * 0.06;
      g.stroke(edge);
      g.strokeStyle = "#fffdf6";
      g.lineWidth = Math.min(w, h) * 0.026;
      g.stroke(edge);
      g.restore();
    }
    // Below the rip it's still one sheet.
    const y = (front / 0.8) * h + 2;
    if (y < h) {
      const kk = c.done.width / w;
      g.drawImage(c.done, 0, y * kk, c.done.width, (h - y) * kk, 0, y, w, h - y);
    }
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (c.t < 0) return false;
    c.t += dt;
    if (!c.swapped && c.t > FOLD + 0.05) {
      c.swapped = true;
      setPage(c.to);
    }
    if (!c.done && c.t > FOLD + TIE + LOOK && c.paper) {
      const { c: s2, g } = sheet(c.w * c.k, c.h * c.k);
      g.scale(c.k, c.k);
      g.drawImage(c.paper, 0, 0, c.w, c.h);
      ribbon(g, c.w, c.h, 1);
      label(g, c.w, c.h, 1);
      c.done = s2;
    }
    if (c.t >= ALL) c.t = -1;
    draw();
    return c.t >= 0;
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const el = frameRef.current;
    if (!el) return;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h);
    c.font = family(el, "--xm-capra");
    fontReady(el, "--xm-capra");
    const r = seeded(9);
    let x = 0;
    c.jag = Array.from({ length: 47 }, () => {
      x = clamp(x + (r() - 0.5) * w * 0.05, -w * 0.05, w * 0.05);
      return x;
    });
    if (c.t >= 0) {
      // Turned the phone round halfway through: just open it.
      c.t = -1;
      if (!c.swapped) setPage(c.to);
    }
    draw();
  });
  const go = (i: number) => {
    const c = st.current;
    if (c.t >= 0 || i === page) return;
    if (still()) return setPage(i);
    c.to = i;
    c.swapped = false;
    c.done = null;
    c.paper = pattern(Math.round(c.w * c.k), Math.round(c.h * c.k), i);
    c.t = 0;
    wake();
  };
  useReset(playKey, () => {
    const c = st.current;
    c.t = -1;
    setPage(0);
    draw();
  });
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current!;
    await g.wait(900);
    for (let i = 0; i < 3; i++) {
      const b = f.querySelector("[data-on] [data-cta]")!.getBoundingClientRect();
      const p = localPoint(f, b.left + b.width / 2, b.top + b.height / 2);
      await g.move([p.x / f.offsetWidth, p.y / f.offsetHeight], 750);
      await g.click();
      await g.wait(3500);
    }
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.wr)}>
      {PAGES.map((x, i) => (
        <div key={x.id} className={cx(s.page, s[x.id], page === i && s.on)} data-on={page === i ? "" : undefined} inert={page !== i}>
          <div className={s.bar}>
            <b>Trasgo</b>
            <nav aria-label="Trasgo">
              {PAGES.map((y, j) => (
                <button key={y.id} type="button" data-go={j} aria-current={i === j ? "page" : undefined} onClick={() => go(j)}>
                  {y.nav}
                </button>
              ))}
            </nav>
          </div>
          <div className={s.say}>
            <h2>{x.h}</h2>
            <p>{x.p}</p>
            <button type="button" data-cta onClick={() => go(x.next)}>
              {x.cta}
            </button>
          </div>
          {i === 0 ? <Robot /> : i === 1 ? <Books /> : <Treats />}
        </div>
      ))}
      <canvas ref={canvasRef} className={k.fill} aria-hidden="true" />
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

const Robot = () => (
  <svg className={s.art} viewBox="0 0 400 440" aria-hidden="true">
    <ellipse cx="200" cy="420" rx="150" ry="14" fill="#00000024" />
    <path d="M200 62V26" stroke="#5b3a2a" strokeWidth="8" strokeLinecap="round" />
    <circle cx="200" cy="22" r="14" fill="#d92b45" />
    <rect x="110" y="58" width="180" height="128" rx="22" fill="#3fa7a0" />
    <rect x="128" y="78" width="144" height="70" rx="16" fill="#fff6df" />
    <circle cx="166" cy="112" r="18" fill="#2a1c1a" />
    <circle cx="234" cy="112" r="18" fill="#2a1c1a" />
    <circle cx="172" cy="106" r="6" fill="#fff" />
    <circle cx="240" cy="106" r="6" fill="#fff" />
    <path d="M168 166H232" stroke="#fff6df" strokeWidth="8" strokeLinecap="round" strokeDasharray="3 13" />
    <path d="M92 100h18v44H92zM290 100h18v44h-18z" fill="#f0b53a" />
    <rect x="86" y="198" width="228" height="150" rx="24" fill="#d92b45" />
    <rect x="112" y="222" width="108" height="72" rx="10" fill="#fff6df" />
    <path d="M124 280 146 252 168 270 206 236" fill="none" stroke="#3fa7a0" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="256" cy="240" r="15" fill="#f0b53a" />
    <circle cx="256" cy="280" r="15" fill="#3fa7a0" />
    <path d="M112 322H288" stroke="#a31a31" strokeWidth="8" strokeLinecap="round" />
    <path d="M86 226C48 236 34 268 40 306" fill="none" stroke="#c98f4e" strokeWidth="24" strokeLinecap="round" />
    <path d="M314 226C356 220 372 188 364 150" fill="none" stroke="#c98f4e" strokeWidth="24" strokeLinecap="round" />
    <path d="M18 306a22 22 0 1 1 44 0v14H48v-12H32v12H18zM342 150a22 22 0 1 0 44 0v-16h-14v14h-16v-14h-14z" fill="#f0b53a" />
    <path d="M128 348h48v44h-48zM224 348h48v44h-48z" fill="#c98f4e" />
    <path d="M108 420v-16a18 18 0 0 1 18-18h56v34zM218 420v-34h56a18 18 0 0 1 18 18v16z" fill="#5b3a2a" />
  </svg>
);
const Books = () => (
  <svg className={s.art} viewBox="0 0 400 440" aria-hidden="true">
    <ellipse cx="200" cy="420" rx="170" ry="14" fill="#00000040" />
    {(
      [
        [40, 356, 320, 60, "#ffb3c7", "#c7476b"],
        [62, 300, 290, 54, "#ffd45e", "#a86c00"],
        [34, 236, 300, 62, "#ff7a5c", "#9c2a14"],
        [80, 186, 262, 48, "#8fd8c0", "#1b6a54"],
      ] as const
    ).map(([x, y, w, h, a, b]) => (
      <g key={y}>
        <rect x={x} y={y} width={w} height={h} rx="9" fill={a} />
        <path d={`M${x + w - 10} ${y + 8}H${x + w}V${y + h - 8}H${x + w - 10}Z`} fill="#fffaf0" />
        <path d={`M${x + 28} ${y}v${h}M${x + 40} ${y}v${h}`} stroke={b} strokeWidth="5" />
        <rect x={x + 72} y={y + h / 2 - 7} width={w * 0.42} height="14" rx="7" fill={b} />
      </g>
    ))}
    <path d="M138 96h118v52a38 38 0 0 1-38 38h-42a38 38 0 0 1-38-38z" fill="#fffaf0" />
    <path d="M256 112h14a22 22 0 0 1 0 46h-16" fill="none" stroke="#fffaf0" strokeWidth="12" />
    <ellipse cx="197" cy="97" rx="59" ry="13" fill="#6b3517" />
    <rect x="166" y="82" width="26" height="20" rx="6" fill="#fff" transform="rotate(-12 179 92)" />
    <rect x="200" y="84" width="24" height="18" rx="6" fill="#ffdbe5" transform="rotate(14 212 93)" />
    <path d="M176 62c-16-18 14-24 0-44M216 60c-16-18 14-24 0-44" fill="none" stroke="#ffffff8c" strokeWidth="8" strokeLinecap="round" />
  </svg>
);
const Treats = () => (
  <svg className={s.art} viewBox="0 0 400 440" aria-hidden="true">
    <ellipse cx="200" cy="420" rx="180" ry="14" fill="#00000030" />
    <path d="M96 20h40v86c0 26 30 38 30 80v216a18 18 0 0 1-18 18H84a18 18 0 0 1-18-18V186c0-42 30-54 30-80z" fill="#1f5c43" />
    <path d="M92 14h48v40H92z" fill="#d92b45" />
    <path d="M66 222h100v124H66z" fill="#fff6df" />
    <path d="M84 250h64M84 270h44" stroke="#6b2f9c" strokeWidth="8" strokeLinecap="round" />
    <path d="M116 330l-20-16a11 11 0 0 1 20-10 11 11 0 0 1 20 10z" fill="#d92b45" />
    <path d="M80 190v210" stroke="#ffffff38" strokeWidth="10" strokeLinecap="round" />
    <path d="M190 420V330L372 270a30 30 0 0 1 12 26v124z" fill="#ffd45e" />
    <path d="M190 330 372 270a30 30 0 0 1 12 26L190 344z" fill="#ffeaa6" />
    <circle cx="242" cy="378" r="17" fill="#e5ab1f" />
    <circle cx="318" cy="350" r="22" fill="#e5ab1f" />
    <circle cx="344" cy="398" r="12" fill="#e5ab1f" />
    <circle cx="276" cy="404" r="9" fill="#e5ab1f" />
    <path d="M246 300V206" stroke="#c98f4e" strokeWidth="6" />
    <path d="M249 208h72l-16 17 16 17h-72z" fill="#d92b45" />
  </svg>
);
