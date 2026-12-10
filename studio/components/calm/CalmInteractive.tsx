"use client";

import { useRef, useState, type ReactNode } from "react";
import styles from "./calm.module.css";
import { Arrow } from "./bits";

/** A project's sideways row of pictures, with a Scroll button in its header. */
export function Rail({ head, children, label }: { head: ReactNode; children: ReactNode; label: string }) {
  const rail = useRef<HTMLDivElement>(null);

  function scroll() {
    const el = rail.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const next = el.scrollLeft >= max - 4 ? 0 : Math.min(max, el.scrollLeft + Math.round(el.clientWidth * 0.6));
    el.scrollTo({ left: next });
  }

  return (
    <>
      <div className={styles.projectHead}>
        {head}
        <button type="button" className={styles.scrollBtn} onClick={scroll} aria-label={`Scroll ${label} pictures`}>
          Scroll <Arrow className={styles.arrow} />
        </button>
      </div>
      <div ref={rail} className={styles.rail} tabIndex={0} role="group" aria-label={`${label} pictures`}>
        {children}
      </div>
    </>
  );
}

type Review = { text: string; name: string; role: string };

export function Reviews({ reviews }: { reviews: Review[] }) {
  const [index, setIndex] = useState(0);
  const review = reviews[index];
  const n = reviews.length;

  return (
    <figure className={styles.quote}>
      <blockquote aria-live="polite">“{review.text}”</blockquote>
      <figcaption>
        <span className={styles.who}>{review.name}</span>
        <span className={styles.small}>{review.role}</span>
      </figcaption>
      <div className={styles.carousel}>
        <button
          type="button"
          className={styles.navBtn}
          aria-label="Previous review"
          onClick={() => setIndex((index + n - 1) % n)}
        >
          <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true">
            <path d="M15 6H2M6.5 1.5 2 6l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
        <button
          type="button"
          className={styles.navBtn}
          aria-label="Next review"
          onClick={() => setIndex((index + 1) % n)}
        >
          <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true">
            <path d="M1 6h13M9.5 1.5 14 6l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
        <span className={styles.small}>
          {index + 1} of {n}
        </span>
      </div>
    </figure>
  );
}
