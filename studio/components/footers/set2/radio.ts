// The footer is the radio. Turn the dial through the static and each station
// reads out one thing people come to a footer for.

import { clamp, esc, q, reducedMotion, type Ctx, type FooterDemo, type Mode, type Wired } from "../engine";
import { at, css, density, fitCanvas, fitName, loadFont, rgb, still, ticker } from "./kit";
import { wireless, type Wireless } from "./wireless";

type Station = { f: number; name: string; say: string };
const STATIONS = (s: string): Station[] => [
  { f: 0.075, name: "Opening hours", say: "Tuesday to Friday, nine till six. Saturdays till two." },
  { f: 0.245, name: "This week", say: "Thursday at seven. Bring a broken lamp, leave with a working one." },
  { f: 0.415, name: "Telephone", say: "600 555 028. If it's smoking, unplug it first." },
  { f: 0.585, name: "Find us", say: "Rúa do Cobre 11. Follow the smell of solder." },
  { f: 0.755, name: "Prices", say: "Looking is free. Most things come in under forty euros." },
  { f: 0.925, name: "Write", say: `ola@${s}.es. A photo of the damage helps.` },
];
// How far either side of a station you can still hear it.
const REACH = 0.055;

function wire(root: HTMLElement, vp: HTMLElement, c: Ctx, mode: Mode): Partial<Wired> {
  still(root);
  const foot = q(root, ".foot");
  const glass = q(root, ".glass");
  const scale = q(root, ".scale");
  const screen = q(root, ".screen");
  const cv = root.querySelector("canvas") as HTMLCanvasElement;
  const g = cv.getContext("2d") as CanvasRenderingContext2D;
  const needle = q(root, ".needle");
  const range = root.querySelector("input") as HTMLInputElement;
  const knob = q(root, ".tune");
  const sound = q(root, ".sound") as HTMLButtonElement;
  const live = q(root, ".live");
  const word = q(root, ".word");
  const cloth = q(root, ".badge");
  const names = [...root.querySelectorAll<HTMLButtonElement>(".st")];
  const list = STATIONS(root.dataset.slug ?? "");
  const calm = reducedMotion();
  const glow = rgb(root, "--lit");
  const text = document.createElement("canvas");
  const tx = text.getContext("2d") as CanvasRenderingContext2D;
  let f = calm ? list[0].f : 0.0;
  let v = 0;
  let goal: number | null = null;
  let hold: { id: "dial" | "knob"; last: number; t: number } | null = null;
  let drawn = -1;
  let warm = calm ? 1 : 0;
  let warmTo = 0;
  let begun = false;
  let heard = -1;
  let k = 1;
  let W = 1;
  let H = 1;
  let family = "sans-serif";
  let set: Wireless | null = null;

  const near = () => {
    let i = 0;
    list.forEach((s, n) => {
      if (Math.abs(s.f - f) < Math.abs(list[i].f - f)) i = n;
    });
    return { i, off: Math.min(1, Math.abs(list[i].f - f) / REACH) };
  };

  /** Sets the words once per station, as large as the glass allows. */
  const typeset = (i: number) => {
    text.width = cv.width;
    text.height = cv.height;
    tx.setTransform(k, 0, 0, k, 0, 0);
    const words = list[i].say.split(" ");
    let size = Math.min(H * 0.44, W * 0.078);
    let lines: string[] = [];
    for (; size > 13; size *= 0.95) {
      tx.font = `600 ${size}px ${family}`;
      lines = [];
      let l = "";
      for (const w of words) {
        const t = l ? `${l} ${w}` : w;
        if (tx.measureText(t).width > W && l) {
          lines.push(l);
          l = w;
        } else l = t;
      }
      lines.push(l);
      if (lines.length * size * 1.08 <= H * 0.96 && lines.every((x) => tx.measureText(x).width <= W)) break;
    }
    tx.textBaseline = "middle";
    tx.fillStyle = css(glow);
    lines.forEach((l, n) => tx.fillText(l, 0, H / 2 + (n - (lines.length - 1) / 2) * size * 1.08 + size * 0.08));
    drawn = i;
  };

  const draw = (off: number, i: number) => {
    if (drawn !== i) typeset(i);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cv.width, cv.height);
    const clear = clamp(1 - off * 1.1);
    if (clear > 0) {
      const h = Math.max(2, Math.round(3 * k));
      if (off < 0.04) {
        g.globalAlpha = warm;
        g.drawImage(text, 0, 0);
      } else {
        // Reception: every band of it slips by its own amount.
        const slip = off * off * 120 * k;
        const roll = Math.random() * 9;
        for (let y = 0; y < cv.height; y += h) {
          const o = (Math.sin(y * 0.021 + roll) * 0.5 + (Math.random() - 0.5)) * slip;
          g.globalAlpha = warm * clear * (0.45 + Math.random() * 0.55);
          g.drawImage(text, 0, y, cv.width, h, o, y, cv.width, h);
        }
      }
    }
    if (off > 0.04 && !calm) {
      g.fillStyle = css(glow);
      const n = Math.round(((W * H) / 150) * Math.min(1, off * 1.4));
      for (let j = 0; j < n; j++) {
        g.globalAlpha = Math.random() * 0.62 * warm * Math.min(1, off * 1.6);
        g.fillRect(Math.random() * cv.width, Math.random() * cv.height, (1 + Math.random() * 7) * k, 1.3 * k);
      }
    }
    g.globalAlpha = 1;
  };

  const pose = () => {
    const { i, off } = near();
    needle.style.transform = `translateX(${(f * scale.clientWidth).toFixed(1)}px)`;
    knob.style.setProperty("--r", `${(f * 1500).toFixed(1)}deg`);
    root.style.setProperty("--warm", warm.toFixed(3));
    root.style.setProperty("--n", `${(scale.offsetLeft + f * scale.clientWidth).toFixed(0)}px`);
    root.style.setProperty("--eye", (off * 74 + 5).toFixed(1));
    const on = off < 0.3 ? i : -1;
    if (on !== heard) {
      heard = on;
      names.forEach((b, n) => b.classList.toggle("on", n === on));
      live.textContent = on >= 0 ? `${list[on].name}. ${list[on].say}` : "";
    }
    if (document.activeElement !== range || hold) range.value = String(Math.round(f * 1000));
    range.setAttribute("aria-valuetext", on >= 0 ? list[on].name : "Static");
    set?.tune(i, off);
    return { i, off };
  };

  const loop = ticker(root, glass, mode, (dt) => {
    warm += (warmTo - warm) * Math.min(1, dt * 2.6);
    if (goal !== null) {
      v += ((goal - f) * 46 - v * 11) * dt;
      f += v * dt;
      if (Math.abs(goal - f) < 0.0008 && Math.abs(v) < 0.004) {
        f = goal;
        v = 0;
        goal = null;
      }
    } else if (!hold) {
      // A heavy flywheel behind the dial, and a station pulls when you're close.
      v *= Math.exp(-dt * 2.1);
      const { i, off } = near();
      if (off < 1 && Math.abs(v) < 0.16) {
        v += ((list[i].f - f) * 60 - v * 10) * dt;
        if (Math.abs(list[i].f - f) < 0.0006 && Math.abs(v) < 0.004) {
          f = list[i].f;
          v = 0;
        }
      }
      f += v * dt;
    }
    if (f < 0 || f > 1) {
      f = clamp(f);
      v *= -0.25;
    }
    const { i, off } = pose();
    draw(off, i);
    // Static never sits still, but a station that's in tune can.
    return !!hold || goal !== null || Math.abs(v) > 0.0004 || off > 0.04 || Math.abs(warmTo - warm) > 0.004;
  });

  const go = (to: number) => {
    if (calm) {
      f = to;
      const { i, off } = pose();
      draw(off, i);
      return;
    }
    goal = to;
    loop.wake();
  };
  names.forEach((b, i) => b.addEventListener("click", () => moved < 6 && go(list[i].f)));
  range.addEventListener("input", () => {
    const raw = Number(range.value) / 1000;
    // Arrow keys go station to station, from wherever it's already headed.
    const from = goal ?? f;
    if (Math.abs(raw - f) < 0.03) {
      const next = raw > f ? list.find((s) => s.f > from + 0.004) : [...list].reverse().find((s) => s.f < from - 0.004);
      if (next) go(next.f);
    } else go(raw);
  });

  let moved = 0;
  const angle = (e: PointerEvent) => {
    const p = at(knob, e);
    return Math.atan2(p.y - knob.clientHeight / 2, p.x - knob.clientWidth / 2);
  };
  const grab = (el: HTMLElement, id: "dial" | "knob") => {
    el.addEventListener("pointerdown", (e) => {
      if (calm && id === "knob") return;
      hold = { id, last: id === "dial" ? at(scale, e).x : angle(e), t: performance.now() };
      moved = 0;
      goal = null;
      v = 0;
      loop.wake();
    });
    const move = (e: PointerEvent) => {
      if (!hold || hold.id !== id) return;
      let d: number;
      if (id === "dial") {
        const x = at(scale, e).x;
        d = (x - hold.last) / scale.clientWidth;
        hold.last = x;
        moved += Math.abs(d) * scale.clientWidth;
      } else {
        const a = angle(e);
        d = ((a - hold.last + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        hold.last = a;
        moved += Math.abs(d) * 60;
        d *= 57.3 / 1500;
      }
      if (moved > 5 && !el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
      const t = performance.now();
      const s = Math.max(0.008, (t - hold.t) / 1000);
      f = clamp(f + d);
      v = v * 0.55 + clamp(d / s, -2.4, 2.4) * 0.45;
      hold.t = t;
      if (calm) {
        const n = pose();
        draw(n.off, n.i);
      } else loop.wake();
    };
    const up = () => {
      if (!hold || hold.id !== id) return;
      if (performance.now() - hold.t > 90) v = 0;
      hold = null;
      loop.wake();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };
  grab(scale, "dial");
  grab(knob, "knob");
  // Tapping the glass between stations goes there.
  scale.addEventListener("click", (e) => {
    if (moved < 6 && !(e.target as HTMLElement).closest("button")) go(clamp(at(scale, e).x / scale.clientWidth));
  });

  const quiet = () => {
    set?.off();
    set = null;
    sound.setAttribute("aria-pressed", "false");
  };
  sound.addEventListener("click", () => {
    if (set) quiet();
    else {
      set = wireless();
      if (set) sound.setAttribute("aria-pressed", "true");
      pose();
      loop.wake();
    }
  });
  // It shouldn't play on once you've scrolled away from it.
  const io = new IntersectionObserver((l) => {
    if (!l[l.length - 1].isIntersecting) quiet();
  });
  io.observe(glass);

  const size = () => {
    k = density(mode, 2);
    fitCanvas(cv, k, screen);
    W = screen.clientWidth;
    H = screen.clientHeight;
    drawn = -1;
    fitName(word, cloth, word.dataset.name ?? "", cloth.clientHeight * 0.8, cloth.clientHeight * 0.92, 0.98);
    // The badge tilts, but a long one less, or its ends leave the cloth.
    word.style.rotate = `${-Math.min(3, (cloth.clientHeight * 9) / Math.max(1, word.offsetWidth)).toFixed(2)}deg`;
    const { i, off } = pose();
    draw(off, i);
    loop.wake();
  };
  const face = getComputedStyle(q(root, ".jo")).fontFamily;
  const badge = getComputedStyle(word).fontFamily;
  void Promise.all([loadFont(face, "Aa", "600"), loadFont(badge, word.dataset.name ?? "", "700")]).then(() => {
    if (!root.isConnected) return;
    family = face;
    size();
  });
  return {
    start: () => Math.max(0, c.top(foot) - c.H() * 0.75),
    fit: size,
    update() {
      const seen = (vp.scrollTop + c.H() - c.top(glass)) / Math.min(glass.offsetHeight, c.H());
      warmTo = calm || seen > 0.35 ? 1 : 0;
      if (calm) warm = 1;
      if (!begun && seen > 0.7 && !calm) {
        begun = true;
        if (f < 0.01) go(list[0].f);
      } else if (seen <= 0 && begun) {
        begun = false;
        if (mode === "preview") f = 0;
      }
      loop.poke();
      if (Math.abs(warmTo - warm) > 0.01) loop.wake();
    },
    auto(t) {
      if (t > 500 && t < 560) go(list[2].f);
    },
    stop() {
      quiet();
      io.disconnect();
      loop.stop();
    },
  };
}

export const radio: FooterDemo = {
  id: "radio",
  title: "Radio",
  brand: "Faísca",
  who: "a repair shop for anything with a plug",
  tags: ["Turn the dial", "Every station's useful", "Sound, if you want it"],
  desc: "The footer is an old wireless. Turn the dial through the static and each station reads out something useful: the hours, the number, what's on this week. Tap a name on the glass and it tunes itself. There's a switch for the sound, and every station has its own tune.",
  hint: "Scroll down, turn the dial, and try the sound switch.",
  pals: [
    { n: "Walnut", v: { "--cab": "#7d4426", "--cab2": "#3a1a0d", "--wood": "1", "--cloth": "#c9ab74", "--cloth2": "#8c6a3b", "--glass": "#1d0d05", "--lit": "#ffce7d", "--needle": "#ff4b2b", "--gold": "#fbe3a4", "--gold2": "#8d5a1c", "--key": "#f6ecd4", "--keyink": "#2a160b", "--go": "#d23a22", "--goink": "#fff4e0", "--say": "#fbe9cc", "--page": "#f0dfbf", "--pink": "#2a160b" } },
    { n: "Mint", v: { "--cab": "#8cc7b1", "--cab2": "#64a892", "--wood": "0", "--cloth": "#f3ead6", "--cloth2": "#c5b594", "--glass": "#07251f", "--lit": "#c8ffd9", "--needle": "#ff6a4d", "--gold": "#e8594a", "--gold2": "#7e1f19", "--key": "#fffaf0", "--keyink": "#123a30", "--go": "#e8594a", "--goink": "#200504", "--say": "#0c2b24", "--page": "#f3ead6", "--pink": "#123a30" } },
    { n: "Cherry", v: { "--cab": "#c9202c", "--cab2": "#6d0812", "--wood": "0", "--cloth": "#e9e7e2", "--cloth2": "#a9a7a4", "--glass": "#120507", "--lit": "#fff0d0", "--needle": "#ffb400", "--gold": "#c9202c", "--gold2": "#52050d", "--key": "#fbf9f4", "--keyink": "#26070a", "--go": "#ffc021", "--goink": "#26070a", "--say": "#fff1ea", "--page": "#26070a", "--pink": "#fff1ea" } },
  ],
  sw: (p) => [p["--cab"], p["--cloth"], p["--lit"]],
  build: (n, s) => `<div class="radio" data-slug="${s}"><i class="jo" hidden></i>
<section class="pre"><h3>It's not broken. It's waiting.</h3><p>${esc(n)} mends lamps, toasters, amplifiers and the thing in your cupboard you've been feeling guilty about.</p></section>
<footer class="foot">
 <div class="cab">
  <div class="cloth"><div class="badge"><div class="word" data-name="${esc(n)}">${esc(n)}</div></div></div>
  <div class="glass">
   <div class="screen"><canvas aria-hidden="true"></canvas></div><i class="eye" aria-hidden="true"></i>
   <div class="scale"><i class="ticks" aria-hidden="true"></i><input type="range" min="0" max="1000" step="10" aria-label="Tuning dial">${STATIONS(s).map((x, i) => `<button class="st" type="button" tabindex="-1" style="--f:${x.f};--row:${i % 2}">${x.name}</button>`).join("")}<i class="needle" aria-hidden="true"></i></div>
   <p class="live" aria-live="polite"></p>
  </div>
  <div class="deck">
   <button class="knob sound" type="button" aria-pressed="false"><i></i><span>Sound</span></button>
   <nav class="keys" aria-label="Footer"><a class="go" href="#" data-demo>Book a repair</a><a href="#">What we fix</a><a href="#">Repair club</a><a href="#">For sale</a></nav>
   <div class="knob tune" aria-hidden="true"><i></i><span>Tuning</span></div>
  </div>
  <div class="base"><p>© 2026 ${esc(n)}</p><p>Tue to Fri 9 till 6, Sat till 2</p><p><a href="#">600 555 028</a></p><p><a href="#">ola@${s}.es</a></p></div>
 </div>
</footer></div>`,
  css: `
.radio{--warm:0;--n:0px;--eye:60;background:var(--page);color:var(--say);font-family:var(--fx-josefin),"Josefin Sans",Futura,sans-serif;letter-spacing:-.01em;
 & .jo{font-family:var(--fx-josefin),"Josefin Sans",sans-serif}
 & a:focus-visible,& button:focus-visible{outline:3px solid var(--say);outline-offset:3px}
 & .pre{display:grid;grid-template-columns:1.8fr 1fr;align-items:end;gap:26px 6cqw;min-height:calc(var(--h)*.74);padding:max(28px,4cqw) max(18px,3.4cqw);background:var(--page);color:var(--pink)}
 & .pre h3{font-size:clamp(50px,8.6cqw,140px);font-weight:300;line-height:.9;letter-spacing:-.055em}
 & .pre p{font-size:clamp(17px,1.5cqw,22px);line-height:1.35}
 & .foot{height:max(640px,var(--h));background:var(--cab2);padding:max(8px,.7cqw)}
 & .cab{position:relative;display:flex;flex-direction:column;height:100%;padding:max(16px,1.9cqw) max(16px,2.2cqw) max(6px,.6cqw);border-radius:max(22px,2.6cqw);overflow:hidden;isolation:isolate;user-select:none;-webkit-user-select:none;background:linear-gradient(178deg,color-mix(in srgb,var(--cab),#fff 26%),var(--cab) 9%,var(--cab) 72%,var(--cab2));box-shadow:inset 0 2px 1px rgb(255 255 255/.5),inset 0 -8px 20px rgb(0 0 0/.45),inset 10px 0 18px -8px rgb(255 255 255/.18),inset -10px 0 22px -6px rgb(0 0 0/.4)}
 & .cab::before{content:"";position:absolute;inset:0;z-index:-1;background:url(/studio/media/sh-oak.webp) 50%/max(1100px,100%) auto;mix-blend-mode:multiply;opacity:calc(var(--wood)*.95);filter:contrast(1.9) saturate(.9)}
 & .cloth{position:relative;flex:1;min-height:0;border-radius:max(12px,1.3cqw) max(12px,1.3cqw) 5px 5px;box-shadow:0 0 0 max(3px,.3cqw) var(--gold2),0 0 0 max(4.5px,.42cqw) color-mix(in srgb,var(--gold),#fff 20%),inset 0 12px 26px rgb(0 0 0/.45),inset 0 -6px 14px rgb(0 0 0/.2);background:repeating-linear-gradient(0deg,rgb(0 0 0/.24) 0 1.5px,transparent 1.5px 4px),repeating-linear-gradient(90deg,rgb(255 255 255/.24) 0 1.5px,transparent 1.5px 4px),repeating-linear-gradient(90deg,var(--cloth2) 0 5px,transparent 5px 42px),repeating-linear-gradient(0deg,color-mix(in srgb,var(--cloth2) 55%,transparent) 0 3px,transparent 3px 27px),var(--cloth)}
 & .badge{position:absolute;inset:4% 3% 2%;display:grid;align-items:center}
 & .word{font:700 100px/.98 var(--fx-oleo),"Oleo Script",cursive;letter-spacing:-.01em;padding:0 .06em;justify-self:start;transform-origin:50% 60%;color:var(--gold);text-shadow:0 .008em 0 color-mix(in srgb,var(--gold),#fff 55%),0 .02em 0 var(--gold2),0 .032em 0 var(--gold2),0 .044em 0 color-mix(in srgb,var(--gold2),#000 20%),.02em .085em .05em rgb(0 0 0/.55)}
 & .glass{position:relative;height:39%;margin-top:max(14px,1.5cqw);padding:max(12px,1.2cqw) max(14px,1.8cqw) 0;display:flex;flex-direction:column;border-radius:max(8px,.8cqw);overflow:hidden;background:radial-gradient(34cqw 120% at var(--n) 100%,color-mix(in srgb,var(--lit) calc(var(--warm)*46%),transparent),transparent 72%),radial-gradient(90% 130% at 50% 110%,color-mix(in srgb,var(--lit) calc(var(--warm)*17%),transparent),transparent),var(--glass);box-shadow:0 0 0 max(3px,.3cqw) var(--gold2),0 0 0 max(4.5px,.42cqw) color-mix(in srgb,var(--gold),#fff 20%),inset 0 6px 22px rgb(0 0 0/.8)}
 & .glass::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(172deg,rgb(255 255 255/.15),rgb(255 255 255/.03) 26%,transparent 26.4%)}
 & .screen{position:relative;flex:1;min-height:0;margin-right:max(74px,9cqw)}
 & canvas{position:absolute;inset:0;width:100%;height:100%}
 & .eye{position:absolute;right:max(14px,1.8cqw);top:max(12px,1.4cqw);width:max(56px,6.4cqw);aspect-ratio:1;border-radius:50%;opacity:calc(.25 + var(--warm)*.75);background:radial-gradient(circle,#0b0b0b 0 23%,transparent 24%),conic-gradient(from calc(180deg - var(--eye)*1deg),#04240f 0 calc(var(--eye)*2deg),#5dff9a calc(var(--eye)*2deg + 3deg) calc(360deg - 3deg),#04240f 360deg);box-shadow:0 0 0 3px #000,0 0 0 5px var(--gold2),0 0 max(14px,1.6cqw) rgb(80 255 150/calc(var(--warm)*.35))}
 & .scale{position:relative;height:max(104px,46%);margin:0 -4px;touch-action:pan-y;cursor:ew-resize;user-select:none;-webkit-user-select:none}
 & .ticks{position:absolute;left:0;right:0;bottom:max(10px,1cqw);height:20px;opacity:calc(.35 + var(--warm)*.65);background:repeating-linear-gradient(90deg,var(--lit) 0 1.5px,transparent 1.5px 10%) 0 100%/100% 100% no-repeat,repeating-linear-gradient(90deg,var(--lit) 0 1px,transparent 1px 1%) 0 100%/100% 45% no-repeat}
 & input{position:absolute;inset:auto 0 0;width:100%;height:44px;margin:0;opacity:0;pointer-events:none}
 & .scale:has(input:focus-visible){outline:3px solid var(--lit);outline-offset:-2px;border-radius:6px}
 & .st{position:absolute;left:calc(var(--f)*100%);top:calc(var(--row)*32% + 2%);translate:0 0;min-height:44px;padding:0 8px 0 10px;border:0;background:none;color:var(--lit);font:400 clamp(16px,1.7cqw,27px)/1 var(--fx-josefin),"Josefin Sans",sans-serif;letter-spacing:-.02em;white-space:nowrap;opacity:calc(.4 + var(--warm)*.42);cursor:pointer;transition:opacity .2s,text-shadow .3s}
 & .st::before{content:"";position:absolute;left:-1px;top:50%;height:calc(100% + 40px);width:2px;margin-top:-.45em;background:linear-gradient(var(--lit),transparent);opacity:.45}
 & .st.on{opacity:1;font-weight:600;text-shadow:0 0 .7em var(--lit)}
 & .needle{position:absolute;left:-1.5px;top:0;bottom:4px;width:3px;background:var(--needle);box-shadow:0 0 12px var(--needle),5px 3px 5px rgb(0 0 0/.6);pointer-events:none}
 & .live{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 & .deck{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:max(14px,2.6cqw);padding:max(12px,1.3cqw) 0 max(4px,.4cqw)}
 & .knob{--r:-40deg;position:relative;display:grid;justify-items:center;gap:7px;padding:0;border:0;background:none;color:inherit;font:600 16px/1 var(--fx-josefin),sans-serif;letter-spacing:-.01em;touch-action:none;cursor:grab;-webkit-tap-highlight-color:transparent}
 & .knob i{position:relative;display:block;width:max(74px,7.4cqw);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,transparent 0 63%,rgb(0 0 0/.35) 64% 66%,transparent 67%),repeating-conic-gradient(#2b1b12 0 4deg,#5d4434 4deg 8deg);box-shadow:0 7px 12px rgb(0 0 0/.55),0 1px 0 rgb(255 255 255/.35) inset;rotate:var(--r)}
 & .knob i::before{content:"";position:absolute;inset:17%;border-radius:50%;rotate:calc(var(--r)*-1);background:conic-gradient(from 20deg,#8f7440,#fff3cf 12%,#a98a4e 26%,#fdf0cb 40%,#8f7440 52%,#f8e8bc 64%,#9d7f45 78%,#fff3cf 90%,#8f7440);box-shadow:inset 0 0 0 1px rgb(0 0 0/.35)}
 & .knob i::after{content:"";position:absolute;left:50%;top:20%;width:max(5px,.5cqw);height:19%;margin-left:calc(max(5px,.5cqw)/-2);border-radius:3px;background:#2b1b12}
 & .sound{cursor:pointer}
 & .sound i{transition:rotate .35s cubic-bezier(.2,1.8,.4,1)}
 & .sound[aria-pressed=true]{--r:48deg}
 & .sound span::after{content:" off"}& .sound[aria-pressed=true] span::after{content:" on"}
 & .keys{display:grid;grid-template-columns:1.5fr 1fr 1fr 1fr;gap:4px;padding:5px 5px 9px;border-radius:9px;background:rgb(0 0 0/.55);box-shadow:inset 0 3px 8px rgb(0 0 0/.7),0 1px 0 rgb(255 255 255/.25)}
 & .keys a{display:grid;place-items:center;min-height:max(58px,5.4cqw);padding:6px 8px 0;border-radius:5px;background:linear-gradient(color-mix(in srgb,var(--key),#fff 50%),var(--key) 24%,color-mix(in srgb,var(--key),#7a5a30 14%));color:var(--keyink);font-size:clamp(16px,1.45cqw,22px);font-weight:600;text-align:center;line-height:1.05;letter-spacing:-.025em;box-shadow:0 6px 0 color-mix(in srgb,var(--key),#3a2208 52%);transition:transform .3s cubic-bezier(.2,1.8,.4,1),box-shadow .3s}
 & .keys a.go{background:linear-gradient(color-mix(in srgb,var(--go),#fff 26%),var(--go) 26%,color-mix(in srgb,var(--go),#000 14%));color:var(--goink);font-size:clamp(20px,1.9cqw,30px);box-shadow:0 6px 0 color-mix(in srgb,var(--go),#000 52%)}
 & .keys a:active{transform:translateY(5px);box-shadow:0 1px 0 #000;transition-duration:.05s}
 & .base{user-select:text;-webkit-user-select:text;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0 24px;padding:0 4px;font-size:clamp(15px,1.15cqw,17px)}
 & .base a{display:inline-block;padding:9px 0;text-decoration:underline;text-underline-offset:.22em;text-decoration-thickness:1px}
 @container (max-width:720px){
  & .pre{grid-template-columns:1fr;min-height:0;padding:34px 18px 40px}
  & .foot{height:max(720px,var(--h))}
  & .cab{padding:14px 14px 4px;border-radius:26px}
  & .glass{height:290px;padding:12px 12px 0}
  & .screen{margin-right:62px}
  & .eye{width:50px;right:12px;top:12px}
  & .scale{height:168px;margin:0 6px}
  & .st{font-size:17px;top:calc(var(--rw,0)*44px)}
  & .st:nth-of-type(3n+2){--rw:1}& .st:nth-of-type(3n){--rw:2}
  & .st:nth-of-type(6){translate:-100% 0;padding:0 10px 0 8px}
  & .st:nth-of-type(6)::before{left:auto;right:-1px}
  & .deck{grid-template-columns:auto auto;justify-content:space-between;gap:12px;padding-top:14px}
  & .keys{grid-column:1/-1;grid-row:1;grid-template-columns:1fr 1fr 1fr}
  & .keys a.go{grid-column:1/-1}
  & .keys a{min-height:50px}
  & .knob{grid-row:2;grid-template-columns:auto auto;align-items:center;gap:10px}
  & .knob i{width:70px}
  & .tune{direction:rtl}
  & .base{display:grid;grid-template-columns:1fr auto;padding:2px 4px 4px}
  & .base a{display:inline-flex;align-items:center;min-height:44px;padding-top:0;padding-bottom:0}
  & .base p:nth-child(even){text-align:right}
 }
 @media (prefers-reduced-motion:reduce){& *{transition:none!important}}
}`,
  wire,
};
