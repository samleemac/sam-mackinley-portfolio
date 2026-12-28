type Spot = { x: number; y: number; w: number; h: number };

const lastSpot = new Map<string, Spot>();

export const PICKED = '[aria-pressed="true"], [aria-selected="true"]';

/** Moves `el` behind whichever child of `host` is chosen. See <Glide />. */
export function bindGlide(host: HTMLElement, el: HTMLElement, pick = PICKED, memo?: string) {
  let ready = false;
  let settle = 0;

  function put(p: Spot) {
    el.style.transform = `translate(${p.x}px, ${p.y}px)`;
    el.style.width = `${p.w}px`;
    el.style.height = `${p.h}px`;
  }

  function place() {
    const on = host.querySelector<HTMLElement>(pick);
    if (!on || !on.offsetWidth) {
      el.style.opacity = "0";
      return;
    }
    if (!ready) {
      const css = getComputedStyle(on);
      el.style.background = css.backgroundColor;
      el.style.boxShadow = css.boxShadow;
      el.style.borderRadius = css.borderRadius;
      host.dataset.glide = ""; // makes the host the box we measure from
    }
    const spot = { x: on.offsetLeft, y: on.offsetTop, w: on.offsetWidth, h: on.offsetHeight };
    if (!ready) {
      put((memo && lastSpot.get(memo)) || spot);
      ready = true;
      settle = window.setTimeout(() => {
        host.dataset.glide = "on";
        put(spot);
      }, 40);
    } else {
      put(spot);
    }
    el.style.opacity = "1";
    if (memo) lastSpot.set(memo, spot);
  }

  place();
  const seen = new MutationObserver(place);
  seen.observe(host, { subtree: true, attributes: true, attributeFilter: ["aria-pressed", "aria-selected", "aria-current"] });
  const sized = new ResizeObserver(place);
  sized.observe(host);
  document.fonts?.ready.then(place).catch(() => {});
  return () => {
    window.clearTimeout(settle);
    seen.disconnect();
    sized.disconnect();
    delete host.dataset.glide;
  };
}
