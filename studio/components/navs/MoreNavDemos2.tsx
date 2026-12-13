"use client";

/* eslint-disable @next/next/no-img-element -- demo photos, sized by their boxes */
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { scrollToEased } from "../transitions/motion";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import s from "./more2.module.css";

const m = (n: string) => `/studio/media/${n}.webp`;

/* ------------------------------------------------------------------ */
/* N13. Wordmark nav. The way magazines and the best boutique brands   */
/* open: the name set huge across the top like a masthead, then, as    */
/* you scroll, it shrinks smoothly into the bar's corner instead of    */
/* disappearing, so the brand is the first thing seen and never lost.  */
/* The bar frosts over the photos once it's small.                     */
/* ------------------------------------------------------------------ */

export function WordmarkNavDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const scRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => {});

  const onScroll = () => {
    const sc = scRef.current;
    const root = rootRef.current;
    if (!sc || !root) return;
    // 0 at the top, 1 once you've scrolled a third of a screen.
    const k = Math.min(1, sc.scrollTop / (sc.clientHeight * 0.34));
    root.style.setProperty("--k", k.toFixed(3));
  };

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      stop.current();
      if (scRef.current) scRef.current.scrollTop = 0;
      onScroll();
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useEffect(() => () => stop.current(), []);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const sc = scRef.current;
    if (!sc) return;
    const H = sc.clientHeight;
    await g.wait(1200);
    stop.current = scrollToEased(sc, H * 0.6, 1900);
    await g.wait(2400);
    stop.current = scrollToEased(sc, H * 1.4, 1400);
    await g.wait(1800);
    stop.current = scrollToEased(sc, 0, 1700);
    await g.wait(2000);
  });

  return (
    <div ref={frameRef} className={cx(t.frame, s.wm)}>
      <div ref={rootRef} className={s.wmRoot} style={{ ["--k" as string]: 0 }}>
        <div ref={scRef} className={cx(t.scroller, full && t.free)} onScroll={onScroll}>
          <div className={s.wmSpacer} aria-hidden="true" />
          <div className={s.wmLead}>
            <p>Flowers for kitchens, weddings and bad weeks. Cut each morning in Betanzos.</p>
            <span className={s.wmBtn}>Order a bunch</span>
          </div>
          <div className={s.wmPics}>
            <img src={m("trip-galicia")} alt="" />
            <img src={m("cafe-house-a")} alt="" />
            <img src={m("trip-peaks")} alt="" />
          </div>
          <div className={s.wmRows}>
            {["This week's bunch", "Weddings", "Workshops", "Subscriptions"].map((x, i) => (
              <p key={x}>
                <span>0{i + 1}</span>
                {x}
                <i>→</i>
              </p>
            ))}
          </div>
        </div>
        <header className={s.wmBar}>
          <b className={s.wmName} aria-label="Brezo">
            Brezo
          </b>
          <nav>
            <span>Shop</span>
            <span>Weddings</span>
            <span>Workshops</span>
            <span className={s.wmCta}>Order</span>
          </nav>
        </header>
      </div>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* N14. Call-back nav. Many people would rather be rung than fill in a */
/* form, and callback widgets report big gains in leads, as long as    */
/* it's simple. So the nav's button opens one line, right there: your  */
/* number and "now" or a later time. Out of hours it promises a time   */
/* instead of pretending someone's there. Then a ring counts down.     */
/* ------------------------------------------------------------------ */

export function CallbackNavDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const inRef = useRef<HTMLInputElement>(null);
  const laterRef = useRef<HTMLButtonElement>(null);
  const sendRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [num, setNum] = useState("");
  const [when, setWhen] = useState<"now" | "later">("now");
  const [slot, setSlot] = useState("Tomorrow 09:00");
  const [sent, setSent] = useState(false);
  const [left, setLeft] = useState(45);
  const [bad, setBad] = useState(false);

  useEffect(() => {
    if (!sent || when !== "now") return;
    const id = window.setInterval(() => setLeft((x) => Math.max(0, x - 1)), 1000);
    return () => window.clearInterval(id);
  }, [sent, when]);

  useEffect(() => {
    if (!playKey) return;
    const id = window.setTimeout(() => {
      setOpen(false);
      setNum("");
      setWhen("now");
      setSent(false);
      setLeft(45);
    }, 0);
    return () => window.clearTimeout(id);
  }, [playKey]);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    await g.wait(900);
    await g.move(btnRef.current, 900);
    await g.click();
    await g.wait(500);
    await g.move(inRef.current, 600);
    await g.click();
    const n = "612 345 678";
    for (let i = 1; i <= n.length; i++) {
      setNum(n.slice(0, i));
      await g.wait(70);
    }
    await g.wait(400);
    await g.move(laterRef.current, 600);
    await g.click();
    await g.wait(900);
    await g.move(sendRef.current, 600);
    await g.click();
    await g.wait(2200);
  });

  const submit = () => {
    if (num.replace(/\D/g, "").length < 9) {
      setBad(false);
      window.setTimeout(() => setBad(true), 0);
      inRef.current?.focus();
      return;
    }
    setSent(true);
  };

  const R = 15;
  const C = 2 * Math.PI * R;

  return (
    <div ref={frameRef} className={cx(t.frame, s.cb)}>
      <div className={s.cbHero}>
        <img src={m("dig-trench")} alt="" />
        <div>
          <small>Drainage · Groundworks · Driveways</small>
          <h3>Dug right, first time.</h3>
          <p>Free site visits across A Coruña and Lugo. Fixed prices before we start.</p>
        </div>
      </div>
      <header className={cx(s.cbBar, open && s.cbOpen, sent && s.cbSent)}>
        <b className={s.cbLogo}>Terra</b>
        <nav className={s.cbLinks}>
          <span>Services</span>
          <span>Our work</span>
          <span>Areas</span>
        </nav>
        <span className={s.cbPhone}>981 000 214</span>
        <div className={s.cbBox}>
          {!open && (
            <button ref={btnRef} type="button" className={s.cbBtn} onClick={() => setOpen(true)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.6 3.6a1 1 0 0 1-.25 1z" />
              </svg>
              Call me back
            </button>
          )}
          {open && !sent && (
            <form
              className={cx(s.cbForm, bad && s.cbBad)}
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <input ref={inRef} inputMode="tel" value={num} placeholder="Your number" aria-label="Your phone number" onChange={(e) => setNum(e.target.value)} />
              <span className={s.cbWhen} role="radiogroup" aria-label="When">
                <button type="button" role="radio" aria-checked={when === "now"} className={cx(when === "now" && s.on)} onClick={() => setWhen("now")}>
                  Now
                </button>
                <button ref={laterRef} type="button" role="radio" aria-checked={when === "later"} className={cx(when === "later" && s.on)} onClick={() => setWhen("later")}>
                  Later
                </button>
              </span>
              <button ref={sendRef} type="submit" className={s.cbGo}>
                Ring me
              </button>
              <button type="button" className={s.cbX} aria-label="Close" onClick={() => setOpen(false)}>
                ×
              </button>
            </form>
          )}
          {sent && (
            <p className={s.cbDone} role="status">
              {when === "now" ? (
                <>
                  <svg viewBox="0 0 36 36" aria-hidden="true">
                    <circle cx="18" cy="18" r={R} className={s.cbTrack} />
                    <circle cx="18" cy="18" r={R} className={s.cbRing} style={{ strokeDasharray: C, strokeDashoffset: C * (1 - left / 45) }} />
                  </svg>
                  <span>
                    <b>Ringing you in {left}s</b> Marcos is free now.
                  </span>
                </>
              ) : (
                <span>
                  <b>✓ We&apos;ll ring {slot.toLowerCase()}</b> A text confirms it.
                </span>
              )}
            </p>
          )}
        </div>
        {open && !sent && when === "later" && (
          <div className={s.cbSlots}>
            {["Today 17:30", "Tomorrow 09:00", "Tomorrow 13:00", "Tomorrow 18:00"].map((x) => (
              <button key={x} type="button" className={cx(slot === x && s.on)} onClick={() => setSlot(x)}>
                {x}
              </button>
            ))}
          </div>
        )}
      </header>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
