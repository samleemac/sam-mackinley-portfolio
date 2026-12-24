// A planetarium for a footer. The stars are where they'd be over Spain on
// the visitor's own date, and the site's links are tonight's constellations.

import { clamp, esc, q, reducedMotion, type Ctx, type FooterDemo, type Mode, type Wired } from "../engine";
import { at, css, density, fitCanvas, fitName, mix, rgb, rng, still, ticker, type RGB } from "./kit";
import { FIGURES, STARS, moon, place, rad, sidereal, sun, unit } from "./stars";

const LAT = 40.4 * rad;
const LON = -3.7;
const LINKS = ["Book a night", "What's on", "Getting here", "What to bring", "Give one away"];
const WINDS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
const MIN = 60000;

// The Milky Way: soft patches and fine dust along the plane of the galaxy,
// thickest towards its centre in Sagittarius.
const CLOUD: { v: [number, number, number]; r: number; a: number }[] = [];
const DUST: { v: [number, number, number]; m: number }[] = [];
{
  const r = rng(11);
  const pole = unit(12.857, 27.13);
  const heart = unit(17.761, -28.94);
  const side: [number, number, number] = [pole[1] * heart[2] - pole[2] * heart[1], pole[2] * heart[0] - pole[0] * heart[2], pole[0] * heart[1] - pole[1] * heart[0]];
  const on = (l: number, b: number) => [0, 1, 2].map((i) => Math.cos(b) * (Math.cos(l) * heart[i] + Math.sin(l) * side[i]) + Math.sin(b) * pole[i]) as [number, number, number];
  const g = () => (r() + r() + r() - 1.5) / 1.5;
  for (let i = 0; i < 330; i++) {
    const l = r() * Math.PI * 2;
    const near = 0.5 + 0.5 * Math.cos(l);
    CLOUD.push({ v: on(l, g() * (0.12 + 0.1 * near)), r: 0.05 + r() * 0.13, a: (0.35 + 0.65 * near) * (0.4 + r() * 0.6) });
  }
  for (let i = 0; i < 2600; i++) {
    const l = r() * Math.PI * 2;
    DUST.push({ v: i % 5 < 3 ? on(l, g() * 0.24) : on(l, Math.asin(r() * 2 - 1)), m: r() });
  }
}

function wire(root: HTMLElement, vp: HTMLElement, c: Ctx, mode: Mode): Partial<Wired> {
  still(root);
  const foot = q(root, ".foot");
  const dome = q(root, ".dome");
  const cv = root.querySelector("canvas") as HTMLCanvasElement;
  const g = cv.getContext("2d") as CanvasRenderingContext2D;
  const word = q(root, ".word");
  const wordBox = q(root, ".wordbox");
  const tags = q(root, ".tags");
  const facing = q(root, ".facing");
  const hour = q(root, ".hour");
  const slider = root.querySelector("input") as HTMLInputElement;
  const items = [...root.querySelectorAll<HTMLElement>(".find a")];
  const calm = reducedMotion();
  const chart = getComputedStyle(root).getPropertyValue("--chart").trim() === "1";
  const col = { top: rgb(root, "--top"), low: rgb(root, "--low"), glow: rgb(root, "--glow"), star: rgb(root, "--star"), line: rgb(root, "--line"), land: rgb(root, "--land") };

  // When it gets dark tonight, and when it stops. If it's dark already, now.
  const sunUp = (ms: number) => Math.asin(place(sun(ms), sidereal(ms, LON), LAT)[2]) / rad;
  const now = Math.floor(Date.now() / (10 * MIN)) * 10 * MIN;
  let dusk = now;
  let dawn = now;
  if (sunUp(now) > -9) while (sunUp(dusk) > -9 && dusk < now + 1440 * MIN) dusk += 10 * MIN;
  else while (sunUp(dusk - 10 * MIN) < -9 && dusk > now - 1440 * MIN) dusk -= 10 * MIN;
  dawn = Math.max(dusk, now);
  while (sunUp(dawn + 10 * MIN) < -9 && dawn < dusk + 1440 * MIN) dawn += 10 * MIN;
  let when = clamp(now > dusk ? now : dusk + 80 * MIN, dusk, dawn);
  slider.max = String(Math.round((dawn - dusk) / MIN));
  slider.value = String(Math.round((when - dusk) / MIN));

  let W = 1;
  let H = 1;
  let k = 1;
  let scale = 400;
  let horizon = 300;
  let az = 180 * rad;
  let spin = 0;
  let goal: number | null = null;
  let night = 0;
  let nightTo = 0;
  let hold: { x: number; moved: number; t: number } | null = null;
  let hot = -1;
  let lst = sidereal(when, LON);
  const lit = FIGURES.map(() => 0);
  const spot = STARS.map(() => ({ x: 0, y: 0, z: -1, on: false }));

  const view = (p: [number, number, number]) => {
    const f = p[0] * Math.sin(az) + p[1] * Math.cos(az);
    const r = p[0] * Math.cos(az) - p[1] * Math.sin(az);
    const m = 2 / (1 + f);
    return { x: W / 2 + r * m * scale, y: horizon - p[2] * m * scale, z: p[2], on: f > -0.45 };
  };
  const middle = (f: number) => {
    const s = FIGURES[f].stars.map((i) => place(STARS[i].v, lst, LAT));
    const e = s.reduce((a, p) => a + p[0], 0);
    const n = s.reduce((a, p) => a + p[1], 0);
    const z = s.reduce((a, p) => a + p[2], 0) / s.length;
    return { az: Math.atan2(e, n), alt: Math.asin(clamp(z, -1, 1)) / rad, low: Math.min(...s.map((p) => p[2])), high: Math.asin(Math.max(...s.map((p) => p[2]))) / rad };
  };
  const turn = (a: number, b: number) => ((((b - a) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;

  // Tonight's links: well up, bright, and spread around the sky.
  let given: number[] = [];
  const cast = () => {
    const top = 2 * Math.atan(horizon / scale / 2) / rad;
    const wanted = FIGURES.map((f, i) => {
      const m = middle(i);
      const shine = f.stars.reduce((a, s) => a + Math.max(0, 3.2 - STARS[s].mag), 0) / Math.sqrt(f.stars.length);
      return { i, m, s: m.low < 0.2 || m.high > top - 2 ? -1 : shine + (m.alt > 22 ? 0.8 : 0) };
    }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
    given = [];
    for (const gap of [34, 22, 12, 0]) {
      for (const x of wanted) {
        if (given.length >= LINKS.length) break;
        if (given.includes(x.i) || given.some((o) => Math.abs(turn(middle(o).az, x.m.az)) < gap * rad)) continue;
        given.push(x.i);
      }
    }
    tags.innerHTML = given.map((f, i) => `<a href="#" tabindex="-1"><b>${LINKS[i]}</b><small>${FIGURES[f].name}</small></a>`).join("");
    items.forEach((a, i) => {
      const small = a.querySelector("small");
      if (small) small.textContent = given[i + 1] === undefined ? "" : FIGURES[given[i + 1]].name;
    });
    [...tags.children].forEach((el, i) => {
      el.addEventListener("pointerenter", () => point(given[i]));
      el.addEventListener("pointerleave", () => point(-1));
    });
  };

  const point = (f: number) => {
    if (hot === f) return;
    hot = f;
    items.forEach((a, i) => a.classList.toggle("on", given[i + 1] === f));
    loop.wake();
  };

  const words = () => {
    const d = Math.round((((az / rad) % 360) + 360) % 360 / 45) % 8;
    const t = `Looking ${WINDS[d]}`;
    if (facing.textContent !== t) facing.textContent = t;
  };
  const clockText = () => {
    const f = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
    hour.textContent = f.format(new Date(when));
    slider.setAttribute("aria-valuetext", hour.textContent);
  };

  const hill = (a: number) => 0.022 + 0.016 * Math.sin(a * 3 + 1) + 0.011 * Math.sin(a * 7 + 2.2) + 0.004 * Math.sin(a * 23);
  const tint = (bv: number): RGB => (chart ? col.star : mix(col.star, bv < 0.3 ? [0.72, 0.82, 1] : [1, 0.72, 0.45], bv < 0.3 ? 0.4 * (0.3 - bv) * 2 : clamp((bv - 0.3) * 0.5)));

  const draw = (t: number) => {
    g.setTransform(k, 0, 0, k, 0, 0);
    const day = 1 - night;
    const sky = g.createLinearGradient(0, 0, 0, horizon);
    const lift = (x: RGB, by: number) => mix(x, col.glow, by);
    sky.addColorStop(0, css(lift(col.top, day * 0.42)));
    sky.addColorStop(0.55, css(lift(col.low, day * 0.5)));
    sky.addColorStop(0.84, css(mix(col.low, col.glow, 0.42 + day * 0.4)));
    sky.addColorStop(1, css(col.glow));
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    if (chart) {
      // A printed chart shows its working: height above the horizon and bearings.
      g.lineWidth = 0.7;
      g.strokeStyle = css(col.star, 0.24);
      for (let alt = 15; alt < 75; alt += 15) {
        g.beginPath();
        for (let a = -110; a <= 110; a += 5) {
          const b = az + a * rad;
          const p = view([Math.sin(b) * Math.cos(alt * rad), Math.cos(b) * Math.cos(alt * rad), Math.sin(alt * rad)]);
          g.lineTo(p.x, p.y);
        }
        g.stroke();
      }
      const first = Math.ceil((az / rad - 110) / 15);
      for (let n = first; n < first + 15; n++) {
        g.beginPath();
        for (let alt = 0; alt <= 75; alt += 5) {
          const b = n * 15 * rad;
          const p = view([Math.sin(b) * Math.cos(alt * rad), Math.cos(b) * Math.cos(alt * rad), Math.sin(alt * rad)]);
          g.lineTo(p.x, p.y);
        }
        g.stroke();
      }
    }

    const show = clamp(night * 1.25 - 0.25);
    if (show > 0) {
      for (const b of CLOUD) {
        const p = view(place(b.v, lst, LAT));
        if (!p.on || p.z < 0 || p.x < -90 || p.x > W + 90 || p.y < -90) continue;
        g.globalAlpha = b.a * clamp(night * 3 - 2) * (chart ? 0.2 : 0.24) * clamp(p.z * 4);
        const r = b.r * scale;
        g.drawImage(puff, p.x - r, p.y - r, r * 2, r * 2);
      }
      g.fillStyle = css(col.star);
      for (const d of DUST) {
        const p = view(place(d.v, lst, LAT));
        if (!p.on || p.z < 0.02 || p.x < 0 || p.x > W || p.y < 0) continue;
        g.globalAlpha = show * (0.16 + d.m * d.m * 0.62) * clamp(p.z * 3);
        const r = d.m > 0.93 ? 1.7 : d.m > 0.7 ? 1.25 : 0.9;
        g.fillRect(p.x, p.y, r, r);
      }
      g.globalAlpha = 1;
    }

    STARS.forEach((s, i) => (spot[i] = view(place(s.v, lst, LAT))));
    // Lines: the ones that go somewhere are always faintly there.
    g.lineCap = "round";
    FIGURES.forEach((f, i) => {
      const base = (given.includes(i) ? 1 : 0.3) * clamp(night * 2 - 1);
      const v = lit[i];
      if (base <= 0 && v < 0.01) return;
      f.lines.forEach(([a, b], n) => {
        const p = spot[a];
        const r = spot[b];
        if (!p.on || !r.on) return;
        const L = Math.hypot(r.x - p.x, r.y - p.y) || 1;
        const gap = Math.min(L * 0.3, 7);
        const ux = (r.x - p.x) / L;
        const uy = (r.y - p.y) / L;
        const run = (e: number) => {
          g.beginPath();
          g.moveTo(p.x + ux * gap, p.y + uy * gap);
          g.lineTo(p.x + ux * (gap + (L - gap * 2) * e), p.y + uy * (gap + (L - gap * 2) * e));
          g.stroke();
        };
        if (base) {
          g.strokeStyle = css(given.includes(i) ? col.line : col.star, 0.6 * base);
          g.lineWidth = 1;
          run(1);
        }
        const e = clamp(v * (1 + f.lines.length * 0.25) - n * 0.25);
        if (e > 0) {
          g.strokeStyle = css(col.line);
          g.lineWidth = 2;
          run(e);
        }
      });
    });

    const limit = -2 + night * 7.5;
    STARS.forEach((s, i) => {
      const p = spot[i];
      if (!p.on || p.z < 0.01 || p.x < -20 || p.x > W + 20 || p.y < -20) return;
      const seen = clamp((limit - s.mag) * 0.9);
      if (seen <= 0) return;
      const low = clamp(0.35 + p.z * 2.4);
      const blink = calm || chart ? 1 : 1 - (0.1 + 0.28 * (1 - clamp(p.z * 2.2))) * (0.5 + 0.5 * Math.sin(t * (5 + (i % 7)) + i * 2.4) * Math.sin(t * 2.3 + i));
      const r = (0.75 + Math.pow(Math.max(0, 4.7 - s.mag), 1.18) * (chart ? 0.62 : 0.42)) * Math.min(1.25, scale / 420);
      const ink = tint(s.bv);
      g.globalAlpha = seen * low * blink;
      if (!chart && s.mag < 2.6) {
        const R = r * 8.5;
        g.globalAlpha *= 0.7;
        g.drawImage(halo, p.x - R, p.y - R, R * 2, R * 2);
        g.globalAlpha = seen * low * blink;
      }
      g.fillStyle = css(ink);
      g.beginPath();
      g.arc(p.x, p.y, r, 0, 7);
      g.fill();
      if (chart) {
        g.lineWidth = 1.5;
        g.strokeStyle = css(mix(col.low, col.glow, 0.2));
        g.stroke();
      }
    });
    g.globalAlpha = 1;

    const m = moon(when);
    const mp = view(place(m.v, lst, LAT));
    if (mp.on && mp.z > 0.02) {
      const r = Math.max(9, scale * 0.028);
      if (!chart) {
        g.globalAlpha = 0.5;
        g.drawImage(halo, mp.x - r * 6, mp.y - r * 6, r * 12, r * 12);
        g.globalAlpha = 1;
      }
      const lit1 = m.age < Math.PI ? 1 : -1;
      g.save();
      g.translate(mp.x, mp.y);
      g.fillStyle = css(mix(col.low, col.star, chart ? 0 : 0.16));
      g.beginPath();
      g.arc(0, 0, r, 0, 7);
      g.fill();
      g.fillStyle = css(chart ? col.star : mix(col.star, [1, 0.97, 0.88], 0.5));
      g.beginPath();
      g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, lit1 < 0);
      const e = Math.cos(m.age) * lit1;
      g.ellipse(0, 0, Math.abs(e) * r, r, 0, Math.PI / 2, -Math.PI / 2, e > 0 ? lit1 > 0 : lit1 < 0);
      g.fill();
      g.restore();
    }

    // Two rows of hills that turn with you, the near one the ground itself.
    for (const [h, up, c2] of [[1.9, 0.035, mix(col.land, col.glow, chart ? 0.66 : 0.34)], [1, 0, col.land]] as const) {
      g.fillStyle = css(c2);
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W + 8; x += 8) {
        const a = az + 2 * Math.atan((x - W / 2) / scale / 2);
        g.lineTo(x, horizon - (hill(a * h + h) * h + up) * scale * 0.9);
      }
      g.lineTo(W, H);
      g.fill();
    }

    // Names follow their stars, but never cover each other or the horizon.
    const roof = wordBox.offsetTop - 8;
    [...tags.children].forEach((node, i) => {
      const el = node as HTMLElement;
      const f = FIGURES[given[i]];
      let x0 = 1e9;
      let x1 = -1e9;
      let y1 = -1e9;
      let y0 = 1e9;
      let ok = true;
      for (const s of f.stars) {
        const p = spot[s];
        ok = ok && p.on;
        x0 = Math.min(x0, p.x);
        x1 = Math.max(x1, p.x);
        y1 = Math.max(y1, p.y);
        y0 = Math.min(y0, p.y);
      }
      const mid = (x0 + x1) / 2;
      const w = el.offsetWidth;
      const h2 = el.offsetHeight;
      ok = ok && mid > w * 0.42 && mid < W - w * 0.42;
      const y = y1 + 10 + h2 < roof ? y1 + 10 : y0 - h2 - 8 > 0 ? y0 - h2 - 8 : roof - h2;
      const out = ok ? clamp(night * 3 - 2) : 0;
      el.style.opacity = String(out);
      el.style.pointerEvents = out > 0.5 ? "" : "none";
      el.style.transform = `translate(${(clamp(mid - w / 2, 6, W - w - 6)).toFixed(1)}px, ${y.toFixed(1)}px)`;
      el.classList.toggle("on", hot === given[i]);
    });
  };

  // Soft round sprites, drawn once: a gradient per star per frame is slow.
  const blob = (stops: [number, number][], tone: RGB) => {
    const s = document.createElement("canvas");
    s.width = s.height = 64;
    const x = s.getContext("2d") as CanvasRenderingContext2D;
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    stops.forEach(([o, a]) => gr.addColorStop(o, css(tone, a)));
    x.fillStyle = gr;
    x.fillRect(0, 0, 64, 64);
    return s;
  };
  const puff = blob([[0, 0.9], [0.5, 0.35], [1, 0]], chart ? mix(col.top, [1, 1, 1], 0.9) : mix(col.star, col.low, 0.25));
  const halo = blob([[0, 0.85], [0.12, 0.42], [0.35, 0.12], [1, 0]], col.star);

  let odd = 0;
  const loop = ticker(root, dome, mode, (dt, t) => {
    night += (nightTo - night) * Math.min(1, dt * 4);
    let moving = Math.abs(nightTo - night) > 0.004;
    if (goal !== null) {
      const d = turn(az, goal);
      spin += (d * 26 - spin * 9) * dt;
      if (Math.abs(d) < 0.002 && Math.abs(spin) < 0.01) goal = null;
      moving = true;
    } else if (!hold) spin *= Math.exp(-dt * 2.6);
    if (!hold) az += spin * dt;
    if (Math.abs(spin) > 0.002 || hold) moving = true;
    lit.forEach((v, i) => {
      const to = hot === i ? 1 : 0;
      if (v === to) return;
      moving = true;
      lit[i] = to ? Math.min(1, v + dt * 1.5) : Math.max(0, v - dt * 3.2);
    });
    // Nothing but twinkling: half the frames will do.
    odd ^= 1;
    if (calm) {
      night = nightTo = 1;
      if (goal !== null) az = goal;
      goal = null;
      lit.forEach((_, i) => (lit[i] = hot === i ? 1 : 0));
    }
    if (moving || odd || calm) {
      draw(t);
      words();
    }
    return true;
  });

  const near = (x: number, y: number) => {
    let best = -1;
    let d0 = 24;
    FIGURES.forEach((f, i) => {
      const fav = given.includes(i) ? 0.7 : 1;
      f.lines.forEach(([a, b]) => {
        const p = spot[a];
        const r = spot[b];
        if (!p.on || !r.on) return;
        const L2 = (r.x - p.x) ** 2 + (r.y - p.y) ** 2 || 1;
        const u = clamp(((x - p.x) * (r.x - p.x) + (y - p.y) * (r.y - p.y)) / L2);
        const d = Math.hypot(x - p.x - u * (r.x - p.x), y - p.y - u * (r.y - p.y)) * fav;
        if (d < d0) {
          d0 = d;
          best = i;
        }
      });
    });
    return best;
  };
  cv.addEventListener("pointerdown", (e) => {
    hold = { x: at(dome, e).x, moved: 0, t: performance.now() };
    spin = 0;
    goal = null;
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener("pointermove", (e) => {
    const p = at(dome, e);
    if (!hold) {
      if (e.pointerType === "mouse") point(near(p.x, p.y));
      return;
    }
    const d = -(p.x - hold.x) / scale;
    const tNow = performance.now();
    az += d;
    spin = spin * 0.5 + (d / Math.max(0.008, (tNow - hold.t) / 1000)) * 0.5;
    hold = { x: p.x, moved: hold.moved + Math.abs(p.x - hold.x), t: tNow };
    loop.wake();
  });
  const up = (e: PointerEvent) => {
    if (!hold) return;
    if (hold.moved < 6 && e.type === "pointerup") {
      const p = at(dome, e);
      point(near(p.x, p.y));
    }
    if (performance.now() - hold.t > 90) spin = 0;
    spin = clamp(spin, -4, 4);
    hold = null;
    loop.wake();
  };
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", up);
  cv.addEventListener("pointerleave", () => !hold && point(-1));

  // The list below turns the sky to whichever one you're on.
  [q(root, ".btn"), ...items].forEach((a, i) => {
    const go = () => {
      if (given[i] === undefined) return;
      goal = middle(given[i]).az;
      point(given[i]);
    };
    a.addEventListener("pointerenter", go);
    a.addEventListener("focus", go);
    a.addEventListener("click", go);
    a.addEventListener("pointerleave", () => point(-1));
    a.addEventListener("blur", () => point(-1));
  });
  slider.addEventListener("input", () => {
    when = dusk + Number(slider.value) * MIN;
    lst = sidereal(when, LON);
    clockText();
    loop.wake();
  });
  slider.addEventListener("change", cast);

  let first = true;
  return {
    start: () => Math.max(0, c.top(foot) - c.H() * 0.8),
    fit() {
      k = density(mode, 2);
      fitCanvas(cv, k, dome);
      W = dome.clientWidth;
      H = dome.clientHeight;
      horizon = H - Math.max(16, H * 0.05);
      scale = horizon / (W < 700 ? 1.12 : 1.3);
      fitName(word, wordBox, word.dataset.name ?? "", Math.min(H * 0.32, 230), H * 0.36);
      // Stand it on the near ridge, in front of the far one.
      wordBox.style.bottom = `${Math.round(H - horizon + scale * 0.022)}px`;
      cast();
      if (first) {
        first = false;
        if (given.length) az = middle(given[0]).az + (W < 700 ? 0 : 0.35);
        clockText();
      }
      loop.wake();
    },
    update() {
      const shown = (vp.scrollTop + c.H() - c.top(dome)) / Math.min(dome.offsetHeight, c.H());
      nightTo = calm ? 1 : clamp((shown - 0.35) / 0.6);
      loop.poke();
      loop.wake();
    },
    auto(t) {
      if (t < 0) {
        if (goal !== null || hot >= 0) point(-1);
        return;
      }
      const i = Math.min(2, Math.floor(t / 900)) % Math.max(1, given.length);
      if (given[i] !== undefined && hot !== given[i]) {
        goal = middle(given[i]).az + 0.12;
        point(given[i]);
      }
    },
    stop: () => loop.stop(),
  };
}

export const sky: FooterDemo = {
  id: "sky",
  title: "Tonight's sky",
  brand: "Perseida",
  who: "stargazing nights in the hills",
  tags: ["Tonight's real sky", "Drag it round"],
  desc: "It gets dark as you scroll, and the stars that come out are the right ones: tonight's, over Spain, at the time shown. The links are constellations. Drag the sky round, point at one and its lines draw in, or move the slider and watch the night go by.",
  hint: "Scroll until it's dark, then drag the sky round.",
  pals: [
    { n: "Small hours", v: { "--top": "#050a1c", "--low": "#142248", "--glow": "#e49a63", "--star": "#f6f1e4", "--line": "#ffd98f", "--land": "#04060e", "--ink": "#f3ecdd", "--btn": "#ffd98f", "--on": "#14100a", "--page": "#f3a96b", "--pink": "#04060e", "--chart": "0" } },
    { n: "Star atlas", v: { "--top": "#bfd6e0", "--low": "#d6e5ea", "--glow": "#eef4f3", "--star": "#10295a", "--line": "#cf2f1c", "--land": "#10295a", "--ink": "#eef4f3", "--btn": "#ff6b52", "--on": "#0b1b3d", "--page": "#eef4f3", "--pink": "#10295a", "--tag": "#10295a", "--chart": "1" } },
    { n: "Red torch", v: { "--top": "#0d0203", "--low": "#4a0b0a", "--glow": "#d8401f", "--star": "#ff9c83", "--line": "#ff5a3c", "--land": "#080102", "--ink": "#ff9c83", "--btn": "#ff5a3c", "--on": "#1a0302", "--page": "#c23420", "--pink": "#1a0302", "--chart": "0" } },
  ],
  sw: (p) => [p["--top"], p["--glow"], p["--line"]],
  build: (n, s) => `<div class="sky">
<section class="pre"><h3>It gets properly dark here.</h3><p>${esc(n)} runs small stargazing nights in the hills. Blankets, a flask, and somebody who knows what they're pointing at.</p></section>
<footer class="foot">
 <div class="dome"><canvas aria-hidden="true"></canvas><div class="tags" aria-hidden="true"></div><div class="wordbox"><div class="word" data-name="${esc(n)}">${esc(n)}</div></div></div>
 <div class="land">
  <div class="time"><p><span class="facing">Looking south</span><span>tonight, <b class="hour">22:00</b></span></p><input type="range" min="0" step="5" aria-label="Time of night"></div>
  <div class="ask"><h4>Next clear night is Friday. Bring a coat.</h4><a class="btn" href="#" data-demo>Book a night, €35</a></div>
  <nav class="find" aria-label="Footer">${LINKS.slice(1).map((l) => `<a href="#"><b>${l}</b><small></small></a>`).join("")}</nav>
  <div class="who"><p>Meet at the old school, 21:30</p><p><a href="#">600 555 071</a></p><p><a href="#">hola@${s}.es</a></p><p>© 2026 ${esc(n)}</p></div>
 </div>
</footer></div>`,
  css: `
.sky{background:var(--page);color:var(--ink);font-family:var(--fx-jost),Jost,Futura,sans-serif;letter-spacing:-.005em;
 & a:focus-visible,& input:focus-visible{outline:2px solid var(--btn);outline-offset:4px}
 & .pre{display:flex;flex-direction:column;justify-content:space-between;gap:12cqw;min-height:calc(var(--h)*.82);padding:max(26px,4cqw) max(18px,3.4cqw);background:var(--page);color:var(--pink)}
 & .pre h3{font-size:clamp(50px,10.4cqw,168px);font-weight:400;line-height:.86;letter-spacing:-.05em;max-width:9ch}
 & .pre p{align-self:flex-end;max-width:36ch;font-size:clamp(17px,1.5cqw,22px);line-height:1.35}
 & .foot{display:flex;flex-direction:column;height:max(680px,var(--h));background:var(--land)}
 & .dome{position:relative;flex:1;min-height:0;overflow:hidden}
 & canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:grab}
 & canvas:active{cursor:grabbing}
 & .wordbox{position:absolute;left:3.4cqw;right:3.4cqw;bottom:0;pointer-events:none;display:flex;justify-content:center}
 & .word{flex:none;color:var(--land);font-size:100px;font-weight:600;line-height:.86;margin-bottom:-.09em;letter-spacing:-.045em;white-space:nowrap;text-align:center}
 & .tags a{position:absolute;left:0;top:0;padding:5px 8px;text-align:center;line-height:1.15;color:var(--tag,var(--ink));white-space:nowrap}
 & .tags b,& .tags small{display:block}
 & .tags b{font-size:clamp(16px,1.35cqw,20px);font-weight:500}
 & .tags small{font-size:14px;opacity:.72}
 & .tags a.on b{color:var(--line);text-decoration:underline;text-underline-offset:.22em;text-decoration-thickness:1.5px}
 & .land{position:relative;display:grid;grid-template-columns:1.25fr 1.5fr 1fr;gap:max(8px,.8cqw) 4cqw;padding:0 3.4cqw max(18px,1.7cqw)}
 & .time{grid-column:1/-1;display:flex;align-items:center;gap:22px;font-size:16px}
 & .time p{display:flex;gap:.45em;min-width:15.5em;white-space:nowrap}
 & .time b{font-weight:500;font-variant-numeric:tabular-nums}
 & input{flex:1;height:44px;margin:0;appearance:none;-webkit-appearance:none;background:linear-gradient(var(--ink),var(--ink)) 50%/100% 1px no-repeat;cursor:grab}
 & input::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;border-radius:50%;background:var(--btn);border:0;box-shadow:0 0 0 7px var(--land)}
 & input::-moz-range-thumb{width:26px;height:26px;border-radius:50%;background:var(--btn);border:0;box-shadow:0 0 0 7px var(--land)}
 & .ask h4{max-width:15ch;font-size:clamp(25px,2.5cqw,40px);font-weight:400;line-height:1.02;letter-spacing:-.03em}
 & .btn{display:inline-grid;place-items:center;min-height:50px;margin-top:18px;padding:0 24px;background:var(--btn);color:var(--on);font-size:18px;font-weight:500;letter-spacing:-.01em}
 & .find{display:grid;grid-template-columns:1fr 1fr;gap:0 2.4cqw;align-content:start}
 & .find a{display:flex;flex-direction:column;justify-content:center;min-height:62px;border-top:1px solid color-mix(in srgb,var(--ink) 30%,transparent);line-height:1.2;transition:padding .4s cubic-bezier(.2,1,.3,1)}
 & .find b{font-size:clamp(18px,1.5cqw,23px);font-weight:500;letter-spacing:-.02em}
 & .find small{font-size:14px;opacity:.75}
 & .find a.on{padding-left:14px;border-color:var(--btn)}
 & .find a.on b{color:var(--btn)}
 & .who{font-size:16px;line-height:1.3;text-align:right}
 & .who a{display:inline-block;padding:5px 0}
 & .who p:last-child{margin-top:8px;opacity:.75;font-size:14px}
 @container (max-width:720px){
  & .foot{height:auto}
  & .dome{flex:none;height:max(370px,calc(var(--h)*.74))}
  & .land{grid-template-columns:1fr;gap:18px;padding:12px 18px 22px}
  & .time{flex-direction:column;align-items:stretch;gap:0}
  & .btn{width:100%}
  & .who a{display:inline-flex;align-items:center;min-height:44px;padding-top:0;padding-bottom:0}
  & .who{display:grid;grid-template-columns:auto auto;justify-content:space-between;gap:0 16px;text-align:left}
  & .who p:first-child,& .who p:last-child{grid-column:1/-1;margin:4px 0}
 }
}`,
  wire,
};
