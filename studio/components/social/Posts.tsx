import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import type { Trade } from "./data";
import { salonArt } from "./SalonPosts";
import { tradesArt } from "./TradesPosts";
import s from "./posts.module.css";

const src = (n: string) => `/studio/media/${n}.webp`;

/** Clock hands. The café's mark, and what turns a cup into a clock. */
export function Hands({ h, m = 0, ticks, className }: { h: number; m?: number; ticks?: boolean; className?: string }) {
  const hour = ((h % 12) + m / 60) * 30;
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <g stroke="currentColor" strokeLinecap="round">
        <path d="M50 50V29" strokeWidth="8" transform={`rotate(${hour} 50 50)`} />
        <path d="M50 50V21" strokeWidth="5.5" transform={`rotate(${m * 6} 50 50)`} />
      </g>
      <circle cx="50" cy="50" r="5.5" fill="currentColor" />
      {ticks && [0, 90, 180, 270].map((a) => <circle key={a} cx="50" cy="11" r="3" fill="currentColor" transform={`rotate(${a} 50 50)`} />)}
    </svg>
  );
}

const Cup = ({ img, h, className }: { img: string; h: number; className: string }) => (
  <span className={cx(s.cup, className)}>
    <img src={src(img)} alt="" />
    <Hands h={h} />
  </span>
);

const Photo = ({ name, big }: { name: string; big?: boolean }) => <img className={s.photo} src={src(big ? name : `${name}-s`)} alt="" loading={big ? "lazy" : undefined} />;

const coffeeArt = (id: string, big?: boolean): ReactNode =>
  (
    ({
      order: (
        <div className={cx(s.art, s.green)}>
          <b className={s.orderT}>What to order, by the clock</b>
          <Cup img="cupx-flatwhite" h={8} className={s.c1} />
          <Cup img="cupx-cappuccino" h={11} className={s.c2} />
          <Cup img="cupx-iced" h={3} className={s.c3} />
        </div>
      ),
      door: (
        <div className={s.art}>
          <Photo name="ig-door" big={big} />
          <b className={s.doorT}>Look for the green tiles</b>
        </div>
      ),
      jean: (
        <div className={s.art}>
          <Photo name="ig-jean" big={big} />
          <b className={s.jeanT}>This is Jean</b>
        </div>
      ),
      tray: (
        <div className={s.art}>
          <Photo name="ig-tray" big={big} />
          <b className={s.sticker}>
            4<br />
            left
          </b>
        </div>
      ),
      line: (
        <div className={cx(s.art, s.tomato)}>
          <b className={s.lineT}>It’s nearly eleven some&shy;where</b>
        </div>
      ),
      whisk: (
        <div className={s.art}>
          <Photo name="ig-whisk" big={big} />
          <svg viewBox="0 0 24 24" className={s.play} aria-hidden="true">
            <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </div>
      ),
      seconds: (
        <div className={cx(s.art, s.cream)}>
          <span className={s.dial}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="46.5" className={s.track} />
              <circle cx="50" cy="50" r="46.5" pathLength="60" strokeDasharray="28 60" transform="rotate(-90 50 50)" className={s.run} />
            </svg>
            <img src={src("cupx-espresso")} alt="" />
          </span>
          <b className={s.secT}>
            28<i>seconds</i>
          </b>
        </div>
      ),
      two: (
        <div className={s.art}>
          <Photo name="ig-two" big={big} />
          <b className={cx(s.tag, s.tagA)}>This?</b>
          <b className={cx(s.tag, s.tagB)}>Or this?</b>
        </div>
      ),
      quiet: (
        <div className={cx(s.art, s.pink)}>
          <b className={s.quietT}>Quiet till ten</b>
          <span className={s.room}>
            <Photo name="ig-room" big={big} />
          </span>
        </div>
      ),
    }) as Record<string, ReactNode>
  )[id];

const art = { coffee: coffeeArt, salon: salonArt, trades: tradesArt };

/** One post, drawn to fill whatever 3:4 box it's put in. Every size inside is a share of its width. */
export const PostArt = ({ of, id, big }: { of: Trade["id"]; id: string; big?: boolean }) => <div className={s.post}>{art[of](id, big)}</div>;
