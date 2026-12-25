"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { dprFor, family, fontReady, program, settled, spring, still, texture, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { eight, FS, triangle, VS } from "./ball";
import s from "./ball.module.css";

/* ------------------------------------------------------------------ */
/* Q10. Go on, ask it. The ball everybody shook at school, except this    */
/* one's been to the lessons and gives you a straight answer. Press a     */
/* question or pick the ball up and shake it for one you hadn't thought of. */
/* ------------------------------------------------------------------ */

const ASKED = [
  { q: "Will I pass?", rows: ["YES", "AFTER", "ABOUT 25", "LESSONS"], a: "That’s what most people need. We’ll tell you when you’re ready, and we’ll tell you when you’re not." },
  { q: "What if I stall?", rows: ["YOU", "WILL"], a: "Everybody does, and usually on the same roundabout. Marisa has her own pedals and she’s seen it all." },
  { q: "Manual or automatic?", rows: ["UP", "TO YOU"], a: "We’ve got one of each. Pass in the automatic and that’s all you’re allowed to drive, so have a think." },
  { q: "Can I pay as I go?", rows: ["YES", "€32", "A LESSON"], a: "Or ten for €300. There’s no joining fee, and nothing to pay if you ring the day before." },
  { q: "Is Marisa strict?", rows: ["DON’T", "TELL HER", "I SAID YES"], a: "She’s strict about mirrors. Everything else she lets you find out." },
];
const BACK = Math.PI;

type GL = { gl: WebGLRenderingContext; u: (n: string) => WebGLUniformLocation | null; face: WebGLTexture | null; eight: WebGLTexture | null };

export function BallDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pick, setPick] = useState(-1);
  const [told, setTold] = useState(false);
  const glr = useRef<GL | null>(null);
  const st = useRef({
    r: 200,
    x: 0,
    y: 0,
    k: 1,
    t: 0,
    font: "sans-serif",
    yaw: { x: -0.42, v: 0 } as Spring,
    yawTo: -0.42,
    pitch: { x: 0.2, v: 0 } as Spring,
    pitchTo: 0.2,
    roll: { x: -0.12, v: 0 } as Spring,
    up: { x: 0, v: 0 } as Spring,
    upTo: 0,
    twist: { x: 0.9, v: 0 } as Spring,
    px: { x: 0, v: 0 } as Spring,
    py: { x: 0, v: 0 } as Spring,
    held: null as null | { x: number; y: number; dx: number; dy: number; way: number; turns: number },
    shake: 0,
    n: -1,
    left: 9,
  });

  const draw = () => {
    const c = st.current;
    const G = glr.current;
    const cv = canvasRef.current;
    if (!G || !cv) return;
    const { gl, u } = G;
    const [cy, sy, cp, sp, cr, sr] = [Math.cos(c.yaw.x), Math.sin(c.yaw.x), Math.cos(c.pitch.x), Math.sin(c.pitch.x), Math.cos(c.roll.x), Math.sin(c.roll.x)];
    // Roll, then pitch, then yaw, as columns.
    const X = [cr * cy - sr * sp * sy, sr * cy + cr * sp * sy, -cp * sy];
    const Y = [-sr * cp, cr * cp, sp];
    const Z = [cr * sy + sr * sp * cy, sr * sy - cr * sp * cy, cp * cy];
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniformMatrix3fv(u("turn"), false, new Float32Array([...X, ...Y, ...Z]));
    gl.uniform2f(u("px"), cv.width / 2.6, cv.height / 2.6);
    gl.uniform1f(u("up"), Math.max(0, Math.min(1, c.up.x)));
    gl.uniform1f(u("twist"), c.twist.x);
    gl.uniform1f(u("swirl"), c.t);
    gl.uniform1f(u("floorY"), -1.0 + c.py.x / c.r);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    cv.style.transform = `translate(${(c.x - c.r * 1.3 + c.px.x).toFixed(1)}px, ${(c.y - c.r * 1.3 + c.py.x).toFixed(1)}px)`;
  };

  const write = (n: number) => {
    const G = glr.current;
    if (!G || n < 0) return;
    const { gl } = G;
    gl.deleteTexture(G.face);
    gl.activeTexture(gl.TEXTURE0);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    G.face = texture(gl, triangle(ASKED[n].rows, st.current.font), true);
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  const mark = () => {
    const G = glr.current;
    if (!G) return;
    const { gl } = G;
    gl.deleteTexture(G.eight);
    gl.activeTexture(gl.TEXTURE1);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    G.eight = texture(gl, eight(st.current.font), true);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE0);
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    c.t += dt;
    c.left -= dt;
    if (c.held) {
      spring(c.px, c.held.dx, 520, 34, dt);
      spring(c.py, c.held.dy, 520, 34, dt);
    } else if (c.shake > 0) {
      c.shake -= dt;
      const a = Math.min(1, c.shake * 4) * c.r * 0.17;
      spring(c.px, Math.sin(c.t * 34) * a, 1400, 34, dt);
      spring(c.py, Math.cos(c.t * 41) * a * 0.55 - a * 0.4, 1400, 34, dt);
      if (c.shake <= 0) {
        // Over it goes, and up it comes.
        c.yawTo = BACK * (c.yawTo > 1 ? 3 : 1) + 0.06;
        if (Math.abs(c.yaw.x) > Math.PI * 1.5) c.yaw.x -= Math.PI * 2;
        c.yawTo = c.yaw.x > 1 ? c.yawTo : BACK + 0.06;
        c.pitchTo = 0.05;
        c.upTo = 1;
        write(c.n);
        c.up = { x: 0, v: 0 };
        c.twist = { x: (c.n % 2 ? -1 : 1) * 0.95, v: 0 };
      }
    } else {
      spring(c.px, 0, 200, 15, dt);
      spring(c.py, 0, 200, 15, dt);
    }
    const shaking = c.shake > 0;
    const sway = c.n < 0 && !still() ? Math.sin(c.t * 0.9) * 0.16 : 0;
    spring(c.yaw, c.yawTo + sway + (shaking ? Math.sin(c.t * 29) * 0.22 : 0), shaking ? 300 : 40, shaking ? 20 : 10.5, dt);
    spring(c.pitch, c.pitchTo + (shaking ? Math.cos(c.t * 23) * 0.2 : 0), shaking ? 300 : 40, shaking ? 20 : 10.5, dt);
    spring(c.roll, (c.n < 0 ? -0.12 : -0.03) + c.px.x / c.r * 0.5, 80, 12, dt);
    const near = Math.abs(c.yaw.x - c.yawTo) < 0.7;
    if (c.upTo && near) spring(c.up, 1, 9, 5.4, dt);
    else if (!c.upTo) spring(c.up, 0, 40, 12, dt);
    if (near) spring(c.twist, 0, 13, 4.4, dt);
    if (c.upTo && c.up.x > 0.8 && c.n >= 0) setTold(true);
    draw();
    return !!c.held || shaking || (c.n < 0 && !still() && (full || c.left > 0)) || !settled(c.yaw, c.yawTo, 0.002) || !settled(c.up, c.upTo, 0.003) || !settled(c.twist, 0, 0.002) || !settled(c.px, 0, 0.1) || !settled(c.py, 0, 0.1);
  });

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const start = () => {
      const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
      if (!gl) return;
      try {
        const { p, u } = program(gl, VS, FS);
        gl.useProgram(p);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1.3, -1.3, 1.3, -1.3, -1.3, 1.3, 1.3, 1.3]), gl.STATIC_DRAW);
        const at = gl.getAttribLocation(p, "p");
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
        gl.uniform1i(u("face"), 0);
        gl.uniform1i(u("eight"), 1);
        glr.current = { gl, u, face: null, eight: null };
        gl.activeTexture(gl.TEXTURE0);
        glr.current.face = texture(gl, null);
        mark();
        write(st.current.n);
        draw();
      } catch {
        // No shaders here: the answer's in words beside it either way.
      }
    };
    start();
    const lost = (e: Event) => {
      e.preventDefault();
      glr.current = null;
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
    const cv = canvasRef.current;
    if (!f || !cv) return;
    const up = w < h;
    c.r = up ? Math.min(w * 0.4, h * (h < 660 ? 0.165 : 0.215)) : Math.min(w * 0.245, h * 0.4);
    c.x = up ? w * 0.5 : w * 0.715;
    c.y = up ? 70 + c.r * 1.02 : h * 0.475;
    const side = c.r * 2.6;
    c.k = dprFor(side, side, 1.7e6);
    cv.width = cv.height = Math.round(side * c.k);
    cv.style.width = cv.style.height = `${side}px`;
    f.style.setProperty("--desk", `${(c.y + c.r * (up ? 0.72 : 0.7)).toFixed(0)}px`);
    f.style.setProperty("--under", `${(c.y + c.r * 1.24).toFixed(0)}px`);
    c.font = family(f, "--fq-unb");
    draw();
    fontReady(f, "--fq-unb", "800").then(() => {
      if (!frameRef.current) return;
      mark();
      write(c.n);
      draw();
    });
  });

  const ask = (n: number, shaken = false) => {
    const c = st.current;
    c.n = n;
    c.left = 9;
    setPick(n);
    setTold(false);
    if (n < 0) {
      c.yawTo = -0.42;
      if (c.yaw.x > 2) c.yaw.x -= Math.PI * 2;
      c.pitchTo = 0.2;
      c.upTo = 0;
      c.shake = 0;
      c.px = { x: 0, v: 0 };
      c.py = { x: 0, v: 0 };
      wake();
      return;
    }
    if (still()) {
      c.yaw = { x: BACK + 0.06, v: 0 };
      c.yawTo = c.yaw.x;
      c.pitch = { x: 0.05, v: 0 };
      c.pitchTo = 0.05;
      c.roll = { x: -0.03, v: 0 };
      c.up = { x: 1, v: 0 };
      c.upTo = 1;
      c.twist = { x: 0, v: 0 };
      write(n);
      draw();
      setTold(true);
      return;
    }
    c.upTo = 0;
    c.shake = shaken ? 0.22 : 0.62;
    wake();
  };
  useReset(playKey, () => ask(-1));
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1200);
    for (const [n, hold] of [[0, 5200], [1, 4800], [4, 5000]]) {
      await g.move(f.querySelector(`[data-ask="${n}"]`), 800);
      await g.click();
      await g.wait(hold);
    }
  });

  const now = pick >= 0 ? ASKED[pick] : null;
  return (
    <div ref={frameRef} className={cx(t.frame, s.ba)}>
      <p className={s.brand}>
        <b>Autoescuela Rotonda</b> driving lessons
      </p>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        onPointerDown={(e) => {
          const c = st.current;
          const p = localPoint(frameRef.current!, e.clientX, e.clientY);
          if (Math.hypot(p.x - c.x, p.y - c.y) > c.r * 1.05) return;
          if (e.nativeEvent.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
          c.held = { x: p.x, y: p.y, dx: 0, dy: 0, way: 0, turns: 0 };
          wake();
        }}
        onPointerMove={(e) => {
          const c = st.current;
          const h = c.held;
          if (!h) return;
          const p = localPoint(frameRef.current!, e.clientX, e.clientY);
          const m = c.r * 0.55;
          const dx = Math.max(-m, Math.min(m, p.x - h.x));
          // Each change of direction is half a shake.
          const way = Math.abs(dx - h.dx) > 2 ? Math.sign(dx - h.dx) : 0;
          if (way && way !== h.way) {
            h.way = way;
            h.turns++;
          }
          h.dx = dx;
          h.dy = Math.max(-m, Math.min(m * 0.3, p.y - h.y));
        }}
        onPointerUp={() => {
          const c = st.current;
          const h = c.held;
          c.held = null;
          if (!h) return;
          // Whatever hasn't been asked yet. A tap counts, for people who don't shake things.
          if (h.turns > 2 || Math.abs(h.dx) + Math.abs(h.dy) < 6) ask((c.n + 1) % ASKED.length, h.turns > 2);
          else wake();
        }}
        onPointerCancel={() => {
          st.current.held = null;
          wake();
        }}
      />
      <div className={s.side}>
        <h3>Go on, ask it.</h3>
        <ul>
          {ASKED.map((a, i) => (
            <li key={a.q}>
              <button type="button" data-ask={i} aria-expanded={pick === i && told} className={cx(pick === i && s.on)} onClick={() => ask(i)}>
                {a.q}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.more} aria-live="polite">
        {now && told ? (
          <p key={pick}>
            <span className={s.sr}>{now.rows.join(" ").toLowerCase()}. </span>
            {now.a}
          </p>
        ) : null}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
