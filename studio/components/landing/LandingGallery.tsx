"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { TemplatePills } from "@/components/TemplatePills";
import { cx } from "@/lib/cx";
import { LP } from "./scroll";
import { PAGES } from "./pages";
import { PageLink } from "./Shell";
import s from "./gallery.module.css";

// Each card plays a short film of the real page being scrolled, so what you
// see here is what you get when you open it.

export function LandingGallery() {
  const list = useRef<HTMLUListElement>(null);

  // One film at a time: the one under the pointer, or on a touch screen the one nearest the middle.
  useEffect(() => {
    const el = list.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const films = [...el.querySelectorAll("video")];
    const only = (v: HTMLVideoElement | null) => films.forEach((f) => (f === v ? f.play().catch(() => undefined) : f.pause()));
    if (window.matchMedia("(hover: hover)").matches) {
      const offs = films.map((v) => {
        const card = v.closest("li")!;
        const go = () => only(v);
        const stop = () => v.pause();
        card.addEventListener("pointerenter", go);
        card.addEventListener("pointerleave", stop);
        card.addEventListener("focusin", go);
        card.addEventListener("focusout", stop);
        return () => {
          card.removeEventListener("pointerenter", go);
          card.removeEventListener("pointerleave", stop);
          card.removeEventListener("focusin", go);
          card.removeEventListener("focusout", stop);
        };
      });
      return () => offs.forEach((f) => f());
    }
    const seen = new Map<Element, number>();
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => seen.set(e.target, e.intersectionRatio));
        const best = films.reduce((a, b) => ((seen.get(b) ?? 0) > (seen.get(a) ?? 0) ? b : a));
        only((seen.get(best) ?? 0) > 0.6 ? best : null);
      },
      { threshold: [0, 0.3, 0.6, 0.8, 1], rootMargin: "-12% 0px" },
    );
    films.forEach((f) => io.observe(f));
    return () => io.disconnect();
  }, []);

  return (
    <section className={`global-section ${s.section}`}>
      <div className="container">
        <header className="section-header">
          <h1 className={`display-lg ${s.heading}`}>Landing pages, start to finish</h1>
          <p className="body-lg centered">
            Nine whole pages for nine made-up businesses. In each one the scrolling does a job: it roasts the bean, runs the mile, puts the lights out. Open one and scroll.
          </p>
          <TemplatePills current="landing" />
          <p className={s.note}>None of these businesses exist. The pictures were made with Nano Banana 3, and the clips were made from the pictures. The dog, his bag and his bowl are 3D models.</p>
        </header>

        <ul ref={list} className={s.grid}>
          {PAGES.map((p) => (
            <li key={p.slug} className={s.card}>
              <PageLink slug={p.slug} grow="[data-pic]" className={s.link} aria-label={`Open ${p.name}, ${p.kind.toLowerCase()}`}>
                <span className={s.pic} data-pic style={{ background: p.bg }}>
                  <video src={`${LP}/${p.slug}/preview.mp4`} poster={`${LP}/${p.slug}/poster.webp`} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
                </span>
                <span className={s.words}>
                  <span className={s.top}>
                    <span className={s.name}>{p.name}</span>
                    <span className={s.kind}>{p.kind}</span>
                  </span>
                  <span className={s.idea}>{p.idea}</span>
                  <span className={s.desc}>{p.desc}</span>
                  <span className={s.tags}>
                    {p.tags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </span>
                  <span className={s.open}>Open the page</span>
                </span>
              </PageLink>
            </li>
          ))}
        </ul>

        <div className={s.end}>
          <h2 className={s.endTitle}>Got one thing you want people to remember?</h2>
          <p className={s.endText}>That&rsquo;s all a page like this needs. Tell Sam what it is and he&rsquo;ll find the scroll for it.</p>
          <Link className={cx(s.open, s.big)} href={`/contact?note=${encodeURIComponent("I'd like a landing page built round one idea. Here's ours: ")}`}>
            Tell Sam about it
          </Link>
        </div>
      </div>
    </section>
  );
}
