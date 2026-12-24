"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { DemoProps } from "@/components/DemoGallery";
import t from "../transitions/demos.module.css";
import { Ghost } from "../features/CursorDemos";
import { localPoint, useGhostScript } from "../features/pointer";
import { clamp } from "../transitions/motion";
import { dprFor, family, fontReady, loadImage, program, settled, spring, still, texture, useFrameSize, useLoop, useReset, type Spring } from "./showpiece";
import s from "./tabs.module.css";

/* ------------------------------------------------------------------ */
/* N26. Tabs nav. The book that's left on the table in a guesthouse,    */
/* with index tabs cut into its pages. Every leaf is a bending sheet in */
/* WebGL: the pulled edge leads, the spine follows, light runs over the */
/* curl. Skip ahead three tabs and three leaves riffle past. A turned   */
/* page takes its tab with it, so the way back is on the left.          */
/* On a phone it's a wall pad: the leaf goes up and over the top.       */
/* ------------------------------------------------------------------ */

type Page = { id: string; title: string; text: string; rows: [string, string][]; ask: string; done: string; photo?: string; fx: number };
const PAGES: Page[] = [
  { id: "House", title: "A house with its feet in the sea", text: "A customs man built it in 1911 to watch for smugglers. His wife, it turned out, was one.", rows: [["Rooms", "Four"], ["Tables", "One, long"], ["Neighbours", "Mostly gulls"]], ask: "Ask if we’re free", done: "We’ll write back today", photo: "pc-cove", fx: 0.62 },
  { id: "Rooms", title: "Four rooms, windows open", text: "The sea is the only thing you’ll hear, apart from whoever has the room above.", rows: [["The Blue", "€95"], ["The Low One, mind the beam", "€80"], ["The Tower", "€120"]], ask: "Hold the Tower for me", done: "Held until tomorrow", photo: "pc-room", fx: 0.72 },
  { id: "Breakfast", title: "Breakfast is until eleven", text: "Later, if you were out late and have a story. Figs from the tree, bread from Carmela, coffee from the big pot.", rows: [["Included", "Always"], ["Eggs", "Ask the hens"], ["Kippers", "Thursdays"]], ask: "Tell us what you can’t eat", done: "Noted, we’ll ask on the day", photo: "pc-breakfast", fx: 0.42 },
  { id: "Walks", title: "To the light and back", text: "Six kilometres on the cliff path. The keeper’s gone but his kettle still works. Take the coat by the door.", rows: [["The lighthouse", "2 h"], ["The far beach", "3 h"], ["The bar", "9 min"]], ask: "Borrow the good boots", done: "They’ll be by the door", photo: "pc-lighthouse", fx: 0.72 },
  { id: "Arrive", title: "The last bus is at 19:40", text: "It stops by the church. We’ll hear it and come down with the barrow for your bags.", rows: [["By car", "Park by the wall"], ["By bus", "Line 7, last stop"], ["By boat", "Shout first"]], ask: "Meet me off the bus", done: "See you at the church", fx: 0.5 },
];
const N = PAGES.length;
const PINK = "#ee5262";
const TEAL = "#0e6f75";
const PAPER = "#fbf2df";
const TABS = [PINK, "#8ccbc4", "#f7b7b4", "#e9f1e4", "#f4c55c"];

const VS = `
attribute vec2 a;
uniform vec2 R; uniform vec2 O; uniform vec2 S; uniform float p; uniform float tall; uniform float zo; uniform float t0;
varying vec2 st; varying float th; varying float X;
float bend(float s){
  // The edge that's pulled goes first and the spine comes last.
  float q = p*2.05 - .9*(1.-s) - .15*abs(a.y-t0);
  q = clamp(q, 0., 1.);
  return 3.14159265*(q*q*(3.-2.*q));
}
void main(){
  float x = 0.; float z = 0.; float ds = a.x*S.x/24.;
  for(int i=0;i<24;i++){ float h = bend(a.x*(float(i)+.5)/24.); x += cos(h)*ds; z += sin(h)*ds; }
  st = a; th = bend(a.x); X = x;
  vec2 q = tall > .5 ? vec2(O.x + a.y*S.y, O.y + x) : vec2(O.x + x, O.y + a.y*S.y);
  z += zo;
  float w = 1. - z/2600.;
  vec2 c = (q - R*.5)/(R*.5);
  gl_Position = vec4(c.x, -c.y, -z/3000.*w, w);
}`;
const FS = `
precision highp float;
varying vec2 st; varying float th; varying float X;
uniform sampler2D F; uniform sampler2D B; uniform vec2 S; uniform float page; uniform float tall; uniform float pull; uniform vec3 sh[5]; uniform float rest;
void main(){
  // On the pad a leaf goes up, over the top and down behind.
  if(tall > .5 && X < -5.) discard;
  bool front = cos(th) > 0.;
  float s = st.x*S.x;
  // The tab slides out of the page a little when it's wanted.
  if(s > page) s = max(page + 3., s - pull*12.);
  float u = s/S.x;
  vec2 uv = tall > .5 ? vec2(st.y, front ? u : 1.-u) : vec2(front ? u : 1.-u, st.y);
  vec4 c = front ? texture2D(F, uv) : texture2D(B, uv);
  if(c.a < .4) discard;
  float n = abs(cos(th));
  float side = sin(th);
  float l = mix(.66, 1., n) + (front ? -.1 : .1)*side;
  l += .16*pow(max(0., side), 3.)*(front ? 0. : 1.);
  if(rest > .5){
    float k = 0.;
    for(int i=0;i<5;i++){
      vec3 q = sh[i];
      if(q.z < .5) continue;
      float same = step(0., q.x*X);
      float over = abs(X) - abs(q.x);
      float soft = 10. + q.y*.55;
      float m = same*(over < 0. ? 1. : exp(-over/soft)) + (1.-same)*exp(-abs(X)/(soft*.6))*.5;
      k = max(k, m*(.42 - .22*clamp(q.y/page, 0., 1.)));
    }
    l *= 1. - k;
  }
  gl_FragColor = vec4(c.rgb*l*c.a, c.a);
}`;

const bendAt = (p: number, q: number) => {
  const v = clamp(p * 2.05 - 0.9 * (1 - q) - 0.04);
  return Math.PI * v * v * (3 - 2 * v);
};

type Kit = { gl: WebGLRenderingContext; u: (n: string) => WebGLUniformLocation | null; count: number; fronts: (WebGLTexture | null)[]; backs: (WebGLTexture | null)[] };

function wrapText(g: CanvasRenderingContext2D, text: string, w: number) {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (g.measureText(next).width > w && line) {
      out.push(line);
      line = word;
    } else line = next;
  }
  return [...out, line];
}

export function TabsNavDemo({ playKey }: DemoProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const askRef = useRef<HTMLButtonElement>(null);
  const tabs = useRef<Array<HTMLAnchorElement | null>>([]);
  const kit = useRef<Kit | null>(null);
  const [page, setPage] = useState(0);
  const [asked, setAsked] = useState<string[]>([]);
  const [flat, setFlat] = useState(false);
  const st = useRef({
    w: 0,
    h: 0,
    k: 1,
    tall: false,
    page: 0,
    peek: -1,
    asked: [] as string[],
    art: {} as Record<string, HTMLImageElement>,
    fonts: ["serif", "sans-serif"],
    box: { x: 0, y: 0, w: 0, h: 0, tab: 0 },
    ask: PAGES.map(() => ({ x: 0, y: 0, w: 0, h: 0 })),
    leaves: PAGES.map(() => ({ p: { x: 0, v: 0 } as Spring, pull: { x: 0, v: 0 } as Spring })),
    drag: null as null | { k: number; x: number; y: number; amt: number; v: number; t: number },
    dragged: false,
    t0: 0.5,
    ready: false,
  });

  /* ---------- printing the pages ---------- */

  const sheet = (w: number, h: number) => {
    const c = st.current;
    const cv = document.createElement("canvas");
    cv.width = Math.round(w * c.k);
    cv.height = Math.round(h * c.k);
    const g = cv.getContext("2d");
    g?.scale(cv.width / w, cv.height / h);
    return { cv, g };
  };
  const picture = (g: CanvasRenderingContext2D, i: number, x: number, y: number, w: number, h: number) => {
    const p = PAGES[i];
    const im = p.photo ? st.current.art[p.photo] : null;
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    if (im) {
      // Past the print's own border, so the ink runs to the edge.
      const k = Math.max(w / (im.naturalWidth * 0.94), h / (im.naturalHeight * 0.92));
      const iw = im.naturalWidth * k;
      const ih = im.naturalHeight * k;
      const dx = clamp(w / 2 - iw * p.fx, w - iw * 0.97, -iw * 0.03);
      g.drawImage(im, x + dx, y + (h - ih) / 2, iw, ih);
    } else {
      // The map: drawn in the same two inks.
      const k = Math.max(w, h) / 100;
      g.translate(x + (w - k * 100) / 2, y + (h - k * 100) * 0.5);
      g.scale(k, k);
      g.fillStyle = TEAL;
      g.fillRect(0, 0, 100, 100);
      g.strokeStyle = PAPER;
      g.lineWidth = 0.5;
      for (let r = 0; r < 9; r++) {
        g.globalAlpha = 0.5;
        g.beginPath();
        for (let q = -5; q <= 105; q += 5) g.lineTo(q, 8 + r * 4.2 + Math.sin(q * 0.35 + r * 1.9) * 1.1);
        g.stroke();
      }
      g.globalAlpha = 1;
      g.fillStyle = PAPER;
      g.beginPath();
      g.moveTo(-2, 58);
      g.bezierCurveTo(10, 44, 20, 56, 30, 46);
      g.bezierCurveTo(37, 38, 45, 26, 56, 32);
      g.bezierCurveTo(66, 38, 58, 50, 70, 50);
      g.bezierCurveTo(82, 50, 84, 34, 102, 36);
      g.lineTo(102, 102);
      g.lineTo(-2, 102);
      g.fill();
      // Fields: strips of pink, hatched the way a farmer would plough them.
      g.lineCap = "butt";
      for (const [fx, fy, fw, fh, turn] of [[4, 66, 24, 17, -0.12], [8, 86, 30, 16, 0.06], [74, 76, 26, 15, 0.16], [78, 55, 22, 14, -0.2], [68, 93, 30, 12, -0.05]]) {
        g.save();
        g.translate(fx, fy);
        g.rotate(turn);
        g.fillStyle = "#f7b7b4";
        g.fillRect(0, 0, fw, fh);
        g.strokeStyle = PAPER;
        g.lineWidth = 0.9;
        for (let q = 2; q < fw; q += 2.6) {
          g.beginPath();
          g.moveTo(q, 0);
          g.lineTo(q, fh);
          g.stroke();
        }
        g.restore();
      }
      g.strokeStyle = PINK;
      g.lineWidth = 2.2;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(36, 104);
      g.bezierCurveTo(40, 84, 62, 86, 60, 70);
      g.bezierCurveTo(58, 58, 44, 60, 50, 44);
      g.stroke();
      g.setLineDash([0.4, 3.4]);
      g.strokeStyle = TEAL;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(60, 72);
      g.bezierCurveTo(74, 70, 78, 60, 90, 44);
      g.stroke();
      g.setLineDash([]);
      const house = (a: number, b: number, z: number, roof: string) => {
        g.fillStyle = "#fff";
        g.strokeStyle = TEAL;
        g.lineWidth = 0.8;
        g.fillRect(a - z, b - z, z * 2, z * 1.5);
        g.strokeRect(a - z, b - z, z * 2, z * 1.5);
        g.fillStyle = roof;
        g.beginPath();
        g.moveTo(a - z * 1.35, b - z);
        g.lineTo(a, b - z * 2.1);
        g.lineTo(a + z * 1.35, b - z);
        g.closePath();
        g.fill();
        g.stroke();
        g.fillStyle = TEAL;
        g.fillRect(a - z * 0.25, b - z * 0.3, z * 0.5, z * 0.8);
      };
      house(50, 42, 4.6, PINK);
      house(66, 72, 3.4, TEAL);
      g.fillStyle = TEAL;
      g.fillRect(65.2, 58.4, 1.6, 7);
      g.fillRect(63.4, 60.2, 5.2, 1.4);
      g.fillStyle = TEAL;
      g.font = `5.4px ${st.current.fonts[0]}`;
      g.fillText("us", 40, 51);
      g.fillText("church", 72, 73);
      g.fillText("light", 85, 53);
    }
    g.restore();
  };
  const words = (g: CanvasRenderingContext2D, i: number, x: number, y: number, w: number, h: number) => {
    const c = st.current;
    const p = PAGES[i];
    const [serif, sans] = c.fonts;
    const u = c.tall ? w : Math.min(w, h * 1.05);
    let size = c.tall ? Math.min(w * 0.098, h * 0.125) : u * 0.118;
    g.textBaseline = "alphabetic";
    g.font = `${size}px ${serif}`;
    g.letterSpacing = `${(-size * 0.025).toFixed(2)}px`;
    let lines = wrapText(g, p.title, w);
    if (lines.length > 3) {
      size *= 0.86;
      g.font = `${size}px ${serif}`;
      lines = wrapText(g, p.title, w);
    }
    let yy = y + size * 0.8;
    for (const l of lines) {
      // Two passes of ink, never quite lined up.
      g.fillStyle = PINK;
      g.globalAlpha = 0.55;
      g.fillText(l, x + size * 0.028, yy + size * 0.02);
      g.globalAlpha = 1;
      g.fillStyle = TEAL;
      g.fillText(l, x, yy);
      yy += size * 1.02;
    }
    g.letterSpacing = "0px";
    const body = Math.max(c.tall ? 16 : 15, u * (c.tall ? 0.0315 : 0.037));
    g.font = `500 ${body}px ${sans}`;
    g.fillStyle = "#0b4a4f";
    yy += c.tall ? -size * 0.1 : size * 0.12;
    yy += body * 0.6;
    for (const l of wrapText(g, p.text, Math.min(w, body * 27))) {
      g.fillText(l, x, yy);
      yy += body * 1.42;
    }
    // Then the list and the button, hung from the bottom of the page.
    const bh = Math.max(46, u * 0.085);
    const rowH = Math.max(c.tall && h < 330 ? 25 : 28, body * 2.05);
    const base = y + h;
    let ry = base - bh - Math.max(10, u * 0.035) - rowH * p.rows.length;
    for (const [a, b] of p.rows) {
      g.strokeStyle = TEAL;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x, ry);
      g.lineTo(x + w, ry);
      g.stroke();
      g.fillStyle = "#0b4a4f";
      g.font = `700 ${body}px ${sans}`;
      g.fillText(a, x, ry + rowH * 0.66);
      g.font = `500 ${body}px ${sans}`;
      g.textAlign = "right";
      g.fillText(b, x + w, ry + rowH * 0.66);
      g.textAlign = "left";
      ry += rowH;
    }
    const on = c.asked.includes(p.id);
    g.fillStyle = on ? PAPER : TEAL;
    g.strokeStyle = TEAL;
    g.lineWidth = 2;
    g.fillRect(x, base - bh, w, bh);
    g.strokeRect(x + 1, base - bh + 1, w - 2, bh - 2);
    g.fillStyle = on ? TEAL : "#fff";
    g.font = `700 ${body * 1.04}px ${sans}`;
    g.textAlign = "center";
    g.fillText(on ? p.done : p.ask, x + w / 2, base - bh / 2 + body * 0.36);
    g.textAlign = "left";
    c.ask[i] = { x, y: base - bh, w, h: bh };
  };
  const stock = (g: CanvasRenderingContext2D, x: number, w: number, h: number, spine: "left" | "right" | "top") => {
    g.fillStyle = PAPER;
    g.fillRect(x, 0, w, h);
    // Fibres, the same every time.
    g.fillStyle = "#0e6f75";
    for (let i = 0; i < 240; i++) {
      g.globalAlpha = 0.03 + (i % 5) * 0.008;
      g.fillRect(x + ((i * 137.5) % w), (i * 71.3) % h, 1 + (i % 3), 1);
    }
    g.globalAlpha = 1;
    return () => {
      const d = spine === "top" ? g.createLinearGradient(0, 0, 0, 50) : spine === "left" ? g.createLinearGradient(x, 0, x + w * 0.16, 0) : g.createLinearGradient(x + w, 0, x + w - w * 0.16, 0);
      d.addColorStop(0, "rgb(40 20 30 / 0.42)");
      d.addColorStop(0.3, "rgb(40 20 30 / 0.12)");
      d.addColorStop(1, "rgb(40 20 30 / 0)");
      g.fillStyle = d;
      g.fillRect(x, 0, w, h);
    };
  };
  const tabRect = (i: number, h: number) => ({ y: h * (0.045 + i * 0.184), h: h * 0.166 });
  const tab = (g: CanvasRenderingContext2D, i: number, side: "left" | "right", w: number, h: number) => {
    const { tab: tw } = st.current.box;
    const r = tabRect(i, h);
    g.fillStyle = TABS[i];
    g.beginPath();
    if (side === "right") g.roundRect(w - 14, r.y, tw - 14 + 14, r.h, [0, 9, 9, 0]);
    else g.roundRect(14, r.y, tw - 14 + 14, r.h, [9, 0, 0, 9]);
    g.fill();
    g.save();
    g.translate(side === "right" ? w + (tw - 14) / 2 : 14 + (tw - 14) / 2, r.y + r.h / 2);
    g.rotate(Math.PI / 2);
    g.font = `700 ${Math.max(14, Math.min(18, h * 0.026))}px ${st.current.fonts[1]}`;
    g.fillStyle = "#083a3e";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(PAGES[i].id, 0, 1);
    g.restore();
  };

  const print = (only = -1) => {
    const c = st.current;
    const K = kit.current;
    if (!K || !c.ready || !c.box.w) return;
    const { w, h, tab: tw } = c.box;
    const put = (tx: WebGLTexture | null, cv: HTMLCanvasElement) => {
      K.gl.bindTexture(K.gl.TEXTURE_2D, tx);
      K.gl.pixelStorei(K.gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
      K.gl.texImage2D(K.gl.TEXTURE_2D, 0, K.gl.RGBA, K.gl.RGBA, K.gl.UNSIGNED_BYTE, cv);
    };
    PAGES.forEach((_, i) => {
      if (only >= 0 && only !== i) return;
      const { cv, g } = sheet(w + tw, h);
      if (!g) return;
      if (c.tall) {
        const end = stock(g, 0, w, h, "top");
        const pic = h < 540 ? 0.22 : 0.4;
        picture(g, i, 0, 0, w, h * pic);
        words(g, i, w * 0.055, h * pic + w * 0.055, w * 0.89, h * (1 - pic) - w * 0.11);
        end();
      } else {
        tab(g, i, "right", w, h);
        const end = stock(g, 0, w, h, "left");
        g.fillStyle = TABS[i];
        const r = tabRect(i, h);
        g.fillRect(w - 13, r.y, 13, r.h);
        words(g, i, w * 0.1, h * 0.085, w * 0.8, h * 0.83);
        end();
      }
      put(K.fronts[i], cv);
    });
    if (only >= 0) return;
    // Backs: b[0] is inside the cover, b[i] is the back of leaf i-1.
    for (let i = 0; i < N; i++) {
      const { cv, g } = sheet(w + tw, h);
      if (!g) continue;
      if (c.tall) stock(g, 0, w, h, "top");
      else {
        if (i) tab(g, i - 1, "left", w, h);
        const end = stock(g, tw, w, h, "right");
        picture(g, i, tw, 0, w, h);
        end();
        if (i) {
          const r = tabRect(i - 1, h);
          g.fillStyle = TABS[i - 1];
          g.fillRect(tw, r.y, 13, r.h);
        }
      }
      put(K.backs[i], cv);
    }
  };

  /* ---------- the book ---------- */

  const draw = () => {
    const c = st.current;
    const K = kit.current;
    if (!K || !c.ready || !c.box.w) return;
    const { gl, u } = K;
    const { x, y, w, h, tab: tw } = c.box;
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(u("R"), c.w, c.h);
    gl.uniform2f(u("O"), x, y);
    // s runs away from the spine, t along it.
    const long = c.tall ? h : w;
    gl.uniform2f(u("S"), long + tw, c.tall ? w : h);
    gl.uniform1f(u("page"), long);
    gl.uniform1f(u("tall"), c.tall ? 1 : 0);
    gl.uniform1f(u("t0"), c.t0);
    const sh = new Float32Array(15);
    c.leaves.forEach((lf, i) => {
      const p = lf.p.x;
      if (i >= N - 1 || p < 0.004 || p > 0.996) return;
      let ex = 0;
      let ez = 0;
      for (let j = 0; j < 24; j++) {
        const a = bendAt(p, (j + 0.5) / 24);
        ex += (Math.cos(a) * long) / 24;
        ez += (Math.sin(a) * long) / 24;
      }
      sh.set([ex, ez, 1], i * 3);
    });
    gl.uniform3fv(u("sh[0]"), sh);
    const one = (p: number, z: number, front: number, back: number, pull: number) => {
      gl.uniform1f(u("p"), p);
      gl.uniform1f(u("zo"), z);
      gl.uniform1f(u("pull"), pull);
      gl.uniform1f(u("rest"), p < 0.004 || p > 0.996 ? 1 : 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, K.fronts[front]);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, K.backs[back]);
      gl.drawElements(gl.TRIANGLES, K.count, gl.UNSIGNED_SHORT, 0);
    };
    if (!c.tall) one(1, 0, 0, 0, 0);
    one(0, 0, N - 1, 0, c.leaves[N - 1].pull.x);
    for (let i = N - 2; i >= 0; i--) {
      const p = clamp(c.leaves[i].p.x);
      one(p, (1 - p) * (N - i) * 0.9 + p * (i + 1) * 0.9, i, i + 1, c.leaves[i].pull.x);
    }
    gl.activeTexture(gl.TEXTURE0);
  };

  /** Where each leaf should be: turned if it comes before the page you're on. */
  const target = (i: number) => {
    const c = st.current;
    const at = i < c.page ? 1 : 0;
    const d = c.drag;
    if (d && d.k !== c.page) {
      const fwd = d.k > c.page;
      const [lo, hi] = fwd ? [c.page, d.k] : [d.k, c.page];
      if (i >= lo && i < hi) {
        const rank = fwd ? i - lo : hi - 1 - i;
        const a = clamp(d.amt * (1 + (hi - lo - 1) * 0.12) - rank * 0.12);
        return fwd ? a : 1 - a;
      }
    } else if (c.peek >= 0 && c.peek !== c.page && !still()) {
      // Pointing at a tab lifts the edge of what would turn.
      if (c.peek > c.page && i >= c.page && i < c.peek) return 0.13 - (i - c.page) * 0.018;
      if (c.peek < c.page && i < c.page && i >= c.peek) return 0.87 + (c.page - 1 - i) * 0.018;
    }
    return at;
  };

  const wake = useLoop(frameRef, (dt) => {
    const c = st.current;
    let busy = false;
    const turning = c.leaves.map((l, i) => target(i) - l.p.x);
    for (let i = 0; i < N - 1; i++) {
      const lf = c.leaves[i];
      let to = target(i);
      // Leaves go one after another: wait until the one on top is clear.
      const before = turning[i] > 0 ? i - 1 : i + 1;
      if (!c.drag && before >= 0 && before < N - 1 && Math.abs(turning[before]) > 0.8 && Math.sign(turning[before]) === Math.sign(turning[i])) to = lf.p.x;
      const free = !c.drag && c.peek < 0;
      spring(lf.p, to, c.drag ? 160 : free ? 21 : 60, c.drag ? 24 : free ? 8.6 : 13, dt);
      if (lf.p.x < 0 || lf.p.x > 1) {
        lf.p.x = clamp(lf.p.x);
        lf.p.v = 0;
      }
      if (!settled(lf.p, target(i), 0.0006)) busy = true;
    }
    c.leaves.forEach((lf, i) => {
      const to = i === c.page ? 1 : i === c.peek ? 0.7 : 0;
      spring(lf.pull, to, 240, 18, dt);
      if (!settled(lf.pull, to, 0.004)) busy = true;
    });
    draw();
    return busy;
  });

  const snap = () => {
    const c = st.current;
    c.leaves.forEach((l, i) => {
      l.p = { x: i < c.page ? 1 : 0, v: 0 };
      l.pull = { x: i === c.page ? 1 : 0, v: 0 };
    });
    draw();
  };

  const placeAsk = () => {
    const c = st.current;
    const b = askRef.current;
    if (!b || !c.box.w) return;
    const r = c.ask[c.page];
    b.style.cssText = `left:${(c.box.x + r.x).toFixed(1)}px;top:${(c.box.y + r.y).toFixed(1)}px;width:${r.w.toFixed(1)}px;height:${r.h.toFixed(1)}px`;
  };

  const go = (i: number) => {
    const c = st.current;
    c.peek = -1;
    c.drag = null;
    c.t0 = c.tall ? (i + 0.5) / N : 0.13 + i * 0.184;
    c.page = i;
    setPage(i);
    placeAsk();
    if (still()) snap();
    else wake();
  };

  const measure = () => {
    const c = st.current;
    const cv = canvasRef.current;
    const b = bookRef.current;
    if (!cv || !b || !c.w) return;
    const x = b.offsetLeft;
    const y = b.offsetTop;
    c.tall = c.w < c.h;
    c.box = c.tall ? { x, y, w: b.offsetWidth, h: b.offsetHeight, tab: 0 } : { x: x + b.offsetWidth / 2, y, w: b.offsetWidth / 2, h: b.offsetHeight, tab: Math.max(46, c.w * 0.036) + 14 };
    c.k = dprFor(c.w, c.h, 3.2e6);
    cv.width = Math.round(c.w * c.k);
    cv.height = Math.round(c.h * c.k);
    print();
    placeAsk();
    snap();
  };
  useFrameSize(frameRef, (w, h) => {
    st.current.w = w;
    st.current.h = h;
    measure();
  });
  const again = useRef(measure);
  useEffect(() => {
    again.current = measure;
  });

  useEffect(() => {
    const cv = canvasRef.current;
    const f = frameRef.current;
    if (!cv || !f) return;
    let on = true;
    const gl = cv.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) {
      const id = window.setTimeout(() => setFlat(true), 0);
      return () => window.clearTimeout(id);
    }
    const { p, u } = program(gl, VS, FS);
    gl.useProgram(p);
    const nx = 56;
    const ny = 14;
    const pts: number[] = [];
    const ix: number[] = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) pts.push(i / nx, j / ny);
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i;
        ix.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1);
      }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(p, "a");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.uniform1i(u("F"), 0);
    gl.uniform1i(u("B"), 1);
    const c = st.current;
    kit.current = { gl, u, count: ix.length, fronts: PAGES.map(() => texture(gl, null)), backs: PAGES.map(() => texture(gl, null)) };
    const names = PAGES.flatMap((q) => (q.photo ? [q.photo] : []));
    Promise.all([Promise.all(names.map(loadImage)), fontReady(f, "--nv-young"), fontReady(f, "--nv-figtree", "500"), fontReady(f, "--nv-figtree", "700")])
      .then(([ims]) => {
        if (!on) return;
        ims.forEach((im, i) => (c.art[names[i]] = im));
        c.fonts = [family(f, "--nv-young"), family(f, "--nv-figtree")];
        c.ready = true;
        again.current();
      })
      .catch(() => on && setFlat(true));
    return () => {
      on = false;
      kit.current = null;
    };
  }, []);

  useReset(playKey, () => {
    const c = st.current;
    c.page = 0;
    c.peek = -1;
    c.drag = null;
    c.asked = [];
    setPage(0);
    setAsked([]);
    print();
    placeAsk();
    snap();
  });

  const ask = () => {
    const c = st.current;
    const id = PAGES[page].id;
    c.asked = c.asked.includes(id) ? c.asked.filter((x) => x !== id) : [...c.asked, id];
    setAsked(c.asked);
    print(page);
    draw();
  };

  const drop = () => {
    const c = st.current;
    const d = c.drag;
    if (!d) return;
    c.drag = null;
    if (d.k !== c.page && (d.amt > 0.3 || (d.amt > 0.06 && d.v > 0.9))) go(d.k);
    else wake();
  };

  useGhostScript(frameRef, ghostRef, playKey, async (g) => {
    const f = frameRef.current;
    if (!f) return;
    const tall = f.offsetWidth < f.offsetHeight;
    await g.wait(700);
    await g.move(tabs.current[1], 900);
    await g.wait(450);
    await g.click();
    await g.wait(1900);
    // Then take one by the tab and pull it across.
    await g.move(tabs.current[2], 700);
    g.down();
    const r = tabs.current[2];
    const y = r ? (r.offsetTop + r.offsetHeight / 2) / f.offsetHeight : 0.5;
    await g.move(tall ? [0.5, 0.25] : [0.3, y - 0.04], 1500);
    g.up();
    await g.wait(1500);
    await g.move(tabs.current[4], 800);
    await g.click();
    await g.wait(2000);
    await g.move(tabs.current[0], 1000);
    await g.click();
    await g.wait(2400);
  });

  const p = PAGES[page];

  return (
    <div
      ref={frameRef}
      className={cx(t.frame, s.tb, flat && s.flat)}
      onPointerMove={(e) => {
        const c = st.current;
        const d = c.drag;
        const f = frameRef.current;
        if (!d || !f) return;
        const q = localPoint(f, e.clientX, e.clientY);
        const span = c.tall ? c.box.h * 0.9 : c.box.w * 1.7;
        const way = d.k > c.page ? -1 : 1;
        const amt = clamp(((c.tall ? q.y - d.y : q.x - d.x) * way) / span);
        const dt = Math.max(0.004, (e.timeStamp - d.t) / 1000);
        d.v = d.v * 0.6 + ((amt - d.amt) / dt) * 0.4;
        d.t = e.timeStamp;
        d.amt = amt;
        if (amt > 0.02) c.dragged = true;
        wake();
      }}
      onPointerUp={drop}
      onPointerCancel={drop}
      onPointerLeave={drop}
    >
      <p className={s.brand}>
        <b>Casa Marola</b>
        <span>The book on the hall table</span>
      </p>
      <div ref={bookRef} className={s.book} />
      {/* eslint-disable-next-line @next/next/no-img-element -- only without WebGL */}
      {flat && <img className={s.plate} src={`/studio/media/${p.photo ?? "pc-cove"}.webp`} alt="" />}
      <canvas ref={canvasRef} aria-hidden="true" />
      <section className={s.words} aria-label={p.id} aria-live="polite">
        <h3>{p.title}</h3>
        <p>{p.text}</p>
        <dl>
          {p.rows.map(([a, b]) => (
            <div key={a}>
              <dt>{a}</dt>
              <dd>{b}</dd>
            </div>
          ))}
        </dl>
      </section>
      <button ref={askRef} type="button" className={s.ask} aria-pressed={asked.includes(p.id)} onClick={ask}>
        <span>{asked.includes(p.id) ? p.done : p.ask}</span>
      </button>
      <nav className={s.tabs} aria-label="Casa Marola">
        {PAGES.map((x, i) => (
          <a
            key={x.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            href={`#${x.id.toLowerCase()}`}
            draggable={false}
            className={cx(i < page && s.turned)}
            style={{ ["--i" as string]: i, ["--tone" as string]: TABS[i] }}
            aria-current={page === i ? "page" : undefined}
            onPointerDown={(e) => {
              const c = st.current;
              const f = frameRef.current;
              c.dragged = false;
              if (!f || still() || i === c.page) return;
              const q = localPoint(f, e.clientX, e.clientY);
              c.drag = { k: i, x: q.x, y: q.y, amt: 0, v: 0, t: e.timeStamp };
              c.t0 = c.tall ? (i + 0.5) / N : 0.13 + i * 0.184;
            }}
            onPointerEnter={(e) => {
              if (e.pointerType === "touch") return;
              st.current.peek = i;
              st.current.t0 = st.current.tall ? (i + 0.5) / N : 0.13 + i * 0.184;
              wake();
            }}
            onPointerLeave={() => {
              st.current.peek = -1;
              wake();
            }}
            onClick={(e) => {
              e.preventDefault();
              if (!st.current.dragged) go(i);
            }}
          >
            <span>{x.id}</span>
          </a>
        ))}
      </nav>
      <Ghost ghostRef={ghostRef} />
    </div>
  );
}
