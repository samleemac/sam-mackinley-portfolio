"use client";

import { useEffect, useRef, useState } from "react";
import { ease, mix, src, useScroller } from "./scroll";
import { Chip, Next } from "./Shell";
import s from "./photography.module.css";

// Mara Quill: every photo has the next one inside it. Each was made with a
// flat magenta panel dead square to the camera; that panel's been cut out, so
// the next photo sits behind the hole, and scrolling flies the camera in.

/** The hole in each photo, as fractions of it: left, top, width, height. */
const HOLES = [
  [0.36912, 0.20915, 0.26507, 0.3366],
  [0.38787, 0.36078, 0.2239, 0.2],
  [0.34301, 0.31111, 0.31397, 0.38039],
  [0.35478, 0.24902, 0.29559, 0.36275],
  [0.40404, 0.38366, 0.175, 0.23856],
];
const SHOTS = [
  { name: "My front room", text: "Late sun, one chair", film: "50mm, f/8, a slow half second" },
  { name: "Net store", text: "Ten minutes after the rain", film: "50mm, f/4, four seconds" },
  { name: "The pass", text: "Too cold to change the film twice", film: "35mm, f/5.6, 1/500" },
  { name: "Corner café", text: "Shut, but the light was on", film: "50mm, f/2, 1/30, held my breath" },
  { name: "Reception", text: "I carried that telly a mile", film: "50mm, f/11, 1/60" },
];
const PRINTS = [
  ["boardwalk", "Boardwalk"],
  ["lisbon-dome", "Lisbon, looking up"],
  ["dunes", "Dunes"],
  ["madrid", "Madrid"],
  ["copenhagen-palace", "Copenhagen"],
  ["sofia-sun", "Sofia, evening"],
  ["canal", "Canal"],
  ["newyork", "New York"],
  ["field", "Field"],
  ["paris", "Paris"],
  ["sofia-hall", "Sofia, indoors"],
  ["boston", "Boston"],
];
const W = 16;
const H = 9;
type T = { k: number; x: number; y: number }; // where a photo's top left is, and its scale, in another photo's units
/** Photo n+1, sitting behind the hole in photo n and just covering it. */
const child = (n: number): T => {
  const [l, t, w, h] = HOLES[n % 5];
  const k = Math.max(w, h) * 1.004;
  return { k, x: (l + w / 2) * W - (W * k) / 2, y: (t + h / 2) * H - (H * k) / 2 };
};

export function Photography() {
  const root = useRef<HTMLElement>(null);
  const box = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [what, setWhat] = useState("a portrait");
  const [when, setWhen] = useState("the spring");
  const [how, setHow] = useState("not smiling");
  const [sent, setSent] = useState(false);

  const api = useScroller(root, (sc, $) => {
    const pin = $("[data-zoom]");
    const cv = $<HTMLCanvasElement>("[data-photos]");
    const ctx = cv.getContext("2d", { alpha: false })!;
    const name = $("[data-title]");
    const caps = [...pin.querySelectorAll<HTMLElement>("[data-cap]")];
    const dots = [...pin.querySelectorAll<HTMLElement>("[data-dot]")];
    const hint = $("[data-hint]");
    const small = window.innerWidth * Math.min(2, window.devicePixelRatio || 1) < 1500;
    let q = 0;
    const draw = () => render(q);
    const pics = HOLES.map((_, n) => {
      const im = new Image();
      im.onload = draw;
      im.src = src(`photography/z${n + 1}${small ? "-s" : ""}`);
      return im;
    });

    /** What the camera sees of photo n when it's looking at the whole of it. */
    const view = (n: number, a: number) => {
      const vh = a > W / H ? W / a : H;
      const vw = vh * a;
      const [l, , w] = HOLES[n % 5];
      const cx = Math.min(W - vw / 2, Math.max(vw / 2, a > 1.2 ? W / 2 : (l + w / 2) * W));
      return { w: vw, cx, cy: H / 2 };
    };

    function render(p: number) {
      const d = Math.min(2, window.devicePixelRatio || 1);
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      const kk = Math.min(d, Math.sqrt(3.4e6 / Math.max(1, w * h)));
      if (cv.width !== Math.round(w * kk) || cv.height !== Math.round(h * kk)) {
        cv.width = Math.round(w * kk);
        cv.height = Math.round(h * kk);
      }
      const cw = cv.width;
      const ch = cv.height;
      const a = cw / ch;
      const all = Math.min(4.9999, Math.max(0, ease(p, 0.02, 0.1) * 0.12 + (Math.max(0, p - 0.05) / 0.85) * 4.88));
      const n = Math.floor(all);
      const f = all - n;
      // Linger on each photo, hurry between them.
      const t = f - (0.72 * Math.sin(f * Math.PI * 2)) / (Math.PI * 2);
      const from = view(n, a);
      const m = child(n);
      const c = view(n + 1, a);
      const to = { w: c.w * m.k, cx: m.x + c.cx * m.k, cy: m.y + c.cy * m.k };
      // A steady zoom about one fixed point, so it feels like walking in and not like sliding.
      const vw = from.w * Math.pow(to.w / from.w, t);
      const g = (from.w - vw) / (from.w - to.w);
      const cx = mix(from.cx, to.cx, g);
      const cy = mix(from.cy, to.cy, g);
      const s0 = cw / vw;
      const put = (pic: number, tr: T) => {
        const im = pics[((pic % 5) + 5) % 5];
        const x = (tr.x - cx) * s0 + cw / 2;
        const y = (tr.y - cy) * s0 + ch / 2;
        const iw = W * tr.k * s0;
        const ih = H * tr.k * s0;
        if (!im.naturalWidth || x > cw || y > ch || x + iw < 0 || y + ih < 0) return;
        // Only the part that's on screen, or a phone would be asked to draw something the size of a house.
        const u0 = Math.max(0, -x / iw);
        const v0 = Math.max(0, -y / ih);
        const u1 = Math.min(1, (cw - x) / iw);
        const v1 = Math.min(1, (ch - y) / ih);
        const nw = im.naturalWidth;
        const nh = im.naturalHeight;
        ctx.drawImage(im, u0 * nw, v0 * nh, (u1 - u0) * nw, (v1 - v0) * nh, x + u0 * iw, y + v0 * ih, (u1 - u0) * iw, (v1 - v0) * ih);
      };
      ctx.imageSmoothingQuality = "high";
      ctx.fillStyle = "#161312";
      ctx.fillRect(0, 0, cw, ch);
      // Four photos deep, so there's always something in the frame that's in the frame.
      const deep: T[] = [m];
      for (let i = 1; i < 4; i++) {
        const c2 = child(n + i);
        const o = deep[i - 1];
        deep.push({ k: o.k * c2.k, x: o.x + c2.x * o.k, y: o.y + c2.y * o.k });
      }
      for (let i = 3; i > 0; i--) put(n + i + 1, deep[i]);
      put(n + 1, m);
      put(n, { k: 1, x: 0, y: 0 });
      if (n > 0 || f > 0) {
        const up = child(n + 4);
        if (n > 0) put(n - 1, { k: 1 / up.k, x: -up.x / up.k, y: -up.y / up.k });
      }

      // The shutter: nine blades, closing on the way out.
      const shut = ease(p, 0.915, 0.985);
      if (shut > 0) {
        const R = Math.hypot(cw, ch) * 0.56 * (1 - shut);
        const far = Math.hypot(cw, ch);
        const N = 9;
        const spin = shut * 1.15;
        ctx.save();
        ctx.translate(cw / 2, ch / 2);
        for (let i = 0; i < N; i++) {
          ctx.save();
          ctx.rotate((i / N) * Math.PI * 2 + spin);
          const half = Math.tan(Math.PI / N) * R;
          ctx.beginPath();
          ctx.moveTo(-half, -R);
          ctx.lineTo(far, -R);
          ctx.lineTo(far, -far);
          ctx.lineTo(-half - far * 0.5, -far * 1.2);
          ctx.closePath();
          ctx.fillStyle = i % 2 ? "#1b1716" : "#131010";
          ctx.fill();
          ctx.strokeStyle = "#3b3431";
          ctx.lineWidth = 1.5 * kk;
          ctx.beginPath();
          ctx.moveTo(-half, -R);
          ctx.lineTo(far, -R);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }

      const now = Math.round(all) % 5;
      const near = 1 - Math.min(1, Math.abs(all - Math.round(all)) / 0.36);
      caps.forEach((el, i) => {
        el.style.opacity = String(i === now ? ease(near, 0.1, 0.6) * (1 - shut) : 0);
        el.style.visibility = i === now && near > 0.02 ? "visible" : "hidden";
      });
      dots.forEach((el, i) => el.toggleAttribute("data-on", i === now));
      const go = ease(p, 0.02, 0.085);
      name.style.opacity = String(1 - go);
      name.style.visibility = go > 0.99 ? "hidden" : "visible";
      name.style.setProperty("--go", String(go));
      hint.style.opacity = String(1 - go);
    }
    sc.pin(
      pin,
      (p) => {
        q = p;
        render(p);
      },
      0,
    );

    const dark = $("[data-dark]");
    const cards = [...dark.querySelectorAll<HTMLElement>("[data-print]")];
    for (const el of cards) sc.pass(el, (p) => el.style.setProperty("--dev", String(ease(p, 0.16, 0.52))), 1);
    const cols = [...dark.querySelectorAll<HTMLElement>("[data-col]")];
    sc.pass(dark, (p, x) => cols.forEach((el, i) => (el.style.transform = x.w > 899 && !x.still ? `translate3d(0,${(p - 0.5) * [-60, 90, -20][i]}px,0)` : "none")));
    return () => {};
  });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (open !== null && !el.open) el.showModal();
    if (open === null && el.open) el.close();
  }, [open]);
  const step = (d: number) => setOpen((n) => (n === null ? n : (n + d + PRINTS.length) % PRINTS.length));
  const cols = [0, 1, 2].map((c) => PRINTS.map((p, i) => ({ p, i })).filter((x) => x.i % 3 === c));

  return (
    <main id="main" data-landing="photography" ref={root} className={s.root}>
      <section className={s.zoom} data-zoom id="top" aria-label="Five photographs, one inside another">
        <div className={s.stage}>
          <header className={s.rebate}>
            <a href="#top">MQ 400</a>
            <nav aria-label="Mara Quill">
              <a href="#darkroom">Darkroom</a>
              <a href="#ask">Ask her</a>
            </nav>
          </header>
          <div className={s.window}>
            <canvas data-photos role="img" aria-label="A picture on a wall, with a harbour in it, with a mountain pass on its billboard, and so on" />
            <h1 className={s.title} data-title>
              <span>Mara</span> <span>Quill</span>
            </h1>
          </div>
          <div className={s.rebate}>
            <div className={s.caps}>
              {SHOTS.map((x) => (
                <p key={x.name} data-cap>
                  <b>{x.name}.</b> <span>{x.text}.</span> <i>{x.film}</i>
                </p>
              ))}
            </div>
            <p className={s.hint} data-hint>
              Scroll in
            </p>
            <ol className={s.dots}>
              {SHOTS.map((x, n) => (
                <li key={x.name}>
                  <button type="button" data-dot aria-label={x.name} onClick={() => api.current?.goto(root.current!.querySelector("[data-zoom]"), n ? 0.05 + (n / 4.88) * 0.85 : 0)}>
                    {n + 1}A
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className={s.dark} data-dark id="darkroom">
        <h2>Shut the door, they&rsquo;re developing</h2>
        <p>
          Twelve prints, still wet. Point at one to put the light on, or pick it up. <span>(These twelve are real photos, and Sam took them.)</span>
        </p>
        <div className={s.cols}>
          {cols.map((c, n) => (
            <div key={n} data-col className={s.col}>
              {c.map(({ p, i }) => (
                <button key={p[0]} type="button" data-print className={s.print} onClick={() => setOpen(i)} aria-label={`Look at ${p[1]}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/studio/media/ph-${p[0]}.webp`}
                    srcSet={`/studio/media/ph-${p[0]}-s.webp 405w, /studio/media/ph-${p[0]}.webp 1050w`}
                    sizes="(max-width: 899px) 46vw, 30vw"
                    alt={p[1]}
                    loading="lazy"
                    width={1050}
                    height={1400}
                  />
                </button>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className={s.ask} id="ask">
        <h2 className={s.sr}>Ask her</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
        >
          <p className={s.line}>
            Dear Mara, I&rsquo;d like <Pick label="What" value={what} set={setWhat} all={["a portrait", "a print", "my shop", "my dog", "a wedding"]} /> in{" "}
            <Pick label="When" value={when} set={setWhen} all={["the spring", "the summer", "the autumn", "bad weather"]} end="," /> and I&rsquo;d rather be{" "}
            <Pick label="How" value={how} set={setHow} all={["not smiling", "caught laughing", "seen from behind", "somewhere else"]} end="." />
          </p>
          <div className={s.send}>
            <button type="submit">Post it to her</button>
            <p aria-live="polite">
              {!sent
                ? "She answers on Thursdays."
                : what === "a wedding"
                  ? "She doesn't do weddings. She knows somebody lovely who does."
                  : "She'd write back on Thursday. She's made up, so don't wait in."}
            </p>
          </div>
        </form>
      </section>

      <Next slug="photography" />
      <Chip slug="photography" />

      <dialog
        ref={box}
        className={s.box}
        aria-label="Photograph"
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && setOpen(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        {open !== null ? (
          <figure key={open}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/studio/media/ph-${PRINTS[open][0]}.webp`} alt={PRINTS[open][1]} width={1050} height={1400} />
            <figcaption>
              <span>{PRINTS[open][1]}</span>
              <button type="button" onClick={() => step(-1)}>
                Back one
              </button>
              <button type="button" onClick={() => step(1)}>
                Next
              </button>
              <button type="button" onClick={() => setOpen(null)}>
                Put it down
              </button>
            </figcaption>
          </figure>
        ) : null}
      </dialog>
    </main>
  );
}

function Pick({ label, value, set, all, end = "" }: { label: string; value: string; set: (v: string) => void; all: string[]; end?: string }) {
  return (
    <span className={s.hold}>
      <span className={s.pick}>
        <span aria-hidden="true">{value}</span>
        <select aria-label={label} value={value} onChange={(e) => set(e.target.value)}>
          {all.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </span>
      {end}
    </span>
  );
}
