// Runs the footer demos on /footers. Each demo is plain DOM inside its own
// shadow root, so the site's global styles can't reach in and the demo
// styles can't leak out. The gallery (FooterGallery.tsx) owns the React
// state; this file only builds, measures and animates the demos.

import { DEMO_CSS } from "./demo-css";

export type Mode = "preview" | "live";

export type Ctx = {
  H: () => number;
  max: () => number;
  top: (el: HTMLElement | null) => number;
  end: (range: number) => number;
};

export type Wired = {
  fit?: () => void;
  update: () => void;
  start: () => number;
  rest?: () => number;
  auto?: (t: number) => void;
  /** Called when the footer is taken away: stop sound, observers, textures. */
  stop?: () => void;
};

export type Palette = { n: string; v: Record<string, string> };

export type FooterDemo = {
  id: string;
  title: string;
  brand: string;
  who: string;
  tags: string[];
  desc: string;
  hint: string;
  /** Styles only this footer needs, added to its shadow root with it. */
  css?: string;
  pals: Palette[];
  sw: (p: Record<string, string>) => string[];
  build: (name: string, slug: string) => string;
  wire: (root: HTMLElement, vp: HTMLElement, c: Ctx, mode: Mode) => Partial<Wired>;
};

export type Stage = {
  host: HTMLElement;
  shadow: ShadowRoot;
  vp: HTMLElement;
  mode: Mode;
  c: Ctx;
  w: Wired | null;
  footerId: string | null;
  raf: number;
  dispose: () => void;
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (t: number) => 1 - Math.pow(1 - t, 3);
export const inout = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function reducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
export const esc = (s: string) => String(s).replace(/[&<>"']/g, (ch) => ENTITIES[ch]);

export const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "") || "hello";

export function clock(timeZone: string) {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone,
    }).format(new Date());
  } catch {
    return "";
  }
}

export const cols = (list: Array<[string, string[]]>) =>
  list
    .map(
      ([h, l]) =>
        `<div><h4>${h}</h4><ul>${l.map((x) => `<li><a>${x}</a></li>`).join("")}</ul></div>`,
    )
    .join("");

export function q(root: ParentNode, selector: string) {
  return root.querySelector<HTMLElement>(selector) as HTMLElement;
}

export function fitTo(el: HTMLElement | null, box: HTMLElement | null, max: number) {
  if (!el || !box) return;
  el.style.fontSize = "100px";
  el.style.width = "max-content";
  const w = el.offsetWidth;
  el.style.width = "";
  const W = box.clientWidth * 0.995;
  if (w > 0 && W > 0) el.style.fontSize = `${Math.min(max, (100 * W) / w).toFixed(2)}px`;
}

function makeCtx(vp: HTMLElement): Ctx {
  const H = () => vp.clientHeight;
  const max = () => Math.max(0, vp.scrollHeight - vp.clientHeight);
  return {
    H,
    max,
    top(el) {
      let y = 0;
      let node: HTMLElement | null = el;
      while (node && node !== vp) {
        y += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      return y;
    },
    end: (range) =>
      reducedMotion() || range <= 0 ? 1 : clamp(1 - (max() - vp.scrollTop) / range),
  };
}

// Gradients the drawings share, repeated in every shadow root because
// url(#id) only resolves inside its own tree.
const DEFS =
  '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
  '<linearGradient id="g-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ece3d6"/><stop offset="1" stop-color="#d8cab6"/></linearGradient>' +
  '<linearGradient id="g-oak" x1="0" x2="1"><stop offset="0" stop-color="#c38a52"/><stop offset=".5" stop-color="#ddb07a"/><stop offset="1" stop-color="#b07644"/></linearGradient>' +
  '<radialGradient id="g-sun"><stop offset="0" stop-color="#ffe2a3"/><stop offset=".35" stop-color="#ffcf80" stop-opacity=".9"/><stop offset="1" stop-color="#ffb070" stop-opacity="0"/></radialGradient>' +
  "</defs></svg>";

let sheet: CSSStyleSheet | null | undefined;
function demoSheet() {
  if (sheet !== undefined) return sheet;
  try {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(DEMO_CSS);
  } catch {
    sheet = null;
  }
  return sheet;
}

let propertyRegistered = false;
function registerProperties() {
  if (propertyRegistered) return;
  propertyRegistered = true;
  // @property is ignored inside shadow roots, so the springy letter
  // stretch registers its custom property on the document instead.
  try {
    CSS.registerProperty({ name: "--x", syntax: "<number>", inherits: false, initialValue: "0" });
  } catch {
    /* already registered or unsupported: the spring just won't tween */
  }
}

const stages = new Set<Stage>();
let clockTimer = 0;
function tickClocks() {
  stages.forEach((st) =>
    st.shadow.querySelectorAll<HTMLElement>("[data-tz]").forEach((t) => {
      t.textContent = clock(t.dataset.tz ?? "");
    }),
  );
}

export function createStage(
  host: HTMLElement,
  mode: Mode,
  onScroll?: (top: number) => void,
): Stage {
  registerProperties();
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  const css = demoSheet();
  if (css) shadow.adoptedStyleSheets = [css];
  shadow.innerHTML = `${css ? "" : `<style>${DEMO_CSS}</style>`}${DEFS}<div class="vp is-${mode}"></div>`;
  const vp = shadow.querySelector<HTMLElement>(".vp") as HTMLElement;

  const stage: Stage = {
    host,
    shadow,
    vp,
    mode,
    c: makeCtx(vp),
    w: null,
    footerId: null,
    raf: 0,
    dispose: () => {},
  };

  const onScrollEvent = () => {
    onScroll?.(vp.scrollTop);
    if (stage.raf) return;
    stage.raf = requestAnimationFrame(() => {
      stage.raf = 0;
      stage.w?.update();
    });
  };
  vp.addEventListener("scroll", onScrollEvent, { passive: true });

  const onClick = (e: Event) => {
    const button = (e.target as HTMLElement).closest<HTMLElement>("[data-demo]");
    if (button) button.textContent = "Demo only";
  };
  const onSubmit = (e: Event) => e.preventDefault();
  if (mode === "live") {
    vp.addEventListener("click", onClick);
    vp.addEventListener("submit", onSubmit);
  }

  const ro = new ResizeObserver(() => {
    vp.style.setProperty("--h", `${vp.clientHeight}px`);
    stage.w?.fit?.();
    stage.w?.update();
  });
  ro.observe(vp);

  stages.add(stage);
  if (!clockTimer) clockTimer = window.setInterval(tickClocks, 20000);

  stage.dispose = () => {
    stage.w?.stop?.();
    stage.w = null;
    ro.disconnect();
    vp.removeEventListener("scroll", onScrollEvent);
    vp.removeEventListener("click", onClick);
    vp.removeEventListener("submit", onSubmit);
    cancelAnimationFrame(stage.raf);
    stages.delete(stage);
    if (!stages.size && clockTimer) {
      window.clearInterval(clockTimer);
      clockTimer = 0;
    }
  };
  return stage;
}

export function mountInto(
  stage: Stage,
  footer: FooterDemo,
  typedName: string,
  paletteIndex: number,
  keepScroll = false,
) {
  const { vp, c } = stage;
  const name = (typedName.trim() || footer.brand).slice(0, 16);
  const palette = footer.pals[paletteIndex] ?? footer.pals[0];
  const y = keepScroll && stage.footerId === footer.id ? vp.scrollTop : 0;

  stage.w?.stop?.();
  stage.w = null;
  vp.innerHTML = `<div class="pg">${footer.build(name, slug(name))}</div>${footer.css ? `<style>${footer.css}</style>` : ""}`;
  const root = vp.firstElementChild?.firstElementChild as HTMLElement;
  for (const [k, v] of Object.entries(palette.v)) root.style.setProperty(k, v);
  vp.style.setProperty("--h", `${vp.clientHeight}px`);

  const wired = footer.wire(root, vp, c, stage.mode);
  stage.w = {
    ...wired,
    update: wired.update ?? (() => {}),
    start: wired.start ?? (() => 0),
  };
  stage.footerId = footer.id;
  stage.w.fit?.();
  vp.scrollTop = y;
  stage.w.update();
}

export function refitAll() {
  stages.forEach((st) => {
    st.w?.fit?.();
    st.w?.update();
  });
}
