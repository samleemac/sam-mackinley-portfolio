// The name on real cloth: a grid of points on threads, pulled about by
// gravity, wind and whoever has hold of it, then lit and drawn in WebGL.

import { clamp, esc, q, reducedMotion, type Ctx, type FooterDemo, type Mode, type Wired } from "../engine";
import { at, css, density, fitCanvas, loadFont, rgb, rng, still, thrift, ticker } from "./kit";
import { forget, hasGL, shade, type Mesh } from "./gl";

const VERT = `
in vec3 p; in vec3 n; in vec2 t; out vec2 uv; out vec3 nn; out vec3 pp; uniform vec2 box; uniform float eye;
void main(){ uv=t; nn=n; pp=p; float w=(eye-p.z)/eye; vec2 c=p.xy/box*2.-1.; vec2 mid=vec2(.1,0.);
  gl_Position=vec4(((c-mid)/w+mid)*vec2(1.,-1.)*w,-p.z/eye*w,w); }`;
const FRAG = `
in vec2 uv; in vec3 nn; in vec3 pp; out vec4 o;
uniform sampler2D art; uniform vec2 size; uniform vec3 sun, air; uniform float flip;
void main(){
  vec3 n=normalize(nn); float s=gl_FrontFacing==(flip>0.)?1.:-1.; n*=n.z<0.?-1.:1.;
  vec3 c=texture(art,vec2(uv.x,1.-uv.y)).rgb;
  // Threads: too fine to see as lines, but they break up the light.
  vec2 w=uv*size*1.15; float weave=sin(w.x*3.14159)*sin(w.y*3.14159);
  vec3 L=normalize(vec3(.62,-.58,.66));
  float d=dot(n,L);
  float lit=smoothstep(-.25,1.,d);
  float thru=pow(clamp(1.-abs(n.z),0.,1.),1.5)*.35+max(0.,-d)*.5;
  vec3 warm=mix(air,sun,lit);
  vec3 k=c*warm*(.34+.92*lit)+c*c*thru*sun*.5;
  float sheen=pow(max(0.,dot(reflect(vec3(0.,0.,-1.),n),L)),9.);
  k+=sun*sheen*.10;
  k*=1.+weave*.035;
  k*=mix(1.,.80,smoothstep(.55,.0,abs(n.z)));
  o=vec4(k,1.);
}`;

const SAYS: [number, string][] = [
  [9, "Good for learning."],
  [15, "Good for sailing."],
  [22, "Good for showing off."],
  [99, "Good for staying in."],
];

function wire(root: HTMLElement, vp: HTMLElement, c: Ctx, mode: Mode): Partial<Wired> {
  still(root);
  const foot = q(root, ".foot");
  const air = q(root, ".air");
  const slot = q(root, ".slot");
  const pole = q(root, ".pole");
  const cv = root.querySelector("canvas") as HTMLCanvasElement;
  const knots = q(root, ".knots");
  const says = q(root, ".says");
  const boat = q(root, ".boat");
  const name = root.dataset.name ?? "";
  const calm = reducedMotion();
  const art = document.createElement("canvas");
  const field = rgb(root, "--field");
  const print = rgb(root, "--print");
  const band = rgb(root, "--band");
  const glow = rgb(root, "--sun");
  const shadeSky = rgb(root, "--shade");
  let NX = 34;
  let NY = 20;
  let pos = new Float32Array(0);
  let old = new Float32Array(0);
  let mesh: Mesh = { pos, norm: pos, uv: pos, index: new Uint16Array(0) };
  let fw = 600;
  let fh = 350;
  let W = 1;
  let H = 1;
  let k = 1;
  let wind = 12;
  let gust = 0;
  let hoist = 0;
  let to = 0;
  let last = vp.scrollTop;
  let t = 3.7;
  let spare = 0;
  let held: { i: number; x: number; y: number } | null = null;
  let hover = false;
  let sail = 0.62;
  let shown = "";
  const EYE = 1900;

  const paintArt = (family: string) => {
    // About as many pixels as it'll be shown at, or small flags shimmer.
    const res = clamp(Math.round(fw * density(mode, 2) * 1.15), 480, 2000);
    art.width = res;
    art.height = Math.round((fh * res) / fw);
    const g = art.getContext("2d") as CanvasRenderingContext2D;
    const A = 1400;
    const B = (fh * 1400) / fw;
    g.setTransform(res / A, 0, 0, res / A, 0, 0);
    g.fillStyle = css(field);
    g.fillRect(0, 0, A, B);
    // A hoist band with a disc on it, like a proper house flag.
    const b = B * 0.2;
    g.fillStyle = css(band);
    g.fillRect(0, 0, b, B);
    g.fillStyle = css(field);
    for (const y of [0.2, 0.5, 0.8]) {
      g.beginPath();
      g.arc(b / 2, B * y, b * 0.22, 0, 7);
      g.fill();
    }
    const words = name.split(" ").filter(Boolean);
    const ways = [[name]];
    for (let i = 1; i < words.length; i++) ways.push([words.slice(0, i).join(" "), words.slice(i).join(" ")]);
    let best = { z: 0, lines: ways[0] };
    const room = A - b - A * 0.1;
    for (const lines of ways) {
      g.font = `400 100px ${family}`;
      const w = Math.max(...lines.map((l) => g.measureText(l).width));
      const z = Math.min((room * 100) / w, (B * 0.82) / lines.length / 0.98, B * 0.62);
      if (z > best.z * 1.1) best = { z, lines };
    }
    g.font = `400 ${best.z}px ${family}`;
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    g.fillStyle = css(print);
    best.lines.forEach((l, i) => g.fillText(l, b + (A - b) / 2, B / 2 + best.z * (0.36 + (i - (best.lines.length - 1) / 2) * 0.98)));
    // Hems, seams and a little sun bleaching on the fly end.
    const f = g.createLinearGradient(0, 0, A, 0);
    f.addColorStop(0.7, "rgb(255 255 255 / 0)");
    f.addColorStop(1, "rgb(255 255 255 / .12)");
    g.fillStyle = f;
    g.fillRect(0, 0, A, B);
    g.strokeStyle = "rgb(0 0 0 / .16)";
    g.lineWidth = 2.5;
    g.strokeRect(13, 13, A - 26, B - 26);
    g.setLineDash([9, 6]);
    g.strokeStyle = "rgb(255 255 255 / .4)";
    g.lineWidth = 2;
    for (const o of [8, 19]) g.strokeRect(o, o, A - o * 2, B - o * 2);
    g.beginPath();
    g.moveTo(b, 0);
    g.lineTo(b, B);
    g.stroke();
    const r = rng(5);
    g.setLineDash([]);
    for (let i = 0; i < 500; i++) {
      g.fillStyle = `rgb(${r() > 0.5 ? "255 255 255" : "0 0 0"} / ${r() * 0.035})`;
      if (i % 2) g.fillRect(0, r() * B, A, 1 + r() * 2);
      else g.fillRect(r() * A, 0, 1 + r() * 2, B);
    }
  };

  const mast = () => pole.offsetLeft + pole.offsetWidth;
  const rise = () => slot.offsetTop + (1 - hoist) * (H - slot.offsetTop - fh * 0.24);

  const weave = () => {
    NX = W < 700 ? 26 : 34;
    NY = W < 700 ? 17 : 20;
    const n = NX * NY;
    pos = new Float32Array(n * 3);
    old = new Float32Array(n * 3);
    const uv = new Float32Array(n * 2);
    const x0 = mast();
    const y0 = rise();
    for (let j = 0; j < NY; j++) {
      for (let i = 0; i < NX; i++) {
        const o = j * NX + i;
        const u = i / (NX - 1);
        pos[o * 3] = x0 + u * fw * 0.97;
        pos[o * 3 + 1] = y0 + (j / (NY - 1)) * fh + u * u * fh * 0.05;
        pos[o * 3 + 2] = Math.sin(u * 7 + j * 0.06) * fw * 0.035 * u;
        uv[o * 2] = u;
        uv[o * 2 + 1] = j / (NY - 1);
      }
    }
    old.set(pos);
    const idx: number[] = [];
    for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
      const o = j * NX + i;
      idx.push(o, o + 1, o + NX, o + 1, o + NX + 1, o + NX);
    }
    mesh = { pos, norm: new Float32Array(n * 3), uv, index: Uint16Array.from(idx) };
  };

  const norms = () => {
    const n = mesh.norm;
    const p = (i: number, j: number, d: number) => pos[(clamp(j, 0, NY - 1) * NX + clamp(i, 0, NX - 1)) * 3 + d];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const ax = p(i + 1, j, 0) - p(i - 1, j, 0);
      const ay = p(i + 1, j, 1) - p(i - 1, j, 1);
      const az = p(i + 1, j, 2) - p(i - 1, j, 2);
      const bx = p(i, j + 1, 0) - p(i, j - 1, 0);
      const by = p(i, j + 1, 1) - p(i, j - 1, 1);
      const bz = p(i, j + 1, 2) - p(i, j - 1, 2);
      const x = ay * bz - az * by;
      const y = az * bx - ax * bz;
      const z = ax * by - ay * bx;
      const l = Math.hypot(x, y, z) || 1;
      const o = (j * NX + i) * 3;
      n[o] = x / l;
      n[o + 1] = y / l;
      n[o + 2] = z / l;
    }
  };

  /** One sixtieth of a second, in two halves. */
  const step = () => {
    const h = 1 / 120;
    const U = wind + gust;
    const S = fw / 600;
    const n = mesh.norm;
    const x0 = mast();
    const y0 = rise();
    const sx = (fw / (NX - 1)) * 0.995;
    const sy = fh / (NY - 1);
    const diag = Math.hypot(sx, sy);
    t += h;
    for (let j = 0; j < NY; j++) {
      for (let i = 1; i < NX; i++) {
        const o = j * NX + i;
        const a = o * 3;
        const u = i / (NX - 1);
        const vx = (pos[a] - old[a]) / h;
        const vy = (pos[a + 1] - old[a + 1]) / h;
        const vz = (pos[a + 2] - old[a + 2]) / h;
        // Eddies roll down the cloth from the pole and grow as they go.
        const y = j / NY;
        const eddy = Math.sin(u * 7.2 - t * (3.2 + U * 0.17) + y * 1.5) + 0.62 * Math.sin(u * 12.5 - t * (5.1 + U * 0.26) - y * 2.7 + 1.3) + 0.4 * Math.sin(u * 3.1 - t * 1.9 + y * 4.2);
        const wx = U * 46 * S;
        const wy = Math.sin(t * 0.8) * U * 3 * S;
        const wz = eddy * U * 15 * S * (0.25 + u);
        const f = (n[a] * (wx - vx) + n[a + 1] * (wy - vy) + n[a + 2] * (wz - vz)) * 3.4;
        const fx = n[a] * f + (wx - vx) * 0.62;
        const fy = n[a + 1] * f + (wy - vy) * 0.42 + 300 * S;
        const fz = n[a + 2] * f + (wz - vz) * 0.5;
        const drag = 0.9965;
        const px = pos[a];
        const py = pos[a + 1];
        const pz = pos[a + 2];
        pos[a] += (px - old[a]) * drag + fx * h * h;
        pos[a + 1] += (py - old[a + 1]) * drag + fy * h * h;
        pos[a + 2] += (pz - old[a + 2]) * drag + fz * h * h;
        old[a] = px;
        old[a + 1] = py;
        old[a + 2] = pz;
      }
    }
    const hold = () => {
      for (let j = 0; j < NY; j++) {
        const a = j * NX * 3;
        pos[a] = old[a] = x0;
        pos[a + 1] = old[a + 1] = y0 + (j / (NY - 1)) * fh;
        pos[a + 2] = old[a + 2] = 0;
      }
      if (!held) return;
      const gi = held.i % NX;
      const gj = Math.floor(held.i / NX);
      for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
        const i = gi + di;
        const j = gj + dj;
        if (i < 1 || i >= NX || j < 0 || j >= NY) continue;
        const e = Math.exp(-(di * di + dj * dj) * 0.7);
        const a = (j * NX + i) * 3;
        pos[a] += (held.x + di * sx * 0.7 - pos[a]) * 0.34 * e;
        pos[a + 1] += (held.y + dj * sy * 0.7 - pos[a + 1]) * 0.34 * e;
        pos[a + 2] += (36 * S * e - pos[a + 2]) * 0.2 * e;
      }
    };
    const tie = (a: number, b: number, rest: number, stiff: number, pull: boolean, push = false) => {
      a *= 3;
      b *= 3;
      const dx = pos[b] - pos[a];
      const dy = pos[b + 1] - pos[a + 1];
      const dz = pos[b + 2] - pos[a + 2];
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      if (pull && !push && d < rest) return;
      if (push && d > rest) return;
      const m = ((d - rest) / d) * 0.5 * stiff;
      pos[a] += dx * m;
      pos[a + 1] += dy * m;
      pos[a + 2] += dz * m;
      pos[b] -= dx * m;
      pos[b + 1] -= dy * m;
      pos[b + 2] -= dz * m;
    };
    for (let it = 0; it < 7; it++) {
      hold();
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const o = j * NX + i;
        if (i < NX - 1) tie(o, o + 1, sx, 1, false);
        if (j < NY - 1) tie(o, o + NX, sy, 1, false);
        if (it % 2 === 0 && i < NX - 1 && j < NY - 1) {
          tie(o, o + NX + 1, diag, 0.5, false);
          tie(o + 1, o + NX, diag, 0.5, false);
        }
        if (it === 0) {
          if (i < NX - 3) tie(o, o + 3, sx * 3, 0.26, false);
          if (j < NY - 3) tie(o, o + NX * 3, sy * 3, 0.55, false);
          // Top hem to bottom: the fly end can roll, but not fold right over.
          if (j < NY - 8) tie(o, o + NX * 8, sy * 8 * 0.86, 0.4, true, true);
        }
      }
    }
    hold();
  };

  const draw = () => {
    norms();
    const ok = hasGL() && shade(cv, [{
      key: "flag", vert: VERT, frag: FRAG, mesh,
      u: { box: [W, H], eye: EYE, size: [fw, fh], sun: glow, air: shadeSky, flip: 1 },
      tex: { art }, fresh: fresh ? ["art"] : [],
    }]);
    fresh = false;
    const g = cv.getContext("2d") as CanvasRenderingContext2D;
    if (!ok) {
      // No WebGL: the flag still flies, flat.
      g.setTransform(k, 0, 0, k, 0, 0);
      g.clearRect(0, 0, W, H);
      for (let i = 0; i < NX - 1; i++) {
        const a = i * 3;
        const w = pos[a + 3] - pos[a];
        g.drawImage(art, (i / (NX - 1)) * art.width, 0, art.width / (NX - 1), art.height, pos[a], pos[a + 1], w + 1, fh);
      }
    }
    // The halyard, and the toggles that hold the flag to it.
    g.setTransform(k, 0, 0, k, 0, 0);
    const x = mast() + 2;
    g.strokeStyle = "rgb(250 250 246 / .9)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, pole.offsetTop + 8);
    g.lineTo(x, H);
    g.stroke();
    g.fillStyle = "#fff";
    for (const j of [0, NY - 1]) {
      g.beginPath();
      g.roundRect(x - 4, pos[j * NX * 3 + 1] - 7, 8, 14, 4);
      g.fill();
    }
  };
  let fresh = true;

  const tell = (U: number) => {
    const kn = Math.round(U);
    const text = `${kn} knots.`;
    if (text !== shown) {
      shown = text;
      knots.textContent = text;
      const s = (SAYS.find(([m]) => kn < m) ?? SAYS[3])[1];
      if (says.textContent !== s) says.textContent = s;
    }
  };

  const slow = thrift(() => size());
  const loop = ticker(root, air, mode, (dt) => {
    const v = Math.abs(vp.scrollTop - last) / Math.max(dt, 0.008);
    last = vp.scrollTop;
    const kick = clamp(v / 110, 0, 24);
    gust += (kick - gust) * Math.min(1, dt * (kick > gust ? 6 : 1.1));
    wind = 12.5 + Math.sin(t * 0.31) * 2.2 + Math.sin(t * 0.83 + 1) * 1.2;
    hoist += clamp((to - hoist) * 5, -1.1, 1.1) * dt;
    spare = Math.min(spare + dt, 0.05);
    let n = 0;
    while (spare >= 1 / 120 && n++ < 6) {
      if (n % 2) norms();
      step();
      spare -= 1 / 120;
    }
    draw();
    slow.note(dt);
    tell(wind + gust);
    // The dinghy on the horizon has the same weather.
    sail = (sail + (dt * (wind + gust)) / 900) % 1.1;
    boat.style.transform = `translate(${(sail * W - 60).toFixed(1)}px, ${(Math.sin(t * 1.7) * 1.5).toFixed(1)}px) rotate(${clamp(4 + gust * 1.1 + Math.sin(t * 1.3) * 2, 0, 34).toFixed(1)}deg)`;
    return true;
  }, 0.05);

  const pick = (e: PointerEvent) => {
    const p = at(air, e);
    let best = -1;
    let d0 = (W < 700 ? 34 : 40) ** 2;
    for (let i = 0; i < NX * NY; i++) {
      if (i % NX === 0) continue;
      const w = EYE / (EYE - pos[i * 3 + 2]);
      const x = W * 0.55 + (pos[i * 3] - W * 0.55) * w;
      const y = H / 2 + (pos[i * 3 + 1] - H / 2) * w;
      const d = (x - p.x) ** 2 + (y - p.y) ** 2;
      if (d < d0) {
        d0 = d;
        best = i;
      }
    }
    return { i: best, ...p };
  };
  air.addEventListener("pointerdown", (e) => {
    if (calm || (e.target as HTMLElement).closest("a")) return;
    const p = pick(e);
    if (p.i < 0) return;
    held = p;
    air.setPointerCapture(e.pointerId);
    air.classList.add("grab");
    loop.wake();
  });
  air.addEventListener("pointermove", (e) => {
    if (held) {
      const p = at(air, e);
      // Cloth only gives so far: past that you're pulling the pole.
      const x0 = mast();
      const row = Math.floor(held.i / NX) / (NY - 1);
      const y0 = rise() + row * fh;
      const reach = ((held.i % NX) / (NX - 1)) * fw * 1.06;
      const d = Math.hypot(p.x - x0, p.y - y0) || 1;
      const f = Math.min(1, reach / d);
      held.x = x0 + (p.x - x0) * f;
      held.y = y0 + (p.y - y0) * f;
      const bend = clamp((d - reach) / 60, 0, 3);
      pole.style.transform = `rotate(${bend.toFixed(2)}deg)`;
    } else if (e.pointerType === "mouse") {
      const on = pick(e).i >= 0;
      if (on !== hover) {
        hover = on;
        air.classList.toggle("over", on);
      }
    }
  });
  const drop = () => {
    held = null;
    air.classList.remove("grab");
    pole.style.transform = "";
  };
  air.addEventListener("pointerup", drop);
  air.addEventListener("pointercancel", drop);

  let family = "";
  const size = () => {
    W = air.clientWidth;
    H = air.clientHeight;
    k = density(mode, 2) * slow.k();
    fitCanvas(cv, k, air);
    const w = slot.clientWidth;
    const h = slot.clientHeight;
    const nw = Math.min(w, h * 1.72);
    if (Math.abs(nw - fw) < 1 && pos.length) return;
    fw = nw;
    fh = nw / 1.72;
    if (calm) hoist = 1;
    weave();
    if (family) {
      paintArt(family);
      fresh = true;
    }
    if (calm) for (let i = 0; i < 150; i++) {
      norms();
      step();
    }
    loop.wake();
  };
  const face = getComputedStyle(q(root, ".f")).fontFamily;
  void loadFont(face, name).then(() => {
    if (!root.isConnected) return;
    family = face;
    if (pos.length) paintArt(family);
    fresh = true;
    loop.wake();
  });

  return {
    start: () => Math.max(0, c.top(foot) - c.H() * 0.8),
    fit: size,
    update() {
      const seen = (vp.scrollTop + c.H() - c.top(air)) / Math.min(air.offsetHeight, c.H());
      to = calm ? 1 : clamp((seen - 0.3) / 0.62);
      loop.poke();
    },
    stop() {
      loop.stop();
      forget(art);
    },
  };
}

export const flag: FooterDemo = {
  id: "flag",
  title: "Flag",
  brand: "Varadoiro",
  who: "a sailing school",
  tags: ["Real cloth", "Grab it", "Wind follows scroll"],
  desc: "Your name on a flag, run up the pole as you scroll. It's proper cloth: it snaps and rolls in the wind, and you can take hold of it, pull, and let go. Scroll faster and it blows harder, and the forecast beside the booking button keeps up.",
  hint: "Scroll to hoist it, then grab the flag and pull.",
  pals: [
    { n: "Regatta", v: { "--sky": "#7cc6f2", "--sky2": "#d3edfa", "--field": "#e2231a", "--print": "#ffffff", "--band": "#ffffff", "--sea": "#0b3a75", "--ink": "#08264f", "--btn": "#08264f", "--on": "#ffffff", "--sun": "#fffaf0", "--shade": "#b9c9e6", "--foam": "#ffffff", "--boat": "#ffffff" } },
    { n: "Signal", v: { "--sky": "#1657d9", "--sky2": "#3f86f5", "--field": "#ffd400", "--print": "#101010", "--band": "#101010", "--sea": "#07215f", "--ink": "#ffffff", "--btn": "#ffd400", "--on": "#101010", "--sun": "#fffdf0", "--shade": "#c9cde8", "--foam": "#ffffff", "--boat": "#ffffff" } },
    { n: "Fret", v: { "--sky": "#d9dcd8", "--sky2": "#eff0ec", "--field": "#1b4a43", "--print": "#ffb8a6", "--band": "#ffb8a6", "--sea": "#37514f", "--ink": "#16302c", "--btn": "#ff7a5c", "--on": "#1b0d08", "--sun": "#ffffff", "--shade": "#c3cfd2", "--foam": "#f3f1ea", "--boat": "#ff7a5c" } },
  ],
  sw: (p) => [p["--sky"], p["--field"], p["--sea"]],
  build: (n, s) => `<div class="flag" data-name="${esc(n)}"><i class="f" hidden></i>
<section class="pre"><h3>You'll be wet by ten and steering by twelve.</h3><p>${esc(n)} teaches grown adults to sail small boats. No whites, no yacht club, no shouting.</p></section>
<footer class="foot">
 <div class="air"><div class="pole" aria-hidden="true"></div><div class="slot"></div><canvas role="img" aria-label="${esc(n)}, printed on a flag"></canvas>
  <div class="tell"><h4><span class="knots">12 knots.</span> <span class="says">Good for sailing.</span></h4><a class="btn" href="#" data-demo>Book a first sail</a><p>€60 for the morning,<br>wetsuit and soup included</p></div>
 </div>
 <div class="sea"><svg class="boat" viewBox="0 0 60 60" aria-hidden="true"><path d="M8 48h42l-7 8H16z"/><path d="M29 4v42h2V4z"/><path d="M32 6c14 12 18 26 17 38H32z"/><path d="M27 14v30H12z"/></svg>
  <div class="row"><p>Slipway, Praia de Area Fría</p><p>April to October, 9 till dusk</p><p><a href="#">600 555 014</a></p><p><a href="#">ola@${s}.es</a></p><p><a href="#">Kit list</a><a href="#">Vouchers</a></p><p>© 2026 ${esc(n)}</p></div></div>
</footer></div>`,
  css: `
.flag{background:var(--sky2);color:var(--ink);font-family:var(--fx-familjen),"Familjen Grotesk",sans-serif;letter-spacing:-.02em;
 & .f{font-family:var(--fx-dela),"Dela Gothic One",sans-serif}
 & a:focus-visible{outline:3px solid currentColor;outline-offset:4px}
 & .pre{display:grid;grid-template-columns:1.9fr 1fr;align-items:end;gap:26px 5cqw;min-height:calc(var(--h)*.76);padding:max(26px,3.6cqw) max(18px,3cqw);background:var(--sea);color:var(--foam)}
 & .pre h3{font:400 clamp(38px,6.6cqw,108px)/.98 var(--fx-dela),"Dela Gothic One",sans-serif;letter-spacing:-.045em}
 & .pre p{font-size:clamp(17px,1.5cqw,22px);line-height:1.35}
 & .foot{display:flex;flex-direction:column;height:max(620px,var(--h));background:linear-gradient(var(--sky),var(--sky2) 86%)}
 & .air{position:relative;flex:1;min-height:0;touch-action:pan-y;user-select:none;-webkit-user-select:none;overflow:hidden}
 & .air.over{cursor:grab}& .air.grab{cursor:grabbing}
 & canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
 & .pole{position:absolute;left:max(18px,3cqw);top:max(14px,1.6cqw);bottom:-20px;width:max(9px,.8cqw);border-radius:6px 6px 0 0;background:linear-gradient(90deg,#b9bfc4,#fff 38%,#8d959c);transform-origin:50% 100%;transition:transform .7s cubic-bezier(.2,2.2,.4,1)}
 & .pole::before{content:"";position:absolute;left:50%;top:-6px;width:max(20px,1.7cqw);aspect-ratio:1;border-radius:50%;translate:-50% -30%;background:radial-gradient(circle at 36% 30%,#fff,var(--field) 40%,color-mix(in srgb,var(--field),#000 45%))}
 & .slot{position:absolute;left:calc(max(18px,3cqw) + max(9px,.8cqw));top:9%;width:64cqw;height:74%;pointer-events:none}
 & .tell{position:absolute;right:max(18px,3cqw);bottom:max(26px,3cqw);width:25cqw}
 & h4{font-size:clamp(28px,2.9cqw,50px);font-weight:700;line-height:.98;letter-spacing:-.05em}
 & h4 span{display:block}
 & .knots{font-variant-numeric:tabular-nums}
 & .btn{display:inline-grid;place-items:center;min-height:56px;margin:max(16px,1.6cqw) 0 12px;padding:0 1.4em;border-radius:0 12px 12px 0;background:var(--btn);color:var(--on);font-size:clamp(18px,1.45cqw,23px);font-weight:700}
 & .tell p{font-size:clamp(16px,1.2cqw,19px);line-height:1.3}
 & .sea{position:relative;background:var(--sea);color:var(--foam)}
 & .sea::before{content:"";position:absolute;left:0;right:0;bottom:100%;height:9px;background:radial-gradient(14px 10px at 50% 0,transparent 96%,var(--sea)) 0 0/28px 9px repeat-x}
 & .boat{position:absolute;left:0;bottom:calc(100% - 3px);width:max(34px,3.4cqw);fill:var(--boat);transform-origin:50% 90%;pointer-events:none}
 & .row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:2px 26px;padding:max(12px,1.3cqw) max(18px,3cqw);font-size:clamp(15px,1.15cqw,18px)}
 & .row a{display:inline-block;padding:10px 0}
 & .row a+a{margin-left:18px}
 @container (max-width:1000px){
  & .pre{grid-template-columns:1fr;min-height:0;padding:30px 18px 44px}
  & .foot{height:max(700px,var(--h))}
  & .slot{top:34px;width:calc(100cqw - 46px);height:58%}
  & .tell{left:44px;right:18px;width:auto;bottom:30px}
  & h4{font-size:32px}
  & .btn{width:100%;border-radius:0 10px 10px 0}
  & .row{display:grid;grid-template-columns:1fr auto;padding:12px 18px 14px}
  & .row a{display:inline-flex;align-items:center;min-height:44px;padding-top:0;padding-bottom:0}
  & .row p:nth-child(even){text-align:right}
 }
}`,
  wire,
};
