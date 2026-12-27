"use client";

import { useRef, useState } from "react";
import { ease, Film, hump, LP, mix, set, src, useScroller } from "./scroll";
import { Chip, Next } from "./Shell";
import s from "./flowers.module.css";

// Nine Acre: fourteen days of a peony opening, run by the scroll. The clip
// starts on one Nano Banana photo and ends on another of the same stem, and
// its flat yellow is the page's own colour, so the flower has no edges.

const DAYS = [
  { from: 0.09, to: 0.25, head: "Hard as a golf ball", text: "This is when we cut it. It looks like a mistake." },
  { from: 0.27, to: 0.43, head: "It softens", text: "Put it in water, somewhere you'll walk past. Then leave it alone." },
  { from: 0.45, to: 0.6, head: "Here it goes", text: "It does most of this while you're out. They're shy about it." },
  { from: 0.62, to: 0.77, head: "There", text: "Bigger than your face, for about five days. Worth the wait." },
];
type Stem = { id: string; name: string; price: number; w: number; tall: number };
const STEMS: Stem[] = [
  { id: "0", name: "Foxglove", price: 2.5, w: 0.33, tall: 1.12 },
  { id: "1", name: "Ranunculus", price: 2, w: 0.37, tall: 0.86 },
  { id: "2", name: "Cosmos", price: 1.5, w: 0.431, tall: 0.92 },
  { id: "3", name: "Cornflower", price: 1, w: 0.311, tall: 0.9 },
  { id: "4", name: "Rose", price: 3.5, w: 0.585, tall: 0.84 },
  { id: "5", name: "Lady's mantle", price: 1, w: 0.462, tall: 0.8 },
];
const MAX = 15;
const START = ["0", "5", "4", "2", "1"];
const YEAR = [
  { name: "Tulips", a: 3, b: 5, c: "#e2574c" },
  { name: "Ranunculus", a: 3.6, b: 5.8, c: "#f0a7a0" },
  { name: "Peonies", a: 4.7, b: 6.2, c: "#f26b5b" },
  { name: "Foxgloves", a: 5, b: 7, c: "#a25fa8" },
  { name: "Roses", a: 5.5, b: 9.6, c: "#f0a873" },
  { name: "Cornflowers", a: 5.4, b: 8.8, c: "#4a5fc1" },
  { name: "Cosmos", a: 6.4, b: 10.2, c: "#fffaf0" },
  { name: "Dahlias", a: 7, b: 10.6, c: "#8f1f3b" },
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function Flowers() {
  const root = useRef<HTMLElement>(null);
  const [bunch, setBunch] = useState<string[]>(START);
  const [sent, setSent] = useState(false);

  useScroller(root, (sc, $) => {
    const pin = $("[data-bloom]");
    const hello = $("[data-hello]");
    const caps = [...pin.querySelectorAll<HTMLElement>("[data-cap]")];
    const field = $("[data-field]");
    const fieldPic = $("[data-field] img");
    const fieldText = $("[data-fieldtext]");
    const count = $("[data-count]");
    const day = $("[data-day]");
    const rule = $("[data-rule]");
    let p = 0;
    const HEART = [0.494, 0.375];
    const bloomAt = (q: number) => ease(q, 0.05, 0.72) * 0.35 + (0.65 * Math.max(0, q - 0.05)) / 0.67;
    const film = new Film($<HTMLCanvasElement>("[data-film]"), `${LP}/flowers/bloom`, 90, () => film.draw(Math.min(1, bloomAt(p))), (cw, ch, iw, ih) => {
      // The stem always grows from the bottom of the screen, and the flower always fits across it.
      const base = cw > ch * 1.1 ? Math.max(cw / iw, ch / ih) : Math.min((cw * 2.02) / iw, (ch * 0.9) / ih);
      const x0 = cw / 2 - HEART[0] * iw * base;
      const y0 = ch - ih * base;
      const into = ease(p, 0.77, 0.93) ** 2;
      const z = Math.exp(into * 2.5);
      const hx = x0 + HEART[0] * iw * base;
      const hy = y0 + HEART[1] * ih * base;
      heart[0] = hx / cw;
      heart[1] = mix(hy, ch / 2, into) / ch;
      return [hx - HEART[0] * iw * base * z, heart[1] * ch - HEART[1] * ih * base * z, iw * base * z, ih * base * z];
    }, "#f8e7b6");
    const heart = [0.5, 0.4];
    film.load();

    sc.pin(
      pin,
      (q) => {
        p = q;
        film.draw(Math.min(1, bloomAt(q)));
        const g = ease(q, 0.01, 0.075);
        hello.style.opacity = String(1 - g);
        hello.style.transform = `translate3d(0,${-g * 50}px,0)`;
        hello.style.visibility = g > 0.99 ? "hidden" : "visible";
        caps.forEach((el, n) => {
          const d = DAYS[n];
          const o = hump(q, d.from, d.from + 0.03, d.to - 0.025, d.to);
          el.style.opacity = String(o);
          el.style.visibility = o < 0.01 ? "hidden" : "visible";
          el.style.setProperty("--o", String(o));
        });
        const dd = Math.round(mix(1, 14, Math.min(1, bloomAt(q))));
        day.textContent = String(dd);
        rule.style.transform = `scaleX(${Math.min(1, bloomAt(q))})`;
        count.style.opacity = String(ease(q, 0.05, 0.09) * (1 - ease(q, 0.76, 0.8)));
        // In through the middle of the flower, and out into the field it came from.
        const r = ease(q, 0.84, 0.97) ** 1.4;
        field.style.clipPath = r > 0.999 ? "none" : `circle(${(r * Math.hypot(sc.w, sc.h) * 0.75).toFixed(1)}px at ${heart[0] * 100}% ${heart[1] * 100}%)`;
        field.style.visibility = r < 0.001 ? "hidden" : "visible";
        fieldPic.style.scale = String(mix(1.5, 1.06, ease(q, 0.84, 1)));
        fieldText.style.opacity = String(ease(q, 0.94, 0.985));
        fieldText.style.transform = `translate3d(0,${(1 - ease(q, 0.93, 1)) * 40}px,0)`;
      },
      0,
    );

    const grow = $("[data-grow]");
    const stems = [...grow.querySelectorAll<HTMLElement>("[data-stem]")];
    sc.pass(grow, (q) => stems.forEach((el, n) => el.style.setProperty("--up", String(ease(q, 0.12 + n * 0.035, 0.36 + n * 0.035)))), 1);
    sc.pass($("[data-year]"), (q) => root.current?.style.setProperty("--year", String(ease(q, 0.14, 0.6))), 1);
    return () => film.stop();
  });

  const price = bunch.reduce((a, id) => a + STEMS[+id].price, 0);
  const add = (id: string) => {
    setSent(false);
    setBunch((b) => (b.length < MAX ? [...b, id] : b));
  };

  return (
    <main id="main" data-landing="flowers" ref={root} className={s.root}>
      <header className={s.bar}>
        <a href="#bloom" className={s.mark}>
          Nine Acre
        </a>
        <nav aria-label="Nine Acre">
          <a href="#bunch">Build a bunch</a>
          <a href="#year">What&rsquo;s out when</a>
        </nav>
      </header>

      <section className={s.bloom} data-bloom id="bloom" aria-label="A peony opening over fourteen days">
        <div className={s.stage}>
          <canvas className={s.film} data-film role="img" aria-label="A coral peony, opening from a tight bud to a full flower" />
          <div className={s.hello} data-hello>
            <h1>Flowers that take their time</h1>
            <p>Grown in one field, cut on the day, posted in a cardboard box. Scroll, and this one will open.</p>
          </div>
          {DAYS.map((d) => (
            <div key={d.head} className={s.cap} data-cap>
              <h2>{d.head}</h2>
              <p>{d.text}</p>
            </div>
          ))}
          <p className={s.count} data-count>
            <span>
              Day <b data-day>1</b>
            </span>
            <i>
              <i data-rule />
            </i>
          </p>
          <div className={s.field} data-field>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src("flowers/field")} srcSet={set("flowers/field", 2200, 1300)} sizes="(max-aspect-ratio: 16/9) 178vh, 100vw" alt="Rows of peonies and foxgloves on a small flower farm at sunrise, with a tin barn at the end" />
            <h2 data-fieldtext>Cut at six. In the post by ten.</h2>
          </div>
        </div>
      </section>

      <section className={s.build} id="bunch">
        <div className={s.left}>
          <h2>Build a bunch</h2>
          <p className={s.how}>Tap a stem to put it in. {bunch.length >= MAX ? "That's all one string will hold." : "Fifteen at most, or the string gives up."}</p>
          <ul className={s.stems} data-grow>
            {STEMS.map((x) => (
              <li key={x.id}>
                <button type="button" onClick={() => add(x.id)} disabled={bunch.length >= MAX}>
                  <span className={s.clip}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img data-stem src={src(`flowers/stem-${x.id}`)} alt="" loading="lazy" style={{ height: `${x.tall * 88}%` }} />
                  </span>
                  <b>{x.name}</b>
                  <span>£{x.price.toFixed(2)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className={s.right}>
          <div className={s.vase} role="img" aria-label={bunch.length ? `A bunch of ${bunch.length} stems` : "An empty sheet of brown paper"}>
            <span className={s.paperBack} />
            {bunch.map((id, n) => {
              // Every stem leans out from where the string goes, the way you'd do it in your hand.
              const k = (n * 0.618034) % 1;
              const lean = (k - 0.5) * 2;
              const x = STEMS[+id];
              return (
                <span key={n} className={s.in} style={{ "--a": `${lean * 27}deg`, "--h": `${x.tall * (1 - Math.abs(lean) * 0.12) * (0.96 + ((n * 7) % 5) * 0.02)}`, zIndex: 20 - Math.round(x.tall * 10) + (n % 3) } as React.CSSProperties}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src(`flowers/stem-${id}`)} alt="" />
                </span>
              );
            })}
            <svg className={s.paper} viewBox="0 0 300 230" aria-hidden="true">
              <path d="M12 6 C70 34 118 44 150 44 C190 44 238 30 288 2 L196 226 Q150 236 106 226 Z" fill="#c99a63" />
              <path d="M12 6 C70 34 118 44 150 44 L172 229 Q136 233 106 226 Z" fill="#dab27d" />
              <path d="M150 44 L172 229" stroke="#a97a45" strokeWidth="1.4" />
              <path d="M96 168 Q150 182 207 168" stroke="#24402b" strokeWidth="6" fill="none" />
              <path d="M150 176 q-26 -26 -34 -8 q0 14 34 8 q26 -28 36 -9 q0 15 -36 9 M150 177 q-14 20 -10 40 M151 177 q14 16 20 36" stroke="#24402b" strokeWidth="4" fill="none" strokeLinecap="round" />
            </svg>
          </div>
          <div className={s.pay}>
            <p aria-live="polite">
              <b>£{price.toFixed(2)}</b> {bunch.length ? `for ${bunch.length} ${bunch.length === 1 ? "stem" : "stems"}, posted` : "for some brown paper"}
            </p>
            <div>
              <button
                type="button"
                className={s.clear}
                onClick={() => {
                  setBunch([]);
                  setSent(false);
                }}
              >
                Start again
              </button>
              <button type="button" className={s.send} disabled={!bunch.length} onClick={() => setSent(true)}>
                {sent ? "Tied and boxed" : "Send this one"}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className={s.year} data-year id="year">
        <h2>
          What&rsquo;s out when
        </h2>
        <p>We don&rsquo;t fly anything in, so from November to March we sell nothing and mend the barn.</p>
        <div className={s.chart}>
          <ol className={s.months} aria-hidden="true">
            {MONTHS.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ol>
          <ul>
            {YEAR.map((y, n) => (
              <li key={y.name} style={{ "--a": y.a, "--b": y.b, "--c": y.c, "--n": n } as React.CSSProperties}>
                <span className={s.barrow}>
                  <b>{y.name}</b>
                  <span className={s.sr}>
                    , {MONTHS[Math.floor(y.a)]} to {MONTHS[Math.floor(y.b)]}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Next slug="flowers" />
      <Chip slug="flowers" />
    </main>
  );
}
