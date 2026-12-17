"use client";

/* eslint-disable @next/next/no-img-element -- painted stills, sized by their boxes */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import s from "./season.module.css";

/* ------------------------------------------------------------------ */
/* A year at the winery. Four paintings of the same terraced vineyard, */
/* made with ElevenLabs image generation: one painted from a prompt,   */
/* the other three edited from it so nothing moves but the season.     */
/* Scrolling paints the next season over the last with a dry-brush    */
/* stroke, the weather changes with it (petals, warm dust, falling     */
/* leaves, snow, all quicker while you scroll), and the offer beside   */
/* it is what you can come and do in that season.                      */
/* ------------------------------------------------------------------ */

const m = (n: string) => `/studio/media/${n}.webp`;

type Kind = "petal" | "mote" | "leaf" | "snow";

const SEASONS: {
  id: string;
  name: string;
  gl: string;
  kind: Kind;
  title: string;
  text: string;
  when: string;
  price: string;
  cta: string;
  dark?: boolean;
}[] = [
  {
    id: "spring",
    name: "Spring",
    gl: "Primavera",
    kind: "petal",
    title: "Walk the terraces",
    text: "A slow walk down the stone terraces as the first leaves open, then a glass of last year's white on the balcony.",
    when: "Saturdays, 10:00",
    price: "€18",
    cta: "Book a spring walk",
  },
  {
    id: "summer",
    name: "Summer",
    gl: "Verán",
    kind: "mote",
    title: "Sunset tastings",
    text: "Five wines on the balcony while the sun drops behind the canyon. Bread, cheese and the river below.",
    when: "Thursday to Sunday, 20:30",
    price: "€28",
    cta: "Book a sunset tasting",
  },
  {
    id: "autumn",
    name: "Autumn",
    gl: "Outono",
    kind: "leaf",
    title: "Pick with us",
    text: "Join the harvest for a morning with a basket and a pair of shears, then sit down to lunch with the pickers.",
    when: "Mid September to October",
    price: "€35",
    cta: "Join the harvest",
  },
  {
    id: "winter",
    name: "Winter",
    gl: "Inverno",
    kind: "snow",
    title: "Fireside cellar",
    text: "Taste this year's wine straight from the barrel by the fire in the old stone cellar.",
    when: "Fridays and Saturdays, 18:00",
    price: "€22",
    cta: "Book the fireside cellar",
    dark: true,
  },
];

const N = SEASONS.length;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};

const subscribeMotion = (cb: () => void) => {
  const q = window.matchMedia("(prefers-reduced-motion: reduce)");
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
};
const getMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Where the scroll is, as a season: 0 is spring, 3 is winter. The paint
    stroke takes the middle of each step, so every season gets a pause. */
function seasonAt(p: number) {
  const f = p * (N - 1);
  const base = Math.min(N - 2, Math.floor(f));
  const tt = smooth((f - base - 0.18) / 0.64);
  return { base, tt };
}

type P = { k: Kind; x: number; y: number; vx: number; vy: number; r: number; a: number; va: number; life: number; hue: number; ph: number };

/** Weather drawn on a canvas over the painting. */
function useWeather(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  mix: React.RefObject<{ w: number[]; v: number }>,
  off: boolean,
) {
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || off) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();
    const ps: P[] = [];
    let first = true;
    const kinds: Kind[] = ["petal", "mote", "leaf", "snow"];
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);

    const spawn = (W: number, H: number, k: Kind, anywhere: boolean): P => {
      const r = k === "mote" ? 1.2 + Math.random() * 2.2 : k === "snow" ? 1.2 + Math.random() * 2.8 : 3.5 + Math.random() * 4;
      const x = Math.random() * W * 1.2 - W * 0.1;
      const y = anywhere ? Math.random() * H : k === "mote" ? H + 10 : -12;
      return {
        k,
        x,
        y,
        r: r * Math.max(0.8, Math.min(1.5, W / 900)),
        vx: k === "petal" ? 18 + Math.random() * 22 : k === "leaf" ? 8 + Math.random() * 18 : (Math.random() - 0.5) * 8,
        vy: k === "mote" ? -(6 + Math.random() * 10) : k === "snow" ? 18 + Math.random() * 26 : 22 + Math.random() * 26,
        a: Math.random() * Math.PI * 2,
        va: (Math.random() - 0.5) * (k === "leaf" ? 4 : 2),
        life: 0,
        hue: Math.random(),
        ph: Math.random() * Math.PI * 2,
      };
    };

    const draw = (p: P, fade: number) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      if (p.k === "petal") {
        ctx.globalAlpha = 0.85 * fade;
        ctx.fillStyle = p.hue < 0.5 ? "#f6c6cf" : "#fbdde2";
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.k === "leaf") {
        ctx.globalAlpha = 0.9 * fade;
        ctx.fillStyle = ["#b8462a", "#d9782c", "#c99a2e", "#8e3a24"][Math.floor(p.hue * 4)];
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.3, p.r * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(60,25,10,0.45)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-p.r * 1.2, 0);
        ctx.lineTo(p.r * 1.2, 0);
        ctx.stroke();
      } else if (p.k === "mote") {
        const tw = 0.55 + 0.45 * Math.sin(p.life * 3 + p.ph);
        ctx.globalAlpha = 0.75 * fade * tw;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.r * 3);
        g.addColorStop(0, "rgba(255,236,170,1)");
        g.addColorStop(1, "rgba(255,210,120,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, p.r * 3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.globalAlpha = 0.9 * fade;
        ctx.fillStyle = "#f7f8fb";
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = cv.clientWidth;
      const H = cv.clientHeight;
      const { w, v } = mix.current;
      // Scrolling stirs the air: everything moves faster for a moment.
      const gust = 1 + Math.min(4, Math.abs(v) * 0.004);
      const target = Math.round(Math.max(26, Math.min(70, (W * H) / 9000)));
      while (ps.length < target) {
        let r = Math.random();
        let k: Kind = kinds[0];
        for (let i = 0; i < 4; i++) {
          r -= w[i];
          if (r <= 0) {
            k = kinds[i];
            break;
          }
        }
        ps.push(spawn(W, H, k, first));
      }
      first = false;
      ctx.clearRect(0, 0, W, H);
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.life += dt;
        const sway = Math.sin(p.life * (p.k === "leaf" ? 1.6 : 1.1) + p.ph) * (p.k === "mote" ? 6 : 14);
        p.x += (p.vx + sway) * dt * gust;
        p.y += p.vy * dt * gust + (p.k === "mote" ? 0 : v * 0.002);
        p.a += p.va * dt * gust;
        // A particle of a season that has gone fades out.
        const keep = w[kinds.indexOf(p.k)];
        const fade = clamp(Math.min(p.life / 0.6, keep * 3));
        if (p.y > H + 20 || p.y < -30 || p.x > W + 30 || p.x < -40 || keep < 0.02) {
          ps.splice(i, 1);
          continue;
        }
        draw(p, fade);
      }
      mix.current.v *= 0.9;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [canvasRef, mix, off]);
}

export function SeasonHeroDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const stop = useRef<() => void>(() => {});
  const mix = useRef({ w: [1, 0, 0, 0], v: 0 });
  const [p, setP] = useState(0);
  const reduce = useSyncExternalStore(subscribeMotion, getMotion, () => false);

  useEffect(() => {
    const el = scRef.current;
    if (!el) return;
    let lastTop = el.scrollTop;
    const on = () => {
      const max = el.scrollHeight - el.clientHeight;
      const np = max > 0 ? el.scrollTop / max : 0;
      mix.current.v += (el.scrollTop - lastTop) * 6;
      lastTop = el.scrollTop;
      const { base, tt } = seasonAt(np);
      const w = [0, 0, 0, 0];
      w[base] = 1 - tt;
      w[base + 1] = tt;
      mix.current.w = w;
      setP(np);
    };
    el.addEventListener("scroll", on, { passive: true });
    const id = window.setTimeout(on, 0);
    return () => {
      el.removeEventListener("scroll", on);
      window.clearTimeout(id);
    };
  }, []);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      stop.current();
      const sc = scRef.current;
      if (sc) {
        sc.scrollTop = 0;
        sc.dispatchEvent(new Event("scroll"));
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);
  useEffect(() => () => stop.current(), []);

  useWeather(cvRef, mix, reduce);

  const goTo = (i: number) => {
    const sc = scRef.current;
    if (!sc) return;
    stop.current();
    stop.current = scrollToEased(sc, ((sc.scrollHeight - sc.clientHeight) * i) / (N - 1), 1400);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    const max = () => sc.scrollHeight - sc.clientHeight;
    await g.wait(1600);
    await g.move([0.5, 0.55], 700);
    for (let i = 1; i < N; i++) {
      stop.current = scrollToEased(sc, (max() * i) / (N - 1), 2200);
      await g.wait(3400);
    }
    const back = frameRef.current?.querySelector<HTMLElement>("[data-season='0']");
    if (back) {
      await g.move(back, 900);
      await g.click();
      await g.wait(2000);
    }
  });

  const { base, tt } = seasonAt(p);
  const at = tt < 0.5 ? base : base + 1;
  const S = SEASONS[at];
  // A slow push-in over the whole year, so the painting never sits still.
  const zoom = 1.02 + p * 0.06;

  return (
    <div ref={frameRef} className={cx(t.frame, s.sn, SEASONS[at].dark && s.dark)}>
      <div ref={scRef} className={cx(t.scroller, full && t.free)}>
        <div className={s.track}>
          <div className={s.stage}>
            <div className={s.paint} style={{ transform: `scale(${zoom})` }}>
              {[base, base + 1].map((i, k) => (
                <div
                  key={k}
                  className={cx(s.layer, k === 1 && s.next)}
                  style={k === 1 ? { WebkitMaskPosition: `${(1 - tt) * 100}% 0`, maskPosition: `${(1 - tt) * 100}% 0` } : undefined}
                >
                  {/* On tall screens the painting sits low and its own sky, softened, fills the top. */}
                  <img className={s.sky} src={m(`season-${SEASONS[i].id}`)} alt="" />
                  <img className={s.img} src={m(`season-${SEASONS[i].id}`)} alt="" />
                </div>
              ))}
            </div>
            <canvas ref={cvRef} className={s.weather} aria-hidden="true" />
            <div className={s.scrim} />

            <header className={s.bar}>
              <b>Adega Socalco</b>
              <span>Ribeira Sacra</span>
              <a className={s.barCta}>Visit</a>
            </header>

            <div className={s.copy}>
              <h3 className={s.headline}>
                A different visit
                <br />
                every season
              </h3>
              <div className={s.season} key={S.id} aria-live="polite">
                <p className={s.name}>
                  <em>{S.gl}</em>
                  <span>{S.name}</span>
                </p>
                <h4>{S.title}</h4>
                <p className={s.text}>{S.text}</p>
                <p className={s.meta}>
                  <span>{S.when}</span>
                  <b>{S.price}</b>
                </p>
                <a className={s.cta}>{S.cta}</a>
              </div>
            </div>

            <nav className={s.year} aria-label="Seasons">
              <span className={s.yearLine}>
                <i style={{ transform: `scaleX(${p})` }} />
              </span>
              {SEASONS.map((x, i) => (
                <button key={x.id} type="button" data-season={i} className={cx(i === at && s.on)} onClick={() => goTo(i)}>
                  {x.name}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
