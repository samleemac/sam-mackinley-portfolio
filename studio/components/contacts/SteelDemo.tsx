"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { dprFor, family, fontReady, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { bentTo, drawBar, makeBar, plaster, screw, shade, through, type Bar, type Pt } from "./steel";
import s from "./steel.module.css";

/* ------------------------------------------------------------------ */
/* C11. Draw it badly. Nobody can describe the hook they want, but      */
/* anyone can draw it. One line in pencil, and it's bent from a real    */
/* length of bar: hot where the fork is, straight where it hasn't got   */
/* to yet, black when it cools. Say how wide and the bar gets truly      */
/* thicker or thinner, and the price is worked out from the metal.      */
/* ------------------------------------------------------------------ */

const FISH: [number, number][] = [[94, 8], [84, 22], [66, 40], [42, 48], [18, 41], [4, 28], [18, 14], [42, 8], [66, 17], [84, 36], [94, 50], [88, 30], [93, 12]];
const SNAIL: [number, number][] = [
  ...Array.from({ length: 23 }, (_, i): [number, number] => {
    const a = Math.PI / 2 + (22 - i) * 0.66;
    const r = 2 + i * 0.98;
    return [Math.round((56 + Math.cos(a) * r) * 10) / 10, Math.round((29 + Math.sin(a) * r * 0.96) * 10) / 10];
  }),
  [68, 54], [84, 59], [98, 61], [86, 64], [56, 64], [28, 63], [16, 54], [13, 40], [10, 25], [2, 11],
];
const HOOK: [number, number][] = [[30, 4], [30, 24], [31, 44], [38, 58], [52, 60], [61, 50], [58, 40], [50, 40], [49, 47]];
const OURS = [
  { name: "A fish", pts: FISH, h: 56 },
  { name: "A snail", pts: SNAIL, h: 64 },
  { name: "A hook", pts: HOOK, h: 64 },
];
/** Round bar, a centimetre through. */
const BAR_CM = 1;

type Step = "blank" | "drawing" | "bending" | "done" | "sent";

export function SteelContactDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mailRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>("blank");
  const [wide, setWide] = useState(60);
  const [mail, setMail] = useState("");
  const [note, setNote] = useState("");
  const [facts, setFacts] = useState({ ratio: 5, bends: 1 });
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    wall: null as HTMLCanvasElement | null,
    raw: [] as Pt[],
    bar: null as Bar | null,
    ours: true,
    wide: 60,
    // How far along the bar the fork has got, and when it passed each point.
    done: 0,
    when: new Float32Array(0),
    now: 0,
    thick: { x: 8, v: 0 } as Spring,
    off: { x: 1, v: 0 } as Spring,
    lx: { x: 0.3, v: 0 } as Spring,
    ly: { x: 0, v: 0 } as Spring,
    to: { x: 0.3, y: 0 },
    bits: [] as { x: number; y: number; vx: number; vy: number; a: number }[],
    pen: false,
    type: "serif",
    rule: { x: 0, v: 0 } as Spring,
  });

  /** Our own drawings, set in the space the visitor would draw in. */
  const place = (pts: [number, number][], tall: number) => {
    const c = st.current;
    const up = c.w < c.h;
    const box = up ? { x: 0.12, y: 0.07, w: 0.76, h: c.h < 680 ? 0.34 : 0.36 } : { x: 0.42, y: 0.17, w: 0.5, h: 0.6 };
    const k = Math.min((box.w * c.w) / 100, (box.h * c.h) / tall);
    const ox = box.x * c.w + (box.w * c.w - 100 * k) / 2;
    const oy = box.y * c.h + (box.h * c.h - tall * k) / 2;
    return through(pts).map((q) => ({ x: ox + q.x * k, y: oy + q.y * k }));
  };

  const thickFor = () => {
    const c = st.current;
    return c.bar ? clamp((BAR_CM / c.wide) * c.bar.w, 4, 26) : 8;
  };

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w || !c.wall) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.drawImage(c.wall, 0, 0, c.w, c.h);
    // A lamp somewhere up there. It goes where the pointer goes.
    const lx = c.lx.x * c.w;
    const ly = c.ly.x * c.h;
    const big = Math.max(c.w, c.h);
    const lit = g.createRadialGradient(lx, ly, 0, lx, ly, big * 1.1);
    lit.addColorStop(0, "rgba(255, 255, 255, .55)");
    lit.addColorStop(0.4, "rgba(255, 255, 255, .08)");
    lit.addColorStop(1, "rgba(44, 58, 72, .34)");
    g.fillStyle = lit;
    g.fillRect(0, 0, c.w, c.h);

    if (c.pen && c.raw.length > 1) {
      g.lineJoin = g.lineCap = "round";
      for (const [o, a, w] of [[0, 0.75, 2.6], [0.8, 0.35, 1.4], [-0.7, 0.3, 1.2]]) {
        g.strokeStyle = `rgba(52, 56, 62, ${a})`;
        g.lineWidth = w;
        g.beginPath();
        c.raw.forEach((q, i) => (i ? g.lineTo(q.x + o, q.y - o) : g.moveTo(q.x + o, q.y - o)));
        g.stroke();
      }
    }
    const bar = c.bar;
    if (!bar || c.pen) return;
    const n = bar.p.length - 1;
    const p = bentTo(bar, c.done);
    const thick = c.thick.x;
    if (c.done < n) {
      // The pencil line it's following.
      g.strokeStyle = "rgba(52, 56, 62, .4)";
      g.lineWidth = 1.6;
      g.beginPath();
      bar.p.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
      g.stroke();
    }
    const mx = bar.x + bar.w / 2 - lx;
    const my = bar.y + bar.h / 2 - ly;
    const d = Math.hypot(mx, my) || 1;
    const off = c.off.x;
    const reach = thick * 0.9 + 12 + off * 46;
    shade(g, p, thick, (mx / d) * reach, (my / d) * reach + 4, 5 + off * 24, c.k, 0.5 - off * 0.18);
    shade(g, p, thick * 0.9, (mx / d) * reach * 0.45, (my / d) * reach * 0.45 + 2, 14 + off * 20, c.k, 0.26);
    const heat = (i: number) => {
      const w = c.when[i];
      if (w > 0) return Math.max(0, 0.98 * Math.exp(-(c.now - w) * 1.15) - 0.05);
      const ahead = i - c.done;
      return c.done < n && ahead >= 0 ? 0.95 * Math.exp(-ahead / 9) : 0;
    };
    if (c.done < n) {
      const at = bar.p[Math.min(n, Math.floor(c.done))];
      const fire = g.createRadialGradient(at.x, at.y, 0, at.x, at.y, 170);
      fire.addColorStop(0, "rgba(255, 150, 50, .5)");
      fire.addColorStop(1, "rgba(255, 130, 40, 0)");
      g.fillStyle = fire;
      g.fillRect(at.x - 170, at.y - 170, 340, 340);
    }
    drawBar(g, p, thick, heat);
    if (c.done >= n && off < 0.5) for (const f of [0.012, 0.42, 0.8]) screw(g, bar.p[Math.round(n * f)], thick * 0.8 + 1.5);
    for (const b of c.bits) {
      g.strokeStyle = `rgba(255, ${Math.round(210 - b.a * 160)}, ${Math.round(120 - b.a * 110)}, ${1 - b.a})`;
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(b.x, b.y);
      g.lineTo(b.x - b.vx * 0.02, b.y - b.vy * 0.02);
      g.stroke();
    }

    // Measured up, the way it would be on the shop drawing.
    const r = c.rule.x;
    if (r > 0.01) {
      const tall = Math.round((bar.h / bar.w) * c.wide);
      const gap = Math.max(22, thick * 1.5 + 18);
      const by = bar.y + bar.h + gap;
      const rx = bar.x + bar.w + gap;
      g.save();
      g.globalAlpha = clamp(r);
      g.strokeStyle = "#3a4149";
      g.fillStyle = "#24292e";
      g.lineWidth = 1;
      const half = (bar.w / 2) * r;
      const mid = bar.x + bar.w / 2;
      const size = Math.max(16, c.w * 0.0135);
      g.font = `600 ${size}px ${c.type}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      const line = (x1: number, y1: number, x2: number, y2: number) => {
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.stroke();
      };
      const wt = g.measureText(`${c.wide} cm`).width / 2 + 9;
      line(mid - half, by, mid - Math.min(half, wt), by);
      line(mid + Math.min(half, wt), by, mid + half, by);
      line(mid - half, by - 7, mid - half, by + 7);
      line(mid + half, by - 7, mid + half, by + 7);
      g.fillText(`${c.wide} cm`, mid, by + 1);
      if (rx + 14 < c.w) {
        const vh = (bar.h / 2) * r;
        const vm = bar.y + bar.h / 2;
        line(rx, vm - vh, rx, vm - Math.min(vh, size));
        line(rx, vm + Math.min(vh, size), rx, vm + vh);
        line(rx - 7, vm - vh, rx + 7, vm - vh);
        line(rx - 7, vm + vh, rx + 7, vm + vh);
        g.fillText(`${tall}`, rx, vm + 1);
      }
      g.restore();
    }
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    c.now += dt;
    spring(c.lx, c.to.x, 28, 11, dt);
    spring(c.ly, c.to.y, 28, 11, dt);
    const bar = c.bar;
    let busy = c.pen || !settled(c.lx, c.to.x) || !settled(c.ly, c.to.y);
    if (bar && !c.pen) {
      const n = bar.p.length - 1;
      const bending = c.done < n;
      if (bending) {
        // Quick through the straights, slower round the bends, like anyone would be.
        const i = Math.floor(c.done);
        const a = bar.dir[Math.max(0, i - 4)];
        const b = bar.dir[Math.min(n, i + 6)];
        const tight = Math.abs(a.x * b.y - a.y * b.x);
        const was = i;
        c.done = Math.min(n, c.done + dt * (n / 3.1) * (1.75 - Math.min(1.15, tight * 1.7)));
        for (let j = was; j <= c.done; j++) if (!c.when[j]) c.when[j] = c.now;
        const at = bar.p[Math.min(n, Math.floor(c.done))];
        if (Math.random() < 0.5) c.bits.push({ x: at.x, y: at.y, vx: (Math.random() - 0.5) * 260, vy: -60 - Math.random() * 190, a: 0 });
        if (c.done >= n) setStep("done");
      }
      spring(c.off, bending ? 1 : 0, bending ? 60 : 210, bending ? 14 : 15, dt);
      spring(c.thick, thickFor(), 130, 15, dt);
      spring(c.rule, bending || c.ours ? 0 : 1, 70, 15, dt);
      c.bits = c.bits.map((b) => ({ x: b.x + b.vx * dt, y: b.y + b.vy * dt, vx: b.vx, vy: b.vy + 620 * dt, a: b.a + dt * 1.7 })).filter((b) => b.a < 1);
      busy ||= bending || c.now - (c.when[n] || -9) < 4 || c.bits.length > 0 || !settled(c.off, 0, 0.004) || !settled(c.thick, thickFor(), 0.02) || !settled(c.rule, c.ours ? 0 : 1);
    }
    draw();
    return busy;
  });

  const finish = () => {
    const c = st.current;
    if (!c.bar) return;
    c.done = c.bar.p.length - 1;
    c.off = { x: 0, v: 0 };
    c.thick = { x: thickFor(), v: 0 };
    c.rule = { x: c.ours ? 0 : 1, v: 0 };
    draw();
  };

  const forge = (raw: Pt[], pen: boolean) => {
    const c = st.current;
    const bar = makeBar(raw);
    c.pen = false;
    if (!bar || Math.max(bar.w, bar.h) < 60) {
      c.bar = null;
      setStep("blank");
      setNote(pen ? "Bigger than that. Keep the button down and take your time." : "");
      wake();
      return;
    }
    setNote("");
    c.bar = bar;
    c.ours = false;
    c.when = new Float32Array(bar.p.length);
    c.done = 0;
    c.rule = { x: 0, v: 0 };
    c.off = { x: 0.2, v: 0 };
    c.thick = { x: thickFor(), v: 0 };
    setFacts({ ratio: bar.len / bar.w, bends: bar.bends });
    if (still()) {
      finish();
      setStep("done");
      return;
    }
    setStep("bending");
    wake();
  };

  const clear = () => {
    const c = st.current;
    c.bar = null;
    c.raw = [];
    c.bits = [];
    setStep("blank");
    wake();
  };

  const down = (e: React.PointerEvent) => {
    const c = st.current;
    const f = frameRef.current;
    if (!f || step === "sent" || step === "bending") return;
    c.raw = [localPoint(f, e.clientX, e.clientY)];
    c.pen = true;
    c.bar = null;
    if (e.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
    setStep("drawing");
    setNote("");
    wake();
  };
  const move = (e: React.PointerEvent) => {
    const c = st.current;
    const f = frameRef.current;
    if (!f) return;
    const p = localPoint(f, e.clientX, e.clientY);
    if (!c.pen) {
      if (e.pointerType !== "touch" && !still()) {
        c.to = { x: 1 - p.x / c.w, y: 0.6 - p.y / c.h };
        wake();
      }
      return;
    }
    const last = c.raw[c.raw.length - 1];
    if (Math.hypot(p.x - last.x, p.y - last.y) > 2) c.raw.push(p);
  };
  const up = () => {
    const c = st.current;
    if (c.pen) forge(c.raw, true);
  };

  const measure = () => {
    const c = st.current;
    const f = frameRef.current;
    if (!c.w || !f) return;
    c.type = `${family(f, "--ct-grenze")}, serif`;
    c.wall = plaster(c.w, c.h);
    if (c.ours) {
      c.bar = makeBar(place(FISH, 56));
      c.when = new Float32Array(c.bar?.p.length ?? 0);
      finish();
    }
    draw();
  };
  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    // Turned the phone round: the drawing goes with it, rather than being lost.
    if (c.bar && !c.ours && c.w) {
      const k = Math.min(w / c.w, h / c.h);
      const moved = makeBar(c.bar.p.map((q) => ({ x: w / 2 + (q.x - c.w / 2) * k, y: q.y * (h / c.h) })));
      if (moved) {
        c.bar = moved;
        c.when = new Float32Array(moved.p.length);
        c.done = moved.p.length - 1;
      }
    }
    c.w = w;
    c.h = h;
    c.k = dprFor(w, h);
    const cv = canvasRef.current;
    if (cv) {
      cv.width = Math.round(w * c.k);
      cv.height = Math.round(h * c.k);
    }
    measure();
  });
  const later = useRef(measure);
  useEffect(() => {
    later.current = measure;
  });
  useEffect(() => {
    const f = frameRef.current;
    if (!f) return;
    let on = true;
    fontReady(f, "--ct-grenze", "600").then(() => window.setTimeout(() => on && later.current(), 30));
    return () => {
      on = false;
    };
  }, []);

  useReset(playKey, () => {
    const c = st.current;
    c.ours = true;
    c.pen = false;
    c.bits = [];
    c.wide = 60;
    c.to = { x: 0.3, y: 0 };
    setWide(60);
    setMail("");
    setNote("");
    setStep("blank");
    measure();
  });

  const size = (v: number) => {
    st.current.wide = v;
    setWide(v);
    wake();
  };

  const metres = (facts.ratio * wide) / 100;
  const price = Math.round((45 + metres * 26 + facts.bends * 5) / 5) * 5;

  const send = () => {
    if (!/^\S+@\S+\.\S+$/.test(mail)) {
      setNote(mail ? "That email’s missing a piece." : "Brais needs somewhere to send the price.");
      mailRef.current?.focus();
      return;
    }
    setNote("");
    setStep("sent");
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    const c = st.current;
    await g.wait(1100);
    const pts = place(SNAIL, 64).filter((_, i) => i % 6 === 0);
    await g.move([pts[0].x / c.w, pts[0].y / c.h], 800);
    g.down();
    for (const q of pts) await g.move([q.x / c.w, q.y / c.h], 14);
    g.up();
    await g.wait(5000);
    const slide = f.querySelector<HTMLInputElement>("[data-size]");
    await g.move(slide, 700);
    for (const v of [64, 72, 82, 94, 106, 116, 120]) {
      size(v);
      await g.wait(90);
    }
    await g.wait(900);
    await g.move(mailRef.current, 500);
    for (const n of ["uxia", "uxia@", "uxia@casa", "uxia@casanova", "uxia@casanova.gal"]) {
      setMail(n);
      await g.wait(110);
    }
    await g.move(f.querySelector("[data-send]"), 500);
    await g.click();
    await g.wait(1500);
  });

  const made = step === "done" || step === "sent";

  return (
    <div ref={frameRef} className={cx(t.frame, s.st)} onPointerMove={move}>
      <canvas ref={canvasRef} aria-hidden="true" onPointerDown={down} onPointerUp={up} onPointerCancel={up} />
      <div className={cx(s.panel, step === "drawing" && s.quiet, made && s.made)}>
        <p className={s.brand}>
          <b>Forxa</b> Brais &amp; daughter, smiths
        </p>
        {!made ? (
          <div className={s.talk}>
            <h3>Draw it badly.</h3>
            <p>One line, straight on the wall. We’ll bend it in steel exactly as it came out, wobbles and all.</p>
            <div className={s.ours} role="group" aria-label="Or start with one of ours">
              <span>Or have one of ours:</span>
              {OURS.map((o) => (
                <button key={o.name} type="button" disabled={step === "bending"} onClick={() => forge(place(o.pts, o.h), false)}>
                  {o.name}
                </button>
              ))}
            </div>
            <p className={s.note} role="status">
              {note || (step === "bending" ? "Mind your fingers." : "")}
            </p>
          </div>
        ) : step === "done" ? (
          <form
            className={s.talk}
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <h3>About €{price}.</h3>
            <p>
              That’s {metres.toFixed(1)} metres of round bar and {facts.bends} {facts.bends === 1 ? "bend" : "bends"}, waxed black, with fixings.
            </p>
            <label className={s.size}>
              <span>
                How wide? <b>{wide} cm</b>
              </span>
              <input data-size type="range" min={20} max={160} step={2} value={wide} onChange={(e) => size(+e.target.value)} />
            </label>
            <label className={s.mail}>
              Your email
              <input ref={mailRef} type="email" autoComplete="email" value={mail} aria-invalid={!!note} onChange={(e) => (setMail(e.target.value), setNote(""))} />
            </label>
            <p className={s.note} role="alert">
              {note}
            </p>
            <div className={s.acts}>
              <button type="submit" data-send>
                Send it to the forge
              </button>
              <button type="button" className={s.soft} onClick={clear}>
                Draw it again
              </button>
            </div>
          </form>
        ) : (
          <div className={s.talk} aria-live="polite">
            <h3>It’s on the bench.</h3>
            <p>Brais will email {mail} a firm price by ten tomorrow. Say yes and it’s hot by the end of the week. Nothing to pay until you’ve seen it.</p>
            <button type="button" className={s.soft} onClick={clear}>
              Draw another
            </button>
          </div>
        )}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
