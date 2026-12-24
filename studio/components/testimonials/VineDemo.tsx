"use client";

import { useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { dprFor, mix, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { GRAPES, grow, leafSprites, shade, type Branch, type P2 } from "./vine";
import s from "./vine.module.css";

/* ------------------------------------------------------------------ */
/* T13. The grapevine. A plumber who's never advertised, and everyone    */
/* who's told anyone about him, grown as the plant it's named after.     */
/* Press a bunch and the word travels up from the root to that person,   */
/* with what was actually said to them. Nobody here is talking to you,   */
/* they're talking to each other, which is why you'd believe them.       */
/* ------------------------------------------------------------------ */

type Who = { name: string; from: number; rel: string; said: string; wide: P2; tall: P2 };
const PEOPLE: Who[] = [
  { name: "Pilar", from: -1, rel: "", said: "I found him in the phone book in 2011. He came out on a Sunday and wouldn’t take extra for it.", wide: [0.455, 0.66], tall: [0.15, 0.835] },
  { name: "Xoán", from: 0, rel: "her neighbour", said: "He turns up. No, that’s it. That’s the whole thing. He turns up.", wide: [0.545, 0.37], tall: [0.17, 0.645] },
  { name: "Sole", from: 0, rel: "her sister", said: "He takes his shoes off at the door. You don’t even have to ask.", wide: [0.61, 0.7], tall: [0.44, 0.835] },
  { name: "Evaristo", from: 1, rel: "his old boss", said: "He mended the old part and charged me for mending the old part.", wide: [0.655, 0.14], tall: [0.2, 0.455] },
  { name: "Carme", from: 1, rel: "a friend from the bar", said: "He looked at it and told me I didn’t need him. I bought him lunch.", wide: [0.7, 0.42], tall: [0.45, 0.655] },
  { name: "Nel", from: 2, rel: "her son", said: "It’s the one with the socks. Ring the one with the socks.", wide: [0.705, 0.8], tall: [0.7, 0.88] },
  { name: "Rosalía", from: 2, rel: "her dentist", said: "I left a message and he rang back. A plumber. He rang back.", wide: [0.78, 0.63], tall: [0.75, 0.74] },
  { name: "Father Amaro", from: 3, rel: "the priest", said: "He’ll do your boiler, Father, and he won’t swear in front of it.", wide: [0.815, 0.115], tall: [0.53, 0.46] },
  { name: "Tere", from: 4, rel: "the woman upstairs", said: "My ceiling’s been dry for four years. Some nights I just look at it.", wide: [0.845, 0.36], tall: [0.71, 0.6] },
  { name: "Ibai", from: 6, rel: "a patient", said: "I couldn’t answer, she had both hands in my mouth. But I took the number.", wide: [0.895, 0.7], tall: [0.9, 0.665] },
  { name: "Uxía", from: 8, rel: "her daughter", said: "Mum, just ring Ramiro. You’ve got a photo of your ceiling on your phone.", wide: [0.955, 0.24], tall: [0.84, 0.465] },
];
const PARENT = PEOPLE.map((p) => p.from);
/** How many generations down, so the vine reaches them in order. */
const DEEP = PEOPLE.map((_, i) => {
  let d = 0;
  for (let k = i; k > 0; k = PARENT[k]) d++;
  return d;
});
const lineage = (i: number) => {
  const out = [i];
  while (PARENT[out[0]] >= 0) out.unshift(PARENT[out[0]]);
  return out;
};
const WALL = "#f6c445";
const SHADOW = "#d79a22";
const START = 0.35;
const EACH = 0.62;

export function VineDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [who, setWho] = useState(-1);
  const [asked, setAsked] = useState(false);
  const [grown, setGrown] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    u: 1,
    t: 0,
    pick: -1,
    /** How far the word has got along the way to whoever's picked. */
    word: 0,
    lit: PEOPLE.map(() => 0),
    vine: [] as Branch[],
    sprites: [] as HTMLCanvasElement[],
    shades: [] as HTMLCanvasElement[],
    size: 0,
    sway: [] as Spring[][],
    swing: PEOPLE.map(() => ({ x: 0, v: 0 }) as Spring),
    last: null as null | { x: number; y: number },
  });

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.vine.length) return;
    const { u } = c;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    const path = c.pick >= 0 ? lineage(c.pick) : [];
    const dim = Math.max(0, ...c.lit);
    const far = (i: number) => clamp((c.t - START - DEEP[i] * EACH) / (EACH * 1.15));
    const faded = (i: number) => mix(1, 0.3 + 0.7 * c.lit[i], dim);

    // Wires first, so there's something to climb.
    g.strokeStyle = "rgb(110 70 10 / 0.35)";
    g.lineWidth = 1.4;
    const up = c.w < c.h;
    for (const y of up ? [0.4, 0.56, 0.72, 0.88] : [0.14, 0.4, 0.66, 0.9]) {
      g.beginPath();
      g.moveTo(up ? 0 : c.w * 0.41, y * c.h);
      g.lineTo(c.w, y * c.h);
      g.stroke();
    }

    const limb = (b: Branch, to: number, ox: number, oy: number, fat = 1) => {
      const n = b.pts.length - 1;
      const end = to * n;
      // Drawn as a tapering strip.
      const L: P2[] = [];
      const R: P2[] = [];
      for (let k = 0; k <= Math.ceil(end); k++) {
        const v = Math.min(k, end);
        const i = Math.min(n - 1, Math.floor(v));
        const f = v - i;
        const x = mix(b.pts[i][0], b.pts[i + 1][0], f) + ox;
        const y = mix(b.pts[i][1], b.pts[i + 1][1], f) + oy;
        const d = Math.atan2(b.pts[i + 1][1] - b.pts[i][1], b.pts[i + 1][0] - b.pts[i][0]) + Math.PI / 2;
        const th = (mix(b.thick[0], b.thick[1], v / n) / 2) * fat * Math.min(1, 0.35 + (end - v) * 0.22) * (1 + 0.13 * Math.sin(k * 2.7 + b.to));
        L.push([x + Math.cos(d) * th, y + Math.sin(d) * th]);
        R.push([x - Math.cos(d) * th, y - Math.sin(d) * th]);
      }
      if (L.length < 2) return;
      g.beginPath();
      L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      R.reverse().forEach(([x, y]) => g.lineTo(x, y));
      g.fill();
    };
    const curls = (b: Branch, to: number, ox: number, oy: number) => {
      for (const q of b.curl) {
        const v = clamp((to - q.t) * 4);
        if (!v) continue;
        g.beginPath();
        for (let k = 0; k <= 30 * v; k++) {
          const a = q.a + q.flip * (k / 30) ** 1.6 * 9.5;
          const r = q.size * (k < 12 ? k / 6.5 : 1.85);
          const d = k < 12 ? 0 : (k - 12) / 18;
          const cx0 = Math.cos(q.a) * q.size * 1.9;
          const cy0 = Math.sin(q.a) * q.size * 1.9;
          const x = k < 12 ? Math.cos(q.a) * r : cx0 + (Math.cos(a) - Math.cos(q.a)) * q.size * 0.62 * (1 - d * 0.7);
          const y = k < 12 ? Math.sin(q.a) * r : cy0 + (Math.sin(a) - Math.sin(q.a)) * q.size * 0.62 * (1 - d * 0.7);
          if (k) g.lineTo(q.x + x + ox, q.y + y + oy);
          else g.moveTo(q.x + ox, q.y + oy);
        }
        g.stroke();
      }
    };
    const foliage = (i: number, b: Branch, to: number, set: HTMLCanvasElement[], ox: number, oy: number) => {
      b.leaves.forEach((l, k) => {
        const v = clamp((to - l.t) * 3.2);
        if (!v) return;
        // Leaves open past where they'll settle, then settle.
        const pop = v < 1 ? 1 - Math.cos(v * Math.PI * 0.5) * (1 - v) - (1 - v) * 0.35 + Math.sin(v * Math.PI) * 0.16 : 1;
        const im = set[l.kind];
        const z = (l.size / c.size) * Math.max(0, pop);
        const a = l.a + (c.sway[i][k]?.x ?? 0) + (1 - v) * 1.2;
        const cs = Math.cos(a) * z;
        const sn = Math.sin(a) * z;
        g.setTransform(cs * c.k, sn * c.k, -sn * c.k, cs * c.k, (l.x + ox) * c.k, (l.y + oy) * c.k);
        g.drawImage(im, -c.size * 0.72, -c.size, c.size * 2, c.size * 2);
      });
      g.setTransform(c.k, 0, 0, c.k, 0, 0);
    };
    const bunch = (i: number, ripe: number, shadow: boolean) => {
      const [x, y] = c.vine[i].pts[c.vine[i].pts.length - 1];
      const r = 6.4 * u * (i === c.pick ? 1.1 : 1);
      g.save();
      g.translate(x + (shadow ? 13 * u : 0), y + (shadow ? 15 * u : 0));
      g.rotate(c.swing[i].x);
      if (!shadow) {
        g.strokeStyle = "#6d7f2a";
        g.lineWidth = 2.6 * u;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, r * 4 * ripe);
        g.stroke();
      }
      GRAPES.forEach(([gx, gy, gr], k) => {
        const v = clamp(ripe * 1.7 - (k / GRAPES.length) * 0.7);
        if (!v) return;
        const X = gx * r * 1.55;
        const Y = gy * r * 1.62;
        const R = r * gr * v;
        g.fillStyle = shadow ? SHADOW : i === c.pick ? "#8a1f6d" : k % 3 ? "#4a1c5c" : "#5c2470";
        g.beginPath();
        g.arc(X, Y, R, 0, 7);
        g.fill();
        if (shadow) return;
        g.fillStyle = "rgb(20 4 30 / 0.28)";
        g.beginPath();
        g.arc(X + R * 0.18, Y + R * 0.22, R * 0.8, 0, 7);
        g.fill();
        g.fillStyle = "rgb(230 205 255 / 0.62)";
        g.beginPath();
        g.ellipse(X - R * 0.34, Y - R * 0.38, R * 0.26, R * 0.17, -0.7, 0, 7);
        g.fill();
      });
      g.restore();
    };
    const ripe = (i: number) => clamp((c.t - START - (DEEP[i] + 1.05) * EACH) / 0.8);

    // Everything's shadow on the wall, then everything.
    const [sx, sy] = [13 * u, 15 * u];
    g.fillStyle = SHADOW;
    g.strokeStyle = SHADOW;
    g.lineWidth = 2 * u;
    c.vine.forEach((b, i) => {
      limb(b, far(i), sx, sy);
      curls(b, far(i), sx, sy);
      foliage(i, b, far(i), c.shades, sx, sy);
      if (ripe(i)) bunch(i, ripe(i), true);
      g.fillStyle = SHADOW;
    });
    c.vine.forEach((b, i) => {
      g.globalAlpha = faded(i);
      g.strokeStyle = "#7f8f2f";
      g.lineWidth = 2 * u;
      curls(b, far(i), 0, 0);
      g.fillStyle = "#6a3f1d";
      limb(b, far(i), 0, 0);
      g.fillStyle = "rgb(255 200 120 / 0.24)";
      limb(b, far(i), -u * 0.9, -u * 1.1, 0.42);
    });
    c.vine.forEach((b, i) => {
      g.globalAlpha = faded(i);
      foliage(i, b, far(i), c.sprites, 0, 0);
    });
    // The word, on its way up from the root.
    g.globalAlpha = 1;
    path.forEach((i, n) => {
      const v = clamp(c.word - n);
      if (!v) return;
      g.fillStyle = "#b3127e";
      limb(c.vine[i], v, 0, 0, 0.72);
    });
    c.vine.forEach((_, i) => {
      if (!ripe(i)) return;
      g.globalAlpha = faded(i);
      bunch(i, ripe(i), false);
    });
    g.globalAlpha = 1;
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.vine.length) return false;
    const whole = START + 7 * EACH + 1;
    c.t = Math.min(whole, c.t + dt);
    if (c.t > START + 4.6 * EACH) setGrown(true);
    let busy = c.t < whole;
    const path = c.pick >= 0 ? lineage(c.pick) : [];
    if (path.length) {
      const was = c.word;
      c.word = Math.min(path.length, c.word + dt * 2.7);
      // Each bunch gets a nudge as the news goes through it.
      path.forEach((i, n) => {
        if (was < n + 1 && c.word >= n + 1) c.swing[i].v += i === c.pick ? 3.4 : 1.6;
      });
      busy = busy || c.word < path.length;
    }
    c.lit.forEach((v, i) => {
      const n = path.indexOf(i);
      const to = n >= 0 && c.word > n ? 1 : 0;
      const x = v + (to - v) * (1 - Math.exp(-dt * 7));
      c.lit[i] = Math.abs(x - to) < 0.004 ? to : x;
      busy = busy || c.lit[i] !== to;
    });
    for (const q of c.swing) {
      spring(q, 0, 60, 2.6, dt);
      busy = busy || Math.abs(q.v) > 0.02 || Math.abs(q.x) > 0.004;
    }
    for (const row of c.sway)
      for (const q of row) {
        if (!q.v && !q.x) continue;
        spring(q, 0, 74, 4.2, dt);
        if (Math.abs(q.v) < 0.02 && Math.abs(q.x) < 0.004) q.x = q.v = 0;
        else busy = true;
      }
    draw();
    return busy;
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const cv = canvasRef.current;
    if (!cv) return;
    c.w = w;
    c.h = h;
    c.k = dprFor(w, h);
    cv.width = Math.round(w * c.k);
    cv.height = Math.round(h * c.k);
    const up = w < h;
    c.u = up ? clamp(Math.min(w / 460, h / 900), 0.66, 1.7) : clamp(Math.min(w / 1300, h / 780), 0.5, 1.7);
    const at = PEOPLE.map((p): P2 => {
      const [x, y] = up ? p.tall : p.wide;
      return [x * w, y * h];
    });
    c.vine = grow(at, PARENT, up ? [w * 0.07, h * 1.03] : [w * 0.425, h * 1.03], c.u);
    c.size = Math.ceil(46 * c.u * c.k);
    c.sprites = leafSprites(c.size);
    c.shades = c.sprites.map((x) => shade(x, SHADOW));
    c.sway = c.vine.map((b) => b.leaves.map(() => ({ x: 0, v: 0 })));
    if (still()) {
      c.t = 99;
      window.setTimeout(() => setGrown(true), 0);
    }
    draw();
    wake();
  });

  const pick = (i: number) => {
    const c = st.current;
    c.pick = c.pick === i ? -1 : i;
    c.word = still() ? 9 : 0;
    if (still()) c.lit = PEOPLE.map((_, k) => (c.pick >= 0 && lineage(c.pick).includes(k) ? 1 : 0));
    setWho(c.pick);
    setAsked(false);
    draw();
    wake();
  };

  useReset(playKey, () => {
    const c = st.current;
    c.t = still() ? 99 : 0;
    c.pick = -1;
    c.lit = PEOPLE.map(() => 0);
    setWho(-1);
    setGrown(still());
    setAsked(false);
    wake();
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(4600);
    for (const [i, hold] of [[6, 3600], [8, 3600], [7, 3200]]) {
      await g.move(f.querySelector(`[data-who="${i}"]`), 900);
      await g.click();
      await g.wait(hold);
    }
  });

  const line = who >= 0 ? lineage(who) : [];
  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.vn)}
      style={{ background: WALL }}
      onPointerMove={(e) => {
        const c = st.current;
        const f = frameRef.current;
        if (!f || still()) return;
        const p = localPoint(f, e.clientX, e.clientY);
        const l = c.last ?? p;
        c.last = p;
        const push = clamp((p.x - l.x) * 0.022, -0.5, 0.5);
        if (Math.abs(push) < 0.02) return;
        const R = 78 * c.u;
        c.vine.forEach((b, i) => {
          b.leaves.forEach((q, k) => {
            const d = Math.hypot(q.x - p.x, q.y - p.y);
            if (d < R) c.sway[i][k].v += push * 9 * (1 - d / R);
          });
          const [x, y] = b.pts[b.pts.length - 1];
          const d = Math.hypot(x - p.x, y + 30 * c.u - p.y);
          if (d < R * 0.7) c.swing[i].v -= push * 1.5;
        });
        wake();
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className={s.words}>
        <p className={s.brand}>
          <b>Ramiro Pena</b> plumber
        </p>
        <div key={who} className={s.say} aria-live="polite">
          {who < 0 ? (
            <>
              <h3>He’s never paid for an advert.</h3>
              <p>Everyone he’s worked for since 2011 was told by the one before. Press someone to hear what they were told.</p>
            </>
          ) : (
            <>
              <blockquote>{PEOPLE[who].said}</blockquote>
              <p>
                {who === 0 ? (
                  <>
                    <b>Pilar</b> was the first.
                  </>
                ) : (
                  line.map((i, n) => (
                    <span key={i}>
                      {n === 1 && " told "}
                      {n > 1 && ", who told "}
                      {n > 0 && `${PEOPLE[i].rel} `}
                      <b>{PEOPLE[i].name}</b>
                    </span>
                  ))
                )}
                {who > 0 && "."}
              </p>
            </>
          )}
        </div>
        <button type="button" className={s.go} onClick={() => setAsked(true)}>
          {asked ? "Demo only" : "Ring Ramiro"}
        </button>
      </div>
      {PEOPLE.map((p, i) => (
        <button
          key={p.name}
          type="button"
          data-who={i}
          aria-pressed={who === i}
          className={cx(s.who, grown && s.up, who >= 0 && !line.includes(i) && s.off)}
          style={{ "--x": p.wide[0], "--y": p.wide[1], "--px": p.tall[0], "--py": p.tall[1], "--d": `${DEEP[i] * 60}ms` } as CSSProperties}
          onClick={() => pick(i)}
        >
          <span>{p.name}</span>
        </button>
      ))}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
