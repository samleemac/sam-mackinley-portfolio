"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { reduce } from "../remade/loop";
import { REVIEWS, ask, choose } from "./guests";
import s from "./askguests.module.css";

/* ================================================================== */
/* 9. Ask the guests                                                   */
/* People don't read reviews, they search them for one worry. So this   */
/* is every review at once, and a box to ask. The sentences that answer */
/* are lifted off the wall, word for word, with who said them. If       */
/* anyone was unhappy about it, one of those is always among them,      */
/* because a wall with no bad news on it isn't believed.                */
/* ================================================================== */

/** The house, with a picture for each thing people ask about (made with Higgsfield). The open window is the rest. */
const PHOTOS = [
  { n: "gh-table", for: ["food", "diet", "host"] },
  { n: "gh-fire", for: ["cold", "rain"] },
  { n: "gh-car", for: ["parking", "arriving", "price", "stairs"] },
  { n: "gh-garden", for: ["kids", "dogs"] },
];
const TRY = ["Is it noisy?", "Where do we park?", "Can we bring the kids?", "Is it cold in winter?"];

export function AskGuestsDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const boxRef = useRef<HTMLInputElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [asked, setAsked] = useState("");
  const [told, setTold] = useState(false);
  const film = useRef<HTMLVideoElement>(null);
  const inView = useRef(false);
  const found = useMemo(() => ask(asked), [asked]);
  const top = useMemo(() => choose(found), [found]);
  const lit = useMemo(() => new Set(found.hits.map((h) => `${h.r}-${h.l}`)), [found]);

  // Answers follow the typing, a beat behind it.
  useEffect(() => {
    const id = window.setTimeout(() => {
      setAsked(q);
      setTold(false);
    }, q ? 260 : 0);
    return () => window.clearTimeout(id);
  }, [q]);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => setQ(""), 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  // Fly each quote from its place on the wall to its card.
  const key = top.map((h) => `${h.r}-${h.l}`).join();
  useLayoutEffect(() => {
    const f = frameRef.current;
    const wall = wallRef.current;
    if (!f || !wall || !key) return;
    // On a phone the wall scrolls: bring the best answer into view first.
    const first = wall.querySelector<HTMLElement>(`[data-line="${key.split(",")[0]}"]`);
    if (first && wall.scrollHeight > wall.clientHeight + 4) wall.scrollTop = Math.max(0, first.offsetTop - 14);
    if (reduce()) return;
    const k = f.offsetWidth / (f.getBoundingClientRect().width || 1);
    const room = wall.getBoundingClientRect();
    const all: Animation[] = [];
    key.split(",").forEach((id, i) => {
      const from = wall.querySelector(`[data-line="${id}"]`)?.getBoundingClientRect();
      const card = f.querySelector<HTMLElement>(`[data-card="${id}"]`);
      if (!from || !card) return;
      const to = card.getBoundingClientRect();
      // Off the visible part of the wall? Then start at its nearest edge.
      const y = Math.min(room.bottom - 20, Math.max(room.top, from.top));
      all.push(
        card.animate(
          [
            { transform: `translate(${(from.left - to.left) * k}px, ${(y - to.top) * k}px) scale(${Math.min(0.7, from.width / to.width)})`, opacity: 0 },
            { opacity: 1, offset: 0.25 },
            { transform: "none", opacity: 1 },
          ],
          { duration: 640, delay: i * 90, easing: "cubic-bezier(.3,0,.1,1)", fill: "backwards" },
        ),
      );
    });
    return () => all.forEach((a) => a.cancel());
  }, [key]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    const type = async (text: string) => {
      for (let i = 1; i <= text.length; i++) {
        setQ(text.slice(0, i));
        await g.wait(52);
      }
    };
    await g.wait(900);
    await g.move(boxRef.current, 800);
    await g.click();
    await type("is it noisy at night?");
    await g.wait(3000);
    await g.move(f.querySelector('[data-try="2"]'), 800);
    await g.click();
    await g.wait(2600);
    await g.move(boxRef.current, 700);
    await type("is there a pool?");
    await g.wait(2400);
  });

  // The curtain only moves while someone's there to see it.
  const photo = PHOTOS.find((x) => x.for.includes(found.id))?.n ?? "";
  useEffect(() => {
    const v = film.current;
    if (!v || reduce()) return;
    const run = () => (inView.current && !photo ? void v.play().catch(() => {}) : v.pause());
    const io = new IntersectionObserver(([e]) => {
      inView.current = e.isIntersecting;
      run();
    });
    io.observe(v);
    run();
    return () => io.disconnect();
  }, [photo]);

  const none = found.asked && !found.hits.length;
  const n = found.people;
  const shown = top.filter((h) => REVIEWS[h.r].lines[h.l][1] < 0).length;

  return (
    <div ref={frameRef} className={cx(t.frame, s.ag)}>
      <div ref={wallRef} className={cx(s.wall, found.asked && s.asked)} aria-label="Every review of Casa Mareira">
        {REVIEWS.map((r, i) => (
          <blockquote key={r.who}>
            {r.lines.map(([text], l) => (
              <span key={l}>
                <span data-line={`${i}-${l}`} className={cx(lit.has(`${i}-${l}`) && s.lit)}>
                  {text}
                </span>{" "}
              </span>
            ))}
            <cite>
              {r.who}, {r.when}
            </cite>
          </blockquote>
        ))}
      </div>

      <div className={s.house} aria-hidden="true">
        <video ref={film} src="/studio/media/gh-window.mp4" poster="/studio/media/gh-window.webp" muted loop playsInline preload="none" />
        {PHOTOS.map((x) => (
          // eslint-disable-next-line @next/next/no-img-element -- demo photo, sized by its box
          <img key={x.n} src={`/studio/media/${x.n}.webp`} alt="" className={cx(photo === x.n && s.now)} />
        ))}
      </div>
      <div className={s.desk}>
        <p className={s.brand}>Casa Mareira</p>
        <h3>Don&rsquo;t ask us. Ask the last {REVIEWS.length} people who stayed.</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setAsked(q);
          }}
        >
          <input ref={boxRef} type="text" value={q} placeholder="What are you worried about?" aria-label="Ask the guests a question" maxLength={80} onChange={(e) => setQ(e.target.value)} />
          {q && (
            <button type="button" aria-label="Clear" onClick={() => setQ("")}>
              ×
            </button>
          )}
        </form>
        <div className={s.tries}>
          {TRY.map((x, i) => (
            <button key={x} type="button" data-try={i} aria-pressed={q === x} onClick={() => setQ(x)}>
              {x}
            </button>
          ))}
        </div>

        <div className={s.answers} aria-live="polite">
          {found.asked && n > 0 && (
            <p className={s.count}>
              {n} of {REVIEWS.length} {n === 1 ? "mentions" : "mention"} {found.topic}.{" "}
              {found.bad === 0 ? "No complaints." : found.bad === 1 ? "One had a grumble, and it's in here." : `${found.bad} had a grumble, and you can see ${shown >= found.bad ? "them all" : "one"} here.`}
            </p>
          )}
          {top.map((h) => {
            const r = REVIEWS[h.r];
            const [text, mood] = r.lines[h.l];
            return (
              <figure key={`${h.r}-${h.l}`} data-card={`${h.r}-${h.l}`} className={cx(s.card, mood < 0 && s.bad)}>
                <blockquote>{text}</blockquote>
                <figcaption>
                  {r.who}, {r.when}
                </figcaption>
              </figure>
            );
          })}
          {none && (
            <div className={s.none}>
              <p>
                <b>Nobody&rsquo;s said.</b> We won&rsquo;t guess for them. Rosa will know, and she usually answers within the hour.
              </p>
              <button type="button" onClick={() => setTold(true)}>
                {told ? "✓ Sent to Rosa" : "Ask Rosa that"}
              </button>
            </div>
          )}
        </div>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
