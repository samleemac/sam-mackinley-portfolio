// The six footers on /footers, ported from the prototype Sam approved.
// Brands and copy are made up for the demo. Each footer builds its markup
// as a string (the visitor's name is escaped) and wires its own scroll,
// pointer and touch behaviour against the demo's scroll box.

import {
  clamp,
  clock,
  cols,
  ease,
  esc,
  fitTo,
  q,
  reducedMotion,
  type FooterDemo,
} from "./engine";

const pulls = new WeakMap<HTMLElement, number>();

const IC = {
 ig:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/></svg>',
 yt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9.3v5.4l4.6-2.7z" fill="currentColor" stroke="none"/></svg>',
 wave:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 11v2M8 7.5v9M12 4v16M16 8.5v7M20 10.5v3"/></svg>',
 chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 20l1.4-4A8 8 0 1 1 8.6 19z"/></svg>',
 pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
 ring:'<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="13" r="6.5"/><circle cx="16" cy="13" r="6.5"/></svg>',
 peak:'<svg viewBox="0 0 40 40"><path d="M3 33L15.5 10l6.5 11.5 5-7.5L37 33z" fill="currentColor"/><circle cx="29" cy="9" r="3.2" fill="currentColor"/></svg>',
 grape:'<svg viewBox="0 0 48 52"><path d="M24 15c0-7 5-12 13-13-1 7-6 12-13 13z" fill="currentColor"/><path d="M24 15v-5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><g fill="currentColor"><circle cx="15" cy="22" r="4.6"/><circle cx="24.5" cy="22" r="4.6"/><circle cx="34" cy="22" r="4.6"/><circle cx="19.8" cy="30.5" r="4.6"/><circle cx="29.2" cy="30.5" r="4.6"/><circle cx="24.5" cy="39" r="4.6"/></g></svg>'
};
const BENCH='<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice"><rect width="200" height="150" fill="url(#g-wall)"/><rect y="106" width="200" height="44" fill="#c7b59c"/><ellipse cx="100" cy="119" rx="72" ry="6" fill="#000" opacity=".16"/><path d="M60 84L55 113h6l7-29zM132 84l7 29h6l-5-29z" fill="#7d4f2a"/><path d="M48 82l-8 36h7l10-36zM143 82l10 36h7l-8-36z" fill="#9a6538"/><rect x="34" y="73" width="132" height="12" rx="3" fill="url(#g-oak)"/><path d="M42 78h112M46 81.5h96" stroke="#a46d3d" stroke-width=".7" opacity=".6"/></svg>';
const SCENE=[
 ['30%','<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><circle cx="1120" cy="470" r="260" fill="url(#g-sun)"/><circle cx="1120" cy="470" r="84" fill="#ffd994"/></svg>'],
 ['19%','<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><path d="M0 560L180 470l150 50 190-120 180 100 160-70 180 90 180-110 180 80 200-60V900H0z" fill="#9a7290" opacity=".9"/></svg>'],
 ['10%','<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><path d="M0 655l220-95 200 80 220-100 220 110 220-80 220 90 300-80V900H0z" fill="#5b3f62"/></svg>'],
 ['3%','<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><path d="M0 760c300-60 520-40 800-70s500 10 800-20V900H0z" fill="#211a2c"/><path d="M560 900c80-80 200-120 340-160 100-28 220-40 340-50" stroke="#f3b562" stroke-width="9" fill="none" opacity=".85"/><g transform="translate(1062 695) rotate(-4)" fill="none" stroke="#ffd18a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="-18" cy="0" r="12"/><circle cx="18" cy="0" r="12"/><path d="M-18 0L-3 0L12-16H-8L-18 0M-3 0L-8-16M12-16L18 0M12-16l2-5h5"/><path d="M-8-19L4-32L17-21M-8-19L3-8L-1 4"/><circle cx="8" cy="-38" r="5.5" fill="#ffd18a"/></g></svg>']
];
const SLEEVES=[
 ['Low Tide','Marla Quinn','radial-gradient(circle at 30% 35%,#f4d35e 0 18%,transparent 19%),linear-gradient(#1f4e79 0 58%,#0b2239 58%)'],
 ['Static Hymns','The Ferrymen','repeating-linear-gradient(0deg,#e8e2d6 0 6px,#16151a 6px 12px)'],
 ['Night Bus','Okon','radial-gradient(circle at 70% 70%,#ff4d6d 0 22%,transparent 23%),radial-gradient(circle at 30% 30%,#7b2cbf 0 26%,transparent 27%),#120f1c'],
 ['Paper Lungs','Iris Vale','conic-gradient(from 45deg,#f1f0ea 0 25%,#d64933 0 50%,#f1f0ea 0 75%,#2b2d42 0)'],
 ['Harbour Lights','Sol and Ade','linear-gradient(135deg,#ffb347,#ff5e62 45%,#2d1b4e)']
];
const FOOD=[
 '<svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice"><rect width="100" height="130" fill="#2747d6"/><circle cx="38" cy="46" r="26" fill="#ff8a1e"/><circle cx="38" cy="46" r="21" fill="#ffc15a"/><path d="M38 46V25M38 46l15-15M38 46h21M38 46l15 15M38 46v21M38 46L23 61M38 46H17M38 46L23 31" stroke="#ff9a2e" stroke-width="2.2"/><circle cx="66" cy="94" r="24" fill="#ff8a1e"/><circle cx="58" cy="86" r="5" fill="#ffb052" opacity=".8"/><path d="M68 70c4-8 12-10 18-8-3 7-10 10-18 8z" fill="#2fae5b"/></svg>',
 '<svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice"><rect width="100" height="130" fill="#0f6b70"/><g id="fi"><path d="M10 0c14-12 42-12 56 0-14 12-42 12-56 0z" fill="#cfdde2"/><path d="M66 0l14-10v20z" fill="#b5c7ce"/><path d="M22-5c14-4 28-3 38 2" stroke="#7f9aa5" stroke-width="2" fill="none"/><circle cx="19" cy="-2" r="2.2" fill="#13292e"/></g><use href="#fi" transform="translate(4 36)"/><use href="#fi" transform="translate(96 68) scale(-1 1)"/><use href="#fi" transform="translate(6 100)"/></svg>',
 '<svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice"><rect width="100" height="130" fill="#ff8fa3"/><circle cx="38" cy="50" r="23" fill="#e3302c"/><circle cx="68" cy="90" r="21" fill="#e3302c"/><ellipse cx="30" cy="42" rx="7" ry="4" fill="#fff" opacity=".35"/><ellipse cx="61" cy="83" rx="6" ry="3.5" fill="#fff" opacity=".35"/><path d="M38 29l4-6 2 5 6-2-4 5 5 3-7 0-2 5-2-5-7 1 5-4-4-4z" fill="#2c8a3f"/><path d="M68 70l4-6 2 5 6-2-4 5 5 3-7 0-2 5-2-5-7 1 5-4-4-4z" fill="#2c8a3f"/></svg>',
 '<svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice"><rect width="100" height="130" fill="#f1b42f"/><path d="M12 84l76-34v30L12 98z" fill="#ffe08a"/><path d="M12 84v14l76-18V50z" fill="none"/><path d="M12 98h76V80L12 98z" fill="#f6cc5a"/><path d="M12 84l76-34" stroke="#e8a51f" stroke-width="3"/><circle cx="40" cy="80" r="5" fill="#f3c74e"/><circle cx="62" cy="70" r="3.5" fill="#f3c74e"/><circle cx="74" cy="78" r="4.5" fill="#f3c74e"/><circle cx="28" cy="90" r="3" fill="#f3c74e"/></svg>',
 '<svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice"><rect width="100" height="130" fill="#56662a"/><path d="M12 30c30 10 50 40 76 80" stroke="#3b471b" stroke-width="3" fill="none"/><ellipse cx="34" cy="30" rx="16" ry="5" transform="rotate(25 34 30)" fill="#a9b86a"/><ellipse cx="66" cy="62" rx="16" ry="5" transform="rotate(-30 66 62)" fill="#a9b86a"/><ellipse cx="40" cy="58" rx="11" ry="14" fill="#2b3118"/><ellipse cx="62" cy="92" rx="11" ry="14" fill="#9aa84a"/><ellipse cx="34" cy="96" rx="10" ry="13" fill="#2b3118"/><ellipse cx="37" cy="53" rx="3" ry="4" fill="#fff" opacity=".2"/></svg>',
 '<svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice"><rect width="100" height="130" fill="#c8693b"/><ellipse cx="50" cy="74" rx="38" ry="24" fill="#e7ad66"/><ellipse cx="50" cy="68" rx="34" ry="17" fill="#d99449"/><path d="M28 64q8-9 16 0M44 60q8-9 16 0M60 64q8-9 16 0" stroke="#f3cf93" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="102" rx="30" ry="4" fill="#000" opacity=".15"/></svg>'
];

export const FOOTERS: FooterDemo[] = [
{id:'reveal',title:'Background reveal',brand:'Morrow',who:'a slow-travel company',tags:['On scroll','Live clocks'],
 desc:'The page lifts away like a curtain. Behind it sits a soft, moving scene and one last line that turns white, then the footer slides up over the top.',
 hint:'Scroll down. The page lifts like a curtain.',
 pals:[{n:'Dusk',v:{'--sky1':'#f4c38c','--sky2':'#9db4c6','--sea':'#3d6b79','--land':'#4f5b37','--sun':'#ffe6ae','--ink':'#151515','--paper':'#ffffff'}},
       {n:'Fjord',v:{'--sky1':'#d3e3ec','--sky2':'#7c9db4','--sea':'#23485c','--land':'#2c3d3a','--sun':'#f6f8f4','--ink':'#10161a','--paper':'#f7f9fa'}},
       {n:'Desert',v:{'--sky1':'#f6b59c','--sky2':'#e6a77e','--sea':'#b8673d','--land':'#7e3f2a','--sun':'#fff1cc','--ink':'#1d120d','--paper':'#fffaf5'}}],
 sw:p=>[p['--sky1'],p['--sea'],p['--paper']],
 build:(n,s)=>`<div class="r">
<div class="r-bg" aria-hidden="true"><div class="r-scene"><i class="r-sky"></i><i class="r-sun"></i><i class="r-land"></i><i class="r-sea"></i><i class="r-glint"></i><i class="r-streak"></i></div></div>
<section class="r-page">
 <div class="r-nav"><b class="r-logo">${esc(n)}</b><span class="r-links"><a>Journeys</a><a>How it works</a><a>Journal</a></span><a class="r-pill">Plan a trip</a></div>
 <div class="r-body"><div><p class="r-kick">Slow travel, planned by people who have been</p><h3 class="r-h">Trips that take <em>their</em> time.</h3></div>
 <ul class="r-trips"><li><b>The Douro by rail</b><span>9 nights</span><span>Portugal</span></li><li><b>Hokkaido in snow</b><span>12 nights</span><span>Japan</span></li><li><b>Coast of Oaxaca</b><span>10 nights</span><span>Mexico</span></li></ul></div>
 <p class="r-scroll">Keep scrolling</p>
 <div class="r-wordbox"><div class="r-word">${esc(n)}</div></div>
</section>
<div class="r-cta"><div><p class="r-line">Leave the inbox at home. <em>Find</em> the horizon, <em>slowly.</em></p><a class="r-glass">Plan a trip with us</a></div></div>
<footer class="r-foot">
 <div class="r-left"><p class="r-tag">${IC.ring}<span>Postcards from the <em>slow</em> lane, once a month</span></p><form class="r-form"><input type="email" placeholder="Email address" aria-label="Email address"><button type="button" data-demo>Subscribe</button></form></div>
 <div class="r-clocks">${[['Porto','Europe/Lisbon'],['Sapporo','Asia/Tokyo'],['Oaxaca','America/Mexico_City'],['Tromsø','Europe/Oslo']].map(([p,z])=>`<div><small>${p}</small><time data-tz="${z}">${clock(z)}</time></div>`).join('')}</div>
 <div class="r-cols">${cols([['Journeys',['Europe','Asia','The Americas','Gift a trip']],['Company',['Our story','Guides','Press','Careers']],['Help',['FAQs','Insurance','Contact','Privacy']],['Follow',['Instagram','YouTube','Newsletter']]])}</div>
 <div class="r-legal"><span>© 2026 ${esc(n)} Travel Ltd</span><span>hello@${s}.travel</span></div>
</footer></div>`,
 wire(root,vp,c){const page=q(root,'.r-page'),word=q(root,'.r-word'),box=q(root,'.r-wordbox'),cta=q(root,'.r-cta>div'),foot=q(root,'.r-foot');
  return{fit(){fitTo(word,box,640);root.style.setProperty('--cpad',Math.round(Math.max(14,(c.H()-foot.offsetHeight-cta.offsetHeight)/2))+'px')},start:()=>Math.max(0,c.top(page)+page.offsetHeight-c.H()*1.04),
   update(){const b=c.top(page)+page.offsetHeight-vp.scrollTop,p=reducedMotion()?1:clamp(1-b/c.H());root.style.setProperty('--p',p.toFixed(3));root.style.setProperty('--q',clamp((p-.3)/.5).toFixed(3))}}}
},
{id:'stretch',title:'Stretching letters',brand:'Taller',who:'a furniture workshop',tags:['On scroll','Tap'],
 desc:'Your name, set huge along the bottom. As people scroll, every letter stretches to a different height. Tap or hover a letter and it springs.',
 hint:'Scroll to the bottom, then tap the letters.',
 pals:[{n:'Stone',v:{'--bg':'#eae3d8','--ink':'#14110e','--card':'#dcd1c1'}},{n:'Night',v:{'--bg':'#121110','--ink':'#ede6da','--card':'#2a2724'}},{n:'Sage',v:{'--bg':'#d9e0d0','--ink':'#18211a','--card':'#c6d0bb'}}],
 sw:p=>[p['--bg'],p['--ink'],p['--card']],
 build:(n,s)=>`<div class="t">
<section class="t-pre"><p class="t-k">${esc(n)}, workshop and showroom</p><h3 class="t-h">Furniture made the <em>long</em> way.</h3><p class="t-p">Solid timber, hand-cut joints, finished with oil and patience. Every piece is signed and numbered, and we fix it for as long as you own it.</p><p class="t-scroll">Keep scrolling</p></section>
<footer class="t-foot">
 <div class="t-top"><div class="t-about"><p>Open to visitors Tuesday to Saturday. Come in and sit on everything.</p><a>hola@${s}.studio</a></div>
 <figure class="t-piece"><div class="t-img">${BENCH}</div><small>(2026)</small><b>Banco Ola</b><span>Solid oak bench, twelve made</span></figure></div>
 <div class="t-meta"><a class="t-btn">Book a workshop visit</a><span class="t-ig"><a>Instagram</a><i></i><a>hola@${s}.studio</a></span></div>
 <div class="t-stage"><div class="t-word" aria-label="${esc(n)}">${[...n.toUpperCase()].map(ch=>ch===' '?'<span class="sp"></span>':`<span class="t-l" aria-hidden="true">${esc(ch)}</span>`).join('')}</div></div>
 <div class="t-legal"><span>${esc(n)} © 2026</span><a>Privacy</a><a>Cookies</a><a>Legal notice</a><span class="t-mark"><em>built</em> slow®</span></div>
</footer></div>`,
 wire(root,vp,c,mode){const word=q(root,'.t-word'),stage=q(root,'.t-stage'),ls=[...root.querySelectorAll<HTMLElement>('.t-l')],K=[1.62,1.22,1.5,1.12,1.42,1.3,1.58,1.18,1.48,1.26];
  if(mode==='live')root.addEventListener('pointerover',e=>{const l=(e.target as HTMLElement).closest<HTMLElement>('.t-l');if(!l)return;l.classList.add('pull');window.clearTimeout(pulls.get(l));pulls.set(l,window.setTimeout(()=>l.classList.remove('pull'),240))});
  return{fit(){fitTo(word,stage,560);stage.style.height=Math.round(word.offsetHeight*1.68)+'px'},start:()=>Math.max(0,c.top(stage)-c.H()*.95),
   update(){const p=ease(c.end(stage.offsetHeight+c.H()*.35));ls.forEach((l,i)=>l.style.setProperty('--s',(1+p*(K[i%K.length]-1)).toFixed(3)))}}}
},
{id:'parallax',title:'Parallax',brand:'Uphill',who:'an e-bike tour company',tags:['On scroll','Layered scene'],
 desc:'The last picture on the page lifts off in layers, far hills moving slower than near ones, to uncover a bright footer waiting underneath.',
 hint:'Scroll down. The footer is waiting underneath.',
 pals:[{n:'Lime',v:{'--lime':'#d7ff3d','--uink':'#121212'}},{n:'Signal',v:{'--lime':'#ff6b2c','--uink':'#170a04'}},{n:'Ice',v:{'--lime':'#bff0ff','--uink':'#0b1a22'}}],
 sw:p=>[p['--lime'],p['--uink'],'#e17e66'],
 build:(n)=>`<div class="u">
<section class="u-pre"><p class="u-k">${esc(n)}, guided e-bike days</p><h3>Pick a climb. We'll handle the hills.</h3><ul class="u-tours"><li><b>Coast to col</b><span>62 km</span><span>1,450 m up</span></li><li><b>The valley loop</b><span>38 km</span><span>720 m up</span></li><li><b>Three passes</b><span>94 km</span><span>2,300 m up</span></li></ul><p class="u-go">Keep scrolling</p></section>
<section class="u-scene">${SCENE.map(([d,svg])=>`<div class="u-l" style="--d:${d}" aria-hidden="true">${svg}</div>`).join('')}
 <a class="u-tag">Book a ride</a>
 <div class="u-copy"><h3>Ready for the long way up?</h3><p>Guided e-bike days through the mountains. You bring the legs, we bring the battery.</p></div>
</section>
<footer class="u-foot"><div class="u-in">
 <div class="u-left"><p class="u-big">Bikes that do the hard part. You keep the view.</p><div class="u-brand">${IC.peak}<b>${esc(n)}</b></div></div>
 <div class="u-right"><div class="u-cols">${cols([['Rides',['Day tours','Multi-day','Private groups','Gift cards']],['Company',['About us','Our guides','Bikes we use','Jobs']],['Help',['Fitness guide','What to bring','FAQs','Contact']]])}</div>
 <div class="u-follow"><small>Follow the climb</small><div><a aria-label="Instagram">${IC.ig}</a><a aria-label="YouTube">${IC.yt}</a><a aria-label="Routes">${IC.pin}</a></div></div></div>
 <div class="u-legal"><span>© ${esc(n)} Rides 2026. All rights reserved.</span><span><a>Privacy</a><a>Cookies</a></span><span>Site by <u>Sam MacKinley</u></span></div>
</div></footer></div>`,
 wire(root,vp,c){const foot=q(root,'.u-foot');
  return{fit(){root.classList.toggle('u-tall',foot.offsetHeight>c.H()*.92)},start:()=>Math.max(0,c.max()-foot.offsetHeight-c.H()*.25),update(){root.style.setProperty('--p',ease(c.end(foot.offsetHeight)).toFixed(3))}}}
},
{id:'blur',title:'Blurred logo',brand:'Nadir',who:'a recording studio',tags:['On scroll','Pointer','Glass'],
 desc:'A huge logo sits half behind frosted glass. Scroll and it rises out of the blur; move a pointer or finger over it and the bars answer back.',
 hint:'Scroll down, then move over the logo.',
 pals:[{n:'Mono',v:{'--bg':'#000000','--fg':'#ffffff'}},{n:'Violet',v:{'--bg':'#13081f','--fg':'#c3a6ff'}},{n:'Ember',v:{'--bg':'#150605','--fg':'#ff5b3d'}}],
 sw:p=>[p['--bg'],p['--fg']],
 build:(n,s)=>`<div class="n">
<section class="n-pre">
 <div class="n-nav"><b>${esc(n)}</b><span>Rooms</span><span>Sessions</span><span>Rates</span><a class="n-p n-pw">Book</a></div>
 <div class="n-made"><p>Recently made here</p><ul class="n-sleeves">${SLEEVES.map(([t,a,bg])=>`<li><i class="n-art" style="background:${bg}"></i><b>${t}</b><span>${a}</span></li>`).join('')}</ul></div>
</section>
<section class="n-top">
 <div class="n-hero"><h3>Make it loud.<br>Make it last.</h3><div class="n-btns"><a class="n-p">Hear our work</a><a class="n-p n-pw">Book a session</a></div></div>
 <div class="n-mark" aria-hidden="true"><div class="n-bars">${[54,74,100,84,62,92,58].map((h,i)=>`<i style="--bh:${h}%;--dl:-${(i*.23).toFixed(2)}s"></i>`).join('')}</div></div>
</section>
<footer class="n-foot">
 <div class="n-soc">${[['Instagram',IC.ig],['Spotify',IC.wave],['YouTube',IC.yt],['WhatsApp',IC.chat]].map(([l,ic])=>`<a>${ic}<span>${l}</span><em>↗</em></a>`).join('')}</div>
 <div class="n-cols">${cols([['Studio',['About','Rooms','Gear list','Rates']],['Sessions',['Recording','Mixing','Mastering','Podcasts']],['Resources',['Session prep','Blog','FAQs','Cookies']],['Contact',[`hello@<wbr>${s}.co.uk`,'0117 496 0321','Bristol, UK','Open 10am till late']]])}</div>
 <p class="n-legal">© 2026 ${esc(n)} Sound. All rights reserved.</p>
</footer></div>`,
 wire(root,vp,c,mode){const foot=q(root,'.n-foot'),mark=q(root,'.n-mark'),bars=[...root.querySelectorAll<HTMLElement>('.n-bars i')];
  if(mode==='live'){const reset=()=>bars.forEach(b=>b.style.setProperty('--b','0%'));
   root.addEventListener('pointermove',e=>{const w=mark.getBoundingClientRect().width*.22+1;bars.forEach(b=>{const r=b.getBoundingClientRect(),d=Math.abs(e.clientX-(r.left+r.width/2))/w;b.style.setProperty('--b',(Math.max(0,1-d)*16).toFixed(1)+'%')})});
   root.addEventListener('pointerleave',reset);root.addEventListener('pointercancel',reset);root.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')window.setTimeout(reset,500)})}
  const top=q(root,'.n-top'),hh=q(root,'.n-hero');
  return{rest:()=>Math.min(c.max(),Math.max(0,c.top(hh)-20)),start:()=>Math.max(0,Math.min(c.top(top)-12,c.max()-foot.offsetHeight-c.H()*.5)),update(){root.style.setProperty('--p',ease(c.end(foot.offsetHeight+mark.offsetHeight*.55)).toFixed(3))}}}
},
{id:'stairs',title:'Staircase',brand:'Socalco',who:'a hillside winery',tags:['On scroll','Big links'],
 desc:'Steps build in from both edges and meet in the middle, carrying your logo up with them. Calm, solid and very hard to forget.',
 hint:'Scroll to the bottom. The steps build from both sides.',
 pals:[{n:'Wine',v:{'--bg':'#e8e3d7','--dk':'#4a1428','--on':'#f3e9dc'}},{n:'Moss',v:{'--bg':'#dde5d3','--dk':'#1e3b26','--on':'#e9f1e1'}},{n:'Slate',v:{'--bg':'#e3e7ea','--dk':'#1c2734','--on':'#e9eef3'}}],
 sw:p=>[p['--bg'],p['--dk']],
 build:(n)=>`<div class="s">
<section class="s-pre"><p class="s-k">(Our wines)</p><h3>Steep slopes.<br>Small harvests.</h3>
 <ul class="s-wines"><li><b>Ladeira</b><span>Mencía</span><span>2023</span></li><li><b>Pedra Alta</b><span>Godello</span><span>2024</span></li><li><b>Vello</b><span>Old-vine blend</span><span>2021</span></li></ul><p class="s-scroll">Keep scrolling</p></section>
<footer class="s-foot">
 <div class="s-links">${([['Visit',['Home','Our story','The vineyard','Tastings','Stay with us','Contact']],['Wines',['All wines','Red','White','Gift boxes','Wine club']],['Language',['Galego','Español','English']],['Follow',['Instagram','Facebook','YouTube']]] as Array<[string,string[]]>).map(([h,l])=>`<div><small>(${h})</small><ul>${l.map(x=>`<li><a>${x}</a></li>`).join('')}</ul></div>`).join('')}</div>
 <div class="s-stairs" aria-hidden="true"><div class="s-shape"></div><div class="s-mark"><span class="s-brand">${IC.grape}<b>${esc(n)}</b></span></div></div>
 <div class="s-base"><address>Lugar da Ladeira, 4<br>Ribeira Sacra<br>Galicia, Spain</address>
 <div class="s-legal"><span>© 2026 ${esc(n)} S.L. All rights reserved</span><span><a>Cookies</a><a>Privacy</a><a>Drink responsibly</a></span></div></div>
</footer></div>`,
 wire(root,vp,c){const st=q(root,'.s-stairs'),shape=q(root,'.s-shape'),S=[[5,22],[5,42],[5,62],[5,82],[60,100],[5,82],[5,62],[5,42],[5,22]],k=S.length;
  return{start:()=>Math.max(0,c.top(st)-c.H()*1.05),update(){const a=c.top(st)-c.H(),m=c.max(),p=reducedMotion()?1:clamp((vp.scrollTop-a)/Math.max(1,m-a)),pts=['0% 100%'];let x=0;
   S.forEach(([w,h],i)=>{const d=Math.min(i,k-1-i),e=ease(clamp((p-d*.13)/.48)),y=(100-h*e).toFixed(2);pts.push(x+'% '+y+'%',(x+w)+'% '+y+'%');x+=w;if(i===4)root.style.setProperty('--ec',e.toFixed(3))});
   pts.push('100% 100%');shape.style.clipPath='polygon('+pts.join(',')+')'}}}
},
{id:'hover',title:'Hover image',brand:'Mercat',who:'a food market hall',tags:['Hover','Touch drag'],
 desc:'Your name in giant letters. Hover, or drag a finger across, and each letter flips into a picture of what you sell.',
 hint:'Scroll down, then hover or drag across the big word.',
 pals:[{n:'Bone',v:{'--bg':'#f3f0e8','--ink':'#15130f'}},{n:'Green',v:{'--bg':'#e7eee0','--ink':'#12301f'}},{n:'Night',v:{'--bg':'#14120f','--ink':'#f3eee4'}}],
 sw:p=>[p['--bg'],p['--ink'],'#ff8a1e'],
 build:(n)=>{let k=0;return `<div class="m">
<section class="m-pre"><div class="m-card"><p>Open every day from 7am</p><h3>Seventy stalls.<br>One roof.</h3><div class="m-tiles">${FOOD.slice(0,3).map(x=>`<span>${x}</span>`).join('')}</div></div><p class="m-scroll">Keep scrolling</p></section>
<footer class="m-foot">
 <div class="m-top"><p>Fresh every morning since 1931</p><nav><a>Stalls</a><a>Opening hours</a><a>Events</a><a>Jobs</a><a>Contact</a></nav></div>
 <div class="m-wordbox"><div class="m-word" aria-label="${esc(n)}">${[...n.toUpperCase()].map(ch=>ch===' '?'<span class="sp"></span>':`<span class="m-l" aria-hidden="true"><span class="m-ch">${esc(ch)}</span><span class="m-im">${FOOD[(k++)%FOOD.length]}</span></span>`).join('')}</div></div>
 <div class="m-row"><span><a>Fruit and veg</a><a>Fish</a><a>Bakery</a><a>Deli</a><a>Flowers</a></span><span><a>TikTok</a><a>Instagram</a><a>Facebook</a><a>Newsletter</a></span></div>
 <div class="m-legal"><span><a>Accessibility</a><a>Privacy</a><a>Terms</a><a>Cookie settings</a></span><span>© 2026 ${esc(n)} Market Hall</span></div>
</footer></div>`},
 wire(root,vp,c,mode){const word=q(root,'.m-word'),box=q(root,'.m-wordbox'),foot=q(root,'.m-foot'),ls=[...root.querySelectorAll<HTMLElement>('.m-l')];let tm=0;
  const set=(i:number)=>ls.forEach((l,j)=>l.classList.toggle('on',j===i));
  const at=(x:number)=>ls.findIndex(l=>{const r=l.getBoundingClientRect();return x>=r.left&&x<=r.right});
  if(mode==='live'){
   word.addEventListener('pointermove',e=>set(at(e.clientX)));
   word.addEventListener('pointerdown',e=>{window.clearTimeout(tm);set(at(e.clientX))});
   word.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')set(-1)});
   word.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'){window.clearTimeout(tm);tm=window.setTimeout(()=>set(-1),1400)}});
   word.addEventListener('pointercancel',()=>{window.clearTimeout(tm);tm=window.setTimeout(()=>set(-1),900)})}
  return{fit(){fitTo(word,box,460)},start:()=>Math.max(0,c.top(foot)-c.H()*.55),update(){},
   auto(t){if(t<0){set(-1);return}const i=Math.floor(t/430)%(ls.length+3);set(i<ls.length?i:-1)}}}
}
];
