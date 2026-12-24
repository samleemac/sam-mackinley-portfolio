"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { dprFor, family, fontReady, mix, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { BOX, EYE, setWhale, type Letters } from "./whale";
import s from "./whale.module.css";

/* ------------------------------------------------------------------ */
/* T14. The whale in words. Fourteen people went out in a boat, and      */
/* what they wrote afterwards is set, line by line, into the thing they   */
/* saw. From across the room it's a whale. Up close, through the glass,   */
/* it's all of them talking.                                            */
/* ------------------------------------------------------------------ */

const WROTE = [
  { name: "Anxela", said: "We waited three hours for nothing, and then the sea stood up." },
  { name: "Tom", said: "I was sick twice and I would like to go again on Saturday." },
  { name: "Iago", said: "I’ve fished here for forty years and I went very quiet." },
  { name: "Bea", said: "The skipper turned the engine off before anyone asked. You could hear it breathe." },
  { name: "Klaus", said: "I had the camera ready all morning. I forgot I was holding it." },
  { name: "Maruxa", said: "It looked at me. Nobody believes me, but it did look at me." },
  { name: "Lola", said: "It smells terrible, by the way. Nobody tells you that. Cabbage and old boats." },
  { name: "Dev", said: "I said a word I’ve never said in front of my wife’s mother." },
  { name: "Nerea", said: "The biggest thing I’ve ever seen, and it hardly made a splash." },
  { name: "Gus", said: "Best soup I’ve ever had, on the way home. It was packet soup." },
  { name: "Paz", said: "We weren’t allowed any closer, and I was glad about that." },
  { name: "Olalla", said: "I proposed on the way back. It wasn’t the plan. She was still soaking." },
  { name: "Raúl", said: "They’d have taken us out again for nothing if it hadn’t come. They said so before we left." },
  { name: "Wen", said: "I haven’t thought about work since Thursday, and it’s Tuesday." },
];
const TEXT = WROTE.map((w) => `${w.said} ${w.name}. `).join("");
const RUN = Int16Array.from(WROTE.flatMap((w, i) => Array.from(`${w.said} ${w.name}. `, () => i)));
const INK = "#0e2b38";
const RED = "#d23a1e";
const SEA = "#bfe0dc";

export function WhaleDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [read, setRead] = useState(5);
  const [booked, setBooked] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    t: 0,
    left: 16,
    R: 120,
    zoom: 2.7,
    z: 2.7,
    zoomTo: 2.7,
    held: false,
    mute: 0,
    W: 0,
    ox: 0,
    oy: 0,
    base: null as HTMLCanvasElement | null,
    let: null as Letters | null,
    font: "serif",
    x: { x: 0, v: 0 } as Spring,
    y: { x: 0, v: 0 } as Spring,
    to: { x: 0, y: 0 },
    run: -1,
    near: -1,
    since: 0,
    placed: false,
  });

  /** On a phone the whale's wider than the screen, and slides by as you go along it. */
  const camera = () => {
    const c = st.current;
    const spare = Math.max(0, c.W - c.w * 0.92);
    return c.ox - spare * clamp((c.x.x / c.w - 0.14) / 0.72);
  };
  /** It swims, mostly at the tail end. */
  const swim = (x: number) => {
    const c = st.current;
    const v = clamp(x / c.W);
    return still() ? 0 : Math.sin(c.t * 1.25 - v * 3.4) * (0.006 + 0.034 * v * v) * c.W;
  };

  const draw = () => {
    const c = st.current;
    const L = c.let;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !L || !c.base) return;
    const { k, R } = c;
    const zoom = c.z;
    const cam = camera();
    const lx = c.x.x;
    const ly = c.y.x;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, c.w * k, c.h * k);

    // The whale, in slices so it can swim.
    const pad = 20;
    const slice = Math.max(3, c.W / 150);
    const H = c.base.height;
    for (let x = -pad; x < c.W + pad; x += slice) {
      const X = cam + x;
      if (X > c.w || X + slice < 0) continue;
      g.drawImage(c.base, (x + pad) * k, 0, Math.ceil(slice * k) + 1, H, X * k, (c.oy - pad + swim(x + slice / 2)) * k, Math.ceil(slice * k) + 1, H);
    }

    // Which bit of whom is under the glass?
    let best = 1e9;
    let run = c.run;
    let small = 0;
    const src = R / zoom;
    const inside: number[] = [];
    const own: number[] = [];
    for (let i = 0; i < L.n; i++) {
      const dx = cam + L.x[i] - lx;
      if (dx > src * 1.3 || dx < -src * 1.3) continue;
      const dy = c.oy + L.y[i] + swim(L.x[i]) - ly;
      const d = dx * dx + dy * dy;
      if (d > src * src * 1.7) continue;
      inside.push(i);
      if (d < best) {
        best = d;
        run = L.of[i];
        small = L.s[i];
      }
    }
    // Once the glass has stopped on somebody it stays with them, however the whale moves underneath.
    if (!c.held) c.run = best < (src * 0.7) ** 2 ? run : -1;
    // Small print gets a stronger glass.
    if (!c.held) c.zoomTo = c.run >= 0 ? clamp((c.W < c.w ? 25 : 23) / small, c.zoom, 7.5) : c.zoom;
    if (c.run >= 0) for (let i = 0; i < L.n; i++) if (L.of[i] === c.run) own.push(i);

    const put = (i: number, x: number, y: number, z: number) => {
      const a = L.a[i];
      const q = ((L.s[i] * z) / 20) * k;
      const cs = Math.cos(a) * q;
      const sn = Math.sin(a) * q;
      g.setTransform(cs, sn, -sn, cs, x * k, y * k);
      g.fillText(L.ch[i], 0, 6);
    };
    g.font = `20px ${c.font}`;
    // All of what they said, picked out along the whale.
    g.fillStyle = RED;
    for (const i of own) put(i, cam + L.x[i], c.oy + L.y[i] + swim(L.x[i]), 1.12);

    // The glass.
    g.setTransform(k, 0, 0, k, 0, 0);
    g.save();
    g.translate(lx, ly);
    // A shadow on the paper, and the handle.
    g.fillStyle = "rgb(14 43 56 / 0.2)";
    g.beginPath();
    g.arc(R * 0.1, R * 0.16, R * 1.08, 0, 7);
    g.fill();
    g.save();
    g.rotate(0.86);
    const hx = R * 1.02;
    const hl = R * 1.28;
    const th = R * 0.2;
    const wood = g.createLinearGradient(0, -th / 2, 0, th / 2);
    wood.addColorStop(0, "#2b1610");
    wood.addColorStop(0.3, "#7c4527");
    wood.addColorStop(0.55, "#4a2416");
    wood.addColorStop(1, "#1d0d08");
    g.fillStyle = "rgb(14 43 56 / 0.2)";
    g.beginPath();
    g.roundRect(hx + R * 0.15, -th / 2 + R * 0.05, hl + R * 0.1, th * 1.1, th / 2);
    g.fill();
    g.fillStyle = "#b98a3a";
    g.fillRect(hx, -th * 0.34, R * 0.22, th * 0.68);
    g.fillStyle = wood;
    g.beginPath();
    g.roundRect(hx + R * 0.17, -th / 2, hl, th, [th * 0.2, th / 2, th / 2, th * 0.2]);
    g.fill();
    g.restore();
    g.beginPath();
    g.arc(0, 0, R, 0, 7);
    g.fillStyle = "#e4f3ec";
    g.fill();
    g.clip();
    // Letters bend and stretch towards the rim, as they do.
    const [ex, ey] = [cam + EYE[0] * (c.W / BOX.w) - lx, c.oy + EYE[1] * (c.W / BOX.w) + swim(EYE[0] * (c.W / BOX.w)) - ly];
    const bend = (d: number) => zoom * (1 + 0.24 * (d / src) ** 2);
    const ed = Math.hypot(ex, ey);
    if (ed < src * 1.4) eye(g, ex * bend(ed), ey * bend(ed), (c.W / BOX.w) * bend(ed));
    g.restore();
    g.save();
    g.setTransform(k, 0, 0, k, 0, 0);
    g.beginPath();
    g.arc(lx, ly, R, 0, 7);
    g.clip();
    for (const i of inside) {
      const dx = cam + L.x[i] - lx;
      const dy = c.oy + L.y[i] + swim(L.x[i]) - ly;
      const z = bend(Math.hypot(dx, dy));
      const mine = L.of[i] === c.run;
      g.fillStyle = mine ? RED : INK;
      g.globalAlpha = mine ? 1 : 0.5 + L.tone[i] * 0.4;
      put(i, lx + dx * z, ly + dy * z, z);
    }
    g.globalAlpha = 1;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.translate(lx, ly);
    const glow = g.createRadialGradient(-R * 0.35, -R * 0.45, R * 0.1, 0, 0, R);
    glow.addColorStop(0, "rgb(255 255 255 / 0.34)");
    glow.addColorStop(0.45, "rgb(255 255 255 / 0)");
    glow.addColorStop(0.86, "rgb(14 60 70 / 0.03)");
    glow.addColorStop(1, "rgb(14 60 70 / 0.36)");
    g.fillStyle = glow;
    g.fillRect(-R, -R, R * 2, R * 2);
    g.strokeStyle = "rgb(255 255 255 / 0.75)";
    g.lineWidth = R * 0.03;
    g.lineCap = "round";
    g.beginPath();
    g.arc(0, 0, R * 0.86, 3.6, 4.5);
    g.stroke();
    g.restore();
    // Brass.
    g.setTransform(k, 0, 0, k, 0, 0);
    g.translate(lx, ly);
    const brass = g.createLinearGradient(-R, -R, R, R);
    ["#fff1c2", "#c79a45", "#7d5720", "#e8c673", "#8d6526", "#f6dc97"].forEach((v, i) => brass.addColorStop(i / 5, v));
    g.strokeStyle = brass;
    g.lineWidth = R * 0.095;
    g.beginPath();
    g.arc(0, 0, R * 1.02, 0, 7);
    g.stroke();
    g.strokeStyle = "rgb(60 36 8 / 0.55)";
    g.lineWidth = 1;
    for (const r of [0.973, 1.067]) {
      g.beginPath();
      g.arc(0, 0, R * r, 0, 7);
      g.stroke();
    }
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.let) return false;
    c.t += dt;
    c.left -= dt;
    spring(c.x, c.to.x, 130, 19, dt);
    spring(c.y, c.to.y, 130, 19, dt);
    c.z += (c.zoomTo - c.z) * (1 - Math.exp(-dt * 7));
    draw();
    // Only read someone out once the glass has stopped on them.
    if (c.run !== c.near) {
      c.near = c.run;
      c.since = 0;
    } else if (c.run >= 0) {
      c.since += dt;
      if (c.since > 0.16) setRead(c.run % WROTE.length);
    }
    const resting = settled(c.x, c.to.x, 0.1) && settled(c.y, c.to.y, 0.1);
    c.held = resting && c.run >= 0 && c.since > 0.16;
    return !resting || c.since < 0.3 || (!still() && (full || c.left > 0));
  });

  const set = () => {
    const c = st.current;
    const f = frameRef.current;
    if (!f || !c.w) return;
    const up = c.w < c.h;
    const low = c.h < 430;
    c.font = family(f, "--ts-fell");
    c.W = up ? Math.max(c.w * 1.5, Math.min(c.h * 0.92, c.w * 2)) : Math.min(c.w * 0.94, c.h * (low ? 1.5 : 1.5));
    const scale = c.W / BOX.w;
    c.ox = up ? c.w * 0.04 : (c.w - c.W) * (low ? 0.92 : 0.5);
    c.oy = up ? c.h * 0.18 : c.h * (low ? 0.02 : 0.055);
    c.R = up ? Math.min(c.w * 0.27, c.h * 0.17) : clamp(Math.min(c.w * 0.1, c.h * 0.185), 62, 190);
    const m = document.createElement("canvas").getContext("2d")!;
    m.font = `100px ${c.font}`;
    const seen = new Map<string, number>();
    const wide = (ch: string) => {
      if (!seen.has(ch)) seen.set(ch, m.measureText(ch).width / 100 + 0.012);
      return seen.get(ch)!;
    };
    // Rows as fine as the screen can carry.
    const rows = Math.round(clamp((c.W * 0.258) / 7.6, 19, 46));
    c.zoom = clamp(21 / ((c.W * 0.258) / rows), 1.9, 3.1);
    c.let = setWhale(TEXT, RUN, wide, scale, rows, 3);
    const L = c.let;
    const base = (c.base ??= document.createElement("canvas"));
    base.width = Math.ceil((c.W + 40) * c.k);
    base.height = Math.ceil((scale * BOX.h + 40) * c.k);
    const g = base.getContext("2d")!;
    g.font = `20px ${c.font}`;
    g.fillStyle = INK;
    for (let i = 0; i < L.n; i++) {
      const q = (L.s[i] / 20) * c.k;
      const cs = Math.cos(L.a[i]) * q;
      const sn = Math.sin(L.a[i]) * q;
      g.globalAlpha = 0.3 + 0.7 * L.tone[i];
      g.setTransform(cs, sn, -sn, cs, (L.x[i] + 20) * c.k, (L.y[i] + 20) * c.k);
      g.fillText(L.ch[i], 0, 6);
      // Twice over on the back, to darken it.
      if (L.tone[i] > 0.86) g.fillText(L.ch[i], 0.7, 6);
    }
    g.globalAlpha = 1;
    g.setTransform(c.k, 0, 0, c.k, 20 * c.k, 20 * c.k);
    eye(g, EYE[0] * scale, EYE[1] * scale, scale);
    if (!c.placed) home();
    draw();
  };

  /** Where the glass waits: over the eye. */
  const home = () => {
    const c = st.current;
    c.placed = true;
    c.held = false;
    const scale = c.W / BOX.w;
    const x = c.w < c.h ? c.w * 0.4 : c.ox + 330 * scale;
    c.to = { x, y: c.oy + 268 * scale };
    c.x = { x: c.to.x, v: 0 };
    c.y = { x: c.to.y, v: 0 };
  };

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const cv = canvasRef.current;
    const f = frameRef.current;
    if (!cv || !f) return;
    c.w = w;
    c.h = h;
    c.k = dprFor(w, h, 3e6);
    c.placed = false;
    cv.width = Math.round(w * c.k);
    cv.height = Math.round(h * c.k);
    fontReady(f, "--ts-fell").then(() => {
      if (!frameRef.current) return;
      set();
      wake();
    });
  });

  const aim = (x: number, y: number) => {
    const c = st.current;
    if (c.t < c.mute) return;
    c.to = { x: clamp(x, c.R * 0.3, c.w - c.R * 0.3), y: clamp(y, c.R * 0.5, c.h - c.R * 0.4) };
    c.left = 16;
    c.held = false;
    if (still()) {
      c.x = { x: c.to.x, v: 0 };
      c.y = { x: c.to.y, v: 0 };
    }
    wake();
  };

  /** Take the glass to whoever's next. */
  const next = () => {
    const c = st.current;
    const L = c.let;
    if (!L) return;
    const who = (read + 1) % WROTE.length;
    // The biggest place they appear, so it can be read.
    let best = 0;
    let at = -1;
    for (let i = 0; i < L.n; i++) {
      if (L.of[i] % WROTE.length !== who || L.of[i] === c.run) continue;
      const mid = L.s[i] * (0.7 + L.tone[i] * 0.3) * (1 - Math.abs(L.x[i] / c.W - 0.42));
      if (mid > best) {
        best = mid;
        at = i;
      }
    }
    if (at < 0) return;
    // The camera moves with the glass, so work back from where it'll end up.
    let x = c.w / 2;
    for (let i = 0; i < 30; i++) {
      const spare = Math.max(0, c.W - c.w * 0.92);
      x = mix(x, c.ox - spare * clamp((x / c.w - 0.14) / 0.72) + L.x[at], 0.4);
    }
    aim(x, c.oy + L.y[at]);
  };

  useReset(playKey, () => {
    setBooked(false);
    st.current.left = 16;
    // The stand-in pointer starts off in a corner. Don't chase it there.
    st.current.mute = st.current.t + 1.4;
    home();
    wake();
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    const c = st.current;
    const at = (x: number, y: number): [number, number] => [x / c.w, y / c.h];
    await g.wait(1500);
    const up = c.w < c.h;
    const on = (u: number, v: number) => at(up ? c.w * u : c.ox + c.W * u, c.oy + (c.W / BOX.w) * BOX.h * v);
    const tour = up
      ? [[0.36, 0.54], [0.46, 0.34], [0.58, 0.44], [0.16, 0.46], [0.42, 0.6]]
      : [[0.3, 0.52], [0.45, 0.33], [0.63, 0.42], [0.89, 0.37], [0.38, 0.62]];
    for (const [u, v] of tour) {
      await g.move(on(u, v), 1300);
      await g.wait(1500);
    }
  });

  const w = WROTE[read];
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.wh)}
      style={{ background: SEA }}
      onPointerMove={(e) => {
        const f = frameRef.current;
        if (!f || (e.target as Element).closest("button")) return;
        const p = localPoint(f, e.clientX, e.clientY);
        // Hold it above a finger, not under it.
        aim(p.x, p.y - (e.pointerType === "touch" ? st.current.R * 0.95 : 0));
      }}
      onPointerDown={(e) => {
        const f = frameRef.current;
        if (!f || (e.target as Element).closest("button")) return;
        const p = localPoint(f, e.clientX, e.clientY);
        aim(p.x, p.y - (e.pointerType === "touch" ? st.current.R * 0.95 : 0));
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <header className={s.head}>
        <b>Marola Boat Trips</b>
        <p>Fourteen people went out on Thursday. This whale is what they wrote afterwards.</p>
      </header>
      <div className={s.foot}>
        <blockquote key={read} aria-live="polite">
          <p>{w.said}</p>
          <footer>{w.name}</footer>
        </blockquote>
        <div className={s.acts}>
          <button type="button" onClick={next}>
            Find me another
          </button>
          <button type="button" className={s.go} onClick={() => setBooked(true)}>
            {booked ? "Demo only" : "Saturday’s boat"}
          </button>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

function eye(g: CanvasRenderingContext2D, x: number, y: number, k: number) {
  g.fillStyle = INK;
  g.beginPath();
  g.ellipse(x, y, 6.4 * k, 5.2 * k, 0.2, 0, 7);
  g.fill();
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(x - 1.8 * k, y - 1.7 * k, 1.5 * k, 0, 7);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.3 * k;
  g.beginPath();
  g.arc(x, y + 1.5 * k, 9.6 * k, 3.7, 5.9);
  g.stroke();
}
