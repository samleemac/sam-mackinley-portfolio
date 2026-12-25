import { sheet } from "../canvas2d";
import { seeded } from "../transitions/motion";

// A foggy night, worked out per pixel. The lamp turns, its two beams light up
// whatever fog they go through, and words only exist where there's light on them.

export const VS = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

export const FS = `
precision highp float;
uniform vec2 px, lamp, aim;
uniform vec4 rect;
uniform float turn, hold, hor, t, k;
uniform sampler2D words;
float ink = 1.;
float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x), f.y); }
float fog(vec2 p){ float a = .5, v = 0.; for(int i=0;i<4;i++){ v += a*noise(p); p = p*2.03+vec2(17.,9.); a *= .5; } return v; }
// How much light a point in the air gets. The lamp turns in the round, so side
// on the beam's long and thin, and towards you it's short, fat and dazzling.
float beam(vec2 q){
  float c = cos(turn), s = sin(turn);
  float side = c < 0. ? -1. : 1.;
  vec2 d = normalize(vec2(side*abs(aim.x), side < 0. ? aim.y : aim.y*.3));
  float l = 0.;
  for (int i=0;i<2;i++){
    float w = i == 0 ? 1. : -1.;
    vec2 e = i == 0 ? d : normalize(vec2(-d.x, side < 0. ? aim.y*.3 : aim.y));
    float along = dot(q,e);
    float far = along/max(abs(c),.06);
    float half_ = px.y*.012 + far*.155;
    float off = abs(q.x*e.y - q.y*e.x);
    float inb = step(0.,along)*(1.-smoothstep(half_*.45, half_, off));
    float core = step(0.,along)*(1.-smoothstep(0., half_*.6, off));
    float near = s*w > 0. ? 1.15 : .8;
    l += (inb*.62+core*.5)*near/(1.+ far/(px.x*.62))*smoothstep(0.,.1,abs(c)+.02);
  }
  return l;
}
vec4 say(vec2 p){
  vec2 uv = (p-rect.xy)/rect.zw;
  if (uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.) return vec4(0.);
  return texture2D(words, uv);
}
vec3 air(vec2 p){
  float up = clamp(p.y/hor,0.,1.);
  vec3 c = mix(vec3(.016,.045,.10), vec3(.05,.16,.22), up);
  c = mix(c, vec3(.13,.30,.33), pow(up,7.)*.7);
  // Stars, where there's no cloud in the way.
  vec2 g = p/(k*17.); vec2 id = floor(g); float h = hash(id);
  float st = step(.93,h)*(1.-smoothstep(.02,.11,length(fract(g)-.5-.3*(vec2(hash(id+3.),hash(id+7.))-.5))));
  float f = fog(p/(px.y*.34)+vec2(t*.022,t*.008));
  c += st*(1.-up)*(.35+.3*sin(t*1.3+h*90.))*smoothstep(.62,.35,f);
  float b = beam(p-lamp);
  float mist = .28+1.25*f*f+.25*f;
  vec3 warm = vec3(1.,.87,.58);
  c += warm*b*mist*.8;
  c += vec3(.10,.19,.22)*f*f*.5;
  // The words are thicker fog.
  float w = say(p).a*ink;
  float soft = .86+.28*fog(p/(px.y*.06)-vec2(t*.06,0.));
  c += (vec3(1.,.95,.80)*max(b*1.15, hold*.92))*w*soft;
  float r = length(p-lamp);
  float face = pow(max(0.,sin(turn)),26.);
  c += warm*(exp(-r/(px.y*.028))*1.5 + exp(-r/(px.y*.13))*.34);
  c += warm*face*(exp(-r/(px.y*.3))*.75);
  return c;
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, px.y-gl_FragCoord.y);
  vec3 c;
  if (p.y < hor) c = air(p);
  else {
    // The sea: the same night upside down, broken up by the swell.
    float d = (p.y-hor)/(px.y-hor);
    float z = 1./(d+.035);
    vec2 s = vec2((p.x-px.x*.5)/px.x*z*3.2, z*1.7+t*.32);
    float n = noise(s*vec2(1.6,2.6))+.5*noise(s*vec2(3.7,6.1)+9.)-.75;
    float n2 = noise(s*vec2(7.,15.)+t*.4);
    vec2 m = vec2(p.x+n*px.x*(.012+.05*d), hor-(p.y-hor)*1.15+n*px.y*(.02+.12*d));
    m.y = clamp(m.y, 0., hor-1.);
    // Only a hint of the words down here: the questions are on top of it.
    ink = .3;
    vec3 r = air(m);
    c = mix(vec3(.012,.055,.08), r, .62-.36*d);
    c += vec3(.35,.5,.5)*smoothstep(.72,.95,n2)*.05*(1.-d);
    // A path of light under the lamp.
    float gl = exp(-pow((p.x-lamp.x+n*px.x*.05)/(px.x*(.02+.07*d)),2.));
    c += vec3(1.,.82,.5)*gl*smoothstep(.35,.8,n2+n*.4)*.55*(1.-d*.6);
    c = mix(c, vec3(.07,.18,.22), exp(-d*22.)*.6);
  }
  c = c/(1.+max(vec3(0.),c-.75)*.7);
  c += (hash(gl_FragCoord.xy+t)-.5)*.012;
  gl_FragColor = vec4(c,1.);
}`;

/** The headland, the lighthouse and whoever's still up. Clear where the glass is. */
export function headland(w: number, h: number, k: number, lx: number, ly: number, hor: number, S: number) {
  const { c, g } = sheet(w, h, k);
  const r = seeded(23);
  const foot = hor + S * 0.02;
  // Rock.
  const rock = (pts: [number, number][], a: string, b: string) => {
    const f = g.createLinearGradient(0, foot - S * 0.2, 0, foot + S * 0.34);
    f.addColorStop(0, a);
    f.addColorStop(1, b);
    g.fillStyle = f;
    g.beginPath();
    pts.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](lx + x * S, foot + y * S));
    g.closePath();
    g.fill();
  };
  const edge: [number, number][] = [];
  for (let i = 0; i <= 20; i++) {
    const q = i / 20;
    edge.push([-0.4 + q * 0.32 + (r() - 0.5) * 0.02, 0.06 - Math.pow(q, 0.7) * 0.2 + (r() - 0.5) * 0.024]);
  }
  rock([...edge, [0.1, -0.145], [0.3, -0.13], [2, -0.17], [2, 0.8], [0.16, 0.42], [-0.05, 0.2], [-0.24, 0.12], [-0.42, 0.075]], "#15323b", "#050f16");
  rock([[0.02, -0.02], [0.16, -0.06], [0.42, -0.03], [2, -0.06], [2, 0.8], [0.3, 0.5], [0.12, 0.2]], "#0d242c", "#030a10");
  g.strokeStyle = "rgba(150,205,205,.17)";
  g.lineWidth = Math.max(1, S * 0.004);
  g.beginPath();
  edge.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](lx + x * S, foot + y * S));
  g.lineTo(lx + 0.1 * S, foot - 0.145 * S);
  g.stroke();
  // White water round the bottom.
  g.fillStyle = "rgba(190,225,225,.13)";
  for (let i = 0; i < 26; i++) {
    g.beginPath();
    g.ellipse(lx + (-0.46 + r() * 0.44) * S, foot + (0.07 + r() * 0.09) * S, (0.01 + r() * 0.045) * S, (0.001 + r() * 0.0024) * S, 0, 0, 7);
    g.fill();
  }
  // The cottage, with a light on.
  g.save();
  g.translate(lx + S * 0.2, foot - S * 0.135);
  g.scale(S, S);
  g.fillStyle = "#1d3b45";
  g.fillRect(-0.075, -0.075, 0.2, 0.085);
  g.fillStyle = "#0e2028";
  g.beginPath();
  g.moveTo(-0.092, -0.072);
  g.lineTo(-0.05, -0.122);
  g.lineTo(0.1, -0.122);
  g.lineTo(0.142, -0.072);
  g.fill();
  g.fillRect(0.06, -0.15, 0.024, 0.04);
  for (const x of [-0.045, 0.06]) {
    const f = g.createRadialGradient(x + 0.013, -0.036, 0, x + 0.013, -0.036, 0.07);
    f.addColorStop(0, "rgba(255,190,90,.55)");
    f.addColorStop(1, "rgba(255,170,70,0)");
    g.fillStyle = f;
    g.fillRect(x - 0.06, -0.11, 0.15, 0.15);
    g.fillStyle = "#ffcf7a";
    g.fillRect(x, -0.052, 0.027, 0.032);
    g.fillStyle = "#1d3b45";
    g.fillRect(x + 0.0115, -0.052, 0.004, 0.032);
  }
  g.restore();
  // The tower: white, three red bands, lit from inside its own fog.
  const base = foot - S * 0.13;
  const top = ly + S * 0.052;
  const half = (y: number) => S * (0.034 + 0.026 * ((y - top) / (base - top)));
  g.save();
  g.beginPath();
  g.moveTo(lx - half(top), top);
  g.lineTo(lx + half(top), top);
  g.lineTo(lx + half(base), base);
  g.lineTo(lx - half(base), base);
  g.closePath();
  g.clip();
  g.fillStyle = "#e9eee4";
  g.fillRect(lx - S * 0.1, top, S * 0.2, base - top);
  g.fillStyle = "#c93a2c";
  const H = base - top;
  for (const q of [0.12, 0.44, 0.76]) g.fillRect(lx - S * 0.1, top + H * q, S * 0.2, H * 0.16);
  const f = g.createLinearGradient(lx - S * 0.055, 0, lx + S * 0.055, 0);
  f.addColorStop(0, "rgba(6,26,38,.35)");
  f.addColorStop(0.3, "rgba(6,26,38,.12)");
  f.addColorStop(1, "rgba(4,16,28,.86)");
  g.fillStyle = f;
  g.fillRect(lx - S * 0.1, top, S * 0.2, H);
  const v = g.createLinearGradient(0, top, 0, base);
  v.addColorStop(0, "rgba(6,24,36,0)");
  v.addColorStop(1, "rgba(6,24,36,.55)");
  g.fillStyle = v;
  g.fillRect(lx - S * 0.1, top, S * 0.2, H);
  g.fillStyle = "#ffcf7a";
  for (const q of [0.34, 0.66]) g.fillRect(lx - S * 0.0065, top + H * q, S * 0.013, S * 0.022);
  g.restore();
  // Gallery, glass and hat.
  g.fillStyle = "#0c1b22";
  g.beginPath();
  g.roundRect(lx - S * 0.052, top - S * 0.012, S * 0.104, S * 0.016, S * 0.004);
  g.fill();
  g.strokeStyle = "#0c1b22";
  g.lineWidth = S * 0.0035;
  g.strokeRect(lx - S * 0.05, top - S * 0.034, S * 0.1, S * 0.022);
  for (let i = 1; i < 8; i++) {
    g.beginPath();
    g.moveTo(lx - S * 0.05 + (i / 8) * S * 0.1, top - S * 0.034);
    g.lineTo(lx - S * 0.05 + (i / 8) * S * 0.1, top - S * 0.012);
    g.stroke();
  }
  const gt = ly - S * 0.034;
  for (const q of [-1, -0.36, 0.36, 1]) {
    g.beginPath();
    g.moveTo(lx + q * S * 0.03, top - S * 0.01);
    g.lineTo(lx + q * S * 0.03, gt);
    g.stroke();
  }
  g.fillStyle = "#a92d22";
  g.beginPath();
  g.moveTo(lx - S * 0.04, gt);
  g.quadraticCurveTo(lx - S * 0.034, gt - S * 0.036, lx, gt - S * 0.044);
  g.quadraticCurveTo(lx + S * 0.034, gt - S * 0.036, lx + S * 0.04, gt);
  g.fill();
  g.beginPath();
  g.arc(lx, gt - S * 0.047, S * 0.007, 0, 7);
  g.fill();
  g.fillRect(lx - S * 0.0018, gt - S * 0.08, S * 0.0036, S * 0.035);
  // So the writing at the bottom can be read over the sea.
  const sh = g.createLinearGradient(0, h * 0.72, 0, h);
  sh.addColorStop(0, "rgba(2,12,18,0)");
  sh.addColorStop(1, "rgba(2,12,18,.55)");
  g.fillStyle = sh;
  g.fillRect(0, h * 0.72, w, h * 0.28);
  return c;
}

/** The words, as big as they'll go in the space there is. */
export function fogWords(text: string, w: number, h: number, k: number, font: string, most: number) {
  const { c, g } = sheet(w, h, k);
  const words = text.split(" ");
  g.fillStyle = "#fff";
  g.textBaseline = "alphabetic";
  for (let px = most; px > 14; px -= 2) {
    g.font = `400 ${px}px ${font}`;
    const out: string[] = [];
    let line = "";
    for (const q of words) {
      const next = line ? `${line} ${q}` : q;
      if (line && g.measureText(next).width > w * 0.98) {
        out.push(line);
        line = q;
      } else line = next;
    }
    out.push(line);
    if (out.length * px * 0.98 > h || out.some((l) => g.measureText(l).width > w * 0.99)) continue;
    // Sits on the bottom of its space, next to what follows.
    out.forEach((l, i) => g.fillText(l, 0, h - (out.length - 1 - i) * px * 0.98 - px * 0.24));
    break;
  }
  return c;
}
