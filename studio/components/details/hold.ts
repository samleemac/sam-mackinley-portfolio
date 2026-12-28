/**
 * Hold to delete: the button fills while it's held and only then does the
 * thing. Letting go drains it straight away. Works with a finger, a mouse,
 * Space or Enter. Screen readers and voice control send a plain click with
 * no press, so for them it asks once more instead.
 */
export const HOLD_MS = 1100;

export function bindHold(el: HTMLElement, onDone: () => void, words: { rest: string; held: string; again: string }, setLabel: (text: string) => void) {
  let timer = 0;
  let hint = 0;
  let pressed = false;
  let asked = false;

  const reset = () => {
    asked = false;
    setLabel(words.rest);
  };

  const start = () => {
    if (timer) return;
    window.clearTimeout(hint);
    pressed = true;
    el.dataset.holding = "";
    setLabel(words.held);
    timer = window.setTimeout(() => {
      timer = 0;
      delete el.dataset.holding;
      reset();
      onDone();
    }, HOLD_MS);
  };

  const stop = () => {
    if (!timer) return;
    window.clearTimeout(timer);
    timer = 0;
    delete el.dataset.holding;
    // Let go too soon: the words stay a moment, so it's clear what to do.
    hint = window.setTimeout(reset, 1400);
  };

  const onDown = (e: PointerEvent) => {
    if (e.button === 0) start();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    if (!e.repeat) start();
  };
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key === " " || e.key === "Enter") stop();
  };
  const onClick = (e: MouseEvent) => {
    if (pressed) {
      pressed = false;
      return;
    }
    if (e.detail !== 0) return;
    if (asked) {
      window.clearTimeout(hint);
      reset();
      onDone();
      return;
    }
    asked = true;
    setLabel(words.again);
    window.clearTimeout(hint);
    hint = window.setTimeout(reset, 6000);
  };
  const onMenu = (e: Event) => e.preventDefault();

  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointerup", stop);
  el.addEventListener("pointerleave", stop);
  el.addEventListener("pointercancel", stop);
  el.addEventListener("keydown", onKeyDown);
  el.addEventListener("keyup", onKeyUp);
  el.addEventListener("blur", stop);
  el.addEventListener("click", onClick);
  el.addEventListener("contextmenu", onMenu);
  return () => {
    window.clearTimeout(timer);
    window.clearTimeout(hint);
    el.removeEventListener("pointerdown", onDown);
    el.removeEventListener("pointerup", stop);
    el.removeEventListener("pointerleave", stop);
    el.removeEventListener("pointercancel", stop);
    el.removeEventListener("keydown", onKeyDown);
    el.removeEventListener("keyup", onKeyUp);
    el.removeEventListener("blur", stop);
    el.removeEventListener("click", onClick);
    el.removeEventListener("contextmenu", onMenu);
  };
}
