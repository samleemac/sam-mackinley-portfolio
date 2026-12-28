"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import { bindGlide, PICKED } from "./glide";
import { bindHold } from "./hold";
import { pulse } from "./motion";
import { notePress } from "./press";
import "./details.css";

// Small interface details shared by the whole studio. Each has a still
// version for visitors who ask their device for less movement.
// README: "Interface details" lists where each one is used.

/** Rolling numbers: digits turn to their new value, up for more, down for less. */
export function Roll({ children, className }: { children: string; className?: string }) {
  const chars = [...children];
  return (
    <span className={cx("dt-roll", className)}>
      <span className="visually-hidden">{children}</span>
      <span aria-hidden="true" className="dt-roll-in">
        {chars.map((char, i) => {
          // Counted from the right, so the pounds stay the pounds when a
          // number gains a digit.
          const key = chars.length - i;
          return /\d/.test(char) ? (
            <span key={`d${key}`} className="dt-digit">
              <span className="dt-reel" style={{ ["--d" as string]: char }}>
                {Array.from({ length: 10 }, (_, n) => (
                  <i key={n} data-n={n} />
                ))}
              </span>
            </span>
          ) : (
            <span key={`s${key}${char}`} className="dt-sign" data-n={char} />
          );
        })}
      </span>
    </span>
  );
}

/**
 * Sliding tabs: put this first inside a group of buttons and the highlight
 * glides from one to the next. It copies the look of the chosen button, so
 * the group's own styles still decide the colours. `memo` remembers the spot
 * between pages, for groups of links.
 */
export function Glide({ pick = PICKED, memo }: { pick?: string; memo?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (el?.parentElement) return bindGlide(el.parentElement, el, pick, memo);
  }, [pick, memo]);

  return <span ref={ref} className="dt-glide" aria-hidden="true" />;
}

/** Blurred icon swap: one icon softens away as the other sharpens. */
export function SwapIcon({ on, from, to }: { on: boolean; from: ReactNode; to: ReactNode }) {
  return (
    <span className="dt-swap" data-on={on || undefined} aria-hidden="true">
      <span>{from}</span>
      <span>{to}</span>
    </span>
  );
}

/** A tick that draws itself. */
export function Tick() {
  return (
    <svg className="dt-tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.8l4.6 4.6L19.5 7" pathLength={1} />
    </svg>
  );
}

/** A count that beats once when it changes. */
export function Beat({ value, children, className }: { value: number; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const was = useRef(value);
  useEffect(() => {
    if (was.current === value) return;
    was.current = value;
    pulse(ref.current);
  }, [value]);
  return (
    <span ref={ref} className={cx("dt-beat", className)}>
      {children}
    </span>
  );
}

/** Hold to delete, for anything that can't be brought back. */
export function HoldButton({
  onDone,
  rest,
  held = "Keep holding",
  again,
  icon,
  className,
  label,
}: {
  onDone: (button: HTMLButtonElement) => void;
  rest: string;
  held?: string;
  /** What screen readers and voice control hear before the second press. */
  again: string;
  icon?: ReactNode;
  className?: string;
  /** For icon-only buttons: the words are read out and shown in a tooltip. */
  label?: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [text, setText] = useState(rest);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return bindHold(el, () => done.current(el), { rest, held, again }, setText);
  }, [rest, held, again]);
  return (
    <button ref={ref} type="button" className={cx("dt-hold", className)} data-tip={label ? text : undefined}>
      {icon} {label ? <span className="visually-hidden">{text}</span> : <span aria-live="polite">{text}</span>}
    </button>
  );
}

/**
 * One tooltip for everything with data-tip. The first waits a moment; once
 * one has been shown, the next appear straight away. Also keeps note of
 * where the visitor last pressed (see press.ts).
 */
export function Details() {
  useEffect(() => {
    const tip = document.createElement("div");
    tip.className = "dt-tip";
    tip.setAttribute("aria-hidden", "true");
    const layered = typeof tip.showPopover === "function";
    if (layered) tip.popover = "manual";
    document.body.append(tip);
    let target: HTMLElement | null = null;
    let timer = 0;
    let shown = false;
    let hiddenAt = -Infinity;
    const words = new MutationObserver(() => {
      if (shown && target) show(target);
    });

    function show(el: HTMLElement) {
      const text = el.dataset.tip;
      if (!text || !el.isConnected) return hide();
      const warm = shown || performance.now() - hiddenAt < 400;
      tip.textContent = text;
      tip.dataset.warm = String(warm);
      if (layered && !tip.matches(":popover-open")) tip.showPopover();
      const r = el.getBoundingClientRect();
      const w = tip.offsetWidth;
      const h = tip.offsetHeight;
      const below = r.top - h - 10 < 8;
      const x = Math.min(window.innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2));
      tip.style.left = `${x}px`;
      tip.style.top = `${below ? r.bottom + 10 : r.top - h - 10}px`;
      tip.style.transformOrigin = `${r.left + r.width / 2 - x}px ${below ? "-10px" : `${h + 10}px`}`;
      tip.dataset.show = "";
      shown = true;
    }

    function hide() {
      window.clearTimeout(timer);
      words.disconnect();
      target = null;
      if (!shown) return;
      shown = false;
      hiddenAt = performance.now();
      delete tip.dataset.show;
      if (layered && tip.matches(":popover-open")) tip.hidePopover();
    }

    function aim(el: HTMLElement | null) {
      if (el === target) return;
      if (!el) return hide();
      window.clearTimeout(timer);
      words.disconnect();
      target = el;
      words.observe(el, { attributes: true, attributeFilter: ["data-tip"] });
      if (shown || performance.now() - hiddenAt < 400) show(el);
      else timer = window.setTimeout(() => show(el), 450);
    }

    const tipFor = (node: EventTarget | null) => (node instanceof Element ? node.closest<HTMLElement>("[data-tip]") : null);
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "touch") aim(tipFor(e.target));
    };
    const onFocus = (e: FocusEvent) => {
      const el = tipFor(e.target);
      if (el?.matches(":focus-visible")) aim(el);
    };
    const onDown = (e: PointerEvent) => {
      notePress(e.clientX, e.clientY);
      if (!tipFor(e.target)?.classList.contains("dt-hold")) hide();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide();
    };
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true, capture: true });
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", hide);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", hide, { passive: true, capture: true });
    return () => {
      hide();
      tip.remove();
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerdown", onDown, { capture: true });
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", hide);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", hide, { capture: true });
    };
  }, []);
  return null;
}
