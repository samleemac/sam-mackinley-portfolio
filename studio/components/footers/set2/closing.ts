// A shop shutting for the night. Every window is a switch: the blind is
// printed with something useful, and you can only read it with the light on.

import { clamp, esc, q, reducedMotion, type Ctx, type FooterDemo, type Wired } from "../engine";
import { at, fitName, loadFont, still } from "./kit";

/** What's on each blind, and the shapes on the sill underneath it. */
const ROOMS = (s: string): [string, string, string, string][] => [
  ["Hours", "10 till 8", "Tuesday to Saturday", '<path d="M20 100V58h60v42z"/><path d="M26 58l8-30h30l8 30z"/><circle cx="138" cy="66" r="24"/><path d="M134 88h8v12h-8z"/>'],
  ["Phone", "600 555 061", "Ask for Filla", '<path d="M118 100c0-22 8-34 26-34s26 12 26 34zM144 66c-13 0-19-10-19-21s8-20 19-20 19 9 19 20-6 21-19 21z"/><path d="M158 44c12-2 12 24-2 30l-3-5c8-4 8-16 4-19z"/>'],
  ["Find us", "Praza do Pan 3", "Behind the fountain", '<path d="M30 100l7-34h36l7 34z"/><path d="M55 68C30 60 22 34 32 10c18 8 26 30 24 56 2-22 14-40 32-46 4 22-8 42-32 50z"/><path d="M128 100V84h44v16zM134 84V70h32v14z"/>'],
  ["Thursday", "Poems, read badly", "19:00, wine after", '<path d="M36 100V40h12v60zM50 100V30h14v70zM66 100V46h9v54zM78 100l12-58 11 2-12 56z"/><path d="M140 100V72c0-10 24-10 24 0v28z"/><path d="M150 66V34h4v32z"/>'],
  ["Write", "hola@" + s + ".es", "We answer by hand", '<path d="M28 100V74h70v26z"/><path d="M40 74l6-34h34l6 34z"/><path d="M130 100l4-22h26l4 22zM142 78l14-46 4 1-13 45z"/>'],
  ["Second-hand", "We buy books", "Mornings, no boxes of maps", '<path d="M24 100V86h64v14zM30 86V74h56v12zM22 74V60h58v14zM34 60V50h44v10z"/><path d="M126 100c-6-22 2-40 20-40l2-10 8 8c16 2 20 20 16 42z"/>'],
];

const SHELF = (() => {
  // Two shelves of books, the same every time.
  let out = "";
  let n = 7;
  const r = () => (n = (n * 73 + 41) % 251) / 251;
  for (const y of [92, 178]) {
    let x = 12;
    while (x < 300) {
      const w = 7 + r() * 11;
      const h = 44 + r() * 26;
      if (r() > 0.12) out += `<rect x="${x.toFixed(1)}" y="${(y - h).toFixed(1)}" width="${(w - 1.4).toFixed(1)}" height="${h.toFixed(1)}" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
      x += w;
    }
    out += `<rect x="0" y="${y}" width="320" height="6"/>`;
  }
  return out;
})();
const TABLE = '<path d="M20 240v-34h118v34zM36 206v-12h84v12zM44 194v-13h70v13zM40 181v-11h66v11z"/><path d="M172 240v-28h100v28zM184 212v-10h76v10zM214 202l8-42h12l8 42z"/>';
const CAT = '<g class="cat"><path d="M196 240c-22-4-30-22-22-44 5-14 16-20 20-32l-6-22 15 8h14l15-8-4 22c10 14 18 34 14 54 10 4 24 2 30-10l7 5c-8 18-26 27-48 27z"/><g class="eyes"><ellipse cx="203" cy="163" rx="4.4" ry="3.6"/><ellipse cx="219" cy="163" rx="4.4" ry="3.6"/></g></g>';
const WALKER = '<svg class="walker" viewBox="0 0 90 200" aria-hidden="true"><g class="leg l1"><path d="M40 116h15l-3 74h12v7H38z"/></g><g class="leg l2"><path d="M40 116h15l-3 74h12v7H38z"/></g><path d="M30 62c0-14 34-14 36 0l8 66H24z"/><path d="M62 68l16 40-6 4-18-34z"/><path d="M66 110h22v26H66zM71 110c0-9 12-9 12 0h-3c0-5-6-5-6 0z"/><circle cx="48" cy="36" r="14"/><path d="M26 32h45v5H26zM34 32c0-22 28-22 28 0z"/><path d="M34 50h30l2 9H32zM34 54l-18 9 2 5 20-8z"/></svg>';

const FORGOT = [1, 3];

function wire(root: HTMLElement, vp: HTMLElement, c: Ctx): Partial<Wired> {
  still(root);
  const foot = q(root, ".foot");
  const front = q(root, ".front");
  const wins = [...root.querySelectorAll<HTMLButtonElement>(".win")];
  const sign = q(root, ".sign") as HTMLButtonElement;
  const line = q(root, ".line");
  const board = q(root, ".board");
  const word = q(root, ".board b");
  const calm = reducedMotion();
  // The order the rooms go dark. The shop itself is last.
  const order = [4, 0, 5, 2, 3, 1];
  const on = wins.map(() => true);
  let shop = true;
  let step = -1;
  let hush = false;
  let timers: number[] = [];

  const set = (i: number, v: boolean, byHand = false) => {
    if (on[i] === v) return;
    on[i] = v;
    const w = wins[i];
    w.classList.toggle("lit", v);
    w.setAttribute("aria-pressed", String(v));
    if (byHand && v) w.classList.add("hand");
    front.style.setProperty(`--w${i}`, v ? "1" : "0");
  };
  const setShop = (v: boolean, byHand = false) => {
    if (shop === v) return;
    shop = v;
    root.classList.toggle("open", v);
    root.classList.toggle("left", !v);
    sign.setAttribute("aria-pressed", String(!v));
    line.textContent = !v ? "That's us for tonight." : byHand ? "Go on, five more minutes." : "Nearly closing.";
  };
  const tug = (w: HTMLElement, from = 0) => {
    const cord = w.querySelector(".cord") as HTMLElement;
    if (calm) return;
    cord.style.setProperty("--pull", "0px");
    cord.animate(
      [{ transform: `translateY(${from || 16}px)` }, { transform: "translateY(-7px)" }, { transform: "translateY(4px) rotate(3deg)" }, { transform: "translateY(-1px) rotate(-2deg)" }, { transform: "none" }],
      { duration: 620, easing: "ease-out" },
    );
  };

  wins.forEach((w, i) => {
    let y0 = 0;
    let far = 0;
    let down = false;
    const cord = w.querySelector(".cord") as HTMLElement;
    w.addEventListener("pointerdown", (e) => {
      down = (e.target as HTMLElement).closest(".cord") !== null;
      y0 = at(w, e).y;
      far = 0;
      if (down) w.setPointerCapture(e.pointerId);
    });
    w.addEventListener("pointermove", (e) => {
      if (!down) return;
      const d = Math.max(0, at(w, e).y - y0);
      // It gives, then it doesn't.
      far = 46 * (1 - Math.exp(-d / 46));
      cord.style.setProperty("--pull", `${far.toFixed(1)}px`);
    });
    const up = () => {
      if (!down) return;
      down = false;
      cord.style.setProperty("--pull", "0px");
    };
    w.addEventListener("pointercancel", up);
    w.addEventListener("click", () => {
      const f = far;
      up();
      tug(w, f);
      set(i, !on[i], true);
      hush = true;
    });
  });
  sign.addEventListener("click", () => {
    timers.forEach((t) => window.clearTimeout(t));
    const v = !shop;
    hush = true;
    setShop(v, true);
    timers = order.map((i, n) => window.setTimeout(() => set(i, v), calm ? 0 : 120 + n * 130));
  });

  const size = () => {
    fitName(word, board, word.dataset.name ?? "", board.clientHeight * 0.86, board.clientHeight, 1);
  };
  void loadFont(getComputedStyle(word).fontFamily, word.dataset.name ?? "").then(() => root.isConnected && size());

  return {
    start: () => Math.max(0, c.top(foot) - c.H() * 0.55),
    fit: size,
    update() {
      const range = Math.min(foot.offsetHeight * 0.9, c.H() * 1.05);
      const p = calm ? 1 : clamp((vp.scrollTop + c.H() * 0.98 - (c.top(foot) + foot.offsetHeight) + range) / range);
      root.style.setProperty("--p", p.toFixed(3));
      // One light every so often, with the pauses of somebody walking round.
      const marks = [0.3, 0.42, 0.5, 0.64, 0.72, 0.84, 0.95];
      const n = marks.filter((m) => p >= m).length;
      if (n === step) return;
      const back = n < step;
      step = n;
      if (p < 0.2) hush = false;
      if (hush && !back) return;
      // Two rooms stay lit: somebody always forgets.
      order.forEach((i, k) => set(i, n <= k || FORGOT.includes(i)));
      setShop(n < 7);
    },
    auto(t) {
      // In the gallery, somebody pops back to check a couple of rooms.
      const want: [number, number, number][] = [[0, 600, 2500], [4, 1200, 2600]];
      for (const [i, a, b] of want) {
        const v = t >= a && t < b;
        if (t >= 0 && on[i] !== v) {
          tug(wins[i]);
          set(i, v);
        }
      }
      if (t < 0 && step >= 6) want.forEach(([i]) => set(i, false));
    },
    stop: () => timers.forEach((t) => window.clearTimeout(t)),
  };
}

export const closing: FooterDemo = {
  id: "closing",
  title: "Closing time",
  brand: "Lomba & Filla",
  who: "a mother and daughter's bookshop",
  tags: ["On scroll", "Pull the cords", "Flip the sign"],
  desc: "It gets late as you scroll. The rooms over the shop go dark one at a time, the sign turns to Closed and the owner walks home. Pull a cord and that room lights up again, with something useful printed on the blind: the hours, the number, how to find the door.",
  hint: "Scroll to the bottom, then pull a cord or flip the sign.",
  pals: [
    { n: "Slate", v: { "--wall": "#8d9fb3", "--trim": "#e8e6df", "--shop": "#164a3c", "--gold": "#f6d9a0", "--sky": "#f0a184", "--sky2": "#a7b6cf", "--night": "#111a3a", "--glow": "#ffcf77", "--street": "#151a2c", "--ink": "#f6efe1", "--btn": "#ffcf77", "--on": "#1b1508" } },
    { n: "Brick", v: { "--wall": "#b5523f", "--trim": "#f0d9c4", "--shop": "#152247", "--gold": "#ffe3cf", "--sky": "#f7c4b4", "--sky2": "#b9a5d6", "--night": "#1c1238", "--glow": "#ffbf70", "--street": "#190f26", "--ink": "#fbe9df", "--btn": "#ff9e7a", "--on": "#24080a" } },
    { n: "Ochre", v: { "--wall": "#e3b64b", "--trim": "#fff6dc", "--shop": "#7c1d2c", "--gold": "#ffe9b0", "--sky": "#ffe2a8", "--sky2": "#7cc4c4", "--night": "#062f3b", "--glow": "#ffe39a", "--street": "#08232b", "--ink": "#fdf4dc", "--btn": "#ffe08a", "--on": "#20170a" } },
  ],
  sw: (p) => [p["--wall"], p["--shop"], p["--glow"]],
  build: (n, s) => `<div class="shut open">
<section class="pre"><h3>Somebody's already read it. That's the point.</h3><p>${esc(n)} has eleven thousand second-hand books on three floors and a rough idea where most of them are.</p></section>
<footer class="foot">
 <div class="front">
  <div class="sky" aria-hidden="true"></div>
  <svg class="roofs" viewBox="0 0 1440 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 120V70l90-34 90 34v-20h22V28h26v22h60l70-30 80 34v26h120V60l100-40 104 40V24h30v44h120l60-26 70 26h40V40h28v28h70l84-36 90 36v52z"/></svg>
  <div class="wall" aria-hidden="true"></div>
  <div class="lead" aria-hidden="true"></div>
  <div class="rooms">${ROOMS(s).map(([k, a, b, art], i) => `<button class="win lit" type="button" aria-pressed="true" aria-label="${k}: ${esc(a)}. ${esc(b)}. Light switch" style="--i:${i}"><span class="glass"><svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${art}</svg><span class="blind${a.length > 13 ? " long" : a.length < 12 ? " one" : ""}"><small>${k}</small><b>${a.includes("@") ? esc(a).replace("@", "@<wbr>") : esc(a)}</b><i>${esc(b)}</i></span><span class="cord"></span></span><span class="sill"></span></button>`).join("")}</div>
  <div class="shopf">
   <div class="board"><b data-name="${esc(n)}">${esc(n)}</b></div>
   <div class="bay b1" aria-hidden="true"><svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMax slice"><g class="far">${SHELF}</g>${TABLE}</svg></div>
   <div class="door"><div class="pane" aria-hidden="true"></div><button class="sign" type="button" aria-pressed="false" aria-label="Turn the sign on the door"><span><b>Open</b><b>Closed</b></span></button></div>
   <div class="bay b2" aria-hidden="true"><svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMax slice"><g class="far">${SHELF}</g>${CAT}<path d="M40 240v-24h92v24zM52 216v-12h70v12zM46 204v-10h62v10z"/></svg></div>
  </div>
  <div class="lamp" aria-hidden="true"></div>
  ${WALKER}
 </div>
 <div class="street"><div><h4 class="line" aria-live="polite">Nearly closing.</h4><p>The shelves are online all night, though.</p></div><a class="btn" href="#" data-demo>Browse the shelves</a>
  <p>Tue to Sat, 10 till 8<br>Praza do Pan 3</p><p><a href="#">600 555 061</a><a href="#">hola@${s}.es</a></p><p class="fine">© 2026 ${esc(n)}<a href="#">Privacy</a></p></div>
</footer></div>`,
  css: `
.shut{--p:0;--roof:max(54px,calc(var(--h)*.09));background:var(--trim);color:var(--ink);font-family:var(--fx-karla),Karla,sans-serif;--d:color-mix(in srgb,var(--night) calc(var(--p)*88%),transparent);
 & a:focus-visible,& button:focus-visible{outline:3px solid var(--btn);outline-offset:3px}
 & .pre{min-height:calc(var(--h)*.7);display:flex;flex-direction:column;justify-content:space-between;gap:36px;padding:max(26px,4cqw) max(18px,3.4cqw);background:var(--sky);color:var(--street)}
 & .pre h3{max-width:13ch;font:400 clamp(44px,8cqw,130px)/.95 var(--fx-gloock),Gloock,serif;letter-spacing:-.035em}
 & .pre p{max-width:36ch;font-size:clamp(17px,1.5cqw,22px);line-height:1.35}
 & .foot{position:relative;background:var(--street)}
 & .front{position:relative;display:flex;flex-direction:column;justify-content:flex-end;height:max(560px,calc(var(--h) - max(136px,11cqw)));overflow:hidden;isolation:isolate}
 & .sky{position:absolute;inset:0;z-index:-3;background:linear-gradient(var(--night),color-mix(in srgb,var(--night) 62%,var(--sky)) calc(var(--roof)*1.3))}
 & .sky::before{content:"";position:absolute;inset:0;background:linear-gradient(var(--sky2),var(--sky) calc(var(--roof)*1.4));opacity:calc(1 - var(--p))}
 & .roofs{position:absolute;left:0;right:0;top:0;width:100%;height:calc(var(--roof) + 8px);z-index:-2;fill:color-mix(in srgb,var(--night) calc(35% + var(--p)*62%),var(--sky2))}
 & .wall{position:absolute;inset:var(--roof) 0 0;z-index:-1;background:linear-gradient(var(--d),var(--d)),radial-gradient(60% 40% at 88% 78%,rgb(255 220 150/calc(var(--p)*.32)),transparent),repeating-linear-gradient(transparent 0 25px,rgb(0 0 0/.09) 25px 26px),linear-gradient(90deg,transparent 0 50%,rgb(255 255 255/.05) 50%) 0 0/118px 52px,var(--wall);border-top:max(10px,1cqw) solid color-mix(in srgb,var(--night) calc(var(--p)*74%),var(--trim));box-shadow:0 -4px 0 rgb(0 0 0/.25),inset 0 14px 16px -10px rgb(0 0 0/.5)}
 & .lead{position:absolute;left:1.1%;top:var(--roof);bottom:0;width:max(7px,.7cqw);z-index:-1;border-radius:4px;background:linear-gradient(90deg,rgb(0 0 0/.55),rgb(255 255 255/.22),rgb(0 0 0/.55)),color-mix(in srgb,var(--night) calc(40% + var(--p)*40%),var(--trim))}
 & .rooms{position:relative;flex:1;min-height:0;display:grid;grid-template-columns:repeat(6,1fr);gap:max(14px,2.5cqw);padding:max(18px,1.9cqw) 4.4% max(18px,1.9cqw);margin-top:calc(var(--roof) + max(10px,1cqw))}
 & .win{position:relative;display:block;height:100%;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
 & .glass{position:absolute;inset:0;overflow:hidden;border:max(6px,.6cqw) solid color-mix(in srgb,var(--night) calc(var(--p)*72%),var(--trim));background:linear-gradient(160deg,color-mix(in srgb,var(--sky2) calc(46% - var(--p)*36%),var(--night)) 0 30%,color-mix(in srgb,var(--sky2) calc(30% - var(--p)*24%),var(--night)) 30.5% 52%,color-mix(in srgb,var(--sky2) calc(40% - var(--p)*32%),var(--night)) 52.5%);box-shadow:0 0 0 1.5px rgb(0 0 0/.32),0 5px 9px rgb(0 0 0/.3)}
 & .glass::before{content:"";position:absolute;inset:0;background:radial-gradient(90% 70% at 50% 34%,#fff6d8,var(--glow) 46%,color-mix(in srgb,var(--glow),#b4501e 46%));opacity:0;transition:opacity .45s cubic-bezier(.2,.6,.3,1)}
 & .win::after{content:"";position:absolute;inset:-26%;z-index:-1;background:radial-gradient(closest-side,color-mix(in srgb,var(--glow) 72%,transparent),transparent);opacity:0;transition:opacity .5s}
 & .win.lit .glass::before{opacity:1;animation:shut-on .42s}
 & .win.lit::after{opacity:calc(.12 + var(--p)*.5)}
 & .glass svg{position:absolute;left:0;right:0;bottom:0;width:100%;height:46%;fill:color-mix(in srgb,var(--night) 88%,#000);opacity:.5;transition:opacity .4s}
 & .lit .glass svg{opacity:.9}
 & .blind{position:absolute;inset:0 0 34%;display:flex;flex-direction:column;justify-content:center;gap:.1em;padding:.4em 1.5em .5em .6em;background:linear-gradient(color-mix(in srgb,var(--night) 78%,var(--sky2)),color-mix(in srgb,var(--night) 86%,var(--sky2)));border-bottom:4px solid rgb(0 0 0/.3);color:#22140a;font-size:clamp(15px,1.42cqw,23px);line-height:1.1;transition:background .4s}
 & .blind::before{content:"";position:absolute;inset:0;background:radial-gradient(80% 90% at 50% 40%,#fffbe9,#ffeec2 60%,color-mix(in srgb,var(--glow),#fff 24%));opacity:0;transition:opacity .4s}
 & .lit .blind::before{opacity:1}
 & .blind>*{position:relative;opacity:0;transition:opacity .3s;font-style:normal}
 & .lit .blind>*{opacity:1}
 & .blind small{font-size:max(14px,.66em)}
 & .blind b{font:400 1.36em/1 var(--fx-gloock),Gloock,serif;letter-spacing:-.03em}
 & .blind.long b{font-size:1.16em}
 & .blind.one b{font-size:1.24em;white-space:nowrap}
 & .blind i{margin-top:.25em;font-size:max(14px,.66em);line-height:1.15}
 & .cord{--pull:0px;position:absolute;right:0;top:0;bottom:4%;width:44px;transform-origin:50% 0;cursor:grab;touch-action:none}
 & .cord::before{content:"";position:absolute;left:28px;top:0;bottom:12px;width:2px;background:#cfc4ab;transform-origin:0 0;translate:0 var(--pull)}
 & .cord::after{content:"";position:absolute;left:22px;bottom:0;width:14px;height:20px;border-radius:50% 50% 46% 46%/64% 64% 36% 36%;background:linear-gradient(90deg,#fff,#d9c79d 60%,#8b7447);translate:0 var(--pull);box-shadow:0 2px 3px rgb(0 0 0/.4)}
 & .sill{position:absolute;left:-4%;right:-4%;bottom:max(-9px,-.8cqw);height:max(10px,.95cqw);background:color-mix(in srgb,var(--night) calc(var(--p)*68%),var(--trim));box-shadow:0 5px 6px rgb(0 0 0/.35)}
 & .shopf{position:relative;display:grid;grid-template-columns:1fr minmax(118px,.36fr) 1fr;grid-template-rows:auto 1fr;gap:0 max(10px,1.2cqw);height:43%;margin:0 3.4%;padding:0 max(10px,1.2cqw);background:linear-gradient(var(--d2),var(--d2)),linear-gradient(90deg,rgb(255 255 255/.1),transparent 12% 88%,rgb(0 0 0/.2)),var(--shop);--d2:color-mix(in srgb,var(--night) calc(var(--p)*58%),transparent);box-shadow:0 0 0 1px rgb(0 0 0/.4)}
 & .board{grid-column:1/-1;display:grid;place-items:center;height:max(66px,6.4cqw);margin:0 calc(max(10px,1.2cqw)*-1);border-bottom:max(5px,.5cqw) solid rgb(0 0 0/.3);box-shadow:inset 0 3px 0 rgb(255 255 255/.16);overflow:hidden;background:radial-gradient(34% 150% at 18% -10%,rgb(255 226 160/.42),transparent),radial-gradient(34% 150% at 50% -10%,rgb(255 226 160/.42),transparent),radial-gradient(34% 150% at 82% -10%,rgb(255 226 160/.42),transparent)}
 & .board b{font:400 60px/1 var(--fx-gloock),Gloock,serif;letter-spacing:-.02em;color:var(--gold);text-shadow:0 .035em 0 rgb(0 0 0/.55);padding-bottom:.08em}
 & .bay,& .pane{position:relative;overflow:hidden;background:linear-gradient(150deg,color-mix(in srgb,var(--sky2) 24%,var(--night)) 0 34%,color-mix(in srgb,var(--sky2) 12%,var(--night)) 34.4%);box-shadow:inset 0 0 0 max(4px,.4cqw) color-mix(in srgb,var(--shop),#000 34%),inset 0 12px 18px rgb(0 0 0/.5)}
 & .bay{margin:max(10px,1cqw) 0 max(12px,1.4cqw)}
 & .bay::before,& .pane::before{content:"";position:absolute;inset:0;background:radial-gradient(80% 90% at 50% 20%,#fff3cd,var(--glow) 50%,color-mix(in srgb,var(--glow),#a5481c 50%));opacity:0;transition:opacity .5s}
 &.open .bay::before,&.open .pane::before{opacity:1}
 & .bay svg{position:absolute;inset:0;width:100%;height:100%;fill:color-mix(in srgb,var(--night) 80%,#000)}
 & .bay .far{fill:color-mix(in srgb,var(--glow),#7a2c12 62%);opacity:.12;transition:opacity .5s}
 &.open .bay .far{opacity:.9}
 & .eyes{fill:#c9ff8a;opacity:0;transition:opacity .6s .5s;animation:shut-blink 5.2s infinite;transform-origin:211px 163px}
 &.left .eyes{opacity:1}
 & .door{position:relative;padding:max(8px,.8cqw) 0 0}
 & .pane{height:100%;border:max(8px,.8cqw) solid color-mix(in srgb,var(--shop),#000 22%);border-bottom-width:max(34px,4cqw);box-shadow:0 0 0 1px rgb(0 0 0/.5),inset 0 8px 14px rgb(0 0 0/.5)}
 & .sign{position:absolute;left:50%;top:22%;width:96px;height:52px;margin-left:-48px;padding:0;border:0;background:none;cursor:pointer;perspective:420px;transform-origin:50% -26px;}
 & .sign::before{content:"";position:absolute;left:18px;right:18px;top:-20px;height:20px;background:linear-gradient(to bottom right,transparent 48%,#e8dcc0 48% 53%,transparent 53%) 0 0/50% 100% no-repeat,linear-gradient(to bottom left,transparent 48%,#e8dcc0 48% 53%,transparent 53%) 100% 0/50% 100% no-repeat;rotate:0deg;scale:1 -1;transform:scaleY(-1)}
 & .sign span{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateY(180deg);transition:transform .9s cubic-bezier(.3,1.7,.5,1)}
 &.open .sign span{transform:none}
 & .sign b{position:absolute;inset:0;display:grid;place-items:center;padding-bottom:2px;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:4px;background:#fbf3de;color:#8c1c1c;font:400 23px/1 var(--fx-gloock),Gloock,serif;letter-spacing:-.02em;box-shadow:0 3px 8px rgb(0 0 0/.45),inset 0 0 0 2px #fbf3de,inset 0 0 0 3.5px currentColor}
 & .sign b:last-child{transform:rotateY(180deg);background:#8c1c1c;color:#fbf3de}
 & .lamp{position:absolute;right:1.2%;bottom:0;width:max(7px,.6cqw);height:58%;background:linear-gradient(90deg,#0b0d14,#39405a 45%,#0b0d14);border-radius:3px 3px 0 0}
 & .lamp::before{content:"";position:absolute;left:50%;bottom:100%;width:max(24px,2.4cqw);aspect-ratio:.72;translate:-50% 0;clip-path:polygon(24% 0,76% 0,100% 22%,80% 100%,20% 100%,0 22%);background:color-mix(in srgb,#fff2c4 calc(var(--p)*150%),#59617a)}
 & .lamp::after{content:"";position:absolute;left:50%;bottom:100%;width:34cqw;height:34cqw;translate:-50% 44%;background:radial-gradient(closest-side,rgb(255 232 170/.62),rgb(255 210 130/.16) 40%,transparent);opacity:clamp(0,calc(var(--p)*2 - .5),1);pointer-events:none}
 & .walker{position:absolute;left:50%;bottom:0;height:min(31%,184px);width:auto;fill:#07080f;opacity:0;pointer-events:none}
 &.left .walker{animation:shut-walk 7.5s linear .7s 1 both}
 &.left .leg{animation:shut-leg .56s ease-in-out infinite alternate;transform-origin:47px 112px}
 &.left .l2{animation-direction:alternate-reverse}
 & .street{position:relative;z-index:2;display:grid;grid-template-columns:auto auto 1fr auto auto;align-items:center;gap:6px max(14px,1.5cqw);min-height:max(136px,11cqw);padding:14px max(16px,3.4cqw);background:linear-gradient(color-mix(in srgb,var(--street),#fff 14%) 0 5px,var(--street) 5px);font-size:clamp(15px,1.15cqw,17px);line-height:1.5}
 & .line{font:400 clamp(28px,2.7cqw,44px)/1 var(--fx-gloock),Gloock,serif;letter-spacing:-.03em;margin-bottom:.16em}
 & .line::after{content:"Go on, five more minutes.";display:block;height:0;overflow:hidden;visibility:hidden;white-space:nowrap}
 & .btn{display:grid;place-items:center;min-height:54px;padding:0 1.3em;border-radius:3px;background:var(--btn);color:var(--on);font-size:clamp(17px,1.3cqw,20px);font-weight:700;letter-spacing:-.02em}
 & .street>p:nth-of-type(1){justify-self:end;margin-right:1cqw}
 & .street>p{white-space:nowrap}
 & .street p a{display:block;padding:3px 0}
 & .street .fine{opacity:.8;font-size:14px;text-align:right}
 @container (max-width:1240px){& .street{font-size:14px}& .line{font-size:28px}& .btn{padding:0 1em}}
 @container (max-width:1100px){
  & .front{height:max(800px,calc(var(--h) - 190px))}
  & .rooms{grid-template-columns:repeat(3,1fr);gap:34px 26px}
  & .blind{font-size:21px}
  & .shopf{height:38%}
  & .street{grid-template-columns:1fr 1fr auto;padding-top:22px;padding-bottom:22px}
  & .street>div{grid-column:1/3}
  & .street>p:nth-of-type(1){justify-self:start}
 }
 @container (max-width:720px){
  & .front{height:auto}
  &{--roof:56px}
  & .rooms{grid-template-columns:1fr 1fr;grid-auto-rows:168px;gap:26px 18px;padding:26px 28px 24px;margin-top:66px;flex:none}
  & .blind{font-size:19px;inset:0 0 30%}
  & .shopf{height:262px;margin:0 10px;grid-template-columns:1fr 122px 1fr;gap:0 8px}
  & .walker{height:150px}
  & .lamp{height:300px;right:4px}
  & .street{grid-template-columns:auto auto;justify-content:space-between;gap:12px 16px;padding:20px 18px 22px}
  & .street>div,& .btn{grid-column:1/-1}
  & .street>p:nth-of-type(1){justify-self:start}
  & .street p:nth-of-type(2){text-align:right}
  & .street p a{display:flex;align-items:center;min-height:44px;padding:0}
  & .street>p:nth-of-type(2) a{justify-content:flex-end}
  & .street .fine{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center}
 }
 @media (prefers-reduced-motion:reduce){& *,& *::before,& *::after{animation:none!important;transition:none!important}}
}
@keyframes shut-on{0%{opacity:0}18%{opacity:.75}30%{opacity:.25}55%{opacity:.95}66%{opacity:.7}100%{opacity:1}}
@keyframes shut-blink{0%,93%,100%{scale:1 1}96%{scale:1 .08}}
@keyframes shut-leg{from{transform:rotate(-19deg)}to{transform:rotate(19deg)}}
@keyframes shut-walk{0%{transform:translateX(-60%);opacity:0}6%{opacity:1}100%{transform:translateX(56cqw);opacity:1}}
`,
  wire,
};
