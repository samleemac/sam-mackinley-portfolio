import { bindHold } from "./hold";

export { bindHold };

export const calmMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const OUT = "cubic-bezier(0.2, 0.8, 0.2, 1)";

/** Error shake: one quick side-to-side on the thing that needs fixing. */
export function shake(el: Element | null) {
  if (!el || calmMotion()) return;
  el.animate(
    [0, -7, 6, -4, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
    { duration: 380, easing: "ease-in-out" },
  );
}

/** Pulse to confirm: a small beat on a number that has just changed. */
export function pulse(el: Element | null) {
  if (!el || calmMotion()) return;
  el.animate([{ transform: "scale(1)" }, { transform: "scale(1.16)", offset: 0.35 }, { transform: "scale(1)" }], {
    duration: 420,
    easing: OUT,
  });
}

/** Delete collapse: fade the item out, then close the gap, then really remove it. */
export async function collapse(el: HTMLElement | null, remove: () => void) {
  if (!el || calmMotion() || el.dataset.leaving !== undefined) {
    if (el?.dataset.leaving === undefined) remove();
    return;
  }
  el.dataset.leaving = "";
  el.style.pointerEvents = "none";
  const box = el.getBoundingClientRect();
  const parent = el.parentElement;
  const css = parent ? getComputedStyle(parent) : null;
  const gap = css && /flex|grid/.test(css.display) ? parseFloat(css.columnGap) || 0 : 0;
  try {
    await el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.88)" }], {
      duration: 170,
      easing: "ease-out",
      fill: "forwards",
    }).finished;
    if (css?.display.includes("flex")) {
      await el.animate(
        [
          { width: `${box.width}px`, minWidth: 0, marginRight: "0px", overflow: "hidden" },
          { width: "0px", minWidth: 0, marginRight: `${-gap}px`, overflow: "hidden" },
        ],
        { duration: 240, easing: OUT, fill: "forwards" },
      ).finished;
    }
  } catch {}
  remove();
}

/* ---------- Full size: the card becomes the page ---------- */

function insetFor(card: DOMRect) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const px = (n: number) => `${Math.max(0, n).toFixed(1)}px`;
  return `inset(${px(card.top)} ${px(w - card.right)} ${px(h - card.bottom)} ${px(card.left)} round 20px)`;
}

function onScreen(r: DOMRect | undefined) {
  return Boolean(r && r.width && r.bottom > 40 && r.top < window.innerHeight - 40 && r.right > 0 && r.left < window.innerWidth);
}

/** Steps the page behind back and dims it. Returns the way to undo it. */
export function stageBehind() {
  const html = document.documentElement;
  const main = document.getElementById("main");
  if (main) {
    const box = main.getBoundingClientRect();
    html.style.setProperty("--staged-y", `${(window.innerHeight / 2 - box.top).toFixed(0)}px`);
  }
  html.dataset.staged = "in";
  let done = false;
  return () => {
    if (done) return;
    done = true;
    if (html.dataset.staged === "in") html.dataset.staged = "out";
    window.setTimeout(() => {
      if (html.dataset.staged === "out") delete html.dataset.staged;
    }, 420);
  };
}

/** Opens a full-screen dialog out of the card it belongs to. */
export function growFrom(dialog: HTMLElement | null, card: Element | null | undefined) {
  if (!dialog || calmMotion()) return;
  const box = card?.getBoundingClientRect();
  if (!box || !onScreen(box)) {
    dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
    return;
  }
  dialog.animate([{ clipPath: insetFor(box) }, { clipPath: "inset(0px 0px 0px 0px round 0px)" }], {
    duration: 520,
    easing: "cubic-bezier(0.32, 0.72, 0, 1)",
  });
}

/** Puts it back into the card, or fades it if the card has scrolled away. */
export async function shrinkTo(dialog: HTMLElement | null, card: Element | null | undefined) {
  if (!dialog || calmMotion()) return;
  const box = card?.getBoundingClientRect();
  const back = box && onScreen(box);
  const frames: Keyframe[] = back
    ? [
        { clipPath: "inset(0px 0px 0px 0px round 0px)", opacity: 1 },
        { clipPath: insetFor(box), opacity: 1, offset: 0.86 },
        { clipPath: insetFor(box), opacity: 0 },
      ]
    : [{ opacity: 1 }, { opacity: 0 }];
  try {
    await dialog.animate(frames, {
      duration: back ? 380 : 180,
      easing: back ? "cubic-bezier(0.4, 0, 0.1, 1)" : "ease-out",
      fill: "forwards",
    }).finished;
  } catch {}
}
