// Neo-brutalist. A flea market whose name is the way in: every letter is a
// stall. A for armchairs, T for toasters, whatever the business is called.
// Press one and it goes in like a key, and its table is laid out underneath.

import { esc, q, reducedMotion, type FooterDemo } from "../engine";
import { still } from "./kit";

type Stall = [what: string, line: string, price: string, thing: string];
const STALLS: Record<string, Stall[]> = {
  A: [["Armchairs", "Sit in it first. Somebody has.", "€35", "Green velvet, one owner, one cat"], ["Ashtrays", "Nobody smokes. Everybody buys one.", "€4", "Shaped like a boot"]],
  B: [["Buttons", "By the scoop. Bring the coat.", "€2", "A scoop, all brown"]],
  C: [["Clocks", "Right twice a day, most of them.", "€18", "Cuckoo, minus the cuckoo"]],
  D: [["Doorknobs", "For doors you haven’t got yet.", "€6", "Brass, slightly loose"]],
  E: [["Enamel", "Chipped, which is how you know.", "€9", "Coffee pot, blue"]],
  F: [["Frames", "The photo’s free. We don’t know them either.", "€7", "Oval, with somebody’s uncle"]],
  G: [["Glasses", "Five of a set of six, always.", "€5", "Five of six, gold rim"]],
  H: [["Hats", "Bigger than your head. All of them.", "€12", "Straw, slightly sat on"]],
  I: [["Irons", "Good for books. Bad for shirts.", "€8", "Cast, weighs the same as a dog"]],
  J: [["Jugs", "This one’s a fish. You pour it out of the fish.", "€14", "Fish jug, glugs"]],
  K: [["Keys", "We don’t know what for.", "€1", "Big, promising"]],
  L: [["Lamps", "They work. The shade’s a matter of opinion.", "€22", "Standing, orange, tasselled"]],
  M: [["Mirrors", "You look great. It’s the mirror.", "€28", "Round, kind"]],
  N: [["Nutcrackers", "Loud, and very good at one thing.", "€3", "Iron, squirrel-shaped"]],
  O: [["Odd shoes", "Half price, obviously.", "€5", "Left, size 42"], ["Oil paintings", "Mostly of boats. Mostly leaning.", "€40", "Boat, leaning"]],
  P: [["Postcards", "Already written. Better that way.", "€1", "“Weather bad. Wish you were here.”"]],
  Q: [["Quilts", "Heavy enough to count as company.", "€45", "Double, very red"]],
  R: [["Records", "He’ll play you any of them. He’ll sing, too.", "€6", "Best of 1974, side B missing"], ["Rugs", "Forty of them. Two are carpets.", "€60", "Red, long, for a corridor"]],
  S: [["Spoons", "A drawer’s worth. Bring a drawer.", "€3", "A fistful, assorted"], ["Suitcases", "For going nowhere, nicely.", "€16", "Tan, sticker from Lisbon"]],
  T: [["Toasters", "Tested this morning. Slightly too well.", "€15", "Chrome, two slice, keen"], ["Teapots", "Lids included, where there are lids.", "€8", "Yellow, no lid"]],
  U: [["Umbrellas", "It’ll rain at one. It always does.", "€5", "Black, survived 2009"]],
  V: [["Vases", "Your aunt had this one.", "€10", "Your aunt’s"]],
  W: [["Watches", "Wind it. No, the other way.", "€25", "Steel, ten minutes fast"]],
  X: [["Xylophones", "One. It went quickly last time.", "€20", "One, no sticks"]],
  Y: [["Yo-yos", "Still goes down. Sometimes comes up.", "€2", "Wooden, red"]],
  Z: [["Zips", "For everything that’s stopped closing.", "€1", "Long, brass"]],
};
const FLAT = ["--c1", "--c2", "--c3", "--c4"];
const plain = (ch: string) => ch.normalize("NFD")[0].toUpperCase();

export const market: FooterDemo = {
  id: "market",
  title: "Every letter’s a stall",
  brand: "Rastro",
  who: "a Sunday flea market",
  tags: ["Neo-brutalist", "Press", "Any name"],
  desc: "Neo-brutalist: a huge name, thick black lines, flat loud colours and shadows with hard edges. The name does a job as well. Every letter’s a stall you can press, A for armchairs, T for toasters, and what’s on the table turns up underneath. There’s a stall for every letter, so it works with your name too.",
  hint: "Press the letters.",
  pals: [
    { n: "Sunday", v: { "--c1": "#ff5c39", "--c2": "#ffd02f", "--c3": "#4fc3f7", "--c4": "#7bd66b", "--ink": "#0a0a0a", "--paper": "#ffffff" } },
    { n: "Fruit", v: { "--c1": "#ff8fc7", "--c2": "#c8f04b", "--c3": "#ff9d2e", "--c4": "#b79bff", "--ink": "#0a0a0a", "--paper": "#fffdf2" } },
    { n: "Paint", v: { "--c1": "#ffe600", "--c2": "#ff4d4d", "--c3": "#ffffff", "--c4": "#3ddbd0", "--ink": "#0a0a0a", "--paper": "#f4f4f4" } },
  ],
  sw: (p) => [p["--c1"], p["--c2"], p["--c3"]],
  css: `
.mk{--b:4px;background:var(--paper);color:var(--ink);font:500 17px/1.35 var(--fx-familjen),system-ui,sans-serif}
.mk button{font:inherit;color:inherit;cursor:pointer}
.mk :focus-visible{outline:4px solid var(--ink);outline-offset:4px}
.mk-pre{min-height:62cqw;max-height:none;padding:4cqw 4cqw 6cqw;display:grid;align-content:space-between;gap:40px;background:var(--c2)}
.mk-pre h3{font:400 clamp(44px,9cqw,150px)/.92 var(--fx-dela),sans-serif;letter-spacing:-.045em;max-width:9em}
.mk-pre p{font-size:clamp(18px,1.9cqw,28px);max-width:24em}
.mk-foot{border-top:var(--b) solid}
.mk-row{display:grid;grid-template-columns:1.3fr 1.5fr auto;border-bottom:var(--b) solid}
.mk-row>*{display:flex;align-items:center;min-height:62px;padding:8px 22px;border-left:var(--b) solid}
.mk-row>:first-child{border-left:0}
.mk-row .go{background:var(--ink);color:var(--paper);font-weight:700}
.mk-name{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:calc(var(--s) + 6px) calc(var(--s) + 4px);padding:3cqw calc(3cqw + var(--s)) calc(3cqw + var(--s)) 3cqw;--s:1.15cqw}
.mk-name button{position:relative;aspect-ratio:var(--ar);padding:0;border:var(--b) solid var(--ink);border-radius:0;background:var(--c);box-shadow:var(--s) var(--s) 0 var(--ink);font:400 var(--fs)/1 var(--fx-dela),sans-serif;padding-bottom:.12em;display:grid;place-items:center;overflow:hidden;transition:transform .1s steps(3),box-shadow .1s steps(3)}
.mk-name button:hover{transform:translate(-3px,-3px);box-shadow:calc(var(--s) + 3px) calc(var(--s) + 3px) 0 var(--ink)}
.mk-name button[aria-pressed=true]{transform:translate(var(--s),var(--s));box-shadow:0 0 0 var(--ink);background:var(--ink);color:var(--c)}
.mk-name i{background:repeating-linear-gradient(45deg,var(--ink) 0 4px,transparent 4px 14px);border:var(--b) solid var(--ink)}
.mk-table{display:grid;grid-template-columns:1.25fr 1fr;border-block:var(--b) solid;background:var(--c)}
.mk-say{padding:3cqw}
.mk-say h4{font:400 clamp(30px,5.4cqw,92px)/.95 var(--fx-dela),sans-serif;letter-spacing:-.045em}
.mk-say p{margin-top:16px!important;font-size:clamp(18px,1.7cqw,26px)}
.mk-side{display:grid;place-items:center;padding:2.6cqw;border-left:var(--b) solid;background:var(--c-next)}
.mk-tag{width:min(100%,430px);border:var(--b) solid;background:var(--paper);box-shadow:10px 10px 0 var(--ink)}
.mk-tag>div{display:flex;justify-content:space-between;gap:16px;align-items:center;padding:12px 16px;border-bottom:var(--b) solid;font-weight:700}
.mk-tag b{font:400 clamp(40px,5cqw,76px)/1 var(--fx-dela),sans-serif;letter-spacing:-.05em;padding:14px 16px 20px;display:block}
.mk-tag button{display:block;width:100%;min-height:54px;border:0;border-top:var(--b) solid;background:var(--c);font-weight:700}
.mk-tag button:hover{background:var(--ink);color:var(--paper)}
.mk-tag button[aria-pressed=true]{background:var(--ink);color:var(--paper)}
.mk-last{grid-template-columns:auto auto 1fr auto;border-bottom:0}
.mk-last>*{min-height:58px}
.mk a:hover{text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:4px}
@container (max-width:700px){
.mk-pre{min-height:130cqw;padding:26px 18px}
.mk-pre h3{font-size:15cqw}
.mk-row{grid-template-columns:1fr 1fr}
.mk-row>*{padding:8px 16px}
.mk-row .go{grid-column:1/-1;border-left:0;border-top:var(--b) solid}
.mk-name{--s:8px;grid-template-columns:repeat(var(--cm),minmax(0,1fr));padding:16px 26px 26px 16px}
.mk-name button{font-size:var(--fm)}
.mk-table{grid-template-columns:1fr}
.mk-say{padding:20px 18px 22px}
.mk-say h4{font-size:11.5cqw}
.mk-side{border-left:0;border-top:var(--b) solid;padding:22px 28px 28px 18px}
.mk-last>:nth-child(3){display:none}
.mk-last>:last-child{grid-column:1/-1;border-left:0;border-top:var(--b) solid}
}
@media (prefers-reduced-motion:reduce){.mk-name button{transition:none}}
`,
  build: (n, s) => {
    const letters = [...n.trim()];
    // Long names go on two rows, so each letter stays big enough to press.
    const cols = letters.length > 9 ? Math.ceil(letters.length / 2) : Math.max(3, letters.length);
    // On a phone, anything over four letters takes two rows, or three.
    const cm = letters.length > 14 ? Math.ceil(letters.length / 3) : letters.length > 4 ? Math.ceil(letters.length / 2) : cols;
    const seen: Record<string, number> = {};
    let c = -1;
    return `<div class="mk">
<section class="mk-pre"><h3>Somebody else’s rubbish.</h3><p>Two hundred stalls under the railway arches, every Sunday. Bring cash and a bigger car.</p></section>
<footer class="mk-foot">
 <div class="mk-row"><span>Sundays, eight till two</span><span>Under the arches, behind the station</span><a class="go">Get a stall, €12</a></div>
 <div class="mk-name" role="group" aria-label="${esc(n)}. Every letter is a stall." style="--cols:${cols};--cm:${cm};--fm:${(86 / cm) * 0.78}cqw;--ar:${cols > 7 ? ".8" : cols > 4 ? ".92" : "1.1"};--fs:${(94 / cols) * (cols > 7 ? 0.74 : 0.8)}cqw">
 ${letters
   .map((ch) => {
     const k = plain(ch);
     const list = STALLS[k];
     if (!list) return ch === " " ? "<i aria-hidden='true'></i>" : `<button type="button" disabled style="--c:var(--paper)">${esc(ch)}</button>`;
     const at = (seen[k] = (seen[k] ?? -1) + 1) % list.length;
     c++;
     return `<button type="button" data-k="${k}" data-at="${at}" data-c="${c % 4}" aria-pressed="false" aria-label="${esc(ch)}, ${list[at][0]}" style="--c:var(${FLAT[c % 4]})">${esc(ch.toUpperCase())}</button>`;
   })
   .join("")}
 </div>
 <div class="mk-table" style="--c:var(--c1);--c-next:var(--c2)">
  <div class="mk-say" aria-live="polite"><h4></h4><p></p></div>
  <div class="mk-side"><div class="mk-tag"><div><span class="thing"></span></div><b></b><button type="button" class="keep" aria-pressed="false">Keep it for me</button></div></div>
 </div>
 <div class="mk-row mk-last"><a>hola@${s}.es</a><a>600 555 030</a><span>If it rains, we’re still there. We’re under a bridge.</span><span>© 2026 ${esc(n)}</span></div>
</footer></div>`;
  },
  wire(root) {
    still(root);
    const keys = [...root.querySelectorAll<HTMLButtonElement>(".mk-name button[data-k]")];
    const table = q(root, ".mk-table");
    const head = q(root, ".mk-say h4");
    const line = q(root, ".mk-say p");
    const thing = q(root, ".thing");
    const price = q(root, ".mk-tag b");
    const keep = q(root, ".keep");
    let on = -1;
    let used = false;
    const press = (i: number) => {
      const b = keys[i];
      if (!b || i === on) return;
      on = i;
      keys.forEach((k, j) => k.setAttribute("aria-pressed", String(j === i)));
      const [what, say, cost, item] = STALLS[b.dataset.k as string][Number(b.dataset.at)];
      const tint = Number(b.dataset.c);
      table.style.setProperty("--c", `var(${FLAT[tint]})`);
      table.style.setProperty("--c-next", `var(${FLAT[(tint + 1) % 4]})`);
      head.textContent = `${what[0]} is for ${what.toLowerCase()}.`;
      line.textContent = say;
      thing.textContent = item;
      price.textContent = cost;
      keep.textContent = "Keep it for me";
      keep.setAttribute("aria-pressed", "false");
    };
    keys.forEach((k, i) => k.addEventListener("click", (e) => {
        used ||= e.isTrusted;
        press(i);
      }));
    keep.addEventListener("click", () => {
      const was = keep.getAttribute("aria-pressed") === "true";
      keep.setAttribute("aria-pressed", String(!was));
      keep.textContent = was ? "Keep it for me" : "Kept till noon. Ask for Lolo.";
    });
    press(0);
    return {
      update() {},
      // The preview presses along the name by itself, until somebody else does.
      auto(time) {
        if (time >= 0 && !used && !reducedMotion() && keys.length) press(1 + (Math.floor(time / 650) % Math.max(1, keys.length - 1)));
      },
    };
  },
};
