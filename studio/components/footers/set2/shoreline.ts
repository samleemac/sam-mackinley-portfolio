// The name written in wet sand. Waves are lines of run-up, one height per
// column, so what the water covers on screen is exactly what it wipes.

import { esc, q, reducedMotion, type Ctx, type FooterDemo, type Mode, type Wired } from "../engine";
import { penFor } from "../pen";
import { at, density, fitCanvas, rgb, still, thrift, ticker, whenFont } from "./kit";
import { forget, shade } from "./gl";

const FRAG = `
in vec2 uv; out vec4 o;
uniform vec2 res; uniform float dpr, t, foam, rest;
uniform vec3 sand, sea, sky;
uniform sampler2D marks, front, front2, wet;
float grit(vec2 p){ uvec2 q=uvec2(ivec2(floor(p))+4096); q=q*uvec2(1597334673u,3812015801u); uint n=(q.x^q.y)*1597334673u; n^=n>>15; n*=2246822519u; n^=n>>13; return float(n>>8)/16777215.; }
float h1(vec2 p){ return grit(p); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
vec2 cell(vec2 p){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),k=i+g; vec2 r=g+vec2(h1(k),h1(k+vec2(57.,113.)))-f; float d=dot(r,r); if(d<a){b=a;a=d;}else if(d<b)b=d; }
  return sqrt(vec2(a,b)); }
float lace(vec2 p,float k){ vec2 w=vec2(fbm(p*1.3),fbm(p*1.3+9.))*1.1; vec2 a=cell(p*1.0+w); vec2 b=cell(p*2.3-w); float l=1.-smoothstep(0.,.10+.30*k,a.y-a.x); l=max(l,(1.-smoothstep(0.,.08+.3*k,b.y-b.x))*smoothstep(.15,.7,k)); return l; }
float hgt(vec2 u){ vec2 m=texture(marks,u).rg; float crumb=.45+1.1*vn(u*res/dpr/5.); return m.g*(1.-m.r)*.46*crumb-m.r*(.86+.28*vn(u*res/dpr/9.)); }
void main(){
  vec2 px=gl_FragCoord.xy/dpr, q=px/220.;
  float edge=(fbm(q*2.2+t*.05)-.5)*.022+(fbm(q*9.)-.5)*.006;
  float f=texture(front,vec2(uv.x,.5)).r+edge, g=texture(front2,vec2(uv.x,.5)).r+edge*1.4, w=texture(wet,vec2(uv.x,.5)).r+edge*.8;
  float H=res.y/dpr;
  float d=(f-uv.y)*H, d2=(g-uv.y)*H;
  float under=smoothstep(0.,2.5,d);
  // Sand seen through moving water bends a little.
  vec2 bend=(vec2(fbm(q*5.+vec2(0,t*.5)),fbm(q*5.+vec2(4.,-t*.4)))-.5)*under*min(d/60.,1.)*9./vec2(res/dpr);
  vec2 u=uv+bend; vec2 e=1.15/(res/dpr);
  float gx=hgt(u+vec2(e.x,0))-hgt(u-vec2(e.x,0)), gy=hgt(u+vec2(0,e.y))-hgt(u-vec2(0,e.y));
  float damp=smoothstep(-.02,.05,w-uv.y);
  float shine=damp*smoothstep(.0,.30,w-uv.y);
  // Grain: every pixel its own, a few bright and a few dark ones.
  vec2 pg=floor(px*1.35); float r=grit(pg), r2=grit(pg+vec2(311.,97.));
  float grain=(r-.5)*.17+(r2>.985?.20:0.)-(r2<.022?.26:0.);
  float roll=fbm(q*vec2(1.1,2.4)+vec2(fbm(q),0.)); float ripple=fbm(q*vec2(5.,21.)+roll*4.);
  vec3 n=normalize(vec3(-gx*1.5-(roll-.5)*.3+(r-.5)*.10,-gy*1.5-(ripple-.5)*.34+(r2-.5)*.10,.62));
  float lit=max(0.,dot(n,normalize(vec3(-.52,.62,.60))));
  vec2 m=texture(marks,u).rg;
  vec3 dry=sand*(.44+.82*lit)*(1.+grain)*(1.+(roll-.5)*.2);
  vec3 soak=pow(sand,vec3(1.42))*(.30+.92*lit)*(1.+grain*.55);
  vec3 c=mix(dry,soak,damp*.92);
  c*=1.-m.r*mix(.40,.58,damp);
  c+=m.g*(1.-m.r)*(.06+.10*(1.-sand.r))*(sand+.12)*(.4+lit);
  float glint=pow(max(0.,dot(reflect(vec3(0,0,-1),n),normalize(vec3(-.3,.55,.7)))),18.);
  c+=sky*glint*shine*.40; c=mix(c,sky,shine*.10*(1.-m.r));
  // The sheet's own shadow, thrown up the beach just ahead of it.
  c*=1.-.38*(1.-smoothstep(0.,9.,-d))*(1.-under);
  if(under>0.){
    float floor_=smoothstep(rest,rest*.55,uv.y); float deep=max(1.-exp(-d/230.),floor_*.96);
    float k1=vn(q*7.+vec2(t*.5,-t*.35)+fbm(q*4.)*2.), k2=vn(q*7.6-vec2(t*.4,t*.3)+4.);
    float caus=pow(1.-abs(k1-k2),9.);
    vec3 thru=c*mix(vec3(1.),sea*1.35+.12,.35+.65*deep);
    thru+=caus*(1.-deep)*.20*mix(sand,vec3(1.),.6);
    float rip=fbm(q*vec2(3.5,8.)+vec2(t*.12,t*.35)); rip=mix(rip,fbm(q*vec2(11.,26.)+rip*2.-vec2(0.,t*.6)),.38);
    vec3 body=sea*(.62+.5*rip)*(1.-.22*floor_)+sky*pow(rip,4.)*.9*(1.-floor_*.7);
    vec3 wa=mix(thru,body,deep*.93);
    wa=mix(wa,sky,.05+.10*smoothstep(.55,.8,rip));
    float lip=exp(-d/5.)*1.1;
    float dens=foam*exp(-d/62.)+.30*exp(-abs(d-120.)/120.)*foam;
    float gap=smoothstep(.30,.62,fbm(q*1.15+vec2(2.,t*.04))); dens*=(.35+.95*gap)*(1.-floor_*.9); float l=lace(q*vec2(2.7,3.4)+vec2(0,t*.10),clamp(dens,0.,1.));
    float fo=clamp(lip+l*smoothstep(.02,.45,dens)*1.05,0.,1.);
    float in2=smoothstep(0.,4.,d2);
    fo=max(fo,in2*clamp(exp(-d2/14.)+lace(q*2.6+3.,clamp(exp(-d2/70.),0.,1.))*exp(-d2/85.)*1.3,0.,1.));
    wa*=1.-.18*(1.-in2)*(1.-smoothstep(0.,16.,-d2));
    float puff=.80+.24*fbm(q*22.+t*.2);
    wa=mix(wa,vec3(.99,1.,.985)*puff,fo*.95);
    c=mix(c,wa,under);
  }
  c*=1.-.16*pow(length(uv-.5)*1.25,3.);
  o=vec4(pow(clamp(c,0.,1.),vec3(.96)),1.);
}`;

type Wave = { t0: number; reach: number; up: number; down: number; ph: number[] };
const N = 128;

function wire(root: HTMLElement, vp: HTMLElement, c: Ctx, mode: Mode): Partial<Wired> {
  still(root);
  const foot = q(root, ".foot");
  const cv = root.querySelector("canvas") as HTMLCanvasElement;
  const slot = q(root, ".slot");
  const name = slot.getAttribute("data-name") ?? "";
  const marks = document.createElement("canvas");
  const m = marks.getContext("2d") as CanvasRenderingContext2D;
  const front = { w: N, h: 1, data: new Float32Array(N) };
  const front2 = { w: N, h: 1, data: new Float32Array(N) };
  const wet = { w: N, h: 1, data: new Float32Array(N).fill(0.3) };
  const calm = reducedMotion();
  let paper = { sand: rgb(root, "--sand"), sea: rgb(root, "--sea"), sky: rgb(root, "--sky") };
  let waves: Wave[] = [];
  let family = "";
  let path: { x: number; y: number; lift: boolean }[] = [];
  let width = 10;
  // -1 nothing yet, -2 waiting for a wave to cover it, -3 under water.
  let wrote = -1;
  let pace = 1;
  let clockNow = 0;
  let next = 1e9;
  let began = false;
  let dirty = true;
  let foam = 0;
  let k = 1;
  let rest = 0.13;

  const wave = (reach: number, up: number, down: number, delay = 0) =>
    waves.push({ t0: clockNow + delay, reach, up, down, ph: [Math.random() * 6.3, Math.random() * 6.3, Math.random() * 6.3] });

  const blank = () => {
    m.globalCompositeOperation = "source-over";
    m.fillStyle = "#000";
    m.fillRect(0, 0, marks.width, marks.height);
    dirty = true;
  };
  // Red is the groove, green the sand pushed up beside it, stamped along the
  // line. Lighten keeps the deeper of the two wherever strokes cross.
  const tips = new Map<number, HTMLCanvasElement>();
  const tip = (w: number) => {
    const key = Math.round(w * 2);
    const hit = tips.get(key);
    if (hit) return hit;
    const R = Math.ceil(w * 1.45);
    const t = document.createElement("canvas");
    t.width = t.height = R * 2;
    const x = t.getContext("2d") as CanvasRenderingContext2D;
    const im = x.createImageData(R * 2, R * 2);
    for (let i = 0; i < R * R * 4; i++) {
      const d = Math.hypot((i % (R * 2)) + 0.5 - R, Math.floor(i / (R * 2)) + 0.5 - R) / w;
      const s = (e0: number, e1: number) => {
        const v = Math.min(1, Math.max(0, (d - e0) / (e1 - e0)));
        return v * v * (3 - 2 * v);
      };
      im.data[i * 4] = 255 * (1 - s(0.3, 0.6));
      im.data[i * 4 + 1] = 255 * (1 - s(0.66, 1.4));
      im.data[i * 4 + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    if (tips.size > 6) tips.clear();
    tips.set(key, t);
    return t;
  };
  const stroke = (x0: number, y0: number, x1: number, y1: number, w: number) => {
    m.globalCompositeOperation = "lighten";
    const t = tip(w);
    const r = t.width / 2;
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / Math.max(1, w * 0.12)));
    for (let i = 1; i <= n; i++) m.drawImage(t, x0 + ((x1 - x0) * i) / n - r, y0 + ((y1 - y0) * i) / n - r);
    dirty = true;
  };

  /** Lays the name out in the gap left for it, on two lines if that's bigger. */
  const plan = () => {
    path = [];
    if (!family || !cv.width) return;
    const W = slot.clientWidth;
    const H = slot.clientHeight;
    const words = name.split(" ");
    const tries = [[name]];
    for (let i = 1; i < words.length; i++) tries.push([words.slice(0, i).join(" "), words.slice(i).join(" ")]);
    let best: { s: number; lines: string[] } = { s: 0, lines: [name] };
    const pens = new Map<string, NonNullable<ReturnType<typeof penFor>>>();
    for (const lines of tries) {
      let s = 1e9;
      for (const l of lines) {
        const p = pens.get(l) ?? penFor(l, family);
        if (!p) return;
        pens.set(l, p);
        let lo = 1e9;
        let hi = -1e9;
        for (let i = 0; i < p.n; i++) {
          lo = Math.min(lo, p.y[i]);
          hi = Math.max(hi, p.y[i]);
        }
        s = Math.min(s, W / (p.right - p.left), H / lines.length / Math.max(120, (hi - lo) * 1.12));
      }
      if (s > best.s * 1.12) best = { s, lines };
    }
    const kx = marks.width / foot.clientWidth;
    const left = slot.offsetLeft;
    const top = slot.offsetTop;
    best.lines.forEach((l, row) => {
      const p = pens.get(l);
      if (!p) return;
      let lo = 1e9;
      let hi = -1e9;
      for (let i = 0; i < p.n; i++) {
        lo = Math.min(lo, p.y[i]);
        hi = Math.max(hi, p.y[i]);
      }
      const mid = top + (H * (row + 0.5)) / best.lines.length;
      for (let i = 0; i < p.n; i++) {
        path.push({
          x: (left + W / 2 + (p.x[i] - (p.left + p.right) / 2) * best.s) * kx,
          y: (mid + (p.y[i] - (lo + hi) / 2) * best.s) * kx,
          lift: !!p.start[i] || i === 0,
        });
      }
    });
    width = Math.max(5, Math.min(24, best.s * 13)) * kx;
    pace = path.length / (1.5 + name.length * 0.09);
  };
  const write = (to: number) => {
    const end = Math.min(path.length, Math.floor(to));
    for (let i = Math.max(1, Math.floor(wrote)); i < end; i++) {
      const a = path[i].lift ? path[i] : path[i - 1];
      stroke(a.x, a.y, path[i].x, path[i].y, width);
    }
    wrote = to;
  };

  const tide = () => {
    const aspect = foot.clientWidth / Math.max(1, foot.clientHeight);
    foam = 0.35;
    let top = 0;
    for (let i = 0; i < N; i++) {
      const x = (i / (N - 1)) * aspect;
      let a = rest + Math.sin(clockNow * 0.7 + x * 2.1) * 0.012;
      let b = -1;
      for (const w of waves) {
        const r = w.reach * (1 + 0.11 * Math.sin(x * 2.6 + w.ph[0]) + 0.05 * Math.sin(x * 6.1 + w.ph[1]) + 0.025 * Math.sin(x * 13 + w.ph[2]));
        const lt = clockNow - w.t0 - 0.16 * (1 + Math.sin(x * 1.7 + w.ph[1]));
        if (lt < 0) continue;
        const v = lt < w.up ? r * (1 - (1 - lt / w.up) ** 2) : r * (1 - ((lt - w.up) / w.down) ** 1.7);
        if (v > a) {
          b = a > rest + 0.035 ? a : b;
          a = v;
          foam = Math.max(foam, lt < w.up ? 1 : 1 - 0.75 * Math.min(1, (lt - w.up) / w.down));
        } else if (v > b) b = v;
      }
      front.data[i] = a;
      front2.data[i] = b;
      wet.data[i] = Math.max(a, wet.data[i] - 0.0006, 0.3);
      top = Math.max(top, a);
    }
    waves = waves.filter((w) => clockNow - w.t0 < w.up + w.down + 1);
    return top;
  };
  const wipe = () => {
    const W = marks.width;
    const H = marks.height;
    m.globalCompositeOperation = "source-over";
    m.fillStyle = "rgb(0 0 0 / .3)";
    m.beginPath();
    m.moveTo(0, H);
    for (let i = 0; i < N; i++) m.lineTo((i / (N - 1)) * W, H * (1 - front.data[i] + 0.008));
    m.lineTo(W, H);
    m.fill();
    dirty = true;
  };
  const paint = () => {
    const ok = shade(cv, [{
      key: "shore", frag: FRAG,
      u: { rest, dpr: k, t: clockNow, foam, sand: paper.sand, sea: paper.sea, sky: paper.sky },
      tex: { marks, front, front2, wet },
      fresh: dirty ? ["marks", "front", "front2", "wet"] : ["front", "front2", "wet"],
    }]);
    root.classList.toggle("flat", !ok);
    dirty = false;
  };

  const size = () => {
    k = density(mode, 1.75) * slow.k();
    if (!fitCanvas(cv, k, foot)) return;
    rest = Math.min(0.24, 1 - (q(root, ".end").offsetTop - 26) / foot.clientHeight);
    const W = Math.round(Math.min(1500, foot.clientWidth * Math.max(1, k)));
    const H = Math.round((W * foot.clientHeight) / foot.clientWidth);
    if (marks.width !== W || marks.height !== H) {
      marks.width = W;
      marks.height = H;
      blank();
      plan();
      if (wrote > 0) {
        wrote = 0;
        write(path.length);
      }
    }
    loop.wake();
  };
  const low = () => 1 - (slot.offsetTop + slot.offsetHeight) / foot.clientHeight;
  const big = () => {
    const r = 1 - slot.offsetTop / foot.clientHeight + 0.07;
    // A smaller one first, so the big one is seen coming.
    wave(r / 1.12, 1.7, 3.1);
    next = clockNow + 15;
  };
  const slow = thrift(() => size());
  const loop = ticker(root, foot, mode, (dt) => {
    clockNow += dt;
    if (calm) {
      tide();
      paint();
      return false;
    }
    if (clockNow > next) big();
    const busy = waves.length;
    if (began && !busy && next - clockNow > 4.2) wave(low() * 0.82, 1.3, 2.2, 0.8);
    const top = tide();
    if (top > rest + 0.025) wipe();
    const bottom = low();
    if (top > bottom + 0.06 && wrote !== -1) wrote = -3;
    if (wrote === -3 && top < bottom + 0.03 && path.length) wrote = 0;
    if (wrote >= 0 && wrote < path.length) write(wrote + pace * dt);
    paint();
    slow.note(dt);
    return true;
  }, 0.12);

  const begin = () => {
    if (began || !path.length) return;
    began = true;
    if (calm) {
      wrote = 0;
      write(path.length);
      loop.wake();
      return;
    }
    wrote = -2;
    big();
    loop.wake();
  };

  whenFont(root, slot, name, (f) => {
    family = f;
    plan();
    if (calm) begin();
    else update();
  });

  // Drawing. Sideways strokes draw, up and down still scrolls on a phone.
  let pen: { x: number; y: number } | null = null;
  const draw = (e: PointerEvent) => {
    if (!pen) return;
    const p = at(foot, e);
    const kx = marks.width / foot.clientWidth;
    stroke(pen.x * kx, pen.y * kx, p.x * kx, p.y * kx, Math.max(7, width / kx * 0.8) * kx);
    pen = p;
    loop.wake();
  };
  cv.addEventListener("pointerdown", (e) => {
    pen = at(foot, e);
    cv.setPointerCapture(e.pointerId);
    if (e.pointerType === "mouse") draw(e);
  });
  cv.addEventListener("pointermove", draw);
  const up = () => (pen = null);
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", up);
  q(root, ".call").addEventListener("click", () => {
    if (calm) {
      blank();
      wrote = 0;
      write(path.length);
      loop.wake();
      return;
    }
    if (next - clockNow > 11.5) return;
    big();
    loop.wake();
  });

  const update = () => {
    loop.poke();
    const p = c.end(foot.offsetHeight * 0.9);
    if (p > 0.45) begin();
    else if (p <= 0.02 && began && !calm) {
      began = false;
      waves = [];
      wrote = -1;
      next = 1e9;
      blank();
    }
  };
  return {
    start: () => Math.max(0, c.top(foot) - c.H() * 0.75),
    fit() {
      paper = { sand: rgb(root, "--sand"), sea: rgb(root, "--sea"), sky: rgb(root, "--sky") };
      size();
    },
    update,
    stop() {
      loop.stop();
      forget(marks, front, front2, wet);
    },
  };
}

export const shoreline: FooterDemo = {
  id: "shoreline",
  title: "Shoreline",
  brand: "Baixamar",
  who: "a lunch place on the beach",
  tags: ["On scroll", "Draw in it", "WebGL"],
  desc: "The page runs out into the sea. Your name is written in wet sand, and every so often a wave comes far enough up to take it. Then the water slides back and it's written again. Draw in the sand yourself and you've got until the next one.",
  hint: "Scroll down, then draw in the sand before the next wave.",
  pals: [
    { n: "Low sun", v: { "--sand": "#dcb98a", "--sea": "#17808c", "--sky": "#fff1d8", "--ink": "#2a180b", "--btn": "#0d4a55", "--on": "#fff6e6", "--page": "#fbf3e4" } },
    { n: "Overcast", v: { "--sand": "#c8c2b4", "--sea": "#54767f", "--sky": "#eef3f5", "--ink": "#1b2326", "--btn": "#1b2326", "--on": "#f3f3ee", "--page": "#eceeec" } },
    { n: "Black sand", v: { "--sand": "#5c5856", "--sea": "#1e6e8c", "--sky": "#d8ecf5", "--ink": "#fff5e8", "--btn": "#ffd9a0", "--on": "#23201f", "--page": "#23201f" } },
  ],
  sw: (p) => [p["--sand"], p["--sea"], p["--btn"]],
  build: (n, s) => `<div class="shore">
<section class="pre"><div><h3>Nine tables. No&nbsp;floor.</h3><p>${esc(n)} sets up on the sand when the tide goes out and packs up when it comes back.</p></div><img src="/studio/media/ph-boardwalk.webp" alt="A boardwalk running down over pale sand to the sea" loading="lazy"></section>
<footer class="foot">
 <canvas aria-hidden="true"></canvas>
 <div class="over">
  <div class="say"><h4>Lunch is on until the tide says otherwise.</h4><a class="btn" href="#" data-demo>Book a table</a></div>
  <dl><div><dt>Today</dt><dd>12:40 to 17:10</dd></div><div><dt>Low water</dt><dd>14:52</dd></div><div><dt>Find us</dt><dd><a href="#">Left at the slipway</a></dd></div><div><dt>Ring</dt><dd><a href="#">600 555 048</a></dd></div></dl>
 </div>
 <p class="slot" data-name="${esc(n)}"><span>${esc(n)}</span></p>
 <button class="call" type="button">Send a wave</button>
 <div class="end"><span>© 2026 ${esc(n)}</span><span><a href="#">Menu</a><a href="#">Allergies</a><a href="#">hola@${s}.es</a></span></div>
</footer></div>`,
  css: `
.shore{background:var(--page);color:var(--ink);font-family:var(--fx-instrument),"Instrument Sans",sans-serif;
 & a:focus-visible,& button:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
 & .pre{display:grid;grid-template-columns:1fr 1.15fr;min-height:calc(var(--h)*.86)}
 & .pre>div{display:flex;flex-direction:column;justify-content:space-between;gap:28px;padding:4cqw}
 & .pre h3{font-size:clamp(46px,7.4cqw,118px);font-weight:600;line-height:.9;letter-spacing:-.055em}
 & .pre p{max-width:32ch;font-size:clamp(16px,1.5cqw,21px);line-height:1.4}
 & .pre img{width:100%;height:100%;min-height:240px;object-fit:cover;object-position:50% 58%;display:block;position:relative}
 & .foot{position:relative;height:max(620px,var(--h));overflow:hidden;background:linear-gradient(var(--sand) 76%,color-mix(in srgb,var(--sand),#000 22%) 80%,#fff 80.6%,color-mix(in srgb,var(--sea),#fff 18%) 82.5%,var(--sea));isolation:isolate}
 & canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1;touch-action:pan-y;cursor:crosshair}
 & .over{position:relative;display:grid;grid-template-columns:1.25fr 1fr;gap:20px 5cqw;padding:max(22px,2.6cqw) max(18px,3cqw) 0;pointer-events:none}
 & .over a{pointer-events:auto}
 & .say h4{margin-bottom:18px;max-width:17ch;font-size:clamp(27px,3.5cqw,58px);font-weight:600;line-height:.98;letter-spacing:-.045em}
 & .btn{display:inline-grid;place-items:center;min-height:50px;padding:0 24px;border-radius:5px;background:var(--btn);color:var(--on);font-size:17px;font-weight:600;letter-spacing:-.02em;transition:transform .35s cubic-bezier(.2,1.6,.4,1)}
 & .btn:active{transform:scale(.95)}
 & dl{display:grid;grid-template-columns:1fr 1fr;gap:14px 3cqw;align-content:start;margin:6px 0 0}
 & dt{font-size:14px;opacity:.82}
 & dd{margin:1px 0 0;font-size:clamp(16px,1.45cqw,21px);font-weight:600;letter-spacing:-.025em}
 & dd a{text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:.2em}
 & .slot{position:absolute;left:4%;right:4%;top:39%;height:37%;margin:0;font-family:var(--fx-caveat),Caveat,cursive;font-weight:400;font-style:italic;pointer-events:none}
 & .slot span{opacity:0}
 &.flat .slot span{opacity:.75;font-size:20cqw;line-height:1;display:block;text-align:center}
 & .call{position:absolute;right:max(18px,3cqw);bottom:calc(max(14px,1.4cqw) + 42px);min-height:44px;padding:0 18px;border:0;border-radius:5px;background:#fff;color:#12343b;font:600 15px var(--fx-instrument),sans-serif;letter-spacing:-.02em;cursor:pointer;box-shadow:0 2px 10px rgb(0 30 40/.25)}
 & .end{position:absolute;inset:auto max(18px,3cqw) max(10px,1cqw);display:flex;justify-content:space-between;align-items:center;gap:8px 20px;flex-wrap:wrap;color:#fff;font-size:14px;font-weight:500;text-shadow:0 1px 3px rgb(0 40 50/.65),0 0 12px rgb(0 40 50/.4);pointer-events:none}
 & .foot::after{content:"";position:absolute;inset:auto 0 0;height:max(64px,5cqw);z-index:-1;pointer-events:none;background:linear-gradient(transparent,color-mix(in srgb,var(--sea),#00141c 55%) 62%);opacity:.86}
 & .end a{display:inline-block;padding:8px 0;margin-left:20px;pointer-events:auto}
 & .end span+span a:first-child{margin-left:0}
 @container (max-width:720px){
  & .pre{grid-template-columns:1fr;min-height:0}
  & .pre>div{padding:28px 18px}
  & .pre img{aspect-ratio:4/3}
  & .foot{height:max(610px,var(--h))}
  & .over{grid-template-columns:1fr;gap:16px}
  & dl{gap:4px 14px;margin:0}
  & dd a{display:inline-flex;align-items:center;min-height:44px;padding-top:0;padding-bottom:0}
  & .end a{display:inline-flex;align-items:center;min-height:44px;padding-top:0;padding-bottom:0}
  & .say{display:grid}
  & .say h4{margin-bottom:14px}
  & .foot::after{height:118px}
  & .slot{top:50%;height:25%}
  & .end{font-size:14px}
 }
}`,
  wire,
};
