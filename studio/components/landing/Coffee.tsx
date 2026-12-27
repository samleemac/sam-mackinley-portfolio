"use client";

import { useRef, useState } from "react";
import { clamp, ease, hump, mix, set, span, src, useScroller } from "./scroll";
import { Chip, Next } from "./Shell";
import s from "./coffee.module.css";

// Second Crack: scrolling is the heat. The four beans are one photo recoloured
// three times by Nano Banana with everything else locked, so they lie exactly
// on top of each other and a plain fade between them looks like roasting.

const STAGES = [
  { t: 24, at: 0.0, name: "Green", text: "Smells of hay. Keeps for a year. Nobody has ever wanted a cup of it." },
  { t: 160, at: 0.21, name: "Yellow", text: "It smells of toast now, and people start wandering in to ask if it's ready. It isn't." },
  { t: 196, at: 0.35, name: "First crack", text: "It pops, out loud, like popcorn in the next room. From here on it's coffee." },
  { t: 212, at: 0.48, name: "Ours, mostly", text: "Sweet, round, a bit of toffee. Most of what we sell comes out about here." },
  { t: 224, at: 0.6, name: "Second crack", text: "A quieter snap, then oil, then smoke. Stop now or ring somebody." },
];
const BG = ["#c9cdab", "#e6c477", "#cf7d33", "#8c381b", "#180c08"].map(rgb);

function rgb(h: string) {
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
}
/** Which two stages p is between, and how far along. */
function where(p: number) {
  let i = 0;
  while (i < STAGES.length - 2 && p > STAGES[i + 1].at) i++;
  return { i, t: span(p, STAGES[i].at, STAGES[i + 1].at) };
}

const ROASTS = [
  { id: "196", name: "Bright", bg: "#f0c667", ink: "#2a140c", price: 11, taste: "Peach, black tea, a bit of a swagger.", for: "Filter, and people who own scales." },
  { id: "212", name: "Round", bg: "#c5482c", ink: "#fff1de", price: 10, taste: "Toffee, hazelnut, nothing to prove.", for: "Anything. This is the one to start with." },
  { id: "224", name: "Loud", bg: "#2a1710", ink: "#f2e6d0", price: 10, taste: "Dark chocolate, burnt orange, a telling-off.", for: "Milk, moka pots and bad mornings." },
];

export function Coffee() {
  const root = useRef<HTMLElement>(null);
  const [basket, setBasket] = useState(0);
  const [cups, setCups] = useState(3);

  const api = useScroller(root, (sc, $) => {
    const pin = $("[data-roast]");
    const stage = $("[data-stage]");
    const deg = $("[data-deg]");
    const bean = $("[data-bean]");
    const layers = [...bean.querySelectorAll<HTMLElement>("img")];
    const hello = $("[data-hello]");
    const caps = [...pin.querySelectorAll<HTMLElement>("[data-cap]")];
    const dots = [...pin.querySelectorAll<HTMLElement>("[data-dot]")];
    const drum = $("[data-drum]");
    const drumPic = $("[data-drum] img");
    const drumText = $("[data-drumtext]");
    const door = $("[data-door]");
    const chaff = makeChaff($<HTMLCanvasElement>("canvas"));
    let temp = 24;
    let shake = 0;

    const drawRoast = (p: number) => {
      const { i, t } = where(p);
      const now = mix(STAGES[i].t, STAGES[i + 1].t, t);
      // Going past a crack in either direction sets it off.
      if ((temp < 196) !== (now < 196)) {
        shake = 1;
        chaff.burst(26, sc.w, sc.h, "#f3e2b8");
      }
      if ((temp < 223) !== (now < 223)) {
        shake = 0.7;
        chaff.burst(16, sc.w, sc.h, "#6b4a35");
      }
      temp = now;
      const c = BG[i].map((v, k) => Math.round(mix(v, BG[i + 1][k], t)));
      stage.style.setProperty("--bg", `rgb(${c.join(" ")})`);
      stage.style.setProperty("--ink", p > 0.37 ? "#ffeeda" : "#2a140c");
      deg.textContent = String(Math.round(now));
      layers[1].style.opacity = String(ease(now, 70, 160));
      layers[2].style.opacity = String(ease(now, 178, 211));
      layers[3].style.opacity = String(ease(now, 212.5, 224));

      const gone = ease(p, 0, 0.07);
      hello.style.opacity = String(1 - gone);
      hello.style.transform = `translate3d(0,${-40 * gone}px,0)`;
      hello.style.visibility = gone > 0.99 ? "hidden" : "visible";
      caps.forEach((el, n) => {
        const a = STAGES[n].at + (n ? -0.035 : 0.075);
        const b = n < STAGES.length - 1 ? STAGES[n + 1].at - 0.045 : 0.68;
        const o = hump(p, a, a + 0.03, b - 0.02, b + 0.01);
        el.style.opacity = String(o);
        el.style.transform = `translate3d(0,${(p < (a + b) / 2 ? 1 : -1) * (1 - o) * 44}px,0)`;
        el.style.visibility = o < 0.01 ? "hidden" : "visible";
      });
      dots.forEach((el, n) => el.toggleAttribute("data-on", p >= STAGES[n].at - 0.02 && (n === STAGES.length - 1 || p < STAGES[n + 1].at - 0.02)));

      // Into the crease of the bean, and out inside the drum.
      const into = ease(p, 0.66, 0.77);
      const settle = ease(p, 0, 0.1);
      bean.style.setProperty("--s", String(mix(mix(0.92, 1, settle), 9, into ** 2.2)));
      bean.style.setProperty("--r", `${mix(-16, 10, clamp(p / 0.66)) - 10 * into}deg`);
      drum.style.opacity = String(ease(p, 0.715, 0.765));
      drum.style.visibility = p < 0.71 ? "hidden" : "visible";
      const through = span(p, 0.85, 0.94);
      drumPic.style.transform = `scale(${mix(1.5, 1.08, ease(p, 0.71, 0.84)) * Math.exp(through ** 1.5 * 2.75)})`;
      drumText.style.opacity = String(hump(p, 0.775, 0.805, 0.85, 0.87));
      // The doorway fills with the next section's paper.
      const doorR = Math.max(sc.w, (sc.h * 16) / 9) * 0.074 * mix(1.5, 1.08, ease(p, 0.71, 0.84)) * Math.exp(through ** 1.5 * 2.75);
      door.style.opacity = String(ease(p, 0.86, 0.905));
      door.style.clipPath = `circle(${(doorR * mix(1.02, 1.1, through)).toFixed(1)}px at 50% 50.2%)`;
    };
    sc.pin(pin, drawRoast, 0);
    sc.tick((dt) => {
      const live = chaff.step(dt, sc.w, sc.h);
      shake = Math.max(0, shake - dt * 2.4);
      const j = shake * shake;
      bean.style.setProperty("--jx", `${(Math.random() - 0.5) * 26 * j}px`);
      bean.style.setProperty("--jy", `${(Math.random() - 0.5) * 26 * j}px`);
      return live || shake > 0;
    });

    const shelf = $("[data-shelf]");
    const panels = [...shelf.querySelectorAll<HTMLElement>("[data-panel]")];
    const bags = [...shelf.querySelectorAll<HTMLElement>("[data-bag]")];
    const say = $("[data-say]");
    sc.pin(shelf, (p) => {
      say.style.transform = `translate3d(0,${-ease(p, 0.02, 0.2) * 90}px,0)`;
      const far = Math.hypot(sc.w, sc.h) * 0.62;
      panels.forEach((el, n) => {
        const t = ease(p, 0.06 + n * 0.3, 0.27 + n * 0.3);
        el.style.clipPath = t > 0.999 ? "none" : `circle(${(t * far).toFixed(1)}px at 50% 54%)`;
        el.style.visibility = t < 0.002 ? "hidden" : "visible";
        el.inert = t < 0.6 || (n < 2 && p > 0.27 + (n + 1) * 0.3 - 0.06);
        // The bag gives a little as the colour lands.
        bags[n].style.transform = `rotate(${Math.sin(t * Math.PI) * (n % 2 ? 5 : -5)}deg) scale(${1 + Math.sin(t * Math.PI) * 0.05})`;
        el.style.setProperty("--in", String(ease(p, 0.18 + n * 0.3, 0.29 + n * 0.3)));
      });
    });

    const week = $("[data-week]");
    const lines = [...week.querySelectorAll<HTMLElement>("[data-line]")];
    sc.pass(week, (p) => lines.forEach((el, n) => el.style.setProperty("--fill", `${ease(p, 0.2 + n * 0.12, 0.38 + n * 0.12) * 100}%`)), 1);
    return () => {};
  });

  const bagsNeeded = (cups * 14 * 15) / 250;

  return (
    <main id="main" data-landing="coffee" ref={root} className={s.root}>
      <header className={s.bar}>
        <a href="#top" className={s.mark}>
          Second Crack
        </a>
        <nav aria-label="Second Crack">
          <a href="#roasts">Roasts</a>
          <a href="#howmuch">How much?</a>
        </nav>
        <span className={s.basket} aria-live="polite">
          {basket ? `${basket} ${basket === 1 ? "bag" : "bags"} in` : "Basket empty"}
        </span>
      </header>

      <section className={s.roast} data-roast id="top" aria-label="How a bean is roasted">
        <div className={s.stage} data-stage>
          <p className={s.deg} aria-hidden="true">
            <span data-deg>24</span>
            <i>°</i>
          </p>
          <div className={s.bean} data-bean aria-hidden="true">
            {[0, 1, 2, 3].map((n) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={n} src={src(`coffee/bean-${n}`)} srcSet={set(`coffee/bean-${n}`, 1168, 592)} sizes="(max-width: 700px) 64vw, 46vh" alt="" fetchPriority={n ? "auto" : "high"} />
            ))}
          </div>
          <canvas className={s.chaff} aria-hidden="true" />
          <div className={s.hello} data-hello>
            <h1>Coffee is mostly knowing when to stop.</h1>
            <p>
              So we built a page about it. Scroll to turn the heat up <span aria-hidden="true">↓</span>
            </p>
          </div>
          <div className={s.caps}>
            {STAGES.map((x) => (
              <div key={x.name} className={s.cap} data-cap>
                <h2>{x.name}</h2>
                <p>{x.text}</p>
              </div>
            ))}
          </div>
          <ol className={s.dots} aria-label="Jump to a stage">
            {STAGES.map((x) => (
              <li key={x.name}>
                <button type="button" data-dot onClick={() => api.current?.goto(root.current!.querySelector("[data-roast]"), x.at + (x.at ? 0.02 : 0.11))}>
                  <span>{x.name}</span>
                  <b>{x.t}°</b>
                </button>
              </li>
            ))}
          </ol>
          <div className={s.drum} data-drum>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src("coffee/drum")} srcSet={set("coffee/drum", 2200, 1300)} sizes="(max-aspect-ratio: 16/9) 178vh, 100vw" alt="Beans in mid-air inside a hot iron roasting drum" />
            <p className={s.drumText} data-drumtext>
              Eleven minutes in here. We stand next to it for all of them.
            </p>
          </div>
          <div className={s.door} data-door aria-hidden="true" />
        </div>
      </section>

      <section className={s.shelf} data-shelf id="roasts" aria-label="The three roasts">
        <div className={s.shelfStage}>
          <div className={s.say} data-say>
            <h2>We stop at three places. You pick one.</h2>
          </div>
          {ROASTS.map((r) => (
            <article key={r.id} className={s.panel} data-panel style={{ "--pbg": r.bg, "--pink": r.ink } as React.CSSProperties}>
              <p className={s.big} aria-hidden="true">
                {r.name}
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={s.bag} data-bag src={src(`coffee/bag-${r.id}`)} alt={`A bag of Second Crack coffee labelled ${r.id} degrees`} loading="lazy" />
              <div className={s.left}>
                <h3>
                  {r.name}, stopped at {r.id}°
                </h3>
                <p>{r.taste}</p>
              </div>
              <div className={s.right}>
                <p>{r.for}</p>
                <button type="button" onClick={() => setBasket((n) => n + 1)}>
                  Add a bag, £{r.price}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={s.much} id="howmuch">
        <div>
          <h2>How much do you get through?</h2>
          <label className={s.slide}>
            <span>
              <b>{cups}</b> {cups === 1 ? "cup" : "cups"} a day, in your house
            </span>
            <input type="range" min={1} max={10} value={cups} onChange={(e) => setCups(+e.target.value)} style={{ "--at": `${((cups - 1) / 9) * 100}%` } as React.CSSProperties} />
          </label>
          <p className={s.answer} aria-live="polite">
            That&rsquo;s {bagsNeeded < 1 ? "one bag, with some left over," : `${Math.ceil(bagsNeeded)} bags`} a fortnight.{" "}
            {cups > 8 ? "We should probably meet." : cups > 5 ? "Good for you." : cups > 2 ? "Perfectly normal." : "Restraint. Fine."}
          </p>
          <button type="button" className={s.cta} onClick={() => setBasket((n) => n + Math.ceil(bagsNeeded))}>
            Put {Math.ceil(bagsNeeded) === 1 ? "it" : "them"} in the basket
          </button>
        </div>
        <div className={s.row} aria-hidden="true">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <span key={n} style={{ "--full": clamp(bagsNeeded - n), "--n": n } as React.CSSProperties} data-in={bagsNeeded > n || undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src(`coffee/bag-${ROASTS[n % 3].id}`)} alt="" loading="lazy" />
            </span>
          ))}
        </div>
      </section>

      <section className={s.week} data-week>
        <h2>
          <span data-line>Roasted Tuesday.</span>
          <span data-line>Posted Wednesday.</span>
          <span data-line>Gone by Sunday.</span>
        </h2>
        <p>Order by midnight on Monday. Free post on two bags or more. If you don&rsquo;t like it, tell us what you do like and we&rsquo;ll swap it.</p>
      </section>

      <Next slug="coffee" />
      <Chip slug="coffee" />
    </main>
  );
}

/** The papery skin that flies off when a bean cracks. */
function makeChaff(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  type Bit = { x: number; y: number; vx: number; vy: number; r: number; a: number; s: number; life: number; c: string };
  let bits: Bit[] = [];
  let clean = true;
  return {
    burst(n: number, w: number, h: number, c: string) {
      if (bits.length > 120) return;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 180 + Math.random() * 620;
        const k = Math.min(w, h) * 0.2;
        bits.push({ x: w / 2 + Math.cos(a) * k * 0.7, y: h / 2 + Math.sin(a) * k * 1.1, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, r: Math.random() * 6, a: (Math.random() - 0.5) * 14, s: 5 + Math.random() * 15, life: 1, c });
      }
    },
    step(dt: number, w: number, h: number) {
      if (!bits.length && clean) return false;
      const d = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
        canvas.width = Math.round(w * d);
        canvas.height = Math.round(h * d);
      }
      ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const b of bits) {
        b.vx *= 1 - 2.2 * dt;
        b.vy = b.vy * (1 - 2 * dt) + 420 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.r += b.a * dt;
        b.life -= dt * 0.62;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.r);
        ctx.scale(1, 0.25 + 0.75 * Math.abs(Math.sin(b.r * 1.7)));
        ctx.globalAlpha = clamp(b.life * 2.2);
        ctx.fillStyle = b.c;
        ctx.beginPath();
        ctx.moveTo(-b.s, 0);
        ctx.quadraticCurveTo(-b.s * 0.2, -b.s * 0.55, b.s, -b.s * 0.12);
        ctx.quadraticCurveTo(b.s * 0.1, b.s * 0.5, -b.s, 0);
        ctx.fill();
        ctx.restore();
      }
      bits = bits.filter((b) => b.life > 0 && b.y < h + 40);
      clean = !bits.length;
      return !clean;
    },
  };
}
