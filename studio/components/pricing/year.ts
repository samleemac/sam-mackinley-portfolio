import { clamp, seeded } from "../transitions/motion";

// A year of prices, and what the weather's doing while you pay them. The hill is
// the price list: the same few bumps are added up here and in the shader.

export const BASE = 82;
/** Which week each bump's in the middle of, how much it adds, and how long it lasts. */
export const BUMPS = [
  [-0.4, 100, 1.7],
  [6.4, 30, 1.5],
  [13.4, 84, 1.9],
  [31.2, 148, 6.1],
  [31.8, 44, 2.1],
  [43.3, 50, 1.7],
  [52.2, 128, 2.1],
];
export const PEAK = 274;
export const FROM = -0.7;
export const TO = 52.7;
export const price = (w: number) => BUMPS.reduce((a, [c, h, s]) => a + h * Math.exp(-(((w - c) / s) ** 2)), BASE);
export const steep = (w: number) => (price(w + 0.05) - price(w - 0.05)) / 0.1;
/** Nobody charges €87.31. */
export const tidy = (w: number) => Math.round(price(w) / 5) * 5;

const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** The Saturday it starts. */
export function saturday(w: number) {
  let d = 3 + Math.round(clamp(w, 0, 51)) * 7;
  let m = 0;
  while (m < 11 && d > DAYS[m]) d -= DAYS[m++];
  return `${Math.min(d, 31)} ${LONG[m]}`;
}

const NOTES: [number, string][] = [
  [1.6, "New Year. A log fire, and a sea nobody’s going in."],
  [5, "Rain on the slates. Bring the long book."],
  [8, "Carnival in the village. Wear something you don’t like."],
  [11.4, "You’ll get one warm afternoon. We can’t say which."],
  [15.4, "Easter. Everybody’s aunt is here."],
  [20.5, "Cherry blossom and nobody about. We shouldn’t really tell you."],
  [26.5, "Light until half past ten."],
  [29.4, "The river’s warm enough, if you’re from here."],
  [34.6, "August. Every cousin you’ve got, and the band goes on till four."],
  [38.6, "Still warm, and the cousins have gone home."],
  [42, "Chestnuts, mushrooms, and a jumper after six."],
  [45, "Half-term. Small people in wellies."],
  [49.6, "Fog till eleven. After that the whole valley’s yours."],
  [99, "Christmas. There’s a tree, and you’re not to chop it."],
];
export const note = (w: number) => NOTES.find(([t]) => w < t)![1];

/** How much of each season a week is: winter, spring, summer, autumn. */
export function seasons(w: number) {
  const up = (a: number, b: number) => {
    const v = clamp((w - a) / (b - a));
    return v * v * (3 - 2 * v);
  };
  const [sp, su, au, wi] = [up(8.5, 12.5), up(21, 25.5), up(36, 40), up(46, 49.5)];
  return [1 - sp + wi, sp - su, su - au, au - wi];
}

const SKY = {
  top: [[132, 168, 204], [104, 190, 232], [62, 160, 226], [240, 160, 104]],
  low: [[244, 214, 214], [226, 244, 220], [255, 232, 172], [255, 224, 158]],
};
export function sky(w: number) {
  const s = seasons(w);
  const mixed = (k: "top" | "low") => [0, 1, 2].map((c) => s.reduce((a, v, i) => a + v * SKY[k][i][c], 0) / 255);
  return { top: mixed("top"), low: mixed("low") };
}

export const LAND = `precision highp float;
uniform vec2 res,area,sun;uniform vec3 top,low;uniform float k,flat_,amp,now;
NOISE
vec4 wk(float x){return vec4(${FROM.toFixed(2)}+x/area.x*${(TO - FROM).toFixed(2)});}
float price(float w){float a=0.;${BUMPS.map(([c, h, s]) => `a+=${h.toFixed(1)}*exp(-pow((w-(${c.toFixed(2)}))/${s.toFixed(2)},2.));`).join("")}return a/${(PEAK - BASE).toFixed(1)};}
float ridge(float x){return flat_-price(wk(x).x)*amp;}
vec4 season(float w){
  float sp=smoothstep(8.5,12.5,w),su=smoothstep(21.,25.5,w),au=smoothstep(36.,40.,w),wi=smoothstep(46.,49.5,w);
  return vec4(1.-sp+wi,sp-su,su-au,au-wi);
}
vec3 pick(vec3 a,vec3 b,vec3 c,vec3 d,float h){return h<.3?a:h<.58?b:h<.84?c:d;}
vec3 field(vec4 s,float h){
  return s.x*pick(vec3(.93,.95,.98),vec3(.85,.9,.93),vec3(.73,.8,.77),vec3(.97,.97,1.),h)
    +s.y*pick(vec3(.5,.79,.33),vec3(.68,.86,.38),vec3(.4,.71,.34),vec3(.98,.86,.3),h)
    +s.z*pick(vec3(.96,.78,.3),vec3(.92,.69,.24),vec3(.62,.72,.28),vec3(1.,.87,.48),h)
    +s.w*pick(vec3(.87,.54,.2),vec3(.74,.39,.17),vec3(.8,.65,.26),vec3(.6,.6,.28),h);
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/k;
  // Sky, with whatever sun there is that week.
  float v=clamp(p.y/flat_,0.,1.);
  vec3 o=mix(top,low,pow(v,1.25));
  float sd=length(p-sun)/area.y;
  o+=vec3(1.,.86,.55)*(.5*exp(-sd*5.5)+.16*exp(-sd*1.8))*(.5+.5*low.r);
  o=mix(min(o,vec3(1.)),vec3(1.,.995,.93),smoothstep(.052,.048,sd));
  float cl=fbm(vec2(p.x/area.y*2.2+now*.012,p.y/area.y*7.)+3.);
  o=mix(o,vec3(1.),smoothstep(.52,.78,cl)*.6*smoothstep(.9,.2,v));
  // Two lines of hills a long way off.
  for(int i=0;i<2;i++){
    float f=float(i);
    float y=flat_-amp*(.52-.24*f)-(fbm(vec2(p.x/area.x*(3.4+f*2.)+f*9.+2.,.5))-.45)*amp*(.62+f*.1);
    y+=(noise(vec2(p.x*.09+f*30.,1.))-.5)*4.;
    if(p.y>y){
      vec4 s=season(wk(p.x+area.x*.03).x);
      vec3 c=field(s,.4)*.62+vec3(.02,.06,.08);
      float tr=noise(p*vec2(.14,.2)+f*40.);
      c*=.86+.26*tr;
      o=mix(c,mix(top,low,.72),.62-f*.24+.1*smoothstep(0.,60.,p.y-y));
    }
  }
  // Ours.
  float y=ridge(p.x)+(noise(vec2(p.x*.34,3.))-.5)*2.4;
  float d=p.y-y;
  if(d>-1.){
    float sl=(ridge(p.x+3.)-ridge(p.x-3.))/6.;
    float w=wk(p.x).x;
    // Small fields at the top, big ones by your feet.
    float c0=area.y*.075,per=c0+max(0.,d)*.62;
    vec2 q=vec2((p.x-area.x*.52)/per*2.1,log(per)*3.5+sl*.6*exp(-d/(area.y*.2)));
    q+=.16*vec2(noise(q*2.3)-.5,noise(q*2.3+9.)-.5);
    vec2 g=floor(q),r=fract(q),id=vec2(0.);
    float f1=9.,f2=9.;vec2 n1=vec2(0.),n2=vec2(0.);
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 b=vec2(float(i),float(j));
      vec2 h=vec2(hash(g+b+3.1),hash(g+b+71.7))*.82+.09;
      vec2 e=b+h-r;float l=dot(e,e);
      if(l<f1){f2=f1;n2=n1;f1=l;n1=e;id=g+b;}else if(l<f2){f2=l;n2=e;}
    }
    float ed=dot(.5*(n1+n2),normalize(n2-n1+1e-5));
    float h=hash(id+13.),h2=hash(id+47.);
    vec4 s=season(w+(h2-.5)*2.6);
    vec3 c=field(s,h);
    // Some of it's ploughed, some of it's in rows.
    float an=h2*3.14;
    float rows=sin(dot(q,vec2(cos(an),sin(an)))*(34.+26.*h));
    c*=1.+(h>.45?.1:.035)*rows*(1.-s.x*.55);
    c*=.93+.15*fbm(q*9.);
    // Flowers in spring, stubble bales in summer.
    float sp=hash(floor(q*24.));
    c=mix(c,vec3(1.,.72,.82),step(.955,sp)*s.y*step(.5,h));
    c=mix(c,vec3(1.,.98,.9),step(.97,sp)*s.y*step(h,.5));
    // Hedges, with the light on one side of them.
    float wd=.052+.03*noise(q*13.);
    float hd=smoothstep(wd,wd*.55,ed);
    float side=dot(normalize(n2-n1+1e-5),normalize(vec2(-.6,-.8)));
    c*=1.-.3*smoothstep(wd*2.7,wd,ed)*smoothstep(-.2,.7,side);
    vec3 hg=s.x*vec3(.42,.52,.5)+s.y*vec3(.18,.44,.2)+s.z*vec3(.2,.4,.16)+s.w*vec3(.44,.26,.1);
    hg*=.72+.6*noise(q*30.)+.24*side;
    hg=mix(hg,vec3(.96,.98,1.),s.x*smoothstep(.5,.7,noise(q*22.))*.8);
    c=mix(c,hg,hd);
    // The hill itself: this side in the sun, that side not.
    float fall=exp(-d/(area.y*.34));
    c*=1.+clamp(-sl*1.1,-.5,.32)*fall;
    c*=mix(vec3(1.),vec3(.8,.86,1.02),clamp(sl*1.2,0.,1.)*fall*.7);
    c+=vec3(.13,.12,.05)*exp(-max(d,0.)/5.);
    c*=1.-.34*smoothstep(area.y*.24,area.y*.62,d);
    o=mix(o,c,smoothstep(-1.,.4,d));
  }
  gl_FragColor=vec4(o+(hash(gl_FragCoord.xy)-.5)*.018,1.);
}`;

type G = CanvasRenderingContext2D;
const rgb = (c: number[], a = 1) => `rgb(${c.map((v) => Math.round(v)).join(" ")} / ${a})`;
/** One tree, in whatever it's wearing that week. */
export function tree(g: G, x: number, y: number, z: number, w: number, seed: number) {
  const r = seeded(seed);
  const [wi, sp, su, au] = seasons(w);
  g.save();
  g.translate(x, y);
  g.fillStyle = "rgb(20 40 30 / 0.24)";
  g.beginPath();
  g.ellipse(z * 0.3, z * 0.03, z * 0.52, z * 0.085, 0, 0, 7);
  g.fill();
  g.strokeStyle = "#4d3626";
  g.lineCap = "round";
  const limb = (px: number, py: number, a: number, l: number, t: number, n: number) => {
    const ex = px + Math.cos(a) * l;
    const ey = py + Math.sin(a) * l;
    g.lineWidth = t;
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(ex, ey);
    g.stroke();
    if (n) for (const s of [-1, 1]) limb(ex, ey, a + s * (0.3 + r() * 0.4), l * (0.62 + r() * 0.16), t * 0.62, n - 1);
  };
  limb(0, 0, -1.57 + (r() - 0.5) * 0.12, z * 0.36, z * 0.075, wi > 0.4 ? 4 : 2);
  if (wi < 0.75) {
    const pink = sp > 0.5 && seed % 3 !== 0;
    const base = pink ? [250, 178, 204] : [0, 1, 2].map((i) => sp * [112, 184, 74][i] + su * [66, 122, 48][i] + au * [226, 120, 36][i] + wi * [180, 150, 110][i]);
    const n = Math.round(130 * (1 - wi));
    for (let i = 0; i < n; i++) {
      const a = r() * 6.28;
      const q = Math.sqrt(r()) * z * 0.41;
      const lx = Math.cos(a) * q * 1.04;
      const ly = -z * 0.66 + Math.sin(a) * q * 0.86;
      const lit = clamp(0.62 - (lx + (ly + z * 0.66)) / z + (r() - 0.5) * 0.35, 0.16, 1.1);
      g.fillStyle = rgb(base.map((c) => Math.min(255, c * (0.58 + 0.62 * lit) + 26 * lit)));
      g.beginPath();
      g.ellipse(lx, ly, z * (0.05 + r() * 0.045), z * (0.04 + r() * 0.035), r() * 3, 0, 7);
      g.fill();
    }
  } else {
    // Snow, on the side it came from.
    g.fillStyle = "#fbfdff";
    for (let i = 0; i < 26; i++) {
      const a = -1.57 + (r() - 0.5) * 2;
      const q = z * (0.4 + r() * 0.5);
      g.beginPath();
      g.arc(Math.cos(a) * q * 0.8, Math.sin(a) * q, z * 0.018 + r() * z * 0.016, 0, 7);
      g.fill();
    }
  }
  g.restore();
}

/** The same house. Only the weather's different. */
export function house(g: G, x: number, y: number, z: number, w: number) {
  const [wi, sp, su, au] = seasons(w);
  g.save();
  g.translate(x, y);
  g.scale(z / 100, z / 100);
  g.fillStyle = "rgb(20 40 30 / 0.28)";
  g.beginPath();
  g.moveTo(-52, 0);
  g.lineTo(96, 0);
  g.lineTo(76, 15);
  g.lineTo(-40, 13);
  g.fill();
  const wall = (d: string, col: string) => {
    g.fillStyle = col;
    g.fill(new Path2D(d));
  };
  wall("M-50 2V-38L-28 -62L-6 -38V2Z", "#b9b0a0");
  wall("M-6 2V-38H52V2Z", "#ddd4c0");
  const r = seeded(7);
  for (let i = 0; i < 44; i++) {
    g.fillStyle = `rgb(${r() < 0.5 ? "110 100 90" : "255 250 236"} / 0.34)`;
    g.fillRect(-48 + r() * 96, -34 + r() * 33, 5 + r() * 6, 3 + r() * 3);
  }
  wall("M-28 -66L-1 -37L-7 -33L-28 -57L-49 -33L-55 -37Z", "#39424d");
  wall("M-28 -66H34L58 -34H-3Z", wi > 0.5 ? "#f6f9fd" : "#525e6b");
  if (wi < 0.5) for (let i = 1; i < 5; i++) wall(`M${-28 + i * 5} ${-66 + i * 6.4}H${34 + i * 4.8}v1.4H${-28 + i * 5}Z`, "#39424d");
  wall("M12 -62V-82H25V-62Z", "#a59c8c");
  wall("M10 -86H27V-80H10Z", wi > 0.5 ? "#f6f9fd" : "#39424d");
  wall("M14 2V-24H30V2Z", "#1f6a55");
  wall("M-36 -28H-20V-10H-36ZM37 -26H48V-12H37ZM0 -26H9V-12H0Z", wi + au > 0.6 ? "#ffd05a" : "#33566b");
  if (wi + au > 0.6) {
    g.fillStyle = "rgb(255 255 255 / 0.5)";
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.arc(20 + i * 6 + Math.sin(i * 1.5) * 4, -94 - i * 10, 5 + i * 2, 0, 7);
      g.fill();
    }
  }
  if (su > 0.5) {
    wall("M60 4H124C120 14 68 14 60 4Z", "#38b7d8");
    wall("M74 -26C84 -40 104 -40 114 -26Z", "#ef4b3f");
    wall("M93 -34H95V4H93Z", "#fff");
  }
  if (sp > 0.5) {
    wall("M58 -24H60V6H58ZM112 -24H114V6H112ZM59 -23H113V-22H59Z", "#6b4b30");
    wall("M66 -22H78V-6H66Z", "#fff");
    wall("M82 -22H90V-9H82Z", "#f7b2c6");
    wall("M95 -22H107V-4H95Z", "#fff");
  }
  g.restore();
}

/** A round bale, end on. */
export function bale(g: G, r: number) {
  const n = seeded(17);
  g.fillStyle = "#d99b2b";
  g.beginPath();
  g.arc(0, 0, r, 0, 7);
  g.fill();
  g.lineCap = "round";
  for (let i = 0; i < 420; i++) {
    const a = n() * 6.28;
    const q = Math.sqrt(n()) * r * 0.97;
    g.strokeStyle = ["#f6cf62", "#c17f1c", "#ffe08c", "#a5640f", "#eab540"][i % 5];
    g.lineWidth = r * (0.016 + n() * 0.022);
    g.beginPath();
    g.arc(0, 0, q, a, a + 0.14 + n() * 0.4);
    g.stroke();
  }
  g.strokeStyle = "rgb(116 66 6 / 0.55)";
  g.lineWidth = r * 0.035;
  g.beginPath();
  for (let i = 0; i < 160; i++) {
    const a = i * 0.24;
    const q = r * 0.05 + (i / 160) * r * 0.9;
    g.lineTo(Math.cos(a) * q, Math.sin(a) * q);
  }
  g.stroke();
  // Loose ends.
  g.strokeStyle = "#f2c653";
  for (let i = 0; i < 34; i++) {
    const a = n() * 6.28;
    g.lineWidth = r * 0.024;
    g.beginPath();
    g.moveTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95);
    g.lineTo(Math.cos(a + 0.12) * r * (1.03 + n() * 0.07), Math.sin(a + 0.12) * r * (1.03 + n() * 0.07));
    g.stroke();
  }
}
