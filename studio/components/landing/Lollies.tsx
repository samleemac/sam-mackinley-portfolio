"use client";

import { useRef, useState } from "react";
import { clamp, ease, mix, span, src, useScroller } from "./scroll";
import { Chip, Next } from "./Shell";
import s from "./lollies.module.css";

// Drip Dry: scrolling eats the lolly. The bites are Nano Banana edits of one
// photo with everything else locked. The lettering is Climate Crisis, a font
// with a real melting axis, so the words can go the same way as the ice.

const FLAVOURS = [
  { id: "straw", name: "Strawberry", bg: "#bff0da", ink: "#c3123e", text: "Strawberries, a bit of lemon, water. We tried adding things. It got worse.", price: "£2.80" },
  { id: "berry", name: "Blackberry", bg: "#f7ec4a", ink: "#43206b", text: "Blackberry and lemon. Your tongue will be purple for the afternoon. Plan round it.", price: "£2.80" },
  { id: "mango", name: "Mango", bg: "#ff4a32", ink: "#fff0c2", text: "Mango and chilli. Lovely, then a small surprise, then lovely again.", price: "£3" },
];
const STOPS = [
  { day: "Thu", place: "The lido, by the shallow end", time: "12 to 5" },
  { day: "Fri", place: "School gates. You know the ones", time: "3 to 4:30" },
  { day: "Sat", place: "The rec, during the cricket", time: "1 till they're gone" },
  { day: "Sun", place: "Wherever it's hottest. Ring us", time: "11 to 6" },
];

export function Lollies() {
  const root = useRef<HTMLElement>(null);
  const [temp, setTemp] = useState(24);

  useScroller(root, (sc, $) => {
    const pin = $("[data-eat]");
    const lolly = $("[data-lolly]");
    const looks = [...lolly.querySelectorAll<HTMLElement>("img")];
    const title = $("[data-title]");
    const hello = $("[data-hello]");
    const bites = [...pin.querySelectorAll<HTMLElement>("[data-bite]")];
    const stick = $("[data-stick]");
    const q1 = $("[data-q]");
    const a1 = $("[data-a]");
    const crumbs = makeCrumbs($<HTMLCanvasElement>("canvas"));
    let state = -1;
    let jolt = 0;
    let dir = 1;

    sc.pin(
      pin,
      (p) => {
        const now = p < 0.17 ? 0 : p < 0.36 ? 1 : 2;
        if (now !== state) {
          if (state >= 0 && now > state) {
            const box = lolly.getBoundingClientRect();
            const top = lolly.closest("[data-stage]")!.getBoundingClientRect().top;
            crumbs.burst(now === 1 ? 26 : 46, box.left + box.width * (now === 1 ? 0.72 : 0.5), box.top - top + box.height * (now === 1 ? 0.14 : 0.26));
            jolt = 1;
            dir = now === 1 ? 1 : -1;
          }
          state = now;
          looks.forEach((el, n) => (el.style.visibility = n === now ? "visible" : "hidden"));
        }
        // Every letter goes from crisp to a puddle.
        title.style.fontVariationSettings = `"YEAR" ${Math.round(mix(1979, 2050, ease(p, 0.03, 0.56)))}`;
        title.style.transform = `translate3d(0,${ease(p, 0.2, 0.6) * 9}vh,0)`;
        title.style.opacity = String(1 - ease(p, 0.54, 0.62));
        const g = ease(p, 0.02, 0.1);
        hello.style.opacity = String(1 - g);
        hello.style.visibility = g > 0.99 ? "hidden" : "visible";
        bites.forEach((el, n) => {
          const a = n ? 0.375 : 0.185;
          const b = n ? 0.54 : 0.355;
          const o = Math.min(ease(p, a, a + 0.025), 1 - ease(p, b - 0.02, b));
          el.style.opacity = String(o);
          el.style.visibility = o < 0.01 ? "hidden" : "visible";
          el.style.transform = `translate3d(0,${(1 - o) * 26}px,0) rotate(${n ? 3 : -3}deg)`;
        });
        // What's left goes over sideways, and there's a joke on the stick.
        const t = ease(p, 0.55, 0.67);
        lolly.style.setProperty("--fall", String(t));
        lolly.style.opacity = String(1 - ease(p, 0.6, 0.655));
        const st = ease(p, 0.59, 0.71);
        stick.style.opacity = String(ease(p, 0.59, 0.635));
        stick.style.transform = `translate(-50%,-50%) rotate(${mix(-90, -4, st)}deg) scale(${mix(0.3, 1, st)})`;
        q1.style.clipPath = `inset(0 ${(1 - ease(p, 0.7, 0.78)) * 100}% 0 0)`;
        a1.style.clipPath = `inset(0 ${(1 - ease(p, 0.86, 0.91)) * 100}% 0 0)`;
      },
      0,
    );
    sc.tick((dt) => {
      jolt = Math.max(0, jolt - dt * 1.7);
      lolly.style.setProperty("--jolt", `${(Math.sin(jolt * 22) * jolt * jolt * 13 * dir).toFixed(2)}deg`);
      const live = crumbs.step(dt, sc.w, sc.h);
      return live || jolt > 0;
    });

    // One flavour runs down over the last. The edge is a row of drips, each with its own idea of speed.
    const pour = $("[data-pour]");
    const skins = [...pour.querySelectorAll<HTMLElement>("[data-skin]")];
    const pops = [...pour.querySelectorAll<HTMLElement>("[data-pop]")];
    sc.pin(pour, (p) => {
      skins.forEach((el, n) => {
        const t = n ? span(p, n === 1 ? 0.2 : 0.6, n === 1 ? 0.45 : 0.85) : 1;
        el.style.clipPath = t >= 1 ? "none" : `path("${drips(sc.w, sc.h, t, n)}")`;
        el.style.visibility = t <= 0 ? "hidden" : "visible";
        el.inert = t < 0.7 || (n < 2 && p > (n ? 0.75 : 0.35));
        const mine = n ? ease(p, n === 1 ? 0.28 : 0.68, n === 1 ? 0.5 : 0.9) : ease(p, -0.1, 0.06);
        pops[n].style.transform = `rotate(${mix(n % 2 ? 9 : -9, 0, mine)}deg) translate3d(0,${mix(-5, 0, mine)}vh,0)`;
        (el.querySelector("[data-word]") as HTMLElement).style.fontVariationSettings = `"YEAR" ${Math.round(mix(2050, 1979, mine))}`;
      });
    });
    return () => {};
  });

  // Hotter is quicker, and it gets quicker quicker.
  const mins = Math.max(2, Math.round(26 * Math.exp(-(temp - 12) * 0.088)));
  const melt = span(temp, 12, 40);

  return (
    <main id="main" data-landing="lollies" ref={root} className={s.root}>
      <header className={s.bar}>
        <nav aria-label="Drip Dry">
          <a href="#flavours">Flavours</a>
          <a href="#quick">How long have I got?</a>
          <a href="#van">Where&rsquo;s the van?</a>
        </nav>
      </header>

      <section className={s.eat} data-eat id="top" aria-label="Eating a lolly">
        <div className={s.stage} data-stage>
          <h1 className={s.title} data-title>
            Drip
            <br />
            Dry
          </h1>
          <div className={s.lolly} data-lolly>
            {["straw", "straw-1", "straw-2"].map((x, n) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={x} src={src(`lollies/${x}`)} alt={n ? "" : "A strawberry ice lolly with slices of strawberry frozen in it"} fetchPriority={n ? "auto" : "high"} />
            ))}
          </div>
          <canvas className={s.crumbs} aria-hidden="true" />
          <p className={s.hello} data-hello>
            Real fruit on a real stick. You&rsquo;d better start scrolling, it&rsquo;s going.
          </p>
          <p className={s.bite} data-bite data-side="r">
            Straight in with the teeth. We respect that.
          </p>
          <p className={s.bite} data-bite data-side="l">
            Steady. There&rsquo;s a joke under there.
          </p>
          <div className={s.stick} data-stick>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src("lollies/stick")} alt="" />
            <p>
              <span data-q>What did the lolly say to the sun?</span>
              <b data-a>You win.</b>
            </p>
          </div>
        </div>
      </section>

      <section className={s.pour} data-pour id="flavours" aria-label="Three flavours">
        <div className={s.pourStage}>
          {FLAVOURS.map((f) => (
            <article key={f.id} className={s.skin} data-skin style={{ background: f.bg, color: f.ink }}>
              <h2 className={s.word} data-word style={{ "--k": f.name.length > 6 ? 1 : 1.85 } as React.CSSProperties}>
                {f.name}
              </h2>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={s.pop} data-pop src={src(`lollies/${f.id}`)} alt={`A ${f.name.toLowerCase()} lolly`} loading="lazy" />
              <p className={s.what}>{f.text}</p>
              <p className={s.price}>{f.price}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={s.quick} id="quick">
        <h2>How long have I got?</h2>
        <p className={s.mins} aria-live="polite" style={{ fontVariationSettings: `"YEAR" ${Math.round(mix(1979, 2050, melt))}` }}>
          {mins} min
        </p>
        <label className={s.heat}>
          <span>
            It&rsquo;s <b>{temp}°C</b> where you&rsquo;re standing. {temp > 34 ? "Eat it over a drain." : temp > 27 ? "Don't stop to take a photo." : temp > 19 ? "Time for a chat, not a story." : "You could post it to somebody."}
          </span>
          <input type="range" min={12} max={40} value={temp} onChange={(e) => setTemp(+e.target.value)} style={{ "--at": `${melt * 100}%` } as React.CSSProperties} />
        </label>
      </section>

      <section className={s.van} id="van">
        <h2>Where&rsquo;s the van?</h2>
        <ul>
          {STOPS.map((x) => (
            <li key={x.day}>
              <b>{x.day}</b>
              <span>{x.place}</span>
              <span>{x.time}</span>
            </li>
          ))}
        </ul>
        <p>Can&rsquo;t get to it? A box of twelve is £30, comes on dry ice, and doesn&rsquo;t last the weekend.</p>
      </section>

      <Next slug="lollies" />
      <Chip slug="lollies" />
    </main>
  );
}

const DRIPS = [0.1, 0.75, 0.3, 1, 0.45, 0.15, 0.85, 0.35, 0.6, 0.05, 0.95, 0.4, 0.2, 0.7];
/** A sheet of syrup t of the way down a w by h screen. */
function drips(w: number, h: number, t: number, seed: number) {
  const n = Math.max(5, Math.min(12, Math.round(w / 120)));
  const cw = w / n;
  const long = Math.min(h * 0.46, 420);
  // The slowest part of the edge still has to clear the bottom by the end.
  const base = t * (h + long * 0.35) - long * 0.25;
  let d = `M0,-10 L${w},-10 L${w},${base.toFixed(1)}`;
  for (let i = n - 1; i >= 0; i--) {
    const k = DRIPS[(i * 3 + seed * 5) % DRIPS.length];
    const y = base + k * long * Math.sin(clamp(t * 1.15) * Math.PI) ** 0.7;
    const x1 = (i + 1) * cw;
    const x0 = i * cw;
    const r = cw * 0.5;
    // Down the side of a drip, round its fat end, and back up into the notch.
    d += ` L${x1.toFixed(1)},${Math.max(base, y - r * 0.2).toFixed(1)} C${x1.toFixed(1)},${(y + r * 1.15).toFixed(1)} ${x0.toFixed(1)},${(y + r * 1.15).toFixed(1)} ${x0.toFixed(1)},${Math.max(base, y - r * 0.2).toFixed(1)}`;
  }
  return `${d} L0,${base.toFixed(1)} Z`;
}

/** Bits of ice and juice, when somebody takes a bite. */
function makeCrumbs(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  type Bit = { x: number; y: number; vx: number; vy: number; r: number; a: number; s: number; c: string; pts: number[] };
  let bits: Bit[] = [];
  let clean = true;
  const C = ["#f2415c", "#ff7d8c", "#ffc2c8", "#d91c40"];
  return {
    burst(n: number, x: number, y: number) {
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6;
        const v = 200 + Math.random() * 620;
        bits.push({
          x: x + (Math.random() - 0.5) * 70,
          y: y + (Math.random() - 0.5) * 70,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          r: Math.random() * 6,
          a: (Math.random() - 0.5) * 12,
          s: 4 + Math.random() ** 2 * 20,
          c: C[i % C.length],
          pts: Array.from({ length: 6 }, () => 0.6 + Math.random() * 0.5),
        });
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
        b.vy += 1700 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.r += b.a * dt;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.r);
        ctx.fillStyle = b.c;
        ctx.beginPath();
        b.pts.forEach((k, i) => ctx.lineTo(Math.cos((i / 6) * 6.283) * b.s * k, Math.sin((i / 6) * 6.283) * b.s * k));
        ctx.fill();
        ctx.restore();
      }
      bits = bits.filter((b) => b.y < h + 40);
      clean = !bits.length;
      return !clean;
    },
  };
}
