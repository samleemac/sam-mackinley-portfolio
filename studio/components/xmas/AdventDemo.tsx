"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { family, fontReady, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { CHOCS, chocolate, town } from "./advent";
import k from "./kit.module.css";
import s from "./advent.module.css";

/* ------------------------------------------------------------------ */
/* Christmas feature section. Twenty-four things to say about a shop, and   */
/* somebody who wants to hear all of them, because each one's behind a door. */
/* Press once to open it, and again to eat what's inside.                    */
/* ------------------------------------------------------------------ */

/** Which number's behind which place, so you have to look for today's. */
const ORDER = [13, 4, 21, 9, 17, 2, 6, 19, 11, 24, 1, 15, 22, 8, 14, 5, 20, 10, 3, 16, 23, 12, 7, 18];

export function AdventDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<number[]>(() => Array(24).fill(0));
  const [last, setLast] = useState(-1);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    cols: 6,
    x: 0,
    y: 0,
    bw: 0,
    bh: 0,
    front: null as null | HTMLCanvasElement,
    hinge: Array.from({ length: 24 }, () => ({ x: 0, v: 0 })) as Spring[],
    open: Array(24).fill(0) as number[],
    /** 1 while it's there, 0 once it isn't. */
    left: Array(24).fill(1) as number[],
  });

  const cell = (i: number) => {
    const c = st.current;
    const rows = 24 / c.cols;
    const pad = Math.min(c.bw, c.bh) * 0.035;
    const cw = (c.bw - pad * 2) / c.cols;
    const ch = (c.bh - pad * 2) / rows;
    const m = Math.min(cw, ch) * 0.085;
    return { x: pad + (i % c.cols) * cw + m, y: pad + Math.floor(i / c.cols) * ch + m, w: cw - m * 2, h: ch - m * 2 };
  };

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.front) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    g.translate(c.x, c.y);
    g.save();
    g.shadowColor = "rgba(0,0,0,.5)";
    g.shadowBlur = 40 * c.k;
    g.shadowOffsetY = 18 * c.k;
    g.fillStyle = "#a06f1a";
    g.fillRect(0, 0, c.bw, c.bh);
    g.restore();
    g.drawImage(c.front, 0, 0, c.bw, c.bh);
    const some = [...c.hinge.keys()].filter((i) => c.hinge[i].x > 0.004);
    for (const i of some) {
      const { x, y, w, h } = cell(i);
      const n = ORDER[i] - 1;
      g.save();
      g.beginPath();
      g.rect(x, y, w, h);
      g.clip();
      g.fillStyle = n === 23 ? "#a3182c" : ["#5a1f35", "#1f4b4f", "#6b3517", "#3c2c62"][n % 4];
      g.fillRect(x, y, w, h);
      g.save();
      const R = Math.min(w, h) * (n === 23 ? 0.4 : 0.33);
      g.translate(x + w / 2, y + h / 2 + h * 0.02);
      if (c.left[i] > 0.02) {
        const q = R * (0.55 + 0.45 * c.left[i]);
        g.scale(q, q);
        g.globalAlpha = Math.min(1, c.left[i] * 1.6);
        chocolate(g, CHOCS[n], n);
      } else {
        // The paper, and the evidence.
        g.fillStyle = n % 2 ? "#f6ead2" : "#e9c46a";
        g.beginPath();
        for (let a = 0; a < 52; a++) {
          const q = R * (a % 2 ? 1.1 : 1.24);
          g.lineTo(Math.cos((a / 52) * 6.283) * q, Math.sin((a / 52) * 6.283) * q);
        }
        g.fill();
        g.fillStyle = "rgba(90,40,10,.22)";
        g.beginPath();
        g.arc(0, 0, R * 0.92, 0, 7);
        g.fill();
        g.fillStyle = CHOCS[n].c;
        for (let a = 0; a < 7; a++) {
          g.beginPath();
          g.arc(Math.cos(a * 2.4 + n) * R * 0.13 * a, Math.sin(a * 2.4 + n) * R * 0.12 * a, R * (0.05 + (a % 3) * 0.03), 0, 7);
          g.fill();
        }
      }
      g.restore();
      const sh = g.createLinearGradient(x, y, x + w * 0.3, y + h * 0.16);
      sh.addColorStop(0, "rgba(20,0,10,.6)");
      sh.addColorStop(1, "rgba(20,0,10,0)");
      g.fillStyle = sh;
      g.fillRect(x, y, w, h);
      g.restore();
    }
    for (const i of some) {
      // The flap, in slices, nearer edge bigger.
      const { x, y, w, h } = cell(i);
      const a = c.hinge[i].x * 1.74;
      const co = Math.cos(a);
      const si = Math.sin(a);
      const N = 12;
      const px = (f: number) => x + f * w * co * (1 + f * si * 0.16);
      const gr = (f: number) => f * si * 0.17 * h;
      for (let j = 0; j < N; j++) {
        const f0 = j / N;
        const f1 = (j + 1) / N;
        const x0 = px(f0);
        const x1 = px(f1);
        const e = gr((f0 + f1) / 2);
        const l = Math.min(x0, x1);
        const d = Math.abs(x1 - x0) + 0.7;
        if (co > 0) {
          g.drawImage(c.front, (x + f0 * w) * c.k, y * c.k, (w / N) * c.k, h * c.k, l, y - e, d, h + e * 2);
          g.fillStyle = `rgba(40,0,30,${0.42 * si})`;
        } else g.fillStyle = `hsl(36 60% ${88 - (1 + co) * 22}%)`;
        g.fillRect(l, y - e, d, h + e * 2);
      }
    }
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    let busy = false;
    for (let i = 0; i < 24; i++) {
      const h = c.hinge[i];
      const to = c.open[i] ? 1 : 0;
      if (!settled(h, to, 0.002)) {
        spring(h, to, 90, 9.5, dt);
        busy = true;
      }
      if (c.open[i] > 1 && c.left[i] > 0) {
        c.left[i] = Math.max(0, c.left[i] - dt * 4);
        busy = true;
      }
    }
    draw();
    return busy;
  });

  const paint = () => {
    const c = st.current;
    const el = frameRef.current;
    if (!el || !c.bw) return;
    const { c: sheet, g } = town(c.bw, c.bh, c.k);
    const edge = Math.min(c.bw, c.bh) * 0.018;
    g.strokeStyle = "#e9bd5a";
    g.lineWidth = edge;
    g.strokeRect(edge / 2, edge / 2, c.bw - edge, c.bh - edge);
    const f = family(el, "--xm-shrik");
    g.textBaseline = "alphabetic";
    for (let i = 0; i < 24; i++) {
      const { x, y, w, h } = cell(i);
      // Scored, so you can see where to put your thumb.
      g.setLineDash([4, 3.4]);
      g.lineWidth = 1.5;
      g.strokeStyle = "rgba(50,5,40,.5)";
      g.strokeRect(x + 0.8, y + 0.8, w, h);
      g.strokeStyle = "rgba(255,255,255,.8)";
      g.strokeRect(x, y, w, h);
      g.setLineDash([]);
      const z = Math.min(w, h) * (ORDER[i] === 24 ? 0.5 : 0.36);
      g.font = `400 ${z}px ${f}`;
      const wd = g.measureText(String(ORDER[i])).width;
      const spot = (i * 7) % 4;
      const tx = spot % 2 ? x + w - wd - w * 0.1 : x + w * 0.09;
      const ty = spot > 1 ? y + h - h * 0.12 : y + z * 0.86;
      g.lineJoin = "round";
      g.lineWidth = z * 0.2;
      g.strokeStyle = "#5b1240";
      g.strokeText(String(ORDER[i]), tx, ty);
      g.fillStyle = ORDER[i] === 24 ? "#ffd75e" : "#fff";
      g.fillText(String(ORDER[i]), tx, ty);
    }
    c.front = sheet;
    draw();
  };

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const el = frameRef.current;
    const b = boxRef.current;
    if (!el || !b) return;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h);
    const up = w < h;
    c.cols = up ? 4 : 6;
    if (up) {
      const top = h < 660 ? 104 : Math.max(128, h * 0.16);
      const room = h - top - (h < 660 ? 104 : 150);
      c.bh = Math.min(room, (w - 28) * 1.42);
      c.bw = Math.min(w - 28, c.bh * 0.92);
      c.y = top + (room - c.bh) / 2;
      c.x = (w - c.bw) / 2;
    } else {
      c.bh = Math.min(h * 0.89, w * 0.62 * 0.82);
      c.bw = Math.min(w * 0.62, c.bh * 1.36);
      c.x = w - c.bw - Math.max(16, h * 0.055);
      c.y = (h - c.bh) / 2;
    }
    b.style.cssText = `left:${c.x}px;top:${c.y}px;width:${c.bw}px;height:${c.bh}px`;
    for (const [i, x] of [...b.children].entries()) {
      const q = cell(i);
      x.setAttribute("style", `left:${q.x}px;top:${q.y}px;width:${q.w}px;height:${q.h}px`);
    }
    el.style.setProperty("--by", `${(c.y + c.bh).toFixed(0)}px`);
    paint();
    fontReady(el, "--xm-shrik").then(() => frameRef.current && paint());
  });
  const press = (i: number) => {
    const c = st.current;
    if (c.open[i] > 1) return setLast(i);
    c.open[i]++;
    if (still()) {
      c.hinge[i].x = 1;
      if (c.open[i] > 1) c.left[i] = 0;
      draw();
    }
    setState([...c.open]);
    setLast(i);
    wake();
  };
  useReset(playKey, () => {
    const c = st.current;
    c.open.fill(0);
    c.left.fill(1);
    c.hinge = c.hinge.map(() => ({ x: 0, v: 0 }));
    setState([...c.open]);
    setLast(-1);
    if (still()) press(ORDER.indexOf(5));
    draw();
  });
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const c = st.current;
    const at = (n: number): [number, number] => {
      const q = cell(ORDER.indexOf(n));
      return [(c.x + q.x + q.w / 2) / c.w, (c.y + q.y + q.h / 2) / c.h];
    };
    await g.wait(600);
    for (const [n, ms] of [[1, 900], [5, 650], [13, 700], [8, 650]]) {
      await g.move(at(n), ms);
      await g.click();
      await g.wait(900);
      if (n === 5) {
        await g.click();
        await g.wait(700);
      }
    }
    await g.move(at(24), 800);
    await g.click();
    await g.wait(2400);
  });

  const n = last < 0 ? 0 : ORDER[last];
  const eaten = state.filter((x) => x > 1).length;
  const opened = state.filter(Boolean).length;
  return (
    <div ref={frameRef} className={cx(t.frame, s.ad)}>
      <canvas ref={canvasRef} className={k.fill} aria-hidden="true" />
      <div ref={boxRef} className={s.box}>
        {ORDER.map((d, i) => (
          <button
            key={d}
            type="button"
            data-door={d}
            aria-label={`Door ${d}, ${["closed", `open: ${CHOCS[d - 1].name}`, "eaten"][state[i]]}`}
            onClick={() => press(i)}
          />
        ))}
      </div>
      <div className={s.head}>
        <p>Xocolates Nós</p>
        <h2><span>Twenty-four</span> reasons to get up.</h2>
      </div>
      <div className={s.say} aria-live="polite">
        {n ? (
          <div key={`${n}-${state[last]}`} className={k.up}>
            <h3>{state[last] > 1 ? "Gone." : `${n}. ${CHOCS[n - 1].name}`}</h3>
            <p>
              {state[last] > 1
                ? eaten === 24
                  ? "All twenty-four. We’re proud of you, and a bit worried."
                  : `That’s ${eaten} you’ve eaten. Nobody saw.`
                : n === 24 && opened < 23
                  ? "Straight to 24. We’d have done the same."
                  : CHOCS[n - 1].line}
            </p>
          </div>
        ) : (
          <div>
            <h3>All made by hand</h3>
            <p>Press a door to open it. Press again to eat it.</p>
          </div>
        )}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
