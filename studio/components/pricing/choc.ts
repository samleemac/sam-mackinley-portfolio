import { program } from "../navs/showpiece";
import { clamp, seeded } from "../transitions/motion";
import { NOISE } from "../testimonials/quad";

// One bar, twenty-four squares, seven ways to break it. Every break is worked out
// once, so the two halves of it always fit back together.

/** Which piece each square belongs to, on a bar lying on its side. */
const MAP = ["AAABBB", "AAABBD", "ACCEDD", "CCGEFF"];
export const PIECES = "ABCDEFG";
type P = [number, number];

export type Piece = {
  id: number;
  cells: P[];
  /** Its corner of the bar, with a bit of room round it, and its middle. In squares. */
  box: { x: number; y: number; w: number; h: number };
  mid: P;
  mask: HTMLCanvasElement;
};
const ROOM = 0.12;
const RES = 128;

/** The bar cut up, either way round. */
export function snap(up: boolean): { cols: number; rows: number; pieces: Piece[]; at: (x: number, y: number) => number } {
  const cols = up ? 4 : 6;
  const rows = up ? 6 : 4;
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= cols || y >= rows ? -1 : PIECES.indexOf(up ? MAP[x][y] : MAP[y][x]));
  /** A crooked line from one corner to the next, the same from both sides. */
  const crack = (a: P, b: P): P[] => {
    const flip = a[0] > b[0] || a[1] > b[1];
    const [p, q] = flip ? [b, a] : [a, b];
    const r = seeded(p[0] * 31 + p[1] * 97 + (p[0] === q[0] ? 7 : 0) + 5);
    const n = 9;
    const pts: P[] = [];
    let off = 0;
    for (let i = 1; i < n; i++) {
      off = off * 0.45 + (r() - 0.5) * 0.085;
      const f = (i + (r() - 0.5) * 0.5) / n;
      pts.push([p[0] + (q[0] - p[0]) * f + (p[0] === q[0] ? off : 0), p[1] + (q[1] - p[1]) * f + (p[1] === q[1] ? off : 0)]);
    }
    return flip ? pts.reverse() : pts;
  };
  const pieces = [...PIECES].map((_, id): Piece => {
    const cells: P[] = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (at(x, y) === id) cells.push([x, y]);
    const xs = cells.map((c) => c[0]);
    const ys = cells.map((c) => c[1]);
    const box = { x: Math.min(...xs) - ROOM, y: Math.min(...ys) - ROOM, w: Math.max(...xs) - Math.min(...xs) + 1 + ROOM * 2, h: Math.max(...ys) - Math.min(...ys) + 1 + ROOM * 2 };
    // Round the outside, one side of one square at a time.
    const next = new Map<string, { to: P; pts: P[]; broken: boolean }[]>();
    const side = (a: P, b: P, other: number) => {
      if (other === id) return;
      const k = a.join();
      next.set(k, [...(next.get(k) ?? []), { to: b, pts: other < 0 ? [] : crack(a, b), broken: other >= 0 }]);
    };
    for (const [x, y] of cells) {
      side([x, y], [x + 1, y], at(x, y - 1));
      side([x + 1, y], [x + 1, y + 1], at(x + 1, y));
      side([x + 1, y + 1], [x, y + 1], at(x, y + 1));
      side([x, y + 1], [x, y], at(x - 1, y));
    }
    const mask = document.createElement("canvas");
    mask.width = Math.round(box.w * RES);
    mask.height = Math.round(box.h * RES);
    const g = mask.getContext("2d")!;
    g.scale(RES, RES);
    g.translate(-box.x, -box.y);
    const shape = new Path2D();
    const breaks = new Path2D();
    while (next.size) {
      const first = next.keys().next().value as string;
      let k = first;
      const [sx, sy] = k.split(",").map(Number);
      shape.moveTo(sx, sy);
      do {
        const all: { to: P; pts: P[]; broken: boolean }[] = next.get(k)!;
        const e = all.pop()!;
        if (!all.length) next.delete(k);
        const [ax, ay] = k.split(",").map(Number);
        if (e.broken) breaks.moveTo(ax, ay);
        for (const [x, y] of [...e.pts, e.to]) {
          shape.lineTo(x, y);
          if (e.broken) breaks.lineTo(x, y);
        }
        k = e.to.join();
      } while (k !== first && next.has(k));
      shape.closePath();
    }
    g.fillStyle = "#000";
    g.fill(shape, "evenodd");
    g.clip(shape, "evenodd");
    g.lineJoin = "round";
    for (const [w, a] of [[0.17, 0.25], [0.1, 0.4], [0.05, 0.9]]) {
      g.strokeStyle = `rgb(255 0 0 / ${a})`;
      g.lineWidth = w;
      g.stroke(breaks);
    }
    return { id, cells, box, mask, mid: [cells.reduce((s, c) => s + c[0] + 0.5, 0) / cells.length, cells.reduce((s, c) => s + c[1] + 0.5, 0) / cells.length] };
  });
  return { cols, rows, pieces, at };
}

const VS = `attribute vec2 a;uniform vec2 res,pos,shift,mid;uniform vec4 box;uniform float cell,rot,size;varying vec2 uv,c;
void main(){uv=a;c=box.xy+a*box.zw;vec2 q=(c-mid)*cell*size;float s=sin(rot),k=cos(rot);q=vec2(q.x*k-q.y*s,q.x*s+q.y*k)+pos+shift;
vec2 n=q/res*2.-1.;gl_Position=vec4(n.x,-n.y,0.,1.);}`;
const FS = `precision highp float;uniform sampler2D mask,stamp;uniform vec2 tilt;uniform float rot,mode,dark,glow,open;varying vec2 uv,c;
${NOISE}
float high(vec2 p){
  vec2 f=fract(p)-.5;
  vec2 q=abs(f)-vec2(.36);
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.075;
  float h=smoothstep(.035,-.075,d);
  h+=.17*h*(1.-dot(f,f)*2.6);
  h-=.3*texture2D(stamp,vec2(f.x+.5,f.y+.5)).r*h;
  return h+.012*noise(p*34.);
}
void main(){
  vec4 m=texture2D(mask,uv);
  if(m.a<.02)discard;
  if(mode<.5){gl_FragColor=vec4(vec3(.16,.02,.05)*dark*m.a,dark*m.a);return;}
  float fresh=m.r/max(m.a,.01);
  if(mode<1.5){
    // The edge of it: crumbly where it broke, smooth where the mould was.
    float cr=noise(c*42.)*.6+noise(c*90.)*.4;
    vec3 o=mix(vec3(.2,.085,.04),vec3(.47,.26,.14)*(.6+.7*cr),clamp(fresh*2.,0.,1.));
    gl_FragColor=vec4(o*dark*m.a,m.a);return;
  }
  float e=.012;
  float h=high(c);
  vec2 g=vec2(high(c+vec2(e,0.))-high(c-vec2(e,0.)),high(c+vec2(0.,e))-high(c-vec2(0.,e)))/(2.*e);
  float s=sin(rot),k=cos(rot);
  vec2 n2=-g*.125;
  n2=vec2(n2.x*k-n2.y*s,n2.x*s+n2.y*k)+tilt;
  vec3 n=normalize(vec3(n2,1.));
  vec3 L=normalize(vec3(-.52,-.66,.62));
  float l=clamp(dot(n,L),0.,1.);
  float bl=fbm(c*2.3+4.);
  vec3 base=mix(vec3(.33,.142,.062),vec3(.41,.19,.09),bl);
  vec3 o=base*(.34+.95*l);
  o*=.5+.5*smoothstep(0.,.5,h);
  // Tempered properly, so it shines: a window, and the room.
  vec3 r=reflect(vec3(0.,0.,-1.),n);
  float win=smoothstep(.1,.24,-r.x+.05*bl)*smoothstep(.92,.66,-r.x)*smoothstep(.12,.3,-r.y)*smoothstep(.98,.7,-r.y);
  win*=1.-.75*smoothstep(.035,.012,abs(-r.x-.45));
  o+=vec3(1.,.84,.68)*win*.4;
  o+=vec3(1.,.8,.62)*pow(clamp(dot(n,normalize(L+vec3(0.,0.,1.))),0.,1.),34.)*.2;
  o+=vec3(.95,.36,.5)*.1*smoothstep(.1,.7,r.y);
  o=mix(o,vec3(.5,.28,.155)*(.7+.5*noise(c*60.)),clamp(fresh*1.2,0.,1.)*.62*open);
  o*=1.+glow*.2;
  gl_FragColor=vec4(o*m.a,m.a);
}`;

/** What's pressed into every square. */
function stamp(family: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `400 96px ${family}`;
  g.fillText("25c", 126, 132);
  return c;
}

export type Look = { x: number; y: number; rot: number; size: number; tilt: P; lift: number; glow: number; open: number };

export function kitchen(cv: HTMLCanvasElement, family: string) {
  const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) return null;
  const { p, u } = program(gl, VS, FS);
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(p, "a");
  gl.enableVertexAttribArray(l);
  gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const load = (src: HTMLCanvasElement, pre: boolean) => {
    const x = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre ? 1 : 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return x;
  };
  let mark = load(stamp(family), false);
  let masks: (WebGLTexture | null)[] = [];
  let set: Piece[] = [];
  return {
    cut(pieces: Piece[]) {
      set = pieces;
      masks = pieces.map((q) => load(q.mask, true));
    },
    letter(f: string) {
      mark = load(stamp(f), false);
    },
    clear() {
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u("res"), cv.width, cv.height);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, mark);
      gl.uniform1i(u("stamp"), 1);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(u("mask"), 0);
    },
    /** `k` is real pixels to one of ours. Shadows go down first, for everybody, so call it twice. */
    one(i: number, q: Look, cell: number, k: number, shadow: boolean) {
      const b = set[i].box;
      gl.bindTexture(gl.TEXTURE_2D, masks[i]);
      gl.uniform2f(u("pos"), q.x * k, q.y * k);
      gl.uniform2f(u("mid"), set[i].mid[0], set[i].mid[1]);
      gl.uniform4f(u("box"), b.x, b.y, b.w, b.h);
      gl.uniform1f(u("cell"), cell * k);
      gl.uniform1f(u("rot"), q.rot);
      gl.uniform1f(u("size"), q.size);
      gl.uniform2f(u("tilt"), q.tilt[0], q.tilt[1]);
      gl.uniform1f(u("glow"), clamp(q.glow));
      gl.uniform1f(u("open"), clamp(q.open));
      const go = (mode: number, x: number, y: number, dark: number) => {
        gl.uniform1f(u("mode"), mode);
        gl.uniform2f(u("shift"), x * k, y * k);
        gl.uniform1f(u("dark"), dark);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      const deep = cell * 0.13;
      if (shadow) {
        const far = cell * (0.07 + q.lift * 0.3);
        for (let n = 1; n <= 6; n++) go(0, (far * n) / 6 + deep * 0.3, deep + (far * 1.3 * n) / 6, 0.1);
        return;
      }
      for (let n = 6; n > 0; n--) go(1, 0, (deep * n) / 6, 1 - n * 0.07);
      go(2, 0, 0, 1);
    },
  };
}

/** Gold leaf that's been round a bar of chocolate, and the paper that was round that. */
export const FOIL = `precision highp float;uniform vec2 res,mid,half_;uniform float k;
${NOISE}
vec2 fold(vec2 p){
  // Little tents: every bit slopes away from its own peak, and tips over a bit as well.
  vec2 g=floor(p),f=fract(p),at=vec2(0.),id=vec2(0.);float best=9.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 b=vec2(float(i),float(j));vec2 h=vec2(hash(g+b),hash(g+b+31.));vec2 r=b+h-f;float d=dot(r,r);if(d<best){best=d;id=g+b;at=r;}}
  return at*.55+(vec2(hash(id+5.),hash(id+55.))-.5)*.62;
}
void main(){
  vec2 p=(vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/k-mid);
  float s=half_.y*.5;
  vec2 w=p+vec2(noise(p/s*3.)-.5,noise(p/s*3.+9.)-.5)*s*.07;
  float a=-.045;vec2 q=vec2(w.x*cos(a)-w.y*sin(a),w.x*sin(a)+w.y*cos(a));
  vec2 b=abs(q)-half_;
  float d=max(b.x,b.y)+(noise(q/s*7.)-.5)*s*.05;
  float in_=smoothstep(1.,-1.,d);
  vec2 z=q/s+.12*vec2(noise(q/s*4.),noise(q/s*4.+7.));
  vec2 n=fold(z*1.7)*.62+fold(z*3.9+7.)*.36+fold(z*9.+3.)*.15;
  // Pressed flat where the bar was, more or less.
  vec2 bb=abs(q)-half_*.8;
  float flat_=smoothstep(.1,-.12,max(bb.x,bb.y)/s);
  n*=mix(1.,.5,flat_);
  vec3 N=normalize(vec3(n,1.));
  vec3 r=reflect(vec3(0.,0.,-1.),N);
  float e=.5+.5*sin(r.x*5.+r.y*4.+1.2);
  vec3 c=mix(vec3(.7,.43,.12),vec3(.97,.74,.31),smoothstep(0.,.8,e));
  c=mix(c,vec3(1.,.95,.74),smoothstep(.78,1.,e)*.7);
  c*=.72+.5*clamp(dot(N,normalize(vec3(-.5,-.65,.6))),0.,1.);
  c+=vec3(1.,.9,.7)*pow(clamp(dot(N,normalize(vec3(-.3,-.38,1.))),0.,1.),60.)*.35;
  c*=1.-.3*smoothstep(-.02*s,.0,d);
  float sh=0.;for(int i=1;i<5;i++){vec2 o=abs(q-vec2(5.,8.)*float(i)*s/260.)-half_;sh+=smoothstep(2.,-2.,max(o.x,o.y))*.085;}
  gl_FragColor=mix(vec4(vec3(.3,.0,.08)*sh,sh),vec4(c,1.),in_);
}`;
