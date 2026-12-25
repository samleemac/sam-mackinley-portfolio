"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { dprFor, family, fontReady, program, smooth, still, texture, useFrameSize, useLoop, useReset } from "../navs/showpiece";
import { fogWords, FS, headland, VS } from "./lamp";
import s from "./light.module.css";

/* ------------------------------------------------------------------ */
/* Q15. Let's shed some light on it. The answer's out there in the fog and  */
/* you can't see it until the lamp comes round. Ask, and it does, and it    */
/* stops there while you read. Press the lamp itself for the next one.      */
/* ------------------------------------------------------------------ */

const TITLE = "Let’s shed some light on it.";
const ASKED = [
  { q: "Do I need any experience?", say: "Port is left.", a: "That’s all of it. The rest is easier to learn wet, and we start in the harbour." },
  { q: "Will I be seasick?", say: "Maybe once.", a: "Look at the horizon and eat the ginger biscuit. It’s usually over before the biscuit is." },
  { q: "What if there’s no wind?", say: "Then it’s lunch.", a: "There’s always a pan on board. If we don’t get out for half the day, you come back for free." },
  { q: "What should I bring?", say: "Shoes you hate.", a: "They’ll get soaked. We’ve got the jackets, the lifejackets and more tea than you’d think." },
  { q: "Can the kids come?", say: "From seven up.", a: "They pick it up faster than you will, and they’ll mention it on the way home." },
];

type GL = { gl: WebGLRenderingContext; u: (n: string) => WebGLUniformLocation | null; words: WebGLTexture | null };

export function LightDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const seaRef = useRef<HTMLCanvasElement>(null);
  const landRef = useRef<HTMLCanvasElement>(null);
  const [pick, setPick] = useState(-1);
  const [told, setTold] = useState(false);
  const [lit, setLit] = useState(false);
  const glr = useRef<GL | null>(null);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    lx: 0,
    ly: 0,
    hor: 0,
    rect: [0, 0, 1, 1],
    most: 90,
    font: "serif",
    t: 0,
    left: 12,
    /** Which way the lamp's facing. Pi is out over the words. */
    turn: 2.3,
    from: 0,
    to: 0,
    time: -1,
    swapped: true,
    hold: 0.42,
    n: -1,
  });

  const draw = () => {
    const c = st.current;
    const G = glr.current;
    if (!G || !c.w) return;
    const { gl, u } = G;
    const { k } = c;
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform2f(u("px"), gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform2f(u("lamp"), c.lx * k, c.ly * k);
    const [x, y, w, h] = c.rect;
    // At the middle of the words, where they are now.
    const ax = x + w * 0.42 - c.lx;
    const ay = y + h * 0.74 - c.ly;
    const l = Math.hypot(ax, ay) || 1;
    gl.uniform2f(u("aim"), ax / l, ay / l);
    gl.uniform4f(u("rect"), x * k, y * k, w * k, h * k);
    gl.uniform1f(u("turn"), c.turn);
    gl.uniform1f(u("hold"), c.hold);
    gl.uniform1f(u("hor"), c.hor * k);
    gl.uniform1f(u("t"), c.t);
    gl.uniform1f(u("k"), k);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const write = () => {
    const c = st.current;
    const G = glr.current;
    if (!G || !c.w) return;
    const { gl } = G;
    gl.deleteTexture(G.words);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    G.words = texture(gl, fogWords(c.n < 0 ? TITLE : ASKED[c.n].say, c.rect[2], c.rect[3], c.k, c.font, c.most));
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    c.t += dt;
    c.left -= dt;
    if (c.time >= 0) {
      c.time += dt;
      const q = Math.min(1, c.time / 1.7);
      // Off quickly, and slows right down as it gets there.
      const e = 1 - Math.pow(1 - q, 2.6);
      c.turn = c.from + (c.to - c.from) * e;
      if (!c.swapped) {
        c.hold = Math.max(0, c.hold - dt * 4);
        if (c.hold === 0 && Math.cos(c.turn) > -0.25) {
          c.swapped = true;
          write();
        }
      } else c.hold = Math.max(c.hold, smooth(0.6, 0.12, c.to - c.turn));
      if (q > 0.72 && c.swapped) setTold(true);
      if (q >= 1) {
        c.time = -1;
        c.hold = 1;
        c.turn = c.to;
      }
    } else if (c.n < 0) {
      c.turn += dt * 0.95;
      c.hold += (0.42 - c.hold) * (1 - Math.exp(-dt * 3));
    }
    draw();
    return c.time >= 0 || (!still() && (full || c.left > 0));
  });

  useEffect(() => {
    const cv = seaRef.current;
    if (!cv) return;
    const start = () => {
      const gl = cv.getContext("webgl", { alpha: false, antialias: false });
      if (!gl) return;
      try {
        const { p, u } = program(gl, VS, FS);
        gl.useProgram(p);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const at = gl.getAttribLocation(p, "p");
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
        gl.uniform1i(u("words"), 0);
        glr.current = { gl, u, words: null };
        glr.current.words = texture(gl, null);
        write();
        draw();
        // Without a shader the words are set in type instead, further down.
        setLit(true);
      } catch {
        glr.current = null;
      }
    };
    start();
    const lost = (e: Event) => {
      e.preventDefault();
      glr.current = null;
      setLit(false);
    };
    cv.addEventListener("webglcontextlost", lost);
    cv.addEventListener("webglcontextrestored", start);
    return () => {
      cv.removeEventListener("webglcontextlost", lost);
      cv.removeEventListener("webglcontextrestored", start);
      glr.current = null;
    };
  }, []);

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const f = frameRef.current;
    const cv = seaRef.current;
    if (!f || !cv) return;
    const up = w < h;
    const small = up && h < 660;
    const low = !up && h < 430;
    c.w = w;
    c.h = h;
    c.k = dprFor(w, h, 1.1e6);
    cv.width = Math.round(w * c.k);
    cv.height = Math.round(h * c.k);
    const S = up ? Math.min(w * 1.02, h * 0.55) : Math.min(w * 0.62, h);
    c.lx = up ? w * 0.8 : w * 0.835;
    c.ly = up ? h * (small ? 0.35 : 0.335) : h * 0.24;
    c.hor = up ? h * (small ? 0.57 : 0.555) : h * 0.67;
    c.rect = up ? [18, 66, w - 36, h * 0.16] : [w * 0.04, h * (low ? 0.05 : 0.13), w * 0.62, h * (low ? 0.24 : 0.29)];
    c.most = up ? Math.min(w * (small ? 0.115 : 0.135), 84) : Math.min(w * 0.085, h * 0.15);
    f.style.setProperty("--under", `${(c.rect[1] + c.rect[3]).toFixed(0)}px`);
    f.style.setProperty("--hor", `${c.hor.toFixed(0)}px`);
    f.style.setProperty("--boat", `${(S * 0.085).toFixed(0)}px`);
    c.font = family(f, "--fq-gloock");
    const k = fit(landRef.current, w, h);
    const g = landRef.current?.getContext("2d");
    if (g) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(headland(w, h, k, c.lx, c.ly, c.hor, S), 0, 0);
    }
    write();
    draw();
    fontReady(f, "--fq-gloock").then(() => {
      if (!frameRef.current) return;
      write();
      draw();
    });
    wake();
  });

  const ask = (n: number) => {
    const c = st.current;
    c.n = n;
    c.left = 12;
    setPick(n);
    setTold(false);
    if (n < 0) {
      c.time = -1;
      c.swapped = true;
      c.hold = 0.42;
      c.turn = 2.3;
      write();
      wake();
      return;
    }
    if (still()) {
      c.turn = Math.PI;
      c.hold = 1;
      c.time = -1;
      write();
      draw();
      setTold(true);
      return;
    }
    // Always the long way round, so you see it coming.
    c.turn %= Math.PI * 2;
    c.from = c.turn;
    c.to = Math.PI;
    while (c.to < c.from + Math.PI * 1.1) c.to += Math.PI * 2;
    c.time = 0;
    c.swapped = false;
    wake();
  };
  useReset(playKey, () => ask(-1));
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(2600);
    for (const [n, hold] of [[0, 4600], [3, 4800], [2, 5000]]) {
      await g.move(f.querySelector(`[data-ask="${n}"]`), 800);
      await g.click();
      await g.wait(hold);
    }
  });

  const now = pick >= 0 ? ASKED[pick] : null;
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.li)}
      onClick={(e) => {
        const c = st.current;
        if ((e.target as Element).closest("button") || !e.nativeEvent.isTrusted) return;
        const p = localPoint(frameRef.current!, e.clientX, e.clientY);
        if (Math.hypot(p.x - c.lx, p.y - c.ly) < Math.max(34, c.h * 0.08)) ask((c.n + 1) % ASKED.length);
      }}
    >
      <canvas ref={seaRef} aria-hidden="true" />
      <svg className={s.boat} viewBox="0 0 60 60" aria-hidden="true">
        <path d="M31 4v42M31 5L52 41H33zM29 11L11 42h18z" fill="#25454f" stroke="#0a1a21" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M6 45h48q-3 10-10 10H17Q9 55 6 45z" fill="#0a1a21" />
        <circle cx="31" cy="4" r="1.7" fill="#ffd98a" />
      </svg>
      <canvas ref={landRef} aria-hidden="true" />
      <p className={s.brand}>
        <b>Escuela Norte</b> sailing, in most weathers
      </p>
      <h3 className={cx(s.title, lit && s.sr)}>{lit || !now || !told ? TITLE : now.say}</h3>
      <div className={s.more} aria-live="polite">
        {now && told ? (
          <p key={pick}>
            <span className={s.sr}>{now.say} </span>
            {now.a}
          </p>
        ) : null}
      </div>
      <ul className={s.list}>
        {ASKED.map((a, i) => (
          <li key={a.q}>
            <button type="button" data-ask={i} aria-expanded={pick === i && told} className={cx(pick === i && s.on)} onClick={() => ask(i)}>
              {a.q}
            </button>
          </li>
        ))}
      </ul>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
