// A lake with the name standing in it. Everything above the waterline is
// drawn by one function in the shader, and the water calls the same function
// upside down, bent by a ripple field that's worked out here.

import { clamp, esc, q, reducedMotion, type Ctx, type FooterDemo, type Mode, type Wired } from "../engine";
import { at, css, density, fitCanvas, loadFont, rgb, still, thrift, ticker } from "./kit";
import { forget, shade } from "./gl";

const FRAG = `
in vec2 uv; out vec4 o;
uniform vec2 res; uniform float hz, t, chop, px; uniform vec4 box; uniform vec2 orb;
uniform vec3 top, mid, low, far, near, deep, type, sun; uniform float moon;
uniform sampler2D word, rip;
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float n1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); }
float fb(float x){ return n1(x)*.55+n1(x*2.1+7.)*.27+n1(x*4.3+3.)*.12+n1(x*9.1)*.06; }
float fb2(vec2 p){ return n2(p)*.5+n2(p*2.1+3.)*.28+n2(p*4.3+9.)*.15+n2(p*8.7)*.07; }
float trees(float x,float d,float h){ float i=floor(x*d),f=fract(x*d)-.5; float s=.35+.65*h1(i+d); float a=max(0.,1.-abs(f)*2.5/(.6+s*.4)); float j=floor(x*d+.5),g=fract(x*d+.5)-.5; float s2=.3+.6*h1(j+d*2.); float b=max(0.,1.-abs(g)*2.8); return max(a*s,b*s2)*h; }
// p: x in screen heights, y up from the waterline.
vec3 scene(vec2 p){
  float y=max(0.,p.y), x=p.x;
  vec3 c=mix(low,mid,smoothstep(0.,.24,y)); c=mix(c,top,smoothstep(.16,.60,y));
  vec2 s=p-orb; float r=length(s);
  c+=sun*(exp(-r*7.)*.34+exp(-r*2.2)*.16)*mix(1.,.55,moon);
  float disc=smoothstep(.0525,.0505,r); c=mix(c,sun*(moon>.5?.90+.12*fb2(s*46.):1.06),disc*mix(.86,1.,moon));
  c=mix(c,mix(top,sun,.55),smoothstep(.5,.85,fb2(vec2(x*1.3+t*.004,y*9.)))*.20*smoothstep(.05,.3,y));
  for(int i=0;i<4;i++){ float k=float(i);
    float e=.285-k*.056+(fb(x*(1.1+k*.7)+k*17.3)-.5)*(.24-k*.03);
    if(i>1) e+=trees(x+k,i==2?58.:33.,i==2?.017:.036);
    e=max(e,i==3?.012:.0);
    float m=smoothstep(-px,px,e-y);
    vec3 g=mix(far,near,pow(k/3.,1.25));
    float fog=exp(-y*(26.-k*3.))*(.94-k*.1); fog=max(fog,exp(-(y-.02)*(y-.02)*900.)*.6*fb2(vec2(x*2.+t*.012+k,k)));
    c=mix(c,mix(g,low,clamp(fog+.42-k*.14,0.,1.)),m);
  }
  vec2 w=(p-box.xy)/box.zw;
  if(w.x>0.&&w.x<1.&&w.y>=0.&&w.y<1.){ float a=texture(word,w).a; vec3 ink=type*mix(.93,1.05,w.y);
    a*=smoothstep(-.02,.04,y+.03); c=mix(c,mix(ink,low,exp(-y*46.)*.42),a); }
  return c;
}
void main(){
  float A=res.x/res.y; vec2 p=vec2(uv.x*A,uv.y-hz);
  vec3 c;
  if(p.y>=0.) c=scene(p);
  else{
    float d=-p.y/hz; vec2 g=vec2(uv.x,1.-d); vec2 e=vec2(1./256.,1./120.);
    float a=texture(rip,g+vec2(e.x,0.)).r-texture(rip,g-vec2(e.x,0.)).r;
    float b=texture(rip,g+vec2(0.,e.y)).r-texture(rip,g-vec2(0.,e.y)).r;
    // The lake's own breathing, squeezed flat towards the far shore.
    float z=1./(d+.05); vec2 q=vec2((uv.x-.5)*A*z*1.4,z*2.6);
    float w1=fb2(q*vec2(2.6,5.)+vec2(t*.10,t*.55))-.5, w2=fb2(q*vec2(7.,13.)-vec2(t*.16,t*.8))-.5;
    float amp=.0035+chop*.05;
    vec2 off=vec2(a*.42+w2*amp*.35,b*.62+(w1+w2*.4)*amp*(.4+d));
    vec2 r=vec2(p.x+off.x*(.4+d),-p.y+off.y);
    c=scene(vec2(r.x,abs(r.y)));
    float tilt=clamp(b*4.2+w1*amp*7.,-1.,1.);
    float fres=.10+.62*d*d;
    c=mix(c*vec3(.93,.95,.97),deep,clamp(fres+tilt*.30*(.3+d),0.,.93));
    c+=sun*max(0.,-a-b*1.4)*.8*(1.-d*.5);
    c+=low*pow(max(0.,1.-abs(p.y)*140.),2.)*.12;
  }
  c+=(h2(gl_FragCoord.xy)-.5)*.012;
  o=vec4(clamp(c,0.,1.),1.);
}`;

const GW = 256;
const GH = 120;

function wire(root: HTMLElement, vp: HTMLElement, c: Ctx, mode: Mode): Partial<Wired> {
  still(root);
  const foot = q(root, ".foot");
  const cv = root.querySelector("canvas") as HTMLCanvasElement;
  const slot = q(root, ".slot");
  const count = q(root, ".count");
  const calm = reducedMotion();
  const name = (root.dataset.name ?? "").toUpperCase();
  const word = document.createElement("canvas");
  const col = Object.fromEntries(["top", "mid", "low", "far", "near", "deep", "type", "sun"].map((n) => [n, rgb(root, `--${n}`)]));
  const moon = getComputedStyle(root).getPropertyValue("--moon").trim() === "1" ? 1 : 0;
  // Two heights a step apart are all a wave needs. Rows run from the far
  // shore (0) to your feet, and waves cross them slower the further out they
  // are, which is what makes a round ripple look like it's lying down.
  let now = new Float32Array(GW * GH);
  let old = new Float32Array(GW * GH);
  const rip = { w: GW, h: GH, data: new Float32Array(GW * GH) };
  let W = 1;
  let H = 1;
  let k = 1;
  let hz = 0.5;
  let box = [0, 0, 1, 1];
  let family = "";
  let freshWord = true;
  let last = vp.scrollTop;
  let chop = 0;
  let lively = 0;
  let t = 20;
  let spare = 0;
  let best = 0;
  type Stone = { x: number; d: number; vx: number; vd: number; hop: number; span: number; n: number; age: number };
  let stone: Stone | null = null;
  let drops: { x: number; y: number; vx: number; vy: number; r: number; floor: number }[] = [];
  let hold: { x: number; y: number; px: number; py: number; t: number; vx: number; vy: number; far: number } | null = null;

  const poke = (x: number, d: number, force: number, size = 1) => {
    if (d < 0.01 || d > 1) return;
    const cx = x * GW;
    const cy = d * GH;
    const aspect = W / H / hz;
    const rx = clamp(size * 6.5 * (0.25 + d), 1.7, 12);
    const ry = clamp((rx * aspect * GH * (0.16 + d * 0.62)) / GW, 0.9, 9);
    for (let j = Math.max(1, Math.floor(cy - ry * 2)); j < Math.min(GH - 1, cy + ry * 2); j++) {
      for (let i = Math.max(1, Math.floor(cx - rx * 2)); i < Math.min(GW - 1, cx + rx * 2); i++) {
        const e = ((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2;
        now[j * GW + i] -= force * Math.exp(-e * 1.6);
      }
    }
    lively = 5;
  };
  const wave = () => {
    const aspect = W / H / hz;
    const cellX = aspect / GW;
    const cellY = 1 / GH;
    for (let j = 1; j < GH - 1; j++) {
      const d = j / GH;
      const sx = ((0.10 + d) * 0.0042) / cellX;
      const sy = ((0.05 + d * d * 0.55 + d * 0.12) * 0.0042) / cellY;
      const ax = Math.min(0.24, sx * sx);
      const ay = Math.min(0.24, sy * sy);
      const damp = 0.992 - (d < 0.08 ? (0.08 - d) * 1.6 : 0);
      for (let i = 1; i < GW - 1; i++) {
        const o = j * GW + i;
        const h = now[o];
        old[o] = (h * 2 - old[o] + (now[o - 1] + now[o + 1] - 2 * h) * ax + (now[o - GW] + now[o + GW] - 2 * h) * ay) * damp;
      }
      // Let waves leave at the sides instead of bouncing back.
      old[j * GW] = old[j * GW + 1] * 0.96;
      old[j * GW + GW - 1] = old[j * GW + GW - 2] * 0.96;
    }
    for (let i = 0; i < GW; i++) old[(GH - 1) * GW + i] = old[(GH - 2) * GW + i] * 0.96;
    [now, old] = [old, now];
  };
  const spray = (x: number, d: number, f: number) => {
    const y = H * (1 - hz) + d * H * hz;
    const n = Math.round(5 + f * 9);
    for (let i = 0; i < n; i++) drops.push({ x: x * W + (Math.random() - 0.5) * 8, y, vx: (Math.random() - 0.5) * 130 * (0.4 + d), vy: -(60 + Math.random() * 240 * f) * (0.35 + d), r: (0.8 + Math.random() * 2.2) * (0.4 + d), floor: y + 2 });
  };

  const skim = (x: number, d: number, vx: number, vd: number) => {
    stone = { x, d, vx, vd, hop: 0, span: 0.3 + Math.min(0.2, Math.hypot(vx, vd) * 0.12), n: 0, age: 0 };
    count.textContent = "";
  };
  const say = (n: number, sank: boolean) => {
    const note = !sank ? "" : n <= 1 ? " Straight down." : n > best && best ? " Your best yet." : n >= 7 ? " Show-off." : "";
    best = sank ? Math.max(best, n) : best;
    count.textContent = `${n} ${n === 1 ? "skip" : "skips"}.${note}`;
  };

  const loop = ticker(root, foot, mode, (dt) => {
    t += dt;
    const v = Math.abs(vp.scrollTop - last) / Math.max(dt, 0.008);
    last = vp.scrollTop;
    // Scrolling ruffles it. Stop, and it settles into a mirror.
    const want = calm ? 0 : clamp(v / 1500);
    chop += (want - chop) * Math.min(1, dt * (want > chop ? 7 : 0.95));
    if (stone) {
      const s = stone;
      s.age += dt;
      const f = Math.min(1, s.age / s.span);
      s.x += s.vx * dt;
      s.d += s.vd * dt * (0.15 + s.d);
      s.hop = Math.sin(f * Math.PI) * s.span * 90 * (0.25 + s.d);
      if (f >= 1) {
        s.n++;
        const pace = Math.hypot(s.vx, s.vd);
        poke(s.x, s.d, 0.32 + s.span * 0.5, 0.7);
        spray(s.x, s.d, 0.35 + s.span);
        s.age = 0;
        s.span *= 0.82;
        s.vx *= 0.83;
        s.vd *= 0.83;
        const sank = s.span < 0.075 || pace < 0.09 || s.d < 0.02 || s.x < -0.02 || s.x > 1.02 || s.d > 1;
        say(s.n, sank);
        if (sank) stone = null;
      }
    }
    if (lively > 0) {
      lively -= dt;
      spare = Math.min(spare + dt, 0.05);
      while (spare >= 1 / 120) {
        wave();
        spare -= 1 / 120;
      }
      if (lively <= 0) {
        now.fill(0);
        old.fill(0);
      }
    }
    draw();
    slow.note(dt);
    return true;
  });
  const slow = thrift(() => size());

  const draw = () => {
    // Rows go top down here and bottom up on the card, so flip the read.
    for (let j = 0; j < GH; j++) rip.data.set(now.subarray((GH - 1 - j) * GW, (GH - j) * GW), j * GW);
    const orb = [(W / H) * (W < H ? 0.76 : 0.79), W < H ? 0.4 : 0.36];
    const ok = shade(cv, [{
      key: "lake", frag: FRAG,
      u: { hz, t, chop, px: 1.2 / H, box, orb, moon, ...col },
      tex: { word, rip }, fresh: freshWord ? ["word", "rip"] : ["rip"],
    }]);
    freshWord = false;
    root.classList.toggle("flat", !ok);
    const g = cv.getContext("2d") as CanvasRenderingContext2D;
    g.setTransform(k, 0, 0, k, 0, 0);
    const line = H * (1 - hz);
    if (stone) {
      const y = line + stone.d * H * hz;
      const r = 2 + 8 * (0.1 + stone.d);
      g.fillStyle = css(col.near, 0.28);
      g.beginPath();
      g.ellipse(stone.x * W, y, r * 1.1, r * 0.3, 0, 0, 7);
      g.fill();
      g.fillStyle = css(col.near);
      g.beginPath();
      g.ellipse(stone.x * W, y - stone.hop - r * 0.3, r, r * 0.42, stone.age * 9, 0, 7);
      g.fill();
    }
    g.fillStyle = css(col.low, 0.92);
    drops = drops.filter((p) => p.y < p.floor || p.vy < 0);
    for (const p of drops) {
      p.vy += 900 / 60;
      p.x += p.vx / 60;
      p.y += p.vy / 60;
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, 7);
      g.fill();
    }
  };

  const where = (e: PointerEvent) => {
    const p = at(foot, e);
    return { px: p.x, py: p.y, x: p.x / W, y: (p.y - H * (1 - hz)) / (H * hz) };
  };
  const off = (e: PointerEvent) => !!(e.target as HTMLElement).closest("a,button");
  foot.addEventListener("pointerdown", (e) => {
    if (off(e) || calm) return;
    const p = where(e);
    if (p.y < 0) return;
    hold = { ...p, t: performance.now(), vx: 0, vy: 0, far: 0 };
    poke(p.x, p.y, 0.55);
    spray(p.x, p.y, 0.3);
    loop.wake();
  });
  foot.addEventListener("pointermove", (e) => {
    if (off(e) || calm) return;
    const p = where(e);
    if (!hold) {
      // A mouse just passing over leaves a light wake.
      if (e.pointerType === "mouse" && p.y > 0) poke(p.x, p.y, Math.min(0.09, Math.hypot(e.movementX, e.movementY) * 0.006), 0.6);
      return;
    }
    const n = performance.now();
    const s = Math.max(0.008, (n - hold.t) / 1000);
    const vx = (p.x - hold.x) / s;
    const vy = (p.y - hold.y) / s;
    hold = { ...p, t: n, vx: hold.vx * 0.5 + vx * 0.5, vy: hold.vy * 0.5 + vy * 0.5, far: hold.far + Math.hypot(p.px - hold.px, p.py - hold.py) };
    if (p.y > 0) poke(p.x, p.y, Math.min(0.2, 0.05 + Math.hypot(vx, vy) * 0.03), 0.8);
  });
  const up = () => {
    if (!hold) return;
    const h = hold;
    hold = null;
    const sp = Math.hypot((h.vx * W) / 1000, (h.vy * H * hz) / 1000);
    // A flick is a throw. Anything slower was only a hand in the water.
    if (performance.now() - h.t < 80 && sp > 0.55 && h.far > 30) skim(h.x, clamp(h.y, 0.05, 0.96), clamp(h.vx * 0.42, -1.1, 1.1), clamp(h.vy * 0.9, -1.7, 0.7) - 0.25);
  };
  foot.addEventListener("pointerup", up);
  foot.addEventListener("pointercancel", up);
  q(root, ".skim").addEventListener("click", () => {
    if (calm) return;
    skim(0.12 + Math.random() * 0.1, 0.74, 0.36 + Math.random() * 0.34, -0.85 - Math.random() * 0.4);
    loop.wake();
  });

  const letters = () => {
    if (!family) return;
    const x0 = slot.offsetLeft;
    const w = slot.clientWidth;
    const tall = slot.clientHeight;
    const words = name.split(" ").filter(Boolean);
    const ways = [[name]];
    for (let i = 1; i < words.length; i++) ways.push([words.slice(0, i).join(" "), words.slice(i).join(" ")]);
    const g = word.getContext("2d") as CanvasRenderingContext2D;
    const track = 0.02;
    const set = () => {
      g.font = `400 100px ${family}`;
      g.letterSpacing = `${track * 100}px`;
    };
    set();
    let fit = { z: 0, lines: ways[0] };
    for (const lines of ways) {
      const wide = Math.max(...lines.map((l) => g.measureText(l).width));
      const z = Math.min((w * 100) / wide, tall / (0.74 + (lines.length - 1) * 0.86));
      if (z > fit.z * 1.12) fit = { z, lines };
    }
    const s = density(mode, 2) * 1.1;
    const high = fit.z * (0.8 + (fit.lines.length - 1) * 0.86);
    word.width = Math.max(2, Math.round(w * s));
    word.height = Math.max(2, Math.round(high * s));
    g.setTransform(s, 0, 0, s, 0, 0);
    g.font = `400 ${fit.z}px ${family}`;
    g.letterSpacing = `${track * fit.z}px`;
    g.textAlign = "center";
    g.fillStyle = "#fff";
    // A little heavier than the font: thin strokes get lost in a reflection.
    g.strokeStyle = "#fff";
    g.lineWidth = fit.z * 0.026;
    g.lineJoin = "round";
    fit.lines.forEach((l, i) => {
      const y = high - (fit.lines.length - 1 - i) * fit.z * 0.86;
      g.fillText(l, w / 2 + (track * fit.z) / 2, y);
      g.strokeText(l, w / 2 + (track * fit.z) / 2, y);
    });
    box = [x0 / H, 0, w / H, high / H];
    freshWord = true;
  };
  const size = () => {
    W = foot.clientWidth;
    H = foot.clientHeight;
    k = density(mode, 1.75) * slow.k();
    fitCanvas(cv, k, foot);
    hz = 1 - (slot.offsetTop + slot.offsetHeight) / H;
    letters();
    loop.wake();
  };
  const face = getComputedStyle(slot).fontFamily;
  void loadFont(face, name).then(() => {
    if (!root.isConnected) return;
    family = face;
    size();
  });
  let thrown = false;
  return {
    start: () => Math.max(0, c.top(foot) - c.H() * 0.85),
    fit: size,
    update: () => loop.poke(),
    auto(n) {
      if (n < 0) thrown = false;
      else if (n > 700 && !thrown) {
        thrown = true;
        skim(0.16, 0.72, 0.5, -0.9);
      }
    },
    stop() {
      loop.stop();
      forget(word, rip);
    },
  };
}

export const lake: FooterDemo = {
  id: "lake",
  title: "Still water",
  brand: "Augas Mansas",
  who: "a sauna on a lake",
  tags: ["Real reflections", "Touch the water", "Skim a stone"],
  desc: "Your name stands in a lake with its reflection underneath. Scrolling ruffles the water, and when you stop it settles into a mirror. Touch it and rings spread out and bend the letters. Flick, and you've skimmed a stone: it counts the skips.",
  hint: "Stop scrolling and let it settle. Then flick the water.",
  pals: [
    { n: "Six in the morning", v: { "--top": "#8fa9cf", "--mid": "#e9b9b7", "--low": "#fde3cf", "--far": "#c39fb4", "--near": "#2f3350", "--deep": "#2b3a5c", "--type": "#fff4e4", "--sun": "#fff0d4", "--ink": "#fff3e8", "--btn": "#fde3cf", "--on": "#241c38", "--page": "#fde3cf", "--pink": "#2a2340", "--moon": "0" } },
    { n: "Rain later", v: { "--top": "#9fb3ad", "--mid": "#c6d3cc", "--low": "#e8eee8", "--far": "#8fa79f", "--near": "#1d3a34", "--deep": "#143029", "--type": "#fdfdf8", "--sun": "#f4f6ec", "--ink": "#f2f6ee", "--btn": "#e8f26e", "--on": "#142b25", "--page": "#e8eee8", "--pink": "#1d3a34", "--moon": "0" } },
    { n: "Last session", v: { "--top": "#060b26", "--mid": "#15245a", "--low": "#5367a8", "--far": "#31427f", "--near": "#050a1f", "--deep": "#040819", "--type": "#ffe9c4", "--sun": "#fff4dc", "--ink": "#e6ebff", "--btn": "#ffcf8f", "--on": "#1a1206", "--page": "#15245a", "--pink": "#ffe9c4", "--moon": "1" } },
  ],
  sw: (p) => [p["--mid"], p["--near"], p["--type"]],
  build: (n, s) => `<div class="lake" data-name="${esc(n)}">
<section class="pre"><h3>Hot room. Cold lake. Repeat until quiet.</h3><p>${esc(n)} is one wood-fired sauna, six people at a time, forty steps from the water.</p></section>
<footer class="foot">
 <canvas aria-hidden="true"></canvas>
 <p class="slot"><span>${esc(n)}</span></p>
 <div class="low">
  <div class="ask"><h4>The water's nine degrees. You get used to it.</h4></div>
  <a class="btn" href="#" data-demo>Book two hours, €28</a>
  <p><span>Thursday to Monday</span><br><span>Fires 07:00 to 21:00</span></p>
  <p><a href="#">600 555 039</a><br><a href="#">ola@${s}.es</a></p>
  <div class="tail"><span>© 2026 ${esc(n)}</span><span class="toss"><i class="count" aria-live="polite"></i><button class="skim" type="button">Skim a stone</button></span><span><a href="#">What to bring</a><a href="#">Finding us</a></span></div>
 </div>
</footer></div>`,
  css: `
.lake{background:var(--page);color:var(--ink);font-family:var(--fx-tenor),"Tenor Sans",Optima,sans-serif;letter-spacing:-.005em;
 & a:focus-visible,& button:focus-visible{outline:2px solid currentColor;outline-offset:4px}
 & .pre{display:grid;place-items:center;align-content:center;gap:max(22px,2.6cqw);min-height:calc(var(--h)*.86);padding:max(30px,5cqw) max(18px,4cqw);text-align:center;background:var(--page);color:var(--pink)}
 & .pre h3{max-width:12ch;font-size:clamp(42px,7.4cqw,120px);font-weight:400;line-height:1;letter-spacing:-.035em;text-wrap:balance}
 & .pre p{max-width:34ch;font-size:clamp(17px,1.45cqw,21px);line-height:1.45}
 & .foot{position:relative;height:max(660px,var(--h));background:linear-gradient(var(--top),var(--mid) 28%,var(--low) 46%,var(--deep) 80%);overflow:hidden;isolation:isolate;touch-action:pan-y;user-select:none;-webkit-user-select:none}
 & canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
 & .slot{position:absolute;left:5cqw;right:5cqw;top:19%;height:27%;margin:0;pointer-events:none}
 & .slot span{opacity:0}
 &.flat .slot span{opacity:1;display:grid;place-items:end center;height:100%;font-size:11cqw;line-height:.8;text-transform:uppercase;color:var(--type)}
 & .low{position:absolute;inset:auto 0 0;display:grid;grid-template-columns:1.5fr auto auto auto;align-items:end;gap:max(14px,1.5cqw) max(26px,4cqw);padding:max(70px,7cqw) 5cqw max(12px,1.2cqw);background:linear-gradient(transparent,color-mix(in srgb,var(--deep) 72%,transparent) 46%);font-size:clamp(16px,1.2cqw,18px);line-height:1.55;pointer-events:none}
 & .low a,& .low button{pointer-events:auto}
 & .ask h4{max-width:16ch;font-size:clamp(29px,3.1cqw,50px);font-weight:400;line-height:1.05;letter-spacing:-.03em}
 & .btn{display:grid;place-items:center;min-height:56px;padding:0 1.5em;border-radius:99px;background:var(--btn);color:var(--on);font-size:clamp(17px,1.35cqw,21px)}
 & .tail{grid-column:1/-1;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:4px 20px;font-size:15px}
 & .tail>:last-child{text-align:right}
 & .tail a{display:inline-block;padding:10px 0;margin-left:22px}
 & .toss{position:relative}
 & .count{position:absolute;left:calc(100% + 16px);top:50%;translate:0 -50%;white-space:nowrap;font-style:normal;font-size:clamp(17px,1.4cqw,21px)}
 & .skim{min-height:44px;padding:0 4px;border:0;background:none;color:inherit;font:inherit;font-size:16px;text-decoration:underline;text-underline-offset:.32em;text-decoration-thickness:1px;cursor:pointer}
 @container (max-width:900px){
  & .low{grid-template-columns:auto auto;justify-content:space-between;align-items:start;padding-left:18px;padding-right:18px;gap:14px 16px}
  & .ask,& .btn{grid-column:1/-1}
  & .low>p:nth-of-type(2){text-align:right}
 }
 @container (max-width:720px){
  & .foot{height:max(740px,var(--h))}
  & .low>p{grid-column:1/-1}
  & .low>p:nth-of-type(2){display:flex;justify-content:space-between}
  & .low>p br{display:none}
  & .low>p:first-of-type{display:flex;justify-content:space-between}
  & .low a:not(.btn){display:inline-flex;align-items:center;min-height:44px;padding-top:0;padding-bottom:0}
  & .slot{left:18px;right:18px;top:13%;height:24%}
  & .ask h4{font-size:29px;max-width:none}
  & .low{padding-top:70px;background:linear-gradient(transparent,color-mix(in srgb,var(--deep) 80%,transparent) 34%)}
  & .tail{grid-template-columns:auto auto;justify-content:space-between}
  & .tail>:first-child{display:none}
  & .toss{order:-1}
  & .count{left:0;top:auto;bottom:88%;translate:0}
  & .tail{padding-top:12px}
  & .tail a{margin-left:14px}
 }
 @media (prefers-reduced-motion:reduce){& .toss{visibility:hidden}}
}`,
  wire,
};
