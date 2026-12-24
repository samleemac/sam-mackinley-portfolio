"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { dprFor, family, fontReady, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { drawIsland, onLand, PLACES } from "./island";
import s from "./round.module.css";

/* ------------------------------------------------------------------ */
/* C14. The round. Someone who comes to you has a round, and what you    */
/* want to know is when it passes your door. So it's a loop of elastic   */
/* round an island. Push your pin in and whichever day is nearest        */
/* stretches out to reach you, twangs if you change its mind, and says   */
/* the day, the hour and what the detour costs before asking for a       */
/* phone number.                                                        */
/* ------------------------------------------------------------------ */

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
/** Where each day's name floats, as if it were a sea. */
const SEAS = [
  { x: 236, y: 92, r: -0.5 },
  { x: 716, y: 74, r: 0.32 },
  { x: 938, y: 392, r: 1.5 },
  { x: 706, y: 690, r: -0.42 },
  { x: 214, y: 640, r: 0.62 },
];
const KM = 0.075;
const TUNING = 75;
const N = PLACES.length;
const next = (i: number) => (i + 1) % N;

type P = { x: number; y: number };
type Offer = { edge: number; day: number; extra: number; mins: number; when: string; clock: string; cost: number };
const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);

/** The next one of those that isn't today, a holiday, or the day after one. */
function dateOf(day: number) {
  const d = new Date();
  d.setDate(d.getDate() + ((day + 1 - d.getDay() + 7) % 7 || 7));
  const key = `${d.getMonth() + 1}/${d.getDate()}`;
  if (["12/24", "12/25", "12/26", "12/31", "1/1"].includes(key)) d.setDate(d.getDate() + 7);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long" });
}

/** Every way of fitting you in, cheapest detour first, one for each day. */
function offers(p: P): Offer[] {
  const all = PLACES.map((a, i) => {
    const b = PLACES[next(i)];
    const day = b.day;
    const extra = (dist(a, p) + dist(p, b) - dist(a, b)) * KM;
    // Two stops at most before you: an hour and a half each, and the drive.
    const first = PLACES.findIndex((q, k) => q.day === day && PLACES[(k - 1 + N) % N].day !== day);
    const before = (i + 1 - first + N) % N;
    const mins = 9 * 60 + before * 95 + Math.round((dist(a, p) * KM * 1.6) / 10) * 10 + 10;
    return { edge: i, day, extra, mins };
  }).sort((a, b) => a.extra - b.extra);
  const seen = new Set<number>();
  return all
    .filter((o) => !seen.has(o.day) && seen.add(o.day))
    .slice(0, 2)
    .map((o) => ({ ...o, when: dateOf(o.day), clock: `${Math.floor(o.mins / 60)}:${String(Math.floor((o.mins % 60) / 10) * 10).padStart(2, "0")}`, cost: o.extra < 6 ? 0 : Math.max(2, Math.round(o.extra * 0.6)) }));
}

export function RoundContactDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pinRef = useRef<HTMLButtonElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const [plan, setPlan] = useState<Offer[]>([]);
  const [wet, setWet] = useState(false);
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    view: { x: 0, y: 0, k: 1 },
    map: null as HTMLCanvasElement | null,
    pin: null as P | null,
    held: false,
    lift: { x: 0, v: 0 } as Spring,
    // One stretch of elastic between each pair of pegs: where it's hooked, and how it's humming.
    hook: PLACES.map(() => ({ x: { x: 0, v: 0 } as Spring, y: { x: 0, v: 0 } as Spring, q: 0, v: 0, pull: 0 })),
    edge: -1,
    day: -1,
    van: -1,
    type: "sans-serif",
    key: "",
    sent: false,
  });

  const mid = (i: number) => ({ x: (PLACES[i].x + PLACES[next(i)].x) / 2, y: (PLACES[i].y + PLACES[next(i)].y) / 2 });
  const px = (p: P) => {
    const v = st.current.view;
    return { x: (p.x - v.x) * v.k, y: (p.y - v.y) * v.k };
  };
  const home = () => {
    const c = st.current;
    const at = c.w < c.h ? { x: c.w * (c.w > 600 ? 0.07 : 0.1), y: c.h * (c.w > 600 ? 0.53 : c.h < 680 ? 0.45 : 0.44) } : { x: c.w * 0.352, y: c.h * 0.76 };
    return { x: at.x / c.view.k + c.view.x, y: at.y / c.view.k + c.view.y };
  };

  const placePin = () => {
    const c = st.current;
    const el = pinRef.current;
    if (!el) return;
    const p = px(c.pin ?? home());
    el.style.transform = `translate(${p.x.toFixed(1)}px, ${(p.y - Math.max(0, c.lift.x) * 26).toFixed(1)}px) rotate(${(c.lift.v * 0.6).toFixed(2)}deg)`;
    el.style.setProperty("--up", clamp(c.lift.x, 0, 1.2).toFixed(3));
  };

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w || !c.map) return;
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.drawImage(c.map, 0, 0, c.w, c.h);
    const z = c.view.k;
    const size = Math.max(13, 19 * z);
    // Seas.
    g.textAlign = "center";
    g.textBaseline = "middle";
    SEAS.forEach((q, i) => {
      const p = px(q);
      g.save();
      g.translate(p.x, p.y);
      g.rotate(q.r);
      g.font = `italic ${c.day === i ? 700 : 500} ${Math.max(17, 34 * z)}px ${c.type}`;
      if ("letterSpacing" in g) g.letterSpacing = `${(0.12 * 34 * z).toFixed(1)}px`;
      g.fillStyle = c.day === i ? "#ffffff" : "rgba(214, 238, 240, .62)";
      g.fillText(DAYS[i], 0, 0);
      g.restore();
    });
    // The elastic, shadow first.
    const line = (i: number) => {
      const a = px(PLACES[i]);
      const b = px(PLACES[next(i)]);
      const h = c.hook[i];
      const m = px({ x: h.x.x, y: h.y.x });
      g.beginPath();
      g.moveTo(a.x, a.y);
      for (const [p, q] of [[a, m], [m, b]]) {
        const dx = q.x - p.x;
        const dy = q.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        for (let n = 1; n <= 10; n++) {
          const u = n / 10;
          const off = h.q * Math.sin(Math.PI * u) * Math.min(1, d / 60);
          g.lineTo(p.x + dx * u - (dy / d) * off, p.y + dy * u + (dx / d) * off);
        }
      }
      return dist(a, b) / Math.max(1, dist(a, m) + dist(m, b));
    };
    g.lineJoin = g.lineCap = "round";
    for (const pass of [0, 1]) {
      PLACES.forEach((_, i) => {
        const on = PLACES[next(i)].day === c.day;
        g.save();
        if (!pass) g.translate(3 * z, 7 * z);
        const thin = line(i);
        g.lineWidth = Math.max(2, (on ? 8.5 : 5) * z * Math.pow(thin, 0.55));
        g.strokeStyle = pass ? (on ? "#ff5a2c" : "#fffdf4") : "rgba(6, 30, 44, .42)";
        g.stroke();
        if (pass && on) {
          g.lineWidth *= 0.26;
          g.strokeStyle = "#ffc3a8";
          g.translate(-0.9 * z, -1.4 * z);
          g.stroke();
        }
        g.restore();
      });
    }
    // Pegs and names.
    PLACES.forEach((q) => {
      const p = px(q);
      const on = q.day === c.day;
      g.fillStyle = "rgba(6, 30, 44, .45)";
      g.beginPath();
      g.arc(p.x + 2 * z, p.y + 5 * z, 9 * z, 0, 7);
      g.fill();
      g.fillStyle = on ? "#ff5a2c" : "#fffdf4";
      g.beginPath();
      g.arc(p.x, p.y, Math.max(5, 8.5 * z), 0, 7);
      g.fill();
      g.fillStyle = on ? "#fff" : "#0f4a66";
      g.beginPath();
      g.arc(p.x, p.y, Math.max(2, 3 * z), 0, 7);
      g.fill();
      g.font = `600 ${size}px ${c.type}`;
      g.textAlign = q.side === "l" ? "right" : q.side === "r" ? "left" : "center";
      const tx = p.x + (q.side === "l" ? -17 * z : q.side === "r" ? 17 * z : 0);
      const ty = p.y + (q.side === "t" ? -22 * z : q.side === "b" ? 24 * z : 0);
      g.lineWidth = 4;
      g.strokeStyle = "rgba(12, 62, 88, .7)";
      g.strokeText(q.name, tx, ty);
      g.fillStyle = "#fffdf4";
      g.fillText(q.name, tx, ty);
    });
    // The hole the pin's in, and the van on its way to it.
    if (c.pin && c.edge >= 0) {
      const p = px(c.pin);
      g.fillStyle = "rgba(6, 30, 44, .3)";
      g.beginPath();
      g.ellipse(p.x + 10 * z * (1 + c.lift.x), p.y + 5 * z, 13 * z, 6 * z, 0, 0, 7);
      g.fill();
    }
    if (c.van >= 0 && c.pin && c.edge >= 0) {
      const a = px(PLACES[c.edge]);
      const b = px(c.pin);
      const u = clamp(c.van);
      const e = u * u * (3 - 2 * u) * 0.88;
      const back = b.x < a.x;
      g.save();
      g.translate(a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e - Math.abs(Math.sin(u * 40)) * 1.5);
      g.scale((back ? -1 : 1) * Math.max(0.75, z), Math.max(0.75, z));
      g.fillStyle = "rgba(6, 30, 44, .4)";
      g.beginPath();
      g.ellipse(2, 13, 23, 5, 0, 0, 7);
      g.fill();
      g.fillStyle = "#fffdf4";
      g.beginPath();
      g.roundRect(-22, -15, 30, 25, 4);
      g.roundRect(4, -7, 18, 17, [3, 7, 3, 3]);
      g.fill();
      g.fillStyle = "#0f4a66";
      g.beginPath();
      g.roundRect(11, -4, 8, 6, 2);
      g.fill();
      // Keys down the side.
      for (let n = 0; n < 5; n++) g.fillRect(-18 + n * 4.6, -4, 2, 7);
      g.fillStyle = "#16232b";
      for (const x of [-13, 13]) {
        g.beginPath();
        g.arc(x, 11, 4.6, 0, 7);
        g.fill();
      }
      g.restore();
    }
    placePin();
  };

  const target = (i: number) => {
    const c = st.current;
    return i === c.edge && c.pin ? c.pin : mid(i);
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    let busy = c.held;
    c.hook.forEach((h, i) => {
      const to = target(i);
      const on = i === c.edge;
      // Tight while it's on your pin, loose and twangy when it's let go.
      spring(h.x, to.x, on ? 620 : 420, on ? 34 : 15, dt);
      spring(h.y, to.y, on ? 620 : 420, on ? 34 : 15, dt);
      const w = 2 * Math.PI * 9;
      const n = 6;
      for (let k = 0; k < n; k++) {
        h.v += (-w * w * h.q - 5.5 * h.v) * (dt / n);
        h.q += h.v * (dt / n);
      }
      if (!settled(h.x, to.x, 0.05) || !settled(h.y, to.y, 0.05) || Math.abs(h.q) > 0.1 || Math.abs(h.v) > 4) busy = true;
      else h.q = h.v = 0;
    });
    spring(c.lift, c.held ? 1 : 0, 420, 19, dt);
    if (!settled(c.lift, c.held ? 1 : 0, 0.003)) busy = true;
    if (c.van >= 0 && c.van < 1) {
      c.van = Math.min(1, c.van + dt / 2.6);
      busy = true;
    }
    draw();
    return busy;
  });

  const settle = () => {
    const c = st.current;
    c.hook.forEach((h, i) => {
      const to = target(i);
      h.x = { x: to.x, v: 0 };
      h.y = { x: to.y, v: 0 };
      h.q = h.v = 0;
    });
    c.lift = { x: 0, v: 0 };
    draw();
  };

  /** The pin's somewhere new: which day reaches it most easily? */
  const put = (p: P | null, force?: Offer) => {
    const c = st.current;
    c.pin = p;
    const dry = !!p && onLand(p.x, p.y);
    const list = p && dry ? offers(p) : [];
    const best = force ? [force, ...list.filter((o) => o.day !== force.day)].slice(0, 2) : list;
    const edge = best[0]?.edge ?? -1;
    if (edge !== c.edge) {
      if (c.edge >= 0) c.hook[c.edge].v += 420;
      if (edge >= 0) c.hook[edge].v += 260;
      c.edge = edge;
      c.day = best[0]?.day ?? -1;
    }
    const key = `${dry}${best.map((o) => o.day + o.clock + o.cost).join()}`;
    if (key !== c.key) {
      c.key = key;
      setPlan(best);
      setWet(!!p && !dry);
      setNote("");
    }
    if (still()) settle();
    else wake();
  };

  const measure = () => {
    const c = st.current;
    const f = frameRef.current;
    if (!c.w || !f) return;
    c.type = `${family(f, "--ct-ysabeau")}, sans-serif`;
    if (c.w < c.h) {
      const k = Math.min(c.w / 960, (c.h * (c.h < 680 ? 0.48 : 0.53)) / 690);
      c.view = { k, x: 521 - c.w / 2 / k, y: 24 };
    } else {
      const k = Math.min((c.h * 0.97) / 730, (c.w * 0.64) / 850);
      c.view = { k, x: 520 - (c.w * 0.675) / k, y: 378 - c.h / 2 / k };
    }
    c.map = drawIsland(c.w * c.k, c.h * c.k, { x: c.view.x, y: c.view.y, k: c.view.k * c.k });
    settle();
  };
  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    c.k = Math.min(dprFor(w, h), w < 700 ? 2 : 1.5);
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
    fontReady(f, "--ct-ysabeau", "600").then(() => window.setTimeout(() => on && later.current(), 30));
    return () => {
      on = false;
    };
  }, []);

  const reset = () => {
    const c = st.current;
    c.van = -1;
    c.sent = c.held = false;
    setSent(false);
    setPhone("");
    setNote("");
    put(null);
  };
  useReset(playKey, reset);

  const spot = (e: React.PointerEvent) => {
    const c = st.current;
    const f = frameRef.current;
    if (!f) return null;
    const p = localPoint(f, e.clientX, e.clientY);
    return { x: clamp(p.x, 0, c.w) / c.view.k + c.view.x, y: clamp(p.y, 0, c.h) / c.view.k + c.view.y };
  };
  const down = (e: React.PointerEvent) => {
    const c = st.current;
    if (c.sent || !(e.target as HTMLElement).closest("[data-map]")) return;
    // Press the pin or anywhere on the island: it comes to your finger.
    const p = spot(e);
    const onPin = (e.target as HTMLElement).closest("[data-pin]");
    if (!p || (!onPin && !onLand(p.x, p.y))) return;
    c.held = true;
    if (e.isTrusted) frameRef.current?.setPointerCapture(e.pointerId);
    if (!onPin) put(p);
    wake();
  };
  const move = (e: React.PointerEvent) => {
    if (st.current.held) put(spot(e));
  };
  const up = () => {
    const c = st.current;
    if (!c.held) return;
    c.held = false;
    wake();
  };
  const nudge = (e: React.KeyboardEvent) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d || sent) return;
    e.preventDefault();
    const p = st.current.pin ?? { x: 515, y: 378 };
    const by = e.shiftKey ? 40 : 14;
    put({ x: p.x + d[0] * by, y: p.y + d[1] * by });
  };

  const send = () => {
    if (phone.replace(/\D/g, "").length < 9) {
      setNote(phone ? "That number’s a digit or two short." : "Una rings when she’s ten minutes away. What number?");
      phoneRef.current?.focus();
      return;
    }
    const c = st.current;
    setNote("");
    setSent(true);
    c.sent = true;
    c.van = still() ? 1 : 0;
    wake();
    draw();
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    const c = st.current;
    const at = (x: number, y: number): [number, number] => {
      const p = px({ x, y });
      return [p.x / c.w, p.y / c.h];
    };
    await g.wait(900);
    const h = home();
    await g.move(at(h.x, h.y - 20), 800);
    g.down();
    await g.move(at(330, 420), 1100);
    await g.wait(500);
    await g.move(at(470, 470), 900);
    await g.move(at(640, 470), 900);
    await g.wait(300);
    await g.move(at(640, 340), 800);
    await g.move(at(600, 262), 600);
    g.up();
    await g.wait(1500);
    await g.move(phoneRef.current, 800);
    for (const n of ["60", "600 5", "600 55", "600 555 0", "600 555 012"]) {
      setPhone(n);
      await g.wait(110);
    }
    await g.move(f.querySelector("[data-send]"), 500);
    await g.click();
    await g.wait(2600);
  });

  const [best, other] = plan;

  return (
    <div ref={frameRef} className={cx(t.frame, s.rd)} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <canvas ref={canvasRef} data-map aria-hidden="true" />
      <button ref={pinRef} type="button" data-map data-pin className={cx(s.pin, !best && !wet && s.idle)} aria-label="Your pin. Move it with the arrow keys." disabled={sent} onKeyDown={nudge}>
        <svg viewBox="0 0 40 60" aria-hidden="true">
          <path d="M20 26L20 58" stroke="#0a2433" strokeWidth="6" strokeLinecap="round" />
          <path d="M20 26L20 58" stroke="#eef3f4" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="20" cy="17" r="15" fill="#ff5a2c" />
          <circle cx="20" cy="17" r="15" fill="none" stroke="#b83510" strokeWidth="1.5" />
          <ellipse cx="14.5" cy="11" rx="5" ry="3.6" fill="#ffd3c0" transform="rotate(-32 14.5 11)" />
        </svg>
        <span>Drag me home</span>
      </button>

      <div className={s.panel}>
        <p className={s.brand}>
          <b>Afina</b> Una Rourke tunes pianos
        </p>
        <div className={s.talk}>
          {sent && best ? (
            <div aria-live="polite">
              <h3>Una’s got you down.</h3>
              <p>
                {DAYS[best.day]} {best.when}, about {best.clock}. She’ll ring {phone} when she’s ten minutes off. Move the photos off the lid.
              </p>
              <button type="button" className={s.soft} onClick={reset}>
                Start again
              </button>
            </div>
          ) : best ? (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <div aria-live="polite">
                <h3>
                  {DAYS[best.day]}, {best.clock}.
                </h3>
                <p>
                  {best.when}. You’re {best.extra < 1 ? "right on" : `${Math.round(best.extra)} km off`} her road, so it’s €{TUNING}
                  {best.cost ? `, and €${best.cost} for the diesel.` : " and nothing for the drive."}
                </p>
              </div>
              {other && (
                <button
                  type="button"
                  className={s.soft}
                  onClick={() => {
                    const p = st.current.pin;
                    if (p) put(p, other);
                  }}
                >
                  Or {DAYS[other.day]} at {other.clock}
                  {other.cost > best.cost ? `, €${other.cost - best.cost} more` : other.cost < best.cost ? `, €${best.cost - other.cost} less` : ""}
                </button>
              )}
              <label>
                Your phone
                <input ref={phoneRef} type="tel" autoComplete="tel" value={phone} aria-invalid={!!note} onChange={(e) => (setPhone(e.target.value), setNote(""))} />
              </label>
              <p className={s.note} role="alert">
                {note}
              </p>
              <button type="submit" data-send className={s.big}>
                Keep that time
              </button>
            </form>
          ) : (
            <>
              <h3>{wet ? "That’s the sea." : "Where’s the piano?"}</h3>
              <p aria-live="polite">{wet ? "She did one on a boat once. She won’t do another." : "Una goes round the island once a week. Put the pin on your house and see which day bends to reach you."}</p>
              <label>
                Or choose the nearest place
                <select
                  value=""
                  onChange={(e) => {
                    const q = PLACES.find((x) => x.name === e.target.value);
                    // Just inland of it: nobody lives on the pier.
                    if (q) put({ x: q.x + (515 - q.x) * 0.14, y: q.y + (378 - q.y) * 0.14 });
                  }}
                >
                  <option value="" disabled>
                    Eleven to choose from
                  </option>
                  {PLACES.map((q) => (
                    <option key={q.name}>{q.name}</option>
                  ))}
                </select>
              </label>
            </>
          )}
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
