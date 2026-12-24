"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { fontReady, mix, smooth, useFrameSize, useReset } from "../navs/showpiece";
import s from "./loud.module.css";

/* ------------------------------------------------------------------ */
/* C12. Say it louder. The message is a poster that sets itself as you   */
/* type, every line cut to the full width by widening or squeezing the   */
/* letters themselves. The volume says how urgent it is: whisper and     */
/* it's a thin line in the corner, shout and it fills the wall. How loud */
/* you are is how fast you hear back.                                   */
/* ------------------------------------------------------------------ */

type Tone = { at: number; name: string; bg: number[]; ink: number[]; reply: string; sent: string };
const TONES: Tone[] = [
  { at: 0, name: "Whisper", bg: [214, 226, 235], ink: [52, 74, 97], reply: "We’ll write back within the week.", sent: "within the week" },
  { at: 0.25, name: "Murmur", bg: [244, 190, 204], ink: [104, 20, 58], reply: "You’ll hear from us in three days.", sent: "in the next three days" },
  { at: 0.5, name: "Talk", bg: [255, 209, 26], ink: [28, 24, 14], reply: "You’ll have an answer by tomorrow at six.", sent: "by tomorrow at six" },
  { at: 0.75, name: "Raise your voice", bg: [255, 122, 40], ink: [36, 10, 4], reply: "Ana will ring you before we close today.", sent: "before we close today" },
  { at: 1, name: "Shout", bg: [222, 30, 24], ink: [255, 244, 224], reply: "Ana puts the ink down and rings within the hour.", sent: "within the hour" },
];
const SAMPLE = "We need forty posters by Friday";
const EMPTY = "What do you need?";
/** Lines are made at this size and scaled, so only the letterforms ever change. */
const EM = 100;
const gapFor = (wide: number) => (0.16 + wide * 0.0011) * EM;

type Set = { text: string; x: number; y: number; k: number; sx: number; wide: number; heavy: number };

/** Break words into n lines as evenly as they'll go. */
function split(w: number[], n: number, gap: number) {
  const N = w.length;
  const sum = (a: number, b: number) => {
    let v = -gap;
    for (let i = a; i < b; i++) v += w[i] + gap;
    return v;
  };
  const goal = sum(0, N) / n;
  const best: number[][] = Array.from({ length: n + 1 }, () => Array(N + 1).fill(Infinity));
  const from: number[][] = Array.from({ length: n + 1 }, () => Array(N + 1).fill(0));
  best[0][0] = 0;
  for (let l = 1; l <= n; l++)
    for (let e = l; e <= N; e++)
      for (let b = l - 1; b < e; b++) {
        const c = best[l - 1][b] + (sum(b, e) - goal) ** 2;
        if (c < best[l][e]) {
          best[l][e] = c;
          from[l][e] = b;
        }
      }
  const lines: [number, number][] = [];
  for (let l = n, e = N; l > 0; l--) {
    lines.unshift([from[l][e], e]);
    e = from[l][e];
  }
  return lines;
}

export function LoudContactDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);
  const reachRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [loud, setLoud] = useState(0.5);
  const [reach, setReach] = useState("");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const [set, setSet] = useState<Set[]>([]);
  const now = useRef({ text: "", loud: 0.5 });

  const lay = useCallback(() => {
    const area = areaRef.current;
    const ruler = rulerRef.current;
    if (!area || !ruler) return;
    const L = now.current.loud;
    const caps = L > 0.62;
    const words = (now.current.text.trim() || EMPTY).split(/\s+/).map((w) => (caps ? w.toLocaleUpperCase("en-GB") : w));
    const heavy = Math.round(mix(120, 900, L) / 20) * 20;
    // How wide is each word when it's squeezed, plain and stretched?
    const size = [50, 100, 150].map((wide) => {
      ruler.style.fontVariationSettings = `"wght" ${heavy}, "wdth" ${wide}`;
      ruler.replaceChildren(
        ...words.map((w) => {
          const e = document.createElement("span");
          e.textContent = w;
          return e;
        }),
      );
      return Array.from(ruler.children, (e) => (e as HTMLElement).offsetWidth);
    });
    // Where the baseline falls in a line of this font, so lines can stand on it.
    const foot = document.createElement("span");
    foot.append("H", document.createElement("i"));
    ruler.replaceChildren(foot);
    const line = (foot.lastChild as HTMLElement).offsetTop;
    const grow = smooth(-0.08, 0.72, L);
    const W = area.clientWidth * mix(area.clientWidth < 600 ? 0.62 : 0.34, 1, grow);
    const H = area.clientHeight * mix(0.3, 1, grow);
    // Capitals stack tighter than letters with tails.
    const lead = caps ? 0.775 : 0.94;
    let pick: { score: number; lines: [number, number][]; r: number } | null = null;
    for (let n = 1; n <= Math.min(words.length, 9); n++) {
      const lines = split(size[1], n, gapFor(100));
      const natural = lines.map(([a, b]) => size[1].slice(a, b).reduce((v, w) => v + w + gapFor(100), -gapFor(100)));
      const tall = natural.reduce((v, w) => v + (W / w) * EM * lead, 0);
      const r = H / tall;
      const score = Math.abs(Math.log(r) + 0.06);
      if (!pick || score < pick.score) pick = { score, lines, r };
    }
    if (!pick) return;
    const out: Set[] = [];
    let y = area.clientHeight - H;
    const r = clamp(pick.r, 0.4, 1.9);
    for (const [a, b] of pick.lines) {
      const at = (i: number, wide: number) => (wide < 100 ? mix(size[0][i], size[1][i], (wide - 50) / 50) : mix(size[1][i], size[2][i], (wide - 100) / 50));
      const width = (wide: number) => {
        let v = -gapFor(wide);
        for (let i = a; i < b; i++) v += at(i, wide) + gapFor(wide);
        return v;
      };
      const k = (W / width(100)) * r;
      // The letters do the fitting. Anything left over is a hair of plain stretch.
      let lo = 50;
      let hi = 150;
      for (let i = 0; i < 14; i++) {
        const m = (lo + hi) / 2;
        if (width(m) * k < W) lo = m;
        else hi = m;
      }
      const wide = Math.round(lo);
      const sx = clamp(W / (width(wide) * k), 0.72, 1.22);
      let x = 0;
      const base = y + k * (EM * (caps ? 0.735 : 0.75) - line);
      for (let i = a; i < b; i++) {
        out.push({ text: words[i], x, y: base, k, sx, wide, heavy });
        x += (at(i, wide) + gapFor(wide)) * k * sx;
      }
      y += k * EM * lead;
    }
    setSet(out);
  }, []);

  useFrameSize(frameRef, lay);
  useEffect(() => {
    const f = frameRef.current;
    if (!f) return;
    let on = true;
    fontReady(f, "--ct-anybody", "900").then(() => window.setTimeout(() => on && lay(), 30));
    return () => {
      on = false;
    };
  }, [lay]);

  const say = (v: string) => {
    now.current.text = v;
    setText(v);
    setNote("");
    lay();
  };
  const turn = (v: number) => {
    now.current.loud = v;
    setLoud(v);
    lay();
  };
  const reset = () => {
    setSent(false);
    setReach("");
    setNote("");
    now.current = { text: "", loud: 0.5 };
    setText("");
    setLoud(0.5);
    lay();
  };
  useReset(playKey, reset);

  const i = Math.min(TONES.length - 2, Math.floor(loud * 4));
  const f = clamp(loud * 4 - i);
  const rgb = (k: "bg" | "ink") => `rgb(${TONES[i][k].map((v, n) => Math.round(mix(v, TONES[i + 1][k][n], smooth(0.25, 0.75, f)))).join(" ")})`;
  const tone = TONES[Math.round(loud * 4)];

  const send = () => {
    if (!now.current.text.trim()) {
      setNote("Say something first.");
      frameRef.current?.querySelector<HTMLElement>("textarea")?.focus();
      return;
    }
    if (!/\S+@\S+\.\S+/.test(reach) && reach.replace(/\D/g, "").length < 9) {
      setNote(reach ? "We can’t reach you on that. Is a bit missing?" : "Where do we answer?");
      reachRef.current?.focus();
      return;
    }
    setNote("");
    setSent(true);
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const fr = frameRef.current;
    if (!fr) return;
    await g.wait(700);
    await g.move(fr.querySelector("textarea"), 800);
    await g.click();
    for (let n = 1; n <= SAMPLE.length; n++) {
      say(SAMPLE.slice(0, n));
      await g.wait(SAMPLE[n - 1] === " " ? 130 : 62);
    }
    await g.wait(500);
    const fader = fr.querySelector<HTMLElement>("[data-fader]");
    if (!fader) return;
    const y = (fader.getBoundingClientRect().top + fader.offsetHeight / 2 - fr.getBoundingClientRect().top) / fr.getBoundingClientRect().height;
    const x = (v: number) => (fader.getBoundingClientRect().left - fr.getBoundingClientRect().left + fader.getBoundingClientRect().width * mix(0.04, 0.96, v)) / fr.getBoundingClientRect().width;
    const slide = async (to: number, ms: number) => {
      const from = now.current.loud;
      const n = Math.round(ms / 50);
      for (let k = 1; k <= n; k++) {
        const v = mix(from, to, smooth(0, 1, k / n));
        turn(Math.round(v * 50) / 50);
        await g.move([x(v), y], 34);
      }
    };
    await g.move([x(0.5), y], 600);
    g.down();
    await slide(0, 900);
    await g.wait(700);
    await slide(1, 1500);
    g.up();
    await g.wait(900);
    await g.move(reachRef.current, 600);
    for (const n of ["60", "600 5", "600 55", "600 555 0", "600 555 012"]) {
      setReach(n);
      await g.wait(110);
    }
    await g.wait(250);
    await g.move(fr.querySelector("[data-send]"), 500);
    await g.click();
    await g.wait(1800);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.ld, sent && s.sent)} style={{ "--bg": rgb("bg"), "--ink": rgb("ink") } as CSSProperties}>
      {/* The wall outside, where it ends up. */}
      <div className={s.wall} aria-hidden="true">
        <p>
          Lost: one goose. <b>Answers to nothing.</b>
        </p>
        <p>
          Dance. Saturday. <b>Bring the good shoes.</b>
        </p>
        <p>
          Piano, <b>free,</b> second floor, no lift.
        </p>
      </div>
      <div className={s.sheet}>
        <p className={s.brand}>
          <b>Bando</b> <span>
            Poster printers<i> since the town crier retired</i>
          </span>
        </p>
        <h3 className={s.sr}>{EMPTY}</h3>
        <div ref={areaRef} className={cx(s.area, loud > 0.9 && s.shout)} aria-hidden="true">
          <div key={loud > 0.9 ? text.length : "calm"}>
            {set.map((w, n) => (
              <span
                key={n}
                style={{
                  transform: `translate(${w.x.toFixed(1)}px, ${w.y.toFixed(1)}px) scale(${(w.k * w.sx).toFixed(4)}, ${w.k.toFixed(4)})`,
                  fontVariationSettings: `"wght" ${w.heavy}, "wdth" ${w.wide}`,
                }}
              >
                {w.text}
              </span>
            ))}
          </div>
        </div>
        <div ref={rulerRef} className={s.ruler} aria-hidden="true" />
      </div>

      <form
        className={s.desk}
        noValidate
        inert={sent}
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <label className={s.words}>
          Your message
          <textarea rows={2} maxLength={90} placeholder="Posters, by when, how many" value={text} onChange={(e) => say(e.target.value.replace(/\n/g, " "))} />
        </label>
        <div className={s.vol}>
          <label htmlFor="loud-vol">
            How loud? <b>{tone.name}</b>
          </label>
          <div className={s.fader} data-fader>
            <svg viewBox="0 0 300 44" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 40L300 4V44H0Z" fill="#4b4b48" />
              <path d="M0 40L300 4V44H0Z" fill="var(--bg)" style={{ clipPath: `inset(0 ${(100 - mix(4, 96, loud)).toFixed(1)}% 0 0)` }} />
            </svg>
            <input id="loud-vol" type="range" min={0} max={1} step={0.02} value={loud} aria-valuetext={`${tone.name}. ${tone.reply}`} onChange={(e) => turn(+e.target.value)} />
          </div>
          <p aria-live="polite">{tone.reply}</p>
        </div>
        <div className={s.end}>
          <label className={s.reach}>
            Phone or email
            <input ref={reachRef} autoComplete="tel" value={reach} aria-invalid={!!note} onChange={(e) => (setReach(e.target.value), setNote(""))} />
          </label>
          <button type="submit" data-send>
            Paste it up
          </button>
          <p role="alert">{note}</p>
        </div>
      </form>

      <div className={s.thanks} inert={!sent} aria-live="polite">
        {sent && (
          <>
            <p>
              <b>Heard you.</b> It’s on the wall outside, and you’ll get an answer on {reach} {tone.sent}.
            </p>
            <button type="button" onClick={reset}>
              Say something else
            </button>
          </>
        )}
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
