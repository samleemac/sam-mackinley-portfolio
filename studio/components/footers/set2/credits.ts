// The page ends like a film: the credits are ordinary text that rolls with
// the scroll, and the house (seats, heads, popcorn and whatever is under
// row nine) is one canvas that stays put in front of them.

import { clamp, esc, q, reducedMotion, type Ctx, type FooterDemo, type Mode, type Wired } from "../engine";
import { at, css, density, fitCanvas, fitName, loadFont, rgb, rng, still, ticker } from "./kit";

type Head = { x: number; s: number; kind: number; row: number; a: number; v: number; mind: number };
type Corn = { x: number; y: number; vx: number; vy: number; a: number; va: number; z: number; tx: number; ty: number; hit: boolean };
type P = { x: number; y: number };

const CAST: [string, string][] = [
  ["Bread", "Iago, up since four"],
  ["Olive oil", "Dona Pilar's nine trees"],
  ["Turnip tops", "Uxía, two fields over"],
  ["Octopus", "As itself"],
  ["Loud laugh, table six", "You know who you are"],
];
const CREW: [string, string][] = [
  ["Fire", "Oak, mostly"],
  ["Sound", "Rain on the skylight"],
  ["Stunts", "Xoel, four plates at once"],
  ["Wardrobe", "Aprons by Lía's mum"],
  ["Continuity", "The same menu until it's right"],
];

function wire(root: HTMLElement, vp: HTMLElement, c: Ctx, mode: Mode): Partial<Wired> {
  still(root);
  const foot = q(root, ".foot");
  const house = q(root, ".house");
  const cv = root.querySelector("canvas") as HTMLCanvasElement;
  const g = cv.getContext("2d") as CanvasRenderingContext2D;
  const card = q(root, ".card");
  const btn = q(root, ".card .btn");
  const subs = q(root, ".subs");
  const title = q(root, ".title");
  const box = q(root, ".titlebox");
  const skip = q(root, ".skip");
  const calm = reducedMotion();
  const dark = rgb(root, "--house");
  const light = rgb(root, "--ink");
  const seat = rgb(root, "--seat");

  let W = 1;
  let H = 1;
  let k = 1;
  let heads: Head[] = [];
  let corn: Corn[] = [];
  let lastTop = vp.scrollTop;
  let speed = 0;
  let idle = 0;
  let waited = 0;
  let stay = 0;
  let aim: P | null = null;
  let rolling = false;
  const arm: P[] = [];
  const tip: P = { x: 0, y: 0 };
  const JOINTS = 24;

  const cast = () => {
    const r = rng(23);
    heads = [];
    for (const row of [0, 1]) {
      const w = Math.max(74, W / (W < 700 ? 5.2 : 13)) * (row ? 1.18 : 0.94);
      for (let x = -w * (row ? 0.2 : 0.6); x < W + w; x += w) {
        if (r() < (row ? 0.42 : 0.24)) continue;
        heads.push({ x: x + (r() - 0.5) * w * 0.2, s: (w / 100) * (0.88 + r() * 0.26), kind: Math.floor(r() * 6), row, a: 0, v: 0, mind: r() * 9 });
      }
    }
  };

  const bandH = () => q(root, ".band").offsetHeight;
  const person = (h: Head, floor: number) => {
    g.save();
    g.translate(h.x, floor + 10 * h.s);
    g.scale(h.s, h.s);
    g.rotate(h.a);
    g.beginPath();
    g.ellipse(0, 8, 40, 34, 0, Math.PI, 0);
    g.rect(-9, -42, 18, 24);
    g.fill();
    g.beginPath();
    g.ellipse(0, -54, 19, 24, 0, 0, 7);
    g.fill();
    g.beginPath();
    if (h.kind === 0) g.arc(0, -84, 10, 0, 7);
    else if (h.kind === 1) {
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + (i / 8) * Math.PI;
        g.moveTo(Math.cos(a) * 20 + 9, -58 + Math.sin(a) * 20);
        g.arc(Math.cos(a) * 20, -58 + Math.sin(a) * 20, 9.5, 0, 7);
      }
    } else if (h.kind === 2) {
      g.ellipse(0, -66, 22, 15, 0, Math.PI, 0);
      g.roundRect(4, -68, 30, 5, 2);
    } else if (h.kind === 3) {
      g.ellipse(0, -56, 25, 26, 0, Math.PI * 0.95, Math.PI * 0.05);
      g.roundRect(-25, -58, 11, 44, 5);
      g.roundRect(14, -58, 11, 44, 5);
    } else if (h.kind === 4) {
      g.ellipse(-20, -52, 5, 8, 0, 0, 7);
      g.ellipse(20, -52, 5, 8, 0, 0, 7);
    } else {
      g.moveTo(16, -66);
      g.quadraticCurveTo(44, -62, 34, -30);
      g.quadraticCurveTo(30, -50, 14, -52);
    }
    g.fill();
    g.restore();
  };

  const kernel = (p: Corn) => {
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.a);
    g.scale(p.z, p.z);
    g.fillStyle = css([0, 0, 0], 0.22);
    g.beginPath();
    g.arc(3, 5, 9, 0, 7);
    g.fill();
    g.fillStyle = "#fff3cf";
    g.beginPath();
    for (const [x, y, r] of [[-5, -2, 6], [4, -5, 6.5], [6, 4, 5.5], [-2, 5, 6]]) {
      g.moveTo(x + r, y);
      g.arc(x, y, r, 0, 7);
    }
    g.fill();
    g.fillStyle = "#e2a93a";
    g.beginPath();
    g.arc(0.5, 0, 2.6, 0, 7);
    g.fill();
    g.restore();
  };

  /** A limb that reaches: solve for the tip, then let it sag into curves. */
  const reach = (target: P, up: number, t: number) => {
    const base = { x: W * (W < 700 ? 0.97 : 0.76), y: H + 60 };
    const len = Math.max(H * 0.98, W < 700 ? 480 : 560) / JOINTS;
    if (!arm.length) for (let i = 0; i <= JOINTS; i++) arm.push({ x: base.x + Math.sin(i * 0.4) * 10, y: base.y + i });
    const goal = { x: target.x, y: target.y };
    if (up < 1) {
      goal.x = base.x + (goal.x - base.x) * up;
      goal.y = base.y - 20 + (goal.y - base.y) * up;
    }
    for (let i = 1; i < JOINTS; i++) {
      const w = Math.sin((i / JOINTS) * Math.PI) * (calm ? 0 : 1);
      arm[i].x += Math.sin(t * 1.7 - i * 0.34) * 1.5 * w;
      arm[i].y += Math.cos(t * 1.3 - i * 0.28) * 0.5 * w;
    }
    for (let n = 0; n < 5; n++) {
      arm[JOINTS].x = goal.x;
      arm[JOINTS].y = goal.y;
      for (let i = JOINTS - 1; i >= 0; i--) {
        const d = Math.hypot(arm[i].x - arm[i + 1].x, arm[i].y - arm[i + 1].y) || 1;
        arm[i].x = arm[i + 1].x + ((arm[i].x - arm[i + 1].x) * len) / d;
        arm[i].y = arm[i + 1].y + ((arm[i].y - arm[i + 1].y) * len) / d;
      }
      arm[0].x = base.x;
      arm[0].y = base.y;
      for (let i = 1; i <= JOINTS; i++) {
        const d = Math.hypot(arm[i].x - arm[i - 1].x, arm[i].y - arm[i - 1].y) || 1;
        arm[i].x = arm[i - 1].x + ((arm[i].x - arm[i - 1].x) * len) / d;
        arm[i].y = arm[i - 1].y + ((arm[i].y - arm[i - 1].y) * len) / d;
      }
      for (let i = 1; i < JOINTS; i++) {
        arm[i].x += ((arm[i - 1].x + arm[i + 1].x) / 2 - arm[i].x) * 0.42;
        arm[i].y += ((arm[i - 1].y + arm[i + 1].y) / 2 - arm[i].y) * 0.42;
      }
    }
  };
  const limb = () => {
    const pts = arm.map((p) => ({ x: p.x, y: p.y }));
    // The last bit always curls, tighter as it goes.
    let a = Math.atan2(pts[JOINTS].y - pts[JOINTS - 1].y, pts[JOINTS].x - pts[JOINTS - 1].x);
    let step = 11;
    for (let i = 0; i < 15; i++) {
      a -= 0.2 + i * 0.03;
      const p = pts[pts.length - 1];
      pts.push({ x: p.x + Math.cos(a) * step, y: p.y + Math.sin(a) * step });
      step *= 0.93;
    }
    const n = pts.length;
    const size = W < 700 ? 25 : 40;
    const wide = (i: number) => size * Math.pow(1 - i / n, 0.72) + 2.5;
    const side = (i: number, s: number) => {
      const p = pts[Math.max(0, i - 1)];
      const r = pts[Math.min(n - 1, i + 1)];
      const d = Math.hypot(r.x - p.x, r.y - p.y) || 1;
      return { x: pts[i].x - ((r.y - p.y) / d) * wide(i) * s, y: pts[i].y + ((r.x - p.x) / d) * wide(i) * s };
    };
    const trace = (from: P[]) => {
      from.forEach((p, i) => {
        if (!i) return g.lineTo(p.x, p.y);
        const o = from[i - 1];
        g.quadraticCurveTo(o.x, o.y, (o.x + p.x) / 2, (o.y + p.y) / 2);
      });
    };
    g.fillStyle = css(dark);
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    trace(pts.map((_, i) => side(i, 1)));
    trace(pts.map((_, i) => side(n - 1 - i, -1)));
    g.fill();
    // Suckers, catching the light off the screen along the inside.
    for (let i = 3; i < n - 2; i++) {
      const p = side(i, -0.62);
      const r = wide(i) * 0.3;
      g.fillStyle = css(seat);
      g.beginPath();
      g.arc(p.x, p.y, r, 0, 7);
      g.fill();
      g.fillStyle = css(dark);
      g.beginPath();
      g.arc(p.x, p.y, r * 0.45, 0, 7);
      g.fill();
    }
  };

  const draw = (t: number, show: number) => {
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    const floor = H - bandH();
    // Dust in the gate, one or two frames at a time.
    if (!calm && Math.random() < 0.2) {
      g.strokeStyle = css(light, 0.5);
      g.lineWidth = 1.2;
      const x = Math.random() * W;
      const y = Math.random() * floor;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 9, y - 12 * Math.random(), x + 14 * Math.random(), y + 12);
      g.stroke();
    }
    for (const row of [0, 1]) {
      g.fillStyle = css(row ? dark : seat);
      const w = Math.max(74, W / (W < 700 ? 5.2 : 13)) * (row ? 1.18 : 0.94);
      const y = floor - (row ? 0 : w * 0.42);
      for (const h of heads) if (h.row === row) person(h, y);
      for (let x = -w * (row ? 0.2 : 0.6); x < W + w; x += w) {
        g.beginPath();
        g.roundRect(x - w * 0.46, y - w * 0.2, w * 0.92, w * 1.4, w * 0.16);
        g.fill();
      }
      if (!row && show > 0) limb();
    }
    g.fillStyle = css(dark);
    g.fillRect(0, floor + 12, W, H);
    corn.forEach(kernel);
  };

  const loop = ticker(root, house, mode, (dt, t) => {
    const top = vp.scrollTop;
    const v = (top - lastTop) / Math.max(dt, 0.008);
    lastTop = top;
    speed += (v - speed) * Math.min(1, dt * 10);
    const end = c.max() - top < 6;
    // Left alone, the credits carry on by themselves.
    const inside = top > c.top(foot) - H * 0.15;
    if (Math.abs(v) > 30 && !rolling) idle = 0;
    else idle += dt;
    rolling = false;
    if (mode === "live" && !calm && inside && !end && idle > 1.1) {
      vp.scrollTop = top + Math.max(1, Math.round(72 * dt * Math.min(1, idle - 1.1)));
      rolling = true;
      lastTop = vp.scrollTop;
    }
    for (const h of heads) {
      const want = clamp(speed * 0.00011, -0.2, 0.2) * (h.row ? 1 : 0.7) + Math.sin(t * 0.5 + h.mind * 3) * 0.03 + (waited > 2.2 && !h.row ? Math.sin(t * 9 + h.mind) * 0.05 * clamp(3.4 - waited) : 0);
      h.v += ((want - h.a) * 90 - h.v * 9) * dt;
      h.a += h.v * dt;
    }
    corn = corn.filter((p) => p.y < H + 40 || p.vy < 0);
    for (const p of corn) {
      p.vy += 1500 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += p.va * dt;
      if (!p.hit) p.z = Math.max(0.8, p.z - dt * 1.5);
      if (!p.hit && p.vy > -60) {
        // Hits the screen, bounces off flat.
        p.hit = true;
        p.vx *= -0.35;
        p.vy = -90;
        p.va *= -1.4;
      }
    }

    waited = end ? waited + dt : 0;
    const due = mode === "preview" ? 0.5 : 2.4;
    if (waited > due || calm) stay = Math.min(1, stay + dt / 1.5);
    else if (!end) stay = Math.max(0, stay - dt * 2.4);
    if (calm) stay = 1;
    if (stay > 0) {
      const b = { x: card.offsetLeft + btn.offsetLeft + btn.offsetWidth * 0.5, y: card.offsetTop + btn.offsetTop - (foot.offsetHeight - H) };
      const w = W < 700 ? Math.min(W - 74, b.x + btn.offsetWidth * 0.5 - 6) : b.x + btn.offsetWidth * 0.62;
      const since = waited - due - 1.5;
      const poke = since > 0.2 && since < 1.5 ? Math.max(0, Math.sin((since - 0.2) * 9.6)) : 0;
      const home = { x: w + 34, y: b.y - 44 + Math.sin(t * 1.4) * 9 + poke * 46 };
      const to = aim && since > 1.6 ? aim : home;
      if (!tip.x) Object.assign(tip, { x: W * 0.74, y: H });
      const ease = calm ? 1 : Math.min(1, dt * (poke ? 16 : 4.5));
      tip.x += (to.x - tip.x) * ease;
      tip.y += (to.y - tip.y) * ease;
      btn.style.transform = poke > 0.6 ? `scale(.955) rotate(${(-poke * 0.8).toFixed(2)}deg)` : "";
      const e = 1 - (1 - stay) ** 3;
      for (let i = 0; i < (calm ? 40 : 1); i++) reach(tip, e, t);
      subs.classList.toggle("on", calm || since > 0.9);
    } else {
      subs.classList.remove("on");
      btn.style.transform = "";
      arm.length = 0;
      tip.x = 0;
      aim = null;
    }
    draw(t, stay);
    return true;
  });

  const lob = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest("a,button")) return;
    const p = at(house, e);
    aim = p;
    if (calm) return;
    const n = 3;
    for (let i = 0; i < n; i++) {
      const x0 = clamp(p.x + (Math.random() - 0.5) * W * 0.5, 20, W - 20);
      const y0 = H - bandH() - 20;
      const ty = Math.min(p.y + (Math.random() - 0.5) * 50, y0 - 60);
      const vy = -Math.sqrt(2 * 1500 * (y0 - ty));
      const time = -vy / 1500;
      corn.push({ x: x0, y: y0, vx: (p.x + (Math.random() - 0.5) * 46 - x0) / time, vy, a: Math.random() * 6, va: (Math.random() - 0.5) * 16, z: 1.9, tx: p.x, ty, hit: false });
    }
    if (corn.length > 60) corn.splice(0, corn.length - 60);
    loop.wake();
  };
  let down: { x: number; y: number } | null = null;
  foot.addEventListener("pointerdown", (e) => (down = { x: e.clientX, y: e.clientY }));
  foot.addEventListener("pointerup", (e) => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 9) lob(e);
    down = null;
  });
  foot.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse" && stay >= 1) aim = at(house, e);
  });
  foot.addEventListener("pointerleave", () => (aim = null));
  const stopRoll = () => (idle = 0);
  for (const ev of ["wheel", "touchstart", "touchmove", "pointerdown", "keydown", "focusin"]) foot.addEventListener(ev, stopRoll, { passive: true });
  skip.addEventListener("click", () => {
    vp.scrollTo({ top: c.max(), behavior: calm ? "auto" : "smooth" });
    btn.focus({ preventScroll: true });
  });

  const size = () => {
    W = house.clientWidth;
    H = house.clientHeight;
    k = density(mode, 2);
    fitCanvas(cv, k, house);
    fitName(title, box, title.dataset.name ?? "", Math.min(290, H * 0.36), Math.max(120, H * 0.42), 0.92);
    cast();
    arm.length = 0;
    loop.wake();
  };
  void loadFont(getComputedStyle(title).fontFamily, title.dataset.name ?? "").then(() => root.isConnected && size());
  return {
    start: () => Math.max(0, c.top(foot) - c.H() * 0.35),
    fit: size,
    update() {
      root.classList.toggle("done", c.max() - vp.scrollTop < c.H() * 0.45);
      loop.poke();
    },
    stop: () => loop.stop(),
  };
}

const pairs = (list: [string, string][]) => `<dl>${list.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`;

export const credits: FooterDemo = {
  id: "credits",
  title: "Credits",
  brand: "Mesa Nove",
  who: "a nine-table restaurant",
  tags: ["Rolls with your scroll", "Stay to the end"],
  desc: "The page ends like a film. The people, the suppliers and the octopus roll up over the heads of the audience, down to a last card with your name and the booking button. Tap the screen to throw popcorn. And if you sit there until the very end, something under row nine wants a word.",
  hint: "Scroll or just wait. Then stay in your seat.",
  pals: [
    { n: "Technicolor", v: { "--bg": "#ae1f15", "--ink": "#ffe6bf", "--acc": "#ffc531", "--on": "#2a0604", "--house": "#160303", "--seat": "#5a0f0a", "--haze": "#c92c1e", "--drop": "#3a0b07" } },
    { n: "Late show", v: { "--bg": "#095356", "--ink": "#ffdcd2", "--acc": "#ff9a76", "--on": "#04201f", "--house": "#021414", "--seat": "#093b3d", "--haze": "#12706e", "--drop": "#042c2d" } },
    { n: "Silent", v: { "--bg": "#dcdad4", "--ink": "#121212", "--acc": "#121212", "--on": "#f1f0ec", "--house": "#101010", "--seat": "#6d6b66", "--haze": "#f5f4f0", "--drop": "#aaa79f" } },
  ],
  sw: (p) => [p["--bg"], p["--ink"], p["--house"]],
  build: (n, s) => `<div class="film">
<section class="pre"><p>${esc(n)}. Dinner, Wednesday to Saturday.</p><h3>The End</h3></section>
<footer class="foot">
 <div class="roll">
  <h4>In order of appearance</h4>${pairs(CAST)}
  <p class="big"><small>Directed by</small>Carme Outeiro</p>
  ${pairs(CREW)}
  <p class="big"><small>Filmed entirely on location at</small><a href="#">Rúa do Peixe 4, upstairs</a></p>
  <dl><div><dt>Showing</dt><dd>Wednesday to Saturday</dd></div><div><dt>Doors</dt><dd>20:00</dd></div><div><dt>Running time</dt><dd>Three hours, if you let it</dd></div><div><dt>Rated</dt><dd>Suitable for children who like octopus</dd></div></dl>
  <p class="fine">No turnips were harmed before Wednesday. Any resemblance to your grandmother's cooking is entirely deliberate.</p>
 </div>
 <div class="card"><p class="by">You've been watching</p><div class="titlebox"><div class="title" data-name="${esc(n)}">${esc(n)}</div></div><a class="btn" href="#" data-demo>Book a table</a><p class="ring">or ring <a href="#">600 555 009</a> after five</p></div>
 <div class="house"><canvas aria-hidden="true"></canvas><p class="subs" aria-live="polite"><span>[softly] Say “octopus” when you book. Coffee's on us.</span></p><div class="band"><span>© 2026 ${esc(n)}</span><span><a href="#">Menu</a><a href="#">Gift a seat</a><a class="mail" href="#">hola@${s}.es</a></span><button class="skip" type="button">Skip credits</button></div></div>
</footer></div>`,
  css: `
.film{background:var(--bg);color:var(--ink);font-family:var(--fx-barlow),"Barlow Condensed",sans-serif;letter-spacing:.005em;
 & a:focus-visible,& button:focus-visible{outline:3px solid var(--acc);outline-offset:4px}
 & .pre{position:relative;height:calc(var(--h)*.94);min-height:380px;display:grid;place-items:center;background:radial-gradient(60% 75% at 50% 48%,var(--haze),transparent),var(--bg)}
 & .pre h3{font:400 clamp(110px,25cqw,420px)/.8 var(--fx-yesteryear),Yesteryear,cursive;letter-spacing:-.02em;rotate:-6deg;text-shadow:.028em .034em 0 var(--drop)}
 & .pre p{position:absolute;left:0;right:0;top:max(20px,2.4cqw);text-align:center;font-size:clamp(17px,1.6cqw,23px);font-weight:500}
 & .foot{position:relative;background:radial-gradient(70% var(--h) at 50% calc(100% - var(--h)*.55),var(--haze),transparent),var(--bg)}
 & .roll{display:grid;gap:max(76px,9cqw);padding:max(70px,9cqw) 16px max(90px,14cqw);text-align:center}
 & .roll h4{margin-bottom:calc(max(76px,9cqw)*-.72);font-size:clamp(19px,1.8cqw,27px);font-weight:500}
 & dl{display:grid;gap:.34em;margin:0;font-size:clamp(23px,3.1cqw,50px);line-height:1.06}
 & dl div{display:grid;grid-template-columns:1fr 1fr;gap:clamp(14px,2cqw,34px);align-items:baseline}
 & dt{text-align:right;font-weight:400;font-size:.72em}
 & dd{margin:0;text-align:left;font-weight:600;letter-spacing:-.005em}
 & .big{font-size:clamp(46px,8.4cqw,140px);font-weight:600;line-height:.9;letter-spacing:-.022em}
 & .big small{display:block;margin-bottom:.5em;font-size:clamp(19px,1.8cqw,27px);font-weight:500;line-height:1;letter-spacing:.005em}
 & .big a{text-decoration:underline;text-decoration-thickness:.045em;text-underline-offset:.13em}
 & .fine{justify-self:center;max-width:32em;font-size:clamp(17px,1.5cqw,22px);line-height:1.3}
 & .card{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:max(12px,1.3cqw);height:max(520px,var(--h));padding:16px 4cqw max(200px,17cqw);text-align:center}
 & .by{font-size:clamp(19px,1.8cqw,27px);font-weight:500}
 & .titlebox{width:min(92%,1100px)}
 & .title{padding:.06em 0 .14em;font-family:var(--fx-yesteryear),Yesteryear,cursive;font-size:20cqw;line-height:.92;rotate:-4deg;text-shadow:.03em .036em 0 var(--drop)}
 & .btn{display:grid;place-items:center;min-height:62px;padding:0 1.3em;background:var(--acc);color:var(--on);font-size:clamp(25px,2.4cqw,36px);font-weight:600;line-height:1;transition:transform .18s}
 & .ring{font-size:clamp(18px,1.6cqw,23px)}
 & .ring a{font-weight:600;text-decoration:underline;text-underline-offset:.16em}
 & .house{position:sticky;bottom:0;height:var(--h);margin-top:calc(var(--h)*-1);pointer-events:none;overflow:hidden}
 & canvas{position:absolute;inset:0;width:100%;height:100%}
 & .subs{position:absolute;left:0;right:0;bottom:max(70px,5.6cqw);text-wrap:balance;padding:0 16px;text-align:center;font-size:clamp(20px,2cqw,30px);font-weight:500;line-height:1.2;opacity:0;transform:translateY(6px);transition:opacity .25s,transform .25s}
 & .subs.on{opacity:1;transform:none}
 & .subs span{padding:.12em .5em .18em;background:rgb(8 2 2/.86);color:#ffe98a;-webkit-box-decoration-break:clone;box-decoration-break:clone}
 & .band{position:absolute;inset:auto 0 0;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:0 20px;min-height:60px;padding:6px max(16px,2.6cqw);color:#f4ece4;font-size:17px;pointer-events:auto}
 & .band a{display:inline-block;padding:10px 0;margin:0 12px}
 & .skip{justify-self:end;white-space:nowrap;min-height:44px;padding:0 18px;border:1.5px solid #f4ece4;border-radius:3px;background:rgb(255 255 255/.08);color:inherit;font:500 18px var(--fx-barlow),sans-serif;cursor:pointer;transition:opacity .3s}
 &.done .skip{opacity:0;pointer-events:none}
 @container (max-width:720px){
  & dl{font-size:22px}
  & dl div{gap:12px}
  & .pre{height:calc(var(--h)*.9)}
  & .card{height:max(480px,var(--h));padding-bottom:168px}
  & .subs{bottom:76px}
  & .band{grid-template-columns:auto 1fr;padding:4px 14px}
  & .band>span:first-child{display:none}
  & .band a{margin:0 14px 0 0;display:inline-flex;align-items:center;min-height:44px;padding-top:0;padding-bottom:0}
  & .ring a{display:inline-flex;align-items:center;min-height:44px;padding-top:0;padding-bottom:0}
  & .skip{padding:0 14px}
  &:not(.done) .mail{display:none}
  &.done .skip{display:none}
 }
}`,
  wire,
};
