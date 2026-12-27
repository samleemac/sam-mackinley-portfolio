"use client";

import { useRef, useState } from "react";
import { clamp, ease, mix, set, src, useScroller } from "./scroll";
import { Chip, Next } from "./Shell";
import s from "./running.module.css";

// Lark: scrolling is running. The runner is twenty frames of one clean stride,
// cut out of a clip that was made from a Nano Banana photo. The wall goes past
// at exactly the speed her feet push it, so nothing slides.

const SIGNS = [
  { at: 0.17, text: "First mile", big: "lies." },
  { at: 0.36, text: "Second mile", big: "talks." },
  { at: 0.55, text: "Third mile", big: "sings." },
];
const PARTS = [
  { id: 0, name: "Upper", text: "One piece of knit. No seams where your little toe lives.", y: 0, open: -0.3, x: 0.047, w: 0.925, h: 583 / 1500 },
  { id: 1, name: "Plate", text: "Thin carbon, bent like a spoon. It tips you forwards.", y: 0.262, open: -0.02, x: 0.05, w: 0.9, h: 192 / 1500 },
  { id: 2, name: "Foam", text: "Thirty-six millimetres of soft. This is the bit you'll notice.", y: 0.285, open: 0.17, x: 0.0, w: 0.985, h: 277 / 1500 },
  { id: 3, name: "Grip", text: "For wet leaves, wet kerbs and the one drain cover.", y: 0.315, open: 0.33, x: 0.0, w: 0.995, h: 315 / 1500 },
];
const PLANS = {
  "5k": { weeks: 6, days: [20, 0, 25, 0, 30], line: "Six weeks. You'll walk some of it. Everybody does.", hill: [2, 4, 3, 5, 4, 6, 5, 7, 5, 8] },
  "10k": { weeks: 9, days: [30, 0, 40, 25, 60], line: "Nine weeks. Buy the good socks.", hill: [3, 5, 4, 7, 5, 8, 6, 9, 7, 11] },
  Half: { weeks: 14, days: [40, 35, 50, 0, 110], line: "Fourteen weeks. Tell your family now.", hill: [4, 7, 5, 9, 7, 12, 8, 14, 10, 16] },
};
const DAYS = ["Mon", "Tue", "Thu", "Fri", "Sun"];
const SIZES = [4, 5, 6, 7, 8, 9, 10, 11, 12];

export function Running() {
  const root = useRef<HTMLElement>(null);
  const [plan, setPlan] = useState<keyof typeof PLANS>("5k");
  const [size, setSize] = useState<number | null>(null);
  const [added, setAdded] = useState(false);

  useScroller(root, (sc, $) => {
    const pin = $("[data-run]");
    const cam = $("[data-cam]");
    const moor = $("[data-moor]");
    const day = $("[data-day]");
    const glow = $("[data-glow]");
    const hello = $("[data-hello]");
    const signs = [...pin.querySelectorAll<HTMLElement>("[data-sign]")];
    const clock = $("[data-clock]");
    const km = $("[data-km]");
    const pace = $("[data-pace]");
    const flood = $("[data-flood]");
    const hud = $("[data-hud]");
    const cv = $<HTMLCanvasElement>("canvas");
    const ctx = cv.getContext("2d")!;
    const small = window.innerWidth < 900;
    const load = (n: string) => {
      const im = new Image();
      im.onload = () => sc.wake();
      im.src = `/studio/media/lp/running/${n}${small ? "-s" : ""}.webp`;
      return im;
    };
    const girl = load("runner");
    const wall = load("wall");
    let gone = 0; // how far she's run, in screen pixels
    let push = 0; // how fast, eased
    let p = 0;
    let on = true;
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (on) sc.wake();
    });
    io.observe(pin);

    sc.pin(
      pin,
      (q) => {
        p = q;
        const light = ease(p, 0.05, 0.82);
        moor.style.transform = `translate3d(${-ease(p, -0.4, 1.4) * Math.max(0, moor.offsetWidth - sc.w)}px,0,0)`;
        day.style.opacity = String(light);
        glow.style.opacity = String(ease(p, 0.25, 0.85));
        glow.style.transform = `translate3d(0,${mix(24, -6, ease(p, 0.2, 0.9))}vh,0)`;
        const g = ease(p, 0.01, 0.09);
        hello.style.transform = `translate3d(${-g * 60}vw,0,0)`;
        hello.style.opacity = String(1 - g);
        hello.style.visibility = g > 0.99 ? "hidden" : "visible";
        signs.forEach((el, n) => {
          const x = (SIGNS[n].at - p) * 7.4 * sc.w;
          el.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
          el.style.visibility = Math.abs(x) > sc.w * 1.6 ? "hidden" : "visible";
        });
        const mins = mix(348, 391, p / 0.86);
        clock.textContent = `0${Math.floor(Math.min(391, mins) / 60)}:${String(Math.floor(Math.min(391, mins) % 60)).padStart(2, "0")}`;
        km.textContent = (Math.min(1, p / 0.86) * 7.2).toFixed(1);
        // At the end the camera drops to her shoe and its colour takes the screen.
        const z = ease(p, 0.86, 0.97);
        cam.style.transform = z ? `scale(${Math.exp(z * 2.1)})` : "none";
        flood.style.clipPath = `circle(${(ease(p, 0.9, 0.955) ** 1.6 * Math.hypot(sc.w, sc.h)).toFixed(1)}px at 50% ${footY(sc.h, sc.w) * 100}%)`;
        hud.style.opacity = String(1 - ease(p, 0.86, 0.9));
      },
      0,
    );

    sc.tick((dt) => {
      if (!on) return false;
      const d = Math.min(2, window.devicePixelRatio || 1);
      const w = sc.w;
      const h = pin.firstElementChild!.clientHeight;
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) {
        cv.width = Math.round(w * d);
        cv.height = Math.round(h * d);
      }
      const tall = girlH(h, w);
      const stride = tall * 1.5;
      // She never stands still: your scrolling only decides how fast.
      const want = sc.still ? 0 : 0.95 + clamp(Math.abs(sc.v) / 900, 0, 1.55);
      push += (want - push) * (1 - Math.exp(-dt * 5));
      gone += push * stride * 1.12 * dt * (sc.v < -40 ? -1 : 1);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const ground = h * GROUND(h, w);

      // The lane, then the wall standing at the back of it.
      const lane = ctx.createLinearGradient(0, ground - tall * 0.09, 0, h);
      const L = ease(p, 0.05, 0.82);
      const c = (a: number[], b: number[]) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], L))).join(" ")})`;
      lane.addColorStop(0, c([38, 40, 58], [120, 112, 112]));
      lane.addColorStop(1, c([14, 16, 30], [66, 62, 70]));
      ctx.fillStyle = lane;
      ctx.fillRect(0, ground - tall * 0.09, w, h);
      if (wall.naturalWidth) {
        const wh = tall * 0.92;
        const ww = (wall.naturalWidth / wall.naturalHeight) * wh;
        let x = -((gone * 0.86) % ww);
        if (x > 0) x -= ww;
        ctx.filter = "none";
        for (; x < w; x += ww - 2) ctx.drawImage(wall, x, ground - tall * 0.055 - wh, ww, wh);
        // Morning on the stones.
        if (L > 0.02) {
          ctx.globalCompositeOperation = "source-atop";
          ctx.fillStyle = `rgb(255 196 140 / ${0.2 * L})`;
          ctx.fillRect(0, 0, w, ground - tall * 0.09);
          ctx.globalCompositeOperation = "source-over";
        }
      }
      ctx.fillStyle = `rgb(255 255 255 / ${mix(0.2, 0.5, L)})`;
      const dash = tall * 0.9;
      let dx = -((gone * 1.3) % (dash * 2));
      if (dx > 0) dx -= dash * 2;
      const dy = mix(ground, h, 0.3);
      for (; dx < w; dx += dash * 2) {
        ctx.beginPath();
        ctx.moveTo(dx + 10, dy);
        ctx.lineTo(dx + dash, dy);
        ctx.lineTo(dx + dash - 12, dy + tall * 0.022);
        ctx.lineTo(dx - 4, dy + tall * 0.022);
        ctx.fill();
      }

      if (girl.naturalWidth) {
        const cw = girl.naturalWidth / 5;
        const ch = girl.naturalHeight / 4;
        const f = ((Math.floor((gone / stride) * 20) % 20) + 20) % 20;
        const gw = (tall * cw) / ch;
        ctx.save();
        ctx.fillStyle = `rgb(8 10 24 / ${mix(0.5, 0.34, L)})`;
        ctx.filter = "blur(6px)";
        ctx.beginPath();
        ctx.ellipse(w / 2, ground - tall * 0.008, tall * (0.2 + 0.05 * Math.sin((gone / stride) * Math.PI * 4)), tall * 0.02, 0, 0, 7);
        ctx.fill();
        ctx.restore();
        ctx.drawImage(girl, (f % 5) * cw, Math.floor(f / 5) * ch, cw, ch, w / 2 - gw * 0.5, ground - tall, gw, tall);
      }

      // Your pace, from your scrolling. A dawdle is 7:30, flat out is 2:50.
      const secs = mix(450, 170, clamp((push - 0.95) / 1.55));
      pace.textContent = `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, "0")}`;
      cam.style.setProperty("--w", String(Math.round(mix(74, 150, clamp((push - 0.95) / 1.4)))));
      return !sc.still;
    });

    const open = $("[data-open]");
    const parts = [...open.querySelectorAll<HTMLElement>("[data-part]")];
    const notes = [...open.querySelectorAll<HTMLElement>("[data-note]")];
    const whole = $("[data-whole]");
    const price = $("[data-price]");
    const title = $("[data-title]");
    sc.pin(
      open,
      (q) => {
        const out = ease(q, 0.16, 0.46) * (1 - ease(q, 0.74, 0.94));
        const bounce = Math.sin(clamp((q - 0.94) / 0.06) * Math.PI) * 0.02;
        const W = whole.offsetWidth;
        const swap = ease(out, 0, 0.05);
        whole.style.opacity = String(1 - swap);
        whole.style.transform = `scale(${1 + bounce}, ${1 - bounce * 2})`;
        parts.forEach((el, n) => {
          const k = PARTS[n];
          el.style.opacity = String(swap);
          el.style.transform = `translate3d(0,${(k.y + (k.open - 0.05) * out) * W}px,0) rotate(${(n - 1.5) * -1.4 * out}deg)`;
        });
        notes.forEach((el, n) => {
          const o = ease(q, 0.36 + n * 0.035, 0.46 + n * 0.035) * (1 - ease(q, 0.7, 0.77));
          el.style.opacity = String(o);
          el.style.setProperty("--o", String(o));
        });
        title.style.opacity = String(1 - ease(q, 0.16, 0.25));
        title.style.transform = `translate3d(0,${-60 * ease(q, 0.14, 0.27)}px,0)`;
        price.style.opacity = String(ease(q, 0.86, 0.94));
        price.style.transform = `translate3d(0,${(1 - ease(q, 0.86, 0.96)) * 40}px,0)`;
        price.inert = q < 0.85;
      },
      0.56,
    );

    const road = $("[data-road]");
    sc.pass($("[data-plan]"), (q) => road.style.setProperty("--draw", String(ease(q, 0.18, 0.62))), 1);
    return () => io.disconnect();
  });

  const cur = PLANS[plan];
  const total = cur.days.reduce((a, b) => a + b, 0);
  const most = Math.max(...cur.days);

  return (
    <main id="main" data-landing="running" ref={root} className={s.root}>
      <header className={s.bar}>
        <a href="#run" className={s.mark}>
          Lark
        </a>
        <nav aria-label="Lark">
          <a href="#shoe">The shoe</a>
          <a href="#plan">The plan</a>
        </nav>
      </header>

      <section className={s.run} data-run id="run" aria-label="A morning run">
        <div className={s.stage}>
          <div className={s.cam} data-cam>
            <div className={s.moor} data-moor>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src("running/moor")} srcSet={set("running/moor", 3400, 2000)} sizes="400vh" alt="Moorland before sunrise, mist in the valley and a few lights on" fetchPriority="high" />
            </div>
            <div className={s.day} data-day />
            <div className={s.glow} data-glow />
            {SIGNS.map((x) => (
              <p key={x.big} className={s.sign} data-sign>
                <span>{x.text}</span>
                <b>{x.big}</b>
              </p>
            ))}
            <div className={s.hello} data-hello>
              <h1>
                Up before
                <br />
                the milk
              </h1>
              <p>A running shoe for people who go early, before they can talk themselves out of it. Scroll to run.</p>
            </div>
            <canvas className={s.canvas} role="img" aria-label="A woman running along a lane beside a dry-stone wall" />
          </div>
          <dl className={s.hud} data-hud>
            <div>
              <dt>Time</dt>
              <dd data-clock>05:48</dd>
            </div>
            <div>
              <dt>Kilometres</dt>
              <dd data-km>0.0</dd>
            </div>
            <div>
              <dt>Your scroll pace</dt>
              <dd>
                <span data-pace>7:30</span>
              </dd>
            </div>
          </dl>
          <div className={s.flood} data-flood aria-hidden="true" />
        </div>
      </section>

      <section className={s.open} data-open id="shoe" aria-label="What's in the shoe">
        <div className={s.openStage}>
          <h2 className={s.title} data-title>
            Here&rsquo;s where
            <br />
            the money goes
          </h2>
          <div className={s.shoe}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={s.whole} data-whole src={src("running/shoe")} alt="A cream running shoe with a coral sole" loading="lazy" />
            {[...PARTS].reverse().map((k) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={k.id} data-part className={s.part} src={src(`running/part-${k.id}`)} alt="" loading="lazy" style={{ left: `${k.x * 100}%`, width: `${k.w * 100}%`, order: k.id }} />
            )).reverse()}
            {PARTS.map((k) => (
              <div key={k.id} className={s.note} data-note data-side={k.id % 2 ? "l" : "r"} style={{ "--y": k.y + k.open + (k.h * k.w) / 2 - 0.08, "--n": k.id } as React.CSSProperties}>
                <h3>{k.name}</h3>
                <p>{k.text}</p>
              </div>
            ))}
          </div>
          <div className={s.price} data-price>
            <p>
              <b>The Lark, £128.</b> Run in them for sixty days. If they&rsquo;re wrong, send them back muddy.
            </p>
            <div className={s.sizes} role="group" aria-label="UK size">
              {SIZES.map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={size === n}
                  onClick={() => {
                    setSize(n);
                    setAdded(false);
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
            <button type="button" className={s.buy} disabled={size === null} onClick={() => setAdded(true)}>
              {added ? `Size ${size}, in the bag` : size ? `Buy a size ${size}` : "Pick a UK size"}
            </button>
          </div>
        </div>
      </section>

      <section className={s.plan} data-plan id="plan">
        <div className={s.planTop}>
          <h2>A plan, if you want one</h2>
          <div className={s.tabs} role="group" aria-label="Distance">
            {(Object.keys(PLANS) as (keyof typeof PLANS)[]).map((k) => (
              <button key={k} type="button" aria-pressed={plan === k} onClick={() => setPlan(k)}>
                {k}
              </button>
            ))}
          </div>
        </div>
        <ol className={s.days}>
          {cur.days.map((m, n) => (
            <li key={DAYS[n]}>
              <span className={s.col}>
                <i style={{ height: `${m ? (m / most) * 100 : 3}%`, transitionDelay: `${n * 50}ms` }} data-rest={!m || undefined} />
              </span>
              <b>{m ? `${m} min` : "Bed"}</b>
              <span>{DAYS[n]}</span>
            </li>
          ))}
        </ol>
        <p className={s.sum} aria-live="polite">
          {cur.line} That&rsquo;s {Math.floor(total / 60) ? `${Math.floor(total / 60)} h ` : ""}
          {total % 60 ? `${total % 60} min ` : ""}a week to begin with, and one long lie-in.
        </p>
        <svg className={s.road} data-road viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
          <path d={hill(cur.hill)} pathLength={1} />
        </svg>
      </section>

      <section className={s.end}>
        <h2>Home before anyone noticed</h2>
        <p>Lark is made up. If it were real, it&rsquo;d be in Hebden Bridge above a bike shop, open Tuesday to Saturday from 6am.</p>
      </section>

      <Next slug="running" />
      <Chip slug="running" />
    </main>
  );
}

const GROUND = (h: number, w: number) => (w > h ? 0.875 : 0.8);
const girlH = (h: number, w: number) => (w > h ? h * 0.56 : Math.min(h * (h < 660 ? 0.41 : 0.46), w * 1.02));
const footY = (h: number, w: number) => GROUND(h, w) - 0.03;

/** A weekly mileage line that climbs, smoothed into a road over hills. */
function hill(v: number[]) {
  const pt = v.map((y, i) => [(i / (v.length - 1)) * 1000, 190 - y * 10.5]);
  let d = `M${pt[0]}`;
  for (let i = 1; i < pt.length; i++) {
    const m = (pt[i - 1][0] + pt[i][0]) / 2;
    d += ` C${m},${pt[i - 1][1]} ${m},${pt[i][1]} ${pt[i]}`;
  }
  return d;
}
