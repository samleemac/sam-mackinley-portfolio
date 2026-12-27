"use client";

import { useRef, useState } from "react";
import { clamp, ease, Film, hump, LP, mix, span, src, useScroller } from "./scroll";
import { Chip, Next } from "./Shell";
import s from "./cars.module.css";

// Tarn 01: scrolling walks you round the car. The walk-round is a clip made
// from one Nano Banana studio photo; the three paints are the same side-on
// photo recoloured with everything else locked, so a hard edge between two of
// them only ever cuts through paint.

const PAINTS = [
  { id: "green", name: "Bracken", text: "The one in the brochure.", hex: "#1c4a38" },
  { id: "orange", name: "Kiln", text: "The one your neighbours will mention.", hex: "#b5431c" },
  { id: "blue", name: "Sunday", text: "The one that never looks dirty.", hex: "#8fb4c8" },
];
const FACTS = [
  { at: 0.13, to: 0.27, big: "4.8", unit: "seconds", text: "to 62. Quick enough that you'll do it twice and then behave." },
  { at: 0.31, to: 0.44, big: "312", unit: "miles", text: "on a charge, driven the way you actually drive." },
  { at: 0.48, to: 0.61, big: "1,480", unit: "kilos", text: "Light for an electric car, because we left the big screen out." },
];
const PLACES = [
  { m: 0, name: "Your drive" },
  { m: 38, name: "Work, there and back" },
  { m: 96, name: "The sea" },
  { m: 192, name: "The sea, and home" },
  { m: 270, name: "Your sister's" },
  { m: 340, name: "Your sister's, without stopping" },
];

export function Cars() {
  const root = useRef<HTMLElement>(null);
  const [temp, setTemp] = useState(14);
  const [speed, setSpeed] = useState(55);
  const [slot, setSlot] = useState<number | null>(null);

  const api = useScroller(root, (sc, $) => {
    const pin = $("[data-walk]");
    const cv = $<HTMLCanvasElement>("[data-film]");
    const hello = $("[data-hello]");
    const facts = [...pin.querySelectorAll<HTMLElement>("[data-fact]")];
    const line = $("[data-line]");
    const studio = $("[data-studio]");
    const cars = [...studio.querySelectorAll<HTMLElement>("[data-paint]")];
    const tube = $("[data-tube]");
    const names = [...studio.querySelectorAll<HTMLElement>("[data-name]")];
    const picks = [...studio.querySelectorAll<HTMLElement>("[data-pick]")];
    let p = 0;
    // On an upright screen the car has to fit across, so the picture floats in the black.
    const film = new Film(cv, `${LP}/cars/orbit`, 96, () => film.draw(at(p)), (cw, ch, iw, ih) => {
      if (cw > ch * 1.25) {
        const k = Math.max(cw / iw, ch / ih);
        return [(cw - iw * k) / 2, (ch - ih * k) * 0.5, iw * k, ih * k];
      }
      const k = (cw * 1.16) / iw;
      return [(cw - iw * k) / 2, ch * 0.45 - ih * k * 0.5, iw * k, ih * k];
    });
    film.load();
    const at = (q: number) => 0.06 + 0.94 * ease(q, 0.03, 0.62) ** 0.9;

    const draw = (q: number) => {
      p = q;
      film.draw(at(q));
      const g = ease(q, 0.02, 0.1);
      hello.style.opacity = String(1 - g);
      hello.style.transform = `translate3d(0,${-g * 70}px,0)`;
      hello.style.visibility = g > 0.99 ? "hidden" : "visible";
      facts.forEach((el, n) => {
        const f = FACTS[n];
        const o = hump(q, f.at, f.at + 0.035, f.to - 0.03, f.to);
        el.style.opacity = String(o);
        el.style.visibility = o < 0.01 ? "hidden" : "visible";
        el.style.setProperty("--o", String(o));
        const v = parseFloat(f.big.replace(",", "")) * mix(0.35, 1, ease(q, f.at, f.at + 0.05));
        (el.querySelector("[data-num]") as HTMLElement).textContent = f.big.includes(".") ? v.toFixed(1) : Math.round(v).toLocaleString("en-GB");
      });
      // The tail light stretches right across, then opens like an eye.
      const l = ease(q, 0.615, 0.67);
      const open = ease(q, 0.67, 0.75);
      const wide = sc.w > sc.h * 1.25;
      const y = wide ? 0.475 : 0.444;
      line.style.transform = `scaleX(${l})`;
      line.style.top = `${y * 100}%`;
      line.style.opacity = String(l > 0 ? 1 - ease(q, 0.69, 0.73) : 0);
      studio.style.clipPath = open > 0.999 ? "none" : `inset(${y * 100 * (1 - open)}% 0 ${(1 - y) * 100 * (1 - open)}% 0)`;
      studio.style.visibility = open < 0.002 ? "hidden" : "visible";
      studio.style.setProperty("--zoom", String(mix(1.12, 1, ease(q, 0.67, 0.78))));
      // A tube of light goes by, and behind it the car's another colour.
      const a = ease(q, 0.8, 0.87);
      const b = ease(q, 0.91, 0.98);
      cars[1].style.clipPath = `inset(0 0 0 ${(1 - a) * 100}%)`;
      cars[2].style.clipPath = `inset(0 0 0 ${(1 - b) * 100}%)`;
      const x = b > 0 ? 1 - b : 1 - a;
      const run = b > 0 ? b : a;
      tube.style.transform = `translate3d(${x * 100}cqw,0,0)`;
      tube.style.opacity = String(run > 0.001 && run < 0.999 ? 1 : 0);
      const now = b > 0.5 ? 2 : a > 0.5 ? 1 : 0;
      names.forEach((el, n) => el.toggleAttribute("data-on", n === now));
      picks.forEach((el, n) => el.setAttribute("aria-pressed", String(n === now)));
    };
    sc.pin(pin, draw, 0);
    sc.pass($("[data-range]"), (q) => root.current?.style.setProperty("--road", String(ease(q, 0.12, 0.46))), 1);
    return () => film.stop();
  });

  // Cold, heat and hurry all cost you. Rough sums, but the right shape.
  const miles = Math.round(312 * (1 - Math.max(0, 18 - temp) * 0.0095 - Math.max(0, temp - 26) * 0.006) * mix(1.12, 0.66, span(speed, 40, 80) ** 1.15));
  const reach = [...PLACES].reverse().find((x) => x.m <= miles)!;

  return (
    <main id="main" data-landing="cars" ref={root} className={s.root}>
      <header className={s.bar}>
        <a href="#walk" className={s.mark}>
          Tarn
        </a>
        <nav aria-label="Tarn">
          <a href="#range">Range</a>
          <a href="#list">The list</a>
        </nav>
      </header>

      <section className={s.walk} data-walk id="walk" aria-label="Walk round the car">
        <div className={s.stage}>
          <canvas className={s.film} data-film role="img" aria-label="A low green coupe in a dark studio, with one thin line of light across its nose" />
          <i className={s.floor} aria-hidden="true" />
          <div className={s.hello} data-hello>
            <h1>Tarn 01</h1>
            <p>
              Two doors, four seats, no screen the size of a door. <span>Scroll to walk round it.</span>
            </p>
          </div>
          {FACTS.map((f) => (
            <div key={f.big} className={s.fact} data-fact>
              <h2>
                <span data-num>{f.big}</span> <small>{f.unit}</small>
              </h2>
              <p>{f.text}</p>
            </div>
          ))}
          <i className={s.line} data-line aria-hidden="true" />

          <div className={s.studio} data-studio>
            {PAINTS.map((c, n) => (
              <div key={c.id} className={s.paint} data-paint>
                <picture>
                  <source media="(max-aspect-ratio: 5/4)" srcSet={src(`cars/${c.id}-s`)} />
                  { }
                  <img src={src(`cars/${c.id}`)} alt={n ? "" : "The Tarn 01 from the side, in a bright studio"} />
                </picture>
              </div>
            ))}
            <i className={s.tube} data-tube aria-hidden="true" />
            <div className={s.names}>
              {PAINTS.map((c) => (
                <div key={c.id} data-name className={s.name}>
                  <h2>{c.name}</h2>
                  <p>{c.text}</p>
                </div>
              ))}
            </div>
            <div className={s.picks} role="group" aria-label="Paint">
              {PAINTS.map((c, n) => (
                <button key={c.id} type="button" data-pick aria-pressed={n === 0} aria-label={c.name} onClick={() => api.current?.goto(root.current!.querySelector("[data-walk]"), [0.785, 0.89, 0.995][n])}>
                  <i style={{ background: c.hex }} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={s.range} data-range id="range">
        <h2>
          How far, <em>honestly</em>?
        </h2>
        <div className={s.dials}>
          <label>
            <span>
              Outside it&rsquo;s <b>{temp}°C</b>
            </span>
            <input type="range" min={-10} max={38} value={temp} onChange={(e) => setTemp(+e.target.value)} style={{ "--at": `${((temp + 10) / 48) * 100}%` } as React.CSSProperties} />
          </label>
          <label>
            <span>
              You&rsquo;re doing <b>{speed} mph</b>
            </span>
            <input type="range" min={30} max={80} value={speed} onChange={(e) => setSpeed(+e.target.value)} style={{ "--at": `${((speed - 30) / 50) * 100}%` } as React.CSSProperties} />
          </label>
        </div>
        <p className={s.miles} aria-live="polite">
          <b>{miles}</b> miles. {miles > 339 ? "Your sister's, and you needn't stop." : `That gets you to: ${reach.name.toLowerCase()}.`}
        </p>
        <div className={s.road} aria-hidden="true">
          <i className={s.done} style={{ "--got": clamp(miles / 360) } as React.CSSProperties} />
          {PLACES.map((x) => (
            <span key={x.name} className={s.place} data-on={x.m <= miles || undefined} style={{ left: `${(x.m / 360) * 100}%`, "--top": `${(x.m / 360) * 100}%` } as React.CSSProperties}>
              <i />
              <b>{x.name}</b>
            </span>
          ))}
        </div>
      </section>

      <section className={s.list} id="list">
        <div>
          <h2>We build twelve a month</h2>
          <p>By the same nine people, who sign the inside of the glovebox. This is March.</p>
        </div>
        <div className={s.slots} role="group" aria-label="March build slots">
          {Array.from({ length: 12 }, (_, n) => {
            const taken = [0, 1, 2, 3, 4, 6, 7, 9].includes(n);
            return (
              <button key={n} type="button" disabled={taken} aria-pressed={slot === n} onClick={() => setSlot(n)} aria-label={taken ? `Slot ${n + 1}, taken` : `Slot ${n + 1}, free`}>
                {n + 1}
              </button>
            );
          })}
        </div>
        <p className={s.said} aria-live="polite">
          {slot === null ? "Four left. Pick one and we'll ring you, once." : `Number ${slot + 1} in March is yours. Or it would be, if we existed.`}
        </p>
      </section>

      <Next slug="cars" />
      <Chip slug="cars" />
    </main>
  );
}
