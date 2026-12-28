"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { VIEWS, VIEW_COOKIE, VIEW_MAX_AGE, type View } from "@/lib/view";
import { cx } from "@/lib/cx";
import { pressPoint } from "@/components/details/press";
import styles from "./ViewSwitch.module.css";

function saveView(view: View) {
  document.cookie = `${VIEW_COOKIE}=${view}; path=/; max-age=${VIEW_MAX_AGE}; samesite=lax`;
}

/** Resolves once the server has sent the other view and React has put it on the page. */
function whenViewIs(view: View, timeout = 4000) {
  return new Promise<void>((resolve) => {
    const html = document.documentElement;
    if (html.dataset.view === view) return resolve();
    const observer = new MutationObserver(() => {
      if (html.dataset.view === view) finish();
    });
    const timer = window.setTimeout(finish, timeout);
    function finish() {
      observer.disconnect();
      window.clearTimeout(timer);
      // No requestAnimationFrame here: the browser holds rendering while a
      // view transition waits, so a frame callback would never come.
      resolve();
    }
    observer.observe(html, { attributes: true, attributeFilter: ["data-view"] });
  });
}

/**
 * Saves the choice and swaps the page for the other view.
 * Where the browser supports it, the new view spreads out in a circle from
 * the button that was pressed. Elsewhere, or with reduced motion, it fades.
 */
export function useSwitchView(current: View) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    document.documentElement.removeAttribute("data-view-switching");
  }, [current]);

  function switchTo(view: View) {
    saveView(view);
    if (view === current) return;
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const refresh = () => startTransition(() => router.refresh());

    if (reduce || typeof document.startViewTransition !== "function") {
      html.setAttribute("data-view-switching", "");
      refresh();
      return;
    }

    const from = pressPoint();
    const reach = Math.hypot(Math.max(from.x, window.innerWidth - from.x), Math.max(from.y, window.innerHeight - from.y));
    html.style.setProperty("--wipe-x", `${from.x}px`);
    html.style.setProperty("--wipe-y", `${from.y}px`);
    html.style.setProperty("--wipe-r", `${Math.ceil(reach)}px`);
    html.dataset.vt = "wipe";
    const transition = document.startViewTransition(async () => {
      refresh();
      await whenViewIs(view);
    });
    transition.finished.finally(() => {
      delete html.dataset.vt;
    });
  }

  return { pending, switchTo };
}

const HIDE_ON = [/^\/gate/, /^\/templates\/[^/]+$/];

/**
 * The one place to choose how to see the site, the same in both views:
 * a small glass dock in the corner, always closed when the page loads so it
 * never sits over the hero and its button. On a first visit, once the
 * visitor has scrolled past the hero, a wide screen opens the question once
 * and closes it again if they keep scrolling; a phone only gives the switch
 * a short glow. Either way the question is asked once, then it's a two-way
 * switch. It leans and catches the light as the pointer comes near.
 */
export function ViewDock({ current, ask }: { current: View; ask: boolean }) {
  const pathname = usePathname();
  const { pending, switchTo } = useSwitchView(current);
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  // On the home page the switch waits below the hero, so nothing sits over
  // the hero's button or its prices.
  const [tucked, setTucked] = useState(pathname === "/");

  useEffect(() => {
    if (pathname !== "/") {
      const id = window.setTimeout(() => setTucked(false), 0);
      return () => window.clearTimeout(id);
    }
    function onScroll() {
      setTucked(window.scrollY < window.innerHeight * 0.7);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);
  const dock = useRef<HTMLDivElement>(null);

  // First visit: wait until the hero is behind the visitor, then ask once.
  useEffect(() => {
    if (!ask) return;
    const wide = window.matchMedia("(min-width: 720px)").matches;
    let shownAt = -1;
    let timer = 0;

    function done() {
      window.removeEventListener("scroll", onScroll);
      saveView(current); // asked once; the switch stays for later
    }

    function onScroll() {
      const y = window.scrollY;
      const vh = window.innerHeight;
      if (shownAt < 0 && y > vh * 1.1) {
        shownAt = y;
        if (wide) {
          setOpen(true);
        } else {
          setHint(true);
          timer = window.setTimeout(() => setHint(false), 2600);
          done();
        }
      } else if (shownAt >= 0 && wide && Math.abs(y - shownAt) > vh * 1.2) {
        setOpen(false);
        done();
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
  }, [ask, current]);

  // Proximity: within ~240px the dock tilts toward the pointer and a soft
  // highlight follows it. Nothing happens on touch or with reduced motion.
  useEffect(() => {
    const el = dock.current;
    if (!el) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;

    let frame = 0;
    let last: PointerEvent | null = null;
    const RANGE = 240;

    function paint() {
      frame = 0;
      if (!el || !last) return;
      const box = el.getBoundingClientRect();
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height / 2;
      const dx = last.clientX - cx;
      const dy = last.clientY - cy;
      const gapX = Math.max(0, Math.abs(dx) - box.width / 2);
      const gapY = Math.max(0, Math.abs(dy) - box.height / 2);
      const near = Math.max(0, 1 - Math.hypot(gapX, gapY) / RANGE);
      el.style.setProperty("--near", near.toFixed(3));
      el.style.setProperty("--mx", `${last.clientX - box.left}px`);
      el.style.setProperty("--my", `${last.clientY - box.top}px`);
      el.style.setProperty("--tx", (Math.max(-1, Math.min(1, dx / box.width)) * near).toFixed(3));
      el.style.setProperty("--ty", (Math.max(-1, Math.min(1, dy / box.height)) * near).toFixed(3));
    }

    function onMove(event: PointerEvent) {
      last = event;
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function onLeave() {
      el?.style.setProperty("--near", "0");
      el?.style.setProperty("--tx", "0");
      el?.style.setProperty("--ty", "0");
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  if (HIDE_ON.some((pattern) => pattern.test(pathname))) return null;

  const index = VIEWS.findIndex((view) => view.id === current);

  function pick(view: View) {
    setOpen(false);
    switchTo(view);
  }

  return (
    <div ref={dock} className={cx(styles.dock, open && styles.open, hint && styles.hint, tucked && !open && styles.tucked)} data-view-dock>
      <div className={styles.glass} aria-hidden="true" />
      <div className={styles.ask} aria-hidden={!open} inert={!open}>
        <div className={styles.askInner}>
          <p className={styles.askTitle} id="view-dock-title">
            How would you like to see this site?
          </p>
          <ul className={styles.askList}>
            {VIEWS.map((view) => (
              <li key={view.id}>
                <button
                  type="button"
                  className={cx(styles.askOption, view.id === current && styles.askOn)}
                  onClick={() => pick(view.id)}
                >
                  <span className={styles.askName}>{view.label}</span>
                  <span className={styles.askHint}>{view.hint}</span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className={styles.later} onClick={() => pick(current)}>
            Keep this one
          </button>
        </div>
      </div>
      <div
        role="group"
        aria-label="How to view this site"
        aria-busy={pending || undefined}
        className={styles.bar}
        style={{ ["--i" as string]: index, ["--n" as string]: VIEWS.length }}
      >
        <span className={styles.label} aria-hidden="true">
          View
        </span>
        <span className={styles.track}>
          <span className={styles.thumb} aria-hidden="true" />
          {VIEWS.map((view) => (
            <button
              key={view.id}
              type="button"
              className={cx(styles.option, view.id === current && styles.on)}
              aria-pressed={view.id === current}
              data-tip={view.hint}
              onClick={() => pick(view.id)}
            >
              {view.label}
            </button>
          ))}
        </span>
      </div>
    </div>
  );
}
