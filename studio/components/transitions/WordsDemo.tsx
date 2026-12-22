"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "./demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { reduce } from "../remade/loop";
import s from "./words.module.css";

/* ------------------------------------------------------------------ */
/* P18. Word for word. A new page usually throws away what you just     */
/* read and says it again somewhere else. Here every word you clicked   */
/* is carried across: both pages are measured, the words they share are */
/* matched, and each one flies to its new place and size. Only words    */
/* that are really new fade in. Going back plays it the other way.      */
/* ------------------------------------------------------------------ */

type Part = [key: string, text: string];
const STAYS: { img: string; alt: string; list: Part[]; title: Part[]; plan: Part[]; price: Part; new1: string; more: string }[] = [
  {
    img: "st-boat",
    alt: "A green narrowboat on a misty canal, breakfast laid on the deck",
    list: [["n", "Two"], ["n2", "nights"], ["", "on"], ["a", "a"], ["b", "narrowboat,"], ["c", "breakfast"], ["d", "on"], ["e", "deck,"], ["p", "€240"]],
    title: [["a", "A"], ["b", "narrowboat"]],
    plan: [["n", "Two"], ["n2", "nights,"], ["c", "breakfast"], ["d", "on"], ["e", "deck."]],
    price: ["p", "€240"],
    new1: "all to yourself",
    more: "Moored under the willows, ten minutes' walk from the pub. The stove's lit before you arrive.",
  },
  {
    img: "ph-dunes",
    alt: "A sandy path through the dunes",
    list: [["n", "Three"], ["n2", "nights"], ["a", "behind"], ["b", "the"], ["c", "dunes,"], ["d", "bikes"], ["e", "included,"], ["p", "€390"]],
    title: [["a", "Behind"], ["b", "the"], ["c", "dunes"]],
    plan: [["n", "Three"], ["n2", "nights,"], ["d", "bikes"], ["e", "included."]],
    price: ["p", "€390"],
    new1: "at Corrubedo",
    more: "A timber cabin with the sea at the end of the path. Nobody will find you, which is the idea.",
  },
  {
    img: "st-barn",
    alt: "A timber barn in a long-grass meadow with a dog lying on the path",
    list: [["n", "A"], ["n2", "week"], ["", "in"], ["a", "the"], ["b", "meadow"], ["c", "barn,"], ["d", "dogs"], ["e", "welcome,"], ["p", "€610"]],
    title: [["a", "The"], ["b", "meadow"], ["c", "barn"]],
    plan: [["n", "A"], ["n2", "week,"], ["d", "dogs"], ["e", "welcome."]],
    price: ["p", "€610"],
    new1: "under the oaks",
    more: "A bed, a lamp, one big sliding door and four acres for the dog. Eggs on the doorstep every morning.",
  },
];
const src = (n: string) => `/studio/media/${n}.webp`;

export function WordsDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const live = useRef<Animation[]>([]);
  const from = useRef<null | { back: boolean }>(null);
  const [pick, setPick] = useState(0);
  const [open, setOpen] = useState(false);
  const stay = STAYS[pick];

  const settle = useCallback(() => {
    live.current.forEach((a) => a.cancel());
    live.current = [];
    layer.current?.replaceChildren();
  }, []);

  const go = (i: number) => {
    settle();
    from.current = { back: false };
    setPick(i);
    setOpen(true);
  };
  const back = () => {
    settle();
    from.current = { back: true };
    setOpen(false);
  };

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      settle();
      from.current = null;
      setOpen(false);
      setPick(0);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey, settle]);
  useEffect(() => settle, [settle]);

  // Both pages are laid out all the time, so by now each word has a start
  // and an end. Measure, then fly copies between them.
  useLayoutEffect(() => {
    const how = from.current;
    const frame = frameRef.current;
    const box = layer.current;
    const row = listRef.current?.querySelector<HTMLElement>(`[data-row="${pick}"]`);
    const page = pageRef.current;
    if (!how || !frame || !box || !row || !page) return;
    from.current = null;
    if (reduce()) return;
    const [A, B] = how.back ? [page, row] : [row, page];
    const f = frame.getBoundingClientRect();
    const k = frame.offsetWidth / f.width;
    const at = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { x: (r.left - f.left) * k, y: (r.top - f.top) * k, w: r.width * k, h: r.height * k };
    };
    const words = (el: Element) => new Map([...el.querySelectorAll<HTMLElement>("[data-k]")].map((x) => [x.dataset.k as string, x]));
    const wa = words(A);
    const wb = words(B);
    const play = (el: Element, frames: Keyframe[], o: KeyframeAnimationOptions) => {
      const a = el.animate(frames, { fill: "both", ...o });
      live.current.push(a);
      return a;
    };
    const LONG = 780;

    // The photo grows out of its thumbnail.
    const ia = A.querySelector("[data-pic]");
    const ib = B.querySelector("[data-pic]");
    if (ia && ib) {
      const a = at(ia);
      const b = at(ib);
      const pic = document.createElement("div");
      pic.className = s.fly;
      pic.style.backgroundImage = `url(${src(stay.img)})`;
      box.append(pic);
      const size = (r: typeof a, el: Element) => ({ transform: `translate(${r.x}px, ${r.y}px)`, width: `${r.w}px`, height: `${r.h}px`, borderRadius: getComputedStyle(el).borderRadius });
      play(pic, [size(a, ia), size(b, ib)], { duration: LONG + 160, easing: "cubic-bezier(.6,0,.1,1)" });
      play(ib, [{ opacity: 0 }, { opacity: 0 }], { duration: LONG + 160, fill: "none" });
    }

    let n = 0;
    let last = 0;
    wb.forEach((to, key) => {
      const src0 = wa.get(key);
      if (!src0) return;
      const a = at(src0);
      const b = at(to);
      const ca = getComputedStyle(src0);
      const cb = getComputedStyle(to);
      const copy = document.createElement("span");
      // The arriving page's spelling: a capital or a full stop may change.
      copy.textContent = to.textContent;
      copy.className = s.word;
      Object.assign(copy.style, { fontFamily: cb.fontFamily, fontSize: cb.fontSize, fontWeight: cb.fontWeight, letterSpacing: cb.letterSpacing, lineHeight: `${b.h}px` });
      box.append(copy);
      const z = parseFloat(ca.fontSize) / parseFloat(cb.fontSize);
      const lift = Math.min(70, Math.abs(b.y - a.y) * 0.16) * (n % 2 ? 1 : -1);
      const delay = n * 34;
      play(
        copy,
        [
          { transform: `translate(${a.x}px, ${a.y}px) scale(${z})`, color: ca.color },
          { transform: `translate(${(a.x + b.x) / 2 + lift}px, ${(a.y + b.y) / 2 + lift * 0.4}px) scale(${(z + 1) / 2})`, offset: 0.5 },
          { transform: `translate(${b.x}px, ${b.y}px) scale(1)`, color: cb.color },
        ],
        { duration: LONG, delay, easing: "cubic-bezier(.55,0,.1,1)" },
      );
      play(to, [{ opacity: 0 }, { opacity: 0 }], { duration: LONG + delay, fill: "none" });
      last = LONG + delay;
      n++;
    });

    // Whatever isn't shared leaves first, and arrives last.
    const [pa, pb] = how.back ? [page, listRef.current as Element] : [listRef.current as Element, page];
    play(pa, [{ opacity: 1, visibility: "visible" }, { opacity: 0, visibility: "visible" }], { duration: 260, fill: "none" });
    pa.querySelectorAll("[data-k]").forEach((x) => A.contains(x) && play(x, [{ opacity: 0 }, { opacity: 0 }], { duration: 260, fill: "none" }));
    pb.querySelectorAll("[data-new]").forEach((x, i) => {
      if (x === B || x.contains(B)) return;
      play(x, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 460, delay: LONG * 0.62 + i * 70, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
    });
    // A last tick on the layer itself tells us when to tidy up.
    play(box, [{ opacity: 1 }, { opacity: 1 }], { duration: Math.max(last, LONG + 160), fill: "none" }).onfinish = settle;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per page change
  }, [open, pick]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(900);
    for (const i of [1, 0]) {
      await g.move(f.querySelector(`[data-row="${i}"] button`), 900);
      await g.click();
      await g.wait(2700);
      await g.move(f.querySelector("[data-back]"), 800);
      await g.click();
      await g.wait(1700);
    }
  });

  const put = (parts: Part[]) =>
    parts.map(([key, text], i) => (
      <span key={i}>
        <span className={s.w} data-k={key || undefined}>
          {text}
        </span>{" "}
      </span>
    ));

  return (
    <div ref={frameRef} className={cx(t.frame, s.wo)}>
      <div ref={listRef} className={s.list} inert={open} data-hide={open ? "" : undefined}>
        <header data-new>
          <b>Lonxe</b>
          <span>Five places to be left alone</span>
        </header>
        <ul>
          {STAYS.map((x, i) => (
            <li key={x.img} data-row={i} data-new>
              <button type="button" onClick={() => go(i)}>
                <img data-pic src={src(x.img)} alt="" />
                <span className={s.line}>{put(x.list)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div ref={pageRef} className={s.page} inert={!open} data-hide={open ? undefined : ""}>
        <img data-pic src={src(stay.img)} alt={stay.alt} />
        <div className={s.detail}>
          <button type="button" data-back data-new className={s.back} onClick={back}>
            ← All the places
          </button>
          <h3>
            {put(stay.title)}
            <span data-new className={s.fresh}>
              {stay.new1}
            </span>
          </h3>
          <p data-new className={s.more}>
            {stay.more}
          </p>
          <div className={s.plan}>
            <p>{put(stay.plan)}</p>
            <p className={s.price}>
              {put([stay.price])}
              <small data-new>for two, all in</small>
            </p>
            <button type="button" data-new className={s.book}>
              Choose your dates
            </button>
          </div>
        </div>
      </div>
      <div ref={layer} className={s.layer} aria-hidden="true" />
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
