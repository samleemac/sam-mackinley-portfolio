import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import s from "./tradesposts.module.css";

// Back Tuesday's nine posts. Every word sits on a site sign.

const Photo = ({ name, big, className }: { name: string; big?: boolean; className?: string }) => (
  <img className={cx(s.photo, className)} src={`/studio/media/${name}${big ? "" : "-s"}.webp`} alt="" loading={big ? "lazy" : undefined} />
);

/** The firm's mark: a road sign for "we'll be back". */
export const Turn = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path d="M66 76V44a16 16 0 0 0-32 0v14" stroke="currentColor" strokeWidth="11" fill="none" />
    <path d="M17 55h34L34 77z" fill="currentColor" />
  </svg>
);

/** A sign with screw holes. */
const Plate = ({ className, children }: { className?: string; children: ReactNode }) => (
  <div className={cx(s.plate, className)}>
    <i />
    {children}
  </div>
);

/** What to photograph: all of it, up close, and with something for scale. */
const Shots = () => (
  <ul className={s.shots}>
    <li>
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M5 19L20 7l15 12v15H5z" fill="currentColor" />
        <path d="M16 34V23h8v11" fill="#1d3fc4" />
      </svg>
      all of it
    </li>
    <li>
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M24 2l-7 12 7 7-9 8 4 9" stroke="currentColor" strokeWidth="4.5" fill="none" strokeLinejoin="bevel" />
      </svg>
      up close
    </li>
    <li>
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M7 10h20v19a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4z" fill="currentColor" />
        <path d="M27 15h3a4.500 4.500 0 0 1 0 11h-3" stroke="currentColor" strokeWidth="3.500" fill="none" />
      </svg>
      with a mug
    </li>
  </ul>
);

export function tradesArt(id: string, big?: boolean): ReactNode {
  const art: Record<string, ReactNode> = {
    garden: (
      <div className={cx(s.art, s.split, big && s.wipe)}>
        <Photo name="tr-after" big={big} />
        <Photo name="tr-before" big={big} className={s.before} />
        <span className={s.edge} />
        <b className={cx(s.week, s.w1)}>Week 1</b>
        <b className={cx(s.week, s.w3)}>Week 3</b>
      </div>
    ),
    price: (
      <div className={cx(s.art, s.blue)}>
        <Plate className={s.full}>
          <b className={s.priceT}>Want a price?</b>
          <b className={s.priceS}>Send three photos</b>
          <Shots />
        </Plate>
      </div>
    ),
    dawn: (
      <div className={s.art}>
        <Photo name="tr-dawn" big={big} className={s.face} />
        <Plate className={cx(s.blue, s.dawn)}>
          <b>This is Dawn</b>
          <b>She turns up</b>
        </Plate>
      </div>
    ),
    trench: (
      <div className={s.art}>
        <Photo name="tr-trench" big={big} />
        <Plate className={cx(s.white, s.see)}>
          <b>
            The bit
            <br />
            you’ll
            <br />
            never see
          </b>
        </Plate>
      </div>
    ),
    breath: (
      <div className={cx(s.art, s.white)}>
        <Plate className={s.full}>
          <svg viewBox="0 0 200 200" className={s.no} aria-hidden="true">
            <path d="M152 164v-30c10-10 15-23 15-38 0-29-23-52-52-52-27 0-46 17-49 41l-11 19c-2 4 0 7 4 7h7v8l9 3-9 4v7c0 9 5 14 14 14h13v17z" fill="#15181f" />
            <g stroke="#15181f" strokeWidth="7" strokeLinecap="round">
              <path d="M56 122H34M57 134l-15 9M57 110l-15-9" />
            </g>
            <g stroke="#cf1f2b" fill="none">
              <circle cx="100" cy="100" r="88" strokeWidth="20" />
              <path d="M38 38l124 124" strokeWidth="18" />
            </g>
          </svg>
          <b className={s.noT}>No sharp intake of breath</b>
        </Plate>
      </div>
    ),
    plaster: (
      <div className={s.art}>
        <Photo name="tr-plaster" big={big} />
        <svg viewBox="0 0 24 24" className={s.play} aria-hidden="true">
          <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </div>
    ),
    cost: (
      <div className={cx(s.art, s.orange)}>
        <Plate className={s.full}>
          <b className={s.costT}>This one cost</b>
          <b className={s.sum}>€7,900</b>
          <dl className={s.facts}>
            <div>
              <dt>Size</dt>
              <dd>35 m²</dd>
            </div>
            <div>
              <dt>Days</dt>
              <dd>11</dd>
            </div>
            <div>
              <dt>Teas</dt>
              <dd>58</dd>
            </div>
          </dl>
        </Plate>
      </div>
    ),
    free: (
      <div className={s.art}>
        <Photo name="tr-digger" big={big} />
        <Plate className={cx(s.blue, s.date)}>
          <b>
            Next free
            <br />
            Tuesday:
            <br />
            March
          </b>
        </Plate>
      </div>
    ),
    boots: (
      <div className={s.art}>
        <Photo name="tr-boots" big={big} />
        <Plate className={cx(s.orange, s.off)}>
          <b>
            Boots
            <br />
            off
            <br />
            indoors
          </b>
        </Plate>
      </div>
    ),
  };
  return art[id];
}
