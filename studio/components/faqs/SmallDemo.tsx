"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { family, fontReady, mix, settled, smooth, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { CLAUSES, FILLER } from "./clauses";
import s from "./small.module.css";

/* ------------------------------------------------------------------ */
/* Q3. The small print, out loud. A real page of terms, set as small as   */
/* they always are. Ask a question and the clause that answers it swells  */
/* up out of the page, sheds everything that isn't the point, and the     */
/* words that matter fly together into a sentence you can read across     */
/* the room. The rest of the page moves over to make space.              */
/* ------------------------------------------------------------------ */

type Word = { text: string; key: number; x: number; y: number; w: number };
type Big = Word & { from: number };
type Block = { clause: number; y: number; lines: number; words: Word[] };

/** Split "a {1:kept word} b" into runs. */
const runs = (s_: string) => s_.split(/(\{\d+:[^}]+\})/).flatMap((p) => {
  const m = /^\{(\d+):([^}]+)\}$/.exec(p);
  return m ? [{ text: m[2], key: +m[1] }] : p.split(/\s+/).filter(Boolean).map((text) => ({ text, key: 0 }));
});
const flat = (s_: string) => s_.replace(/\{\d+:([^}]+)\}/g, "$1");
const INK = "#15181c";
const HI = "#ff6fae";

export function SmallDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pick, setPick] = useState(-1);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    font: "serif",
    size: 8,
    lead: 11,
    /** Where the page of terms sits. */
    box: { x: 0, y: 0, w: 100, h: 100 },
    blocks: [] as Block[],
    big: [] as { size: number; lead: number; words: Big[]; tall: number }[],
    cur: -1,
    next: -1,
    open: { x: 0, v: 0 } as Spring,
  });

  const layout = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.w) return;
    const up = c.w < c.h;
    const low = !up && c.h < 430;
    c.size = up ? Math.max(6.6, c.w * 0.0168) : Math.max(low ? 6 : 6.4, Math.min(c.w * 0.0066, c.h * 0.0116));
    c.lead = c.size * 1.36;
    c.box = up ? { x: 20, y: c.h * 0.375, w: c.w - 40, h: c.h * 0.6 } : { x: c.w * 0.385, y: c.h * 0.055, w: c.w * 0.575, h: c.h * 0.89 };
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.font = `400 ${c.size}px ${c.font}`;
    const gap = g.measureText(" ").width;
    // Column by column of nothing anyone reads, with the four that matter spread through it.
    const order: { clause: number; text: string }[] = [];
    FILLER.forEach((f, i) => {
      order.push({ clause: -1, text: f });
      if (i % 3 === 1) order.push({ clause: (i - 1) / 3, text: CLAUSES[(i - 1) / 3].small });
    });
    const need = Math.ceil(c.box.h / c.lead);
    c.blocks = [];
    let y = 0;
    let at = 0;
    while (at < order.length || y / c.lead < need) {
      const o = at < order.length ? order[at] : { clause: -1, text: FILLER[(at * 5) % FILLER.length] };
      at++;
      const words: Word[] = [];
      let x = 0;
      let line = 0;
      let start = 0;
      // Set solid and justified, for authenticity.
      const justify = (end: number) => {
        const n = end - start - 1;
        const spare = c.box.w - (x - gap);
        if (n > 0) for (let i = start; i < end; i++) words[i].x += (spare * (i - start)) / n;
      };
      for (const r of runs(o.text)) {
        const w = g.measureText(r.text).width;
        // A comma after a kept word belongs to it.
        const tight = /^[.,)]/.test(r.text);
        if (x + w > c.box.w && x > 0 && !tight) {
          justify(words.length);
          x = 0;
          line++;
          start = words.length;
        }
        if (tight) x -= gap;
        words.push({ text: r.text, key: r.key, x, y: line * c.lead, w });
        x += w + gap;
      }
      c.blocks.push({ clause: o.clause, y, lines: line + 1, words });
      y += (line + 1) * c.lead + c.lead * 0.5;
      if (at > 60) break;
    }
    // Start the page so the first thing you see isn't the first thing in it.
    c.big = CLAUSES.map((q, i) => {
      const b = c.blocks.find((v) => v.clause === i)!;
      let size = up ? c.w * 0.122 : Math.min(c.w * 0.062, c.h * 0.118);
      for (;;) {
        g.font = `600 ${size}px ${c.font}`;
        const sp = g.measureText(" ").width * 0.86;
        const lead = size * 1.02;
        const words: Big[] = [];
        let x = 0;
        let line = 0;
        for (const r of runs(q.plain)) {
          const list = r.key ? r.text.split(" ") : [r.text];
          list.forEach((text, k) => {
            const w = g.measureText(text).width;
            // Punctuation stays with its word.
            const tight = /^[.,]/.test(text);
            if (x + w > c.box.w && x > 0 && !tight) {
              x = 0;
              line++;
            }
            words.push({ text, key: r.key, from: r.key ? b.words.findIndex((v) => v.key === r.key) : -1, x: tight ? x - sp : x, y: line * lead, w: k });
            x += w + (tight ? 0 : sp);
          });
        }
        const tall = (line + 1) * lead;
        if (tall < c.box.h * (up ? 0.72 : 0.8) || size < 20) return { size, lead, words, tall };
        size *= 0.95;
      }
    });
  };

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.blocks.length) return;
    const { box, size, lead } = c;
    const v = c.open.x;
    const e = clamp(v);
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    g.save();
    g.beginPath();
    g.rect(0, box.y - lead, c.w, box.h + lead * 2);
    g.clip();
    const pick_ = c.cur;
    const b = pick_ >= 0 ? c.blocks.find((q) => q.clause === pick_)! : null;
    const big = pick_ >= 0 ? c.big[pick_] : null;
    // The page slides so there's room for it, and shoves everything else apart.
    const small = b ? b.lines * lead : 0;
    const room = big ? Math.max(0, big.tall + size * 9 - small) : 0;
    const grown = room * smooth(0, 0.8, v) * (v > 1 ? 1 + (v - 1) * 0.6 : 1);
    const top = b && big ? mix(0, box.h * 0.5 - (b.y + small / 2) - 0, e) : 0;
    g.textBaseline = "alphabetic";
    for (const q of c.blocks) {
      if (q === b) continue;
      const after = b && q.y > b.y;
      const y0 = box.y + q.y + top + (b ? (after ? grown / 2 : -grown / 2) : 0) + size;
      if (y0 > box.y + box.h + 40 || y0 + q.lines * lead < box.y - 40) continue;
      g.font = `400 ${size}px ${c.font}`;
      g.fillStyle = INK;
      g.globalAlpha = 1 - e * 0.52;
      for (const w of q.words) g.fillText(w.text, box.x + w.x, y0 + w.y);
    }
    g.globalAlpha = 1;
    if (b && big) {
      const y0 = box.y + b.y + top + size;
      const mid = box.y + box.h * 0.5;
      const topBig = mid - big.tall / 2 + big.size * 0.78;
      // Highlighter first, swept across the clause.
      const mark = smooth(0, 0.3, v) * (1 - smooth(0.34, 0.6, v));
      if (mark > 0.01) {
        g.fillStyle = HI;
        g.globalAlpha = 0.75 * (1 - smooth(0.34, 0.6, v));
        for (let i = 0; i < b.lines; i++) {
          const part = clamp(smooth(0, 0.3, v) * b.lines * 1.15 - i);
          g.fillRect(box.x - 3, y0 + i * lead - size * 0.86, (box.w + 6) * part, lead * 0.97);
        }
        g.globalAlpha = 1;
      }
      // Words that aren't the point fall out of the bottom.
      const out = smooth(0.26, 0.62, v);
      g.font = `400 ${size}px ${c.font}`;
      b.words.forEach((w, i) => {
        if (w.key && out > 0) return;
        const late = ((i * 37) % 23) / 23;
        const f = clamp(out * 1.7 - late * 0.7);
        if (f >= 1) return;
        g.fillStyle = INK;
        g.globalAlpha = 1 - f;
        g.fillText(w.text, box.x + w.x + (late - 0.5) * 40 * f, y0 + w.y + f * f * 90);
      });
      g.globalAlpha = 1;
      // The ones that are fly to where they belong, growing as they go.
      big.words.forEach((w, i) => {
        const X = box.x + w.x;
        const Y = topBig + w.y;
        if (w.from < 0) {
          const f = smooth(0.62, 0.98, v - (i / big.words.length) * 0.1);
          if (f <= 0) return;
          g.font = `600 ${big.size}px ${c.font}`;
          g.fillStyle = INK;
          g.globalAlpha = f;
          g.fillText(w.text, X, Y + (1 - f) * big.size * 0.3);
          g.globalAlpha = 1;
          return;
        }
        if (out <= 0) return;
        const o = b.words[w.from];
        const f = smooth(0.26, 0.92, v - (i / big.words.length) * 0.08);
        const over = v > 1 ? (v - 1) * 0.5 : 0;
        const z = size * Math.pow(big.size / size, f) * (1 + over);
        const lift = Math.sin(f * Math.PI) * big.size * 0.55 * (i % 2 ? -1 : 0.7);
        const x = mix(box.x + o.x + (w.w ? (o.w * w.w) / 2 : 0), X, f);
        const y = mix(y0 + o.y, Y, f) + lift;
        // Marker stays on the words that came from the page.
        g.font = `600 ${z}px ${c.font}`;
        const wd = g.measureText(w.text).width;
        g.fillStyle = HI;
        g.globalAlpha = 0.55 + 0.45 * f;
        g.beginPath();
        const pad = z * 0.09;
        const sk = z * 0.05 * f;
        g.moveTo(x - pad, y - z * 0.72 + sk);
        g.lineTo(x + wd + pad, y - z * 0.76);
        g.lineTo(x + wd + pad * 0.7, y + z * 0.2 - sk);
        g.lineTo(x - pad * 1.2, y + z * 0.23);
        g.fill();
        g.globalAlpha = 1;
        g.fillStyle = INK;
        g.fillText(w.text, x, y);
      });
    }
    g.restore();
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.blocks.length) return false;
    if (c.next !== c.cur) {
      // Put the last one back before getting the next one out.
      if (c.cur < 0 || c.open.x < 0.02) {
        c.cur = c.next;
        c.open = { x: 0, v: 0 };
      } else {
        c.open.x = Math.max(0, c.open.x - dt * 3.4);
        draw();
        return true;
      }
    }
    const to = c.cur >= 0 ? 1 : 0;
    spring(c.open, to, 15, 6.1, dt);
    if (settled(c.open, to, 0.001)) c.open = { x: to, v: 0 };
    draw();
    return c.open.x !== to || c.open.v !== 0;
  });

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    const f = frameRef.current;
    if (!f) return;
    c.w = w;
    c.h = h;
    c.k = Math.max(1.5, fit(canvasRef.current, w, h));
    const cv = canvasRef.current;
    if (cv) {
      // Print this small needs every pixel it can get.
      cv.width = Math.round(w * c.k);
      cv.height = Math.round(h * c.k);
    }
    c.font = family(f, "--fq-news");
    const go = () => {
      if (!frameRef.current) return;
      layout();
      draw();
      wake();
    };
    go();
    Promise.all([fontReady(f, "--fq-news", "400"), fontReady(f, "--fq-news", "600")]).then(go);
  });

  const ask = (i: number) => {
    const c = st.current;
    c.next = i;
    setPick(i);
    if (still()) {
      c.cur = i;
      c.open = { x: i >= 0 ? 1 : 0, v: 0 };
      draw();
    } else wake();
  };
  useReset(playKey, () => {
    const c = st.current;
    c.cur = -1;
    c.open = { x: 0, v: 0 };
    ask(-1);
  });
  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1400);
    for (const [i, hold] of [[0, 4300], [1, 4500], [2, 3600]]) {
      await g.move(f.querySelector(`[data-ask="${i}"]`), 800);
      await g.click();
      await g.wait(hold);
    }
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.sm)}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className={s.side}>
        <p className={s.brand}>
          <b>Gimnasio Hierro</b> terms, all 41 of them
        </p>
        <h3>We’ll read the small print for you.</h3>
        <ul>
          {CLAUSES.map((q, i) => (
            <li key={q.q}>
              <button type="button" data-ask={i} aria-expanded={pick === i} onClick={() => ask(pick === i ? -1 : i)}>
                {q.q}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p className={s.hear} aria-live="polite">
        {pick >= 0 ? flat(CLAUSES[pick].plain) : ""}
      </p>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
