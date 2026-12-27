"use client";

import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LP, Scroller, mix, ease } from "./scroll";
import { after, page, PAGES, wantOne } from "./pages";
import "./landing.css";

// What sits round all seven pages: the way in and out. Picking a page grows
// its picture from wherever it was on the screen until it is the screen, and
// the real page starts underneath it. The picture is a photo of that page's
// own first screen, so there's no join to see.

const Go = createContext<(slug: string, from: Element | null) => void>(() => {});

export function LandingShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const sheet = useRef<HTMLDivElement>(null);
  const pic = useRef<HTMLImageElement>(null);
  const flying = useRef<string | null>(null);

  const go = useCallback(
    (slug: string, from: Element | null) => {
      const href = `/landing-pages/${slug}`;
      const el = sheet.current;
      const im = pic.current;
      if (!el || !im || flying.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        router.push(href);
        return;
      }
      flying.current = slug;
      const r = (from ?? document.documentElement).getBoundingClientRect();
      const w = window.innerWidth;
      const h = window.innerHeight;
      im.src = `${LP}/${slug}/poster${w < 700 ? "-s" : ""}.webp`;
      el.style.background = page(slug).bg;
      el.hidden = false;
      const top = Math.max(0, r.top);
      const box = `inset(${top}px ${Math.max(0, w - r.right)}px ${Math.max(0, h - Math.min(h, r.bottom))}px ${Math.max(0, r.left)}px round ${from ? 22 : 0}px)`;
      const ready = im.decode().catch(() => undefined);
      Promise.race([ready, new Promise((ok) => setTimeout(ok, 500))]).then(() => {
        im.animate([{ transform: `translate(${(r.left + r.right - w) / 2}px, ${(top + Math.min(h, r.bottom) - h) / 2}px) scale(${Math.max(0.5, Math.min(1, r.width / w))})` }, { transform: "none" }], {
          duration: 900,
          easing: "cubic-bezier(.7,0,.15,1)",
          fill: "both",
        });
        const grow = el.animate([{ clipPath: box }, { clipPath: "inset(0px 0px 0px 0px round 0px)" }], { duration: 900, easing: "cubic-bezier(.7,0,.15,1)", fill: "both" });
        grow.finished.then(() => router.push(href, { scroll: true })).catch(() => router.push(href));
      });
    },
    [router],
  );

  // The new page is there: let it settle for a moment, then clear the picture away.
  useEffect(() => {
    const el = sheet.current;
    if (!el || !flying.current || !path.endsWith(flying.current)) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    const done = () => {
      el.hidden = true;
      el.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      flying.current = null;
    };
    const t = window.setTimeout(() => {
      const a = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: "ease", fill: "both" });
      a.finished.then(done, done);
    }, 420);
    return () => {
      window.clearTimeout(t);
      done();
    };
  }, [path]);

  return (
    <Go.Provider value={go}>
      {children}
      <div ref={sheet} className="lp-sheet" hidden aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={pic} alt="" />
      </div>
    </Go.Provider>
  );
}

/** A link to one of the pages that grows out of `grow` (a selector inside it) when it's clicked. */
export function PageLink({ slug, className, grow, children, ...rest }: { slug: string; grow?: string } & Omit<React.ComponentProps<typeof Link>, "href">) {
  const go = useContext(Go);
  return (
    <Link
      {...rest}
      href={`/landing-pages/${slug}`}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        e.preventDefault();
        go(slug, grow ? e.currentTarget.querySelector(grow) : e.currentTarget);
      }}
    >
      {children}
    </Link>
  );
}

/** The small bar that says where you are: these are examples, on a web designer's site. */
export function Chip({ slug }: { slug: string }) {
  const p = page(slug);
  return (
    <nav className="lp-chip" aria-label="Studio">
      <Link href="/landing-pages">
        <span aria-hidden="true">←</span> <span className="lp-chip-long">All examples</span>
        <span className="lp-chip-short">Back</span>
      </Link>
      <span className="lp-chip-note">{p.name} is made up</span>
      <Link href={wantOne(p)} className="lp-chip-want">
        Want one?
      </Link>
    </nav>
  );
}

/** The end of each page: the next one, rising up as you reach the bottom. */
export function Next({ slug }: { slug: string }) {
  const n = after(slug);
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const s = new Scroller(el);
    const card = el.querySelector<HTMLElement>(".lp-next-pic")!;
    s.pass(
      el,
      (p) => {
        const t = ease(p, 0.05, 0.5);
        card.style.transform = `translate3d(0,${mix(34, 0, t)}%,0) scale(${mix(0.82, 1, t)}) rotate(${mix(-3, 0, t)}deg)`;
      },
      0.6,
    );
    s.start();
    // Its place on the page moves as the rest of the page loads.
    const ro = new ResizeObserver(() => {
      s.measure();
      s.wake();
    });
    ro.observe(document.body);
    return () => {
      ro.disconnect();
      s.stop();
    };
  }, []);
  return (
    <section ref={box} className="lp-next" style={{ background: n.bg, color: n.ink }} aria-label="Next example">
      <PageLink slug={n.slug} grow=".lp-next-pic" className="lp-next-link">
        <span className="lp-next-words">
          <span className="lp-next-kicker">
            Next, {PAGES.indexOf(n) + 1} of {PAGES.length}
          </span>
          <span className="lp-next-name">{n.name}</span>
          <span className="lp-next-idea">{n.idea}</span>
        </span>
        <span className="lp-next-pic">
          <picture>
            <source media="(max-width: 699px)" srcSet={`${LP}/${n.slug}/poster-s.webp`} />
            { }
            <img src={`${LP}/${n.slug}/poster.webp`} alt="" loading="lazy" />
          </picture>
        </span>
      </PageLink>
    </section>
  );
}
