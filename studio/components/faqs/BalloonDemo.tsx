"use client";

import { useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { fit, sheet } from "../canvas2d";
import { Ghost } from "../features/CursorDemos";
import { useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { mix, settled, spring, still, useFrameSize, useLoop, useReset, type Spring } from "../navs/showpiece";
import { NOISE, useQuad, type Quad } from "../testimonials/quad";
import s from "./balloon.module.css";

/* ------------------------------------------------------------------ */
/* Q1. Ballast. Every worry is a sandbag holding the balloon down. Ask   */
/* about one and it drops, you get a straight answer, and you go up.     */
/* By the time you've run out of questions you're above the clouds,      */
/* which is a better place to put the booking button.                    */
/* ------------------------------------------------------------------ */

const WORRIES = [
  { q: "Is it safe?", a: "Pilar has flown since 1996. She says no far more often than she says yes, and that’s the safest thing about her." },
  { q: "What if it’s windy?", a: "We don’t go. We ring the night before, and you choose another morning or have your money back." },
  { q: "I don’t like heights", a: "Nor does Pilar’s brother, and he comes most weeks. There’s no edge and no wobble. It feels as if you’re still and the country’s moving." },
  { q: "Where do we land?", a: "Nobody knows. It’s usually a field, it’s usually somebody’s, and there’s usually coffee." },
  { q: "What do I wear?", a: "Shoes you’d walk a dog in, and one more jumper than you think." },
  { q: "How long is it?", a: "An hour in the air, three all told. You’ll be home before the rest of the house is up." },
];
const N = WORRIES.length;
const INK = "#1c2148";

const FS = `precision highp float;
uniform vec2 res;uniform float alt,t;
${NOISE}
float ridge(float x,float f,float s){return (fbm(vec2(x*f+s,s*3.1))-.5);}
void main(){
  vec2 p=gl_FragCoord.xy/res;
  float wide=res.x/res.y;
  float x=p.x*wide;
  float H=mix(.43,.34,smoothstep(0.,1.,alt));
  vec2 sun=vec2(wide*.2,H+mix(.035,.17,alt));
  float far=length(vec2(x,p.y)-sun);
  // The sky: apricot at the bottom, properly blue by the time you're up there.
  float v=clamp((p.y-H)/(1.-H),0.,1.);
  vec3 low=mix(vec3(1.,.78,.6),vec3(1.,.86,.68),alt);
  vec3 midc=mix(vec3(.96,.76,.74),vec3(.78,.86,.93),alt);
  vec3 top=mix(vec3(.6,.72,.84),vec3(.36,.62,.88),alt);
  vec3 o=mix(low,midc,smoothstep(0.,.38,v));
  o=mix(o,top,smoothstep(.2,1.,v));
  float w=fbm(vec2(x*1.3+t*.006,p.y*7.));
  o=mix(o,vec3(1.,.93,.86),smoothstep(.52,.8,w)*.5*(1.-v)*smoothstep(0.,.12,v));
  o+=vec3(1.,.62,.3)*exp(-far*3.4)*.5+vec3(1.,.9,.7)*smoothstep(.052,.044,far);
  // The country, near things dropping away faster than far ones.
  for(int i=0;i<5;i++){
    float k=float(i)/4.;
    float drop=alt*mix(.04,1.5,k*k);
    float y=H-.015-k*k*.36-drop+ridge(x+float(i)*7.3+alt*k*.2,mix(1.5,.75,k),float(i)*5.7+2.)*mix(.13,.24,k);
    float in_=smoothstep(.0016,-.0016,p.y-y);
    if(in_<=0.)continue;
    float under=y-p.y;
    vec3 c=mix(vec3(.62,.66,.78),vec3(.17,.33,.27),pow(k,.8));
    c=mix(c,mix(vec3(.86,.68,.66),vec3(.42,.5,.26),k),.32);
    // Fields, squeezed by perspective, with hedges round them.
    float z=under*mix(9.,3.2,k)+.3;
    vec2 f=vec2((x+k*3.)*mix(5.5,2.2,k)/(.45+z*.5),z*4.4);
    f+=noise(f*1.3)*.5;
    vec2 id=floor(f),fr=fract(f);
    float h=hash(id+float(i)*13.);
    vec3 field=h<.3?vec3(.78,.68,.36):h<.55?vec3(.36,.52,.28):h<.8?vec3(.25,.43,.3):vec3(.6,.42,.3);
    float hedge=smoothstep(.075,.03,min(fr.x,min(1.-fr.x,min(fr.y,1.-fr.y))));
    float on=smoothstep(.3,.62,k)*smoothstep(0.,.05,under);
    c=mix(c,mix(field,vec3(.1,.22,.18),hedge*.85),on*.74);
    // Woods along the skyline of the near ones.
    float tr=noise(vec2(x*mix(60.,34.,k),float(i)))*noise(vec2(x*7.,float(i)*3.));
    c=mix(c,vec3(.09,.2,.19),smoothstep(.012+tr*.05*k,.0,under)*k*.9);
    // Light from the low sun, and the mist that sits in the valleys.
    c*=1.+.3*exp(-abs(x-sun.x)*1.4);
    float mist=exp(-under*mix(26.,7.,k))*0.+smoothstep(.0,.16,under)*.5*(1.-alt*.6)*(.55+.9*noise(vec2(x*2.2+t*.012,under*11.+float(i))));
    vec3 haze=mix(vec3(.98,.82,.74),vec3(.8,.87,.93),alt);
    c=mix(c,haze,clamp(mix(.66,.03,k)+mist*mix(1.,.55,k),0.,.93));
    o=mix(o,c,in_);
  }
  // Up through the cloud, and out on top of it.
  float above=smoothstep(.52,.74,alt);
  if(p.y<H+.03){
    float dz=.055/(H+.012-min(p.y,H+.008));
    vec2 q=vec2((x-wide*.5)*dz*3.2,dz*3.6+alt*1.4+t*.01);
    float d=fbm(q*1.5)+.35*fbm(q*4.6);
    float lit=fbm(q*1.5+vec2(-.16,.1))+.35*fbm(q*4.6+vec2(-.1,.06));
    vec3 c=mix(vec3(.6,.68,.86),vec3(1.,.93,.86),clamp(.5+(d-lit)*3.6,0.,1.));
    c=mix(c,vec3(1.,.84,.7),exp(-abs(x-sun.x)*1.3)*.55*smoothstep(.0,.2,H-p.y+.1));
    c=mix(c,mix(low,vec3(1.),.4),smoothstep(.09,0.,H-p.y));
    float gap=smoothstep(.36,.62,d);
    o=mix(o,c,above*mix(1.,gap,.42*smoothstep(.1,.34,H-p.y))*smoothstep(H+.012,H-.012,p.y));
  }
  float thick=exp(-pow((alt-.53)/.1,2.));
  float fog=fbm(vec2(x*1.8+t*.03,p.y*2.4+alt*9.));
  o=mix(o,vec3(.98,.95,.94),clamp(thick*(.35+fog*1.1),0.,.94));
  o+=(hash(gl_FragCoord.xy)-.5)*.016;
  gl_FragColor=vec4(o,1.);
}`;

/** The envelope: gores of cloth, seen from a little below. */
function envelope(R: number, k: number) {
  const { c, g } = sheet(R * 2.4, R * 2.75, k);
  g.translate(R * 1.2, R * 1.12);
  // Half-width at each height: a sphere that runs down into a neck.
  const half = (v: number) => (v < 0.42 ? Math.sqrt(Math.max(0, 1 - ((v - 0.42) / 0.42) ** 2)) : mix(1, 0.13, Math.pow((v - 0.42) / 0.58, 1.72))) * R;
  const Y = (v: number) => -R + v * R * 2.36;
  const cols = ["#e8402a", "#fff1de", "#e8402a", "#22306e", "#f6b42c", "#22306e"];
  const n = 18;
  const rows = 46;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / n) * Math.PI;
    const b = a + Math.PI / n;
    for (let r = 0; r < rows; r++) {
      const v0 = r / rows;
      const v1 = (r + 1.06) / rows;
      const vm = (v0 + v1) / 2;
      // A band of diamonds round the middle, stripes everywhere else.
      const band = vm > 0.3 && vm < 0.62;
      const step = Math.floor(((vm - 0.3) / 0.32) * 6);
      g.fillStyle = band ? cols[(i + step * (i % 2 ? 1 : 5)) % 6] : i % 2 ? cols[0] : cols[1];
      g.beginPath();
      g.moveTo(Math.sin(a) * half(v0), Y(v0));
      g.lineTo(Math.sin(b) * half(v0) + 0.4, Y(v0));
      g.lineTo(Math.sin(b) * half(v1) + 0.4, Y(v1));
      g.lineTo(Math.sin(a) * half(v1), Y(v1));
      g.fill();
    }
    // Each gore bellies out between its seams.
    const mid = (a + b) / 2;
    g.strokeStyle = `rgb(28 20 60 / ${0.16 + 0.1 * Math.abs(Math.sin(mid))})`;
    g.lineWidth = Math.max(0.8, R * 0.008);
    g.beginPath();
    for (let r = 0; r <= rows; r++) g.lineTo(Math.sin(b) * half(r / rows), Y(r / rows));
    g.stroke();
  }
  // Lit from the low sun on the left, dark underneath.
  g.globalCompositeOperation = "source-atop";
  const side = g.createLinearGradient(-R, 0, R, 0);
  side.addColorStop(0, "rgb(255 214 150 / 0.5)");
  side.addColorStop(0.3, "rgb(255 240 215 / 0.12)");
  side.addColorStop(0.62, "rgb(40 30 90 / 0.14)");
  side.addColorStop(1, "rgb(28 22 80 / 0.56)");
  g.fillStyle = side;
  g.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.8);
  const under = g.createLinearGradient(0, R * 0.3, 0, R * 1.36);
  under.addColorStop(0, "rgb(40 26 90 / 0)");
  under.addColorStop(1, "rgb(40 26 90 / 0.5)");
  g.fillStyle = under;
  g.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.8);
  g.globalCompositeOperation = "source-over";
  // The net everything hangs from.
  g.strokeStyle = "rgb(60 40 40 / 0.34)";
  g.lineWidth = Math.max(0.7, R * 0.006);
  for (const v of [0.18, 0.3, 0.62, 0.76]) {
    g.beginPath();
    g.ellipse(0, Y(v), half(v), half(v) * 0.13, 0, 0, Math.PI);
    g.stroke();
  }
  return c;
}

type Bag = { x: number; y: number; vx: number; vy: number; a: number; va: number; ax: number; ay: number; len: number; free: boolean; gone: boolean };

export function BalloonDemo({ playKey, full }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const skyRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const quadRef = useRef<Quad | null>(null);
  const [asked, setAsked] = useState<number[]>([]);
  const [look, setLook] = useState(-1);
  const [booked, setBooked] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    t: 0,
    left: 16,
    gone: 0,
    alt: { x: 0, v: 0 } as Spring,
    lift: { x: 0, v: 0 } as Spring,
    R: 100,
    cx: 0,
    cy: 0,
    skin: null as HTMLCanvasElement | null,
    bags: [] as Bag[],
    els: [] as HTMLElement[],
    sand: [] as { x: number; y: number; vx: number; vy: number; life: number }[],
  });

  /** Where the balloon is, bobbing and jolting. */
  const at = () => {
    const c = st.current;
    const bob = still() ? 0 : Math.sin(c.t * 0.9) * c.R * 0.02;
    return { x: c.cx + (still() ? 0 : Math.sin(c.t * 0.43) * c.R * 0.03), y: c.cy + bob - c.lift.x };
  };

  const paint = () => {
    const c = st.current;
    if (!c.w) return;
    const q = quadRef.current;
    if (q) {
      q.gl.uniform1f(q.u("alt"), clamp(c.alt.x));
      q.gl.uniform1f(q.u("t"), c.t);
      q.draw();
    }
    const g = canvasRef.current?.getContext("2d");
    if (!g || !c.skin) return;
    const { R } = c;
    const b = at();
    g.setTransform(c.k, 0, 0, c.k, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    const tilt = clamp(c.lift.v / 2400, -0.03, 0.03);
    // Lines from the net down to the basket.
    const by = b.y + R * 1.98;
    g.strokeStyle = "rgb(58 40 44 / 0.8)";
    g.lineWidth = Math.max(1, R * 0.011);
    for (const u of [-0.42, -0.24, -0.08, 0.08, 0.24, 0.42]) {
      g.beginPath();
      g.moveTo(b.x + u * R * 0.95, b.y + R * 1.02);
      g.lineTo(b.x + u * R * 0.52, by);
      g.stroke();
    }
    // Whoever's going up: three of them, looking out.
    [["#4b2a22", -0.13, "#f0b48f"], ["#d9a441", 0.02, "#f3c4a2"], ["#2a2030", 0.15, "#a5683f"]].forEach(([hair, u, skin], i) => {
      const x = b.x + (u as number) * R;
      const y = by - R * (0.05 + (i === 1 ? 0.03 : 0));
      g.fillStyle = ["#22306e", "#e8402a", "#f6b42c"][i];
      g.beginPath();
      g.ellipse(x, y + R * 0.09, R * 0.062, R * 0.08, 0, 0, 7);
      g.fill();
      g.fillStyle = skin as string;
      g.beginPath();
      g.arc(x, y - R * 0.01, R * 0.04, 0, 7);
      g.fill();
      g.fillStyle = hair as string;
      g.beginPath();
      g.arc(x + R * 0.006, y - R * 0.018, R * 0.042, Math.PI * 0.94, Math.PI * 2.1);
      g.fill();
    });
    // The basket, woven.
    const bw = R * 0.56;
    const bh = R * 0.31;
    g.save();
    g.translate(b.x, by);
    g.beginPath();
    g.moveTo(-bw / 2, 0);
    g.lineTo(bw / 2, 0);
    g.lineTo(bw * 0.43, bh);
    g.quadraticCurveTo(0, bh * 1.1, -bw * 0.43, bh);
    g.closePath();
    g.fillStyle = "#a8662f";
    g.fill();
    g.save();
    g.clip();
    for (let r = 0; r < 7; r++)
      for (let i = 0; i < 13; i++) {
        const x = -bw / 2 + ((i + (r % 2) * 0.5) * bw) / 12;
        g.fillStyle = (i + r) % 2 ? "rgb(255 215 150 / 0.34)" : "rgb(60 24 10 / 0.24)";
        g.beginPath();
        g.ellipse(x, ((r + 0.55) * bh) / 6.6, bw / 23, bh / 15, 0, 0, 7);
        g.fill();
      }
    const dark = g.createLinearGradient(-bw / 2, 0, bw / 2, 0);
    dark.addColorStop(0, "rgb(255 190 110 / 0.24)");
    dark.addColorStop(1, "rgb(30 14 50 / 0.5)");
    g.fillStyle = dark;
    g.fillRect(-bw, 0, bw * 2, bh * 1.2);
    g.restore();
    g.fillStyle = "#5f3417";
    g.beginPath();
    g.roundRect(-bw * 0.53, -R * 0.022, bw * 1.06, R * 0.05, R * 0.025);
    g.fill();
    g.restore();
    // Ropes to the bags, behind the cloth's edge.
    for (const q of c.bags) {
      if (q.gone || q.free) continue;
      g.strokeStyle = "rgb(58 40 44 / 0.85)";
      g.lineWidth = Math.max(1.2, R * 0.013);
      g.beginPath();
      g.moveTo(b.x + q.ax, b.y + q.ay);
      g.lineTo(q.x, q.y);
      g.stroke();
    }
    g.save();
    g.translate(b.x, b.y);
    g.rotate(tilt);
    g.drawImage(c.skin, -R * 1.2, -R * 1.12, R * 2.4, R * 2.75);
    g.restore();
    g.fillStyle = "#d9b27a";
    for (const q of c.sand) {
      g.globalAlpha = clamp(q.life * 1.6);
      g.fillRect(q.x, q.y, 2.6, 2.6);
    }
    g.globalAlpha = 1;
    c.bags.forEach((q, i) => {
      const el = c.els[i];
      if (el) el.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px) translateX(-50%) rotate(${q.a.toFixed(3)}rad)`;
    });
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    if (!c.w || !c.bags.length) return false;
    c.t += dt;
    c.left -= dt;
    spring(c.alt, c.gone / N, 2.6, 2.7, dt);
    spring(c.lift, 0, 30, 5.5, dt);
    const b = at();
    let busy = !settled(c.alt, c.gone / N, 0.002) || !settled(c.lift, 0, 0.3) || c.sand.length > 0;
    for (const q of c.bags) {
      if (q.gone) continue;
      if (q.free) {
        q.vy += 1900 * dt;
        q.y += q.vy * dt;
        q.x += q.vx * dt;
        q.a += q.va * dt;
        if (q.y > c.h + 220) q.gone = true;
        busy = true;
        continue;
      }
      // A weight on a line: pulled down, held at arm's length, pushed about a little by the air.
      const ax = b.x + q.ax;
      const ay = b.y + q.ay;
      q.vx += (still() ? 0 : Math.sin(c.t * 0.7 + q.ax * 0.03) * 5) * dt;
      q.vy += 1500 * dt;
      q.vx *= Math.exp(-dt * 0.9);
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      const dx = q.x - ax;
      const dy = q.y - ay;
      const d = Math.hypot(dx, dy) || 1;
      const nx = ax + (dx / d) * q.len;
      const ny = ay + (dy / d) * q.len;
      q.vx += (nx - q.x) / dt;
      q.vy += (ny - q.y) / dt;
      q.x = nx;
      q.y = ny;
      q.a += (-Math.atan2(dx, dy) * 0.9 - q.a) * (1 - Math.exp(-dt * 9));
    }
    for (const q of c.sand) {
      q.vy += 1300 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.life -= dt;
    }
    c.sand = c.sand.filter((q) => q.life > 0);
    paint();
    return busy || (!still() && (full || c.left > 0));
  });

  useQuad(skyRef, FS, quadRef, () => {
    paint();
    wake();
  });

  const hang = () => {
    const c = st.current;
    const up = c.w < c.h;
    const low = !up && c.h < 430;
    const spread = up ? [c.w * 0.255, c.w * 0.245, c.w * 0.255] : [c.R * (low ? 1.5 : 1.24), c.R * (low ? 0.75 : 0.78), c.R * 0.98];
    const rows = up ? [0.485, 0.59, 0.695] : low ? [0.46, 0.63, 0.8] : [0.545, 0.69, 0.825];
    const b = at();
    c.els = Array.from(frameRef.current?.querySelectorAll<HTMLElement>("[data-bag]") ?? []).sort((x, y) => +x.dataset.bag! - +y.dataset.bag!);
    c.bags = WORRIES.map((_, i) => {
      const side = i % 2 ? 1 : -1;
      const row = Math.floor(i / 2);
      const x = side * spread[row];
      // Tied on where the net is, or as near to it as the cloth goes.
      const ax = side * Math.min(Math.abs(x), c.R * 0.94);
      const ay = c.R * mix(0.5, 0.08, Math.abs(ax) / c.R);
      const y = rows[row] * c.h - b.y;
      const old = c.bags[i];
      return { ax: ax, ay, len: Math.hypot(x - ax, y - ay), x: b.x + x, y: b.y + y, vx: 0, vy: 0, a: 0, va: 0, free: old?.free ?? false, gone: old?.gone ?? false };
    });
  };

  useFrameSize(frameRef, (w, h) => {
    const c = st.current;
    c.w = w;
    c.h = h;
    fit(skyRef.current, w, h, 8e5);
    c.k = fit(canvasRef.current, w, h);
    const up = w < h;
    c.R = up ? Math.min(w * 0.34, h * 0.165) : Math.min(h * 0.232, w * 0.14);
    c.cx = up ? w * 0.5 : w * 0.715;
    c.cy = up ? h * 0.075 + c.R * 0.72 : h * 0.03 + c.R;
    c.skin = envelope(c.R, c.k);
    hang();
    paint();
    wake();
  });

  const drop = (i: number, byKey: boolean) => {
    const c = st.current;
    const q = c.bags[i];
    if (!q || q.free) return;
    q.free = true;
    q.vx += (q.ax > 0 ? 1 : -1) * 34;
    q.va = (q.ax > 0 ? 1 : -1) * 1.5;
    c.gone++;
    c.left = 16;
    if (still()) {
      q.gone = true;
      c.alt = { x: c.gone / N, v: 0 };
    } else {
      c.lift.v += c.h * 0.42;
      for (let n = 0; n < 26; n++) c.sand.push({ x: q.x + ((n * 37) % 60) - 30, y: q.y + 20 + ((n * 53) % 40), vx: ((n * 71) % 90) - 45, vy: ((n * 29) % 90) - 20, life: 0.5 + ((n * 13) % 10) / 14 });
      // The others feel it go.
      c.bags.forEach((o) => {
        if (!o.free) o.vx += Math.sign(o.ax - q.ax || 1) * 46;
      });
    }
    setAsked((v) => [...v, i]);
    setLook(i);
    if (byKey) window.setTimeout(() => (frameRef.current?.querySelector<HTMLElement>("[data-bag]:not([disabled])") ?? frameRef.current?.querySelector<HTMLElement>("[data-go]"))?.focus(), 60);
    paint();
    wake();
  };

  const again = () => {
    const c = st.current;
    c.gone = 0;
    c.alt = { x: 0, v: 0 };
    c.lift = { x: 0, v: 0 };
    c.sand = [];
    c.bags = [];
    c.left = 16;
    setAsked([]);
    setLook(-1);
    setBooked(false);
    // Once they're all back on the page.
    window.setTimeout(() => {
      hang();
      paint();
      wake();
    }, 30);
  };
  useReset(playKey, again);

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    await g.wait(1300);
    for (const [i, hold] of [[1, 2900], [2, 2900], [4, 2200], [0, 1900], [5, 1700], [3, 1500]]) {
      await g.move(f.querySelector(`[data-bag="${i}"]`), 750);
      await g.click();
      await g.wait(hold);
    }
  });

  const done = asked.length === N;
  const back = asked.indexOf(look);
  return (
    <div ref={frameRef} className={cx(t.frame, s.bl)} style={{ color: INK }}>
      <canvas ref={skyRef} aria-hidden="true" />
      <canvas ref={canvasRef} aria-hidden="true" />
      <p className={s.brand}>
        <b>Ventolera</b> balloon mornings
      </p>
      <div key={look} className={s.words} aria-live="polite">
        {look < 0 ? (
          <>
            <h3>It’s only worries holding you down.</h3>
            <p>Press one to drop it.</p>
          </>
        ) : (
          <>
            <h3 className={s.q}>{WORRIES[look].q}</h3>
            <p className={s.a}>{WORRIES[look].a}</p>
          </>
        )}
      </div>
      <div className={s.foot}>
        {done && (
          <button type="button" data-go className={s.go} onClick={() => setBooked(true)}>
            {booked ? "Demo only" : "Pick a morning"}
          </button>
        )}
        {asked.length > 1 && (
          <button type="button" onClick={() => setLook(asked[(back - 1 + asked.length) % asked.length])}>
            Read the last one again
          </button>
        )}
        {done && (
          <button type="button" onClick={again}>
            Back to earth
          </button>
        )}
      </div>
      {WORRIES.map((w, i) => (
        <button
          key={w.q}
          type="button"
          data-bag={i}
          hidden={asked.includes(i) && still()}
          disabled={asked.includes(i)}
          className={s.bag}
          style={{ "--tone": ["#d9c49c", "#cdb78d", "#e0cda8"][i % 3] } as CSSProperties}
          onClick={(e) => drop(i, e.detail === 0 && e.isTrusted)}
        >
          <span>{w.q}</span>
        </button>
      ))}
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
