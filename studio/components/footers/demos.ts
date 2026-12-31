// The footers on /footers, ported from the prototype Sam approved.
// Brands and copy are made up for the demo. Each footer builds its markup
// as a string (the visitor's name is escaped) and wires its own scroll,
// pointer and touch behaviour against the demo's scroll box.

import {
  clamp,
  clock,
  cols,
  ease,
  esc,
  fitTo,
  q,
  reducedMotion,
  type Ctx,
  type FooterDemo,
  type Wired,
} from "./engine";
import { body, room, step as tumble, type Body } from "./bodies";
import { SET2 } from "./set2";
import { market } from "./set2/market";
import { train } from "../xmas/train";
import { PEN_H, PEN_W, flourish, penFor, type Pen } from "./pen";

const pulls = new WeakMap<HTMLElement, number>();

const IC = {
 ig:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/></svg>',
 yt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9.3v5.4l4.6-2.7z" fill="currentColor" stroke="none"/></svg>',
 wave:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 11v2M8 7.5v9M12 4v16M16 8.5v7M20 10.5v3"/></svg>',
 chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 20l1.4-4A8 8 0 1 1 8.6 19z"/></svg>',
 pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
 ring:'<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="13" r="6.5"/><circle cx="16" cy="13" r="6.5"/></svg>',
 peak:'<svg viewBox="0 0 40 40"><path d="M3 33L15.5 10l6.5 11.5 5-7.5L37 33z" fill="currentColor"/><circle cx="29" cy="9" r="3.2" fill="currentColor"/></svg>',
 grape:'<svg viewBox="0 0 48 52"><path d="M24 15c0-7 5-12 13-13-1 7-6 12-13 13z" fill="currentColor"/><path d="M24 15v-5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><g fill="currentColor"><circle cx="15" cy="22" r="4.6"/><circle cx="24.5" cy="22" r="4.6"/><circle cx="34" cy="22" r="4.6"/><circle cx="19.8" cy="30.5" r="4.6"/><circle cx="29.2" cy="30.5" r="4.6"/><circle cx="24.5" cy="39" r="4.6"/></g></svg>'
};
const BENCH='<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice"><rect width="200" height="150" fill="url(#g-wall)"/><rect y="106" width="200" height="44" fill="#c7b59c"/><ellipse cx="100" cy="119" rx="72" ry="6" fill="#000" opacity=".16"/><path d="M60 84L55 113h6l7-29zM132 84l7 29h6l-5-29z" fill="#7d4f2a"/><path d="M48 82l-8 36h7l10-36zM143 82l10 36h7l-8-36z" fill="#9a6538"/><rect x="34" y="73" width="132" height="12" rx="3" fill="url(#g-oak)"/><path d="M42 78h112M46 81.5h96" stroke="#a46d3d" stroke-width=".7" opacity=".6"/></svg>';
const SCENE=[
 ['30%','<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><circle cx="1120" cy="470" r="260" fill="url(#g-sun)"/><circle cx="1120" cy="470" r="84" fill="#ffd994"/></svg>'],
 ['19%','<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><path d="M0 560L180 470l150 50 190-120 180 100 160-70 180 90 180-110 180 80 200-60V900H0z" fill="#9a7290" opacity=".9"/></svg>'],
 ['10%','<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><path d="M0 655l220-95 200 80 220-100 220 110 220-80 220 90 300-80V900H0z" fill="#5b3f62"/></svg>'],
 ['3%','<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><path d="M0 760c300-60 520-40 800-70s500 10 800-20V900H0z" fill="#211a2c"/><path d="M560 900c80-80 200-120 340-160 100-28 220-40 340-50" stroke="#f3b562" stroke-width="9" fill="none" opacity=".85"/><g transform="translate(1062 695) rotate(-4)" fill="none" stroke="#ffd18a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="-18" cy="0" r="12"/><circle cx="18" cy="0" r="12"/><path d="M-18 0L-3 0L12-16H-8L-18 0M-3 0L-8-16M12-16L18 0M12-16l2-5h5"/><path d="M-8-19L4-32L17-21M-8-19L3-8L-1 4"/><circle cx="8" cy="-38" r="5.5" fill="#ffd18a"/></g></svg>']
];
const SLEEVES=[
 ['Low Tide','Marla Quinn','radial-gradient(circle at 30% 35%,#f4d35e 0 18%,transparent 19%),linear-gradient(#1f4e79 0 58%,#0b2239 58%)'],
 ['Static Hymns','The Ferrymen','repeating-linear-gradient(0deg,#e8e2d6 0 6px,#16151a 6px 12px)'],
 ['Night Bus','Okon','radial-gradient(circle at 70% 70%,#ff4d6d 0 22%,transparent 23%),radial-gradient(circle at 30% 30%,#7b2cbf 0 26%,transparent 27%),#120f1c'],
 ['Paper Lungs','Iris Vale','conic-gradient(from 45deg,#f1f0ea 0 25%,#d64933 0 50%,#f1f0ea 0 75%,#2b2d42 0)'],
 ['Harbour Lights','Sol and Ade','linear-gradient(135deg,#ffb347,#ff5e62 45%,#2d1b4e)']
];
const FOOD=[
 '<svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice"><rect width="100" height="130" fill="#2747d6"/><circle cx="38" cy="46" r="26" fill="#ff8a1e"/><circle cx="38" cy="46" r="21" fill="#ffc15a"/><path d="M38 46V25M38 46l15-15M38 46h21M38 46l15 15M38 46v21M38 46L23 61M38 46H17M38 46L23 31" stroke="#ff9a2e" stroke-width="2.2"/><circle cx="66" cy="94" r="24" fill="#ff8a1e"/><circle cx="58" cy="86" r="5" fill="#ffb052" opacity=".8"/><path d="M68 70c4-8 12-10 18-8-3 7-10 10-18 8z" fill="#2fae5b"/></svg>',
 '<svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice"><rect width="100" height="130" fill="#0f6b70"/><g id="fi"><path d="M10 0c14-12 42-12 56 0-14 12-42 12-56 0z" fill="#cfdde2"/><path d="M66 0l14-10v20z" fill="#b5c7ce"/><path d="M22-5c14-4 28-3 38 2" stroke="#7f9aa5" stroke-width="2" fill="none"/><circle cx="19" cy="-2" r="2.2" fill="#13292e"/></g><use href="#fi" transform="translate(4 36)"/><use href="#fi" transform="translate(96 68) scale(-1 1)"/><use href="#fi" transform="translate(6 100)"/></svg>',
 '<svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice"><rect width="100" height="130" fill="#ff8fa3"/><circle cx="38" cy="50" r="23" fill="#e3302c"/><circle cx="68" cy="90" r="21" fill="#e3302c"/><ellipse cx="30" cy="42" rx="7" ry="4" fill="#fff" opacity=".35"/><ellipse cx="61" cy="83" rx="6" ry="3.5" fill="#fff" opacity=".35"/><path d="M38 29l4-6 2 5 6-2-4 5 5 3-7 0-2 5-2-5-7 1 5-4-4-4z" fill="#2c8a3f"/><path d="M68 70l4-6 2 5 6-2-4 5 5 3-7 0-2 5-2-5-7 1 5-4-4-4z" fill="#2c8a3f"/></svg>',
 '<svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice"><rect width="100" height="130" fill="#f1b42f"/><path d="M12 84l76-34v30L12 98z" fill="#ffe08a"/><path d="M12 84v14l76-18V50z" fill="none"/><path d="M12 98h76V80L12 98z" fill="#f6cc5a"/><path d="M12 84l76-34" stroke="#e8a51f" stroke-width="3"/><circle cx="40" cy="80" r="5" fill="#f3c74e"/><circle cx="62" cy="70" r="3.5" fill="#f3c74e"/><circle cx="74" cy="78" r="4.5" fill="#f3c74e"/><circle cx="28" cy="90" r="3" fill="#f3c74e"/></svg>',
 '<svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice"><rect width="100" height="130" fill="#56662a"/><path d="M12 30c30 10 50 40 76 80" stroke="#3b471b" stroke-width="3" fill="none"/><ellipse cx="34" cy="30" rx="16" ry="5" transform="rotate(25 34 30)" fill="#a9b86a"/><ellipse cx="66" cy="62" rx="16" ry="5" transform="rotate(-30 66 62)" fill="#a9b86a"/><ellipse cx="40" cy="58" rx="11" ry="14" fill="#2b3118"/><ellipse cx="62" cy="92" rx="11" ry="14" fill="#9aa84a"/><ellipse cx="34" cy="96" rx="10" ry="13" fill="#2b3118"/><ellipse cx="37" cy="53" rx="3" ry="4" fill="#fff" opacity=".2"/></svg>',
 '<svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice"><rect width="100" height="130" fill="#c8693b"/><ellipse cx="50" cy="74" rx="38" ry="24" fill="#e7ad66"/><ellipse cx="50" cy="68" rx="34" ry="17" fill="#d99449"/><path d="M28 64q8-9 16 0M44 60q8-9 16 0M60 64q8-9 16 0" stroke="#f3cf93" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="102" rx="30" ry="4" fill="#000" opacity=".15"/></svg>'
];

const DOUBTS: [string, string][] = [
  ["I'm too old", "Carme started at 71. She swam a length by Easter, and she's now insufferable about it."],
  ["I can't float", "Nor can most people on day one. You stay where you can stand until you can."],
  ["Everyone will look", "There's no gallery, and the other five are too busy worrying about you looking."],
  ["No time", "It's 45 minutes. Come straight from work, and you're home by half eight."],
  ["It'll be freezing", "31 degrees. Warmer than the sea has ever been here."],
  ["Too dear", "The first one's €12. After that it's €48 a month, and you can stop any month."],
  ["Next year", "The January group has six places. This is usually the one people regret."],
];

// Doubts as blocks with weight: they fall when the footer arrives, pile up,
// and each one you tap is answered and taken away.
function doubts(root: HTMLElement, vp: HTMLElement, c: Ctx, mode: string): Partial<Wired> {
  const foot = q(root, ".q-foot");
  const pit = q(root, ".q-pit");
  const say = q(root, ".q-say");
  const first = say.innerHTML;
  const film = root.querySelector<HTMLVideoElement>(".q-water video");
  if (film) film.muted = true;
  type Block = { el: HTMLButtonElement; b: Body; n: number };
  let blocks: Block[] = [];
  let walls: Body[] = [];
  let raf = 0;
  let quiet = 0;
  let timer = 0;
  let left = DOUBTS.length;
  let held: null | { k: Block; x: number; y: number; moved: number; dx: number; dy: number } = null;

  const paint = () => blocks.forEach(({ el, b }) => (el.style.transform = `translate(${b.x - b.hw}px, ${b.y - b.hh}px) rotate(${b.a}rad)`));
  const frame = () => {
    raf = 0;
    if (!root.isConnected) return;
    if (held) {
      const { b } = held.k;
      b.vx = clamp((held.x + held.dx - b.x) * 0.22, -38, 38);
      b.vy = clamp((held.y + held.dy - b.y) * 0.22, -38, 38);
      b.va *= 0.8;
    }
    const busy = tumble(blocks.map((x) => x.b), walls);
    paint();
    quiet = busy < 0.7 ? quiet + 1 : 0;
    if (quiet < 40 || held) raf = requestAnimationFrame(frame);
  };
  const wake = () => {
    quiet = 0;
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const clear = () => {
    film?.pause();
    window.clearTimeout(timer);
    cancelAnimationFrame(raf);
    raf = 0;
    blocks.forEach((x) => x.el.remove());
    blocks = [];
    held = null;
    left = DOUBTS.length;
    say.innerHTML = first;
    foot.classList.remove("q-done");
  };
  const answer = (k: Block) => {
    const [ask, reply] = DOUBTS[k.n];
    blocks = blocks.filter((x) => x !== k);
    left--;
    k.el.disabled = true;
    k.el.animate([{ transform: k.el.style.transform, opacity: 1 }, { transform: `${k.el.style.transform} scale(1.25)`, opacity: 0 }], { duration: reducedMotion() ? 1 : 260, easing: "ease-out", fill: "forwards" }).onfinish = () => k.el.remove();
    say.innerHTML = `<h4>${ask}?</h4><p>${reply}${left ? "" : " That was the last one."}</p>`;
    // Whatever was leaning on it wakes up and falls.
    blocks.forEach(({ b }) => (b.va += (Math.random() - 0.5) * 0.01));
    if (!left) foot.classList.add("q-done");
    wake();
  };
  const drop = () => {
    const W = pit.clientWidth;
    const H = pit.clientHeight;
    walls = room(W, H);
    blocks = DOUBTS.map(([ask], n) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "q-b";
      el.dataset.n = String((n % 3) + 1);
      el.textContent = ask;
      pit.append(el);
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const lane = [0.3, 0.72, 0.5, 0.22, 0.78, 0.42, 0.62][n];
      const b = body(clamp(W * lane, w / 2 + 6, W - w / 2 - 6), -h - n * (h * 1.25), w, h, [0.2, -0.28, 0.12, 0.5, -0.4, -0.15, 0.32][n]);
      const k: Block = { el, b, n };
      el.addEventListener("click", (e) => {
        // Pointer taps are handled on release; this is the keyboard.
        if (e.detail === 0) answer(k);
      });
      el.addEventListener("pointerdown", (e) => {
        const p = at(e);
        held = { k, x: p.x, y: p.y, moved: 0, dx: b.x - p.x, dy: b.y - p.y };
        el.setPointerCapture(e.pointerId);
        wake();
      });
      el.addEventListener("pointermove", (e) => {
        if (!held || held.k !== k) return;
        const p = at(e);
        held.moved += Math.hypot(p.x - held.x, p.y - held.y);
        held.x = p.x;
        held.y = p.y;
      });
      const up = (e: PointerEvent) => {
        if (!held || held.k !== k) return;
        const tap = held.moved < 7 && e.type === "pointerup";
        held = null;
        if (tap) answer(k);
      };
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
      return k;
    });
    if (!reducedMotion()) void film?.play().catch(() => {});
    if (reducedMotion()) {
      for (let i = 0; i < 900; i++) tumble(blocks.map((x) => x.b), walls);
      paint();
      return;
    }
    paint();
    wake();
    if (mode === "preview") {
      const next = () => {
        if (!root.isConnected || !blocks.length) return;
        answer(blocks[Math.floor(blocks.length / 2)]);
        timer = window.setTimeout(next, 1500);
      };
      timer = window.setTimeout(next, 3400);
    }
  };
  const at = (e: PointerEvent) => {
    const r = pit.getBoundingClientRect();
    const z = pit.offsetWidth / (r.width || 1);
    return { x: (e.clientX - r.left) * z, y: (e.clientY - r.top) * z };
  };
  let wide = 0;
  return {
    start: () => Math.max(0, c.top(foot) - c.H() * 0.5),
    fit: () => {
      if (wide && Math.abs(vp.clientWidth - wide) > 2 && blocks.length) {
        clear();
        drop();
      }
      wide = vp.clientWidth;
    },
    update: () => {
      const p = c.end(foot.offsetHeight * 0.75);
      if (p > 0.35 && !blocks.length && left === DOUBTS.length) drop();
      else if (p <= 0 && left < DOUBTS.length + 1 && (blocks.length || left < DOUBTS.length)) clear();
    },
  };
}

// Signs the name on a canvas. The pen aims for where the scroll says it
// should be and gets there at a hand's speed, so a flick doesn't teleport it.
function signature(root: HTMLElement, c: Ctx): Partial<Wired> {
  const foot = q(root, ".g-foot");
  const sig = q(root, ".g-sig");
  const canvas = sig.querySelector("canvas") as HTMLCanvasElement;
  const nib = sig.querySelector(".g-nib") as unknown as SVGElement;
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  const name = sig.getAttribute("aria-label") ?? "";
  const strokes = document.createElement("canvas");
  strokes.width = PEN_W * 2;
  strokes.height = PEN_H * 2;
  const sx = strokes.getContext("2d") as CanvasRenderingContext2D;
  sx.setTransform(2, 0, 0, 2, 0, 0);
  sx.lineCap = "round";
  let pen: Pen | null = null;
  let tail: [number, number, number][] = [];
  let at = 0;
  let drawn = 0;
  let goal = 0;
  let raf = 0;
  const SPEED = 12;

  const paint = () => {
    if (!pen) return;
    const n = Math.min(pen.n, Math.floor(at));
    if (n < drawn) {
      sx.clearRect(0, 0, PEN_W, PEN_H);
      drawn = 0;
    }
    for (let i = Math.max(1, drawn); i < n; i++) {
      const from = pen.start[i] ? i : i - 1;
      sx.lineWidth = pen.r[i] * 2.5 + 2.4;
      sx.beginPath();
      sx.moveTo(pen.x[from], pen.y[from]);
      sx.lineTo(pen.x[i] + 0.01, pen.y[i]);
      sx.stroke();
    }
    drawn = n;
    // Drawn at the size it's shown, so hairlines stay whole on a phone.
    const wide = Math.max(300, Math.min(2000, Math.round(sig.clientWidth * Math.min(2, window.devicePixelRatio || 1))));
    if (canvas.width !== wide) {
      canvas.width = wide;
      canvas.height = Math.round((wide * PEN_H) / PEN_W);
    }
    const k = wide / PEN_W;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.imageSmoothingQuality = "high";
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, PEN_W, PEN_H);
    if (n >= pen.n) ctx.drawImage(pen.glyph, 0, 0, PEN_W, PEN_H);
    else {
      ctx.drawImage(strokes, 0, 0, PEN_W, PEN_H);
      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(pen.glyph, 0, 0, PEN_W, PEN_H);
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.lineCap = "round";
    ctx.strokeStyle = "#000";
    const t = Math.max(0, Math.floor((at - pen.n) / 4));
    for (let i = 1; i < Math.min(t, tail.length); i++) {
      ctx.lineWidth = Math.max(1.1 / k, tail[i][2] * 2);
      ctx.beginPath();
      ctx.moveTo(tail[i - 1][0], tail[i - 1][1]);
      ctx.lineTo(tail[i][0], tail[i][1]);
      ctx.stroke();
    }
    // One colour for all of it, so a new palette only needs a repaint.
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = getComputedStyle(root).getPropertyValue("--acc") || "#a5764b";
    ctx.fillRect(0, 0, PEN_W, PEN_H);
    const total = pen.n + tail.length * 4;
    const [nx, ny] = at < pen.n ? [pen.x[Math.min(pen.n - 1, n)], pen.y[Math.min(pen.n - 1, n)]] : tail[Math.min(tail.length - 1, t)];
    nib.style.left = `${(nx / PEN_W) * 100}%`;
    nib.style.top = `${(ny / PEN_H) * 100}%`;
    nib.style.opacity = at > 4 && at < total - 6 ? "1" : "0";
  };

  const step = () => {
    raf = 0;
    if (!pen || !root.isConnected) return;
    const gap = goal - at;
    const max = SPEED + Math.abs(gap) * 0.006;
    at = reducedMotion() ? goal : at + clamp(gap, -max * 2.4, max);
    paint();
    if (Math.abs(goal - at) > 0.5) raf = requestAnimationFrame(step);
  };

  const family = getComputedStyle(sig).fontFamily;
  const ready = () => {
    if (!root.isConnected) return;
    pen = penFor(name, family);
    if (!pen) return;
    tail = flourish(pen);
    update();
  };
  const update = () => {
    if (!pen) return;
    const p = reducedMotion() ? 1 : c.end(foot.offsetHeight + c.H() * 0.05);
    goal = clamp(p * 1.12) * (pen.n + tail.length * 4);
    if (!raf) raf = requestAnimationFrame(step);
  };
  document.fonts.load(`italic 400 100px ${family}`, name).then(ready, ready);
  return { start: () => Math.max(0, c.top(foot) - c.H() * 0.7), update };
}

export const FOOTERS: FooterDemo[] = [
{id:'doubts',title:'Clear the doubts',brand:'Braza',who:'swimming lessons for grown-ups',tags:['On scroll','Tap or throw','Real physics'],
 desc:"The footer is where people decide not to. So the reasons they'd give fall in as real, heavy blocks, piled on top of the words they're hiding. Tap one and it's answered in a sentence and gone, and the rest tumble into the gap. The booking button stays in reach the whole time.",
 hint:'Scroll down, then tap the blocks, or pick one up and throw it.',
 pals:[{n:'Pool',v:{'--bg':'#0d4f8b','--ink':'#ffffff','--acc':'#ffe14d','--b1':'#ffffff','--b2':'#7fd6ea','--b3':'#ff8f7a'}},{n:'Lido',v:{'--bg':'#0f5e4d','--ink':'#ffffff','--acc':'#ffc2d4','--b1':'#ffffff','--b2':'#9fe0b4','--b3':'#ffd24a'}},{n:'Night swim',v:{'--bg':'#16162e','--ink':'#ffffff','--acc':'#8ef0d0','--b1':'#e8e6ff','--b2':'#8a86ff','--b3':'#ff7eb0'}}],
 sw:p=>[p['--bg'],p['--b2'],p['--b3']],
 build:(n,s)=>`<div class="q">
<section class="q-pre"><p class="q-k">${esc(n)}, swimming lessons for grown-ups</p><h3>Half our swimmers couldn't float in September.</h3><p>Warm pool, six to a class, nobody watching from the side.</p><p class="q-more">Keep scrolling</p></section>
<footer class="q-foot">
 <div class="q-water" aria-hidden="true"><video src="/studio/media/pool.mp4" poster="/studio/media/pool.webp" muted loop playsinline preload="none"></video></div>
 <div class="q-top"><div class="q-say" aria-live="polite"><h4>So what's stopping you?</h4><p>Tap whichever one it is.</p></div><a class="q-btn">Try one lesson, €12</a></div>
 <div class="q-pit"><p class="q-big" aria-hidden="true"><span>See you</span><span>Tuesday.</span></p></div>
 <div class="q-row"><span>Tuesdays and Thursdays, 19:30</span><span><a>hola@${s}.es</a><a>600 555 012</a></span><span>© 2026 ${esc(n)}</span></div>
</footer></div>`,
 wire(root,vp,c,mode){return doubts(root,vp,c,mode)}
},
market,
train,
...SET2,
{id:'reveal',title:'Background reveal',brand:'Morrow',who:'a slow-travel company',tags:['On scroll','Live clocks'],
 desc:'The page lifts away like a curtain. Behind it sits a soft, moving scene and one last line that turns white, then the footer slides up over the top.',
 hint:'Scroll down. The page lifts like a curtain.',
 pals:[{n:'Dusk',v:{'--sky1':'#f4c38c','--sky2':'#9db4c6','--sea':'#3d6b79','--land':'#4f5b37','--sun':'#ffe6ae','--ink':'#151515','--paper':'#ffffff'}},
       {n:'Fjord',v:{'--sky1':'#d3e3ec','--sky2':'#7c9db4','--sea':'#23485c','--land':'#2c3d3a','--sun':'#f6f8f4','--ink':'#10161a','--paper':'#f7f9fa'}},
       {n:'Desert',v:{'--sky1':'#f6b59c','--sky2':'#e6a77e','--sea':'#b8673d','--land':'#7e3f2a','--sun':'#fff1cc','--ink':'#1d120d','--paper':'#fffaf5'}}],
 sw:p=>[p['--sky1'],p['--sea'],p['--paper']],
 build:(n,s)=>`<div class="r">
<div class="r-bg" aria-hidden="true"><div class="r-scene"><i class="r-sky"></i><i class="r-sun"></i><i class="r-land"></i><i class="r-sea"></i><i class="r-glint"></i><i class="r-streak"></i></div></div>
<section class="r-page">
 <div class="r-nav"><b class="r-logo">${esc(n)}</b><span class="r-links"><a>Journeys</a><a>How it works</a><a>Journal</a></span><a class="r-pill">Plan a trip</a></div>
 <div class="r-body"><div><p class="r-kick">Slow travel, planned by people who have been</p><h3 class="r-h">Trips that take <em>their</em> time.</h3></div>
 <ul class="r-trips"><li><b>The Douro by rail</b><span>9 nights</span><span>Portugal</span></li><li><b>Hokkaido in snow</b><span>12 nights</span><span>Japan</span></li><li><b>Coast of Oaxaca</b><span>10 nights</span><span>Mexico</span></li></ul></div>
 <p class="r-scroll">Keep scrolling</p>
 <div class="r-wordbox"><div class="r-word">${esc(n)}</div></div>
</section>
<div class="r-cta"><div><p class="r-line">Leave the inbox at home. <em>Find</em> the horizon, <em>slowly.</em></p><a class="r-glass">Plan a trip with us</a></div></div>
<footer class="r-foot">
 <div class="r-left"><p class="r-tag">${IC.ring}<span>Postcards from the <em>slow</em> lane, once a month</span></p><form class="r-form"><input type="email" placeholder="Email address" aria-label="Email address"><button type="button" data-demo>Subscribe</button></form></div>
 <div class="r-clocks">${[['Porto','Europe/Lisbon'],['Sapporo','Asia/Tokyo'],['Oaxaca','America/Mexico_City'],['Tromsø','Europe/Oslo']].map(([p,z])=>`<div><small>${p}</small><time data-tz="${z}">${clock(z)}</time></div>`).join('')}</div>
 <div class="r-cols">${cols([['Journeys',['Europe','Asia','The Americas','Gift a trip']],['Company',['Our story','Guides','Press','Careers']],['Help',['FAQs','Insurance','Contact','Privacy']],['Follow',['Instagram','YouTube','Newsletter']]])}</div>
 <div class="r-legal"><span>© 2026 ${esc(n)} Travel Ltd</span><span>hello@${s}.travel</span></div>
</footer></div>`,
 wire(root,vp,c){const page=q(root,'.r-page'),word=q(root,'.r-word'),box=q(root,'.r-wordbox'),cta=q(root,'.r-cta>div'),foot=q(root,'.r-foot');
  return{fit(){fitTo(word,box,640);root.style.setProperty('--cpad',Math.round(Math.max(14,(c.H()-foot.offsetHeight-cta.offsetHeight)/2))+'px')},start:()=>Math.max(0,c.top(page)+page.offsetHeight-c.H()*1.04),
   update(){const b=c.top(page)+page.offsetHeight-vp.scrollTop,p=reducedMotion()?1:clamp(1-b/c.H());root.style.setProperty('--p',p.toFixed(3));root.style.setProperty('--q',clamp((p-.3)/.5).toFixed(3))}}}
},
{id:'stretch',title:'Stretching letters',brand:'Taller',who:'a furniture workshop',tags:['On scroll','Tap'],
 desc:'Your name, set huge along the bottom. As people scroll, every letter stretches to a different height. Tap or hover a letter and it springs.',
 hint:'Scroll to the bottom, then tap the letters.',
 pals:[{n:'Stone',v:{'--bg':'#eae3d8','--ink':'#14110e','--card':'#dcd1c1'}},{n:'Night',v:{'--bg':'#121110','--ink':'#ede6da','--card':'#2a2724'}},{n:'Sage',v:{'--bg':'#d9e0d0','--ink':'#18211a','--card':'#c6d0bb'}}],
 sw:p=>[p['--bg'],p['--ink'],p['--card']],
 build:(n,s)=>`<div class="t">
<section class="t-pre"><p class="t-k">${esc(n)}, workshop and showroom</p><h3 class="t-h">Furniture made the <em>long</em> way.</h3><p class="t-p">Solid timber, hand-cut joints, finished with oil and patience. Every piece is signed and numbered, and we fix it for as long as you own it.</p><p class="t-scroll">Keep scrolling</p></section>
<footer class="t-foot">
 <div class="t-top"><div class="t-about"><p>Open to visitors Tuesday to Saturday. Come in and sit on everything.</p><a>hola@${s}.studio</a></div>
 <figure class="t-piece"><div class="t-img">${BENCH}</div><small>(2026)</small><b>Banco Ola</b><span>Solid oak bench, twelve made</span></figure></div>
 <div class="t-meta"><a class="t-btn">Book a workshop visit</a><span class="t-ig"><a>Instagram</a><i></i><a>hola@${s}.studio</a></span></div>
 <div class="t-stage"><div class="t-word" aria-label="${esc(n)}">${[...n.toUpperCase()].map(ch=>ch===' '?'<span class="sp"></span>':`<span class="t-l" aria-hidden="true">${esc(ch)}</span>`).join('')}</div></div>
 <div class="t-legal"><span>${esc(n)} © 2026</span><a>Privacy</a><a>Cookies</a><a>Legal notice</a><span class="t-mark"><em>built</em> slow®</span></div>
</footer></div>`,
 wire(root,vp,c,mode){const word=q(root,'.t-word'),stage=q(root,'.t-stage'),ls=[...root.querySelectorAll<HTMLElement>('.t-l')],K=[1.62,1.22,1.5,1.12,1.42,1.3,1.58,1.18,1.48,1.26];
  if(mode==='live')root.addEventListener('pointerover',e=>{const l=(e.target as HTMLElement).closest<HTMLElement>('.t-l');if(!l)return;l.classList.add('pull');window.clearTimeout(pulls.get(l));pulls.set(l,window.setTimeout(()=>l.classList.remove('pull'),240))});
  return{fit(){fitTo(word,stage,560);stage.style.height=Math.round(word.offsetHeight*1.68)+'px'},start:()=>Math.max(0,c.top(stage)-c.H()*.95),
   update(){const p=ease(c.end(stage.offsetHeight+c.H()*.35));ls.forEach((l,i)=>l.style.setProperty('--s',(1+p*(K[i%K.length]-1)).toFixed(3)))}}}
},
{id:'parallax',title:'Parallax',brand:'Uphill',who:'an e-bike tour company',tags:['On scroll','Layered scene'],
 desc:'The last picture on the page lifts off in layers, far hills moving slower than near ones, to uncover a bright footer waiting underneath.',
 hint:'Scroll down. The footer is waiting underneath.',
 pals:[{n:'Lime',v:{'--lime':'#d7ff3d','--uink':'#121212'}},{n:'Signal',v:{'--lime':'#ff6b2c','--uink':'#170a04'}},{n:'Ice',v:{'--lime':'#bff0ff','--uink':'#0b1a22'}}],
 sw:p=>[p['--lime'],p['--uink'],'#e17e66'],
 build:(n)=>`<div class="u">
<section class="u-pre"><p class="u-k">${esc(n)}, guided e-bike days</p><h3>Pick a climb. We'll handle the hills.</h3><ul class="u-tours"><li><b>Coast to col</b><span>62 km</span><span>1,450 m up</span></li><li><b>The valley loop</b><span>38 km</span><span>720 m up</span></li><li><b>Three passes</b><span>94 km</span><span>2,300 m up</span></li></ul><p class="u-go">Keep scrolling</p></section>
<section class="u-scene">${SCENE.map(([d,svg])=>`<div class="u-l" style="--d:${d}" aria-hidden="true">${svg}</div>`).join('')}
 <a class="u-tag">Book a ride</a>
 <div class="u-copy"><h3>Ready for the long way up?</h3><p>Guided e-bike days through the mountains. You bring the legs, we bring the battery.</p></div>
</section>
<footer class="u-foot"><div class="u-in">
 <div class="u-left"><p class="u-big">Bikes that do the hard part. You keep the view.</p><div class="u-brand">${IC.peak}<b>${esc(n)}</b></div></div>
 <div class="u-right"><div class="u-cols">${cols([['Rides',['Day tours','Multi-day','Private groups','Gift cards']],['Company',['About us','Our guides','Bikes we use','Jobs']],['Help',['Fitness guide','What to bring','FAQs','Contact']]])}</div>
 <div class="u-follow"><small>Follow the climb</small><div><a aria-label="Instagram">${IC.ig}</a><a aria-label="YouTube">${IC.yt}</a><a aria-label="Routes">${IC.pin}</a></div></div></div>
 <div class="u-legal"><span>© ${esc(n)} Rides 2026. All rights reserved.</span><span><a>Privacy</a><a>Cookies</a></span><span>Site by <u>Sam MacKinley</u></span></div>
</div></footer></div>`,
 wire(root,vp,c){const foot=q(root,'.u-foot');
  return{fit(){root.classList.toggle('u-tall',foot.offsetHeight>c.H()*.92)},start:()=>Math.max(0,c.max()-foot.offsetHeight-c.H()*.25),update(){root.style.setProperty('--p',ease(c.end(foot.offsetHeight)).toFixed(3))}}}
},
{id:'blur',title:'Blurred logo',brand:'Nadir',who:'a recording studio',tags:['On scroll','Pointer','Glass'],
 desc:'A huge logo sits half behind frosted glass. Scroll and it rises out of the blur; move a pointer or finger over it and the bars answer back.',
 hint:'Scroll down, then move over the logo.',
 pals:[{n:'Mono',v:{'--bg':'#000000','--fg':'#ffffff'}},{n:'Violet',v:{'--bg':'#13081f','--fg':'#c3a6ff'}},{n:'Ember',v:{'--bg':'#150605','--fg':'#ff5b3d'}}],
 sw:p=>[p['--bg'],p['--fg']],
 build:(n,s)=>`<div class="n">
<section class="n-pre">
 <div class="n-nav"><b>${esc(n)}</b><span>Rooms</span><span>Sessions</span><span>Rates</span><a class="n-p n-pw">Book</a></div>
 <div class="n-made"><p>Recently made here</p><ul class="n-sleeves">${SLEEVES.map(([t,a,bg])=>`<li><i class="n-art" style="background:${bg}"></i><b>${t}</b><span>${a}</span></li>`).join('')}</ul></div>
</section>
<section class="n-top">
 <div class="n-hero"><h3>Make it loud.<br>Make it last.</h3><div class="n-btns"><a class="n-p">Hear our work</a><a class="n-p n-pw">Book a session</a></div></div>
 <div class="n-mark" aria-hidden="true"><div class="n-bars">${[54,74,100,84,62,92,58].map((h,i)=>`<i style="--bh:${h}%;--dl:-${(i*.23).toFixed(2)}s"></i>`).join('')}</div></div>
</section>
<footer class="n-foot">
 <div class="n-soc">${[['Instagram',IC.ig],['Spotify',IC.wave],['YouTube',IC.yt],['WhatsApp',IC.chat]].map(([l,ic])=>`<a>${ic}<span>${l}</span><em>↗</em></a>`).join('')}</div>
 <div class="n-cols">${cols([['Studio',['About','Rooms','Gear list','Rates']],['Sessions',['Recording','Mixing','Mastering','Podcasts']],['Resources',['Session prep','Blog','FAQs','Cookies']],['Contact',[`hello@<wbr>${s}.co.uk`,'0117 496 0321','Bristol, UK','Open 10am till late']]])}</div>
 <p class="n-legal">© 2026 ${esc(n)} Sound. All rights reserved.</p>
</footer></div>`,
 wire(root,vp,c,mode){const foot=q(root,'.n-foot'),mark=q(root,'.n-mark'),bars=[...root.querySelectorAll<HTMLElement>('.n-bars i')];
  if(mode==='live'){const reset=()=>bars.forEach(b=>b.style.setProperty('--b','0%'));
   root.addEventListener('pointermove',e=>{const w=mark.getBoundingClientRect().width*.22+1;bars.forEach(b=>{const r=b.getBoundingClientRect(),d=Math.abs(e.clientX-(r.left+r.width/2))/w;b.style.setProperty('--b',(Math.max(0,1-d)*16).toFixed(1)+'%')})});
   root.addEventListener('pointerleave',reset);root.addEventListener('pointercancel',reset);root.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')window.setTimeout(reset,500)})}
  const top=q(root,'.n-top'),hh=q(root,'.n-hero');
  return{rest:()=>Math.min(c.max(),Math.max(0,c.top(hh)-20)),start:()=>Math.max(0,Math.min(c.top(top)-12,c.max()-foot.offsetHeight-c.H()*.5)),update(){root.style.setProperty('--p',ease(c.end(foot.offsetHeight+mark.offsetHeight*.55)).toFixed(3))}}}
},
{id:'stairs',title:'Terraces',brand:'Socalco',who:'a hillside winery',tags:['On scroll','Hover a terrace'],
 desc:'The footer is the hillside itself: dry-stone terraces of vines, built from the back as you arrive, with the river in the valley and the sun going down the further you scroll. Each terrace carries one group of links on its wall; point at one and it lifts and its vines sway. The harvest letter sign-up sits on the riverbank.',
 hint:'Scroll to the bottom, then point at the terraces.',
 pals:[{n:'Harvest',v:{'--bg':'#efe7da','--dk':'#3b1424','--on':'#f6ecdc','--vine':'#5f7d3a','--stone':'#a8957a','--sky1':'#9cc3d8','--sky2':'#f2b77a','--acc':'#d9a441'}},{n:'Autumn',v:{'--bg':'#f1e6d6','--dk':'#3a1a10','--on':'#f8ead8','--vine':'#b5652a','--stone':'#9c8670','--sky1':'#b7c9d6','--sky2':'#e98a5a','--acc':'#e0b040'}},{n:'Dusk',v:{'--bg':'#e7e4ec','--dk':'#1c1830','--on':'#ece8f4','--vine':'#4d6b4a','--stone':'#857c8e','--sky1':'#7f8fbf','--sky2':'#e58c9a','--acc':'#f0c27a'}}],
 sw:p=>[p['--dk'],p['--vine'],p['--sky2']],
 build:(n,s)=>{const T:Array<[string,string[]]>=[['Visit',['Tastings','The vineyard','Stay with us']],['Wines',['Mencía','Godello','Gift boxes','Wine club']],['About',['Our story','Three generations','Contact']],['Follow',['Instagram','YouTube','Galego · Español · English']]];
 return `<div class="s">
<section class="s-pre"><p class="s-k">(Our wines)</p><h3>Steep slopes.<br>Small harvests.</h3>
 <ul class="s-wines"><li><b>Ladeira</b><span>Mencía</span><span>2023</span></li><li><b>Pedra Alta</b><span>Godello</span><span>2024</span></li><li><b>Vello</b><span>Old-vine blend</span><span>2021</span></li></ul><p class="s-scroll">Keep scrolling down the hill</p></section>
<footer class="s-foot">
 <div class="s-scene">
  <div class="s-sky"></div><div class="s-sun"></div>
  <svg class="s-far" viewBox="0 0 1600 400" preserveAspectRatio="none" aria-hidden="true"><path d="M0 260 160 190 300 230 470 150 640 220 820 140 1000 210 1180 160 1360 220 1600 170V400H0z"/></svg>
  <div class="s-mark"><span class="s-brand">${IC.grape}<b>${esc(n)}</b><small>Ribeira Sacra · since 1931</small></span></div>
  ${T.map(([h,l],i)=>`<div class="s-ter" style="--i:${i}"><div class="s-top"></div><div class="s-wall"><small>${h}</small><ul>${l.map(x=>`<li><a>${x}</a></li>`).join('')}</ul></div></div>`).join('')}
  <svg class="s-river" viewBox="0 0 1600 120" preserveAspectRatio="none" aria-hidden="true"><path class="s-water" d="M0 40C260 10 420 80 700 60S1200 10 1600 44V120H0z"/><path class="s-glint" d="M80 52C300 30 460 84 720 70S1180 30 1520 54"/><path class="s-glint s-g2" d="M140 74C360 58 540 98 800 88S1240 56 1560 76"/><g class="s-boat"><path d="M-30 0h60l-10 9h-40z"/><path d="M-14 0v-12h26V0" opacity=".85"/></g></svg>
 </div>
 <div class="s-base">
  <form class="s-letter"><b>The harvest letter</b><span>Four emails a year, when there's something in the bottle.</span><input type="email" placeholder="Your email" aria-label="Your email"><button type="submit">Join</button></form>
  <address>Lugar da Ladeira, 4 · Ribeira Sacra · Galicia, Spain<br>Tastings Thu to Sun, 11:00 and 17:00 · hola@${s}.gal</address>
  <div class="s-legal"><span>© 2026 ${esc(n)} S.L.</span><span><a>Cookies</a><a>Privacy</a><a>Drink responsibly</a></span></div>
 </div>
</footer></div>`},
 wire(root,vp,c,mode){const scene=q(root,'.s-scene'),foot=q(root,'.s-foot'),ters=Array.from(root.querySelectorAll('.s-ter')) as HTMLElement[],form=q(root,'.s-letter'),input=q(root,'.s-letter input') as HTMLInputElement;
  form.addEventListener('submit',e=>{e.preventDefault();if(mode==='live'&&/@/.test(input.value)){form.classList.add('s-joined');(q(root,'.s-letter b') as HTMLElement).textContent='You\'re on the list.'}});
  if(mode==='live')ters.forEach(t=>{t.addEventListener('pointerenter',()=>t.classList.add('s-on'));t.addEventListener('pointerleave',()=>t.classList.remove('s-on'))});
  return{start:()=>Math.max(0,c.top(scene)-c.H()*1.05),
   update(){const a=c.top(scene)-c.H(),m=c.max(),p=reducedMotion()?1:clamp((vp.scrollTop-a)/Math.max(1,m-a));root.style.setProperty('--p',p.toFixed(3));
    ters.forEach((t,i)=>{const e=ease(clamp((p-i*.11)/.5));t.style.setProperty('--e',e.toFixed(3))});void foot},
   auto(t){if(t<0){ters.forEach(x=>x.classList.remove('s-on'));return}const k=Math.floor(t/650)%(ters.length+1);ters.forEach((x,i)=>x.classList.toggle('s-on',i===k&&t>900))}}}
},
{id:'hover',title:'Hover image',brand:'Mercat',who:'a food market hall',tags:['Hover','Touch drag'],
 desc:'Your name in giant letters. Hover, or drag a finger across, and each letter flips into a picture of what you sell.',
 hint:'Scroll down, then hover or drag across the big word.',
 pals:[{n:'Bone',v:{'--bg':'#f3f0e8','--ink':'#15130f'}},{n:'Green',v:{'--bg':'#e7eee0','--ink':'#12301f'}},{n:'Night',v:{'--bg':'#14120f','--ink':'#f3eee4'}}],
 sw:p=>[p['--bg'],p['--ink'],'#ff8a1e'],
 build:(n)=>{let k=0;return `<div class="m">
<section class="m-pre"><div class="m-card"><p>Open every day from 7am</p><h3>Seventy stalls.<br>One roof.</h3><div class="m-tiles">${FOOD.slice(0,3).map(x=>`<span>${x}</span>`).join('')}</div></div><p class="m-scroll">Keep scrolling</p></section>
<footer class="m-foot">
 <div class="m-top"><p>Fresh every morning since 1931</p><nav><a>Stalls</a><a>Opening hours</a><a>Events</a><a>Jobs</a><a>Contact</a></nav></div>
 <div class="m-wordbox"><div class="m-word" aria-label="${esc(n)}">${[...n.toUpperCase()].map(ch=>ch===' '?'<span class="sp"></span>':`<span class="m-l" aria-hidden="true"><span class="m-ch">${esc(ch)}</span><span class="m-im">${FOOD[(k++)%FOOD.length]}</span></span>`).join('')}</div></div>
 <div class="m-row"><span><a>Fruit and veg</a><a>Fish</a><a>Bakery</a><a>Deli</a><a>Flowers</a></span><span><a>TikTok</a><a>Instagram</a><a>Facebook</a><a>Newsletter</a></span></div>
 <div class="m-legal"><span><a>Accessibility</a><a>Privacy</a><a>Terms</a><a>Cookie settings</a></span><span>© 2026 ${esc(n)} Market Hall</span></div>
</footer></div>`},
 wire(root,vp,c,mode){const word=q(root,'.m-word'),box=q(root,'.m-wordbox'),foot=q(root,'.m-foot'),ls=[...root.querySelectorAll<HTMLElement>('.m-l')];let tm=0;
  const set=(i:number)=>ls.forEach((l,j)=>l.classList.toggle('on',j===i));
  const at=(x:number)=>ls.findIndex(l=>{const r=l.getBoundingClientRect();return x>=r.left&&x<=r.right});
  if(mode==='live'){
   word.addEventListener('pointermove',e=>set(at(e.clientX)));
   word.addEventListener('pointerdown',e=>{window.clearTimeout(tm);set(at(e.clientX))});
   word.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')set(-1)});
   word.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'){window.clearTimeout(tm);tm=window.setTimeout(()=>set(-1),1400)}});
   word.addEventListener('pointercancel',()=>{window.clearTimeout(tm);tm=window.setTimeout(()=>set(-1),900)})}
  return{fit(){fitTo(word,box,460)},start:()=>Math.max(0,c.top(foot)-c.H()*.55),update(){},
   auto(t){if(t<0){set(-1);return}const i=Math.floor(t/430)%(ls.length+3);set(i<ls.length?i:-1)}}}
}
,
{id:'sign',title:'Signature',brand:'Ines Vale',who:'a wedding photographer',tags:['On scroll','Any name'],
 desc:'Your name, signed with a real pen stroke as people scroll. The path is found inside the letters themselves, so the nib goes the way a hand would, presses on the thick strokes and lifts between letters. It works for any name you type.',
 hint:'Scroll down to sign it. Then type your own name above.',
 pals:[{n:'Ivory',v:{'--bg':'#f5f0e8','--ink':'#2b2420','--acc':'#a5764b'}},{n:'Blush',v:{'--bg':'#f6e9e6','--ink':'#3a2326','--acc':'#b0606a'}},{n:'Night',v:{'--bg':'#1b1918','--ink':'#efe7dc','--acc':'#d5a76f'}}],
 sw:p=>[p['--bg'],p['--ink'],p['--acc']],
 build:(n,s)=>`<div class="g">
<section class="g-pre"><p class="g-k">${esc(n)}, wedding and elopement photography</p><h3 class="g-h">Quiet moments, <em>kept.</em></h3>
 <div class="g-pics"><i style="--c1:#d9c2a7;--c2:#8c6a52"></i><i style="--c1:#c9d2c4;--c2:#5f7462"></i><i style="--c1:#e6cfc6;--c2:#9a6a62"></i></div>
 <p class="g-scroll">Keep scrolling</p></section>
<footer class="g-foot">
 <p class="g-note">Thank you for looking. If it feels like us, write to me and tell me about your day.</p>
 <div class="g-sig" role="img" aria-label="${esc(n)}"><canvas width="2000" height="540"></canvas><svg class="g-nib" viewBox="0 0 60 120" aria-hidden="true"><path d="M30 0C24 14 15 26 15 42l5 20h20l5-20C45 26 36 14 30 0z" fill="#c9a24f"/><path d="M30 4v32" stroke="#4b3710" stroke-width="1.6"/><circle cx="30" cy="38" r="3.2" fill="#4b3710"/><path d="M18 62h24l4 58H14z" fill="#1d1a18"/><path d="M18 62h24l.6 8H17.4z" fill="#8d6d2c"/></svg></div>
 <div class="g-row"><a class="g-btn">Tell me about your day</a><span><a>hello@${s}.photo</a><a>Instagram</a><a>Pinterest</a></span></div>
 <div class="g-legal"><span>Booking 2027 weddings now</span><span>© 2026 ${esc(n)} Photography</span><span><a>Privacy</a><a>Cookies</a></span></div>
</footer></div>`,
 wire(root,vp,c){return signature(root,c)}
},
{id:'ticket',title:'Ticket stub',brand:'Paloma',who:'a music venue',tags:['On scroll','Tap to tear'],
 desc:'A ticket prints out of a slot as you reach the bottom, with the next show, the doors time and a barcode made from your name. Tap the stub and it tears off.',
 hint:'Scroll to the bottom, then tap the stub on the right.',
 pals:[{n:'Red',v:{'--bg':'#191514','--tk':'#f3ead8','--acc':'#e0462f','--ink':'#191514'}},{n:'Mint',v:{'--bg':'#13201c','--tk':'#eef4ea','--acc':'#2fa37a','--ink':'#13201c'}},{n:'Gold',v:{'--bg':'#1b1a24','--tk':'#f6eedc','--acc':'#d9a531','--ink':'#1b1a24'}}],
 sw:p=>[p['--bg'],p['--tk'],p['--acc']],
 build:(n,s)=>{const code=[...n].map(ch=>ch.charCodeAt(0));const bars=Array.from({length:34},(_,i)=>{const v=code[i%code.length]+i*7;return `<i style="width:${1+(v%4)}px;margin-right:${1+((v>>2)%3)}px"></i>`}).join('');
 return `<div class="k">
<section class="k-pre"><p class="k-kick">${esc(n)}, live music every night</p><h3>This week on stage</h3>
 <ul class="k-gigs"><li><b>Marla Quinn</b><span>Thu 18</span><span>Folk</span></li><li><b>The Ferrymen</b><span>Fri 19</span><span>Indie</span></li><li><b>Okon</b><span>Sat 20</span><span>Afrobeat</span></li></ul><p class="k-scroll">Keep scrolling</p></section>
<footer class="k-foot">
 <div class="k-slot" aria-hidden="true"></div>
 <div class="k-clip"><div class="k-ticket">
  <div class="k-main"><small>Admit one</small><b>${esc(n)}</b><p>Next show: <strong>The Ferrymen</strong>, Friday 19 December</p><div class="k-meta"><span><small>Doors</small>8:00pm</span><span><small>Stage</small>9:30pm</span><span><small>Price</small>€18</span></div></div>
  <button class="k-stub" type="button" aria-label="Tear off the stub"><small>No. 0419</small><div class="k-bars">${bars}</div><span>Tap to tear</span></button>
 </div></div>
 <div class="k-cols">${cols([['Shows',['This week','All listings','Private hire']],['Visit',['Getting here','Access','Bar and food']],['Follow',['Instagram','Spotify','Newsletter']]])}</div>
 <div class="k-legal"><span>© 2026 ${esc(n)} Live</span><span>hola@${s}.live</span></div>
</footer></div>`},
 wire(root,vp,c,mode){const foot=q(root,'.k-foot'),stub=q(root,'.k-stub');
  if(mode==='live')stub.addEventListener('click',()=>root.classList.toggle('torn'));
  return{start:()=>Math.max(0,c.top(foot)-c.H()*.55),update(){root.style.setProperty('--p',(reducedMotion()?1:ease(c.end(foot.offsetHeight*.9))).toFixed(3))},
   auto(t){root.classList.toggle('torn',t>1400&&t<3600)}}}
},
{id:'tiles',title:'Tile wave',brand:'Azulejo',who:'a ceramics studio',tags:['On scroll','Hover'],
 desc:'The footer is hidden under a wall of painted tiles. As people scroll, the tiles flip away in a wave to show the footer underneath. Point at the gap and a tile flips back for a look.',
 hint:'Scroll to the bottom, then move over the footer.',
 pals:[{n:'Cobalt',v:{'--bg':'#f4f1ea','--ink':'#14233f','--t1':'#1f4aa8','--t2':'#f7f4ec'}},{n:'Terracotta',v:{'--bg':'#f5ece2','--ink':'#3a1d12','--t1':'#b4532c','--t2':'#f6efe4'}},{n:'Sea',v:{'--bg':'#eef3f1','--ink':'#123330','--t1':'#1f7c74','--t2':'#f3f7f4'}}],
 sw:p=>[p['--t1'],p['--t2'],p['--ink']],
 build:(n,s)=>{const C=10,R=4;let tiles='';for(let r=0;r<R;r++)for(let k=0;k<C;k++){const d=((k/(C-1))*.65+((R-1-r)/(R-1))*.35).toFixed(3);tiles+=`<i style="--d:${d}" data-i="${r*C+k}"></i>`}
 return `<div class="z">
<section class="z-pre"><p class="z-k">${esc(n)}, hand-painted tiles</p><h3>Every tile painted<br>by hand.</h3><p class="z-p">Made to order in small batches: kitchens, bathrooms, house numbers and the odd swimming pool.</p><p class="z-scroll">Keep scrolling</p></section>
<footer class="z-foot">
 <div class="z-under">
  <div class="z-top"><b class="z-name">${esc(n)}</b><a class="z-btn">Order a sample box</a></div>
  <div class="z-cols">${cols([['Tiles',['Patterns','Plain colours','House numbers','Made to order']],['Studio',['Workshops','Visit us','Our story']],['Help',['Fitting guide','Delivery','Contact']]])}</div>
  <div class="z-legal"><span>© 2026 ${esc(n)} Studio</span><span>ola@${s}.pt</span></div>
 </div>
 <div class="z-wall" aria-hidden="true">${tiles}</div>
</footer></div>`},
 wire(root,vp,c,mode){const foot=q(root,'.z-foot'),wall=q(root,'.z-wall'),ts=[...root.querySelectorAll<HTMLElement>('.z-wall i')],timers=new Map<HTMLElement,number>();
  if(mode==='live')foot.addEventListener('pointermove',e=>{const r=wall.getBoundingClientRect();if(!r.width)return;const k=Math.floor((e.clientX-r.left)/r.width*10),rr=Math.floor((e.clientY-r.top)/r.height*4);const t=ts[rr*10+k];if(!t)return;t.classList.add('back');window.clearTimeout(timers.get(t));timers.set(t,window.setTimeout(()=>t.classList.remove('back'),700))});
  return{start:()=>Math.max(0,c.top(foot)-c.H()*.6),update(){root.style.setProperty('--p',(reducedMotion()?1:c.end(foot.offsetHeight*.85)).toFixed(3))},
   auto(t){ts.forEach((x,i)=>x.classList.toggle('back',t>800&&Math.abs(i-Math.floor(t/120)%40)<2))}}}
},
{id:'letterbox',title:'Letterbox',brand:'Levain',who:'a neighbourhood bakery',tags:['On scroll','Sign-up'],
 desc:'The footer is the shop\'s front door, painted, with a brass letterbox. It asks for one thing: an email, with a clear reason to give it. Send it and your address folds into a letter that drops through the slot, the flap claps shut and the count of neighbours goes up by one.',
 hint:'Scroll to the bottom, type an email and press Join.',
 pals:[{n:'Green door',v:{'--bg':'#f4ecdf','--ink':'#2b2119','--door':'#23443a','--cream':'#f6efe2','--acc':'#e3a64a'}},{n:'Red door',v:{'--bg':'#f5ece4','--ink':'#2a1a16','--door':'#86281f','--cream':'#fbf1e6','--acc':'#f0c060'}},{n:'Navy door',v:{'--bg':'#eef0f3','--ink':'#151b28','--door':'#1d2b47','--cream':'#f1f2f5','--acc':'#e9b44c'}}],
 sw:p=>[p['--door'],p['--cream'],p['--acc']],
 build:(n,s)=>`<div class="lb">
<section class="lb-pre"><p class="lb-k">${esc(n)}, a neighbourhood bakery</p><h3>Saturday loaves are<br>gone by ten.</h3><p class="lb-p">Sourdough, buns and one cake a day, baked in the shop since five. When it's gone, it's gone.</p><p class="lb-scroll">Keep scrolling</p></section>
<footer class="lb-foot">
 <div class="lb-top">
  <div class="lb-copy">
   <small>The Friday Crumb</small>
   <h4>Know what's in the oven before anyone else.</h4>
   <p>One short email on Friday evenings: tomorrow's bakes and first dibs on the sourdough. Your first coffee is on us.</p>
   <form class="lb-form" novalidate><input type="email" placeholder="you@email.com" aria-label="Your email" autocomplete="email"><button type="submit">Join</button></form>
   <p class="lb-proof"><span class="lb-faces"><i>A</i><i>M</i><i>J</i></span><span>Join <b class="lb-n">2,418</b> neighbours. No spam, leave any time.</span></p>
   <p class="lb-done" role="status"><b>✓ You're on the list.</b> See you Saturday, first coffee's on us.</p>
  </div>
  <div class="lb-plate" aria-hidden="true"><small>Letters</small><span class="lb-slot"><i class="lb-flap"></i></span><span class="lb-knob"></span></div>
 </div>
 <span class="lb-env" aria-hidden="true"><i></i></span>
 <div class="lb-cols">${cols([['Bakery',['Today\'s bakes','Order a cake','Wholesale']],['Visit',['Calle del Horno 4','Tue to Sun, 7 to 2','Getting here']],['Say hello',['hola@'+s+'.es','Instagram','Jobs']]])}</div>
 <div class="lb-legal"><span>© 2026 ${esc(n)} Bakery</span><span><a>Privacy</a><a>Allergens</a></span></div>
</footer></div>`,
 wire(root,vp,c,mode){const foot=q(root,'.lb-foot'),form=q(root,'.lb-form'),input=q(root,'.lb-form input') as HTMLInputElement,env=q(root,'.lb-env'),slot=q(root,'.lb-slot'),num=q(root,'.lb-n');
  const BASE=2418;let state:'idle'|'sent'='idle';
  const send=()=>{if(state==='sent')return;const r=root.getBoundingClientRect(),k=root.offsetWidth/(r.width||1),a=input.getBoundingClientRect(),b=slot.getBoundingClientRect(),f=foot.getBoundingClientRect();
   root.style.setProperty('--ex',((a.left-f.left)*k)+'px');root.style.setProperty('--ey',((a.top-f.top)*k)+'px');root.style.setProperty('--ew',(a.width*k)+'px');root.style.setProperty('--eh',(a.height*k)+'px');
   root.style.setProperty('--sx',((b.left+b.width/2-f.left)*k)+'px');root.style.setProperty('--sy',((b.top+b.height/2-f.top)*k)+'px');root.style.setProperty('--sr',String(b.width/(a.width||1)));
   state='sent';env.querySelector('i')!.textContent=input.value;root.classList.remove('lb-sent');void root.offsetWidth;root.classList.add('lb-sent');
   window.setTimeout(()=>{if(state==='sent'){num.textContent=(BASE+1).toLocaleString('en-GB');root.classList.add('lb-in')}},reducedMotion()?0:1150)};
  const reset=()=>{if(state==='idle'&&!input.value)return;state='idle';input.value='';num.textContent=BASE.toLocaleString('en-GB');root.classList.remove('lb-sent','lb-in','lb-bad')};
  if(mode==='live'){form.addEventListener('submit',e=>{e.preventDefault();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())){root.classList.remove('lb-bad');void root.offsetWidth;root.classList.add('lb-bad');input.focus();return}send()});input.addEventListener('input',()=>root.classList.remove('lb-bad'))}
  const demo='marta@email.com';
  return{start:()=>Math.max(0,c.top(foot)-c.H()*.6),update(){root.style.setProperty('--p',(reducedMotion()?1:ease(c.end(foot.offsetHeight*.8))).toFixed(3))},
   auto(t){if(t<0){reset();return}if(state==='sent')return;const n=Math.max(0,Math.min(demo.length,Math.floor((t-150)/55)));if(input.value!==demo.slice(0,n))input.value=demo.slice(0,n);if(t>1150)send()}}}
},
{id:'postcard',title:'Postcard',brand:'Casa Lume',who:'a farmhouse stay',tags:['On scroll','Tap to turn'],
 desc:'A postcard drops onto the page as you reach the bottom, photo side up, then turns over by itself: a handwritten note, your address and a real-looking stamp and postmark. Tap it to turn it back.',
 hint:'Scroll to the bottom, then tap the postcard.',
 pals:[{n:'Linen',v:{'--bg':'#ece4d6','--ink':'#2f2a24','--card':'#fbf6ec','--acc':'#b5523b'}},{n:'Sea',v:{'--bg':'#dfe7e6','--ink':'#1f2e33','--card':'#f8f7f2','--acc':'#2d6f8e'}},{n:'Night',v:{'--bg':'#22201d','--ink':'#efe8dc','--card':'#f6efe2','--acc':'#d9894a'}}],
 sw:p=>[p['--bg'],p['--card'],p['--acc']],
 build:(n,s)=>`<div class="pc">
<section class="pc-pre"><p class="pc-k">${esc(n)}, a farmhouse stay</p><h3>Four rooms, one old<br>stone farmhouse.</h3><p class="pc-p">Linen sheets, a fire laid every evening and breakfast from the garden. Two hours from anywhere busy.</p><p class="pc-scroll">Keep scrolling</p></section>
<footer class="pc-foot">
 <div class="pc-stage"><button class="pc-card" type="button" aria-label="Turn the postcard over">
  <span class="pc-front"><img src="/studio/media/trip-galicia.webp" alt=""><b>Greetings from<em>${esc(n)}</em></b></span>
  <span class="pc-back">
   <span class="pc-msg"><i>Dear friend,</i><i>Come for the quiet, stay for breakfast. The fire is laid, the hens are laying and the river is two fields away.</i><i>Hope to see you soon,</i><i class="pc-sig">${esc(n)}</i><span class="pc-book">Check dates →</span></span>
   <span class="pc-addr"><span class="pc-stamp"><span>€0.85</span></span><span class="pc-post">${esc(n).toUpperCase()} · 13 DEC 2026</span><i>${esc(n)}</i><i>Lugar da Fonte 2</i><i>Galicia, Spain</i><i>hola@${s}.es</i></span>
  </span>
 </button></div>
 <div class="pc-cols">${cols([['Stay',['Rooms','Breakfast','Prices']],['Explore',['Walks','Beaches','Getting here']],['Say hello',['hola@'+s+'.es','Instagram','Gift a stay']]])}</div>
 <div class="pc-legal"><span>© 2026 ${esc(n)}</span><span><a>Privacy</a><a>Terms</a></span></div>
</footer></div>`,
 wire(root,vp,c,mode){const foot=q(root,'.pc-foot'),card=q(root,'.pc-card');
  if(mode==='live')card.addEventListener('click',()=>root.classList.toggle('pc-turn'));
  return{start:()=>Math.max(0,c.top(foot)-c.H()*.7),update(){root.style.setProperty('--p',(reducedMotion()?1:c.end(foot.offsetHeight*.9)).toFixed(3))},
   auto(t){root.classList.toggle('pc-turn',t>1300&&t<2700)}}}
},
{id:'insta',title:'Photo wall',brand:'Hoja',who:'a coffee and matcha house',tags:['On scroll','Double-tap'],
 desc:'Your latest photos are dealt onto the footer like prints as people arrive, with your handle and a Follow button. Double-tap one and a heart bursts out of it, just like the app people already know.',
 hint:'Scroll to the bottom, then double-tap a photo.',
 pals:[{n:'Matcha',v:{'--bg':'#f2efe6','--ink':'#1f2a1f','--acc':'#4f7a3a','--foot':'#e7e3d6','--fink':'#1f2a1f'}},{n:'Espresso',v:{'--bg':'#f4ede4','--ink':'#2b1c14','--acc':'#c46a3a','--foot':'#2b1c14','--fink':'#f4ede4'}},{n:'Mono',v:{'--bg':'#f5f5f2','--ink':'#141414','--acc':'#141414','--foot':'#ffffff','--fink':'#141414'}}],
 sw:p=>[p['--foot'],p['--acc'],p['--ink']],
 build:(n,s)=>{const P=[['cafe-house-a','',''],['cafe-bakery','27.6% 52.5%','666.7%'],['cafe-house-b','',''],['cafe-bakery','65.3% 56.9%','666.7%'],['cafe-bakery','',''],['cafe-bakery','49.4% 46.3%','666.7%']];
 const likes=[412,388,297,521,604,350];
 const tiles=P.map(([f,pos,size],i)=>`<button type="button" class="ig-t" style="--i:${i};--r:${[-7,4,-3,6,-5,3][i]}deg" aria-label="Like photo ${i+1}"><span class="ig-im" style="background-image:url(/studio/media/${f}.webp);${pos?`background-position:${pos};background-size:${size} auto`:''}"></span><span class="ig-heart" aria-hidden="true">♥</span><span class="ig-n">♥ <b>${likes[i]}</b></span></button>`).join('');
 return `<div class="ig">
<section class="ig-pre"><p class="ig-k">${esc(n)}, coffee and matcha</p><h3>Whisked to order,<br>every single cup.</h3><p class="ig-p">Ceremonial matcha, single-origin coffee and a counter of bakes. Come in, or see what we've been up to below.</p><p class="ig-scroll">Keep scrolling</p></section>
<footer class="ig-foot">
 <div class="ig-head"><span class="ig-av">${esc(n).slice(0,1)}</span><span><b>@${s}.cafe</b><small>12.4k followers · new photos most days</small></span><a class="ig-follow">Follow</a></div>
 <div class="ig-grid">${tiles}</div>
 <div class="ig-row"><span>Calle del Prado 9 · Open daily 8 to 8</span><span><a>Menu</a><a>Order ahead</a><a>hola@${s}.cafe</a></span></div>
 <div class="ig-legal"><span>© 2026 ${esc(n)}</span><span><a>Privacy</a><a>Allergens</a></span></div>
</footer></div>`},
 wire(root,vp,c,mode){const foot=q(root,'.ig-foot'),ts=[...root.querySelectorAll<HTMLElement>('.ig-t')];
  const like=(t:HTMLElement)=>{t.classList.remove('ig-like');void t.offsetWidth;t.classList.add('ig-like');const b=t.querySelector('b');if(b&&!t.dataset.liked){t.dataset.liked='1';b.textContent=String(Number(b.textContent)+1)}};
  if(mode==='live')ts.forEach(t=>{let last=0;t.addEventListener('click',e=>{const now=e.timeStamp;if(now-last<380)like(t);last=now});t.addEventListener('dblclick',()=>like(t))});
  let done=-1;
  return{start:()=>Math.max(0,c.top(foot)-c.H()*.7),update(){root.style.setProperty('--p',(reducedMotion()?1:c.end(foot.offsetHeight*.85)).toFixed(3))},
   auto(t){if(t<0){if(done!==-1){done=-1;ts.forEach(x=>{x.classList.remove('ig-like');if(x.dataset.liked){delete x.dataset.liked;const b=x.querySelector('b');if(b)b.textContent=String(Number(b.textContent)-1)}})}return}const k=Math.floor((t-300)/600);if(k>done&&k<3&&t>300){done=k;like(ts[[1,3,4][k]])}}}}
},
{id:'hours',title:'Opening hours dial',brand:'Miga',who:'a neighbourhood bakery',tags:['On scroll','Live'],
 desc:'The hours people look for most, drawn as a clock. Today\'s opening hours light up as an arc as you arrive, a hand points at now, and the middle says it plainly: open, and for how long. The week sits beside it with today picked out.',
 hint:'Scroll to the bottom and watch today\'s hours draw in.',
 pals:[{n:'Crust',v:{'--bg':'#f4ece0','--ink':'#2b1f17','--acc':'#c8692f','--foot':'#2b1f17','--fink':'#f4ece0'}},{n:'Sage',v:{'--bg':'#eef0e8','--ink':'#1e2a22','--acc':'#5b8a5a','--foot':'#1e2a22','--fink':'#eef0e8'}},{n:'Paper',v:{'--bg':'#f6f4ef','--ink':'#161616','--acc':'#d23c2c','--foot':'#ffffff','--fink':'#161616'}}],
 sw:p=>[p['--foot'],p['--acc'],p['--bg']],
 build:(n,s)=>{const W=[['Mon','Closed'],['Tue','08:00 to 14:00'],['Wed','08:00 to 14:00'],['Thu','08:00 to 14:00'],['Fri','08:00 to 18:00'],['Sat','08:00 to 14:00'],['Sun','09:00 to 13:00']];
 const ticks=Array.from({length:24},(_,i)=>{const a=i/24*Math.PI*2-Math.PI/2,r1=i%6?92:86;return `<line x1="${(100+Math.cos(a)*r1).toFixed(1)}" y1="${(100+Math.sin(a)*r1).toFixed(1)}" x2="${(100+Math.cos(a)*97).toFixed(1)}" y2="${(100+Math.sin(a)*97).toFixed(1)}"/>`}).join('');
 const nums=[0,6,12,18].map(h=>{const a=h/24*Math.PI*2-Math.PI/2;return `<text x="${(100+Math.cos(a)*74).toFixed(1)}" y="${(100+Math.sin(a)*74+3).toFixed(1)}">${String(h).padStart(2,'0')}</text>`}).join('');
 return `<div class="hd">
<section class="hd-pre"><p class="hd-k">${esc(n)}, a neighbourhood bakery</p><h3>Bread worth<br>getting up for.</h3><p class="hd-p">Sourdough from five in the morning, pastries out at eight. When the trays are empty we close the door.</p><p class="hd-scroll">Keep scrolling</p></section>
<footer class="hd-foot">
 <div class="hd-dial"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="hd-face" cx="100" cy="100" r="98"/><g class="hd-ticks">${ticks}</g><g class="hd-nums">${nums}</g><circle class="hd-track" cx="100" cy="100" r="62"/><circle class="hd-arc" cx="100" cy="100" r="62" pathLength="100"/><line class="hd-hand" x1="100" y1="100" x2="100" y2="22"/><circle class="hd-pin" cx="100" cy="100" r="4"/></svg>
  <span class="hd-mid"><b class="hd-state">Open now</b><small class="hd-left">closes at 14:00</small></span></div>
 <div class="hd-side"><small>Opening hours</small><h4>Come by while it's warm.</h4><ul class="hd-week">${W.map(([d,h])=>`<li data-d="${d}"><span>${d}</span><span>${h}</span></li>`).join('')}</ul><p class="hd-note">Closed 25 and 26 December · Calle del Horno 4 · hola@${s}.es</p></div>
 <div class="hd-legal"><span>© 2026 ${esc(n)}</span><span><a>Order a cake</a><a>Instagram</a><a>Privacy</a></span></div>
</footer></div>`},
 wire(root,vp,c){const foot=q(root,'.hd-foot'),arc=q(root,'.hd-arc'),hand=q(root,'.hd-hand'),st=q(root,'.hd-state'),left=q(root,'.hd-left');
  const now=new Date(),dn=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][now.getDay()],hours:Record<string,[number,number]|null>={Mon:null,Tue:[8,14],Wed:[8,14],Thu:[8,14],Fri:[8,18],Sat:[8,14],Sun:[9,13]};
  const today=hours[dn],h=now.getHours()+now.getMinutes()/60;
  root.querySelector(`[data-d="${dn}"]`)?.classList.add('hd-today');
  const [a,b]=today??[0,0];arc.style.setProperty('--a0',String(a/24*100));arc.style.setProperty('--len',String((b-a)/24*100));
  hand.style.transform=`rotate(${h/24*360}deg)`;
  if(!today){st.textContent='Closed today';left.textContent='open tomorrow from 08:00'}
  else if(h<a){st.textContent='Opens at '+String(a).padStart(2,'0')+':00';left.textContent=`in ${Math.ceil((a-h)*60)} min`}
  else if(h<b){st.textContent='Open now';const mm=Math.round((b-h)*60);left.textContent=`closes in ${Math.floor(mm/60)} h ${mm%60} min`}
  else{st.textContent='Closed for today';left.textContent='back tomorrow morning'}
  return{start:()=>Math.max(0,c.top(foot)-c.H()*.6),update(){root.style.setProperty('--p',(reducedMotion()?1:ease(c.end(foot.offsetHeight*.8))).toFixed(3))}}}
},
{id:'neon',title:'Neon sign',brand:'Lúa',who:'a late-night bar',tags:['On scroll','Hover'],
 desc:'Your name as a neon sign on a brick wall. As people reach the bottom it stutters on, tube by tube, with the glow spilling onto the wall, and a little OPEN sign hums beside it. Point at it and it flickers.',
 hint:'Scroll to the bottom, then point at the sign.',
 pals:[{n:'Pink',v:{'--neon':'#ff4fa8','--neon2':'#56f0ff','--wall':'#2a1416'}},{n:'Amber',v:{'--neon':'#ffb347','--neon2':'#ff5a3c','--wall':'#1d1612'}},{n:'Ice',v:{'--neon':'#7cf7ff','--neon2':'#b38cff','--wall':'#111827'}}],
 sw:p=>[p['--wall'],p['--neon'],p['--neon2']],
 build:(n,s)=>`<div class="ne">
<section class="ne-pre"><p class="ne-k">${esc(n)}, cocktails till late</p><h3>Small bar,<br>long nights.</h3><p class="ne-p">Twelve stools, a record player and a menu that changes with the season. Walk-ins only after ten.</p><p class="ne-scroll">Keep scrolling</p></section>
<footer class="ne-foot">
 <div class="ne-wall"><p class="ne-sign" aria-label="${esc(n)}">${[...n].map((ch,i)=>`<span style="--i:${i}">${ch===' '?'&nbsp;':esc(ch)}</span>`).join('')}</p><p class="ne-open"><span>OPEN</span></p><p class="ne-sub">Thursday to Sunday · 19:00 till 2</p></div>
 <div class="ne-row"><span>Rúa da Raíña 7</span><span><a>Menu</a><a>Private hire</a><a>hola@${s}.bar</a><a>Instagram</a></span></div>
 <div class="ne-legal"><span>© 2026 ${esc(n)} · Please drink responsibly</span><span><a>Privacy</a></span></div>
</footer></div>`,
 wire(root,vp,c,mode){const foot=q(root,'.ne-foot'),sign=q(root,'.ne-sign');
  if(mode==='live')sign.addEventListener('pointerenter',()=>{root.classList.remove('ne-flick');void root.offsetWidth;root.classList.add('ne-flick')});
  return{start:()=>Math.max(0,c.top(foot)-c.H()*.6),update(){const p=reducedMotion()?1:c.end(foot.offsetHeight*.7);root.classList.toggle('ne-on',p>.55)},
   auto(t){if(t>1500&&t<1600){root.classList.remove('ne-flick');void root.offsetWidth;root.classList.add('ne-flick')}}}}
},
{id:'marquee',title:'Big marquee',brand:'Norte',who:'an architecture studio',tags:['On scroll','Speeds up'],
 desc:'One line, huge, running across the bottom of the page: an invitation to get in touch. It drifts on its own, speeds up and changes direction with your scroll, and pauses when you point at it, with the email big enough to tap.',
 hint:'Scroll up and down at the bottom and watch the line react.',
 pals:[{n:'Ink',v:{'--bg':'#eeeae3','--ink':'#1d1b18','--foot':'#1d1b18','--fink':'#eeeae3','--acc':'#e9c46a'}},{n:'Clay',v:{'--bg':'#f3ebe3','--ink':'#2b1b12','--foot':'#b4532c','--fink':'#fff6ee','--acc':'#2b1b12'}},{n:'Lime',v:{'--bg':'#f1f3ea','--ink':'#141a12','--foot':'#d7f26b','--fink':'#141a12','--acc':'#141a12'}}],
 sw:p=>[p['--foot'],p['--fink'],p['--acc']],
 build:(n,s)=>{const line=`Let's make something good <i>✺</i> Tell us about the building <i>✺</i> `;
 return `<div class="mq">
<section class="mq-pre"><p class="mq-k">${esc(n)}, architecture and interiors</p><h3>Old buildings,<br>new lives.</h3><p class="mq-p">We work with what's there: stone, timber and the odd surprise in the walls.</p><p class="mq-scroll">Keep scrolling</p></section>
<footer class="mq-foot">
 <div class="mq-band" aria-hidden="true"><div class="mq-track"><span>${line}</span><span>${line}</span><span>${line}</span></div></div>
 <a class="mq-mail">hola@${s}.studio <b>→</b></a>
 <div class="mq-cols">${cols([['Studio',['Projects','Approach','People']],['Visit',['Rúa do Vilar 3','Galicia, Spain','By appointment']],['Elsewhere',['Instagram','LinkedIn','Journal']]])}</div>
 <div class="mq-legal"><span>© 2026 ${esc(n)} Arquitectura</span><span><a>Privacy</a></span></div>
</footer></div>`},
 wire(root,vp,c,mode){const foot=q(root,'.mq-foot'),track=q(root,'.mq-track'),band=q(root,'.mq-band');let x=0,v=0,last=vp.scrollTop,hover=false,raf=0,lt=0;
  if(mode==='live'){band.addEventListener('pointerenter',()=>hover=true);band.addEventListener('pointerleave',()=>hover=false)}
  const tick=(now:number)=>{if(!root.isConnected)return;const dt=Math.min(50,now-(lt||now));lt=now;const d=vp.scrollTop-last;last=vp.scrollTop;v+=(d*2.2-v)*0.08;const base=reducedMotion()||hover?0:0.06;x-=(base+v*0.02)*dt;const w=track.scrollWidth/3;if(w){x=((x%w)-w)%w}track.style.transform=`translateX(${x.toFixed(1)}px)`;raf=requestAnimationFrame(tick)};
  raf=requestAnimationFrame(tick);
  return{start:()=>Math.max(0,c.top(foot)-c.H()*.6),update(){root.style.setProperty('--p',(reducedMotion()?1:ease(c.end(foot.offsetHeight*.8))).toFixed(3))}}}
},
{id:'corkboard',title:'Corkboard',brand:'Casa Lume',who:'a farmhouse stay',tags:['On scroll','Pin a note'],
 desc:'The footer is the corkboard by the door, covered in notes guests left: proof that reads like people, not ratings. The notes swing in as you arrive, lift when you point at them, and you can pin your own.',
 hint:'Scroll to the bottom, then write a note and pin it.',
 pals:[{n:'Cork',v:{'--bg':'#f3ece0','--ink':'#2c2620','--cork':'#b88a5a','--acc':'#c0533a'}},{n:'Dark cork',v:{'--bg':'#efe8dd','--ink':'#241d16','--cork':'#7d5a3a','--acc':'#e9c46a'}},{n:'Felt',v:{'--bg':'#eef0ea','--ink':'#1f261f','--cork':'#4f6b55','--acc':'#f2c14e'}}],
 sw:p=>[p['--cork'],p['--bg'],p['--acc']],
 build:(n,s)=>{const notes=[['Best sleep we\'ve had in years. The bread!','Ana & Tom, London','#fff7b8',-4],['The kids still talk about the hens.','The Vidal family','#ffd6e0',3],['Came for 2 nights, stayed 5.','Pieter, Utrecht','#d8f0ff',-2],['The walk to the river at sunset ♥','Lucía','#e3f7d4',5],['Thank you for the umbrella!','Mark','#fff7b8',-6]];
 return `<div class="cb">
<section class="cb-pre"><p class="cb-k">${esc(n)}, a farmhouse stay</p><h3>Four rooms, one old<br>stone house.</h3><p class="cb-p">Linen sheets, breakfast from the garden, and a board by the door full of notes.</p><p class="cb-scroll">Keep scrolling</p></section>
<footer class="cb-foot">
 <div class="cb-board">${notes.map(([t,w,col,r],i)=>`<div class="cb-note" style="--r:${r}deg;--c:${col};--i:${i}"><i class="cb-pin"></i><p>${t}</p><small>${w}</small></div>`).join('')}
  <form class="cb-form"><b>Stayed with us?</b><input maxlength="60" placeholder="Leave a note…" aria-label="Your note"><button type="submit">Pin it</button></form></div>
 <div class="cb-row"><span>${esc(n)} · Galicia, Spain · hola@${s}.es</span><span><a>Rooms</a><a>Book</a><a>Instagram</a></span></div>
</footer></div>`},
 wire(root,vp,c,mode){const foot=q(root,'.cb-foot'),form=q(root,'.cb-form'),input=q(root,'.cb-form input') as HTMLInputElement,board=q(root,'.cb-board');let added:HTMLElement|null=null;
  const pin=(text:string)=>{if(!text.trim())return;const d=document.createElement('div');d.className='cb-note cb-new';d.style.setProperty('--r',((Math.random()*8-4)|0)+'deg');d.style.setProperty('--c','#fff7b8');d.innerHTML=`<i class="cb-pin"></i><p></p><small>You, just now</small>`;(d.querySelector('p') as HTMLElement).textContent=text;board.insertBefore(d,form);input.value='';added=d};
  if(mode==='live')form.addEventListener('submit',e=>{e.preventDefault();pin(input.value)});else form.addEventListener('submit',e=>e.preventDefault());
  return{start:()=>Math.max(0,c.top(foot)-c.H()*.65),update(){root.style.setProperty('--p',(reducedMotion()?1:c.end(foot.offsetHeight*.8)).toFixed(3))},
   auto(t){if(t<0){if(added){added.remove();added=null}input.value='';return}const msg='Lovely place, see you in May!';if(!added){const k=Math.max(0,Math.min(msg.length,Math.floor((t-200)/45)));input.value=msg.slice(0,k);if(t>1700)pin(msg)}}}}
},
{id:'finder',title:'Find-anything footer',brand:'Area Longa',who:'a seaside campsite',tags:['Type to find','Sitemap'],
 desc:'Every page of a busy site in one footer, with a box on top: type what you came for and the links that match light up while the rest fade back. Ask for parking or the dog and it points to where that lives, even when the page is called something else.',
 hint:'Scroll to the bottom and type parking, dog or bread.',
 pals:[{n:'Pine',v:{'--bg':'#f3efe4','--ink':'#1f2a22','--foot':'#20382b','--fink':'#f3efe4','--acc':'#f2b84b'}},{n:'Sea',v:{'--bg':'#eef3f4','--ink':'#14262d','--foot':'#16394a','--fink':'#eef6f7','--acc':'#ff8a5c'}},{n:'Sand',v:{'--bg':'#f6f0e4','--ink':'#2a2118','--foot':'#efe2c8','--fink':'#2a2118','--acc':'#c2502c'}}],
 sw:p=>[p['--foot'],p['--acc'],p['--bg']],
 build:(n,s)=>{const C:[string,string[]][]=[['Stay',['Pitches','Bungalows','Glamping tents','Prices and dates','Groups']],['On site',['Pool','Shop and bakery','Restaurant','Laundry','Kids club']],['Getting here',['Directions','By bus','From the airport','Arriving late']],['Help',['Check-in times','Pets welcome','Accessibility','Cancellations','Lost property']],['Us',['Our story','Reviews','Jobs','Contact']]];
 return `<div class="fd">
<section class="fd-pre"><p class="fd-k">${esc(n)}, a campsite by the sea</p><h3>Pine trees, a long beach<br>and bread at eight.</h3><p class="fd-p">Pitches, bungalows and tents a short walk from the sand. Open April to October.</p><p class="fd-scroll">Keep scrolling</p></section>
<footer class="fd-foot">
 <div class="fd-top"><h4>Looking for something?</h4><label class="fd-box"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg><input type="search" placeholder="Try parking, dog or wifi" aria-label="Find in this site" autocomplete="off"><button type="button" class="fd-clear" aria-label="Clear">×</button></label><p class="fd-say" role="status" aria-live="polite"></p><p class="fd-pop">People often ask about ${['parking','dogs','bread','wifi'].map(w=>`<button type="button" data-q="${w}">${w}</button>`).join('')}</p></div>
 <nav class="fd-cols" aria-label="Every page">${C.map(([h,l])=>`<div class="fd-col"><h5>${h}</h5><ul>${l.map(x=>`<li><a data-t="${x}">${x}</a></li>`).join('')}</ul></div>`).join('')}</nav>
 <div class="fd-legal"><span>© 2026 ${esc(n)} · Galicia, Spain</span><span><a>hola@${s}.es</a><a>Privacy</a></span></div>
</footer></div>`},
 wire(root,vp,c,mode){const foot=q(root,'.fd-foot'),input=q(root,'.fd-box input') as HTMLInputElement,say=q(root,'.fd-say'),clear=q(root,'.fd-clear');
  // What people type isn't always what the page is called. Each of these
  // points at the page it's filed under, with a short answer.
  const SEE:[string[],string,string][]=[[['park','car'],'Directions','Free parking by reception, one car per pitch.'],[['dog','pet','cat'],'Pets welcome','Dogs welcome on pitches and in two bungalows.'],[['wifi','wi-fi','internet'],'Shop and bakery','Free wifi around the shop, the laundry and the bar.'],[['bread','croissant','breakfast'],'Shop and bakery','Fresh bread from eight, order the night before.'],[['swim','pool'],'Pool','Heated pool, June to September, 10:00 to 20:00.'],[['price','cost','how much','€'],'Prices and dates','From €24 a night for a pitch.'],[['refund','cancel'],'Cancellations','Free to cancel up to 14 days before.'],[['wheelchair','access','step'],'Accessibility','Two bungalows with step-free showers.'],[['late','night','arriv'],'Arriving late','Arriving after 22:00? Your key is in the box by the gate.'],[['train','bus','taxi'],'By bus','The bus from Santiago stops at the gate.'],[['wash','dryer'],'Laundry','Washers and dryers by block B, tokens at the shop.'],[['work','job'],'Jobs','Summer jobs are posted in March.']];
  const links=[...root.querySelectorAll<HTMLElement>('.fd-cols a')];
  const run=()=>{const w=input.value.toLowerCase().trim();root.classList.toggle('fd-on',!!w);let hits=0;const see=w.length>1?SEE.find(([k])=>k.some(x=>w.includes(x)||(w.length>2&&x.startsWith(w)))):undefined;
   links.forEach(a=>{const t=(a.dataset.t||'').toLowerCase(),m=!!w&&(t.includes(w)||(see&&a.dataset.t===see[1]));a.classList.toggle('fd-hit',!!m);a.classList.toggle('fd-also',!!(m&&see&&a.dataset.t===see[1]&&!t.includes(w)));if(m)hits++});
   root.querySelectorAll<HTMLElement>('.fd-col').forEach(col=>col.classList.toggle('fd-has',!!col.querySelector('.fd-hit')));
   if(!w)say.textContent='';else if(see)say.innerHTML=`<b>${see[2]}</b> <span>Filed under <em>${see[1]}</em>.</span>`;else if(hits)say.textContent=hits===1?'One page matches.':hits+' pages match.';else say.innerHTML='Nothing called that. <a>Ask us on WhatsApp</a> and we\'ll answer today.'};
  if(mode==='live'){input.addEventListener('input',run);clear.addEventListener('click',()=>{input.value='';run();input.focus()});root.querySelectorAll<HTMLElement>('.fd-pop button').forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.q||'';run()}))}
  return{start:()=>Math.max(0,c.top(foot)-c.H()*.55),update(){root.style.setProperty('--p',(reducedMotion()?1:ease(c.end(foot.offsetHeight*.8))).toFixed(3))},
   auto(t){if(t<0){input.value='';run();return}const msg='parking';const k=Math.max(0,Math.min(msg.length,Math.floor((t-300)/90)));if(input.value!==msg.slice(0,k)){input.value=msg.slice(0,k);run()}}}}
}
];
