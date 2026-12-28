"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/cx";
import "./logo.css";

const calmMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Sam's logo: "Sam." with a cursor cut out of the a. Drawn in the colour of
 * the text around it, and 1em tall unless a class says otherwise. Brand files
 * for elsewhere are in /brand.
 *
 * - main: the header's one. Plays in full on a visitor's first page
 *   (LOGO_SCRIPT decides, before anything's painted), then does a short tap on
 *   each page after that.
 * - onSight: plays in full the first time it scrolls into view.
 *
 * Either way it taps when somebody points at it.
 */
export function Logo({ className, label = "Sam.", main, onSight }: { className?: string; label?: string; main?: boolean; onSight?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const el = ref.current;
    if (!el || calmMotion()) return;
    let timer = 0;
    const play = (what: "full" | "tap", ms: number) => {
      if (el.dataset.play || (main && document.documentElement.dataset.logo)) return;
      el.dataset.play = what;
      timer = window.setTimeout(() => delete el.dataset.play, ms);
    };
    const tap = () => play("tap", 800);
    const link = el.closest("a") ?? el;
    const onEnter = (e: Event) => {
      if ((e as PointerEvent).pointerType !== "touch") tap();
    };
    link.addEventListener("pointerenter", onEnter);
    let watch: IntersectionObserver | undefined;
    if (onSight) {
      watch = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          watch?.disconnect();
          play("full", 2300);
        },
        { threshold: 1 },
      );
      watch.observe(el);
    }
    return () => {
      window.clearTimeout(timer);
      delete el.dataset.play;
      watch?.disconnect();
      link.removeEventListener("pointerenter", onEnter);
    };
  }, [main, onSight]);

  // Each new page: a quick hello from the header.
  useEffect(() => {
    const el = ref.current;
    const html = document.documentElement;
    if (!main || !el || calmMotion()) return;
    if (html.dataset.logo) {
      // Let it finish, however late it started. The cursor fading is the last thing to happen.
      const end = () => delete html.dataset.logo;
      const cursor = el.querySelector(".lg-cur");
      const left = cursor?.getAnimations().filter((a) => a.playState !== "finished") ?? [];
      if (!left.length) {
        end();
        return;
      }
      cursor?.addEventListener("animationend", end);
      return () => cursor?.removeEventListener("animationend", end);
    }
    el.dataset.play = "tap";
    const done = window.setTimeout(() => delete el.dataset.play, 800);
    return () => window.clearTimeout(done);
  }, [main, pathname]);

  return (
    <svg ref={ref} className={cx("lg", main && "lg-main", className)} viewBox="0 0 1969 738" role="img" aria-label={label}>
      <g className="lg-roll">
        <path className="lg-dot" d="M1797 652A86 86 0 0 1 1969 652A86 86 0 0 1 1797 652Z" />
      </g>
      <path className="lg-s" d="M344 222.83C344 199.14 333 178.02 315.64 162.29C294.8 143.41 266.93 134 239 134C211.07 134 183.2 143.41 162.36 162.29C145 178.02 134 199.14 134 222.83C134 244.93 137.22 262.5 156.59 274.77C180.72 290.05 224.18 297.71 252.14 303.3C300.66 313.01 350.68 323.16 393.09 350.01C452.41 387.57 478 446.25 478 515.17C478 576.78 451.06 633.84 405.61 675.01C360.08 716.26 300.24 738 239 738C177.76 738 117.92 716.26 72.39 675.01C26.94 633.84 0 576.78 0 515.17L134 515.17C134 538.86 145 559.98 162.36 575.71C183.2 594.59 211.07 604 239 604C266.93 604 294.8 594.59 315.64 575.71C333 559.98 344 538.86 344 515.17C344 493.07 340.78 475.5 321.41 463.23C297.28 447.95 253.82 440.29 225.86 434.7C177.34 424.99 127.32 414.84 84.91 387.99C25.59 350.43 0 291.75 0 222.83C0 161.22 26.94 104.16 72.39 62.99C117.92 21.74 177.76 0 239 0C300.24 0 360.08 21.74 405.61 62.99C451.06 104.16 478 161.22 478 222.83Z" />
      <path className="lg-m" d="M1101 729V225H1297A196 196 0 0 1 1423 270.87A196 196 0 0 1 1549 225A196 196 0 0 1 1745 421V729H1605V409A56 56 0 0 0 1493 409V729H1353V409A56 56 0 0 0 1241 409V729Z" />
      <path className="lg-a" fillRule="evenodd" d="M780.5 216A256.5 256.5 0 0 1 1037 472.5L1037 729H780.5A256.5 256.5 0 0 1 780.5 216ZM647.95 301.45A11.43 11.43 0 0 0 631.01 313.88L698.19 604.9A11.43 11.43 0 0 0 718.86 608.65L760.53 545.92A7.04 7.04 0 0 1 772.08 545.68L849.92 652.85A14.95 14.95 0 0 0 870.9 656.09L904.77 631.09A14.95 14.95 0 0 0 908.05 610.37L832.35 504.46A7.04 7.04 0 0 1 836.07 493.62L902.81 473.76A11.43 11.43 0 0 0 905.34 452.94Z" />
      <g className="lg-lid">
        <path className="lg-solid" d="M780.5 216A256.5 256.5 0 0 1 1037 472.5L1037 729H780.5A256.5 256.5 0 0 1 780.5 216Z" />
      </g>
      <g className="lg-fly">
        <g className="lg-press">
          <path className="lg-cur" d="M647.95 301.45A11.43 11.43 0 0 0 631.01 313.88L698.19 604.9A11.43 11.43 0 0 0 718.86 608.65L760.53 545.92A7.04 7.04 0 0 1 772.08 545.68L849.92 652.85A14.95 14.95 0 0 0 870.9 656.09L904.77 631.09A14.95 14.95 0 0 0 908.05 610.37L832.35 504.46A7.04 7.04 0 0 1 836.07 493.62L902.81 473.76A11.43 11.43 0 0 0 905.34 452.94Z" />
        </g>
      </g>
    </svg>
  );
}
