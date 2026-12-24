"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { dprFor, family, fontReady, loadImage, mix, settled, smooth, spring, still, useFrameSize, useLoop, useReset, type Spring } from "./showpiece";
import s from "./bigtype.module.css";

/* ------------------------------------------------------------------ */
/* N24. Big type nav. The menu is six words, each as wide as the page.  */
/* The one you're on takes all the height there is, with its city       */
/* inside the letters, and the rest squash to make room. Press and the  */
/* letters fatten until the picture has burst out of them. The word     */
/* stays as the title and the other five stay as the menu.              */
/* ------------------------------------------------------------------ */

type City = { name: string; photo: string; fy: number; who: string; line: string; walks: [string, string][] };
const CITIES: City[] = [
  { name: "Lisbon", photo: "ph-lisbon-dome", fy: 0.72, who: "Rita", line: "Rita grew up on the hill the tram can’t manage.", walks: [["Down to the river, slowly", "3 h, €26"], ["Tiles, and who stole them", "2 h, €20"], ["Lunch at the wrong time", "4 h, €48"]] },
  { name: "Paris", photo: "ph-paris", fy: 0.42, who: "Bastien", line: "Bastien will not take you to the tower. Ask him why.", walks: [["The canal before breakfast", "2 h, €22"], ["Bakeries, in order", "3 h, €38"], ["Everything after midnight", "3 h, €34"]] },
  { name: "Copenhagen", photo: "ph-copenhagen-dome", fy: 0.45, who: "Signe", line: "Signe walks fast. You’ll be warm by the second bridge.", walks: [["Five harbours", "3 h, €30"], ["Chairs worth crossing town for", "2 h, €24"], ["A swim, then a pastry", "2 h, €20"]] },
  { name: "Madrid", photo: "ph-madrid", fy: 0.45, who: "Chema", line: "Chema starts late, because the city does.", walks: [["Balconies and gossip", "2 h, €20"], ["One street, nine bars", "4 h, €42"], ["The park when it’s shut", "2 h, €22"]] },
  { name: "Sofia", photo: "ph-sofia-domes", fy: 0.52, who: "Desi", line: "Desi has a key to a roof. That’s all we can say.", walks: [["Domes, then dumplings", "3 h, €24"], ["The yellow bricks", "2 h, €16"], ["Up the mountain by tram", "5 h, €36"]] },
  { name: "Boston", photo: "ph-boston", fy: 0.5, who: "Marguerite", line: "Marguerite knows which steps you can sit on.", walks: [["Brick by brick", "2 h, €28"], ["Clams and an argument", "3 h, €44"], ["The long way to the harbour", "3 h, €32"]] },
];
const N = CITIES.length;

export function BigTypeNavDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const links = useRef<Array<HTMLAnchorElement | null>>([]);
  const infoRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(-1);
  const [saved, setSaved] = useState<string[]>([]);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    page: -1,
    over: -1,
    held: 0,
    ring: -1,
    drag: false,
    font: "sans-serif",
    glyph: CITIES.map(() => ({ l: 0, w: 1, a: 1 })),
    imgs: CITIES.map(() => null as HTMLImageElement | null),
    rows: CITIES.map(() => ({ h: { x: 0, v: 0 } as Spring, open: { x: 0, v: 0 } as Spring, y: 0, now: 0 })),
    lean: { x: 0, v: 0 } as Spring,
    leanTo: 0,
    ready: false,
  });

  /** How tall every row wants to be. */
  const wants = () => {
    const c = st.current;
    const tall = c.w < c.h;
    const thin = Math.max(tall ? 44 : 34, c.h * (tall ? 0.056 : 0.05));
    const big = c.over >= 0 ? c.over : c.page >= 0 ? c.page : c.held;
    return CITIES.map((_, i) => {
      if (c.page < 0) return i === big ? c.h - thin * (N - 1) : thin;
      // On a page, pointing at another city only makes it look up.
      const peek = big !== c.page ? thin * (tall ? 1.6 : 2.6) : 0;
      if (i === c.page) return c.h - thin * (N - 1) - peek;
      return i === big ? thin + peek : thin;
    });
  };

  const draw = () => {
    const c = st.current;
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.ready || !c.w) return;
    const tall = c.w < c.h;
    const gap = Math.max(4, c.h * 0.008);
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    g.lineJoin = "round";
    const heroH = c.h * 0.78;
    CITIES.forEach((city, i) => {
      const r = c.rows[i];
      const m = c.glyph[i];
      const im = c.imgs[i];
      const h = Math.max(2, r.now - gap);
      const open = Math.max(0, Math.min(1, r.open.x));
      const word = city.name.toUpperCase();
      g.save();
      g.beginPath();
      g.rect(0, r.y, c.w, h);
      g.clip();
      let pat: CanvasPattern | null = null;
      let px = 0;
      let py = 0;
      let pk = 1;
      if (im) {
        pk = Math.max((c.w * 1.05) / im.naturalWidth, heroH / im.naturalHeight);
        px = (c.w - im.naturalWidth * pk) * (0.5 + c.lean.x * 0.5);
        py = r.y + h / 2 - im.naturalHeight * pk * city.fy;
        // Never let the row see past the photo's edges.
        py = Math.min(r.y, Math.max(r.y + h - im.naturalHeight * pk, py));
      }
      const lit = smooth(c.h * 0.075, c.h * 0.2, r.now);
      // The title sits in the top part of its page; the menu word fills its row.
      const th = mix(h, h * (tall ? 0.34 : 0.5), smooth(0.35, 1, open));
      const pad = (tall ? 14 : c.w * 0.022) * smooth(0.35, 1, open);
      const sx = (c.w - pad * 2) / m.w;
      const sy = (th - pad) / m.a;
      const T = () => g.setTransform(c.k * sx, 0, 0, c.k * sy, c.k * (pad - m.l * sx), c.k * (r.y + pad + m.a * sy));
      // The picture's own word never shrinks: it has a whole row to flood.
      const fx = c.w / m.w;
      const fy = h / m.a;
      const F = () => g.setTransform(c.k * fx, 0, 0, c.k * fy, c.k * -m.l * fx, c.k * (r.y + m.a * fy));
      g.font = `200px ${c.font}`;
      if (open < 0.3) {
        F();
        g.fillStyle = "#0a0a0a";
        g.fillText(word, 0, 0);
      }
      if (im && lit > 0.01) {
        if (open >= 0.97) g.drawImage(im, px, py, im.naturalWidth * pk, im.naturalHeight * pk);
        else {
          pat = g.createPattern(im, "repeat");
          if (pat) {
            F();
            // Undo the word's own stretching, so the picture isn't squashed with it.
            pat.setTransform(new DOMMatrix().scale(1 / fx, 1 / fy).translate(px + m.l * fx, py - (r.y + m.a * fy)).scale(pk));
            g.globalAlpha = lit;
            g.fillStyle = pat;
            g.fillText(word, 0, 0);
            if (open > 0.01) {
              g.strokeStyle = pat;
              g.lineWidth = 260 * open * open + 2;
              g.strokeText(word, 0, 0);
            }
            g.globalAlpha = 1;
          }
        }
      }
      if (open > 0.3) {
        g.setTransform(c.k, 0, 0, c.k, 0, 0);
        const sh = g.createLinearGradient(0, r.y, 0, r.y + h);
        const a = smooth(0.3, 1, open);
        sh.addColorStop(0, `rgb(0 0 0 / ${(0.22 * a).toFixed(3)})`);
        sh.addColorStop(0.45, `rgb(0 0 0 / ${(0.3 * a).toFixed(3)})`);
        sh.addColorStop(0.68, `rgb(0 0 0 / ${(0.72 * a).toFixed(3)})`);
        sh.addColorStop(1, `rgb(0 0 0 / ${(0.84 * a).toFixed(3)})`);
        g.fillStyle = sh;
        g.fillRect(0, r.y, c.w, h);
        T();
        g.globalAlpha = smooth(0.4, 0.75, open);
        g.fillStyle = "#fff";
        g.fillText(word, 0, 0);
        g.globalAlpha = 1;
      }
      g.restore();
      if (c.ring === i) {
        g.strokeStyle = "#1f55ff";
        g.lineWidth = 5;
        g.strokeRect(2.5, r.y + 2.5, c.w - 5, h - 5);
      }
      const a = links.current[i];
      if (a) a.style.transform = `translateY(${r.y.toFixed(1)}px) scaleY(${(r.now / 100).toFixed(4)})`;
      if (i === c.page && infoRef.current) {
        const e = smooth(0.72, 1, open);
        infoRef.current.style.transform = `translateY(${(r.y + h - c.h + (1 - e) * 60).toFixed(1)}px)`;
        infoRef.current.style.clipPath = `inset(${((1 - e) * 100).toFixed(1)}% 0 0 0)`;
      }
    });
  };

  const stack = () => {
    const c = st.current;
    const sum = c.rows.reduce((a, r) => a + Math.max(1, r.h.x), 0);
    let y = 0;
    for (const r of c.rows) {
      r.now = (Math.max(1, r.h.x) * c.h) / sum;
      r.y = y;
      y += r.now;
    }
  };

  const snap = () => {
    const c = st.current;
    wants().forEach((h, i) => {
      c.rows[i].h = { x: h, v: 0 };
      c.rows[i].open = { x: i === c.page ? 1 : 0, v: 0 };
    });
    stack();
    draw();
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w) return false;
    let busy = false;
    wants().forEach((h, i) => {
      const r = c.rows[i];
      spring(r.h, h, 118, 15.5, dt);
      const o = i === c.page ? 1 : 0;
      spring(r.open, o, o ? 34 : 70, o ? 11 : 16, dt);
      if (!settled(r.h, h, 0.15) || !settled(r.open, o, 0.002)) busy = true;
    });
    spring(c.lean, c.leanTo, 30, 10, dt);
    if (!settled(c.lean, c.leanTo, 0.002)) busy = true;
    stack();
    draw();
    return busy;
  });
  const move = () => (still() ? snap() : wake());

  useFrameSize(bodyRef, (w, h) => {
    const c = st.current;
    const first = !c.w;
    c.w = w;
    c.h = h;
    const cv = canvasRef.current;
    if (!cv || !w) return;
    c.k = dprFor(w, h);
    cv.width = Math.round(w * c.k);
    cv.height = Math.round(h * c.k);
    if (first && !still()) {
      // They arrive even, then one of them takes over.
      c.rows.forEach((r) => (r.h = { x: h / N, v: 0 }));
      stack();
      draw();
      wake();
    } else snap();
  });

  const redraw = useRef(draw);
  useEffect(() => {
    redraw.current = draw;
  });
  useEffect(() => {
    const f = frameRef.current;
    if (!f) return;
    let on = true;
    const c = st.current;
    fontReady(f, "--nv-anton").then(() => {
      if (!on) return;
      c.font = family(f, "--nv-anton");
      const g = document.createElement("canvas").getContext("2d");
      if (g) {
        g.font = `200px ${c.font}`;
        c.glyph = CITIES.map((x) => {
          const m = g.measureText(x.name.toUpperCase());
          return { l: -m.actualBoundingBoxLeft, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, a: g.measureText("H").actualBoundingBoxAscent };
        });
      }
      c.ready = true;
      redraw.current();
    });
    CITIES.forEach((x, i) =>
      loadImage(x.photo).then((im) => {
        if (!on) return;
        c.imgs[i] = im;
        redraw.current();
      }),
    );
    return () => {
      on = false;
    };
  }, []);

  const go = (i: number) => {
    const c = st.current;
    if (i < 0 && c.page >= 0) c.held = c.page;
    c.page = i;
    c.over = -1;
    setPage(i);
    move();
  };
  const look = (i: number) => {
    const c = st.current;
    if (c.over === i) return;
    c.over = i;
    if (i >= 0) c.held = i;
    move();
  };
  const rowAt = (e: React.PointerEvent) => {
    const b = bodyRef.current;
    if (!b) return -1;
    const y = localPoint(b, e.clientX, e.clientY).y;
    return st.current.rows.findIndex((r) => y >= r.y && y < r.y + r.now);
  };

  useReset(playKey, () => {
    const c = st.current;
    c.page = c.over = c.ring = -1;
    c.held = 0;
    setPage(-1);
    setSaved([]);
    c.rows.forEach((r) => {
      r.h = { x: c.h / N, v: 0 };
      r.open = { x: 0, v: 0 };
    });
    wake();
  });

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    const b = bodyRef.current;
    if (!f || !b) return;
    // Rows move as they're pointed at, so aim at where they are now.
    const row = (i: number, x: number): [number, number] => {
      const r = st.current.rows[i];
      return [x, (b.offsetTop + r.y + r.now / 2) / f.offsetHeight];
    };
    await g.wait(1100);
    await g.move(row(4, 0.6), 1000);
    await g.wait(700);
    await g.move(row(2, 0.45), 700);
    await g.wait(800);
    await g.click();
    await g.wait(2500);
    await g.move(row(3, 0.7), 900);
    await g.wait(500);
    await g.click();
    await g.wait(2300);
    await g.move(f.querySelector("[data-all]"), 900);
    await g.click();
    await g.wait(1500);
  });

  const city = CITIES[Math.max(0, page)];

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.bt)}
      onKeyDown={(e) => {
        if (e.key === "Escape" && page >= 0) {
          e.stopPropagation();
          links.current[page]?.focus({ preventScroll: true });
          go(-1);
        }
      }}
    >
      <header className={s.top}>
        <b>Onfoot</b>
        <span>Six cities, one local in each. Nobody holds up an umbrella.</span>
        <button type="button" data-all disabled={page < 0} onClick={() => go(-1)}>
          All six
        </button>
      </header>
      <div ref={bodyRef} className={s.body}>
        <canvas ref={canvasRef} aria-hidden="true" />
        <nav
          aria-label="Cities"
          onPointerDown={(e) => {
            st.current.drag = e.pointerType === "touch";
          }}
          onPointerMove={(e) => {
            const c = st.current;
            c.leanTo = (localPoint(e.currentTarget, e.clientX, e.clientY).x / Math.max(1, c.w)) * 2 - 1;
            if (e.pointerType === "touch" && !c.drag) return;
            look(rowAt(e));
            wake();
          }}
          onPointerUp={() => {
            st.current.drag = false;
          }}
          onPointerLeave={() => {
            st.current.leanTo = 0;
            look(-1);
          }}
        >
          {CITIES.map((x, i) => (
            <a
              key={x.name}
              ref={(el) => {
                links.current[i] = el;
              }}
              href={`#${x.name.toLowerCase()}`}
              draggable={false}
              aria-label={x.name}
              aria-current={page === i ? "page" : undefined}
              onFocus={(e) => {
                if (e.currentTarget.matches(":focus-visible")) st.current.ring = i;
                look(i);
              }}
              onBlur={() => {
                st.current.ring = -1;
                look(-1);
              }}
              onClick={(e) => {
                e.preventDefault();
                // The rows shift under a moving hand: go to the one that's grown.
                const big = st.current.over;
                go(e.detail === 0 || big < 0 ? i : big);
              }}
            />
          ))}
        </nav>
        <section ref={infoRef} className={cx(s.info, page >= 0 && s.on)} inert={page < 0} aria-label={city.name} aria-live="polite">
          <h3>{city.line}</h3>
          <ul>
            {city.walks.map(([w, d]) => (
              <li key={w}>
                <b>{w}</b>
                <span>{d}</span>
                <button type="button" aria-pressed={saved.includes(w)} onClick={() => setSaved((v) => (v.includes(w) ? v.filter((q) => q !== w) : [...v, w]))}>
                  {saved.includes(w) ? "Saved" : "Save"}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
