// Christmas footer: a toy train brings the shop's name in as you scroll, a
// letter to a wagon, and a second one comes the other way with the links.
// Press an engine and it whistles.

import { clamp, esc, q, reducedMotion, type Ctx, type FooterDemo, type Mode, type Wired } from "../footers/engine";
import { still, ticker } from "../footers/set2/kit";


const ENGINE = `<svg viewBox="0 0 200 128" aria-hidden="true">
<path d="M46 40V12h30v28z" fill="var(--c4)"/><path d="M40 6h42v13H40z" fill="var(--c1)"/>
<circle cx="112" cy="38" r="15" fill="var(--c3)"/>
<rect x="18" y="36" width="122" height="54" rx="27" fill="var(--c2)"/><rect x="18" y="36" width="122" height="20" rx="10" fill="#fff" opacity=".2"/>
<rect x="58" y="36" width="11" height="54" fill="var(--c3)"/><rect x="98" y="36" width="11" height="54" fill="var(--c3)"/>
<circle cx="26" cy="63" r="17" fill="var(--c4)"/><circle cx="26" cy="63" r="10" fill="#fff7dc"/>
<rect x="124" y="14" width="62" height="78" rx="6" fill="var(--c1)"/><rect x="136" y="26" width="38" height="30" rx="5" fill="#fff7dc"/>
<circle cx="155" cy="44" r="10" fill="#e9b48c"/><path d="M143 40q12-18 24 0z" fill="var(--c4)"/><path d="M138 40h14" stroke="var(--c4)" stroke-width="5" stroke-linecap="round"/>
<rect x="116" y="4" width="78" height="13" rx="6" fill="var(--c4)"/>
<rect x="8" y="86" width="184" height="16" rx="6" fill="var(--wood)"/><path d="M8 102 0 116h26l6-14z" fill="var(--c4)"/></svg>`;

const wheels = (n: number) => Array.from({ length: n }, () => "<i class='wh'></i>").join("");

function wire(root: HTMLElement, vp: HTMLElement, c: Ctx, mode: Mode): Partial<Wired> {
  still(root);
  const foot = q(root, ".foot");
  const room = q(root, ".room");
  const lines = [...root.querySelectorAll<HTMLElement>(".line")];
  const name = (root.dataset.name ?? "").trim().toUpperCase();
  const calm = reducedMotion();
  const trains = () => [...root.querySelectorAll<HTMLElement>(".train")];
  let p = 0;
  const cars = [...root.querySelectorAll<HTMLElement>(".links .car")];
  const say = q(root, ".say");
  let state: { el: HTMLElement; dir: number; far: number; x: number; v: number; puff: number; from: number; wheel: number }[] = [];

  /** Letters into wagons, on as many tracks as it takes to read them. */
  const lay = () => {
    const W = room.clientWidth;
    const small = W < 760;
    const words = name.split(/\s+/).filter(Boolean);
    let rows = [name.replace(/\s+/g, " ")];
    const most = small ? 7 : 17;
    if (rows[0].length > most) {
      if (words.length > 1) {
        let best = 1e9;
        for (let i = 1; i < words.length; i++) {
          const a = words.slice(0, i).join(" ");
          const b = words.slice(i).join(" ");
          if (Math.max(a.length, b.length) < best) {
            best = Math.max(a.length, b.length);
            rows = [a, b];
          }
        }
      } else if (small) rows = [name.slice(0, Math.ceil(name.length / 2)), name.slice(Math.ceil(name.length / 2))];
    }
    const long = Math.max(...rows.map((r) => r.length), 3);
    const pad = small ? 14 : W * 0.03;
    const gap = small ? 5 : 9;
    // The engine's about one and three-quarter letters long.
    // Whatever's left between the notice and the links, so it all fits one screen.
    const spare = c.H() - (say.offsetTop + say.offsetHeight) - lines[2].offsetHeight - 118;
    const tall = small ? 150 : Math.max(74, spare / rows.length - 34);
    const s = clamp((W - pad * 2 - gap * (long + 1)) / (long + 1.75), 14, Math.min(tall, small ? 74 : 168));
    lines.slice(0, 2).forEach((line, r) => {
      line.hidden = !rows[r];
      if (!rows[r]) return;
      line.style.setProperty("--s", `${s.toFixed(1)}px`);
      line.style.setProperty("--wd", `${clamp(s * 0.36, 11, 30).toFixed(1)}px`);
      line.innerHTML = `<div class="train name" data-dir="1"><button class="eng" type="button" aria-label="Blow the whistle">${ENGINE}${wheels(3)}</button>${[...rows[r]]
        .map((ch, i) => (ch === " " ? `<span class="car gap"><i class="bed"></i>${wheels(2)}</span>` : `<span class="car" style="--n:${i}"><b class="blk k${(i + r * 2) % 4}">${esc(ch)}</b><i class="bed"></i>${wheels(2)}</span>`))
        .join("")}</div>`;
    });
    // Two wagons to a track on a phone, one going each way.
    const second = lines[3].firstElementChild as HTMLElement;
    lines[3].hidden = !small;
    if (small) second.append(...cars.slice(2));
    else lines[2].firstElementChild?.querySelector(".eng")?.before(...cars.slice(2));
    state = trains().filter((el) => el.children.length).map((el, i) => ({ el, dir: Number(el.dataset.dir) || 1, far: W + 60, x: calm ? 0 : NaN, v: 0, puff: 0, from: 0.12 + i * 0.05, wheel: el.classList.contains("name") ? clamp(s * 0.36, 11, 30) : 30 }));
    put(0);
    loop.wake();
  };

  const want = (t: (typeof state)[number]) => (1 - clamp((p - t.from) / (0.94 - t.from))) * t.far * t.dir;
  const put = (dt: number) => {
    let busy = false;
    for (const t of state) {
      const to = want(t);
      if (Number.isNaN(t.x)) t.x = to;
      const was = t.x;
      // It's got some weight to it, so it catches up with the page.
      t.x += (to - t.x) * (1 - Math.exp(-dt * 7));
      if (Math.abs(to - t.x) < 0.3) t.x = to;
      else busy = true;
      t.v = dt ? (t.x - was) / dt : 0;
      t.el.style.transform = `translate3d(${t.x.toFixed(1)}px,0,0)`;
      t.el.style.setProperty("--r", `${((t.x / (t.wheel / 2)) * 57.3).toFixed(1)}deg`);
      t.puff += Math.abs(t.v) * dt;
      if (t.puff > 90 && Math.abs(t.x) < t.far * 0.98) {
        t.puff = 0;
        steam(t.el, 1);
      }
    }
    return busy;
  };
  const steam = (train: HTMLElement, n: number) => {
    const eng = train.querySelector<HTMLElement>(".eng");
    if (calm || !eng || !root.isConnected) return;
    const line = train.parentElement as HTMLElement;
    if (line.querySelectorAll(".puff").length > 14) return;
    const back = train.dataset.dir === "-1";
    const x = train.offsetLeft + eng.offsetLeft + eng.offsetWidth * (back ? 0.7 : 0.3) + (state.find((t) => t.el === train)?.x ?? 0);
    const y = eng.offsetTop + train.offsetTop;
    for (let i = 0; i < n; i++) {
      const f = document.createElement("i");
      f.className = "puff";
      f.style.cssText = `left:${x}px;top:${y}px;--dx:${((back ? -1 : 1) * (14 + Math.random() * 60)).toFixed(0)}px;--z:${(0.7 + Math.random() * 0.9).toFixed(2)};animation-delay:${i * 70}ms`;
      f.addEventListener("animationend", () => f.remove());
      line.append(f);
    }
  };
  const loop = ticker(root, room, mode, (dt) => put(dt));

  room.addEventListener("click", (e) => {
    const eng = (e.target as HTMLElement).closest<HTMLElement>(".eng");
    if (!eng) return;
    const train = eng.parentElement as HTMLElement;
    steam(train, 7);
    train.classList.remove("toot");
    void train.offsetWidth;
    train.classList.add("toot");
  });
  const see = () => {
    const w = room.clientWidth;
    if (w !== seen) {
      seen = w;
      lay();
    }
  };
  let seen = 0;
  return {
    start: () => Math.max(0, c.top(foot) - c.H() * 0.8),
    fit: see,
    update() {
      loop.poke();
      p = c.end(foot.offsetHeight * 0.85);
      loop.wake();
    },
    stop: () => loop.stop(),
  };
}

const car = (cls: string, title: string, list: string[]) =>
  `<div class="car open ${cls}"><div class="box"><h4>${title}</h4>${list.map((x) => `<a href="#">${x}</a>`).join("")}</div><i class="bed"></i>${wheels(2)}</div>`;
const LIGHTS = Array.from({ length: 22 }, (_, i) => `<i style="--i:${i};--y:${(Math.sin((((i % 5.5) + 0.5) / 5.5) * Math.PI) * 26).toFixed(0)}px"></i>`).join("");
const TREE = `<svg class="fir" viewBox="0 0 260 380" aria-hidden="true"><path d="M116 330h28v40h-28z" fill="var(--wood)"/>
<path d="M130 24 196 130h-30l54 84h-34l58 118H16l58-118H40l54-84H64z" fill="var(--fir)"/><path d="M130 24 196 130h-30l54 84h-34l58 118H130z" fill="#000" opacity=".13"/>
<path d="M84 134q46 26 92-8M62 220q70 36 136-10M36 312q92 34 190-18" fill="none" stroke="var(--c3)" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 13"/>
<path d="m130 0 8 19 21 2-16 13 5 20-18-11-18 11 5-20-16-13 21-2z" fill="var(--c3)"/>
<g class="bau"><circle cx="112" cy="112" r="10" fill="var(--c1)"/><circle cx="150" cy="166" r="11" fill="var(--c4)"/><circle cx="96" cy="186" r="11" fill="#fff7dc"/><circle cx="164" cy="262" r="13" fill="var(--c1)"/><circle cx="108" cy="276" r="12" fill="var(--c4)"/><circle cx="66" cy="300" r="10" fill="var(--c1)"/><circle cx="202" cy="306" r="11" fill="#fff7dc"/></g></svg>
<svg class="gifts" viewBox="0 0 300 120" aria-hidden="true"><path d="M20 40h84v80H20z" fill="var(--c4)"/><path d="M56 40h12v80H56zM20 72h84v11H20z" fill="#fff7dc"/><path d="M62 40c-32-30-38 4 0 0 38 4 32-30 0 0" fill="none" stroke="#fff7dc" stroke-width="7"/><path d="M112 66h70v54h-70z" fill="var(--c3)"/><path d="M141 66h11v54h-11z" fill="var(--c1)"/><path d="M190 22h78v98h-78z" fill="var(--c1)"/><path d="M223 22h12v98h-12zM190 64h78v11h-78z" fill="var(--c3)"/><path d="M229 22c-32-28-36 4 0 0 36 4 32-28 0 0" fill="none" stroke="var(--c3)" stroke-width="7"/></svg>`;

export const train: FooterDemo = {
  id: "train",
  title: "The Christmas train",
  brand: "Trasto",
  who: "a toy shop",
  tags: ["For Christmas", "Pulls in on scroll", "Whistles"],
  desc: "Your name comes round the tree by train, a letter to a wagon, and a second engine brings the links in from the other side. They go as fast as you scroll, steam included, and pull up at the bottom. Press an engine and it whistles.",
  hint: "Scroll down to bring the trains in, then press an engine.",
  pals: [
    { n: "Parlour", v: { "--wall": "#f7d9a0", "--wall2": "#f2c97f", "--floor": "#9c5a30", "--floor2": "#854820", "--ink": "#3d1712", "--c1": "#d42f3c", "--c2": "#1f7a5c", "--c3": "#f6bd2f", "--c4": "#22406f", "--wood": "#c98d4f", "--fir": "#1f6a4c", "--page": "#d42f3c", "--on": "#fff3da" } },
    { n: "Night before", v: { "--wall": "#1b2a5a", "--wall2": "#142046", "--floor": "#33264f", "--floor2": "#281c40", "--ink": "#fff0cf", "--c1": "#ff5b57", "--c2": "#2f9c86", "--c3": "#ffd04d", "--c4": "#5f6fd6", "--wood": "#d49a5c", "--fir": "#2a8562", "--page": "#ffd04d", "--on": "#1b2a5a" } },
    { n: "Sugar mice", v: { "--wall": "#ffd3dc", "--wall2": "#ffbfcd", "--floor": "#a8d8cc", "--floor2": "#8ec9ba", "--ink": "#5a1236", "--c1": "#e83e6c", "--c2": "#3aa892", "--c3": "#ffc83d", "--c4": "#7a3fa0", "--wood": "#dba66a", "--fir": "#3a9676", "--page": "#fff4e4", "--on": "#5a1236", "--ft": "#5a1236" } },
  ],
  sw: (p) => [p["--wall"], p["--c1"], p["--c2"]],
  build: (n, s) => `<div class="trn" data-name="${esc(n)}">
<section class="pre"><h3>Everything here’s been dropped on the floor. By us, first.</h3><p>${esc(n)} makes wooden toys that somebody’s grandchildren will argue over.</p></section>
<footer class="foot">
 <div class="lights" aria-hidden="true">${LIGHTS}</div>
 <div class="room">
  <div class="say"><h4>Last post for Christmas is the 19th.</h4><div><a class="btn" href="#">Choose a present</a><p>After that it’s you, us and the shop door, open till eight on the 24th.</p></div></div>
  <div class="tree">${TREE}</div>
  <h2 class="sr">${esc(n)}</h2>
  <div class="line"></div><div class="line" hidden></div>
  <div class="line links"><div class="train" data-dir="-1">${car("k0", "Toys", ["Trains", "Blocks", "Animals"])}${car("k1", "Shop", ["Mending", "Gift cards", "Our workshop"])}${car("k2", "Find us", ["Rúa do Tren 24", "Mon to Sat, 10 to 8"])}${car("k3", "Ask us", ["600 555 024", `hola@${s}.es`])}<button class="eng" type="button" aria-label="Blow the whistle">${ENGINE}${wheels(3)}</button></div></div>
  <div class="line links" hidden><div class="train" data-dir="1"></div></div>
 </div>
 <p class="fine"><span>© 2026 ${esc(n)}</span><span>No batteries. Not even in the clock.</span></p>
</footer></div>`,
  css: `
.trn{background:var(--page);color:var(--ink);font-family:var(--fx-karla),Karla,sans-serif;
 & a:focus-visible,& button:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
 & .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 & .pre{display:flex;flex-direction:column;justify-content:space-between;gap:34px;min-height:calc(var(--h)*.7);padding:max(28px,4cqw) max(18px,3.4cqw);color:var(--on)}
 & .pre h3{max-width:15ch;font:400 clamp(38px,6.6cqw,108px)/.98 var(--fx-bowlby),"Bowlby One",sans-serif;letter-spacing:-.03em;text-wrap:balance}
 & .pre p{max-width:32ch;font-size:clamp(18px,1.6cqw,23px);line-height:1.38}
 & .foot{position:relative;display:flex;flex-direction:column;min-height:max(720px,var(--h));overflow:hidden;background:linear-gradient(var(--wall) 0 0) 0 0/100% 46% no-repeat,repeating-linear-gradient(90deg,transparent 0 calc(9cqw - 2px),rgb(0 0 0/.14) calc(9cqw - 2px) 9cqw),linear-gradient(var(--floor),var(--floor2))}
 & .foot::before{content:"";position:absolute;left:0;right:0;top:calc(46% - 16px);height:16px;background:color-mix(in srgb,var(--wall),#fff 46%);box-shadow:0 5px 10px rgb(0 0 0/.24)}
 & .lights{position:absolute;inset:0 0 auto;display:flex;justify-content:space-around;height:60px;z-index:1;pointer-events:none}
 & .lights i{width:clamp(9px,1cqw,15px);height:clamp(13px,1.45cqw,21px);margin-top:4px;border-radius:50% 50% 50% 50%/38% 38% 62% 62%;translate:0 var(--y);background:var(--c1);box-shadow:0 -5px 0 -2px var(--ink),0 0 16px 2px color-mix(in srgb,var(--c1) 60%,transparent);animation:trn-tw 2.8s calc(var(--i)*-.37s) infinite}
 & .lights i:nth-child(4n+1){background:var(--c3);box-shadow:0 -5px 0 -2px var(--ink),0 0 16px 2px color-mix(in srgb,var(--c3) 70%,transparent)}
 & .lights i:nth-child(4n+2){background:var(--c2);box-shadow:0 -5px 0 -2px var(--ink),0 0 16px 2px color-mix(in srgb,var(--c2) 60%,transparent)}
 & .lights i:nth-child(4n+3){background:#fff7dc;box-shadow:0 -5px 0 -2px var(--ink),0 0 16px 2px rgb(255 247 220/.6)}
 & .room{position:relative;flex:1;display:flex;flex-direction:column;justify-content:flex-end;gap:max(12px,1.6cqw);padding:max(66px,5cqw) 0 max(12px,1.2cqw)}
 & .say{margin:0 3.4cqw auto;max-width:62cqw}
 & .say h4{max-width:19ch;font:400 clamp(30px,4cqw,66px)/1 var(--fx-bowlby),"Bowlby One",sans-serif;letter-spacing:-.03em;text-wrap:balance}
 & .say div{display:flex;align-items:center;gap:22px;margin-top:max(14px,1.4cqw)}
 & .say p{max-width:34ch;font-size:clamp(17px,1.5cqw,21px);line-height:1.38}
 & .btn{display:inline-grid;flex:none;white-space:nowrap;place-items:center;min-height:50px;padding:0 1.4em;border-radius:99px;background:var(--c1);color:#fff;font-size:clamp(17px,1.4cqw,20px);font-weight:700}
 & .tree{position:absolute;right:5cqw;top:max(38px,3cqw);width:18cqw;pointer-events:none}
 & .tree svg{display:block;width:100%;overflow:visible}
 & .tree .gifts{display:none}
 & .line{position:relative;padding:0 3cqw 15px;--s:90px;--wd:30px}
 & .line[hidden]{display:none}
 & .line::before{content:"";position:absolute;left:0;right:0;bottom:0;height:14px;background:linear-gradient(#d9dbe2,#8d93a3) 0 0/100% 5px no-repeat,repeating-linear-gradient(90deg,var(--wood) 0 15px,transparent 15px 34px) 0 6px/100% 8px no-repeat}
 & .train{position:relative;z-index:1;display:flex;align-items:flex-end;gap:max(5px,.62cqw);width:max-content;will-change:transform;--r:0deg}
 & .car,& .eng{position:relative;flex:none;display:block;padding:0 0 calc(var(--wd)*.72)}
 & .car::after{content:"";position:absolute;left:100%;bottom:calc(var(--wd)*.86);width:max(7px,.8cqw);height:5px;background:var(--ink)}
 & .car:last-child::after{display:none}
 & .name .car{width:var(--s)}
 & .name .gap{width:calc(var(--s)*.5)}
 & .blk{display:grid;place-items:center;width:100%;height:var(--s);overflow:hidden;border-radius:calc(var(--s)*.1);background:#fff3d6;box-shadow:inset 0 0 0 calc(var(--s)*.075) var(--k),inset 0 calc(var(--s)*-.13) 0 calc(var(--s)*.02) color-mix(in srgb,var(--k),#000 18%);color:var(--k);font:400 calc(var(--s)*.66)/1 var(--fx-bowlby),"Bowlby One",sans-serif;padding-bottom:calc(var(--s)*.06)}
 & .k0{--k:var(--c1)}& .k1{--k:var(--c2)}& .k2{--k:var(--c4)}& .k3{--k:color-mix(in srgb,var(--c3),#7a3a00 24%)}
 & .bed{display:block;height:max(8px,calc(var(--s)*.1));margin:2px -1px 0;border-radius:4px;background:var(--wood);box-shadow:inset 0 -3px 0 rgb(0 0 0/.18)}
 & .wh{position:absolute;bottom:0;left:8%;width:var(--wd);height:var(--wd);border-radius:50%;background:radial-gradient(circle,var(--c3) 0 17%,transparent 18%),conic-gradient(var(--c1) 0 12%,#a31c2b 12% 25%,var(--c1) 25% 37%,#a31c2b 37% 50%,var(--c1) 50% 62%,#a31c2b 62% 75%,var(--c1) 75% 87%,#a31c2b 87%);box-shadow:inset 0 0 0 calc(var(--wd)*.13) var(--ink);rotate:var(--r)}
 & .wh:last-child{left:auto;right:8%}
 & .eng{width:calc(var(--s)*1.75);border:0;background:none;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
 & .eng svg{display:block;width:100%;margin-bottom:calc(var(--s)*-.12);overflow:visible}
 & .eng .wh:nth-of-type(2){left:calc(50% - var(--wd)/2)}
 & .links{--s:92px;--k:var(--c1)}
 & .links .train{width:100%}
 & .links .eng svg{transform:scaleX(-1)}
 & .open{flex:1 1 0;min-width:0}
 & .box{padding:max(12px,1.1cqw) max(14px,1.3cqw);min-height:max(134px,10.4cqw);border-radius:10px 10px 3px 3px;background:repeating-linear-gradient(transparent 0 30px,rgb(0 0 0/.13) 30px 32px),var(--k);color:#fff;font-size:clamp(16px,1.3cqw,19px);line-height:1.3}
 & .k3 .box{background:repeating-linear-gradient(transparent 0 30px,rgb(0 0 0/.1) 30px 32px),var(--c3);color:#3d1712}
 & .box h4{margin-bottom:.35em;font:400 clamp(18px,1.6cqw,25px)/1.1 var(--fx-bowlby),"Bowlby One",sans-serif;letter-spacing:-.02em}
 & .box a{display:block;padding:3px 0;overflow-wrap:anywhere}
 & .box a:hover{text-decoration:underline;text-underline-offset:.2em}
 & .links .wh{left:12%}& .links .wh:last-child{left:auto;right:12%}
 & .links .eng .wh{left:8%}& .links .eng .wh:nth-of-type(2){left:calc(50% - var(--wd)/2)}& .links .eng .wh:last-child{left:auto;right:8%}
 & .puff{position:absolute;z-index:2;width:26px;height:26px;margin:-22px 0 0 -13px;border-radius:50%;background:#fff;opacity:0;pointer-events:none;animation:trn-puff 1.5s cubic-bezier(.2,.6,.4,1) both}
 & .toot .eng svg{animation:trn-hop .55s cubic-bezier(.3,.7,.4,1)}
 & .links .toot .eng svg{animation-name:trn-hop2}
 & .toot .blk,& .toot .box{animation:trn-bump .5s calc(var(--n,3)*45ms + .1s) cubic-bezier(.3,.7,.4,1)}
 & .fine{position:relative;display:flex;justify-content:space-between;gap:16px;padding:0 3.4cqw 16px;color:var(--ft,#fff);font-size:15px}
 @container (max-width:1000px){& .links .box{font-size:16px}& .tree{width:30cqw}& .tree .gifts{display:block;width:112%;margin:-21% 0 0 -4%;position:relative}& .say h4{max-width:11ch;font-size:56px}& .say div{flex-direction:column-reverse;align-items:flex-start}}
 @container (max-width:760px){
  & .pre{min-height:0;padding:32px 18px 44px}
  & .foot{min-height:max(860px,var(--h));background-size:100% 40%,auto,auto}
  & .foot::before{top:calc(40% - 14px);height:14px}
  & .lights i:nth-child(n+12){display:none}
  & .room{gap:16px;padding-top:0}
  & .say{position:static;max-width:none;margin:62px 18px auto;padding-right:0}
  & .say h4{font-size:29px;max-width:11.5ch}
  & .say div{flex-direction:column-reverse;align-items:flex-start;gap:16px;margin-top:14px}
  & .say p{max-width:19ch;font-size:17px}
  & .tree .gifts{display:block;width:112%;margin:-21% 0 0 -4%;position:relative}
  & .tree{right:12px;top:56px;width:39cqw}
  & .line{padding:0 14px 15px}
  & .links{--s:64px;--wd:24px}
  & .links .car::after{width:9px}
  & .box{min-height:0;padding:9px 12px 8px;font-size:15.5px}
  & .links .box{font-size:15.5px}
  & .box a{display:flex;align-items:center;min-height:36px;padding:0}
  & .links .car:nth-child(2)::after{display:none}
  & .links .eng{display:none}
  & .box a{letter-spacing:-.02em}
  & .fine{padding:0 18px 14px;font-size:14px}
 }
 @media (prefers-reduced-motion:reduce){& *,& *::before{animation:none!important}}
}
@keyframes trn-tw{0%,100%{opacity:1}50%{opacity:.45}}
@keyframes trn-puff{0%{opacity:0;transform:scale(.3)}16%{opacity:.92}100%{opacity:0;transform:translate(var(--dx),-92px) scale(calc(var(--z)*2.5))}}
@keyframes trn-hop{0%,100%{transform:none}35%{transform:translateY(-9px) rotate(-3deg)}70%{transform:translateY(1px)}}
@keyframes trn-hop2{0%,100%{transform:scaleX(-1)}35%{transform:scaleX(-1) translateY(-9px) rotate(-3deg)}70%{transform:scaleX(-1) translateY(1px)}}
@keyframes trn-bump{0%,100%{transform:none}40%{transform:translateY(-7px) rotate(1.4deg)}}
`,
  wire,
};
