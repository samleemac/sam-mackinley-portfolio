"use client";

import { useMemo, useRef, useState } from "react";
import { clamp, ease, Film, hump, LP, mix, set, span, src, useScroller } from "./scroll";
import { Chip, Next } from "./Shell";
import s from "./horses.module.css";

// Long Rein: a horse walks out of the mist as you scroll. The clip is
// laid over the name so that whichever is darker wins: pale mist loses to the
// letters, the dark horse beats them, and it walks in front of the words
// without anybody cutting it out.

const DAYS = [
  { day: "One", miles: 9, head: "Meet, and up through the oaks", text: "Tea in the yard, an hour of finding out how you two get on, then out of the top gate. Pub by five." },
  { day: "Two", miles: 19, head: "The long one", text: "Along the ridge with Wales on one side and lunch on the other. Lunch is in a tin. It's a good tin." },
  { day: "Three", miles: 16, head: "Down to the river", text: "The horses like the ford. You'll like the ford less. Boots dry overnight by the stove." },
  { day: "Four", miles: 12, head: "Home the back way", text: "Slow, on purpose. Nobody ever wants to give their horse back." },
];
const HORSES = [
  { name: "Biscuit", hands: 14.1, kind: "Dun cob", line: "Fourteen years old, unimpressed by lorries, stops for children. If you've never ridden, or not since school, he's yours.", want: "new" },
  { name: "Major", hands: 16, kind: "Bay, with a star", line: "The one from the top of this page. Kind, long in the stride, and will look at you like that until you find the mint.", want: "some" },
  { name: "Ink", hands: 15.2, kind: "Black mare", line: "Quick, clever, and she'll know if you're lying about your experience. Wonderful, if you aren't.", want: "lots" },
];
const ASK = [
  { id: "new", label: "Hardly ever" },
  { id: "some", label: "Now and then" },
  { id: "lots", label: "Whenever I can" },
];
const TRIPS = [
  { when: "17 to 20 April", left: 3, note: "Lambs. Mud. Worth it." },
  { when: "15 to 18 May", left: 0, note: "Bluebells, and everyone knows it." },
  { when: "12 to 15 June", left: 5, note: "Light until ten." },
  { when: "18 to 21 September", left: 2, note: "Our favourite. Don't tell the May lot." },
];

export function Horses() {
  const root = useRef<HTMLElement>(null);
  const [ride, setRide] = useState("some");
  const [held, setHeld] = useState<string | null>(null);

  // Two hooves at a time, left and right of a wandering line.
  const prints = useMemo(
    () =>
      Array.from({ length: 64 }, (_, i) => {
        const t = i / 63;
        const x = 50 + Math.sin(t * Math.PI * 3.5) * 17;
        const dx = Math.cos(t * Math.PI * 3.5) * 17 * Math.PI * 3.5;
        const turn = (Math.atan2(-dx * 0.16, 14) * 180) / Math.PI;
        return { x: +(x + (i % 2 ? 1.7 : -1.7)).toFixed(2), y: +(t * 100).toFixed(2), r: +(turn + 180 + (i % 2 ? 7 : -7)).toFixed(1), t };
      }),
    [],
  );

  useScroller(root, (sc, $) => {
    const pin = $("[data-meet]");
    const name = $("[data-title]");
    const hello = $("[data-hello]");
    const caps = [...pin.querySelectorAll<HTMLElement>("[data-cap]")];
    const eye = $("[data-eye]");
    const eyePic = $("[data-eye] img");
    const ridge = $("[data-ridge]");
    const ridgePic = $("[data-ridge] img");
    const ridgeText = $("[data-ridgetext]");
    let p = 0;
    const EYE = [0.5875, 0.322]; // where its eye is at the end of the walk
    const walk = (q: number) => span(q, 0.03, 0.6);
    const cv = $<HTMLCanvasElement>("[data-film]");
    const film = new Film(cv, `${LP}/horses/walk`, 90, () => film.draw(walk(p)), (cw, ch, iw, ih) => {
      const k = Math.max(cw / iw, ch / ih);
      const x0 = (cw - iw * k) * 0.5;
      const y0 = (ch - ih * k) * 0.5;
      const t = ease(p, 0.6, 0.71) ** 1.6;
      const z = Math.exp(t * 2.3);
      const ex = x0 + EYE[0] * iw * k;
      const ey = y0 + EYE[1] * ih * k;
      return [mix(ex, cw / 2, t) - EYE[0] * iw * k * z, mix(ey, ch / 2, t) - EYE[1] * ih * k * z, iw * k * z, ih * k * z];
    });
    film.load();

    sc.pin(
      pin,
      (q) => {
        p = q;
        film.draw(walk(q));
        const g = ease(q, 0.02, 0.1);
        hello.style.opacity = String(1 - g);
        hello.style.visibility = g > 0.99 ? "hidden" : "visible";
        name.style.transform = `translate3d(0,${mix(0, -4, ease(q, 0, 0.6))}vh,0) scale(${mix(1, 1.1, ease(q, 0, 0.6))})`;
        name.style.opacity = String(1 - ease(q, 0.52, 0.6));
        caps.forEach((el, n) => {
          const o = hump(q, [0.14, 0.36][n], [0.18, 0.4][n], [0.31, 0.53][n], [0.34, 0.57][n]);
          el.style.opacity = String(o);
          el.style.visibility = o < 0.01 ? "hidden" : "visible";
          el.style.transform = `translate3d(0,${(1 - o) * 24}px,0)`;
        });
        // Its eye, and then what's in it.
        const near = ease(q, 0.665, 0.715);
        eye.style.opacity = String(near);
        eye.style.visibility = near < 0.01 ? "hidden" : "visible";
        const into = ease(q, 0.74, 0.96) ** 2;
        const z = mix(1.02, 1.12, ease(q, 0.66, 0.8)) * Math.exp(into * 2.6);
        eyePic.style.transform = `scale(${z})`;
        const w = Math.max(sc.w, (sc.h * 16) / 9);
        // The view opens inside the wet, dark part of the eye, a little wider than it's tall.
        const r = ease(q, 0.79, 0.965);
        const rx = w * 0.082 * z * mix(0, 1, ease(r, 0, 0.35)) + r ** 3 * sc.w * 0.6;
        const ry = rx * mix(0.7, 1, r);
        ridge.style.clipPath = r > 0.999 ? "none" : `ellipse(${rx.toFixed(1)}px ${(ry + r ** 3 * sc.h * 0.4).toFixed(1)}px at 50% 50%)`;
        ridge.style.visibility = r < 0.002 ? "hidden" : "visible";
        ridge.style.setProperty("--shade", String(1 - ease(q, 0.88, 0.97)));
        // Small enough to see the whole view in the eye, but never so small its edges show.
        const rh = ry + r ** 3 * sc.h * 0.4;
        ridgePic.style.transform = `scale(${Math.min(1.04, Math.max(0.2, (rx * 2.2) / w, (rh * 2.2) / ((w * 9) / 16))).toFixed(4)})`;
        ridgeText.style.opacity = String(ease(q, 0.95, 0.99));
      },
      0.3,
    );

    const trail = $("[data-trail]");
    const marks = [...trail.querySelectorAll<SVGElement>("[data-print]")];
    let at = -1;
    sc.pass(
      trail,
      (q) => {
        const now = Math.round(ease(q, 0.14, 0.86) * 0.35 * marks.length + clamp((q - 0.14) / 0.72) * 0.65 * marks.length);
        if (now === at) return;
        marks.forEach((el, i) => el.toggleAttribute("data-on", i < now));
        at = now;
      },
      1,
    );
    return () => film.stop();
  });

  const mine = HORSES.find((h) => h.want === ride)!;

  return (
    <main id="main" data-landing="horses" ref={root} className={s.root}>
      <header className={s.bar}>
        <nav aria-label="Long Rein">
          <a href="#days">The four days</a>
          <a href="#horse">Your horse</a>
          <a href="#dates">Dates</a>
        </nav>
      </header>

      <section className={s.meet} data-meet id="top" aria-label="A horse comes over">
        <div className={s.stage}>
          <h1 className={s.title} data-title>
            Long Rein
          </h1>
          <canvas className={s.film} data-film role="img" aria-label="A bay horse walking out of the mist towards you" />
          <p className={s.hello} data-hello>
            Four days on horseback through the Welsh borders. Scroll slowly, he&rsquo;s coming over.
          </p>
          <p className={s.cap} data-cap data-side="l">
            Sixteen hands. Name of Major. He does this to everybody.
          </p>
          <p className={s.cap} data-cap data-side="r">
            You don&rsquo;t need to have ridden before. You do need to like being looked at.
          </p>
          <div className={s.eye} data-eye>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src("horses/eye")} srcSet={set("horses/eye", 2400, 1300)} sizes="(max-aspect-ratio: 16/9) 178vh, 100vw" alt="Close up of the horse's dark eye" />
          </div>
          <div className={s.ridge} data-ridge>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src("horses/ridge")} srcSet={set("horses/ridge", 2400, 1300)} sizes="(max-aspect-ratio: 16/9) 178vh, 100vw" alt="Five riders in single file on a green ridge, with hills behind" />
            <h2 data-ridgetext>This is what he&rsquo;s been looking at</h2>
          </div>
        </div>
      </section>

      <section className={s.days} id="days">
        <h2>Four days, fifty-six miles, one saddle</h2>
        <div className={s.trail} data-trail>
          <svg className={s.prints} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <path id="lr-hoof" d="M-5 6 C-8 -1 -6 -8 0 -8 C6 -8 8 -1 5 6 C4.4 7 2.6 6.6 2.8 5.4 C4.6 0 3.6 -4.6 0 -4.6 C-3.6 -4.6 -4.6 0 -2.8 5.4 C-2.6 6.6 -4.4 7 -5 6 Z" />
            </defs>
          </svg>
          {prints.map((h, i) => (
            <svg key={i} data-print className={s.print} viewBox="-10 -10 20 20" style={{ left: `${h.x}%`, top: `${h.y}%`, "--x": h.x, "--r": `${h.r}deg` } as React.CSSProperties} aria-hidden="true">
              <use href="#lr-hoof" />
            </svg>
          ))}
          <ol>
            {DAYS.map((d) => (
              <li key={d.day}>
                <p className={s.which}>
                  Day {d.day.toLowerCase()}, {d.miles} miles
                </p>
                <h3>{d.head}</h3>
                <p>{d.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={s.horse} id="horse">
        <div>
          <h2>How often do you ride?</h2>
          <div className={s.asks} role="group" aria-label="How often do you ride?">
            {ASK.map((a) => (
              <button key={a.id} type="button" aria-pressed={ride === a.id} onClick={() => setRide(a.id)}>
                {a.label}
              </button>
            ))}
          </div>
          <div className={s.match} aria-live="polite" key={mine.name}>
            <h3>{mine.name}</h3>
            <p className={s.which}>
              {mine.kind}, {mine.hands} hands
            </p>
            <p>{mine.line}</p>
          </div>
        </div>
        {/* How tall that is, next to you: a hand is four inches, and it's measured to the shoulder. */}
        <div className={s.tall} aria-hidden="true">
          {Array.from({ length: 17 }, (_, i) => (
            <i key={i} data-on={i < Math.floor(mine.hands) || undefined} style={{ transitionDelay: `${i * 22}ms` }}>
              <b>{i + 1}</b>
            </i>
          )).map((_, i, all) => all[all.length - 1 - i])}
          <span style={{ bottom: `${(mine.hands / 17) * 100}%` }}>{mine.name}&rsquo;s shoulder</span>
          <span data-you style={{ bottom: `${((167 / 10.16) / 17) * 100}%` }}>
            You, probably
          </span>
        </div>
      </section>

      <section className={s.dates} id="dates">
        <h2>When</h2>
        <ul>
          {TRIPS.map((t) => (
            <li key={t.when}>
              <b>{t.when}</b>
              <span>{t.note}</span>
              <button type="button" disabled={!t.left} aria-pressed={held === t.when} onClick={() => setHeld(t.when)}>
                {!t.left ? "Full" : held === t.when ? "Saddle's yours" : `${t.left} saddles left`}
              </button>
            </li>
          ))}
        </ul>
        <p>£740 each, with beds, dinners and a horse. Six riders at most. Long Rein is made up, more&rsquo;s the pity.</p>
      </section>

      <Next slug="horses" />
      <Chip slug="horses" />
    </main>
  );
}
