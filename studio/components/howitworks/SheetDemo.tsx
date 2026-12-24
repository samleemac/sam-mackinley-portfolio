"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { clamp, scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { dprFor, mix, program, settled, smooth, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { board, blend, chairParts, chairPoses, FS, mulM, SHEET, THICK, toMatrix, VS, type Part, type Pose, type V2 } from "./ply";
import { useScrollWatch } from "./stage";
import s from "./sheet.module.css";

/* ------------------------------------------------------------------ */
/* H10. One sheet, one chair. The chair comes to bits, its parts drop    */
/* into the sheet they were cut from, grain and all, a cutter goes round */
/* them, they're stacked flat for the post, and then they knock back     */
/* together. Say how tall you are first and it's your chair the whole     */
/* way through. Drag to walk round it.                                  */
/* ------------------------------------------------------------------ */

const seatFor = (tall: number) => Math.round(tall * 0.255 * 2) / 2;
const SUN = [-0.42, 0.82, 0.5];
type Mesh = { buf: WebGLBuffer | null; n: number };
type GL = { gl: WebGLRenderingContext; prog: ReturnType<typeof program>; parts: Mesh[]; sheet: Mesh; bit: Mesh[]; tex: WebGLTexture | null };

/** When each part leaves one place and gets to the next, along the scroll. */
const LAY = 0.13;
const PACK = 0.42;
const BUILD = 0.6;
/** The order they go together in: sides, rail, seat, back. */
const TURN = [0, 0, 1, 2, 3];

const circle = (r: number, n = 18): V2[] => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * Math.PI * 2) * r, Math.sin((i / n) * Math.PI * 2) * r]);

export function SheetDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const three = useRef<GL | null>(null);
  const stopScroll = useRef<() => void>(() => {});
  const [step, setStep] = useState(0);
  const [tall, setTall] = useState(172);
  const [bought, setBought] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    p: 0,
    at: 0,
    seat: { x: seatFor(172), v: 0 } as Spring,
    seatTo: seatFor(172),
    made: 0,
    parts: [] as Part[],
    poses: [] as ReturnType<typeof chairPoses>,
    cutAt: -1,
    map: null as HTMLCanvasElement | null,
    spin: { x: 0, v: 0 },
    drag: null as null | { x: number },
    path: [] as V2[],
  });

  const upload = (gl: WebGLRenderingContext, m: Mesh, data: Float32Array) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    m.n = data.length / 9;
  };

  /** Cut the parts again for a new height. */
  const make = () => {
    const c = st.current;
    const T = three.current;
    if (!T) return;
    c.made = c.seat.x;
    c.parts = chairParts(c.made);
    c.poses = chairPoses(c.made);
    c.parts.forEach((p, i) => upload(T.gl, T.parts[i], board(p.outline, THICK, p.at, p.turn)));
    // The way round for the cutter: every outline in turn, where it lies on the sheet.
    c.path = c.parts.flatMap((p) => {
      const [cs, sn] = [Math.cos(p.turn), Math.sin(p.turn)];
      return [...p.outline, p.outline[0]].map(([x, y]): V2 => [p.at[0] + x * cs - y * sn, p.at[1] + x * sn + y * cs]);
    });
    c.cutAt = -1;
  };

  /** The sheet as the cutter leaves it. Red is a hole, green is a cut. */
  const drawMap = (cut: number) => {
    const c = st.current;
    const T = three.current;
    if (!T || Math.abs(cut - c.cutAt) < 0.002) return;
    c.cutAt = cut;
    c.map ??= document.createElement("canvas");
    const cv = c.map;
    const W = 1580;
    cv.width = W;
    cv.height = 940;
    const g = cv.getContext("2d");
    if (!g) return;
    const X = ([x, y]: V2): V2 => [(x / SHEET.w + 0.5) * W, (0.5 - y / SHEET.h) * 940];
    g.fillStyle = "#000";
    g.fillRect(0, 0, W, 940);
    g.globalCompositeOperation = "lighter";
    let k = 0;
    const all = c.path.length;
    for (const p of c.parts) {
      const n = p.outline.length + 1;
      const pts = c.path.slice(k, k + n).map(X);
      g.fillStyle = "#f00";
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.fill();
      const upTo = clamp(cut * all - k, 0, n);
      if (upTo > 1) {
        g.strokeStyle = "#0f0";
        g.lineWidth = 7;
        g.beginPath();
        pts.slice(0, Math.ceil(upTo)).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke();
      }
      k += n;
    }
    const { gl, tex } = T;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  };

  const poseOf = (i: number, p: number): Pose => {
    const c = st.current;
    const q = c.poses[i];
    const lay = q.sheet(c.parts[i]);
    const s1 = LAY + (4 - TURN[i]) * 0.014;
    if (p < s1) return q.built;
    if (p < s1 + 0.035) return blend(q.built, q.near, smooth(s1, s1 + 0.035, p));
    if (p < PACK) return blend(q.near, lay, smooth(s1 + 0.035, s1 + 0.12, p), 16);
    const s2 = PACK + [0, 1, 4, 2, 3][i] * 0.018;
    if (p < BUILD) return blend(lay, q.pile, smooth(s2, s2 + 0.075, p), 26);
    const s3 = BUILD + TURN[i] * 0.05;
    if (p < s3 + 0.055) return blend(q.pile, q.near, smooth(s3, s3 + 0.055, p), [10, 10, 14, 44, 34][i]);
    // In it goes, and a knock at the end.
    const v = clamp((p - s3 - 0.055) / 0.03);
    const e = v < 0.7 ? (v / 0.7) ** 2.2 : 1 + 0.045 * Math.sin(((v - 0.7) / 0.3) * Math.PI);
    return blend(q.near, q.built, e);
  };

  const draw = () => {
    const c = st.current;
    const T = three.current;
    if (!T || !c.w || !c.parts.length) return;
    const { gl, prog } = T;
    const { u } = prog;
    const p = c.at;
    const upright = c.w < c.h;
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);

    // Look at the chair from the front, the sheet from above, the pile from in between.
    const flat = smooth(LAY + 0.02, LAY + 0.13, p) * (1 - smooth(PACK + 0.03, PACK + 0.13, p));
    const heap = smooth(PACK + 0.03, PACK + 0.13, p) * (1 - smooth(BUILD, BUILD + 0.1, p));
    const chair = 1 - flat - heap;
    const el = 0.3 * chair + 1.02 * flat + 0.56 * heap;
    const az = (-0.62 + (p < 0.4 ? 0 : (p - 1) * 0.9)) * chair - 0.05 * flat - 0.5 * heap + c.spin.x;
    const dist = (upright ? 226 : 232) * chair + (upright ? 352 : 322) * flat + (upright ? 226 : 210) * heap;
    const eyeY = 41 * chair + 1 * flat + 6 * heap;
    const eyeZ = 40 * heap;
    const eye = [Math.sin(az) * Math.cos(el) * dist, eyeY + Math.sin(el) * dist, eyeZ + Math.cos(az) * Math.cos(el) * dist];
    const f = [-eye[0] / dist, (eyeY - eye[1]) / dist, (eyeZ - eye[2]) / dist];
    const rl = Math.hypot(f[0], f[2]);
    const r = [-f[2] / rl, 0, f[0] / rl];
    const up = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const view = new Float32Array([r[0], up[0], -f[0], 0, r[1], up[1], -f[1], 0, r[2], up[2], -f[2], 0, -dot(r, eye), -dot(up, eye), dot(f, eye), 1]);
    const aspect = c.w / c.h;
    const zoom = upright ? 1 / Math.tan(0.245) : 1 / Math.tan(0.265);
    // Shift the picture sideways (or up, on a phone) to leave room for the words.
    const sx = upright ? 0 : 0.34 + flat * 0.02;
    const sy = upright ? 0.44 : 0;
    const [n, fa] = [20, 900];
    const kx = upright ? zoom * 0.86 : zoom / aspect;
    const ky = upright ? zoom * 0.86 * aspect : zoom;
    const proj = new Float32Array([kx, 0, 0, 0, 0, ky, 0, 0, -sx, -sy, (n + fa) / (n - fa), -1, 0, 0, (2 * n * fa) / (n - fa), 0]);
    gl.useProgram(prog.p);
    gl.uniformMatrix4fv(u("vp"), false, mulM(proj, view));
    gl.uniform3fv(u("eye"), eye);
    gl.uniform1i(u("map"), 0);
    gl.uniform1f(u("level"), -1);
    // Too small to see the plies apart, so they blend instead of flickering.
    gl.uniform1f(u("fine"), clamp(((gl.drawingBufferHeight * ky) / (2 * dist)) * (THICK / 9) * 0.8 - 0.25));

    const put = (m: Mesh, mat: Float32Array) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
      ["pos", "nor", "tex"].forEach((name, i) => {
        const l = gl.getAttribLocation(prog.p, name);
        if (l < 0) return;
        gl.enableVertexAttribArray(l);
        gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 36, i * 12);
      });
      gl.uniformMatrix4fv(u("m"), false, mat);
      gl.drawArrays(gl.TRIANGLES, 0, m.n);
    };

    const mats = c.parts.map((_, i) => toMatrix(poseOf(i, p)));
    // The sheet comes in from one side and what's left of it goes out the other.
    const sheetX = mix(320, 0, smooth(LAY - 0.02, LAY + 0.09, p)) + mix(0, -340, smooth(PACK + 0.03, PACK + 0.13, p));
    const sheetOn = p > LAY - 0.02 && p < PACK + 0.13;
    const sheetM = toMatrix({ p: [sheetX, 0, 0], q: [-Math.SQRT1_2, 0, 0, Math.SQRT1_2] });
    const cut = clamp((p - LAY - 0.15) / 0.12);
    if (sheetOn) drawMap(cut);

    // Shadows on the floor, from a sun with some width to it.
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.STENCIL_TEST);
    gl.uniform1f(u("flat_"), 1);
    gl.uniform1f(u("mode"), 2);
    const soft = 26;
    gl.uniform1f(u("dark"), 0.0205);
    for (let i = 0; i < soft; i++) {
      const a = i * 2.4;
      const q = Math.sqrt(i / soft) * 0.2;
      gl.uniform3f(u("sun"), SUN[0] + Math.cos(a) * q, SUN[1], SUN[2] + Math.sin(a) * q);
      gl.clear(gl.STENCIL_BUFFER_BIT);
      gl.stencilFunc(gl.NOTEQUAL, 1, 255);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
      mats.forEach((m, k) => put(T.parts[k], m));
      if (sheetOn) put(T.sheet, toMatrix({ p: [sheetX, THICK, 0], q: [-Math.SQRT1_2, 0, 0, Math.SQRT1_2] }));
    }
    gl.disable(gl.STENCIL_TEST);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.uniform1f(u("flat_"), 0);
    gl.uniform1f(u("mode"), 0);
    mats.forEach((m, k) => put(T.parts[k], m));
    if (sheetOn) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, T.tex);
      // Nine layers of ply, so the holes have sides.
      for (let i = 0; i <= 9; i++) {
        gl.uniform1f(u("level"), i / 9);
        sheetM[13] = (i / 9) * THICK;
        put(T.sheet, sheetM);
      }
      gl.uniform1f(u("level"), -1);
      if (cut > 0.001 && cut < 0.999 && c.path.length) {
        const v = cut * (c.path.length - 1);
        const a = c.path[Math.floor(v)];
        const b = c.path[Math.min(c.path.length - 1, Math.floor(v) + 1)];
        const k = v - Math.floor(v);
        const x = mix(a[0], b[0], k);
        const z = -mix(a[1], b[1], k);
        gl.uniform1f(u("mode"), 1);
        T.bit.forEach((m, i) => {
          gl.uniform3fv(u("tone"), [[0.78, 0.8, 0.84], [0.94, 0.3, 0.16], [0.16, 0.18, 0.22]][i]);
          put(m, toMatrix({ p: [x, [5, 13, 21][i], z], q: [-Math.SQRT1_2, 0, 0, Math.SQRT1_2] }));
        });
        gl.uniform1f(u("mode"), 0);
      }
    }
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w || !three.current) return false;
    c.at += (c.p - c.at) * (1 - Math.exp(-dt * 12));
    if (Math.abs(c.p - c.at) < 0.0002) c.at = c.p;
    spring(c.seat, c.seatTo, 260, 17, dt);
    if (Math.abs(c.seat.x - c.made) > 0.02) make();
    if (!c.drag) {
      c.spin.x += c.spin.v * dt;
      c.spin.v *= Math.exp(-dt * 2.6);
    }
    draw();
    return c.at !== c.p || !settled(c.seat, c.seatTo, 0.02) || Math.abs(c.spin.v) > 0.01 || !!c.drag;
  });

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const gl = cv.getContext("webgl", { alpha: true, antialias: true, stencil: true, premultipliedAlpha: true });
    if (!gl) return;
    const mesh = (): Mesh => ({ buf: gl.createBuffer(), n: 0 });
    const build = () => {
      const T: GL = { gl, prog: program(gl, VS, FS), parts: [0, 1, 2, 3, 4].map(mesh), sheet: mesh(), bit: [mesh(), mesh(), mesh()], tex: gl.createTexture() };
      const [w, h] = [SHEET.w / 2, SHEET.h / 2];
      const v: number[] = [];
      for (const [x, y] of [[-w, -h], [w, -h], [w, h], [-w, -h], [w, h], [-w, h]]) v.push(x, y, 0, 0, 0, 1, x, y, -1);
      upload(gl, T.sheet, new Float32Array(v));
      [[circle(0.7), 9], [circle(3.4), 8], [circle(5), 9]].forEach(([o, th], i) => upload(gl, T.bit[i], board(o as V2[], th as number)));
      gl.bindTexture(gl.TEXTURE_2D, T.tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      three.current = T;
      make();
      wake();
    };
    build();
    const lost = (e: Event) => {
      e.preventDefault();
      three.current = null;
    };
    cv.addEventListener("webglcontextlost", lost);
    cv.addEventListener("webglcontextrestored", build);
    return () => {
      cv.removeEventListener("webglcontextlost", lost);
      cv.removeEventListener("webglcontextrestored", build);
      three.current = null;
    };
    // Built once: everything it closes over reads from refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    const k = dprFor(w, h, 2.2e6);
    const cv = canvasRef.current;
    if (cv) {
      cv.width = Math.round(w * k);
      cv.height = Math.round(h * k);
    }
    draw();
    wake();
  });

  const mark = (p: number) => setStep(p < LAY ? 0 : p < PACK ? 1 : p < BUILD ? 2 : p < 0.86 ? 3 : 4);
  useScrollWatch(scRef, (p) => {
    const c = st.current;
    c.p = p;
    if (still()) c.at = p;
    mark(p);
    wake();
  });

  const grow = (v: number) => {
    setTall(v);
    setBought(false);
    st.current.seatTo = seatFor(v);
    if (still()) st.current.seat = { x: seatFor(v), v: 0 };
    wake();
  };

  useReset(playKey, () => {
    const c = st.current;
    stopScroll.current();
    if (scRef.current) scRef.current.scrollTop = 0;
    c.p = c.at = 0;
    c.spin = { x: 0, v: 0 };
    setBought(false);
    setStep(0);
    grow(172);
  });
  useEffect(() => () => stopScroll.current(), []);

  const down = (e: React.PointerEvent) => {
    const f = frameRef.current;
    if (!f || (e.target as HTMLElement).closest("button, input, label")) return;
    st.current.drag = { x: localPoint(f, e.clientX, e.clientY).x };
    st.current.spin.v = 0;
    wake();
  };
  const move = (e: React.PointerEvent) => {
    const c = st.current;
    const f = frameRef.current;
    if (!f || !c.drag) return;
    const x = localPoint(f, e.clientX, e.clientY).x;
    const d = ((x - c.drag.x) / c.w) * -5.2;
    c.drag.x = x;
    c.spin.x += d;
    c.spin.v = mix(c.spin.v, d * 60, 0.4);
  };
  const up = () => {
    st.current.drag = null;
    wake();
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    const sc = scRef.current;
    if (!f || !sc) return;
    const go = async (v: number, ms: number) => {
      stopScroll.current();
      stopScroll.current = scrollToEased(sc, (sc.scrollHeight - sc.clientHeight) * v, ms);
      await g.wait(ms + 60);
    };
    await g.wait(700);
    await g.move(f.querySelector("[data-tall]"), 700);
    for (const v of [176, 182, 188, 194, 196]) {
      grow(v);
      await g.wait(70);
    }
    await g.wait(700);
    await go(LAY + 0.14, 2000);
    await go(LAY + 0.275, 2200);
    await go(BUILD - 0.02, 1700);
    await g.wait(500);
    await go(0.87, 3000);
    await go(1, 700);
    const w = st.current.w < st.current.h ? [0.75, 0.3] : [0.85, 0.5];
    await g.move([w[0], w[1]], 500);
    g.down();
    await g.move([w[0] - 0.3, w[1] + 0.02], 900);
    g.up();
    await g.wait(1300);
  });

  const seat = seatFor(tall);
  const TEXT = [
    { h: "One sheet, one chair.", p: "Tell us how tall you are and it’s drawn to fit. Most chairs are made for somebody else." },
    { h: "All of it, out of one board.", p: "The parts are nested so there’s next to nothing left. What is left heats the workshop." },
    { h: "It comes flat.", p: "Five pieces in a parcel nine centimetres thick. It’ll go up any stairs you can." },
    { h: "Nine minutes and a mallet.", p: "No screws, no little key. Sides, rail, seat, back. Each one only goes in the right way." },
    { h: bought ? "It’s on the saw list." : "Sit down.", p: bought ? `Cut on Monday with a seat ${seat} cm high, and with you by Friday.` : `€190, for someone ${tall} cm tall. If it doesn’t fit you, we’ll cut you another.` },
  ];

  return (
    <div ref={frameRef} className={cx(t.frame, s.sh)} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.track}>
          <div className={s.stage}>
            <canvas ref={canvasRef} role="img" aria-label="A plywood chair that comes apart, lies flat in one sheet of ply, is packed flat, and goes back together." />
            <div className={s.words}>
              <p className={s.brand}>
                <b>Tablero</b> Chairs, cut to fit
              </p>
              <div key={`${step}${bought}`} className={s.step} aria-live="polite">
                <h3>{TEXT[step].h}</h3>
                <p>{TEXT[step].p}</p>
              </div>
              <div className={s.acts}>
                {(step === 0 || step === 4) && (
                  <label>
                    <span>
                      You’re <b>{tall} cm</b>, so the seat’s <b>{seat}</b>
                    </span>
                    <input data-tall type="range" min={148} max={204} value={tall} onChange={(e) => grow(+e.target.value)} />
                  </label>
                )}
                {step === 4 && (
                  <button type="button" onClick={() => setBought(true)}>
                    {bought ? "Ordered, thank you" : "Cut mine"}
                  </button>
                )}
              </div>
              <ol className={s.dots} aria-hidden="true">
                {TEXT.map((_, i) => (
                  <li key={i} className={cx(i === step && s.now)} />
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
