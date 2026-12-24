"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { mix, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { FACES, profile, through, type P } from "./faces";
import s from "./between.module.css";

/* ------------------------------------------------------------------ */
/* A1. Between them. Two sisters who've never agreed about anything tell */
/* the same story twice, nose to nose, and the space left between their  */
/* faces is the bottle they make. An about page usually has one voice.   */
/* Two that contradict each other sound like people.                     */
/* ------------------------------------------------------------------ */

const TALK = [
  { ask: "", a: "We don’t agree on anything.", b: "Yes we do." },
  { ask: "How did it start?", a: "In 1998, in my garage, with my money.", b: "1999. Mother’s garage. Mother’s money." },
  { ask: "Who does what?", a: "I make it. She talks about it.", b: "I sell it. She’d still be sitting on the first batch." },
  { ask: "What’s in it?", a: "Nineteen herbs. I’ll tell you eighteen.", b: "The other one’s orange peel." },
  { ask: "Do you get on?", a: "We haven’t spoken since Tuesday.", b: "It was Wednesday." },
  { ask: "Would you do it again?", a: "Not with her.", b: "Who else would have her?" },
];
const RED = "#ff5436";
const BLUE = "#2b2ac9";
const PAPER = "#d5f0e3";

export function BetweenDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [topic, setTopic] = useState(0);
  /** Letters of each side that have been said. */
  const [said, setSaid] = useState<[number, number]>([0, 0]);
  const [bought, setBought] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    u: 800,
    top: 0,
    t: 0,
    left: 12,
    topic: 0,
    at: [0, 0],
    wait: 0.7,
    /** Whose turn: 0, 1, or 2 for nobody. */
    turn: 0,
    mouth: [0, 0].map(() => ({ x: 0, v: 0 }) as Spring),
    lean: [0, 0].map(() => ({ x: 0, v: 0 }) as Spring),
    floor: { x: 0, v: 0 } as Spring,
    floorTo: 0,
    level: { x: 0.08, v: 0 } as Spring,
    slosh: { x: 0, v: 0 } as Spring,
    drop: [0, 0].map(() => ({ x: 0, v: 0 }) as Spring),
    blink: [0, 0],
  });

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w) return;
    const { u, top } = c;
    const mid = c.w / 2 + c.floor.x * c.w * 0.028;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    const px = (side: 0 | 1, p: P[]): P[] =>
      p.map(([x, y]): P => {
        // Leaning in is a tilt from the shoulders.
        const l = c.lean[side].x * (1 - y) * 0.09;
        return [mid + (side ? 1 : -1) * (x - l) * u, top + y * u];
      });
    const edge = ([0, 1] as const).map((i) => px(i, profile(i, clamp(c.mouth[i].x, 0, 1.1))));

    // The bottle first: it's only what the faces don't cover.
    const y0 = top + 0.196 * u;
    const y1 = top + 0.985 * u;
    g.save();
    g.beginPath();
    through(g, edge[0]);
    g.lineTo(edge[1][edge[1].length - 1][0], edge[1][edge[1].length - 1][1]);
    through(g, [...edge[1]].reverse(), false);
    g.closePath();
    g.clip();
    const glass = g.createLinearGradient(mid - 0.3 * u, 0, mid + 0.3 * u, 0);
    glass.addColorStop(0, "#9fd8c0");
    glass.addColorStop(0.24, "#c9eddc");
    glass.addColorStop(0.7, "#b8e4d1");
    glass.addColorStop(1, "#86c6ab");
    g.fillStyle = glass;
    g.fillRect(0, y0, c.w, y1 - y0);
    // Vermouth, up to however far the story's got.
    const lv = mix(y1, y0 + 0.06 * u, clamp(c.level.x));
    const tilt = c.slosh.x;
    const booze = g.createLinearGradient(0, lv, 0, y1);
    booze.addColorStop(0, "#c8481a");
    booze.addColorStop(0.5, "#8c1f12");
    booze.addColorStop(1, "#560d12");
    g.fillStyle = booze;
    g.beginPath();
    g.moveTo(mid - u, lv);
    for (let i = 0; i <= 40; i++) {
      const x = -1 + i / 20;
      g.lineTo(mid + x * 0.42 * u, lv + x * tilt * u * 0.11 + Math.sin(x * 9 + c.t * 7) * tilt * u * 0.018);
    }
    g.lineTo(mid + u, y1);
    g.lineTo(mid - u, y1);
    g.fill();
    g.fillStyle = "rgb(255 170 90 / 0.5)";
    g.beginPath();
    g.ellipse(mid, lv + 1, 0.4 * u, 0.012 * u, tilt * 0.11, 0, 7);
    g.fill();
    // Light down the left of the glass, following the face that makes it.
    g.save();
    g.lineWidth = 0.014 * u;
    g.strokeStyle = "rgb(255 255 255 / 0.5)";
    g.translate(0.03 * u, 0);
    g.beginPath();
    through(g, edge[0]);
    g.stroke();
    g.restore();
    g.save();
    g.lineWidth = 0.034 * u;
    g.strokeStyle = "rgb(10 60 60 / 0.1)";
    g.translate(-0.017 * u, 0);
    g.beginPath();
    through(g, edge[1]);
    g.stroke();
    g.restore();
    g.fillStyle = "rgb(20 60 60 / 0.28)";
    g.fillRect(0, y1 - 0.012 * u, c.w, 0.02 * u);
    g.restore();
    // Lip and cork.
    const lip = (edge[0][0][0] + edge[1][0][0]) / 2;
    const half = (edge[1][0][0] - edge[0][0][0]) / 2;
    g.fillStyle = "#b98a56";
    g.beginPath();
    g.roundRect(lip - half * 0.5, y0 - 0.082 * u, half, 0.1 * u, 0.012 * u);
    g.fill();
    g.fillStyle = "rgb(80 40 10 / 0.35)";
    for (let i = 0; i < 9; i++) g.fillRect(lip - half * 0.4 + ((i * 37) % 80) * half * 0.01, y0 - 0.074 * u + ((i * 23) % 50) * 0.001 * u, 0.012 * u, 0.004 * u);
    g.fillStyle = "#a9dcc6";
    g.beginPath();
    g.roundRect(lip - half * 0.94, y0 - 0.012 * u, half * 1.88, 0.026 * u, 0.013 * u);
    g.fill();

    // And the two of them.
    ([0, 1] as const).forEach((i) => {
      const f = FACES[i];
      const e = edge[i];
      const s_ = i ? 1 : -1;
      const out = mid + s_ * c.w;
      g.fillStyle = i ? BLUE : RED;
      g.beginPath();
      const hair = px(i, f.hair);
      g.moveTo(out, hair[0][1]);
      g.lineTo(hair[0][0], hair[0][1]);
      through(g, [...hair, ...e], false);
      // Shoulder to shoulder under the bottle.
      g.lineTo(mid, top + 1.004 * u);
      g.lineTo(mid, c.h + 10);
      g.lineTo(out, c.h + 10);
      g.closePath();
      g.fill();
      // Hair: a darker shape over the back of the head.
      g.save();
      g.clip();
      g.fillStyle = i ? "#1a1890" : "#d93317";
      const line: P[] = i
        ? [[0.29, 0.13], [0.34, 0.2], [0.42, 0.2], [0.45, 0.29], [0.53, 0.33], [0.52, 0.43], [0.62, 0.5], [0.66, 0.6], [0.8, 0.66], [1.0, 0.64]]
        : [[0.27, 0.15], [0.36, 0.24], [0.47, 0.29], [0.53, 0.38], [0.6, 0.45], [0.72, 0.48], [0.9, 0.42], [1.1, 0.4]];
      const hp = px(i, line);
      g.beginPath();
      through(g, hp);
      g.lineTo(out, hp[hp.length - 1][1]);
      g.lineTo(out, -50);
      g.lineTo(hp[0][0], -50);
      g.closePath();
      g.fill();
      g.restore();
      if (!i) {
        // A bun you could balance a book on.
        const [bx, by] = px(0, [[0.93, 0.14]])[0];
        g.fillStyle = "#d93317";
        g.beginPath();
        g.ellipse(bx, by, 0.125 * u, 0.115 * u, 0.3, 0, 7);
        g.fill();
      }
      // An ear, an eyebrow, and an eye on the other one.
      const dark = i ? "#1a1890" : "#d93317";
      const at = (x: number, y: number) => px(i, [[x, y]])[0];
      const [earx, eary] = at(0.515, i ? 0.485 : 0.46);
      g.fillStyle = dark;
      g.beginPath();
      g.ellipse(earx, eary, 0.034 * u, 0.056 * u, s_ * -0.16, 0, 7);
      g.fill();
      const cross = c.turn < 2 && c.turn !== i ? 0.012 : 0;
      g.strokeStyle = dark;
      g.lineCap = "round";
      g.lineWidth = (i ? 0.012 : 0.02) * u;
      g.beginPath();
      through(g, px(i, [[0.244, 0.3 + cross], [0.3, 0.282], [0.366, 0.302]]));
      g.stroke();
      const shut = c.blink[i];
      g.fillStyle = PAPER;
      g.beginPath();
      const [lx, ly] = at(0.246, 0.366);
      const [rx, ry] = at(0.332, 0.36);
      g.moveTo(lx, ly);
      g.quadraticCurveTo((lx + rx) / 2, ly - 0.052 * u * (1 - shut), rx, ry);
      g.quadraticCurveTo((lx + rx) / 2, ly + 0.026 * u, lx, ly);
      g.fill();
      if (shut < 0.7) {
        const [ix, iy] = at(0.272, 0.356);
        g.fillStyle = "#15204a";
        g.beginPath();
        g.arc(ix, iy, 0.0145 * u, 0, 7);
        g.fill();
      }
      // An earring each, so there's something to swing.
      const [ex, ey] = px(i, [[0.512, i ? 0.545 : 0.52]])[0];
      g.save();
      g.translate(ex, ey);
      g.rotate(c.drop[i].x);
      g.fillStyle = PAPER;
      g.beginPath();
      if (i) {
        g.arc(0, 0.05 * u, 0.036 * u, 0, 7);
        g.arc(0, 0.05 * u, 0.02 * u, 0, 7, true);
      } else {
        g.moveTo(0, 0);
        g.lineTo(0.017 * u, 0.062 * u);
        g.arc(0, 0.066 * u, 0.017 * u, 0, Math.PI);
        g.closePath();
      }
      g.fill();
      g.beginPath();
      g.arc(0, 0, 0.008 * u, 0, 7);
      g.fill();
      g.restore();
    });
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    c.t += dt;
    c.left -= dt;
    const lines = [TALK[c.topic].a, TALK[c.topic].b];
    let talking = -1;
    if (c.turn < 2) {
      if (c.wait > 0) c.wait -= dt;
      else {
        const who = c.turn;
        const was = Math.floor(c.at[who]);
        c.at[who] = Math.min(lines[who].length, c.at[who] + dt * 27);
        const now = Math.floor(c.at[who]);
        talking = who;
        if (now !== was) {
          setSaid([Math.floor(c.at[0]), Math.floor(c.at[1])]);
          const ch = lines[who][now - 1];
          if (/[aeiou0-9]/i.test(ch)) c.mouth[who].v += 11;
          if (/[.,]/.test(ch)) c.wait = 0.22;
        }
        if (c.at[who] >= lines[who].length) {
          c.turn++;
          // A pause. Then the correction.
          c.wait = 0.55;
          c.slosh.v += who ? -1.5 : 1.5;
        }
      }
    }
    let busy = c.turn < 2;
    for (const i of [0, 1]) {
      spring(c.mouth[i], talking === i ? 0.16 : 0, 260, 19, dt);
      const lean = talking === i ? 0.62 : c.turn < 2 && c.turn !== i ? -0.3 : 0;
      const was = c.lean[i].x;
      spring(c.lean[i], lean + (i ? c.floor.x : -c.floor.x) * 0.25, 62, 9.5, dt);
      c.drop[i].v += (c.lean[i].x - was) * (i ? 22 : -22) + c.mouth[i].v * 0.006;
      spring(c.drop[i], 0, 46, 1.9, dt);
      if (!settled(c.lean[i], c.lean[i].x, 0.004) || Math.abs(c.lean[i].v) > 0.01 || Math.abs(c.drop[i].v) > 0.03 || Math.abs(c.drop[i].x) > 0.006) busy = true;
    }
    c.blink = c.blink.map((v) => (v > 0 ? Math.max(0, v - dt * 7) : !still() && Math.random() < dt * 0.25 ? 1 : 0));
    if (c.blink[0] || c.blink[1]) busy = true;
    spring(c.floor, c.floorTo, 46, 12, dt);
    const level = 0.09 + (c.topic / (TALK.length - 1)) * 0.88;
    spring(c.level, level, 9, 5, dt);
    spring(c.slosh, 0, 70, 2.6, dt);
    if (!settled(c.floor, c.floorTo, 0.003) || !settled(c.level, level, 0.001) || Math.abs(c.slosh.x) > 0.004 || Math.abs(c.slosh.v) > 0.03) busy = true;
    frameRef.current?.style.setProperty("--floor", c.floor.x.toFixed(3));
    draw();
    return busy && (full || c.left > 0);
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    c.k = fit(canvasRef.current, w, h);
    const up = w < h;
    // On a phone they fit the width, and what they say goes on their shoulders.
    c.u = up ? Math.min(w * 1.34, h * 0.64) : h;
    c.top = up ? Math.max(20, h * 0.05) : 0;
    frameRef.current?.style.setProperty("--base", `${c.top + c.u}px`);
    frameRef.current?.style.setProperty("--u", `${c.u}px`);
    draw();
    wake();
  });

  const go = (i: number) => {
    const c = st.current;
    c.topic = i;
    c.left = 12;
    c.turn = 0;
    c.wait = i ? 0.35 : 0.8;
    const all = still();
    c.at = all ? [TALK[i].a.length, TALK[i].b.length] : [0, 0];
    if (all) {
      c.turn = 2;
      c.level = { x: 0.09 + (i / (TALK.length - 1)) * 0.88, v: 0 };
    } else c.slosh.v += 1.6;
    setTopic(i);
    setSaid([c.at[0], c.at[1]]);
    setBought(false);
    draw();
    wake();
  };
  useReset(playKey, () => {
    st.current.level = { x: 0.08, v: 0 };
    st.current.floorTo = 0;
    go(0);
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(3000);
    const next = f.querySelector("[data-next]");
    for (const hold of [4400, 4300, 3900, 3500, 3000]) {
      await g.move(next, 600);
      await g.click();
      await g.wait(hold);
    }
  });

  const q = TALK[topic];
  const last = topic === TALK.length - 1;
  const line = (i: 0 | 1) => {
    const text = i ? q.b : q.a;
    return (
      <blockquote className={cx(s.say, i ? s.younger : s.elder)}>
        <p aria-hidden="true">
          {text.slice(0, said[i])}
          <span>{text.slice(said[i])}</span>
        </p>
        <footer>{i ? "Pura" : "Concha"}</footer>
      </blockquote>
    );
  };
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.bt)}
      style={{ background: PAPER }}
      onPointerMove={(e) => {
        const c = st.current;
        const f = frameRef.current;
        if (!f || still() || e.pointerType === "touch") return;
        // Whoever you're looking at gets a bit more room.
        const x = localPoint(f, e.clientX, e.clientY).x / c.w;
        c.floorTo = clamp((x - 0.5) * -2.6, -1, 1);
        c.left = 12;
        wake();
      }}
      onPointerLeave={() => {
        st.current.floorTo = 0;
        wake();
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <h3 key={topic} className={s.ask}>
        {q.ask || "Hermanas Quiroga"}
      </h3>
      {line(0)}
      {line(1)}
      <p className={s.hear} aria-live="polite">
        {q.ask} Concha: {q.a} Pura: {q.b}
      </p>
      <div className={s.label}>
        <b>Quiroga</b>
        <span>{last && said[1] >= q.b.length ? "The shape of us not speaking" : "Vermouth"}</span>
      </div>
      <div className={s.acts}>
        {last ? (
          <button type="button" data-next className={s.go} onClick={() => setBought(true)}>
            {bought ? "Demo only" : "Buy what came between us"}
          </button>
        ) : (
          <button type="button" data-next onClick={() => go(topic + 1)}>
            {TALK[topic + 1].ask}
          </button>
        )}
        {topic > 0 && (
          <button type="button" className={s.back} onClick={() => go(last ? 0 : topic - 1)}>
            {last ? "Start again" : "Back"}
          </button>
        )}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
