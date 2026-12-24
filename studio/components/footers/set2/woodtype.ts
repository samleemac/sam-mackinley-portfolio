// The name in wooden type on the bed of a hand press. The sheet is hinged
// along the top of the bed, so the letters lie the way a printer sets them:
// left to right and upside down. Fold the sheet over and it reads properly.

import "@fontsource/league-gothic/latin-400.css";
import { clamp, esc, q, reducedMotion, type Ctx, type FooterDemo, type Mode, type Wired } from "../engine";
import { at, css, density, fitCanvas, loadFont, mix, rgb, rng, still, ticker } from "./kit";

type Block = {
  ch: string;
  el: HTMLDivElement;
  w: number;
  row: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hx: number;
  hy: number;
  a: number;
  turn: number;
  lift: number;
  ink: number;
  face: number;
};

const part = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const soft = (t: number) => t * t * (3 - 2 * t);

function wire(root: HTMLElement, vp: HTMLElement, c: Ctx, mode: Mode): Partial<Wired> {
  still(root);
  const foot = q(root, ".foot");
  const press = q(root, ".press");
  const bed = q(root, ".bed");
  const stone = q(root, ".stone");
  const sheet = q(root, ".sheet");
  const print = root.querySelector(".print") as HTMLCanvasElement;
  const ghost = q(root, ".back");
  const pile = q(root, ".pile");
  const roller = q(root, ".roller");
  const lever = q(root, ".lever");
  const arm = q(root, ".arm");
  const name = (root.dataset.name ?? "").toUpperCase();
  const calm = reducedMotion();
  const ink = rgb(root, "--ink");
  const faces = [".f1", ".f2", ".f3"].map((s) => getComputedStyle(q(root, s)).fontFamily);

  let blocks: Block[] = [];
  let tall = 100;
  let rowsAt: number[] = [];
  let ready = false;
  let pull = 0;
  let vel = 0;
  let hand: number | null = null;
  let auto = 0;
  let printed = false;
  let blank = true;
  let last = "";
  let runs = 0;
  let begun = false;
  let grab: { b: Block; dx: number; dy: number; moved: number; px: number } | null = null;

  const faceOf = (i: number, ch: string) => (/[^A-Z0-9]/.test(ch) ? 0 : [0, 1, 2, 0, 2, 1, 0][i % 7]);

  /** One glyph, stretched to fill its block the way cut letters did. */
  const glyph = (g: CanvasRenderingContext2D, b: Block, h: number, w: number) => {
    if (b.ch === " ") return;
    g.font = `400 200px ${faces[b.face]}`;
    g.textAlign = "left";
    g.textBaseline = "alphabetic";
    const m = g.measureText(b.ch);
    const gw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight || 1;
    const gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || 1;
    const small = gh < 90;
    const H = h * 0.84;
    const W = w - h * 0.1;
    const sy = small ? H / 170 : H / gh;
    const sx = Math.min(W / gw, sy * 1.35);
    g.save();
    g.scale(sx, sy);
    g.fillText(b.ch, -gw / 2 + m.actualBoundingBoxLeft, small ? 60 : gh / 2 - m.actualBoundingBoxDescent);
    g.restore();
  };
  const wide = (ch: string, face: number) => {
    if (ch === " ") return 0.3;
    const g = scratch.getContext("2d") as CanvasRenderingContext2D;
    g.font = `400 200px ${faces[face]}`;
    const m = g.measureText(ch);
    const gw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const gh = Math.max(90, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
    return clamp((gw / gh) * 0.84 + 0.1, 0.24, 1.15);
  };
  const scratch = document.createElement("canvas");

  /** Paints a block: maple, stained by years of ink, with the letter standing proud. */
  const carve = (b: Block, i: number) => {
    const k = density(mode, 2);
    const pad = 0;
    for (const wet of [0, 1]) {
      const cv = b.el.children[wet] as HTMLCanvasElement;
      cv.width = Math.round((b.w + pad) * k);
      cv.height = Math.round(tall * k);
      const g = cv.getContext("2d") as CanvasRenderingContext2D;
      const r = rng(i * 97 + b.ch.charCodeAt(0) * 7 + 5);
      g.setTransform(k, 0, 0, k, 0, 0);
      const W = b.w;
      const H = tall;
      const tone = 0.86 + r() * 0.24;
      const wood = [0.66 * tone, 0.43 * tone, 0.24 * tone] as [number, number, number];
      if (!wet) {
        g.fillStyle = css(mix(wood, ink, 0.18));
        g.fillRect(0, 0, W, H);
        for (let n = 0; n < H * 0.9; n++) {
          g.fillStyle = r() > 0.5 ? `rgb(40 20 8 / ${0.05 + r() * 0.16})` : `rgb(255 220 170 / ${0.03 + r() * 0.1})`;
          g.fillRect(r() * W * 0.4 - 6, r() * H, W * (0.4 + r()), 0.5 + r() * 1.3);
        }
        // Routed-away ground, blotched with old colours.
        for (let n = 0; n < 9; n++) {
          g.fillStyle = css(n % 3 ? mix(ink, [0, 0, 0], 0.5) : [0.05, 0.05, 0.08], 0.05 + r() * 0.1);
          g.beginPath();
          g.ellipse(r() * W, r() * H, W * (0.1 + r() * 0.35), H * (0.05 + r() * 0.2), r() * 3, 0, 7);
          g.fill();
        }
        const e = g.createLinearGradient(0, 0, W, H);
        e.addColorStop(0, "rgb(255 235 200 / .28)");
        e.addColorStop(0.5, "rgb(0 0 0 / 0)");
        e.addColorStop(1, "rgb(20 8 0 / .4)");
        g.strokeStyle = e;
        g.lineWidth = 3;
        g.strokeRect(1, 1, W - 2, H - 2);
      }
      if (b.ch === " ") continue;
      g.save();
      g.translate(W / 2, H / 2);
      const s = H / 100;
      const draw = (dx: number, dy: number, fill: string | CanvasGradient, blur = 0) => {
        g.save();
        g.translate(dx, dy);
        g.scale(1, -1);
        g.filter = blur ? `blur(${blur * k}px)` : "none";
        g.fillStyle = fill;
        glyph(g, b, H, W);
        g.restore();
      };
      if (!wet) {
        draw(2.6 * s, 4.2 * s, "rgb(15 6 0 / .55)", 2 * s);
        for (let d = 3; d > 0; d--) draw(d * 0.5 * s, d * 0.85 * s, `rgb(${70 - d * 8} ${40 - d * 6} ${20 - d * 3})`);
        draw(-0.7 * s, -0.8 * s, "rgb(255 236 205 / .85)");
        draw(0, 0, css(mix([0.8, 0.6, 0.4], ink, 0.46)));
      } else {
        draw(-0.6 * s, -0.7 * s, css(mix(ink, [1, 1, 1], 0.62)));
        draw(0, 0, css(mix(ink, [0, 0, 0], 0.08)));
        g.globalCompositeOperation = "source-atop";
        const shine = g.createLinearGradient(-W / 2, -H / 2, W / 2, H / 2);
        shine.addColorStop(0, "rgb(255 255 255 / .34)");
        shine.addColorStop(0.32, "rgb(255 255 255 / .02)");
        shine.addColorStop(0.55, "rgb(255 255 255 / .14)");
        shine.addColorStop(0.6, "rgb(255 255 255 / 0)");
        g.fillStyle = shine;
        g.fillRect(-W / 2, -H / 2, W, H);
      }
      // Grain shows through the face too: this is what prints.
      g.globalCompositeOperation = "source-atop";
      for (let n = 0; n < H * 0.5; n++) {
        g.fillStyle = `rgb(20 8 0 / ${r() * 0.12})`;
        g.fillRect(-W / 2, -H / 2 + r() * H, W, 0.6 + r());
      }
      g.restore();
    }
  };

  const lay = () => {
    const W = stone.clientWidth;
    const H = stone.clientHeight;
    const chars = [...name];
    const ways: number[][] = [[chars.length]];
    chars.forEach((ch, i) => ch === " " && ways.push([i + 1, chars.length]));
    // A long single word on a narrow bed is broken where a printer would, late.
    if (W < 520 && chars.length > 9 && ways.length === 1) ways.push([Math.ceil(chars.length / 2), chars.length]);
    let best = { h: 0, room: 0, cut: ways[0] };
    for (const cut of ways) {
      let from = 0;
      let need = 0;
      for (const to of cut) {
        const list = chars.slice(from, to);
        const last1 = list.length - 1;
        need = Math.max(need, list.reduce((a, ch, i) => a + (ch === " " && i === last1 && cut.length > 1 ? 0 : wide(ch, faceOf(from + i, ch))), 0));
        from = to;
      }
      const h = Math.min((W * 0.985) / need, (H * 0.97) / cut.length);
      if (h > best.h * 1.12) best = { h, room: (H * 0.97) / cut.length, cut };
    }
    // Spare depth goes into taller, narrower letters rather than a gap.
    const wideAt = best.h;
    tall = Math.floor(Math.min(best.room, best.h * 1.42));
    rowsAt = best.cut.map((_, i) => H - (best.cut.length - i) * tall - (H - best.cut.length * tall) * 0.5);
    // Rows run bottom to top on the bed: folding turns them over with the sheet.
    rowsAt.reverse();
    stone.querySelectorAll(".b").forEach((e) => e.remove());
    blocks = [];
    let from = 0;
    best.cut.forEach((to, row) => {
      chars.slice(from, to).forEach((ch, j) => {
        if (ch === " " && best.cut.length > 1 && from + j === to - 1) return;
        const el = document.createElement("div");
        el.className = "b";
        el.innerHTML = "<canvas></canvas><canvas></canvas>";
        const face = faceOf(from + j, ch);
        const b: Block = { ch, el, face, w: Math.floor(wide(ch, face) * wideAt), row, x: 0, y: 0, vx: 0, vy: 0, hx: 0, hy: 0, a: 0, turn: 0, lift: 0, ink: 0.0 };
        el.style.width = `${b.w}px`;
        el.style.height = `${tall}px`;
        stone.append(el);
        carve(b, from + j);
        blocks.push(b);
        handle(b);
      });
      from = to;
    });
    seat();
    for (const b of blocks) {
      b.x = b.hx;
      b.y = b.hy;
    }
    place();
  };

  /** Where every block belongs, given the order they're in. */
  const seat = () => {
    const W = stone.clientWidth;
    rowsAt.forEach((y, row) => {
      const list = blocks.filter((b) => b.row === row);
      let x = (W - list.reduce((a, b) => a + b.w, 0)) / 2;
      for (const b of list) {
        b.hx = x;
        b.hy = y;
        x += b.w;
      }
    });
  };
  const place = () => {
    for (const b of blocks) {
      const tilt = clamp(b.vx * 0.012, -9, 9);
      b.el.style.transform = `translate(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px) rotate(${(b.a + tilt * b.lift).toFixed(2)}deg) scale(${(1 + b.lift * 0.08).toFixed(3)})`;
      b.el.style.zIndex = b.lift > 0.05 ? "5" : "";
      b.el.style.boxShadow = b.lift > 0.02 ? `0 ${20 * b.lift}px ${26 * b.lift}px rgb(0 0 0 / ${0.45 * b.lift})` : "";
      (b.el.children[1] as HTMLElement).style.opacity = b.ink.toFixed(2);
    }
  };

  const handle = (b: Block) => {
    b.el.addEventListener("pointerdown", (e) => {
      if (pull > 0.05) return;
      const p = at(stone, e);
      grab = { b, dx: b.x - p.x, dy: b.y - p.y, moved: 0, px: p.x };
      b.el.setPointerCapture(e.pointerId);
      loop.wake();
    });
    b.el.addEventListener("pointermove", (e) => {
      if (!grab || grab.b !== b) return;
      const p = at(stone, e);
      grab.moved += Math.abs(p.x - grab.px);
      grab.px = p.x;
      b.vx = (p.x + grab.dx - b.x) * 60;
      b.x = p.x + grab.dx;
      b.y = p.y + grab.dy;
      // Whichever gap the middle of it is over, the others shuffle to open.
      const cx = b.x + b.w / 2;
      const cy = b.y + tall / 2;
      let row = 0;
      rowsAt.forEach((y, i) => {
        if (Math.abs(y + tall / 2 - cy) < Math.abs(rowsAt[row] + tall / 2 - cy)) row = i;
      });
      b.row = row;
      const rest = blocks.filter((o) => o !== b);
      const idx = rest.findIndex((o) => o.row > row || (o.row === row && o.hx + o.w / 2 > cx));
      rest.splice(idx < 0 ? rest.length : idx, 0, b);
      blocks = rest;
      seat();
      loop.wake();
    });
    const drop = (e: PointerEvent) => {
      if (!grab || grab.b !== b) return;
      if (grab.moved < 6 && e.type === "pointerup") b.turn = b.turn ? 0 : 180;
      grab = null;
      loop.wake();
    };
    b.el.addEventListener("pointerup", drop);
    b.el.addEventListener("pointercancel", drop);
  };

  // Ink that didn't take: grain, dust and a plate that isn't quite level.
  const worn = (() => {
    const t = document.createElement("canvas");
    t.width = t.height = 512;
    const g = t.getContext("2d") as CanvasRenderingContext2D;
    const r = rng(42);
    for (let i = 0; i < 1300; i++) {
      g.fillStyle = `rgb(0 0 0 / ${r() * r() * 0.5})`;
      g.fillRect(r() * 512 - 60, r() * 512, 30 + r() * 190, 0.5 + r() * 1.1);
    }
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = `rgb(0 0 0 / ${r() * 0.6})`;
      g.fillRect(r() * 512, r() * 512, 0.9, 0.9);
    }
    for (let i = 0; i < 1100; i++) {
      g.fillStyle = `rgb(0 0 0 / ${0.25 + r() * 0.75})`;
      const s = r() ** 9 * 3 + 0.4;
      g.beginPath();
      g.arc(r() * 512, r() * 512, s, 0, 7);
      g.fill();
    }
    return t;
  })();

  const impress = () => {
    const k = density(mode, 2);
    fitCanvas(print, k, sheet);
    const g = print.getContext("2d") as CanvasRenderingContext2D;
    const H = sheet.clientHeight;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, print.width, print.height);
    runs++;
    const r = rng(runs * 131 + 9);
    const offX = stone.offsetLeft;
    const offY = stone.offsetTop;
    for (const b of blocks) {
      if (b.ch === " ") continue;
      const one = document.createElement("canvas");
      const p = 10;
      one.width = Math.ceil((b.w + p * 2) * k);
      one.height = Math.ceil((tall + p * 2) * k);
      const o = one.getContext("2d") as CanvasRenderingContext2D;
      o.setTransform(k, 0, 0, k, (b.w / 2 + p) * k, (tall / 2 + p) * k);
      if (b.turn) o.rotate(Math.PI);
      const press1 = 0.8 + r() * 0.2;
      o.fillStyle = css(ink, press1);
      glyph(o, b, tall, b.w);
      // Ink squeezes to the edge of a letter and starves its middle.
      o.globalCompositeOperation = "destination-out";
      o.globalAlpha = 0.75 + r() * 0.25;
      o.setTransform(k * 0.8, 0, 0, k * 0.8, 0, 0);
      const ox = r() * 200;
      const oy = r() * 200;
      for (let x = -ox; x < one.width; x += 512) for (let y = -oy; y < one.height; y += 512) o.drawImage(worn, x, y);
      const x = offX + b.hx + b.w / 2 + (r() - 0.5) * 2.4;
      const y = H - (offY + b.hy + tall / 2) + (r() - 0.5) * 3;
      g.setTransform(k, 0, 0, k, x * k, y * k);
      g.rotate((r() - 0.5) * 0.014);
      g.drawImage(one, -b.w / 2 - p, -tall / 2 - p, b.w + p * 2, tall + p * 2);
    }
    for (const b of blocks) b.ink = 0.28;
    last = blocks.map((b) => b.ch + b.turn).join("");
    printed = true;
    blank = false;
    root.classList.remove("blank");
    ghost.classList.add("inked");
  };

  const fresh = () => {
    // The old print goes on the pile, a little crooked, and a clean one goes on.
    if (last && !calm) {
      const old = document.createElement("canvas");
      old.width = print.width;
      old.height = print.height;
      old.getContext("2d")?.drawImage(print, 0, 0);
      const s = document.createElement("div");
      const r = rng(runs * 17 + 3);
      s.append(old);
      const to = `translate(${(r() * 14 - 4).toFixed(1)}px, ${(-r() * 10 - 5).toFixed(1)}px) rotate(${(r() * 5 - 2.5).toFixed(2)}deg)`;
      pile.append(s);
      s.style.transform = to;
      s.animate([{ transform: "none" }, { transform: "translate(0,-46px) rotate(-1deg)", offset: 0.45 }, { transform: to }], { duration: 480, easing: "cubic-bezier(.3,.7,.2,1)" });
      while (pile.children.length > 3) pile.firstElementChild?.remove();
    }
    blank = true;
    printed = false;
    root.classList.add("blank");
    ghost.classList.remove("inked");
  };

  const pose = () => {
    const fold = soft(part(pull, 0.44, 0.86));
    const squeeze = part(pull, 0.88, 1);
    const roll = part(pull, 0.02, 0.42);
    sheet.style.transform = fold > 0 ? `rotateX(${(-179.4 * fold).toFixed(2)}deg)` : "";
    sheet.style.setProperty("--dim", (Math.sin(fold * Math.PI) * 0.32).toFixed(3));
    const W = bed.clientWidth;
    roller.style.transform = `translateX(${(-130 + roll * (W + 220)).toFixed(1)}px)`;
    roller.style.setProperty("--spin", `${(roll * W).toFixed(0)}px`);
    press.style.transform = squeeze > 0 ? `scale(${(1 - squeeze * 0.008).toFixed(4)})` : "";
    arm.style.transform = `rotate(${(-38 + pull * 84).toFixed(2)}deg)`;
    if (vel >= 0 && roll > 0 && roll < 1) {
      const edge = -130 + roll * (W + 220) + 28 - stone.offsetLeft;
      for (const b of blocks) if (b.hx + b.w * 0.5 < edge) b.ink = Math.max(b.ink, clamp((edge - b.hx) / b.w));
    } else if (vel > 0 && roll >= 1) for (const b of blocks) b.ink = 1;
  };

  const loop = ticker(root, press, mode, (dt) => {
    if (!ready) return false;
    let moving = false;
    const goal = hand ?? (auto === 1 ? 1.06 : 0);
    const before = pull;
    if (hand !== null) {
      pull += (goal - pull) * Math.min(1, dt * 16);
      vel = pull - before;
    } else if (auto === 1) {
      // On its own it goes at a printer's pace: steady, then leaning on it.
      const speed = pull < 0.42 ? 0.62 : pull < 0.86 ? 0.95 : 0.6;
      pull = Math.min(1, pull + speed * dt);
      vel = 1;
    } else {
      vel = -1;
      pull = Math.max(0, pull - (pull > 0.8 ? 1.3 : 1.05) * dt);
    }
    if (pull > 0.04 && before <= 0.04 && !blank && vel > 0) fresh();
    if (pull >= 0.985 && !printed) {
      impress();
      auto = 0;
      if (mode === "live" && hand !== null) navigator.vibrate?.(18);
    }
    if (pull <= 0.001 && blank && last && hand === null && auto === 0) {
      // Let go too soon: nothing was pressed, so the last proof goes back on.
      blank = false;
      root.classList.remove("blank");
      pile.lastElementChild?.remove();
      printed = true;
    }
    if (pull !== before || hand !== null || auto) moving = true;
    pose();
    for (const b of blocks) {
      const held = grab?.b === b;
      b.lift += ((held ? 1 : 0) - b.lift) * Math.min(1, dt * 14);
      if (!held) {
        for (const [p, v, h] of [["x", "vx", "hx"], ["y", "vy", "hy"]] as const) {
          b[v] += ((b[h] - b[p]) * 420 - b[v] * 30) * dt;
          b[p] += b[v] * dt;
        }
      } else b.vx *= Math.exp(-dt * 10);
      b.a += (b.turn - b.a) * Math.min(1, dt * 13);
      if (held || Math.abs(b.hx - b.x) + Math.abs(b.hy - b.y) + Math.abs(b.vx) * 0.05 + Math.abs(b.turn - b.a) + b.lift > 0.2) moving = true;
    }
    place();
    return moving;
  }, 0.034);

  const go = () => {
    if (pull > 0.02 || !ready) return;
    if (calm) {
      impress();
      place();
      return;
    }
    auto = 1;
    loop.wake();
  };
  const shuffle = () => {
    const bare = (t: string) => t.replace(/ /g, "");
    const mixed = bare(blocks.map((b) => b.ch).join("")) !== bare(name);
    if (mixed || blocks.some((b) => b.turn)) {
      // Back to how it was spelt, by finding each letter in turn.
      const pool = [...blocks];
      const out: Block[] = [];
      for (const ch of [...name]) {
        const i = pool.findIndex((b) => b.ch === ch);
        if (i >= 0) out.push(pool.splice(i, 1)[0]);
      }
      blocks = [...out, ...pool];
      blocks.forEach((b) => (b.turn = 0));
    } else {
      for (let i = blocks.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [blocks[i], blocks[j]] = [blocks[j], blocks[i]];
      }
      blocks.forEach((b, i) => {
        if (i % 4 === 1) b.turn = 180;
        b.vy = -500 - Math.random() * 500;
      });
    }
    // Rows keep their lengths, so nothing runs off the bed.
    const count = rowsAt.map((_, r) => blocks.filter((b) => b.row === r).length);
    let n = 0;
    count.forEach((len, r) => {
      for (let i = 0; i < len; i++) blocks[n++].row = r;
    });
    seat();
    if (calm) blocks.forEach((b) => Object.assign(b, { x: b.hx, y: b.hy, a: b.turn, vx: 0, vy: 0 }));
    place();
    loop.wake();
  };

  let start = { y: 0, moved: 0 };
  lever.addEventListener("pointerdown", (e) => {
    start = { y: at(press, e).y, moved: 0 };
    if (calm) return;
    hand = pull;
    auto = 0;
    lever.setPointerCapture(e.pointerId);
    loop.wake();
  });
  lever.addEventListener("pointermove", (e) => {
    if (hand === null) return;
    const d = at(press, e).y - start.y;
    start.moved = Math.max(start.moved, Math.abs(d));
    hand = clamp(d / (bed.clientHeight * 0.62), 0, 1.03);
  });
  const release = () => {
    hand = null;
    loop.wake();
  };
  lever.addEventListener("pointerup", release);
  lever.addEventListener("pointercancel", release);
  // A click is a pull too, unless you've just done it by hand.
  lever.addEventListener("click", () => start.moved < 6 && go());
  q(root, ".mess").addEventListener("click", shuffle);

  Promise.all(faces.map((f) => loadFont(f, name))).then(() => {
    if (!root.isConnected) return;
    ready = true;
    lay();
    if (calm) impress();
    pose();
    place();
    update();
    loop.wake();
  });

  const update = () => {
    loop.poke();
    const p = c.end(foot.offsetHeight * 0.8);
    if (ready && p > 0.62 && !begun) {
      begun = true;
      if (!last) go();
    } else if (p <= 0.02 && begun && mode === "preview") {
      begun = false;
      last = "";
      pull = 0;
      auto = 0;
      blank = true;
      printed = false;
      root.classList.add("blank");
      pile.replaceChildren();
      for (const b of blocks) b.ink = 0;
      pose();
      place();
    }
  };
  let was = "";
  return {
    start: () => Math.max(0, c.top(foot) - c.H() * 0.7),
    fit() {
      const size = `${stone.clientWidth}x${stone.clientHeight}`;
      if (!ready || size === was) return;
      was = size;
      const had = !!last;
      lay();
      pile.replaceChildren();
      if (had) impress();
      pose();
      place();
    },
    update,
    stop: () => loop.stop(),
  };
}

export const woodtype: FooterDemo = {
  id: "woodtype",
  title: "Wood type",
  brand: "Caixa Alta",
  who: "a letterpress workshop",
  tags: ["Pull the lever", "Move the letters", "Prints for real"],
  desc: "Your name, set in worn wooden letters on the bed of a hand press. Pull the lever and it's inked, pressed and peeled off as a proper print, patchy in the right places, with the details people need on it. Swap the letters round first and that's what you get.",
  hint: "Drag the lever down, then try moving the letters.",
  pals: [
    { n: "Vermilion", v: { "--ink": "#c92c16", "--paper": "#f1eee6", "--wall": "#1f4b43", "--iron": "#16302c", "--say": "#f1eee6", "--stone": "#0f2320" } },
    { n: "Mustard", v: { "--ink": "#1c2f86", "--paper": "#fdf7e6", "--wall": "#e3a71f", "--iron": "#31302c", "--say": "#1d1a12", "--stone": "#22211e" } },
    { n: "Blotter", v: { "--ink": "#191717", "--paper": "#ffffff", "--wall": "#ef9fa6", "--iron": "#a3303f", "--say": "#2b0d12", "--stone": "#5e1520" } },
  ],
  sw: (p) => [p["--wall"], p["--ink"], p["--paper"]],
  build: (n, s) => `<div class="wood blank" data-name="${esc(n)}">
<i class="f1" hidden></i><i class="f2" hidden></i><i class="f3" hidden></i>
<section class="pre"><h3>Come for a morning. Leave with inky hands and fifty posters.</h3><p>${esc(n)} keeps four hand presses and nineteen cases of wooden type in working order, mostly by using them.</p></section>
<footer class="foot">
 <div class="press">
  <div class="top"><div class="pile" aria-hidden="true"></div>
   <div class="sheet"><div class="face"><canvas class="print" role="img" aria-label="${esc(n)}, printed from wooden type"></canvas>
    <div class="set"><p>Open Tuesday to Saturday<br>10 until 6, or until the ink's dry</p><p>Rúa da Imprenta 9<br><a href="#">600 555 093</a></p><p><a href="#">hola@${s}.es</a><br><a href="#">Instagram</a></p><a class="btn" href="#" data-demo>Book a Saturday, €45</a></div></div>
    <div class="back" aria-hidden="true"></div></div></div>
  <div class="bed"><div class="slugs" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="stone" aria-hidden="true"></div><div class="roller" aria-hidden="true"><i></i></div></div>
  <button class="lever" type="button" aria-label="Pull the lever and print it"><span class="arm"><i></i></span><span class="hub"></span></button>
 </div>
 <div class="base"><p class="more"><a href="#">600 555 093</a><a href="#">hola@${s}.es</a></p><span>© 2026 ${esc(n)}</span><button class="mess" type="button">Jumble the letters</button><span><a href="#">Workshops</a><a href="#">Shop</a><a href="#">Privacy</a></span></div>
</footer></div>`,
  css: `
.wood{background:var(--wall);color:var(--say);font-family:var(--fx-courier),"Courier Prime",monospace;letter-spacing:-.02em;--gut:max(64px,9cqw);
 & .f1{font-family:var(--fx-bowlby),"Bowlby One",sans-serif}& .f2{font-family:"League Gothic",Impact,sans-serif}& .f3{font-family:var(--fx-ultra),Ultra,serif}
 & a:focus-visible,& button:focus-visible{outline:3px solid currentColor;outline-offset:3px}
 & .pre{display:grid;grid-template-columns:2.2fr 1fr;align-items:end;gap:28px 5cqw;min-height:calc(var(--h)*.8);padding:4cqw 3.4cqw;background:var(--paper);color:var(--ink)}
 & .pre h3{font:400 clamp(48px,9.2cqw,150px)/.86 "League Gothic",Impact,sans-serif;letter-spacing:-.012em;text-transform:uppercase}
 & .pre p{font-size:clamp(16px,1.35cqw,20px);line-height:1.4}
 & .foot{height:max(660px,var(--h));display:flex;flex-direction:column;padding:max(14px,1.5cqw) max(14px,2.4cqw) 0;overflow:hidden}
 & .press{position:relative;flex:1;min-height:0;display:grid;grid-template-rows:1fr 1fr;perspective:max(1100px,120cqw);perspective-origin:50% 50%}
 & .top,& .bed{position:relative;margin-right:var(--gut)}
 & .top{z-index:3;transform-style:preserve-3d;pointer-events:none}
 & .top::before{content:"";position:absolute;inset:0;background:color-mix(in srgb,var(--iron) 82%,var(--wall));box-shadow:inset 0 0 0 max(6px,.7cqw) color-mix(in srgb,var(--iron),#000 22%)}
 & .sheet{position:absolute;inset:0;transform-origin:50% 100%;transform-style:preserve-3d;will-change:transform}
 & .face,& .back{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:var(--paper);box-shadow:0 1px 0 rgb(255 255 255/.5) inset,0 3px 10px rgb(0 0 0/.24);pointer-events:auto}
 & .face::after,& .back::after{content:"";position:absolute;inset:0;background:#000;opacity:var(--dim,0);pointer-events:none}
 & .back{transform:rotateX(180deg);background:color-mix(in srgb,var(--paper) 94%,#8a7a5a)}
 & .pile div{position:absolute;inset:0;background:color-mix(in srgb,var(--paper) 95%,#000);box-shadow:0 2px 8px rgb(0 0 0/.22)}
 & .pile canvas,& .print{position:absolute;inset:0;width:100%;height:100%}
 & .pile canvas{opacity:.5}
 & .set{position:absolute;inset:auto max(12px,1.6cqw) max(10px,1.2cqw);display:grid;grid-template-columns:1.4fr .8fr auto auto;align-items:end;gap:8px 2.4cqw;color:var(--ink);font-size:clamp(14px,1.2cqw,18px);line-height:1.3;font-weight:700}
 & .set a{text-decoration:underline;text-underline-offset:.18em}
 & .set .btn{display:grid;place-items:center;min-height:50px;padding:4px 1em 0;background:var(--ink);color:var(--paper);text-decoration:none;font:400 clamp(21px,2cqw,32px)/1 "League Gothic",Impact,sans-serif;letter-spacing:.01em;text-transform:uppercase}
 &.blank .print,&.blank .set{visibility:hidden}
 & .bed{margin-top:4px;background:linear-gradient(170deg,color-mix(in srgb,var(--iron),#fff 14%),var(--iron) 30%,color-mix(in srgb,var(--iron),#000 25%));box-shadow:0 10px 24px rgb(0 0 0/.35),inset 0 2px 0 rgb(255 255 255/.18);overflow:clip;overflow-clip-margin:80px}
 & .stone{position:absolute;inset:31% max(10px,1.2cqw) max(8px,1cqw);background:var(--stone);box-shadow:inset 0 4px 12px rgb(0 0 0/.6),0 1px 0 rgb(255 255 255/.14)}
 & .slugs{position:absolute;inset:max(8px,.9cqw) max(12px,1.6cqw) 73%;display:grid;grid-template-columns:1.5fr 1fr 1fr 1fr;gap:2.4cqw}
 & .slugs i{background:repeating-linear-gradient(90deg,rgb(255 255 255/.34) 0 2px,transparent 2px 5px,rgb(0 0 0/.35) 5px 6px,rgb(255 255 255/.2) 6px 9px,transparent 9px 13px),linear-gradient(#a9adb0,#6c7174);-webkit-mask:linear-gradient(#000 0 44%,transparent 44% 54%,#000 54%);mask:linear-gradient(#000 0 44%,transparent 44% 54%,#000 54%);opacity:.75}
 & .b{position:absolute;left:0;top:0;cursor:grab;touch-action:none;will-change:transform}
 & .b:active{cursor:grabbing}
 & .b canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
 & .roller{position:absolute;left:0;top:-7px;bottom:-7px;width:58px;z-index:6;pointer-events:none;transform:translateX(-130px);border-radius:8px;background:linear-gradient(90deg,color-mix(in srgb,var(--ink),#000 62%),var(--ink) 26%,color-mix(in srgb,var(--ink),#fff 46%) 38%,var(--ink) 52%,color-mix(in srgb,var(--ink),#000 66%));box-shadow:12px 10px 20px rgb(0 0 0/.5)}
 & .roller::before,& .roller::after{content:"";position:absolute;left:18px;right:18px;height:12px;background:linear-gradient(90deg,#555,#ddd 45%,#444)}
 & .roller::before{top:-11px}& .roller::after{bottom:-11px}
 & .lever{position:absolute;right:0;bottom:0;width:calc(var(--gut) - 6px);height:62%;padding:0;border:0;background:none;color:inherit;cursor:grab;touch-action:none;-webkit-tap-highlight-color:transparent;z-index:2}
 & .lever:active{cursor:grabbing}
 & .hub{position:absolute;left:50%;top:62%;width:max(44px,4.4cqw);aspect-ratio:1;border-radius:50%;translate:-50% -50%;background:radial-gradient(circle at 36% 30%,#f2f2ee 0 6%,#8d928f 22%,#4a4f4d 62%,#232725);box-shadow:0 6px 12px rgb(0 0 0/.4)}
 & .arm{position:absolute;left:50%;top:62%;width:max(12px,1.1cqw);height:92%;margin-left:calc(max(12px,1.1cqw)/-2);margin-top:calc(-92%*0);transform-origin:50% 0;rotate:180deg;border-radius:9px;background:linear-gradient(90deg,#3c413f,#d9dbd7 42%,#7f8582 60%,#2f3432);box-shadow:0 0 10px rgb(0 0 0/.25)}
 & .arm{height:calc(var(--h)*.24);transform:rotate(-38deg)}
 & .arm i{position:absolute;left:50%;bottom:-4px;width:max(34px,3.6cqw);aspect-ratio:1;translate:-50% 40%;border-radius:50%;background:radial-gradient(circle at 60% 70%,color-mix(in srgb,var(--ink),#fff 60%) 0 8%,var(--ink) 34%,color-mix(in srgb,var(--ink),#000 60%))}
 & .base{position:relative;z-index:4;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px 20px;min-height:58px;font-size:14px}
 & .base>:last-child{text-align:right}
 & .more{display:none}
 & .base a{display:inline-block;padding:10px 0;margin-left:20px}
 & .mess{min-height:44px;padding:0 6px;border:0;background:none;color:inherit;font:inherit;font-size:16px;font-weight:700;text-decoration:underline;text-underline-offset:.25em;cursor:pointer}
 @container (max-width:720px){
  & .pre{grid-template-columns:1fr;min-height:0;padding:30px 16px}
  & .foot{height:max(690px,var(--h))}
  & .set{grid-template-columns:1fr;gap:6px;inset:auto 10px 10px;font-size:14px;line-height:1.2}
  & .set p{display:none}
  & .set p:first-child{display:block}
  & .set .btn{min-height:46px;font-size:24px}
  & .stone{inset:35% 6px 6px}
  & .slugs{inset:7px 10px 68%}
  & .base{grid-template-columns:1fr auto;gap:0 14px;padding:6px 0 10px}
  & .base .more{display:flex;justify-content:space-between;grid-column:1/-1;font-size:15px;font-weight:700}
  & .base .more a{margin:0}
  & .base>span:nth-child(2){grid-row:3;grid-column:1/-1}
  & .mess{justify-self:start;padding:0;font-size:15px}
  & .base a{margin-left:12px;display:inline-flex;align-items:center;min-height:44px;padding-top:0;padding-bottom:0}
  & .base>:last-child a:last-child{display:none}
 }
}`,
  wire,
};
