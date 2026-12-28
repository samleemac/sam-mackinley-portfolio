"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { Glide } from "@/components/details";
import { ease, hump, mix, set, src, useScroller } from "./scroll";
import { darkHours, newMoons, Sky, type Look } from "./sky";
import { Chip, Next } from "./Shell";
import s from "./unlit.module.css";

// Unlit: one cabin on an empty moor. Scrolling is the evening. The sky goes
// dark, the lamps go off, you look up, and you end with the whole sky over
// you. The number is a true count of the stars that are up (see sky.ts).
//
// The page keeps six rules, and says so at the end: one number first, an
// 8-pixel grid, four text sizes, pictures to every edge, glass on top, and
// light that comes from the scene.

/** 30 September 2027: a new moon, in British Summer Time. */
const NIGHT = Date.UTC(2027, 8, 30);
const HOUR = 3600000;
const SUNSET = 18.83;
const DARK = 20.88;
const at = (h: number) => NIGHT + (h - 1) * HOUR;
const clock = (h: number) => {
  const m = Math.round(h * 60);
  return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
const STEPS = [
  ["Dusk", 0],
  ["Lamps on", 0.32],
  ["Lamps off", 0.49],
  ["In bed", 0.75],
  ["The lot", 0.985],
] as const;
const KNOWN = new Set(["The Plough", "Cassiopeia", "Cygnus", "Pegasus", "Boötes", "Orion", "Taurus", "Auriga", "Hercules"]);
type RGB = [number, number, number];
const blend = (a: RGB, b: RGB, t: number) => a.map((v, i) => Math.round(mix(v, b[i], t))).join(" ");

export function Unlit() {
  const root = useRef<HTMLElement>(null);
  const late = useRef(21.2);
  const [hour, setHour] = useState(21.2);
  const [grid, setGrid] = useState(false);

  const api = useScroller(root, (sc, $) => {
    const el = root.current!;
    const pin = $("[data-evening]");
    const stage = $("[data-stage]");
    const cv = $<HTMLCanvasElement>("[data-sky]");
    const num = $("[data-count]");
    const parts = (name: string) => [...pin.querySelectorAll<HTMLElement>(`[data-${name}]`)];
    const land = parts("land");
    const lit = $("[data-lit]");
    const off = $("[data-off]");
    const night = $("[data-night]");
    const glow = $("[data-glow]");
    const bed = $("[data-bed]");
    const says = parts("say");
    const count = $("[data-count-block]");
    const glass = $("[data-glass-block]");
    const cards = parts("card");
    const mark = $("[data-mark]");
    const time = $("[data-time]");
    const cold = $("[data-cold]");
    const dome = $("[data-dome]");
    const names = [...dome.querySelectorAll<HTMLElement>("[data-name]")];
    const steps = parts("step");
    let q = 0;
    const sky = new Sky(cv, () => render(q));

    const show = (e: HTMLElement, o: number, rise = 0) => {
      e.style.opacity = o.toFixed(3);
      e.style.visibility = o < 0.01 ? "hidden" : "visible";
      e.style.transform = rise ? `translate3d(0,${((1 - o) * rise).toFixed(1)}px,0)` : "none";
    };

    function render(p: number) {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const wide = w > 899 || w > h;

      // The evening, as numbers.
      const dusk = ease(p, 0.03, 0.28);
      const lampsOff = ease(p, 0.365, 0.42);
      const lookUp = ease(p, 0.52, 0.64);
      const indoors = ease(p, 0.585, 0.68);
      const bedLamp = 1 - ease(p, 0.7, 0.735);
      const out = ease(p, 0.8, 0.93);
      const all = ease(p, 0.9, 0.96);
      const t = out > 0.5 ? late.current : mix(19, 21.2, ease(p, 0.02, 0.44) * 0.95 + ease(p, 0.44, 0.8) * 0.05);
      const lim = mix(mix(0.5, 5.5, Math.pow(dusk, 0.72)), 6.5, lampsOff);

      // The camera. The ground is wherever it is in the photo, so tilting the
      // camera up slides the photo down by exactly as much as the stars.
      const plate = land[0];
      const ph = plate.offsetHeight;
      const ground = plate.offsetTop + ph * 0.6;
      const z0 = 0.568 * Math.max(w, h * 1.1);
      const flat = (2 * Math.atan((ground - h / 2) / (2 * z0)) * 180) / Math.PI;
      const high = mix(mix(flat, 62, lookUp), 90, out);
      const slide = h / 2 + 2 * z0 * Math.tan((high * Math.PI) / 360) - ground;
      // The big sky at the end: beside the words, or on a tall screen in the gap under them.
      const gapTop = count.offsetTop + num.offsetTop + num.offsetHeight + 48;
      const gap = cards[2].offsetTop - gapTop;
      const R = wide ? Math.min(h * 0.42, w * 0.265) : Math.min(w * 0.42, gap / 2 - (w > 699 ? 40 : 8));
      const look: Look = {
        time: at(t),
        high,
        round: mix(325, 360, out),
        zoom: mix(z0, R / 2, out),
        x: mix(w / 2, wide ? w * (h < 521 ? 0.75 : 0.705) : w / 2, out),
        y: mix(h / 2, wide ? h * 0.5 : gapTop + gap / 2, out),
        lim,
        milk: 0.7 * ease(p, 0.38, 0.47),
        lines: 0.34 * all,
        fade: 1,
      };
      sky.draw(look);
      if (sky.ready) num.textContent = sky.count(look.time, lim).toLocaleString("en-GB");

      for (const e of land) e.style.transform = `translate3d(0,${slide.toFixed(1)}px,0)`;
      const gone = slide > h * 0.75;
      for (const e of land) e.style.visibility = gone ? "hidden" : "visible";
      lit.style.opacity = String(ease(p, 0.02, 0.17));
      off.style.opacity = String(lampsOff);
      night.style.opacity = String(0.5 * ease(p, 0.045, 0.068) + 0.5 * ease(p, 0.068, 0.17));
      glow.style.opacity = String(ease(p, 0.05, 0.17) * mix(1, 0.4, lampsOff));
      glow.style.transform = land[0].style.transform;

      // The room arrives round you, then you go out through its roof.
      bed.style.visibility = indoors > 0.01 && out < 0.99 ? "visible" : "hidden";
      bed.style.opacity = String(Math.min(ease(p, 0.585, 0.63), 1 - ease(p, 0.87, 0.92)));
      bed.style.transform = `translate3d(${wide ? 13 * (1 - out) : 0}%,0,0) scale(${(mix(1.8, wide ? 1.24 : 1, indoors) * Math.pow(4.2, out)).toFixed(4)})`;
      bed.style.filter = `brightness(${mix(0.34, 1, bedLamp).toFixed(3)})`;

      // Words. The count stays put from dusk to the end, and steps aside for the room.
      const inBed = hump(p, 0.62, 0.67, 0.8, 0.84);
      show(count, 1 - hump(p, 0.57, 0.62, 0.86, 0.9));
      show(glass, inBed);
      const now = p < 0.18 ? 0 : p < 0.375 ? 1 : p < 0.7 ? 2 : 3;
      const near = [1 - ease(p, 0.036, 0.052), hump(p, 0.2, 0.24, 0.35, 0.37), hump(p, 0.39, 0.42, 0.55, 0.6), ease(p, 0.88, 0.92)];
      says.forEach((e, i) => show(e, i === now ? near[i] : 0, 16));
      [1 - ease(p, 0.52, 0.57), inBed, all].forEach((o, i) => show(cards[i], o, 24));
      const seen = Math.min(1.06, (t - SUNSET) / (DARK - SUNSET));
      mark.style.setProperty("--at", String(Math.min(1, Math.max(0.02, seen))));
      time.textContent = clock(t);
      cold.textContent = `${Math.round(mix(11, 4, dusk))}°`;

      // Light. Dark letters on the bright sky, light ones once it's gone; and
      // the glass picks up whatever's shining.
      el.toggleAttribute("data-bright", p < 0.055);
      const lamp = Math.max(ease(p, 0.02, 0.17) * (1 - lampsOff), indoors * bedLamp * (1 - out));
      el.style.setProperty("--amb", blend([236, 178, 150], [58, 82, 118], ease(p, 0.03, 0.22)));
      el.style.setProperty("--lamp", lamp.toFixed(3));

      // Names on the big sky.
      show(dome, all);
      if (all > 0.01) {
        dome.style.setProperty("--x", `${look.x}px`);
        dome.style.setProperty("--y", `${look.y}px`);
        dome.style.setProperty("--r", `${R}px`);
        names.forEach((e, i) => {
          const c = sky.names[i];
          const xy = c && sky.place(c.at);
          // A small sky has only room for the ones people know.
          e.style.visibility = xy && (R > 240 || (R > 110 && KNOWN.has(c.name))) ? "inherit" : "hidden";
          if (!xy) return;
          if (e.textContent !== c.name) e.textContent = c.name;
          e.style.transform = `translate3d(${xy[0].toFixed(1)}px,${xy[1].toFixed(1)}px,0) translate(-50%,-50%)`;
        });
      }
      let step = 0;
      STEPS.forEach((x, i) => {
        if (p > x[1] - 0.1) step = i;
      });
      steps.forEach((e, i) => (i === step ? e.setAttribute("aria-current", "step") : e.removeAttribute("aria-current")));
    }
    sc.pin(
      pin,
      (p) => {
        q = p;
        render(p);
      },
      0.49,
    );
    const again = () => render(q);
    pin.addEventListener("later", again);
    // The torch: the page goes red as you come down to the table.
    const red = $("[data-red]");
    sc.pass(red, (p, x) => (red.style.setProperty("--in", String(x.still ? 1 : ease(p, 0.12, 0.42)))), 0.5);
    return () => {
      pin.removeEventListener("later", again);
      sky.stop();
    };
  });

  const stayUp = (h: number) => {
    late.current = h;
    setHour(h);
    root.current?.querySelector("[data-evening]")?.dispatchEvent(new Event("later"));
  };

  return (
    <main id="main" data-landing="stars" data-bright="" data-grid={grid || undefined} ref={root} className={s.root}>
      <section className={s.evening} data-evening id="top" aria-label="An evening at Unlit">
        <div className={s.stage} data-stage>
          {/* eslint-disable @next/next/no-img-element */}
          <img className={s.plate} data-land src={src("stars/dusk")} srcSet={set("stars/dusk", 2400, 1500)} sizes="max(100vw, 178vh)" alt="A small black cabin on an empty moor at dusk, its lamps lit" fetchPriority="high" />
          <div className={s.night} data-night />
          <div className={s.glow} data-glow />
          <canvas className={s.sky} data-sky aria-hidden="true" />
          <img className={s.plate} data-land data-lit src={src("stars/lit")} srcSet={set("stars/lit", 2400, 1500)} sizes="max(100vw, 178vh)" alt="" />
          <img className={s.plate} data-land data-off src={src("stars/off")} srcSet={set("stars/off", 2400, 1500)} sizes="max(100vw, 178vh)" alt="" />
          <div className={s.bed} data-bed>
            <img src={src("stars/bed")} srcSet={set("stars/bed", 2400, 1500)} sizes="max(100vw, 178vh)" alt="Looking up from the bed at the window in the roof" />
          </div>
          {/* eslint-enable @next/next/no-img-element */}

          <div className={s.dome} data-dome aria-hidden="true">
            <i />
            {["N", "E", "S", "W"].map((x) => (
              <b key={x} data-way={x} className={s.small}>
                {x}
              </b>
            ))}
            {Array.from({ length: 18 }, (_, i) => (
              <span key={i} data-name className={s.small} />
            ))}
          </div>

          <header className={s.bar}>
            <a href="#top" className={`${s.text} ${s.logo}`}>
              Unlit
            </a>
            <a href="#nights" className={`${s.small} ${s.glass} ${s.pill}`}>
              See dark nights
            </a>
          </header>

          <div className={s.lead} data-count-block>
            <h1 className={s.text}>Stars you can see</h1>
            <p className={s.number} data-count>
              3
            </p>
            <div className={`${s.says} ${s.text}`}>
              <p data-say>One cabin on an empty moor. Scroll to put the lights out.</p>
              <p data-say>Properly dark now, but our lamps are on.</p>
              <p data-say>That&rsquo;s with them off.</p>
              <p data-say>The whole lot, at {clock(hour)}.</p>
            </div>
          </div>

          <div className={s.lead} data-glass-block>
            <h2 className={s.text}>Glass over the bed</h2>
            <p className={s.number}>
              2.4<span className={s.head}>m</span>
            </p>
            <p className={`${s.says} ${s.text}`}>You don&rsquo;t go out to look. You leave the blind up.</p>
          </div>

          <div className={`${s.glass} ${s.card}`} data-card>
            <div className={s.ends}>
              <p>
                <b className={s.text}>{clock(SUNSET)}</b>
                <span className={s.small}>Sunset</span>
              </p>
              <p>
                <b className={s.text}>{clock(DARK)}</b>
                <span className={s.small}>Full dark</span>
              </p>
            </div>
            <div className={s.line} data-mark aria-hidden="true">
              <i />
            </div>
            <dl className={s.facts}>
              <div>
                <dt className={s.small}>Now</dt>
                <dd className={s.text} data-time>
                  19:00
                </dd>
              </div>
              <div>
                <dt className={s.small}>Outside</dt>
                <dd className={s.text} data-cold>
                  11°
                </dd>
              </div>
              <div>
                <dt className={s.small}>Moon</dt>
                <dd className={s.text}>None</dd>
              </div>
            </dl>
          </div>

          <div className={`${s.glass} ${s.card}`} data-card>
            <dl className={s.rows}>
              <div>
                <dt className={s.small}>Nearest streetlight</dt>
                <dd className={s.text}>19 miles</dd>
              </div>
              <div>
                <dt className={s.small}>Blankets</dt>
                <dd className={s.text}>Four, wool</dd>
              </div>
              <div>
                <dt className={s.small}>Torch</dt>
                <dd className={s.text}>Red</dd>
              </div>
            </dl>
            <p className={`${s.small} ${s.why}`}>White light undoes your night sight, and it takes about twenty minutes to come back. Red doesn&rsquo;t.</p>
          </div>

          <div className={`${s.glass} ${s.card} ${s.later}`} data-card>
            <label className={s.stay}>
              <span className={s.small}>Stay up until</span>
              <output className={s.text}>{clock(hour)}</output>
              <input type="range" min={21.2} max={29} step={0.05} value={hour} aria-valuetext={clock(hour)} onChange={(e) => stayUp(Number(e.target.value))} style={{ ["--v" as string]: (hour - 21.2) / 7.8 }} />
            </label>
            <p className={`${s.small} ${s.why}`}>Every dot is a real star, where it&rsquo;ll be on 30 September 2027.</p>
          </div>

          <ol className={`${s.steps} ${s.glass}`} aria-label="Moments in the evening">
            {STEPS.map(([name, p]) => (
              <li key={name}>
                <button type="button" data-step className={s.small} aria-label={name} onClick={() => api.current?.goto(root.current!.querySelector("[data-evening]"), p)}>
                  <i aria-hidden="true" />
                  <span>{name}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Nights />

      <section className={s.rules} aria-labelledby="rules">
        <div className={s.rulesTop}>
          <h2 id="rules" className={s.head}>
            Six rules, kept all the way down
          </h2>
          <button type="button" className={`${s.small} ${s.glass} ${s.pill}`} aria-pressed={grid} onClick={() => setGrid(!grid)}>
            {grid ? "Hide the grid" : "Show me the grid"}
          </button>
        </div>
        <ol className={s.six}>
          {[
            ["One number first", "Each scene has one big number, and it's the thing you came to find out. Everything else is smaller."],
            ["Everything sits on eights", "Every gap, box and line of text is a multiple of eight pixels, so nothing looks nearly lined up."],
            ["Four sizes of text", "Small, normal, heading, number. That's the lot, on every screen."],
            ["Pictures go to the edges", "You're on the moor, not looking at a photo of one in a box."],
            ["Glass on top", "The details float over the picture and let it through, so they never cover the view."],
            ["Light comes from the scene", "Dusk warms the glass, the lamps light it from the cabin side, and the torch turns the page red."],
          ].map(([a, b]) => (
            <li key={a}>
              <h3 className={s.text}>{a}</h3>
              <p className={s.small}>{b}</p>
            </li>
          ))}
        </ol>
      </section>

      {grid ? <div className={s.eights} aria-hidden="true" /> : null}
      <Next slug="stars" />
      <Chip slug="stars" />
    </main>
  );
}

/* ---------- Which night ---------- */

const day = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "long", timeZone: "Europe/London" });
const short = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Europe/London" });
const never = () => () => {};
let today = 0;
/** The visitor's own date, but only once we're in their browser. */
const useToday = () =>
  useSyncExternalStore(
    never,
    () => (today ||= Math.floor(Date.now() / 86400000) * 86400000),
    () => 0,
  );

/** Shut in May, June and July: at 55 north it hardly gets dark. */
const open = (t: number) => ![4, 5, 6].includes(new Date(t).getUTCMonth()) && darkHours(t) > 2;

function Nights() {
  const now = useToday();
  const nights = now ? newMoons(now + 86400000, 6, open) : [];
  const [pick, setPick] = useState(0);
  const [held, setHeld] = useState<number | null>(null);
  const long = nights.length ? darkHours(nights[pick]) : 0;
  const m = Math.round(long * 60);
  return (
    <section className={s.nights} data-red id="nights" aria-labelledby="pick">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.table} src={src("stars/red")} srcSet={set("stars/red", 2400, 1500)} sizes="max(100vw, 178vh)" alt="A mug, binoculars and a blanket on a table, lit by a red torch" loading="lazy" />
      <div className={s.nightsIn}>
        <div className={s.long}>
          <h2 id="pick" className={s.text}>
            {nights.length ? `Proper dark on ${day.format(nights[pick]).replace(",", "")}` : "Proper dark"}
          </h2>
          <p className={s.number} aria-live="polite">
            <span>{nights.length ? Math.floor(m / 60) : 0}</span>
            <span className={s.head}>h</span> <span>{String(m % 60).padStart(2, "0")}</span>
            <span className={s.head}>m</span>
          </p>
        </div>
        <div className={`${s.glass} ${s.book}`}>
          <p className={s.small}>The next six nights with no moon. We shut from May to July, because it hardly gets dark.</p>
          <div className={s.list} role="group" aria-label="Nights">
            {nights.map((t, i) => (
              <button
                key={t}
                type="button"
                className={s.small}
                aria-pressed={i === pick}
                onClick={() => {
                  setPick(i);
                  setHeld(null);
                }}
              >
                {short.format(t).replace(",", "")}
              </button>
            ))}
            {nights.length ? <Glide /> : null}
          </div>
          <div className={s.pay}>
            <p>
              <b className={s.text}>£140</b>
              <span className={s.small}>A night, sleeps two</span>
            </p>
            <button type="button" className={`${s.small} ${s.hold}`} onClick={() => setHeld(pick)} disabled={!nights.length}>
              Hold that night
            </button>
          </div>
          <p className={`${s.small} ${s.said}`} aria-live="polite">
            {held === null ? "" : "It'd be yours, if Unlit were real. Nothing's been booked."}
          </p>
        </div>
      </div>
    </section>
  );
}
