import { sheet } from "../canvas2d";

// The ball, worked out per pixel: a black gloss sphere with an 8 on one side
// and, on the other, a window into dark blue liquid with a triangle in it.

export const VS = `attribute vec2 p;varying vec2 q;void main(){q=p;gl_Position=vec4(p/1.3,0.,1.);}`;

export const FS = `
precision highp float;
varying vec2 q;
uniform vec2 px;
uniform mat3 turn;
uniform float up, twist, swirl, floorY;
uniform sampler2D face, eight;
const float A = .56;
float box(vec2 p, vec2 b, float s){ vec2 d = abs(p) - b; return 1. - smoothstep(-s, s, max(d.x, d.y)); }
// The room it's sitting in: a big window, a strip light, lilac everywhere else.
vec3 room(vec3 r){
  vec3 c = mix(vec3(.30,.20,.62), vec3(.86,.80,1.), smoothstep(-.35,.9,r.y));
  c = mix(c, vec3(.98,.55,.30), smoothstep(-.1,-.75,r.y)*.75);
  float k = smoothstep(0.,.12,r.z);
  vec2 w = r.xy/(abs(r.z)+.55);
  float pane = box(w-vec2(-.62,.74), vec2(.40,.30), .02);
  pane *= 1. - .93*max(1.-smoothstep(.012,.022,abs(w.x+.62)), 1.-smoothstep(.012,.022,abs(w.y-.74)));
  c += k*pane*2.9*vec3(1.,.98,.94);
  c += k*box(w-vec2(.86,.2), vec2(.05,.55), .03)*1.2*vec3(1.,.86,.8);
  return c;
}
void main(){
  float r2 = dot(q,q);
  float edge = 1.5/px.x;
  float r = sqrt(r2);
  if (r > 1.0 + edge*2.) {
    // Its shadow on the table.
    vec2 s = vec2(q.x*.86, (q.y - floorY)*4.6);
    float d = length(s);
    float a = .46*(1.-smoothstep(.12,1.05,d)) + .34*(1.-smoothstep(.0,.42,d));
    gl_FragColor = vec4(vec3(.14,.05,.36)*a, a);
    return;
  }
  vec3 n = vec3(q, sqrt(max(0.,1.-r2)));
  vec3 l = n*turn;
  vec3 v = vec3(0.,0.,1.);
  vec3 rf = reflect(-v, n);
  float fr = .045 + .955*pow(1.-n.z, 4.2);
  vec3 base = vec3(.012,.010,.02);
  float gloss = 1.;
  // The 8.
  float e = length(l.xy);
  if (l.z > 0. && e < A) {
    float m = 1.-smoothstep(A-.012, A, e);
    vec4 t = texture2D(eight, l.xy/A*.5+.5);
    base = mix(base, mix(vec3(.93,.91,.86), vec3(.03,.02,.05), t.a)*(.92+.26*n.y), m);
    gloss = mix(1.,.85,m);
  }
  // The window.
  if (l.z < 0. && e < A) {
    vec3 vd = v*turn;
    vec3 ins = refract(-vd, l, .74);
    // Follow the light down to where the triangle is.
    float far = mix(.62,.035,up);
    vec2 h = l.xy + ins.xy/max(.35,abs(ins.z))*far;
    h.x = -h.x;
    float c = cos(twist), s = sin(twist);
    vec2 uv = mat2(c,-s,s,c)*h/.525;
    float blur = (1.-up)*4.5;
    vec4 t = texture2D(face, uv*.5+.5, blur - .6);
    float in1 = step(abs(uv.x),.999)*step(abs(uv.y),.999);
    vec3 ink = mix(vec3(.015,.02,.10), vec3(.05,.08,.30), .5+.5*l.y);
    ink += .035*sin(vec3(1.,2.,3.)+swirl*2.+h.x*7.+sin(h.y*6.+swirl*3.)*1.6)*vec3(.4,.6,1.6);
    float clear = smoothstep(0.,1.,up);
    vec3 tri = t.a > 0. ? t.rgb/max(t.a,.001) : vec3(0.);
    vec3 col = mix(ink, mix(ink, tri*(1.12+.16*n.y), .12+.88*clear), t.a*in1);
    // Deep at the rim, and a bevelled ring to hold the glass in.
    col *= mix(1., .35, smoothstep(A*.72, A*.93, e));
    float ring = smoothstep(A*.915, A*.93, e);
    vec3 bevel = mix(vec3(.02), vec3(.5,.45,.7), smoothstep(.2,1.,dot(normalize(vec3(-l.xy,.4)*1.), normalize(vec3(.5,-.8,.4)))));
    base = mix(col, bevel*.5, ring);
    gloss = mix(.62, 1., ring);
    fr = mix(max(fr,.05)*.8, fr, ring);
  }
  vec3 c = base + room(rf)*fr*gloss;
  c += pow(max(0.,dot(rf, normalize(vec3(-.45,.62,.65)))), 60.)*.12;
  c *= .82 + .18*smoothstep(-1.,.3,n.y);
  c = c/(1.+max(vec3(0.),c-.8)*.6);
  float a = 1.-smoothstep(1.-edge, 1.+edge*.6, r);
  gl_FragColor = vec4(c*a, a);
}`;

/** The 8, for the front. */
export function eight(font: string) {
  const { c, g } = sheet(512, 512);
  g.font = `900 370px ${font}`;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  const m = g.measureText("8");
  g.fillText("8", 256, 256 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  return c;
}

/** The triangle with the answer on it, a row at a time, narrow row first. */
export function triangle(rows: string[], font: string) {
  const { c, g } = sheet(1024, 1024);
  // Corners at 12, 4 and 8 o'clock, taken off a bit.
  const P = [0, 1, 2].map((i) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
    return [512 + Math.cos(a) * 500, 560 + Math.sin(a) * 500];
  });
  const path = (inset: number) => {
    const q = P.map(([x, y]) => [512 + (x - 512) * inset, 560 + (y - 560) * inset]);
    g.beginPath();
    g.moveTo((q[2][0] + q[0][0]) / 2, (q[2][1] + q[0][1]) / 2);
    for (let i = 0; i < 3; i++) g.arcTo(q[i][0], q[i][1], q[(i + 1) % 3][0], q[(i + 1) % 3][1], 46 * inset);
    g.closePath();
  };
  path(1);
  const f = g.createLinearGradient(0, 60, 0, 820);
  f.addColorStop(0, "#5f86ff");
  f.addColorStop(1, "#2543d8");
  g.fillStyle = f;
  g.fill();
  path(0.93);
  g.fillStyle = "#2f51ea";
  g.fill();
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  // Each row's as big as the triangle lets it be at that height.
  const sizes = rows.map((r) => {
    g.font = `800 100px ${font}`;
    return g.measureText(r).width / 100;
  });
  let best = { top: 0, px: [] as number[], score: 0 };
  for (let start = 250; start < 480; start += 10) {
    let y = start;
    const px: number[] = [];
    let ok = true;
    for (let i = 0; i < rows.length; i++) {
      // Half the width at the top of this row's letters.
      const room = (y - 60 - 58) * 1.155 * 0.9;
      const p = Math.min(178, room / sizes[i]);
      px.push(p);
      y += p * 0.96 + 12;
      if (p < 40) ok = false;
    }
    const score = ok && y < 790 ? Math.min(...px) * 3 + px.reduce((a, b) => a + b, 0) : 0;
    if (score > best.score) best = { top: start, px, score };
  }
  let y = best.top;
  best.px.forEach((p, i) => {
    g.font = `800 ${p}px ${font}`;
    y += p * 0.76;
    g.fillText(rows[i], 512, y);
    y += p * 0.2 + 12;
  });
  return c;
}
