import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import s from "./salonposts.module.css";

// About an Inch's nine posts. A yellow measuring line is the thread.

const Photo = ({ name, big }: { name: string; big?: boolean }) => <img className={s.photo} src={`/studio/media/${name}${big ? "" : "-s"}.webp`} alt="" loading={big ? "lazy" : undefined} />;

/** The salon's mark: an inch, as you'd draw it on a plan. */
export const Inch = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path d="M22 28v44M78 28v44M22 50h56M36 42v16M50 38v24M64 42v16" stroke="currentColor" strokeWidth="6" strokeLinecap="round" fill="none" />
  </svg>
);

/** A line with a bar at each end, and what it measures. */
const Measure = ({ className, children }: { className: string; children: ReactNode }) => (
  <span className={cx(s.measure, className)}>
    <i />
    <b>{children}</b>
  </span>
);

export function salonArt(id: string, big?: boolean): ReactNode {
  const art: Record<string, ReactNode> = {
    first: (
      <div className={s.art}>
        <Photo name="sa-first" big={big} />
        <b className={s.firstT}>First time? Come as you are</b>
      </div>
    ),
    ask: (
      <div className={cx(s.art, s.tape)}>
        <span className={s.ticks} />
        <p className={s.a1}>
          A trim<i>1 in</i>
        </p>
        <p className={s.a2}>
          A change<i>3 in</i>
        </p>
        <p className={s.a3}>
          A break-up<i>all of it</i>
        </p>
      </div>
    ),
    colin: (
      <div className={s.art}>
        <Photo name="sa-colin" big={big} />
        <b className={s.colinT}>This is Colin</b>
      </div>
    ),
    plait: (
      <div className={s.art}>
        <Photo name="sa-plait" big={big} />
        <Measure className={s.tall}>about an inch</Measure>
      </div>
    ),
    said: (
      <div className={cx(s.art, s.ink)}>
        <b className={s.saidT}>Nobody has ever meant “do what you like”</b>
      </div>
    ),
    colour: (
      <div className={s.art}>
        <Photo name="sa-colour" big={big} />
        <span className={s.hours}>
          <i />
          <i />
          <i />
          <b>Hour two of three</b>
        </span>
      </div>
    ),
    gap: (
      <div className={s.art}>
        <Photo name="sa-chair" big={big} />
        <b className={s.gapT}>Gap at three</b>
      </div>
    ),
    saturday: (
      <div className={s.art}>
        <Photo name="sa-dryers" big={big} />
      </div>
    ),
    floor: (
      <div className={s.art}>
        <Photo name="sa-floor" big={big} />
        <Measure className={s.wide}>This was Tuesday</Measure>
      </div>
    ),
  };
  return art[id];
}
