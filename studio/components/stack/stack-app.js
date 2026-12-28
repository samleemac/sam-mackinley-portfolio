/* eslint-disable */
// "Stack your homepage": the builder, its live mock homepage and the preview strip.
// Ported from the approved prototype as plain DOM code. mountStack() wires it into
// the markup in ./markup.ts and returns a cleanup for when the page unmounts.
// The site footer (components/Footer.tsx) carries the curtain and the studio hours;
// this file only fills in its mini homepage and its send link.

import { gbpLabel, isUkTime } from '../../lib/money';
import { bindGlide } from '../details/glide';
import { bindHold } from '../details/hold';
import { shake } from '../details/motion';

export function mountStack() {
const _ac = new AbortController(), _sig = _ac.signal, _obs = [];
// Visitors on UK time see the sample prices in pounds and a pounds guide on the plans.
const UK = isUkTime();
const jump = (y) => { const h = document.documentElement, was = h.style.scrollBehavior; h.style.scrollBehavior = 'auto'; window.scrollTo(0, y); h.style.scrollBehavior = was; };

const $=(s,r=document)=>r.querySelector(s);
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=t=>1-Math.pow(1-t,3);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOUCH=matchMedia('(hover: none)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'')||'yourname';
const store={get(k,d){try{const v=localStorage.getItem('sm-stack-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('sm-stack-'+k,JSON.stringify(v))}catch(e){}}};
function fitTo(el,box,max){if(!el||!box)return;el.style.fontSize='100px';el.style.width='max-content';const w=el.offsetWidth;el.style.width='';const cs=getComputedStyle(box),W=(box.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight))*.995;if(w>0&&W>0)el.style.fontSize=Math.min(max,100*W/w).toFixed(2)+'px'}

/* icons for each line of work */
const I={
 scissors:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/>',
 comb:'<path d="M4 8h16v3H4zM6 11v6M9 11v6M12 11v6M15 11v6M18 11v6"/>',
 bottle:'<path d="M10 2h4v4l2 3v11a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V9l2-3z"/><path d="M8 13h8"/>',
 mirror:'<ellipse cx="12" cy="9" rx="6" ry="7"/><path d="M12 16v6M8 22h8"/>',
 bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
 wrench:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>',
 house:'<path d="M3 11l9-8 9 8v10H3z"/><path d="M9 21v-6h6v6"/>',
 helmet:'<path d="M3 16a9 9 0 0 1 18 0z"/><path d="M2 16h20M10 7v4M14 7v4"/>',
 cup:'<path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h2a2 2 0 0 1 0 4h-2M8 2v3M12 2v3"/>',
 bean:'<ellipse cx="12" cy="12" rx="6" ry="9" transform="rotate(30 12 12)"/><path d="M9 5c4 4 2 10 6 14"/>',
 croissant:'<path d="M3 15c2-6 6-9 9-9s7 3 9 9c-2 1-4 0-5-2l-4-6-4 6c-1 2-3 3-5 2z"/>',
 leaf:'<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15z"/><path d="M5 19l8-8"/>',
 shoe:'<path d="M3 16l2-8 4 2 3-1 8 5v3H3z"/><path d="M3 19h17"/>',
 stopwatch:'<circle cx="12" cy="13" r="8"/><path d="M12 13V9M10 2h4M12 2v3"/>',
 dumbbell:'<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>',
 route:'<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>',
 nib:'<path d="M12 2l6 8-6 12-6-12z"/><circle cx="12" cy="11" r="1.5"/><path d="M12 12.5V22"/>',
 palette:'<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-2 0-3 2-1 3-1a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
 camera:'<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l2-3h4l2 3"/>',
 layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
 heart:'<path d="M12 20s-8-4.5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6.5-8 11-8 11z"/>',
 hands:'<path d="M7 11V6a2 2 0 0 1 4 0v5M11 10V4a2 2 0 0 1 4 0v7M15 9a2 2 0 0 1 4 0v4a8 8 0 0 1-8 8h-1a6 6 0 0 1-5-3l-2-4a2 2 0 0 1 3-2l2 2"/>',
 bowl:'<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M8 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4"/>'
};
const ico=(k,cls='')=>`<svg viewBox="0 0 24 24" aria-hidden="true"${cls?` class="${cls}"`:''}>${I[k]}</svg>`;

const TRADES=[
 {id:'salon',n:'Salon',brief:'hair',name:'Lumen Hair',kick:'Hair and colour, Tuesday to Saturday',hero:'Hair that still looks good on day <em>five</em>.',lede:'Cuts, colour and blow-dries from a small team that takes its time.',cta:'Book an appointment',cta2:'See prices',ic:['scissors','comb','bottle','mirror'],
  svc:[['Cut and finish','Wash, cut and blow-dry','€48'],['Colour','Roots to full head','from €85'],['Balayage','Hand-painted, soft grow-out','from €140'],['Blow-dry','Smooth, waves or volume','€30']],
  prices:'Prices',gal:'Inside the salon',book:'Pick a time',hours:[['Tue to Fri','9am to 6pm'],['Saturday','9am to 4pm'],['Sun and Mon','Closed']],line:'See you in the <em>chair</em>.'},
 {id:'trades',n:'Trades',brief:'trades',name:'Northline Home Services',kick:'Plumbing, heating and electrics',hero:'Fixed properly, tidied up after, <em>same week</em>.',lede:'Boilers, bathrooms, leaks and electrics, done properly and explained in plain words.',cta:'Get a quote',cta2:'Our services',ic:['wrench','house','bolt','helmet'],
  svc:[['Boilers','Fitted, serviced and repaired','from €2,200'],['Bathrooms','Designed and fitted','from €4,500'],['Electrics','Rewires, fuse boards, EV chargers','from €450'],['Callouts','Leaks and faults found and fixed','€60 an hour']],
  prices:'Prices',gal:'Recent jobs',book:'Request a visit',hours:[['Mon to Fri','7am to 6pm'],['Saturday','Emergencies only'],['Sunday','Closed']],line:'Job done. <em>Properly</em>.'},
 {id:'cafe',n:'Café',brief:'coffee',name:'Fold Coffee',kick:'Coffee, bakes and brunch',hero:'Good coffee, slow mornings, buns out by <em>eight</em>.',lede:'A small café with a big window, a short menu and a long table.',cta:'Order ahead',cta2:'See the menu',ic:['cup','bean','croissant','leaf'],
  svc:[['Flat white','Our house espresso','€3.20'],['Cardamom bun','Baked every morning','€3.50'],['Brunch plate','Eggs, greens, sourdough','€11'],['Batch brew','Changes every week','€2.40']],
  prices:'Menu',gal:'Around the café',book:'Book a table',hours:[['Mon to Fri','7.30am to 4pm'],['Weekends','8.30am to 3pm'],['Bank holidays','9am to 2pm']],line:'Same time <em>tomorrow</em>?'},
 {id:'coach',n:'Coach',brief:'athletic',name:'Stride Club',kick:'Running coaching and group runs',hero:'Run further without the sore <em>knees</em>.',lede:'Plans built around your week, a coach who checks in, and a club to run with.',cta:'Book a free call',cta2:'How it works',ic:['shoe','stopwatch','dumbbell','route'],
  svc:[['1:1 coaching','A plan that fits your week','€90 a month'],['Group runs','Tuesdays and Saturdays','€8 a run'],['Race plans','5k to marathon','€60'],['Strength','Twice a week, 30 minutes','€45 a month']],
  prices:'Prices',gal:'On the road',book:'Book a free call',hours:[['Group runs','Tue 7pm, Sat 8am'],['Calls','Mon to Fri'],['Replies','Within a day']],line:'See you at the <em>start</em> line.'},
 {id:'creative',n:'Creative',brief:'creatives',name:'Paper Moon Studio',kick:'Brand and print studio',hero:'Brands for people who <em>make</em> things.',lede:'Logos, packaging and print that look as good on the shelf as they do on screen.',cta:'See our work',cta2:'Start a project',ic:['nib','palette','camera','layers'],
  svc:[['Brand identity','Logo, colours, type','from €1,800'],['Packaging','Boxes, labels, bags','from €900'],['Print','Cards, menus, posters','from €250'],['Social kits','Templates you can edit','€400']],
  prices:'Prices',gal:'Recent work',book:'Book a call',hours:[['Studio','Mon to Thu'],['Calls','By appointment'],['Replies','Within two days']],line:'Let us make <em>something</em>.'},
 {id:'charity',n:'Charity',brief:'community',name:'Riverside Pantry',kick:'Community food bank and warm space',hero:'Food, warmth and a cup of tea for <em>anyone</em>.',lede:'Run by volunteers, open four days a week, no questions asked.',cta:'Donate',cta2:'Volunteer',ic:['heart','hands','bowl','house'],
  svc:[['Food bank','Tuesday to Friday','Free'],['Warm space','Tea, Wi-Fi and a seat','Free'],['Volunteer','Two hours a week helps','Join us'],['Donate','Food, time or money','Give']],
  prices:'How to help',gal:'This week',book:'Volunteer for a shift',hours:[['Tue to Fri','10am to 3pm'],['Donations','Mon to Sat'],['Warm space','Tue to Fri']],line:'Thank you for being <em>here</em>.'}
];
const PALS=[
 {id:'chalk',n:'Chalk',v:{'--bg':'#f5f3ee','--ink':'#1c1d19','--acc':'#3e5c45','--soft':'#e5e7dc','--on':'#ffffff'}},
 {id:'lilac',n:'Lilac',v:{'--bg':'#ffffff','--ink':'#19171c','--acc':'#b593ff','--soft':'#f1edfb','--on':'#19171c'}},
 {id:'clay',n:'Clay',v:{'--bg':'#f7f0e7','--ink':'#2a1d16','--acc':'#c4623a','--soft':'#eddfcf','--on':'#ffffff'}},
 {id:'night',n:'Night',v:{'--bg':'#121412','--ink':'#eef1e8','--acc':'#d7ff3d','--soft':'#1f231e','--on':'#121412'}},
 {id:'sea',n:'Sea',v:{'--bg':'#eef5f7','--ink':'#0f2730','--acc':'#ff8a3d','--soft':'#dbe9ee','--on':'#0f2730'}}
];
const TYPES=[
 {id:'clean',n:'Clean',v:{'--hf':'var(--sk-manrope),Manrope,Inter,sans-serif','--hw':'800','--hl':'-.035em','--ht':'none','--hi':'normal'}},
 {id:'editorial',n:'Editorial',v:{'--hf':'var(--sk-newsreader),Newsreader,Georgia,serif','--hw':'400','--hl':'-.02em','--ht':'none','--hi':'italic'}},
 {id:'loud',n:'Loud',v:{'--hf':'var(--sk-anton),Anton,Impact,sans-serif','--hw':'400','--hl':'0','--ht':'uppercase','--hi':'normal'}}
];
const thumb=d=>`<svg viewBox="0 0 30 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">${d}</svg>`;
const NAVS=[
 {id:'pill',n:'Floating',say:'a floating menu',t:thumb('<rect x="5" y="3" width="20" height="5" rx="2.5"/><path d="M4 13h22M4 16h14" opacity=".35"/>')},
 {id:'bar',n:'Full width',say:'a full-width menu',t:thumb('<path d="M3 5h6M15 5h4M21 5h6"/><path d="M3 9.5h24" opacity=".35"/><path d="M4 14h22M4 17h14" opacity=".35"/>')},
 {id:'centre',n:'Centred logo',say:'a centred logo',t:thumb('<path d="M3 5h5M22 5h5"/><rect x="11" y="3" width="8" height="4" rx="1"/><path d="M4 13h22M4 16h14" opacity=".35"/>')}
];
const HEROES=[
 {id:'words',n:'Big words',say:'big words up top',t:thumb('<path d="M4 6h22M4 10h16" stroke-width="2.4"/><path d="M4 15h10" opacity=".35"/>')},
 {id:'split',n:'Photo beside',say:'a photo beside the headline',t:thumb('<path d="M3 6h11M3 9h9" stroke-width="2"/><path d="M3 13h7" opacity=".35"/><rect x="17" y="3" width="10" height="14" rx="2"/>')},
 {id:'full',n:'Full photo',say:'a full-width photo up top',t:thumb('<rect x="2" y="2" width="26" height="16" rx="2"/><path d="M5 12h12M5 15h7" stroke-width="1.8"/>')}
];
const SECTIONS=[{id:'services',n:'Services'},{id:'prices',n:'Prices'},{id:'reviews',n:'Reviews'},{id:'gallery',n:'Gallery'},{id:'booking',n:'Booking'},{id:'find',n:'Find us'}];
const FOOTS=[{id:'reveal',n:'Background reveal'},{id:'stretch',n:'Stretching letters'},{id:'parallax',n:'Parallax'},{id:'blur',n:'Blurred logo'},{id:'stairs',n:'Staircase'},{id:'hover',n:'Hover image'}];
const DEF={trade:'salon',name:'',pal:'chalk',type:'clean',nav:'pill',hero:'split',secs:['services','prices','booking'],foot:'hover'};
const pick=(arr,id)=>arr.find(x=>x.id===id)||arr[0];
const SITES=[
 {ch:'S',t:'Elle Vie',m:'Hair & beauty salon',u:'https://www.elleviebelper.co.uk',img:'/studio/stack/ellevie.webp',pos:'72% 30%'},
 {ch:'a',t:'James Agro',m:'Earthworks & transport',u:'https://james-agro-website.vercel.app',img:'/studio/stack/james.webp',pos:'18% 50%'},
 {ch:'m',t:'Routes2Change',m:'Community wellbeing',u:'https://www.routes2change.co.uk',img:'/studio/stack/routes2change.webp',pos:'40% 60%'},
 {ch:'.',t:'Recipy',m:'Recipe app',u:'https://recipy-henna.vercel.app',img:'/studio/stack/recipy.webp',pos:'78% 55%'}
];
/* conversion: hours, plans, proof, enquiry blocks, facts */
const DAY=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const eur=s=>{const m=String(s).replace(/,/g,'').match(/\d+(\.\d+)?/);return m?+m[0]:0};
const money=v=>'€'+(v%1?v.toFixed(2):v.toLocaleString('en-GB'));
const ampm=h=>{const f=Math.floor(h),m=Math.round((h-f)*60);return (f%12||12)+(m?'.'+String(m).padStart(2,'0'):'')+(f<12?'am':'pm')};
const OPEN={salon:{2:[9,18],3:[9,18],4:[9,18],5:[9,18],6:[9,16]},trades:{1:[7,18],2:[7,18],3:[7,18],4:[7,18],5:[7,18]},
 cafe:{1:[7.5,16],2:[7.5,16],3:[7.5,16],4:[7.5,16],5:[7.5,16],6:[8.5,15],0:[8.5,15]},coach:{1:[9,18],2:[9,18],3:[9,18],4:[9,18],5:[9,18]},
 creative:{1:[9,17.5],2:[9,17.5],3:[9,17.5],4:[9,17.5]},charity:{2:[10,15],3:[10,15],4:[10,15],5:[10,15]}};
function openNow(id,d=new Date()){const o=OPEN[id];if(!o)return '';const h=d.getHours()+d.getMinutes()/60,t=o[d.getDay()];
 if(t&&h>=t[0]&&h<t[1])return `<b class="dot on"></b>Open now · until ${ampm(t[1])}`;
 for(let i=0;i<8;i++){const x=new Date(d);x.setDate(d.getDate()+i);const s=o[x.getDay()];if(s&&(i>0||h<s[0]))return `<b class="dot"></b>Closed now · opens ${i===0?'today':i===1?'tomorrow':DAY[x.getDay()]} ${ampm(s[0])}`}
 return ''}
const nextOpen=(id,n=5)=>{const o=OPEN[id]||{},out=[],d=new Date();for(let i=1;out.length<n&&i<22;i++){const x=new Date(d);x.setDate(d.getDate()+i);const s=o[x.getDay()];if(s)out.push([`${DAY[x.getDay()]} ${x.getDate()} ${MON[x.getMonth()]}`,`${ampm(s[0])} to ${ampm(s[1])}`])}return out};
const PLANS=[
 {id:'launch',n:'Just this page',price:'€500',time:'typically 3–4 weeks',say:'One page that says what you do and asks for the booking. 50% to start, 50% when it goes live.'},
 {id:'site',n:'The whole site',price:'€1,200',time:'typically 6–10 weeks',say:'Several pages, a look built for your brand, and room to add more later. 50% to start, 50% when it goes live.'},
 {id:'partner',n:'Built and looked after',price:'€250/mo',time:'site built first, then 10–25 hours a month',rec:1,say:'Your site built, then hosting, SEO, fixes and new pages every month. You see your homepage working before the first payment, then it’s a 3-month minimum.'}
];
const STACK_URL='https://sammackinley.com/studio/templates';
const PROOF={
 salon:{site:'Elle Vie',m:'Hair & beauty salon',u:'https://www.elleviebelper.co.uk',img:0,q:'Sam took our old website and made it much more professional and sleek.',by:'Lyndi, Owner · Elle Vie'},
 trades:{site:'James Agro',m:'Earthworks & transport',u:'https://james-agro-website.vercel.app',img:1,q:'Professional from the first call to launch.',by:'James, Owner · James Agro BV'},
 charity:{site:'Routes2Change',m:'Community wellbeing CIC',u:'https://www.routes2change.co.uk',img:2,q:'He understood our brand so quickly, even though we only had a few ideas to start with.',by:'Paula Dawson · Routes 2 Change CIC'},
 coach:{site:'Gijs Running',m:'Running coach',u:'https://sammackinley.com',th:'/studio/stack/gijs_t.webp',q:'It has become my best tool for bringing new runners on board.',by:'Gijs de Jong · Gijs Running'},
 creative:{site:'Wrangle & Bloom',m:'Equine coaching & photography',u:'https://wrangle-and-bloom-website.vercel.app/index.html',th:'/studio/stack/wrangle_t.webp',kind:1},
 cafe:{site:'Yoyogi',m:'Matcha house, Madrid. Not a client or affiliated.',u:'https://yoyogimadrid.vercel.app',th:'/studio/stack/yoyogi_t.webp',kind:2}
};
function proofCard(t){const p=PROOF[t.id],box=$('#proof');if(!p||!box)return;
 const src=p.img!=null&&SITES[p.img]?SITES[p.img].img:p.th,pos=p.img!=null&&SITES[p.img]?SITES[p.img].pos:'50% 30%';
 const im=src?`<img src="${src}" alt="" style="object-position:${pos}">`:`<i aria-hidden="true">${p.site.charAt(0)}</i>`;
 box.innerHTML=`<a class="pf" href="${p.u}" target="_blank" rel="noopener">${im}<span><small>${p.kind===2?'A concept site of mine':p.kind?'A recent build':'Built for '+({salon:'a salon',trades:'a trades business',cafe:'a café',coach:'a coach',creative:'a creative studio',charity:'a charity'}[t.id]||'a business')+' like yours'}</small><b>${p.site} <em>${p.m}</em></b>${p.q?`<q>${p.q}</q><cite>${p.by}</cite>`:''}</span></a>`;
 window.__sfFirst=SITES.findIndex(x=>x.t===p.site)}
const ASK={
 salon:{s:'a three-tap booking block',chip:'Book in 3 taps',k:'Book in three taps',h:'What can we do for you?',status:1,
  q:[{l:'Choose treatments',multi:1,o:t=>t.svc.map(s=>[s[0],s[2]])},{l:'When suits you?',o:t=>nextOpen(t.id,5)},{l:'Morning or afternoon?',o:()=>[['Morning'],['Afternoon']]}],
  out:(a,t,n)=>{const sel=a[0].map(j=>t.svc[j]);if(!sel.length)return {lab:'Your message',msg:'Tap a treatment and your message writes itself.',cta:t.cta};
   const tot=sel.reduce((s,x)=>s+eur(x[2]),0),from=sel.some(x=>/from/.test(x[2]));const day=a[1]!=null?nextOpen(t.id,5)[a[1]][0]:'';
   return {lab:'Your message',msg:`Hi ${esc(n)}, I’d like ${list(sel.map(x=>lc(x[0])))}${day?`, ideally ${day}`:''}${a[2]!=null?(day?' ':', ')+['in the morning','in the afternoon'][a[2]]:''}. Thanks,`,
    sum:`Guide price ${from?'from ':''}${money(tot)}, confirmed by the salon`,cta:'Send request',small:'Or call, or message on WhatsApp.'}}},
 trades:{s:'an instant price',chip:'Instant price',k:'Get a price in about twenty seconds',h:'What needs doing?',
  q:[{l:'The job',o:t=>t.svc.map(s=>[s[0]])},{l:'Where',o:()=>[['House'],['Flat'],['Business']]},{l:'When',o:()=>[['This week'],['This month'],['Just planning']]}],
  out:(a,t)=>{if(a[0]==null)return {lab:'Your price',msg:'Tell us about the job and we’ll price it in about twenty seconds.',cta:t.cta};
   const s=t.svc[a[0]];return {lab:'Typical price',big:s[2].replace(/^from /,'From '),msg:`${s[0]}${a[1]!=null?`, ${['house','flat','business'][a[1]]}`:''}${a[2]!=null?`, ${['this week','this month','just planning'][a[2]]}`:''}.`,
    cta:`Get a price · ${s[2].replace(/^from /,'from ')}`,small:'One field. We reply within <i class="blank">one working day</i>.'}}},
 cafe:{s:'order ahead',chip:'Order ahead',k:'Order ahead, skip the queue',h:'What can we get you?',status:1,
  q:[{l:'Your order',multi:1,o:t=>t.svc.map(s=>[s[0],s[2]])},{l:'Pick up at',o:()=>[['8:00'],['8:30'],['9:00'],['9:30'],['10:00']]}],
  out:(a,t)=>{const sel=a[0].map(j=>t.svc[j]);if(!sel.length)return {lab:'Your order',msg:'Tap what you’d like. Pay at the counter when you collect.',cta:t.cta};
   return {lab:'Your order',msg:`${list(sel.map(x=>lc(x[0])))}${a[1]!=null?` for ${['8:00','8:30','9:00','9:30','10:00'][a[1]]}`:''}.`,sum:`${money(sel.reduce((s,x)=>s+eur(x[2]),0))}, pay at the counter`,cta:'Send order',small:'Arrives on our WhatsApp, laid out and totalled.'}}},
 coach:{s:'a where-do-I-start quiz',chip:'Where do I start?',k:'Three quick questions',h:'Where do I start?',
  q:[{l:'What would you like to change?',o:()=>[['Run my first 5k'],['Get faster'],['Train for a race'],['Run without sore knees']]},{l:'How much do you run now?',o:()=>[['Not yet'],['Now and then'],['Every week']]},{l:'How do you like to train?',o:()=>[['With a group'],['On my own, with a plan']]}],
  out:(a,t)=>{if(a.some(v=>v==null))return {lab:'Your starting point',msg:`Question ${a.filter(v=>v!=null).length+1} of 3. Nothing to commit to.`,cta:t.cta};
   const s=a[2]===0?t.svc[1]:a[0]===2?t.svc[2]:a[0]===3?t.svc[3]:t.svc[0];
   return {lab:'Your starting point',big:s[0],msg:`${s[1]}. ${s[2]}.`,cta:t.cta,small:'Your answers go with your message, so we start from where you are.'}}},
 creative:{s:'a what-brings-you-here picker',chip:'What brings you here?',k:'Start here',h:'What brings you here?',
  q:[{l:'I need…',o:t=>t.svc.map(s=>[s[0]])}],
  out:(a,t)=>{if(a[0]==null)return {lab:'Pick one',msg:'Each answer opens its own next step.',cta:t.cta2,small:'Just browsing? See the work.'};
   const s=t.svc[a[0]];return {lab:s[0],big:s[2].replace(/^from /,'From '),msg:`${s[1]}.`,cta:`Ask about ${lc(s[0])}`,small:'Just browsing? See the work.'}}},
 charity:{s:'a get-help, give-help block',chip:'Get help, give help',k:'How can we help?',h:'Start here',
  q:[{l:'I’m here to…',o:()=>[['Get food or a warm seat'],['Volunteer'],['Donate']]}],
  out:(a,t)=>{if(a[0]==null)return {lab:'Coming up',msg:nextOpen(t.id,3).map(d=>`${d[0]}, ${d[1]}`).join('<br>'),cta:'Find us'};
   return [{lab:'Coming up',msg:nextOpen(t.id,3).map(d=>`${d[0]}, ${d[1]}`).join('<br>'),cta:'Find us',small:'Just come along. Can’t make these? Tell us what would help.'},
    {lab:'Volunteer',msg:'Two hours a week helps. Pick a shift and we’ll be in touch.',cta:t.book},
    {lab:'Donate',msg:'Food, time or money. See what’s needed this week.',cta:'Donate'}][a[0]]}}
};
const AQ={};
const secName=(id,t)=>id==='booking'&&ASK[t.id]?ASK[t.id].chip:pick(SECTIONS,id).n;
const secSay=(id,t)=>id==='booking'&&ASK[t.id]?ASK[t.id].s:pick(SECTIONS,id).n.toLowerCase();
function askHTML(t,n,alt){const k=ASK[t.id];const a=AQ[t.id]||(AQ[t.id]=k.q.map(q=>q.multi?[]:null));const o=k.out(a,t,n);
 return `<section class="sc pad${alt}" id="s-booking"><div class="ak"><div class="ak-q"><p class="k">${k.k}</p><h2 class="hd">${k.h}</h2>${k.status?`<p class="ak-st">${openNow(t.id)}</p>`:''}
 ${k.q.map((q,i)=>`<div class="ak-g" role="group" aria-label="${q.l}"><p>${i+1}&nbsp; ${q.l}</p><div class="ak-o">${q.o(t).map((x,j)=>{const on=q.multi?a[i].includes(j):a[i]===j;return `<button type="button" data-aq="${i}:${j}" aria-pressed="${on}">${x[0]}${x[1]?` <small>${x[1]}</small>`:''}</button>`}).join('')}</div></div>`).join('')}</div>
 <div class="ak-out" aria-live="polite"><p class="k">${o.lab}</p>${o.big?`<p class="ak-big hd">${o.big}</p>`:''}<p class="ak-msg">${o.msg}</p>${o.sum?`<p class="ak-sum">${o.sum}</p>`:''}<a class="bt">${o.cta}</a>${o.small?`<p class="ak-small">${o.small}</p>`:''}</div></div></section>`}
const BAR={salon:t=>[openNow('salon'),'Book'],trades:t=>[`${t.hours[0][0]}, ${t.hours[0][1]}`,t.cta],cafe:t=>[openNow('cafe'),t.cta],
 coach:t=>['Next group run: '+t.hours[0][1].split(',')[0],t.cta],creative:t=>['Brand identity '+t.svc[0][2],t.cta2],charity:t=>[openNow('charity'),t.cta]};
const CALL={salon:1,trades:1};
const barHTML=t=>{const b=BAR[t.id]?BAR[t.id](t):[t.kick,t.cta];return `<div class="mk-ask" aria-hidden="true"><div><span>${b[0]}</span><a class="bt">${b[1]===t.cta?ctaHTML(t):b[1]}</a></div></div>`};
const FACTS={
 salon:[['Open since','year'],['The team','names and years'],['Google rating','score']],
 trades:[['Insured to','your cover'],['Registered with','your scheme'],['Areas we cover','your towns'],['Years trading','how many']],
 cafe:[['Beans from','your roaster'],['Seats','how many'],['Dogs','welcome?']],
 coach:[['Qualified with','your body'],['Runners coached','how many'],['First call','free?']],
 creative:[['Clients include','names'],['Founded','year'],['Based in','town']],
 charity:[['Registered charity','number'],['Safeguarding lead','name'],['Volunteers','how many']]
};
const factsHTML=t=>FACTS[t.id]?`<ul class="fx-strip" aria-label="Facts to add">${FACTS[t.id].map(f=>`<li><span>${f[0]}</span><i class="blank">${f[1]}</i></li>`).join('')}</ul>`:'';


let S=Object.assign({},DEF,store.get('state',{}));
if(!Array.isArray(S.secs))S.secs=DEF.secs.slice();
S.secs=S.secs.filter(id=>SECTIONS.some(s=>s.id===id)).slice(0,3);
S.name=String(S.name||'').slice(0,30);
/* DELIGHT 1: parts meter */
const PARTS=[['trade','Line of work'],['name','Name'],['pal','Colours'],['type','Type'],['nav','Menu at the top'],['hero','First screen'],['secs','Sections'],['foot','Footer']];
for(const k of ['mine','hand'])if(!Array.isArray(S[k]))S[k]=[];
S.line=String(S.line||'').slice(0,140);
const mine=(k,byHand)=>{if(byHand&&!S.hand.includes(k))S.hand=[...S.hand,k];if(S.mine.includes(k))return false;S.mine=[...S.mine,k];return true};
const code=()=>[S.trade,S.pal,S.type,S.nav,S.hero,S.secs.join('-')||'0',S.foot].join('.')+(S.name.trim()?'~'+encodeURIComponent(S.name.trim()):'');
S.plan=PLANS.some(p=>p.id===S.plan)?S.plan:'';
(function fromHash(){const m=location.hash.match(/^#s=([^&]+)/);if(!m){const f=new URLSearchParams(location.search).get('for'),t=f&&TRADES.find(x=>x.brief===f||(f==='community'&&x.id==='charity'));if(t)S.trade=t.id;return}const [body,name]=m[1].split('~');const [trade,pal,type,nav,hero,secs,foot]=body.split('.');
 const ok=(arr,v)=>arr.some(x=>x.id===v);const next={};
 if(ok(TRADES,trade))next.trade=trade;if(ok(PALS,pal))next.pal=pal;if(ok(TYPES,type))next.type=type;if(ok(NAVS,nav))next.nav=nav;if(ok(HEROES,hero))next.hero=hero;if(ok(FOOTS,foot))next.foot=foot;
 if(secs)next.secs=secs.split('-').filter(id=>SECTIONS.some(s=>s.id===id)).slice(0,3);
 if(name)try{next.name=decodeURIComponent(name).slice(0,30)}catch(e){}
 Object.assign(S,next);S.mine=PARTS.map(p=>p[0]).filter(k=>k!=='name'||S.name);S.hand=S.mine.slice()})();
let device=innerWidth<900?'phone':'desk';

/* controls */
const ctl=$('#ctl');
const group=(key,list,label,extra='')=>`<fieldset class="st"><legend>${label}${extra}</legend><div class="chips" role="group" aria-label="${label}">${list.map(o=>`<button type="button" class="chip" data-k="${key}" data-v="${o.id}" aria-pressed="false">${o.t||''}${o.sw||''}<span>${o.n}</span></button>`).join('')}</div></fieldset>`;
ctl.innerHTML=
 `<div class="st line"><label class="lbl" for="ln">Say it in a line<small>Or pick below</small></label><span class="nm"><textarea id="ln" rows="2" maxlength="140" autocomplete="off" spellcheck="false" enterkeyhint="done" placeholder="A salon called Lumen, calm"></textarea></span>
  <p class="heard" id="heard" aria-live="polite"></p>
  <div class="try" id="try"><span>Try</span><button type="button" data-line="A café called Fold, warm colours, with a menu and photos">a café</button><button type="button" data-line="A plumber called Northline, bold and dark, with reviews">a plumber</button><button type="button" data-line="A running coach called Stride, big words, prices and booking">a coach</button></div></div>`+
 group('trade',TRADES,'I run a…')+
 `<div class="st"><label class="lbl" for="nm">Called…<small>Up to 30 letters</small></label><span class="nm"><input id="nm" maxlength="30" autocomplete="organization" spellcheck="false" placeholder="Your business name"></span></div>`+
 group('pal',PALS.map(p=>({...p,sw:`<span class="sw" aria-hidden="true">${['--bg','--acc','--ink'].map(k=>`<b style="background:${p.v[k]}"></b>`).join('')}</span>`})),'Colours')+
 group('type',TYPES,'Type')+
 group('nav',NAVS,'Menu at the top')+
 group('hero',HEROES,'First screen').replace('</div></fieldset>',`<label class="chip add" id="addph"><input type="file" id="pf" accept="image/*" multiple><span id="addph-t">Add your photos</span></label></div><small class="phnote" id="phnote" style="display:block;margin-top:10px;font-size:13px;color:var(--grey)">They stay on this device.</small></fieldset>`)+
 group('secs',SECTIONS,'Sections','<small id="secs-note">Pick up to three</small>')+
 group('foot',FOOTS,'Footer','<a href="/studio/footers">See them full size</a>')+
 `<div class="sum"><small>Your homepage</small><div class="meter" id="meter" role="progressbar" aria-label="Parts picked" aria-valuemin="0" aria-valuemax="8"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><p id="sum" aria-live="polite"></p><p class="next" id="next"><span id="next-t"></span><button type="button" id="next-b">Next part</button></p><div id="proof"></div><fieldset class="plan"><legend>How much of it?</legend><div class="plan-o">${PLANS.map(p=>`<button type="button" class="pl" data-plan="${p.id}" aria-pressed="false"><b>${p.n}${p.rec?' <i>Recommended</i>':''}</b><span>from ${p.price}${UK?` (about ${gbpLabel(p.price)})`:''} · ${p.time}</span><small>${p.say}</small></button>`).join('')}</div></fieldset><form class="sam" id="sam" novalidate aria-labelledby="sam-t"><p class="sam-t" id="sam-t">Send it to Sam</p><p class="sam-s">He gets this homepage, your picks and a link back to it. Straight to his inbox.</p><div class="sam-row"><label class="sam-f"><span>Your name</span><input id="sam-name" name="name" autocomplete="name" maxlength="80"></label><label class="sam-f"><span>Your email</span><input id="sam-email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="200" required></label></div><button type="button" class="sam-add" id="sam-add" aria-expanded="false" aria-controls="sam-note-f">Add a note</button><label class="sam-f" id="sam-note-f" hidden><span>Your note</span><textarea id="sam-note" name="message" rows="3" maxlength="800"></textarea></label><input class="sam-hp" id="sam-hp" name="company" tabindex="-1" autocomplete="off" aria-hidden="true"><button type="submit" class="btn v" id="send">Send this to Sam</button><p class="sam-err" id="sam-err" role="alert"></p></form><div class="sam-done" id="sam-done" role="status" tabindex="-1" hidden><b><svg class="dt-tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.8l4.6 4.6L19.5 7" pathLength="1"/></svg> Sent. Thank you!</b><span>Sam reads every one himself and replies within a day.</span><button type="button" class="btn gh" id="sam-again">Send a changed version</button></div><div class="acts"><button type="button" class="btn gh" id="shuffle">Surprise me</button><button type="button" class="btn v" id="undo-in" hidden>Undo</button><button type="button" class="btn gh" id="showme">Show someone</button><button type="button" class="btn tx dt-hold" id="reset">Hold to start again</button></div><ol class="steps"><li>I read every one myself.</li><li>If it’s a fit, we book a short call.</li><li>You get a simple proposal with a fixed scope.</li></ol></div>`;
const nm=$('#nm');nm.value=S.name;

function syncControls(){
 ctl.querySelectorAll('.chip[data-k]').forEach(b=>{const k=b.dataset.k,v=b.dataset.v;
  const on=k==='secs'?S.secs.includes(v):S[k]===v;b.setAttribute('aria-pressed',on);b.classList.toggle('sug',on&&!S.mine.includes(k))});
 $('#secs-note').textContent=S.secs.length>=3?'Three in. A new one swaps out the oldest':'Pick up to three';
 const bk=ctl.querySelector('[data-k=secs][data-v=booking] span');if(bk)bk.textContent=secName('booking',pick(TRADES,S.trade));
}

/* the mock homepage */
const nameOf=()=>(S.name.trim()||pick(TRADES,S.trade).name).slice(0,30);
let PHOTOS=[];
const ph=(t,i,label='')=>{const v=[['135deg','40%','62%','24%'],['160deg','55%','30%','30%'],['120deg','28%','70%','70%'],['200deg','48%','40%','18%'],['100deg','35%','25%','65%'],['150deg','60%','75%','40%']][i%6];
 const src=PHOTOS.length?PHOTOS[i%PHOTOS.length]:'';
 return `<figure class="ph${src?' has-img':''}"${label?' data-add':''} style="--ang:${v[0]};--mix:${v[1]};--cx:${v[2]};--cy:${v[3]}${src?`;background-image:url(${src})`:''}">${src?'':ico(t.ic[i%4])}${label&&!src?`<small>${label}</small>`:''}</figure>`};
const SHORT={salon:'Book',trades:'Get a quote',cafe:'Order',coach:'Free call',creative:'Our work',charity:'Donate'};
const ctaHTML=t=>`<span class="ctaL">${t.cta}</span><span class="ctaS">${SHORT[t.id]||t.cta}</span>`;
function navHTML(t,n){
 const call=CALL[t.id]?'<a class="nv-call">Call</a>':'';
 if(S.nav==='pill')return `<nav class="nv nv-pill"><span class="nv-menu">Menu</span><b class="nv-logo" style="--nl:${n.length}">${esc(n)}</b>${call}<a class="bt">${ctaHTML(t)}</a></nav>`;
 if(S.nav==='centre')return `<nav class="nv nv-cen"><span class="nv-links"><a>Services</a><a>${t.prices}</a></span><b class="nv-logo" style="--nl:${n.length}">${esc(n)}</b><span class="nv-links"><a>About</a><a>Contact</a></span><span class="nv-menu">Menu</span>${call}<a class="bt">${ctaHTML(t)}</a></nav>`;
 return `<nav class="nv nv-bar"><b class="nv-logo" style="--nl:${n.length}">${esc(n)}</b><span class="nv-links"><a>Services</a><a>${t.prices}</a><a>About</a></span><span class="nv-menu">Menu</span>${call}<a class="bt">${ctaHTML(t)}</a></nav>`;
}
function heroHTML(t){
 const cta=`<div class="hr-cta"><a class="bt">${t.cta}</a><a class="bt gh">${t.cta2}</a></div>`;
 if(S.hero==='words')return `<section class="hr hr-words pad" id="s-hero"><p class="k">${t.kick}</p><h1 class="hd">${t.hero}</h1><p class="lede2">${t.lede}</p>${cta}</section>`;
 if(S.hero==='full')return `<section class="hr hr-full" id="s-hero">${ph(t,1,'Your photo')}<div class="in"><p class="k" style="opacity:.85">${t.kick}</p><h1 class="hd">${t.hero}</h1>${cta}</div></section>`;
 return `<section class="hr hr-split pad" id="s-hero"><div><p class="k">${t.kick}</p><h1 class="hd">${t.hero}</h1><p class="lede2">${t.lede}</p>${cta}</div>${ph(t,0,'Your photo')}</section>`;
}
function sectionHTML(id,t,i){
 const alt=i%2?' soft':'';
 if(id==='services')return `<section class="sc pad${alt}" id="s-services"><h2 class="hd">What we do</h2><ul class="sv">${t.svc.map((s,j)=>`<li>${ico(t.ic[j])}<b>${s[0]}</b><span>${s[1]}</span></li>`).join('')}</ul></section>`;
 if(id==='prices')return `<section class="sc pad${alt}" id="s-prices"><h2 class="hd">${t.prices}</h2><ul class="pr">${t.svc.map(s=>`<li><span>${s[0]}</span><i></i><b>${s[2]}</b></li>`).join('')}</ul></section>`;
 if(id==='reviews')return `<section class="sc pad${alt}" id="s-reviews"><h2 class="hd">In their words</h2><ul class="rv"><li><q>Your best review goes here, word for word.</q><span>A real client, with their permission</span></li><li><q>And a second one that says something different.</q><span>Another real client</span></li></ul></section>`;
 if(id==='gallery')return `<section class="sc pad${alt}" id="s-gallery"><h2 class="hd">${t.gal}</h2><div class="gl">${[0,1,2,3,4].map(j=>ph(t,j+2,j?'':'Your photos')).join('')}</div></section>`;
 if(id==='booking')return askHTML(t,nameOf(),alt);
 return `<section class="sc pad${alt}" id="s-find"><h2 class="hd">Find us</h2><div class="fu"><dl>${t.hours.map(h=>`<dt>${h[0]}</dt><dd>${h[1]}</dd>`).join('')}<dt>Address</dt><dd>Your address here</dd></dl><div class="map" aria-hidden="true"><svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice"><path d="M-10 170C80 150 140 190 230 160S370 120 420 140" stroke="var(--bg)" stroke-width="18" fill="none"/><path d="M120-10L160 250M300-10l-30 260" stroke="var(--bg)" stroke-width="12" fill="none"/><path d="M-10 70h420" stroke="var(--bg)" stroke-width="8" fill="none" opacity=".7"/><circle cx="214" cy="112" r="14" fill="var(--acc)"/><circle cx="214" cy="112" r="5" fill="var(--on)"/></svg></div></div></section>`;
}
const cols=(t,n)=>`<div class="cols"><div><h4>Visit</h4><ul><li><a>Services</a></li><li><a>${t.prices}</a></li><li><a>About</a></li></ul></div><div><h4>Contact</h4><ul><li><a>hello@${slug(n)}.com</a></li><li><a>${t.cta}</a></li><li><a>Find us</a></li></ul></div><div><h4>Follow</h4><ul><li><a>Instagram</a></li><li><a>Facebook</a></li><li><a>Newsletter</a></li></ul></div></div>`;
const legal=n=>`<div class="legal"><span>© 2026 ${esc(n)}</span><span>Privacy · Cookies</span></div>`;
const letters=(n,fn)=>{let k=0;return [...n.toUpperCase()].map(ch=>ch===' '?'<span class="sp"></span>':fn(esc(ch),k++)).join('')};
const K=[1.6,1.22,1.48,1.12,1.42,1.3,1.56,1.18,1.46,1.26];
function footHTML(t,n){
 if(S.foot==='reveal')return `<footer class="fx" id="s-foot"><div class="fr-scene"><div class="fr-blur" aria-hidden="true"></div><p class="fr-line hd">${t.line}</p></div><div class="fr-card"><div class="fr-news"><p>News from ${esc(n)}, once a month</p><div><span>Email address</span><a class="bt">Sign up</a></div></div>${cols(t,n)}${legal(n)}</div></footer>`;
 if(S.foot==='stretch')return `<footer class="fx fs" id="s-foot"><div class="fs-top"><p>${t.lede}</p><a class="bt">${t.cta}</a></div><div class="fs-stage"><div class="fs-word" aria-label="${esc(n)}">${letters(n,(c,i)=>`<span style="--k:${K[i%K.length]}">${c}</span>`)}</div></div>${legal(n)}</footer>`;
 if(S.foot==='parallax')return `<footer class="fx" id="s-foot"><div class="fp-scene"><div class="fp-l" style="--d:24%" aria-hidden="true"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><circle cx="1100" cy="440" r="90" fill="#fff" opacity=".7"/></svg></div><div class="fp-l" style="--d:16%" aria-hidden="true"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><path d="M0 560L180 470l150 50 190-120 180 100 160-70 180 90 180-110 180 80 200-60V900H0z" fill="var(--ink)" opacity=".28"/></svg></div><div class="fp-l" style="--d:9%" aria-hidden="true"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><path d="M0 655l220-95 200 80 220-100 220 110 220-80 220 90 300-80V900H0z" fill="var(--ink)" opacity=".55"/></svg></div><div class="fp-l" style="--d:3%" aria-hidden="true"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><path d="M0 760c300-60 520-40 800-70s500 10 800-20V900H0z" fill="var(--ink)" opacity=".9"/></svg></div><h3 class="hd">${t.line}</h3></div><div class="fp-foot"><div><p class="fp-big">${esc(n)}</p></div><div>${cols(t,n)}</div>${legal(n)}</div></footer>`;
 if(S.foot==='blur')return `<footer class="fx fb" id="s-foot"><div class="fb-top"><h3 class="hd">${t.line}</h3></div><div class="fb-markbox"><div class="fb-mark" aria-hidden="true">${esc(n)}</div></div><div class="fb-glass">${cols(t,n)}${legal(n)}</div></footer>`;
 if(S.foot==='stairs')return `<footer class="fx fst" id="s-foot"><div class="fst-links">${[['Visit',['Services',t.prices,'About']],['Contact',[t.cta,'Find us','Email us']],['Follow',['Instagram','Facebook','Newsletter']]].map(([h,l])=>`<div><small>(${h})</small><ul>${l.map(x=>`<li><a>${x}</a></li>`).join('')}</ul></div>`).join('')}</div><div class="fst-stairs" aria-hidden="true"><div class="fst-shape"></div><div class="fst-mark">${esc(n)}</div></div><div class="fst-base"><p>${t.hours[0][0]}, ${t.hours[0][1]}</p>${legal(n)}</div></footer>`;
 return `<footer class="fx fh" id="s-foot"><div class="fh-top"><span>${t.kick}</span><nav><a>Services</a><a>${t.prices}</a><a>About</a><a>Contact</a></nav></div><div class="fh-box"><div class="fh-word" aria-label="${esc(n)}">${letters(n,(c,i)=>`<span class="fh-l"><span class="fh-ch">${c}</span><span class="fh-im">${ph(t,i)}</span></span>`)}</div></div>${legal(n)}</footer>`;
}

const mk=$('#mk'),dev=$('#dev'),frame=$('#frame'),tip=$('#tip');
let mkRoot=null,raf=0,tipT=0,hoverOff=null;
let ver=0;
function render(target,changed,mode){
 ver++;
 const t=pick(TRADES,S.trade),n=nameOf(),y=mk.scrollTop,before=mode&&mkRoot?snapshot():null;
 mk.innerHTML=(UK?(h=>h.replace(/€/g,'£')):(h=>h))(`<div class="mk">${navHTML(t,n)}${heroHTML(t)}${factsHTML(t)}${S.secs.map((id,i)=>sectionHTML(id,t,i)).join('')}${footHTML(t,n)}</div>${barHTML(t)}`);
 mkRoot=mk.firstElementChild;tagBlocks();
 const vars={...pick(PALS,S.pal).v,...pick(TYPES,S.type).v};
 for(const k in vars){mkRoot.style.setProperty(k,vars[k]);mk.style.setProperty(k,vars[k])}
 fitFoot();wireFoot();
 mk.scrollTop=y;update();
 if(mode)choreograph(before,mode);
 if(target){const el=target==='top'?null:mk.querySelector(target);const to=target==='end'?mk.scrollHeight:(el?el.offsetTop-12:0);mk.scrollTo({top:to,behavior:RM?'auto':'smooth'})}
 $('#url').textContent=`${slug(n)}.com`;
 summary(t,n);
}
function fitFoot(){
 const f=mk.querySelector('#s-foot');if(!f)return;
 if(S.foot==='stretch'){const w=f.querySelector('.fs-word'),st=f.querySelector('.fs-stage');fitTo(w,st,420);st.style.height=Math.round(w.offsetHeight*1.66)+'px'}
 if(S.foot==='hover')fitTo(f.querySelector('.fh-word'),f.querySelector('.fh-box'),400);
 if(S.foot==='blur'){const m=f.querySelector('.fb-mark');fitTo(m,f.querySelector('.fb-markbox'),360);f.style.setProperty('--gm',-Math.round(m.offsetHeight*.46)+'px')}
}
function update(){
 if(!mkRoot)return;askBar();const f=mk.querySelector('#s-foot');if(!f)return;
 const max=mk.scrollHeight-mk.clientHeight,R=f.offsetHeight*.85;
 const p=RM?1:clamp(1-(max-mk.scrollTop)/Math.max(1,R));
 mkRoot.style.setProperty('--p',ease(p).toFixed(3));
 if(S.foot==='stairs'){const shape=f.querySelector('.fst-shape'),st=f.querySelector('.fst-stairs');
  let top=0,el=st;while(el&&el!==mk){top+=el.offsetTop;el=el.offsetParent}
  const a=top-mk.clientHeight,q=RM?1:clamp((mk.scrollTop-a)/Math.max(1,max-a)),W=[5,5,5,5,60,5,5,5,5],Hh=[22,42,62,82,100,82,62,42,22],pts=['0% 100%'];let x=0;
  W.forEach((w,i)=>{const d=Math.min(i,8-i),e=ease(clamp((q-d*.13)/.48)),yy=(100-Hh[i]*e).toFixed(2);pts.push(x+'% '+yy+'%',(x+w)+'% '+yy+'%');x+=w;if(i===4)mkRoot.style.setProperty('--ec',e.toFixed(3))});
  pts.push('100% 100%');shape.style.clipPath='polygon('+pts.join(',')+')'}
}
mk.addEventListener('scroll',()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;update()});if(tipFirst&&mk.scrollTop>30)tip.classList.add('gone')},{passive:true});
function wireFoot(){
 if(S.foot!=='hover')return;const word=mk.querySelector('.fh-word');if(!word)return;
 const ls=[...word.querySelectorAll('.fh-l')];let tm=0;
 const set=i=>ls.forEach((l,j)=>l.classList.toggle('on',j===i));
 const at=x=>ls.findIndex(l=>{const r=l.getBoundingClientRect();return x>=r.left&&x<=r.right});
 word.addEventListener('pointermove',e=>set(at(e.clientX)));
 word.addEventListener('pointerdown',e=>{clearTimeout(tm);set(at(e.clientX))});
 word.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')set(-1)});
 word.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'){clearTimeout(tm);tm=setTimeout(()=>set(-1),1400)}});
}
let tipFirst=true;
function showTip(text){tipFirst=false;tip.textContent=text;tip.classList.remove('gone');clearTimeout(tipT);tipT=setTimeout(()=>tip.classList.add('gone'),3200)}
let undoSnap=null,undoT=0;
const snapState=()=>JSON.parse(JSON.stringify(S));
function showUndo(text,snap){undoSnap=snap;$('#undo-in').hidden=true;const u=$('#undo');$('#undo-t').textContent=text;tip.classList.add('gone');u.classList.add('show');clearTimeout(undoT);undoT=setTimeout(hideUndo,9000)}
let wonLater=false;
function hideUndo(){clearTimeout(undoT);$('#undo').classList.remove('show');$('#undo-in').hidden=true;undoSnap=null;if(wonLater){wonLater=false;if(S.mine.length===PARTS.length){won.classList.add('show');setTimeout(()=>won.classList.remove('show'),5200)}}}

/* sizing the preview: desktop renders at 1200px wide and scales down; phone at 390px */
const PH=matchMedia('(max-width:900px)');
function size(){
 if(PH.matches){
  const W=frame.clientWidth,H=frame.clientHeight;if(W<40||H<30)return;
  frame.classList.remove('phone');
  const vw=frame.parentElement.classList.contains('full')?W:Math.max(W,360),k=W/vw;
  dev.style.width=W+'px';dev.style.height=H+'px';dev.style.left=dev.style.top='0px';
  mk.style.width=vw+'px';mk.style.height=H/k+'px';mk.style.transform=`scale(${k})`;
  fitFoot();update();return}
 const W=frame.clientWidth,H=frame.clientHeight,vw=device==='phone'?390:1200;
 frame.classList.toggle('phone',device==='phone');
 let k=device==='phone'?Math.min(1,(W-24)/vw,(H-24)/700):W/vw;
 const vh=device==='phone'?Math.min(844,(H-24)/k):H/k;
 dev.style.width=vw*k+'px';dev.style.height=vh*k+'px';
 dev.style.left=(device==='phone'?(W-vw*k)/2:0)+'px';dev.style.top=(device==='phone'?(H-vh*k)/2:0)+'px';
 mk.style.width=vw+'px';mk.style.height=vh+'px';mk.style.transform=`scale(${k})`;
 fitFoot();update();
}
{const ro=new ResizeObserver(size);ro.observe(frame);_obs.push(ro)}
document.querySelectorAll('[data-dev]').forEach(b=>b.addEventListener('click',()=>{device=b.dataset.dev;document.querySelectorAll('[data-dev]').forEach(x=>x.setAttribute('aria-pressed',x===b));size()}));
document.querySelectorAll('[data-dev]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.dev===device));

/* summary and brief link */
const lc=s=>s.charAt(0).toLowerCase()+s.slice(1);
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
let sumPrev=null;
function sumHTML(parts){const now={};const html=parts.map(p=>{if(typeof p==='string')return p;const [k,v]=p;now[k]=v;
 const wet=!RM&&sumPrev&&k!=='name'&&sumPrev[k]!==v;
 return `<em data-k="${k}"${wet?' class="wet"':''}>${wet?String(v).split(' ').map((w,i)=>`<span style="animation-delay:${i*45}ms">${esc(w)}</span>`).join(' '):esc(v)}</em>`}).join('');
 sumPrev=now;return html}
let briefLines=[],briefHref='/studio/contact';
function summary(t,n){
 const secs=S.secs.map(id=>secSay(id,t));
 $('#sum').innerHTML=sumHTML(['A ',['trade',t.n.toLowerCase()],' homepage for ',['name',n],' with ',['nav',pick(NAVS,S.nav).say],', ',['hero',pick(HEROES,S.hero).say],...(secs.length?[', ',['secs',list(secs)]]:[]),', and the ',['foot',lc(pick(FOOTS,S.foot).n)],' footer. ',['pal',pick(PALS,S.pal).n],' colours, ',['type',lc(pick(TYPES,S.type).n)],' type.']);
 const plan=PLANS.find(p=>p.id===S.plan),facts=(FACTS[t.id]||[]).map(f=>lc(f[0]));
 const lines=[`My homepage stack for ${n} (${t.n.toLowerCase()}): ${pick(NAVS,S.nav).say}, ${pick(HEROES,S.hero).say}${secs.length?', '+secs.join(', '):''}, ${lc(pick(FOOTS,S.foot).n)} footer, ${pick(PALS,S.pal).n.toLowerCase()} colours, ${lc(pick(TYPES,S.type).n)} type.`,`See it: ${STACK_URL}#s=${code()}`];
 if(PHOTOS.length)lines.push(PHOTOS.length>1?`I tried ${PHOTOS.length} of my own photos in it (I will send them).`:'I tried my own photo in it (I will send it).');
 if(S.line.trim())lines.push(`In my words: "${S.line.trim()}"`);
 if(facts.length)lines.push(`Facts I can send: ${list(facts)}.`);
 const note=lines.join('\n').slice(0,600); // the brief keeps the first 600 characters
 const href=`/studio/contact?for=${t.brief}${plan?`&plan=${plan.id}`:''}&note=${encodeURIComponent(note)}`;
 briefLines=lines.filter(l=>!l.startsWith('See it:'));briefHref=href;
 for(const id of ['go','won-go','sf-send','sr-go','pv-send']){const a=$('#'+id);if(a)a.href='#sam'}
 const sg=$('#sr-go');if(sg)sg.textContent=S.mine.length?'Send this to Sam':'Start a project';
 $('#send').textContent=plan?`Send to Sam · from ${plan.price}`:'Send this to Sam';
 document.querySelectorAll('[data-plan]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.plan===S.plan));
 proofCard(t);meter();
}
/* sending: straight to Sam's inbox from the card, no email app, no second page */
const SAM_API='/api/brief',SAM_TO='samleemac@outlook.com';
const samF=$('#sam'),samDone=$('#sam-done'),samErr=$('#sam-err');
function goSam(e){if(e)e.preventDefault();const wasFull=pane.classList.contains('full');if(wasFull)closeFull();
 // closing full screen puts the page back where it was; scroll to the form after that settles
 setTimeout(()=>{const target=samDone.hidden?samF:samDone;target.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'})},wasFull?80:0);
 setTimeout(()=>{if(!samDone.hidden){samDone.focus({preventScroll:true});return}($('#sam-name').value.trim()?$('#sam-email'):$('#sam-name')).focus({preventScroll:true})},RM?100:520)}
for(const id of ['won-go','pv-send','sr-go','sf-send']){const a=document.getElementById(id);if(a)a.addEventListener('click',goSam,{signal:_sig})}
$('#sam-add').addEventListener('click',()=>{const f=$('#sam-note-f');f.hidden=!f.hidden;$('#sam-add').setAttribute('aria-expanded',String(!f.hidden));$('#sam-add').textContent=f.hidden?'Add a note':'No note';if(!f.hidden)$('#sam-note').focus()});
$('#sam-again').addEventListener('click',()=>{samDone.hidden=true;samF.hidden=false;$('#sam-email').focus()});
function mailtoSam(note){const t=pick(TRADES,S.trade),body=[...briefLines,`See it: ${STACK_URL}#s=${code()}`,note].filter(Boolean).join('\n\n');
 return `mailto:${SAM_TO}?subject=${encodeURIComponent('My homepage for '+(S.name.trim()||t.name))}&body=${encodeURIComponent(body)}`}
async function photoFiles(){const out=[];let bytes=0;
 for(const [i,u] of PHOTOS.entries()){try{const b=await (await fetch(u)).blob();if(bytes+b.size>3.5*1024*1024)break;bytes+=b.size;out.push(new File([b],`photo-${i+1}.jpg`,{type:b.type||'image/jpeg'}))}catch(e){}}
 return out}
samF.addEventListener('submit',async e=>{e.preventDefault();samErr.textContent='';
 const name=$('#sam-name').value.trim(),email=$('#sam-email').value.trim(),note=$('#sam-note').value.trim();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){samErr.textContent='Add your email so Sam can reply.';$('#sam-email').focus();shake($('#sam-email').closest('.sam-f'));return}
 const btn=$('#send'),was=btn.textContent;btn.disabled=true;btn.setAttribute('aria-busy','true');btn.textContent='Sending…';
 const t=pick(TRADES,S.trade),plan=PLANS.find(p=>p.id===S.plan),files=await photoFiles();
 const brief=briefLines.map(l=>/^I tried (my own photo|\d+ of my own photos)/.test(l)?(files.length?`My photo${files.length>1?'s are':' is'} attached.`:l):l).join('\n');
 const fields={name,email,message:note,company:$('#sam-hp').value,business:S.name.trim()||t.name,trade:t.n,plan:plan?`${plan.n} (from ${plan.price})`:'',summary:$('#sum').textContent.trim(),brief,link:`${STACK_URL}#s=${code()}`};
 let body,headers={};
 if(files.length){body=new FormData();Object.entries(fields).forEach(([k,v])=>body.append(k,v));files.forEach(f=>body.append('photos',f))}
 else{body=JSON.stringify(fields);headers={'Content-Type':'application/json'}}
 try{const r=await fetch(SAM_API,{method:'POST',headers,body});const j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw new Error(j.error||String(r.status));
  samF.hidden=true;samDone.hidden=false;samDone.focus({preventScroll:true});store.set('sent',Date.now())}
 catch(err){samErr.innerHTML=`That didn’t send. <a href="${esc(mailtoSam(note))}">Email it to Sam instead</a> or <a href="${esc(briefHref)}">use the brief</a>.`}
 finally{btn.disabled=false;btn.removeAttribute('aria-busy');btn.textContent=was}});

/* changes */
const save=()=>store.set('state',S);
ctl.addEventListener('click',e=>{
 const b=e.target.closest('.chip[data-k]');if(!b)return;hideUndo();const k=b.dataset.k,v=b.dataset.v;let target=null,adding=true,swapped='';
 if(k==='secs'){if(S.secs.includes(v)){S.secs=S.secs.filter(x=>x!==v);adding=false}else if(S.secs.length<3){S.secs=[...S.secs,v];target='#s-'+v}else{swapped=S.secs[0];S.secs=[...S.secs.slice(1),v];target='#s-'+v}}
 else{if(S[k]===v){const added=mine(k,true);save();syncControls();meter();b.classList.remove('landed');void b.offsetWidth;b.classList.add('landed');showTip(added?'Kept. That part is yours now.':'Already yours.');return}
  S[k]=v;target=k==='foot'?'end':(k==='nav'||k==='hero'||k==='trade')?'top':null}
 if(k==='trade'&&!S.name.trim())nm.placeholder=pick(TRADES,v).name;
 if(k==='trade'&&S.line.trim())heard.innerHTML=`<span>You picked ${esc(pick(TRADES,v).n.toLowerCase())} by hand. Your sentence still goes to Sam.</span>`;
 mine(k,true);save();
 if(k==='pal'||k==='type'){wipe(b,()=>{syncControls();render(target,k,null)});return}
 syncControls();
 const mode=k==='trade'?'build':'diff';
 render(target,k==='secs'?'sec:'+v:k,mode);
 if(mode==='diff'&&adding)fly(b,landingPoint(k));
 if(k==='foot'&&v==='hover')showTip(PH.matches?'Open full screen, then drag across the letters':TOUCH?'Drag across the letters':'Hover the letters');
 if(swapped)showTip(`${secName(swapped,pick(TRADES,S.trade))} swapped out for ${secName(v,pick(TRADES,S.trade))}`);
});
let nt=0;
nm.addEventListener('input',()=>{hideUndo();clearTimeout(nt);nt=setTimeout(()=>{S.name=nm.value.slice(0,30);const was=S.mine.includes('name');if(S.name.trim())mine('name',true);else{S.mine=S.mine.filter(x=>x!=='name');S.hand=S.hand.filter(x=>x!=='name')}save();render(null);if(!was&&S.name.trim())sfx.place(S.mine.length)},140)});

/* ===== DELIGHT: sound (muted until asked), meter, landing, line, photos, slot ===== */
const sfx={place(){},tick(){},win(){}};

/* 1. meter, next part, header CTA, one completion moment */
const go=$('#go')||document.createElement('a'),goT=$('#go-t')||document.createElement('span'),goRing=$('#go-ring')||document.createElement('span'),won=$('#won');let shown=store.get('won',false),lastN=-1;
function meter(){
 const n=S.mine.length,all=PARTS.length,nx=PARTS.find(([k])=>!S.mine.includes(k));
 const bars=[...document.querySelectorAll('#meter i')];bars.forEach((b,i)=>{const on=i<n;if(on&&!b.classList.contains('on')&&lastN>=0&&!RM){b.classList.add('pop');setTimeout(()=>b.classList.remove('pop'),300)}b.classList.toggle('on',on)});
 $('#meter').setAttribute('aria-valuenow',n);$('#meter').setAttribute('aria-valuetext',`${n} of ${all} parts picked`);
 $('#next-t').textContent=n===all?'All eight parts are yours.':`${n} of ${all} picked. Next: ${nx[1].toLowerCase()}`;$('#next-b').hidden=n===all;
 goRing.hidden=!n;goRing.style.setProperty('--k',n/all);go.classList.toggle('done',n===all);
 goT.textContent=n?'Send to Sam':'Start a project';
 go.setAttribute('aria-label',n?`Send my homepage, ${n} of ${all} parts picked`:'Start a project');
 {const free=SLOTS.filter(([k])=>!S.hand.includes(k)).length;$('#shuffle').textContent=!free?'Shuffle everything':free<SLOTS.length?'Surprise me with the rest':'Surprise me'}
 if(n===all&&lastN>=0&&lastN<all&&!shown)celebrate();
 lastN=n;
}
function celebrate(){shown=true;store.set('won',true);if($('#undo').classList.contains('show')){wonLater=true;return}tip.classList.add('gone');won.classList.add('show');setTimeout(()=>won.classList.remove('show'),5200);sfx.win();
 if(RM)return;const r=(go.isConnected?go:won).getBoundingClientRect(),cols=['#b593ff','#19171c','#d7d7db','#e7dbff'];
 for(let i=0;i<16;i++){const s=document.createElement('i');s.className='spark';const w=i%2?4:9;s.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;width:${w}px;height:${i%2?16:w}px;background:${cols[i%4]}`;document.body.appendChild(s);
  const a=Math.PI*2*i/16+Math.random()*.4,d=50+Math.random()*90;s.animate([{transform:'translate(-50%,-50%) rotate(0)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d+30}px)) rotate(${200+Math.random()*200}deg)`,opacity:0}],{duration:700+Math.random()*300,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>s.remove()}}
$('#next-b').addEventListener('click',()=>{const nx=PARTS.find(([k])=>!S.mine.includes(k));if(!nx)return;
 const el=nx[0]==='name'?nm:ctl.querySelector(`.chip[data-k="${nx[0]}"]`);el.closest('.st').scrollIntoView({behavior:RM?'auto':'smooth',block:'start'});setTimeout(()=>el.focus({preventScroll:true}),RM?0:450)});
$('#showme').addEventListener('click',async()=>{const url=`${STACK_URL}#s=${code()}`,t=pick(TRADES,S.trade);
 try{if(navigator.share){await navigator.share({title:nameOf(),text:`My ${t.n.toLowerCase()} homepage, stacked with Sam`,url});return}await navigator.clipboard.writeText(url);showTip('Link copied. It opens this exact homepage.')}catch(e){if(e&&e.name!=='AbortError')showTip('Copy this page address to share it.')}});

/* 2. parts fly in and stack; colours wash over the preview from the chip */
const SPRING='cubic-bezier(.33,1.42,.05,.96)',STD='cubic-bezier(.25,.46,.45,.94)';
function tagBlocks(){const keys=['nav:'+S.nav,'hero:'+S.hero,'facts:'+S.trade,...S.secs.map(id=>'sec:'+id),'foot:'+S.foot];[...mkRoot.children].forEach((el,i)=>el.dataset.b=keys[i]||'x'+i)}
function snapshot(){const m=new Map();if(mkRoot)for(const el of mkRoot.children)m.set(el.dataset.b,{el,top:el.offsetTop+new DOMMatrixReadOnly(getComputedStyle(el).transform).m42});return m}
function landBlock(el,delay,ring=true){
 el.animate([{transform:'translateY(-56px) scale(.96)',opacity:0},{transform:'none',opacity:1}],{duration:760,delay,easing:SPRING,fill:'backwards'});
 if(ring)el.animate([{opacity:1},{opacity:0}],{duration:900,delay:delay+420,easing:'ease-out',fill:'backwards',pseudoElement:'::after'})}
function choreograph(before,mode){mkRoot.classList.remove('pre');if(RM)return;const kids=[...mkRoot.children];
 if(mode==='build'){kids.forEach((el,i)=>landBlock(el,i*110,false));return}
 const now=new Set(kids.map(el=>el.dataset.b));
 for(const el of kids){const was=before&&before.get(el.dataset.b);if(!was){landBlock(el,200);continue}
  const dy=was.top-el.offsetTop;if(Math.abs(dy)>1)el.animate([{transform:`translateY(${dy}px)`},{transform:'none'}],{duration:640,easing:SPRING})}
 if(before)for(const [k,{el,top}] of before){if(now.has(k))continue;
  Object.assign(el.style,{position:'absolute',left:0,right:0,top:top+'px',zIndex:2,pointerEvents:'none'});el.removeAttribute('id');el.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));mkRoot.append(el);
  el.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-14px) scale(.97)'}],{duration:220,easing:STD,fill:'forwards'}).onfinish=()=>el.remove()}}
function fly(chip,to){if(RM)return;const r=chip.getBoundingClientRect(),g=document.createElement('div');
 g.className='fly';g.setAttribute('aria-hidden','true');g.innerHTML=`<div><b>${esc(chip.textContent.trim())}</b></div>`;document.body.append(g);
 const inner=g.firstElementChild,pill=inner.firstElementChild,w=pill.offsetWidth,h=pill.offsetHeight,D=620;
 g.animate([{transform:`translateX(${r.left+r.width/2-w/2}px)`},{transform:`translateX(${to.x-w/2}px)`}],{duration:D,easing:'cubic-bezier(.35,0,.2,1)',fill:'both'});
 inner.animate([{transform:`translateY(${r.top+r.height/2-h/2}px)`},{transform:`translateY(${to.y-h/2}px) scale(.55)`}],{duration:D,easing:'cubic-bezier(.3,.6,.15,1)',fill:'both'});
 pill.animate([{transform:'none'},{transform:'scale(1.12)',offset:.3},{transform:'none',opacity:1,offset:.78},{opacity:0}],{duration:D,fill:'both'}).onfinish=()=>g.remove()}
function landingPoint(k){const d=dev.getBoundingClientRect();return {x:d.left+d.width/2,y:k==='foot'?d.bottom-d.height*.28:d.top+Math.min(d.height*.2,90)}}
function wipe(from,run){if(RM||!document.startViewTransition||document.querySelector('.pane.full')){run();return}
 const d=dev.getBoundingClientRect(),c=from.getBoundingClientRect(),R=document.documentElement.style;
 const x=clamp(c.left+c.width/2-d.left,0,d.width),y=clamp(c.top+c.height/2-d.top,0,d.height);
 R.setProperty('--wx',x+'px');R.setProperty('--wy',y+'px');
 R.setProperty('--wr',Math.ceil(Math.hypot(Math.max(x,d.width-x),Math.max(y,d.height-y)))+'px');
 try{const vt=document.startViewTransition(run);for(const p of [vt.ready,vt.finished,vt.updateCallbackDone])p&&p.catch(()=>{})}catch(e){run()}}

/* 3. say it in a line: one sentence picks the parts */
const ln=$('#ln'),heard=$('#heard');ln.value=S.line;
const HEAR={
 trade:[['salon',/salon|hair|barber|beauty|nail|lash|brow|\bspa\b|massage|tattoo/],['cafe',/caf[eé]|coffee|bak(e|ery)|cake|bread|restaurant|bistro|\bbar\b|brunch|pizza|kitchen|\btea\b/],['trades',/plumb|electric|builder|roof|clean|garden|landscap|handyman|joiner|carpent|decorat|window|mechanic|garage|removal|trades?\b/],['coach',/coach|\bgym|fitness|yoga|pilates|running|runners|run club|personal train|\bpt\b|sport|swim|climb/],['creative',/studio|design|photograph|artist|illustrat|brand|portfolio|music|writer|creative/],['charity',/charit|communit|\bcic\b|non-?profit|church|school|foundation|food ?bank|volunteer|rescue/]],
 pal:[['night',/dark|night|black|neon|moody/],['clay',/warm|terracotta|clay|rust|cos[yz]|rustic|earthy/],['lilac',/lilac|purple|violet|pastel|lavender|soft/],['sea',/blue|\bsea\b|coast|bright|colou?rful|fun\b/],['chalk',/calm|natural|green|sage|organic|chalk|quiet/]],
 type:[['loud',/loud|bold|punchy|sporty|strong/],['editorial',/elegant|classy|editorial|magazine|serif|luxur|posh/],['clean',/clean|modern|simple|minimal/]],
 hero:[['full',/full photo|big photo|full.?screen/],['words',/big words|no photo|text only/],['split',/photo split|side by side/]],
 nav:[['centre',/cent(re|er)(ed)? (logo|nav)/],['bar',/\bbar nav|nav bar|menu bar/],['pill',/\bpill/]],
 foot:[['reveal',/reveal/],['stretch',/stretch/],['parallax',/parallax|mountain/],['blur',/blur/],['stairs',/stair/],['hover',/hover/]],
 secs:[['services',/servic|what (we|i) do/],['prices',/price|\bmenu|cost|rates/],['reviews',/review|testimonial/],['gallery',/galler|photos|pictures|portfolio/],['booking',/book|appointment|reserv|table/],['find',/find us|\bmap\b|location|address|opening|hours|visit/]]};
function hearLine(text){const s=text.toLowerCase(),out={},tags=[];
 for(const k of ['trade','pal','type','hero','nav','foot']){const hit=HEAR[k].find(([,re])=>re.test(s));if(hit){out[k]=hit[0];tags.push(k==='pal'?pick(PALS,hit[0]).n+' colours':k==='type'?pick(TYPES,hit[0]).n+' type':k==='foot'?pick(FOOTS,hit[0]).n:k==='hero'?pick(HEROES,hit[0]).n:k==='nav'?(x=>x[0].toUpperCase()+x.slice(1))(pick(NAVS,hit[0]).say.replace(/^an? /,'')):pick(TRADES,hit[0]).n)}}
 const secs=HEAR.secs.map(([id,re])=>[id,s.search(re)]).filter(x=>x[1]>=0).sort((a,b)=>a[1]-b[1]).map(x=>x[0]).slice(0,3);if(secs.length){out.secs=secs;secs.forEach(id=>tags.push(pick(SECTIONS,id).n))}
 const m=text.match(/\b(?:called|named)\s+["“']?([^,;.!?"”\n]+?)["”']?(?=\s*(?:[,;.!?]|\bwith\b|\band\b|\bin\b|$))/i);
 if(m){out.name=m[1].trim().slice(0,30);tags.splice(1,0,out.name)}
 return {out,tags}}
let lt=0;
function onLine(){const {out,tags}=hearLine(ln.value);S.line=ln.value.slice(0,140);const changed=[];
 for(const k in out){const same=k==='secs'?out.secs.join()===S.secs.join():S[k]===out[k];if(!same){S[k]=out[k];changed.push(k==='secs'?'sec:'+out.secs[out.secs.length-1]:k)}mine(k,true)}
 if(out.name!==undefined)nm.value=out.name;if(out.trade&&!S.name.trim())nm.placeholder=pick(TRADES,out.trade).name;
 heard.innerHTML=ln.value.trim().length<3?'':tags.length?'<span>Heard</span>'+tags.map(x=>`<b>${esc(x)}</b>`).join(''):'<span>Say what you do, like salon, café or plumber</span>';
 save();
 if(changed.length&&changed.every(k=>k==='pal'||k==='type')){wipe(ln,()=>{syncControls();render(null,changed,null)});return}
 syncControls();if(changed.length){const tr=changed.includes('trade');render(tr?'top':null,changed,tr?'build':'diff')}else summary(pick(TRADES,S.trade),nameOf())}
ln.addEventListener('input',()=>{clearTimeout(lt);lt=setTimeout(onLine,220)});
ln.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();clearTimeout(lt);onLine();ln.blur()}});
$('#try').addEventListener('click',e=>{const b=e.target.closest('[data-line]');if(!b)return;const before=snapState();ln.value=b.dataset.line;onLine();
 showUndo(`Example loaded: ${b.textContent}.`,before);if(!PH.matches)ln.focus()});
ln.addEventListener('input',()=>hideUndo());

/* 4. your own photos, on this device only */
const pf=$('#pf'),pane=document.querySelector('.pane');
function setPhotos(list){PHOTOS.forEach(u=>u.startsWith('blob:')&&URL.revokeObjectURL(u));PHOTOS=list;$('#addph-t').textContent=list.length?`Your photos (${list.length})`:'Add your photos';$('#phnote').textContent=list.length?'They stay on this device. Tap to swap them.':'They stay on this device until you send it.'}
async function shrink(file){const bmp=await createImageBitmap(file);const k=Math.min(1,1400/Math.max(bmp.width,bmp.height));const c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return new Promise(r=>c.toBlob(b=>r(b),'image/jpeg',.82))}
async function addPhotos(files){const imgs=[...files].filter(f=>/^image\//.test(f.type)).slice(0,5);if(!imgs.length)return;
 const blobs=(await Promise.all(imgs.map(f=>shrink(f).catch(()=>null)))).filter(Boolean);setPhotos(blobs.map(b=>URL.createObjectURL(b)));
 render(S.hero==='words'?'#s-gallery':'top',['hero'],'diff');showTip(blobs.length>1?`${blobs.length} photos in. Scroll to see them all.`:'Your photo is in.')}
pf.addEventListener('change',()=>{addPhotos(pf.files);pf.value=''});
mk.addEventListener('click',e=>{if(e.target.closest('[data-add]'))pf.click()});
pane.addEventListener('dragover',e=>{if([...e.dataTransfer.types].includes('Files')){e.preventDefault();pane.classList.add('drop')}});
pane.addEventListener('dragleave',e=>{if(!pane.contains(e.relatedTarget))pane.classList.remove('drop')});
pane.addEventListener('drop',e=>{e.preventDefault();pane.classList.remove('drop');addPhotos(e.dataTransfer.files)});

/* 5. Surprise me spins like a slot reel and keeps what they picked by hand */
const SLOTS=[['pal',PALS,null],['type',TYPES,null],['nav',NAVS,'top'],['hero',HEROES,'top'],['secs',SECTIONS,'secs'],['foot',FOOTS,'end']];
let spinning=false;
function spinOne(k,list,target){return new Promise(res=>{
 const chips=[...ctl.querySelectorAll(`.chip[data-k="${k}"]`)],r=a=>a[Math.floor(Math.random()*a.length)].id;
 let goal=k==='secs'?SECTIONS.map(s=>s.id).sort(()=>Math.random()-.5).slice(0,2+Math.floor(Math.random()*2)):r(list);
 if(k!=='secs'&&goal===S[k])goal=r(list.filter(o=>o.id!==S[k]));
 const apply=()=>{S[k]=goal;mine(k);if(k==='trade'&&!S.name.trim())nm.placeholder=pick(TRADES,goal).name;if(k==='trade'&&S.line){S.line='';ln.value='';heard.textContent=''}save();
  const go2=()=>{syncControls();render(target==='secs'?'#s-'+goal[0]:target,k==='secs'?goal.map(id=>'sec:'+id):k,k==='trade'?'build':(k==='pal'||k==='type')?null:'diff');
   ctl.querySelectorAll(`.chip[data-k="${k}"][aria-pressed=true]`).forEach(c=>{c.classList.remove('landed');void c.offsetWidth;c.classList.add('landed')});res()};
  const chip=ctl.querySelector(`.chip[data-k="${k}"][data-v="${k==='secs'?goal[0]:goal}"]`);
  if((k==='pal'||k==='type')&&chip)wipe(chip,go2);else go2()};
 if(RM)return apply();
 let n=0;const N=5+Math.floor(Math.random()*4);
 const iv=setInterval(()=>{chips.forEach((c,j)=>c.classList.toggle('spin',j===n%chips.length));sfx.tick(n);if(++n>N){clearInterval(iv);chips.forEach(c=>c.classList.remove('spin'));apply()}},60)})}
$('#shuffle').addEventListener('click',async()=>{if(spinning)return;spinning=true;hideUndo();const before=snapState();const b=$('#shuffle');b.setAttribute('aria-busy','true');if(PH.matches){openFull(b);if(!RM)await new Promise(r=>setTimeout(r,380))}
 const free=SLOTS.filter(([k])=>!S.hand.includes(k));for(const [k,list,target] of (free.length?free:SLOTS)){await spinOne(k,list,target);if(!RM)await new Promise(r=>setTimeout(r,k==='trade'?620:(k==='pal'||k==='type')?520:160))}
 b.removeAttribute('aria-busy');spinning=false;showUndo(pane.classList.contains('full')?'Built. Close to change any part.':S.name.trim()?'Built. Keep what you like.':'Built. Now add your name.',before)});
$('#undo-in').addEventListener('click',()=>$('#undo-b').click());
$('#undo-b').addEventListener('click',()=>{if(!undoSnap)return;const o=undoSnap;wonLater=false;hideUndo();S=Object.assign({},o);nm.value=S.name;ln.value=S.line;heard.textContent='';nm.placeholder=pick(TRADES,S.trade).name;save();syncControls();render('top',null,'build');showTip('Back as it was.')});


const seg=$('.sk .seg'),slip=document.createElement('span');slip.className='dt-glide';slip.setAttribute('aria-hidden','true');seg.prepend(slip);const unglide=bindGlide(seg,slip);
const unhold=bindHold($('#reset'),()=>{S=Object.assign({},DEF,{secs:DEF.secs.slice(),mine:[],hand:[],line:'',plan:''});nm.value='';ln.value='';heard.textContent='';shown=false;setPhotos([]);nm.placeholder=pick(TRADES,S.trade).name;save();syncControls();render('top',null,'build')},{rest:'Hold to start again',held:'Keep holding',again:'Press again to clear it'},t=>{$('#reset').textContent=t});
$('.sum').addEventListener('click',e=>{const b=e.target.closest('[data-plan]');if(!b)return;S.plan=S.plan===b.dataset.plan?'':b.dataset.plan;save();summary(pick(TRADES,S.trade),nameOf())});
{const mq=matchMedia('(max-width:900px)'),card=$('.sum'),bld=$('.bld');const place=()=>mq.matches?bld.after(card):ctl.append(card);mq.addEventListener('change',place,{signal:_sig});place()}
mk.addEventListener('click',e=>{const b=e.target.closest('[data-aq]');if(!b)return;
 const t=pick(TRADES,S.trade),k=ASK[t.id],[i,j]=b.dataset.aq.split(':').map(Number),a=AQ[t.id];
 if(k.q[i].multi)a[i]=a[i].includes(j)?a[i].filter(x=>x!==j):[...a[i],j];else a[i]=a[i]===j?null:j;
 const sec=mk.querySelector('#s-booking'),y=mk.scrollTop;sec.outerHTML=askHTML(t,nameOf(),S.secs.indexOf('booking')%2?' soft':'');tagBlocks();mk.scrollTop=y;
 mk.querySelector(`[data-aq="${i}:${j}"]`)?.focus({preventScroll:true})});
function askBar(){const bar=mk.querySelector('.mk-ask');if(!bar)return;const hero=mk.querySelector('#s-hero'),bk=mk.querySelector('#s-booking'),f=mk.querySelector('#s-foot');
 const top=mk.scrollTop,vh=mk.clientHeight,inView=el=>el&&el.offsetTop<top+vh*.8&&el.offsetTop+el.offsetHeight>top+vh*.2;
 bar.classList.toggle('on',!!(hero&&top>hero.offsetTop+hero.offsetHeight*.6&&!inView(bk)&&!(f&&f.offsetTop<top+vh*.9)))}
nm.placeholder=pick(TRADES,S.trade).name;
syncControls();size();render();lastN=S.mine.length;
if(!RM){mkRoot.classList.add('pre');const pio=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;pio.disconnect();if(mkRoot.classList.contains('pre'))choreograph(null,'build')},{threshold:.3});pio.observe(document.querySelector('.pane'));_obs.push(pio)}
showTip('Scroll the page inside. Pick parts on the left.');
if(PH.matches)tip.textContent='Tap the preview to see it full screen.';

/* phones: a slim strip you can hide, a full-screen view, and out of the way while typing */
const pvHide=$('#pv-hide'),pvFull=$('#pv-full'),pvClose=$('#pv-close'),peek=$('#peek');
let pvShut=!!store.get('pvShut',false),pvOpener=null,pvHist=false;
addEventListener('popstate',()=>{if(pane.classList.contains('full'))closeFull(true)},{signal:_sig});
function pvSet(){pane.classList.toggle('shut',pvShut&&!pane.classList.contains('full'));pvHide.textContent=pvShut?'Show':'Hide';pvHide.setAttribute('aria-expanded',String(!pvShut))}
let pvY=0;
function openFull(from){if(!PH.matches||pane.classList.contains('full'))return;pvOpener=from||document.activeElement;pvY=scrollY;
 pane.classList.add('full');pane.setAttribute('role','dialog');pane.setAttribute('aria-modal','true');pane.setAttribute('aria-label','Your homepage, full screen');
 document.documentElement.classList.add('pv-lock');pvSet();size();requestAnimationFrame(()=>pvClose.focus({preventScroll:true}));
 try{history.scrollRestoration='manual';history.pushState({pv:1},'');pvHist=true}catch(e){pvHist=false}}
function closeFull(fromPop){if(!pane.classList.contains('full'))return;if(undoSnap&&$('#undo').classList.contains('show')){$('#undo').classList.remove('show');$('#undo-in').hidden=false}if(pvHist&&fromPop!==true){pvHist=false;try{history.back()}catch(e){}}else pvHist=false;pane.classList.remove('full');pane.removeAttribute('role');pane.removeAttribute('aria-modal');pane.setAttribute('aria-label','Preview');
 document.documentElement.classList.remove('pv-lock');pvSet();size();jump(pvY);requestAnimationFrame(()=>jump(pvY));if(pvOpener&&pvOpener.isConnected)pvOpener.focus({preventScroll:true});pvOpener=null}
pvFull.addEventListener('click',()=>openFull(pvFull));
peek.addEventListener('click',()=>openFull(peek));
pvClose.addEventListener('click',()=>closeFull());
pvHide.addEventListener('click',()=>{pvShut=!pvShut;store.set('pvShut',pvShut);pvSet()});
pane.addEventListener('keydown',e=>{if(!pane.classList.contains('full'))return;if(e.key==='Escape'){e.preventDefault();closeFull();return}
 if(e.key!=='Tab')return;const f=[...pane.querySelectorAll('button,a[href],[tabindex="0"]'),...($('#undo').classList.contains('show')?[$('#undo-b')]:[])].filter(x=>x.offsetParent!==null&&getComputedStyle(x).visibility!=='hidden');if(!f.length)return;
 const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
PH.addEventListener('change',()=>{if(!PH.matches)closeFull();pvSet();size()},{signal:_sig});
ctl.addEventListener('focusin',e=>{if(!PH.matches||!e.target.matches('#nm,#ln'))return;pane.classList.add('kb');mk.scrollTo({top:0});
 const field=e.target.closest('.st');
 const park=()=>{if(!pane.classList.contains('kb'))return;
  const pb=(parseFloat(getComputedStyle(pane).top)||72)+pane.offsetHeight,vv=window.visualViewport?visualViewport.height:innerHeight,box=e.target.getBoundingClientRect();
  let d=field.getBoundingClientRect().top-(pb+10);const tail=box.bottom+(e.target.id==='ln'?82:12)-d;
  if(tail>vv-6)d+=Math.min(tail-(vv-6),Math.max(0,box.top-d-(pb+6)));
  if(Math.abs(d)>6)jump(scrollY+d)};
 setTimeout(park,320);setTimeout(park,700);if(window.visualViewport)visualViewport.addEventListener('resize',park,{once:true,signal:_sig})});
ctl.addEventListener('focusout',e=>{if(!e.target.matches('#nm,#ln'))return;const y0=scrollY;
 let gt=0;const grow=()=>{if(document.activeElement&&document.activeElement.matches('#nm,#ln'))return;if(Math.abs(scrollY-y0)<60)return;clearTimeout(gt);gt=setTimeout(()=>{if(document.activeElement&&document.activeElement.matches('#nm,#ln'))return;removeEventListener('scroll',grow);pane.classList.remove('kb')},200)};
 setTimeout(()=>{if(document.activeElement&&document.activeElement.matches('#nm,#ln'))return;addEventListener('scroll',grow,{passive:true,signal:_sig})},400)});
pvSet();
const refit=()=>{fitFoot();update()};if(document.fonts){document.fonts.ready.then(refit);document.fonts.addEventListener('loadingdone',refit,{signal:_sig})}
const mini=$('#sf-mini'),miniVp=mini&&mini.querySelector('.sf-mini-vp'),miniCap=$('#sf-mini-cap');let miniV=-1;
function paintMini(){if(!mini||!S.mine.length||!mkRoot)return;
 if(miniV!==ver){miniV=ver;const c=mkRoot.cloneNode(true);c.classList.remove('pre');c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));miniVp.replaceChildren(c);
  for(const k of ['--bg']){miniVp.style.setProperty(k,mkRoot.style.getPropertyValue(k))}
  miniCap.textContent=`${nameOf()}, stacked.`;$('#sf-send').textContent='Send this to Sam'}
 mini.hidden=miniCap.hidden=false;miniVp.style.transform=`scale(${mini.clientWidth/1200})`;
 requestAnimationFrame(()=>requestAnimationFrame(()=>mini.classList.add('in')))}
{const brand=$('.sf-brand');if(mini&&brand){const io=new IntersectionObserver(es=>{if(es[0].isIntersecting)paintMini();else mini.classList.remove('in')},{threshold:.3});io.observe(brand);_obs.push(io)}}

return () => {
  _ac.abort();
  _obs.forEach((o) => o.disconnect());
  unhold();unglide();
  clearTimeout(tipT);
  clearTimeout(undoT);
  document.documentElement.classList.remove('pv-lock');
};
}
