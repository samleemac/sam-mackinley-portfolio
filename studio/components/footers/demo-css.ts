// Styles for the footer demos. They are adopted into each demo's shadow
// root by engine.ts, so plain class names here never meet the site's CSS.
// Fonts come in as CSS variables set by app/footers/page.tsx.

export const DEMO_CSS = `
:host{position:absolute;inset:0;display:block}
*,*::before,*::after{box-sizing:border-box;min-width:0}
a{color:inherit;text-decoration:none}
.vp{position:relative;container-type:inline-size;background:#fff}
.pg{min-height:100%}
.pg a{cursor:pointer}
.pg ul{list-style:none;margin:0;padding:0}
.pg h3,.pg h4,.pg p,.pg figure{margin:0}
.pg input{font:inherit}
.sp{display:block;width:.24em;flex:none}

/* 2 · background reveal */
.r{--p:0;--q:0;position:relative;background:var(--sea,#3d6b79);font-family:var(--font-body),Inter,sans-serif;color:var(--ink,#151515)}
.r em{font-style:italic}
.r-bg{position:sticky;top:0;height:var(--h);margin-bottom:calc(var(--h) * -1);overflow:hidden}
.r-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.04),rgba(0,0,0,.3))}
.r-scene{position:absolute;inset:-10%;filter:blur(16px) saturate(1.15);transform:translateX(calc(var(--p) * -5%)) scale(calc(1.12 - var(--p) * .06))}
.r-scene i{position:absolute;display:block}
.r-sky{inset:0;background:linear-gradient(var(--sky1),var(--sky2) 52%)}
.r-sun{left:56%;top:14%;width:34%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,var(--sun) 0 18%,transparent 62%)}
.r-land{left:0;right:0;top:44%;height:18%;background:var(--land);clip-path:polygon(0 62%,12% 30%,22% 52%,38% 10%,52% 46%,63% 24%,78% 56%,90% 18%,100% 42%,100% 100%,0 100%)}
.r-sea{left:0;right:0;top:58%;bottom:0;background:linear-gradient(var(--sea),color-mix(in srgb,var(--sea),#000 40%))}
.r-glint{left:50%;top:59%;width:28%;height:18%;border-radius:50%;background:radial-gradient(closest-side,var(--sun),transparent);opacity:.55}
.r-streak{left:-30%;right:-30%;bottom:0;height:34%;background:radial-gradient(ellipse 24% 7% at 12% 22%,var(--land),transparent 72%),radial-gradient(ellipse 32% 6% at 46% 48%,color-mix(in srgb,var(--land),#000 35%),transparent 72%),radial-gradient(ellipse 20% 5% at 80% 30%,var(--land),transparent 72%),radial-gradient(ellipse 38% 9% at 30% 82%,color-mix(in srgb,var(--land),#000 45%),transparent 72%),radial-gradient(ellipse 28% 7% at 86% 66%,color-mix(in srgb,var(--land),#000 30%),transparent 72%),radial-gradient(ellipse 22% 4% at 62% 12%,color-mix(in srgb,var(--sun),transparent 40%),transparent 72%);transform:translateX(calc(var(--p) * -24%))}
.r-page{position:relative;z-index:1;background:var(--paper);min-height:var(--h);display:flex;flex-direction:column;border-radius:0 0 clamp(18px,2.6cqw,36px) clamp(18px,2.6cqw,36px);padding:clamp(14px,2.2cqw,28px) clamp(16px,2.6cqw,40px) 0;overflow:hidden}
.r-nav{display:flex;align-items:center;gap:22px;font-size:14px}
.r-logo{font:500 22px/1 var(--fx-newsreader),Newsreader,Georgia,serif;margin-right:auto}
.r-links{display:flex;gap:22px;opacity:.7}
.r-pill{border:1px solid currentColor;border-radius:99px;padding:8px 16px;font-size:13px}
.r-body{margin-top:clamp(28px,6cqw,84px);display:grid;grid-template-columns:1.1fr 1fr;gap:24px clamp(24px,5cqw,80px);align-items:end}
.r-kick{font-size:13px;opacity:.6;margin-bottom:14px!important}
.r-h{font:400 clamp(34px,4.8cqw,68px)/1 var(--fx-newsreader),Newsreader,Georgia,serif;letter-spacing:-.025em}
.r-trips li{display:grid;grid-template-columns:1fr auto 5.5em;gap:14px;padding:12px 0;border-top:1px solid color-mix(in srgb,var(--ink),transparent 86%);font-size:14px}
.r-trips li span{opacity:.6}
.r-scroll{margin-top:clamp(28px,4cqw,56px)!important;font-size:13px;opacity:.55}
.r-wordbox{margin-top:auto;padding-top:12px}
.r-word{font:400 100px/.8 var(--fx-newsreader),Newsreader,Georgia,serif;letter-spacing:-.045em;white-space:nowrap;margin-bottom:-.13em}
.r-cta{position:relative;z-index:1;height:calc(var(--h) * .9);display:grid;place-items:end center;text-align:center;padding:0 6% var(--cpad,48px);color:color-mix(in srgb,#fff calc(var(--q) * 100%),var(--ink))}
.r-line{font:400 clamp(28px,3.8cqw,56px)/1.08 var(--fx-newsreader),Newsreader,Georgia,serif;letter-spacing:-.02em;max-width:17ch;margin:0 auto!important;text-shadow:0 2px 30px rgba(0,0,0,calc(var(--q) * .25))}
.r-glass{display:inline-block;margin-top:24px;padding:11px 20px;border-radius:99px;background:rgba(255,255,255,.16);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1px solid color-mix(in srgb,currentColor,transparent 55%);font-size:14px}
.r-foot{position:relative;z-index:2;background:var(--paper);border-radius:clamp(18px,2.6cqw,36px) clamp(18px,2.6cqw,36px) 0 0;padding:clamp(20px,3cqw,44px) clamp(16px,2.6cqw,40px) 18px;display:grid;grid-template-columns:1fr 2fr;grid-template-areas:"left clocks" "left cols" "legal legal";gap:28px clamp(24px,4cqw,64px)}
.r-left{grid-area:left}
.r-tag{display:flex;gap:10px;font:400 clamp(21px,2cqw,27px)/1.15 var(--fx-newsreader),Newsreader,Georgia,serif;letter-spacing:-.01em;max-width:16em}
.r-tag svg{width:26px;height:26px;flex:none;margin-top:2px}
.r-form{display:flex;gap:6px;margin-top:22px}
.r-form input{flex:1;min-height:40px;border:1px solid color-mix(in srgb,var(--ink),transparent 70%);border-radius:99px;padding:0 14px;font-size:16px;background:transparent;color:inherit}
.r-form button,.u-sub{border:1px solid var(--ink);background:transparent;color:inherit;border-radius:99px;padding:0 16px;min-height:40px;font:600 13px var(--font-body),Inter,sans-serif;cursor:pointer}
.r-clocks{grid-area:clocks;display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.r-clocks small{display:block;font-size:11px;opacity:.55;margin-bottom:4px}
.r-clocks time{font:600 14px var(--font-body),Inter,sans-serif;font-variant-numeric:tabular-nums;white-space:nowrap}
.r-cols{grid-area:cols;display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.r-cols h4{font:400 12px var(--font-body),Inter,sans-serif;opacity:.55;margin-bottom:10px}
.r-cols li{font-size:14px;line-height:1.9}
.r-legal{grid-area:legal;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;border-top:1px solid color-mix(in srgb,var(--ink),transparent 88%);padding-top:16px;font-size:12px;opacity:.6}
@container (max-width:720px){.r-links{display:none}.r-body{grid-template-columns:1fr}.r-foot{grid-template-columns:1fr;grid-template-areas:"left" "clocks" "cols" "legal"}.r-clocks,.r-cols{grid-template-columns:repeat(2,1fr)}.r-page{min-height:calc(var(--h) * .78)}}

/* 3 · stretching letters */
.t{background:var(--bg,#eae3d8);color:var(--ink,#14110e);font-family:var(--fx-bodoni),"Bodoni Moda",Didot,Georgia,serif}
.t-pre{min-height:calc(var(--h) * .72);padding:clamp(22px,4cqw,64px) clamp(16px,3cqw,48px);display:flex;flex-direction:column;gap:18px}
.t-k,.t-scroll{font:500 13px var(--font-body),Inter,sans-serif;opacity:.7}
.t-h{font-weight:600;font-size:clamp(38px,6.4cqw,96px);line-height:.95;letter-spacing:-.03em;max-width:12ch}
.t-h em{font-style:italic;font-weight:600}
.t-p{font:15px/1.55 var(--font-body),Inter,sans-serif;max-width:46ch;opacity:.8}
.t-scroll{margin-top:auto!important}
.t-foot{overflow:clip;padding:clamp(18px,3cqw,44px) clamp(16px,3cqw,48px) 14px;border-top:1px solid color-mix(in srgb,var(--ink),transparent 84%)}
.t-top{display:grid;grid-template-columns:1fr auto;gap:24px;align-items:start}
.t-about{font:15px/1.5 var(--font-body),Inter,sans-serif;max-width:32ch}
.t-about a{display:inline-block;margin-top:10px;text-decoration:underline;text-underline-offset:3px}
.t-btn{background:var(--ink);color:var(--bg);border-radius:99px;padding:15px 26px;font:500 15px/1 var(--font-body),Inter,sans-serif;white-space:nowrap;text-transform:none;letter-spacing:0}
.t-piece{justify-self:end;width:min(100%,250px);text-align:center}
.t-img{aspect-ratio:4/3;border-radius:3px;overflow:hidden;background:var(--card)}
.t-img svg{width:100%;height:100%;display:block}
.t-piece small{display:block;font:12px var(--font-body),Inter,sans-serif;margin:10px 0 4px}
.t-piece b{display:block;font-weight:600;font-size:19px;letter-spacing:.06em;text-transform:uppercase}
.t-piece span{font:13px var(--font-body),Inter,sans-serif;opacity:.7}
.t-meta{display:flex;justify-content:space-between;flex-wrap:wrap;gap:14px 20px;align-items:center;margin-top:22px;font-size:clamp(14px,1.5cqw,19px);text-transform:uppercase;letter-spacing:.03em}
.t-ig{display:flex;gap:12px;align-items:center}.t-ig i{width:1px;height:1.1em;background:currentColor}
.t-stage{position:relative;height:280px;margin-top:8px}
.t-word{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;align-items:flex-end;font-weight:600;font-size:100px;line-height:.74;white-space:nowrap;user-select:none;-webkit-user-select:none}
.t-l{display:block;transform-origin:50% 96%;transform:scaleY(calc(var(--s,1) + var(--x)));transition:--x .75s var(--spring)}
.t-l.pull{--x:.32;transition-duration:.22s}
.t-legal{display:flex;flex-wrap:wrap;gap:8px 22px;align-items:baseline;padding-top:12px;margin-top:12px;border-top:1px solid color-mix(in srgb,var(--ink),transparent 84%);font:12px var(--font-body),Inter,sans-serif}
.t-mark{margin-left:auto;font:600 17px var(--fx-bodoni),"Bodoni Moda",serif}
.t-mark em{font-style:italic}
@container (max-width:720px){.t-top{grid-template-columns:1fr}.t-piece{justify-self:start}.t-meta{font-size:clamp(13px,3.6cqw,19px)}.t-ig i,.t-ig a:last-child{display:none}}

/* 4 · parallax */
.u{--p:0;position:relative;font-family:var(--fx-manrope),Manrope,Inter,sans-serif;background:var(--lime,#d7ff3d);color:var(--uink,#121212)}
.u-pre{position:relative;z-index:1;background:#f4f3ee;color:#121212;min-height:calc(var(--h) * .62);padding:clamp(22px,4cqw,60px) clamp(16px,3cqw,48px);display:flex;flex-direction:column;gap:18px}
.u-pre h3{font-weight:700;font-size:clamp(34px,5cqw,72px);line-height:1;letter-spacing:-.04em;max-width:13ch}
.u-k,.u-go{font-size:13px;opacity:.65}
.u-tours{max-width:680px}
.u-tours li{display:grid;grid-template-columns:2fr 1fr 1.2fr;gap:12px;padding:12px 0;border-top:1px solid rgba(18,18,18,.14);font-size:15px}
.u-tours li span{opacity:.65;white-space:nowrap}
.u-go{margin-top:auto!important}
.u-tall .u-foot{position:relative}
.u-tall .u-in{transform:translateY(calc((1 - var(--p)) * -38%))}
.u-scene{position:relative;z-index:1;height:var(--h);overflow:hidden;background:linear-gradient(#262b4d 0%,#5f4570 34%,#e17e66 62%,#f5c279 84%);color:#fff;box-shadow:0 14px 34px rgba(0,0,0,.14)}
.u-l{position:absolute;left:0;right:0;top:-14%;bottom:-14%;transform:translateY(calc(var(--p) * var(--d)))}
.u-l svg{width:100%;height:100%;display:block}
.u-tag{position:absolute;top:16px;left:16px;background:#fff;color:#111;font:700 12px/1 var(--fx-manrope),Manrope,sans-serif;padding:9px 12px;border-radius:4px}
.u-copy{position:absolute;left:clamp(16px,3cqw,44px);bottom:clamp(24px,5cqw,64px);max-width:32ch}
.u-copy h3{font-weight:700;font-size:clamp(32px,4.6cqw,66px);line-height:1;letter-spacing:-.035em}
.u-copy p{font-size:15px;opacity:.85;margin-top:12px!important}
.u-foot{position:sticky;bottom:0;z-index:0}
.u-in{display:grid;grid-template-columns:1fr 1.25fr}
.u-left,.u-right{padding:clamp(18px,2.6cqw,36px);transform:translateY(calc((1 - var(--p)) * 34px))}
.u-left{display:flex;flex-direction:column;justify-content:space-between;gap:44px}
.u-big{font-weight:500;font-size:clamp(27px,3.2cqw,46px);line-height:1.05;letter-spacing:-.035em;max-width:13ch}
.u-brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:20px;letter-spacing:-.02em}
.u-brand svg{width:44px;height:44px}
.u-right{border-left:1px solid color-mix(in srgb,var(--uink),transparent 78%);display:flex;flex-direction:column;gap:40px}
.u-cols{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.u-cols h4,.u-follow small{display:block;font:500 12px var(--fx-manrope),Manrope,sans-serif;opacity:.6;margin-bottom:10px}
.u-cols li{font-weight:700;font-size:15px;line-height:1.85;letter-spacing:-.01em}
.u-follow div{display:flex;gap:8px}
.u-follow a{width:38px;height:38px;border:1.5px solid currentColor;border-radius:7px;display:grid;place-items:center}
.u-follow svg{width:18px;height:18px}
.u-legal{grid-column:1/-1;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px 16px;border-top:1px solid color-mix(in srgb,var(--uink),transparent 78%);padding:14px clamp(18px,2.6cqw,36px);font-size:12px;font-weight:500}
.u-legal a{margin-right:14px}
.u-legal u{text-underline-offset:3px}
@container (max-width:720px){.u-in{grid-template-columns:1fr}.u-right{border-left:0;border-top:1px solid color-mix(in srgb,var(--uink),transparent 78%)}.u-cols{grid-template-columns:repeat(2,1fr)}.u-copy{top:62px;bottom:auto}.u-left,.u-right{gap:26px}.u-big{font-size:26px}.u-tours li{grid-template-columns:1.6fr 1fr 1.3fr;font-size:14px}}

/* 5 · blurred logo */
.n{--p:0;background:var(--bg,#000);color:var(--fg,#fff);font-family:var(--font-body),Inter,sans-serif;overflow:hidden}
.n-pre{padding:clamp(14px,2cqw,22px) clamp(14px,2.6cqw,36px) 0}
.n-made{margin-top:clamp(28px,5cqw,64px)}
.n-made p{font-size:13px;opacity:.55;margin-bottom:14px!important}
.n-sleeves{display:grid;grid-template-columns:repeat(5,1fr);gap:clamp(8px,1.2cqw,16px)}
.n-art{display:block;aspect-ratio:1;border-radius:6px;margin-bottom:10px}
.n-sleeves b{display:block;font-size:13px;font-weight:600}
.n-sleeves span{font-size:12px;opacity:.55}
.n-top{min-height:calc(var(--h) * .95);display:flex;flex-direction:column;align-items:center;padding:0 clamp(14px,2.6cqw,36px)}
.n-nav{align-self:stretch;display:flex;gap:20px;align-items:center;font-size:13px}
.n-nav b{font-weight:700;font-size:17px;letter-spacing:-.03em;margin-right:auto}
.n-nav span{opacity:.75}
.n-hero{text-align:center;margin-top:clamp(36px,7cqw,96px)}
.n-hero h3{font-weight:600;font-size:clamp(34px,4.8cqw,68px);line-height:1;letter-spacing:-.045em}
.n-btns{display:flex;gap:8px;justify-content:center;margin-top:22px}
.n-p{padding:10px 16px;border-radius:99px;background:color-mix(in srgb,var(--fg),transparent 84%);font-size:13px;font-weight:600}
.n-pw{background:var(--fg);color:var(--bg)}
.n-mark{width:min(80%,840px);aspect-ratio:2.3;margin-top:auto;padding-top:28px;transform:translateY(calc((1 - var(--p)) * 24%))}
.n-bars{display:flex;align-items:flex-end;justify-content:center;gap:4.5%;height:100%}
.n-bars i{display:block;flex:0 0 9.5%;height:calc(var(--bh) + var(--b,0%));border-radius:999px;background:currentColor;transform-origin:50% 100%;animation:eq 1.7s var(--dl) ease-in-out infinite alternate;transition:height .55s var(--spring)}
@keyframes eq{to{scale:1 .86}}
.n-foot{position:relative;z-index:2;margin-top:clamp(-190px,-10.5cqw,-56px);background:color-mix(in srgb,var(--bg),transparent 55%);-webkit-backdrop-filter:blur(26px) saturate(1.3);backdrop-filter:blur(26px) saturate(1.3);border-top:1px solid color-mix(in srgb,var(--fg),transparent 88%)}
.n-soc{display:grid;grid-template-columns:repeat(4,1fr)}
.n-soc a,.n-cols>div{border-right:1px solid color-mix(in srgb,var(--fg),transparent 90%);border-bottom:1px solid color-mix(in srgb,var(--fg),transparent 90%)}
.n-soc a{display:flex;align-items:center;gap:10px;padding:16px clamp(14px,2cqw,28px);font-size:13px}
.n-soc em{margin-left:auto;font-style:normal;opacity:.45}
.n-soc svg{width:16px;height:16px;flex:none}
.n-cols{display:grid;grid-template-columns:repeat(4,1fr)}
.n-cols>div{padding:22px clamp(14px,2cqw,28px)}
.n-cols h4{font:400 12px var(--font-body),Inter,sans-serif;opacity:.45;margin-bottom:10px}
.n-cols li{font-size:13.5px;line-height:2;opacity:.88;overflow-wrap:anywhere}
.n-legal{text-align:center;font-size:11px;opacity:.45;padding:16px}
@container (max-width:720px){.n-soc,.n-cols{grid-template-columns:repeat(2,1fr)}.n-nav span{display:none}.n-mark{width:96%;aspect-ratio:1.35}.n-foot{margin-top:-30cqw;-webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3)}.n-sleeves{grid-template-columns:repeat(3,1fr)}.n-sleeves li:nth-child(n+4){display:none}}

/* 6 · staircase */
.s{background:var(--bg,#efe7da);color:var(--dk,#3b1424);font-family:var(--fx-dmsans),"DM Sans",Inter,sans-serif}
.s-pre{min-height:calc(var(--h) * .66);padding:clamp(22px,4cqw,60px) clamp(16px,3cqw,48px);display:flex;flex-direction:column;gap:20px}
.s-k,.s-scroll{font-size:12px;opacity:.7}
.s-pre h3{font-weight:600;font-size:clamp(36px,5.6cqw,84px);line-height:.96;letter-spacing:-.04em}
.s-wines{max-width:680px}
.s-wines li{display:grid;grid-template-columns:2fr 1.5fr auto;gap:12px;padding:12px 0;border-top:1px solid color-mix(in srgb,var(--dk),transparent 82%);font-size:15px}
.s-scroll{margin-top:auto!important}
.s-scene{position:relative;height:max(440px,calc(var(--h) * .74));overflow:hidden}
.s-sky{position:absolute;inset:0;background:linear-gradient(var(--sky1) 0%,color-mix(in srgb,var(--sky1),var(--bg) 55%) 60%,var(--bg));}
.s-sky::after{content:"";position:absolute;inset:0;background:linear-gradient(color-mix(in srgb,var(--sky2),var(--dk) 25%) 0%,var(--sky2) 45%,color-mix(in srgb,var(--sky2),var(--bg) 40%) 75%);opacity:calc(var(--p,0) * .95)}
.s-sun{position:absolute;left:30%;top:calc(4% + var(--p,0) * 12%);width:clamp(60px,8cqw,120px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#fff6d8 0 38%,color-mix(in srgb,var(--acc),#fff 30%) 60%,transparent 70%);filter:blur(.5px);box-shadow:0 0 calc(40px + var(--p,0) * 80px) color-mix(in srgb,var(--sky2),transparent 30%)}
.s-far{position:absolute;left:0;right:0;top:22%;width:100%;height:30%;fill:color-mix(in srgb,var(--dk),var(--sky1) 55%);opacity:.55;transform:translateY(calc((1 - var(--p,0)) * 20%))}
.s-mark{position:absolute;left:clamp(16px,4cqw,64px);top:12%;display:flex;z-index:2;opacity:clamp(0,calc(var(--p,0) * 3 - 1.4),1);transform:translateY(calc((1 - var(--p,0)) * 30px))}
.s-brand{display:flex;flex-direction:column;align-items:flex-start;gap:4px;color:var(--dk)}
.s-brand svg{width:clamp(30px,3.4cqw,46px);height:auto;color:var(--dk)}
.s-brand b{font-weight:700;font-size:clamp(20px,2.4cqw,32px);letter-spacing:-.02em}
.s-brand small{font-size:12px;opacity:.75}
/* Each terrace: a planted top and a dry-stone wall, stepping down the hill. */
.s-ter{position:absolute;left:calc(34% - var(--i) * 12%);right:-4%;top:calc(28% + var(--i) * 15%);height:15.5%;z-index:calc(3 + var(--i));transform:translateY(calc((1 - var(--e,1)) * 110%));opacity:clamp(0,calc(var(--e,1) * 2),1);transition:filter .4s;will-change:transform}
.s-top{position:absolute;inset:0 0 auto;height:32%;border-radius:3cqw 0 0 0;background:radial-gradient(circle at 50% 60%,color-mix(in srgb,var(--vine),#fff 18%) 0 38%,transparent 40%) 0 0/clamp(14px,1.6cqw,22px) 46%,radial-gradient(circle at 50% 60%,var(--vine) 0 44%,transparent 46%) calc(clamp(14px,1.6cqw,22px) / 2) 50%/clamp(14px,1.6cqw,22px) 46%,linear-gradient(color-mix(in srgb,var(--vine),#3a2a10 30%),color-mix(in srgb,var(--vine),#3a2a10 55%));transform-origin:50% 100%}
@keyframes s-sway{0%,100%{transform:skewX(0)}30%{transform:skewX(-3deg)}70%{transform:skewX(2.5deg)}}
.s-wall{position:absolute;inset:30% 0 0;display:flex;align-items:center;gap:clamp(12px,2cqw,28px);padding:0 clamp(18px,4cqw,70px);border-radius:1.4cqw 0 0 0;color:var(--on);--st:color-mix(in srgb,var(--stone),var(--dk) 28%);background:linear-gradient(90deg,rgb(0 0 0 / .32),rgb(0 0 0 / .08) 60%,transparent),linear-gradient(transparent 0 88%,rgb(0 0 0 / .3)),linear-gradient(0deg,transparent calc(33.3% - 1px),rgb(0 0 0 / .3) calc(33.3% - 1px) 33.3%,transparent 33.3% calc(66.6% - 1px),rgb(0 0 0 / .3) calc(66.6% - 1px) 66.6%,transparent 66.6%),repeating-linear-gradient(90deg,color-mix(in srgb,var(--st),#fff 6%) 0 37px,rgb(0 0 0 / .35) 37px 39px,color-mix(in srgb,var(--st),#000 10%) 39px 101px,rgb(0 0 0 / .35) 101px 103px,var(--st) 103px 149px,rgb(0 0 0 / .35) 149px 151px,color-mix(in srgb,var(--st),#fff 3%) 151px 211px,rgb(0 0 0 / .35) 211px 213px) 0 0/213px 33.4% repeat-x,repeating-linear-gradient(90deg,color-mix(in srgb,var(--st),#000 6%) 0 58px,rgb(0 0 0 / .35) 58px 60px,color-mix(in srgb,var(--st),#fff 8%) 60px 97px,rgb(0 0 0 / .35) 97px 99px,var(--st) 99px 161px,rgb(0 0 0 / .35) 161px 163px) 41px 50%/163px 33.4% repeat-x,repeating-linear-gradient(90deg,var(--st) 0 44px,rgb(0 0 0 / .35) 44px 46px,color-mix(in srgb,var(--st),#000 12%) 46px 118px,rgb(0 0 0 / .35) 118px 120px,color-mix(in srgb,var(--st),#fff 5%) 120px 185px,rgb(0 0 0 / .35) 185px 187px) 90px 100%/187px 33.4% repeat-x,var(--st);box-shadow:0 -1px 0 rgb(0 0 0 / .2),inset 0 10px 14px -8px rgb(0 0 0 / .45);transition:transform .45s cubic-bezier(.3,1.4,.5,1),filter .3s}
.s-wall small{flex:none;padding:4px 9px;border-radius:99px;background:rgb(0 0 0 / .38);font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--acc)}
.s-wall ul{display:flex;flex-wrap:wrap;gap:6px clamp(12px,1.8cqw,26px)}
.s-wall li{font-size:clamp(15px,1.6cqw,21px);font-weight:600;letter-spacing:-.01em;text-shadow:0 1px 3px rgb(0 0 0 / .7),0 0 12px rgb(0 0 0 / .45)}
.s-wall a{cursor:pointer;background:linear-gradient(currentColor,currentColor) 0 100%/0 2px no-repeat;transition:background-size .3s}
.s-wall a:hover{background-size:100% 2px}
.s-on{filter:brightness(1.08) saturate(1.1)}
.s-on .s-wall{transform:translateY(-6px)}.s-on .s-top{translate:0 -6px;animation:s-sway 1.6s ease-in-out infinite}
.s-river{position:absolute;left:0;right:0;bottom:0;width:100%;height:13%;z-index:9}
.s-water{fill:color-mix(in srgb,var(--sky1),var(--dk) 45%)}
.s-glint{fill:none;stroke:color-mix(in srgb,var(--sky2),#fff 40%);stroke-width:2;stroke-dasharray:40 90;opacity:calc(.35 + var(--p,0) * .5);animation:s-flow 6s linear infinite}
.s-g2{stroke-dasharray:24 120;animation-duration:9s;opacity:.4}
@keyframes s-flow{to{stroke-dashoffset:-520}}
.s-boat{fill:var(--on);animation:s-boat 26s linear infinite}
@keyframes s-boat{from{transform:translate(-60px,62px)}to{transform:translate(1660px,58px)}}
.s-base{position:relative;z-index:10;display:grid;grid-template-columns:1.2fr 1fr;gap:18px 40px;align-items:end;background:var(--dk);color:var(--on);padding:clamp(20px,3cqw,40px) clamp(16px,3cqw,48px) 16px}
.s-letter{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}
.s-letter b{flex-basis:100%;font-size:clamp(22px,2.6cqw,36px);letter-spacing:-.02em}
.s-letter span{flex-basis:100%;font-size:14px;opacity:.75}
.s-letter input{flex:1;min-width:0;max-width:320px;padding:12px 16px;border:1px solid color-mix(in srgb,var(--on),transparent 70%);border-radius:99px;background:transparent;color:inherit;font:inherit}
.s-letter button{padding:12px 20px;border:0;border-radius:99px;background:var(--acc);color:var(--dk);font:inherit;font-weight:700;cursor:pointer}
.s-joined input,.s-joined button,.s-joined span{display:none}
.s-base address{font-style:normal;font-size:14px;line-height:1.5;opacity:.85;text-align:right}
.s-legal{grid-column:1/-1;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;padding-top:14px;border-top:1px solid color-mix(in srgb,var(--on),transparent 82%);font-size:11px;opacity:.75}
.s-legal span{display:flex;flex-wrap:wrap;gap:4px 14px}
@container (max-width:720px){.s-scene{height:max(400px,calc(var(--h) * .6))}.s-ter{left:calc(24% - var(--i) * 9%);right:0;height:13.5%;top:calc(32% + var(--i) * 14%)}.s-wall{padding:0 20px 0 22px;gap:8px;align-items:center}.s-wall small{display:none}.s-wall ul{gap:2px 12px}.s-mark{top:11%}.s-wall li{font-size:14px}.s-base{grid-template-columns:1fr}.s-base address{text-align:left}}

/* 7 · hover image */
.m{background:var(--bg,#f3f0e8);color:var(--ink,#15130f);font-family:var(--font-body),Inter,sans-serif}
.m-pre{padding:clamp(10px,1.6cqw,22px);min-height:calc(var(--h) * .62);display:flex;flex-direction:column;gap:14px}
.m-card{flex:1;background:var(--ink);color:var(--bg);border-radius:clamp(12px,1.6cqw,22px);padding:clamp(18px,3cqw,40px);display:grid;grid-template-columns:1fr auto;align-items:end;gap:20px}
.m-card p{font-size:13px;opacity:.7;grid-column:1/-1;align-self:start}
.m-card h3{font:400 clamp(42px,7cqw,104px)/.92 var(--fx-anton),Anton,Impact,sans-serif;text-transform:uppercase}
.m-tiles{display:flex;gap:8px}
.m-tiles span{width:clamp(46px,8cqw,110px);aspect-ratio:3/4;border-radius:10px;overflow:hidden}
.m-tiles svg,.m-im svg{width:100%;height:100%;display:block}
.m-scroll{font-size:13px;opacity:.65;padding:0 4px}
.m-foot{overflow:clip;padding:clamp(12px,2cqw,24px) clamp(12px,2cqw,24px) 14px}
.m-top{display:flex;justify-content:space-between;align-items:baseline;gap:10px 14px;flex-wrap:wrap;font-size:13px}
.m-top p{font:italic 400 16px var(--fx-newsreader),Newsreader,Georgia,serif}
.m-top nav{display:flex;flex-wrap:wrap;gap:4px 16px}
.m-wordbox{margin:clamp(16px,3cqw,40px) 0}
.m-word{display:flex;justify-content:space-between;font:400 100px/.86 var(--fx-anton),Anton,Impact,sans-serif;white-space:nowrap;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:default}
.m-l{position:relative;display:block}
.m-ch{display:block;transition:opacity .25s,transform .5s var(--spring)}
.m-im{position:absolute;top:3%;bottom:5%;left:50%;width:max(100%,.46em);translate:-50% 0;border-radius:clamp(6px,.9cqw,14px);overflow:hidden;opacity:0;transform:scale(.45) rotate(-9deg);transition:opacity .2s,transform .55s var(--spring);pointer-events:none;box-shadow:0 12px 30px rgba(0,0,0,.2)}
.m-l.on .m-ch{opacity:0;transform:scale(.82)}
.m-l.on .m-im{opacity:1;transform:none}
.m-l:first-child .m-im{left:0;translate:none}.m-l:last-child .m-im{left:auto;right:0;translate:none}
.m-row,.m-legal{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px 18px;font-size:12px}
.m-row span,.m-legal span{display:flex;flex-wrap:wrap;gap:4px 16px}
.m-legal{margin-top:12px;padding-top:12px;border-top:1px solid color-mix(in srgb,var(--ink),transparent 85%);opacity:.7;font-size:11px}
/* 8 · signature */
.g{--p:0;background:var(--bg);color:var(--ink);font-family:var(--font-body),Inter,sans-serif}
.g-pre{min-height:calc(var(--h) * .8);padding:clamp(22px,4cqw,64px) clamp(16px,3cqw,48px);display:flex;flex-direction:column;gap:20px}
.g-k,.g-scroll{font-size:13px;opacity:.65}
.g-scroll{margin-top:auto!important}
.g-h{font:400 clamp(38px,6cqw,92px)/.98 var(--fx-newsreader),Newsreader,Georgia,serif;letter-spacing:-.03em}
.g-h em{font-style:italic;color:var(--acc)}
.g-pics{display:grid;grid-template-columns:1.2fr 1fr 1.4fr;gap:clamp(8px,1.4cqw,18px)}
.g-pics i{display:block;height:clamp(120px,18cqw,240px);border-radius:clamp(10px,1.2cqw,18px);background:radial-gradient(70% 60% at 30% 30%,var(--c1),transparent),linear-gradient(160deg,var(--c1),var(--c2))}
.g-foot{padding:clamp(28px,5cqw,72px) clamp(16px,3cqw,48px) 16px;border-top:1px solid color-mix(in srgb,var(--ink),transparent 85%)}
.g-note{max-width:34ch;font:400 clamp(20px,2.2cqw,30px)/1.25 var(--fx-newsreader),Newsreader,Georgia,serif}
.g-sig{position:relative;margin:0 auto;max-width:1240px;font-family:var(--fx-newsreader),Newsreader,Georgia,serif}
.g-sig canvas{display:block;width:100%;height:auto}
.g-nib{position:absolute;width:3.6%;min-width:22px;height:auto;margin-left:-1.8%;transform-origin:50% 0;transform:rotate(-38deg);opacity:0;transition:opacity .25s;pointer-events:none;filter:drop-shadow(14px 10px 8px rgb(0 0 0/.22))}
.g-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;font-size:14px}
.g-row span{display:flex;flex-wrap:wrap;gap:6px 20px}
.g-btn{padding:12px 20px;border-radius:99px;background:var(--ink);color:var(--bg);font-weight:600}
.g-legal{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 18px;margin-top:22px;padding-top:12px;border-top:1px solid color-mix(in srgb,var(--ink),transparent 85%);font-size:12px;opacity:.7}
.g-legal span{display:flex;gap:14px}

/* 9 · ticket stub */
.k{--p:0;background:var(--bg);color:var(--tk);font-family:var(--font-body),Inter,sans-serif}
.k-pre{min-height:calc(var(--h) * .72);padding:clamp(22px,4cqw,64px) clamp(16px,3cqw,48px);display:flex;flex-direction:column;gap:20px}
.k-kick,.k-scroll{font-size:13px;opacity:.65}
.k-scroll{margin-top:auto!important}
.k-pre h3{font:400 clamp(40px,6.4cqw,96px)/.92 var(--fx-anton),Anton,Impact,sans-serif;text-transform:uppercase;letter-spacing:.01em}
.k-gigs li{display:grid;grid-template-columns:1fr 6em 6em;gap:12px;padding:12px 0;border-top:1px solid color-mix(in srgb,var(--tk),transparent 82%);font-size:15px}
.k-gigs span{opacity:.65}
.k-foot{padding:clamp(24px,4cqw,56px) clamp(16px,3cqw,48px) 16px}
.k-slot{height:14px;margin:0 6%;border-radius:99px;background:#000;box-shadow:inset 0 3px 6px rgba(255,255,255,.08),0 2px 0 color-mix(in srgb,var(--tk),transparent 85%)}
.k-clip{overflow:hidden;margin:-7px 7% 0;padding-bottom:30px}
.k-ticket{display:flex;color:var(--ink);transform:translateY(calc((1 - var(--p)) * -102%));filter:drop-shadow(0 18px 24px rgba(0,0,0,.35))}
.k-main{flex:1;padding:clamp(16px,2.4cqw,32px);background:var(--tk);border-radius:0 0 0 14px;-webkit-mask:radial-gradient(circle at 100% 0,transparent 12px,#000 12.5px) top right/100% 51% no-repeat,radial-gradient(circle at 100% 100%,transparent 12px,#000 12.5px) bottom right/100% 51% no-repeat;mask:radial-gradient(circle at 100% 0,transparent 12px,#000 12.5px) top right/100% 51% no-repeat,radial-gradient(circle at 100% 100%,transparent 12px,#000 12.5px) bottom right/100% 51% no-repeat}
.k-main small{display:block;font-size:11px;letter-spacing:.14em;text-transform:uppercase;opacity:.6}
.k-main b{display:block;margin:4px 0 6px;font:400 clamp(40px,7cqw,104px)/.9 var(--fx-anton),Anton,Impact,sans-serif;text-transform:uppercase;color:var(--acc)}
.k-main p{font-size:15px}
.k-meta{display:flex;gap:clamp(16px,3cqw,40px);margin-top:14px;font-weight:700;font-variant-numeric:tabular-nums}
.k-meta small{margin-bottom:2px}
.k-stub{position:relative;width:clamp(110px,16cqw,190px);flex:none;display:flex;flex-direction:column;justify-content:space-between;gap:10px;padding:clamp(14px,2cqw,26px) 16px;border:0;border-left:2px dashed color-mix(in srgb,var(--ink),transparent 70%);border-radius:0 0 14px 0;background:var(--tk);color:var(--ink);font:inherit;text-align:left;cursor:pointer;transform-origin:0 0;transition:transform .7s cubic-bezier(.5,0,.6,1),opacity .7s;-webkit-mask:radial-gradient(circle at 0 0,transparent 12px,#000 12.5px) top left/100% 51% no-repeat,radial-gradient(circle at 0 100%,transparent 12px,#000 12.5px) bottom left/100% 51% no-repeat;mask:radial-gradient(circle at 0 0,transparent 12px,#000 12.5px) top left/100% 51% no-repeat,radial-gradient(circle at 0 100%,transparent 12px,#000 12.5px) bottom left/100% 51% no-repeat}
.k-stub small{font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:.6}
.k-stub span{font-size:12px;font-weight:700;color:var(--acc)}
.k-bars{display:flex;align-items:stretch;height:clamp(44px,6cqw,70px)}
.k-bars i{display:block;background:var(--ink);flex:none}
.torn .k-stub{transform:translate(40%,50%) rotate(28deg);opacity:0}
.k-cols{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:clamp(16px,3cqw,40px)}
.k-cols h4{font-size:12px;letter-spacing:.12em;text-transform:uppercase;opacity:.55;margin:0 0 10px}
.k-cols li{padding:3px 0;font-size:14px}
.k-legal{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:22px;padding-top:12px;border-top:1px solid color-mix(in srgb,var(--tk),transparent 85%);font-size:12px;opacity:.65}

/* 10 · tile wave */
.z{--p:0;background:var(--bg);color:var(--ink);font-family:var(--font-body),Inter,sans-serif}
.z-pre{min-height:calc(var(--h) * 1.05);padding:clamp(22px,4cqw,64px) clamp(16px,3cqw,48px);display:flex;flex-direction:column;gap:18px}
.z-k,.z-scroll{font-size:13px;opacity:.65}
.z-scroll{margin-top:auto!important}
.z-pre h3{font:400 clamp(38px,6cqw,92px)/.96 var(--fx-newsreader),Newsreader,Georgia,serif;letter-spacing:-.03em}
.z-p{max-width:46ch;font-size:15px;line-height:1.55;opacity:.8}
.z-foot{position:relative;perspective:1200px;background:var(--t1);color:var(--t2)}
.z-under{min-height:calc(var(--h) * .62);display:flex;flex-direction:column;gap:clamp(18px,3cqw,36px);padding:clamp(24px,4cqw,56px) clamp(16px,3cqw,48px) 16px}
.z-top{display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:16px}
.z-name{font:400 clamp(48px,9cqw,140px)/.85 var(--fx-newsreader),Newsreader,Georgia,serif;letter-spacing:-.04em}
.z-btn{padding:12px 20px;border-radius:99px;background:var(--t2);color:var(--t1);font-weight:700;font-size:14px}
.z-cols{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.z-cols h4{font-size:12px;letter-spacing:.12em;text-transform:uppercase;opacity:.65;margin:0 0 10px}
.z-cols li{padding:3px 0;font-size:14px}
.z-legal{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:auto;padding-top:12px;border-top:1px solid color-mix(in srgb,var(--t2),transparent 70%);font-size:12px;opacity:.75}
.z-wall{position:absolute;inset:0;display:grid;grid-template-columns:repeat(10,1fr);grid-template-rows:repeat(4,1fr);pointer-events:none;transform-style:preserve-3d}
.z-wall i{display:block;transform-origin:50% 100%;--f:clamp(0,calc((var(--p) - var(--d) * .6) / .4),1);transform:rotateX(calc(var(--f) * -90deg));opacity:calc(1 - var(--f));transition:transform .45s cubic-bezier(.2,.8,.2,1);backface-visibility:hidden;
 background:radial-gradient(circle at 50% 50%,var(--t1) 0 9%,transparent 10%),radial-gradient(circle at 50% 50%,transparent 0 22%,var(--t1) 23% 26%,transparent 27%),conic-gradient(from 45deg at 50% 50%,var(--t1) 0 6%,transparent 0 19%,var(--t1) 0 31%,transparent 0 44%,var(--t1) 0 56%,transparent 0 69%,var(--t1) 0 81%,transparent 0 94%,var(--t1) 0),radial-gradient(circle at 0 0,var(--t1) 0 18%,transparent 19%),radial-gradient(circle at 100% 0,var(--t1) 0 18%,transparent 19%),radial-gradient(circle at 0 100%,var(--t1) 0 18%,transparent 19%),radial-gradient(circle at 100% 100%,var(--t1) 0 18%,transparent 19%),var(--t2);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--t1),transparent 75%)}
.z-wall i.back{transform:none;opacity:1}
/* 11 · letterbox */
.lb{--p:0;background:var(--bg);color:var(--ink);font-family:var(--font-body),Inter,sans-serif}
.lb-pre{min-height:calc(var(--h) * .9);padding:clamp(22px,4cqw,64px) clamp(16px,3cqw,48px);display:flex;flex-direction:column;gap:18px}
.lb-k,.lb-scroll{font-size:13px;opacity:.65}
.lb-scroll{margin-top:auto!important}
.lb-pre h3{font:400 clamp(38px,6cqw,92px)/.96 var(--fx-newsreader),Newsreader,Georgia,serif;letter-spacing:-.03em}
.lb-p{max-width:44ch;font-size:15px;line-height:1.55;opacity:.8}
.lb-foot{position:relative;padding:clamp(24px,3.4cqw,48px) clamp(16px,4cqw,64px) 14px;background:var(--door);color:var(--cream);
 background-image:linear-gradient(90deg,transparent 0 3%,rgba(0,0,0,.12) 3% 3.4%,transparent 3.4% 96.6%,rgba(0,0,0,.12) 96.6% 97%,transparent 97%),linear-gradient(rgba(255,255,255,.05),rgba(0,0,0,.12));box-shadow:inset 0 10px 30px rgba(0,0,0,.25)}
.lb-top{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);align-items:center;gap:clamp(20px,4cqw,64px)}
.lb-copy{display:grid;gap:14px;opacity:var(--p);transform:translateY(calc((1 - var(--p)) * 30px))}
.lb-copy small{font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--acc)}
.lb-copy h4{font:400 clamp(30px,4.2cqw,60px)/1 var(--fx-newsreader),Newsreader,Georgia,serif;letter-spacing:-.025em;max-width:16ch}
.lb-copy>p{max-width:44ch;font-size:15px;line-height:1.55;opacity:.85}
.lb-form{display:flex;gap:6px;max-width:440px;padding:6px;border-radius:99px;background:color-mix(in srgb,var(--cream),transparent 88%);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--cream),transparent 75%);transition:opacity .3s,transform .3s}
.lb-form input{flex:1;min-width:0;padding:10px 16px;border:0;border-radius:99px;background:var(--cream);color:var(--ink);font:inherit;font-size:15px;outline:none}
.lb-form input:focus-visible{box-shadow:0 0 0 3px var(--acc)}
.lb-form button{padding:10px 22px;border:0;border-radius:99px;background:var(--acc);color:var(--ink);font:inherit;font-weight:800;cursor:pointer}
.lb-bad .lb-form{animation:lbShake .4s}
.lb-bad .lb-form input{box-shadow:0 0 0 3px #ff8a7a}
@keyframes lbShake{25%{transform:translateX(-8px)}50%{transform:translateX(6px)}75%{transform:translateX(-3px)}}
.lb-proof{display:flex;align-items:center;gap:10px;font-size:13px;opacity:.85}
.lb-proof b{font-variant-numeric:tabular-nums;color:var(--acc);display:inline-block}
.lb-in .lb-proof b{animation:lbBump .5s cubic-bezier(.3,1.8,.5,1)}
@keyframes lbBump{40%{transform:translateY(-6px) scale(1.25)}}
.lb-faces{display:flex}
.lb-faces i{display:grid;place-items:center;width:26px;height:26px;margin-left:-6px;border-radius:50%;background:var(--cream);color:var(--door);font:800 11px/1 var(--font-body),Inter,sans-serif;font-style:normal;box-shadow:0 0 0 2px var(--door)}
.lb-faces i:first-child{margin-left:0}
.lb-done{display:none;font-size:15px}
.lb-done b{color:var(--acc)}
.lb-sent .lb-form{opacity:0;transform:scale(.96);pointer-events:none}
.lb-in .lb-form{display:none}
.lb-in .lb-done{display:block;animation:lbUp .5s cubic-bezier(.2,.8,.2,1) both}
@keyframes lbUp{from{opacity:0;transform:translateY(10px)}}
.lb-plate{position:relative;justify-self:center;width:min(100%,340px);aspect-ratio:2.6;border-radius:14px;display:grid;place-items:center;perspective:500px;
 background:linear-gradient(160deg,#f2d27c,#c99a3d 45%,#e8c56a 60%,#a97c2c);box-shadow:inset 0 2px 0 rgba(255,255,255,.55),inset 0 -3px 0 rgba(0,0,0,.25),0 18px 30px -12px rgba(0,0,0,.6);
 transform:translateX(calc((1 - var(--p)) * 60px)) rotate(calc((1 - var(--p)) * 4deg));opacity:var(--p)}
.lb-plate small{position:absolute;top:10%;font:700 10px/1 var(--font-body),Inter,sans-serif;letter-spacing:.4em;text-transform:uppercase;color:#6d4f17;opacity:.75}
.lb-slot{position:relative;width:74%;height:24%;margin-top:6%;border-radius:6px;background:#140e06;box-shadow:inset 0 3px 6px rgba(0,0,0,.9)}
.lb-flap{position:absolute;inset:-3px;border-radius:7px;background:linear-gradient(#f0cf78,#b88a33);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 3px 4px rgba(0,0,0,.35);transform-origin:50% 0}
.lb-knob{position:absolute;bottom:14%;width:22%;height:7%;border-radius:99px;background:linear-gradient(#f4d98d,#a27526);box-shadow:0 2px 3px rgba(0,0,0,.4)}
.lb-sent .lb-flap{animation:lbFlap 1.3s cubic-bezier(.3,.7,.4,1) both}
@keyframes lbFlap{0%,42%{transform:rotateX(0)}55%,74%{transform:rotateX(78deg)}86%{transform:rotateX(-12deg)}93%{transform:rotateX(5deg)}100%{transform:rotateX(0)}}
.lb-sent .lb-plate{animation:lbClap .25s ease-out 1.05s}
@keyframes lbClap{40%{transform:translateY(2px) rotate(-.6deg)}}
.lb-env{position:absolute;left:var(--ex);top:var(--ey);width:var(--ew);height:var(--eh);z-index:2;display:none;pointer-events:none}
.lb-env i{transform-origin:50% 100%;display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:99px;background:var(--cream);color:var(--ink);font:600 14px/1 var(--font-body),Inter,sans-serif;font-style:normal;overflow:hidden;white-space:nowrap;
 background-image:linear-gradient(155deg,transparent 49.4%,color-mix(in srgb,var(--ink),transparent 82%) 49.6% 50.4%,transparent 50.6%),linear-gradient(25deg,transparent 49.4%,color-mix(in srgb,var(--ink),transparent 82%) 49.6% 50.4%,transparent 50.6%)}
.lb-sent .lb-env{display:block;animation:lbFly 1.15s cubic-bezier(.55,0,.35,1) forwards}
.lb-sent .lb-env i{animation:lbFold 1.15s cubic-bezier(.55,0,.35,1) forwards}
@keyframes lbFly{
 0%{transform:translate(0,0)}
 30%{transform:translate(calc((var(--sx) - var(--ex) - var(--ew) / 2) * .25),-40px)}
 62%{transform:translate(calc(var(--sx) - var(--ex) - var(--ew) / 2),calc(var(--sy) - var(--ey) - var(--eh) / 2 - 30px))}
 100%{transform:translate(calc(var(--sx) - var(--ex) - var(--ew) / 2),calc(var(--sy) - var(--ey) - var(--eh) / 2))}}
@keyframes lbFold{
 0%{transform:none;border-radius:99px;color:var(--ink)}
 25%{transform:scale(.62,1.5) rotate(-6deg);border-radius:4px;color:transparent}
 62%{transform:scale(calc(var(--sr) * .9),1.2) rotate(0);border-radius:3px;color:transparent;opacity:1}
 100%{transform:scale(calc(var(--sr) * .82),.1) perspective(300px) rotateX(70deg);border-radius:3px;color:transparent;opacity:0}}
.lb-cols{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:clamp(20px,3cqw,40px);padding-top:clamp(14px,2cqw,24px);border-top:1px solid color-mix(in srgb,var(--cream),transparent 80%)}
.lb-cols h4{font-size:12px;letter-spacing:.12em;text-transform:uppercase;opacity:.6;margin:0 0 10px}
.lb-cols li{padding:2px 0;font-size:13px}
.lb-legal{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:16px;padding-top:12px;border-top:1px solid color-mix(in srgb,var(--cream),transparent 85%);font-size:12px;opacity:.7}
.lb-legal span{display:flex;gap:14px}
@container (max-width:640px){.lb-top{grid-template-columns:1fr}.lb-plate{width:70%}}
/* 12 · postcard */
.pc{--p:0;background:var(--bg);color:var(--ink);font-family:var(--font-body),Inter,sans-serif}
.pc-pre{min-height:calc(var(--h) * .9);padding:clamp(22px,4cqw,64px) clamp(16px,3cqw,48px);display:flex;flex-direction:column;gap:18px}
.pc-k,.pc-scroll{font-size:13px;opacity:.65}
.pc-scroll{margin-top:auto!important}
.pc-pre h3{font:400 clamp(38px,6cqw,92px)/.96 var(--fx-newsreader),Newsreader,Georgia,serif;letter-spacing:-.03em}
.pc-p{max-width:44ch;font-size:15px;line-height:1.55;opacity:.8}
.pc-foot{padding:clamp(20px,3cqw,40px) clamp(16px,4cqw,64px) 14px;background:var(--bg);background-image:radial-gradient(color-mix(in srgb,var(--ink),transparent 93%) 1px,transparent 1.2px);background-size:14px 14px}
.pc-stage{display:grid;place-items:center;perspective:1600px;padding:8px 0 clamp(16px,3cqw,36px)}
.pc-card{--f:clamp(0,calc((var(--p) - .62) / .3),1);position:relative;width:min(86%,620px);aspect-ratio:1.5;padding:0;border:0;background:none;cursor:pointer;transform-style:preserve-3d;
 transform:translateY(calc((1 - min(1,var(--p) * 1.6)) * 140px)) rotate(calc(-3deg - (1 - min(1,var(--p) * 1.6)) * 9deg)) rotateY(calc(var(--f) * 180deg));transition:transform .2s linear}
.pc-turn .pc-card{transform:rotate(-3deg) rotateY(calc((1 - var(--f)) * 180deg));transition:transform .9s cubic-bezier(.3,.7,.2,1)}
.pc-front,.pc-back{position:absolute;inset:0;border-radius:6px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:0 24px 40px -18px rgba(0,0,0,.45),0 2px 4px rgba(0,0,0,.12)}
.pc-front{background:var(--card);padding:10px}
.pc-front img{width:100%;height:100%;object-fit:cover;border-radius:2px;filter:saturate(1.15) contrast(1.05)}
.pc-front b{position:absolute;left:24px;bottom:18px;display:grid;font:italic 400 clamp(16px,2.2cqw,26px)/1 var(--fx-newsreader),Newsreader,Georgia,serif;color:#fff;text-shadow:0 2px 12px rgba(0,0,0,.45);text-align:left}
.pc-front em{font:400 clamp(40px,7cqw,96px)/.9 var(--fx-anton),Anton,Impact,sans-serif;font-style:normal;text-transform:uppercase;letter-spacing:.01em;color:var(--card);-webkit-text-stroke:2px var(--acc);paint-order:stroke;text-shadow:5px 5px 0 var(--acc)}
.pc-back{transform:rotateY(180deg);display:grid;grid-template-columns:1.15fr 1fr;background:var(--card);color:#2f2a24;text-align:left}
.pc-back::before{content:"";position:absolute;left:53.5%;top:12%;bottom:12%;width:1px;background:color-mix(in srgb,#2f2a24,transparent 75%)}
.pc-msg{display:flex;flex-direction:column;gap:8px;padding:clamp(16px,2.6cqw,34px);font:italic 400 clamp(14px,1.7cqw,21px)/1.35 var(--fx-newsreader),Newsreader,Georgia,serif;color:#2c3e66}
.pc-msg i{font-style:italic}
.pc-sig{font-size:1.5em;margin-top:2px}
.pc-book{margin-top:auto;align-self:flex-start;padding:8px 14px;border-radius:99px;background:var(--acc);color:#fff;font:700 13px/1 var(--font-body),Inter,sans-serif}
.pc-addr{position:relative;display:flex;flex-direction:column;justify-content:flex-end;gap:0;padding:clamp(16px,2.6cqw,34px)}
.pc-addr i{padding:6px 0 2px;border-bottom:1px solid color-mix(in srgb,#2f2a24,transparent 70%);font:italic 400 clamp(13px,1.5cqw,19px)/1.2 var(--fx-newsreader),Newsreader,Georgia,serif;color:#2c3e66}
.pc-stamp{position:absolute;top:14px;right:16px;width:clamp(54px,8cqw,86px);aspect-ratio:.82;padding:5px;background:radial-gradient(circle at 50% 50%,transparent 2.6px,var(--card) 3px) -4px -4px/8px 8px;filter:drop-shadow(0 1px 1px rgba(0,0,0,.25))}
.pc-stamp span{display:grid;place-items:end center;width:100%;height:100%;padding-bottom:4px;background:radial-gradient(circle at 50% 38%,#f2c36b 0 18%,transparent 19%),linear-gradient(#7fb2c9 0 55%,#3f7f5a 55% 70%,#2f5f43 70%);color:#fff;font:800 11px/1 var(--font-body),Inter,sans-serif}
.pc-post{position:absolute;top:22px;right:clamp(62px,9.5cqw,104px);display:grid;place-items:center;width:clamp(70px,9cqw,100px);aspect-ratio:1;border:2px solid color-mix(in srgb,#3a3530,transparent 45%);border-radius:50%;font:700 8px/1.2 var(--font-body),Inter,sans-serif;letter-spacing:.06em;color:color-mix(in srgb,#3a3530,transparent 40%);text-align:center;padding:12px;transform:rotate(-14deg)}
.pc-post::after{content:"";position:absolute;left:70%;top:30%;width:120%;height:40%;background:repeating-linear-gradient(transparent 0 5px,color-mix(in srgb,#3a3530,transparent 55%) 5px 7px);border-radius:40%}
.pc-cols{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;padding-top:clamp(14px,2cqw,24px);border-top:1px solid color-mix(in srgb,var(--ink),transparent 82%)}
.pc-cols h4{font-size:12px;letter-spacing:.12em;text-transform:uppercase;opacity:.6;margin:0 0 10px}
.pc-cols li{padding:2px 0;font-size:13px}
.pc-legal{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:16px;padding-top:12px;border-top:1px solid color-mix(in srgb,var(--ink),transparent 85%);font-size:12px;opacity:.7}
.pc-legal span{display:flex;gap:14px}

/* 13 · photo wall */
.ig{--p:0;background:var(--bg);color:var(--ink);font-family:var(--font-body),Inter,sans-serif}
.ig-pre{min-height:calc(var(--h) * .9);padding:clamp(22px,4cqw,64px) clamp(16px,3cqw,48px);display:flex;flex-direction:column;gap:18px}
.ig-k,.ig-scroll{font-size:13px;opacity:.65}
.ig-scroll{margin-top:auto!important}
.ig-pre h3{font:400 clamp(38px,6cqw,92px)/.96 var(--fx-newsreader),Newsreader,Georgia,serif;letter-spacing:-.03em}
.ig-p{max-width:44ch;font-size:15px;line-height:1.55;opacity:.8}
.ig-foot{padding:clamp(22px,3.4cqw,48px) clamp(16px,3cqw,48px) 14px;background:var(--foot)}
.ig-head{display:flex;align-items:center;gap:14px}
.ig-av{display:grid;place-items:center;width:48px;height:48px;border-radius:50%;background:var(--acc);color:#fff;font:400 26px/1 var(--fx-newsreader),Newsreader,Georgia,serif;box-shadow:0 0 0 3px var(--foot),0 0 0 5px color-mix(in srgb,var(--acc),#f3b04a 50%)}
.ig-head span{display:grid}
.ig-head small{font-size:12px;opacity:.65}
.ig-follow{margin-left:auto;padding:10px 22px;border-radius:99px;background:var(--acc);color:#fff;font-weight:700;font-size:14px}
.ig-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:clamp(6px,1cqw,14px);margin:clamp(16px,2.6cqw,32px) 0}
.ig-t{--f:clamp(0,calc((var(--p) - var(--i) * .07) / .45),1);position:relative;aspect-ratio:1;padding:0;border:0;border-radius:10px;background:none;cursor:pointer;
 transform:translateY(calc((1 - var(--f)) * 160px)) rotate(calc((1 - var(--f)) * var(--r) * 3)) scale(calc(.8 + var(--f) * .2));opacity:var(--f);transition:transform .25s}
.ig-t:hover{transform:translateY(-6px) rotate(calc(var(--r) * .3))}
.ig-im{position:absolute;inset:0;border-radius:10px;background-size:cover;background-position:center;box-shadow:0 14px 24px -14px rgba(0,0,0,.5)}
.ig-heart{position:absolute;left:50%;top:50%;font-size:clamp(34px,6cqw,70px);line-height:1;color:#fff;filter:drop-shadow(0 4px 10px rgba(0,0,0,.35));transform:translate(-50%,-50%) scale(0);opacity:0;pointer-events:none}
.ig-like .ig-heart{animation:igHeart .9s cubic-bezier(.2,1.6,.4,1) both}
@keyframes igHeart{0%{transform:translate(-50%,-50%) scale(0);opacity:1}25%{transform:translate(-50%,-50%) scale(1.15);opacity:1}45%{transform:translate(-50%,-50%) scale(.95)}75%{transform:translate(-50%,-50%) scale(1);opacity:1}100%{transform:translate(-50%,-80%) scale(.6);opacity:0}}
.ig-n{position:absolute;left:8px;bottom:8px;padding:3px 8px;border-radius:99px;background:rgba(0,0,0,.45);color:#fff;font-size:11px;opacity:0;transition:opacity .25s}
.ig-t:hover .ig-n,.ig-like .ig-n{opacity:1}
.ig-like .ig-n{color:#ff8fa3}
.ig-row{display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;font-size:13px}
.ig-row span{display:flex;gap:16px}
.ig-legal{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:16px;padding-top:12px;border-top:1px solid color-mix(in srgb,currentColor,transparent 85%);font-size:12px;opacity:.7}
.ig-legal span{display:flex;gap:14px}
.ig-foot{color:var(--fink,var(--ink))}
/* 14 · hours dial */
.hd{--p:0;background:var(--bg);color:var(--ink);font-family:var(--font-body),Inter,sans-serif}
.hd-pre{min-height:calc(var(--h) * .9);padding:clamp(22px,4cqw,64px) clamp(16px,3cqw,48px);display:flex;flex-direction:column;gap:18px}
.hd-k,.hd-scroll{font-size:13px;opacity:.65}
.hd-scroll{margin-top:auto!important}
.hd-pre h3{font:400 clamp(38px,6cqw,92px)/.96 var(--fx-newsreader),Newsreader,Georgia,serif;letter-spacing:-.03em}
.hd-p{max-width:44ch;font-size:15px;line-height:1.55;opacity:.8}
.hd-foot{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:clamp(20px,5cqw,72px);padding:clamp(28px,4cqw,56px) clamp(16px,4cqw,64px) 14px;background:var(--foot);color:var(--fink)}
.hd-dial{position:relative;width:clamp(200px,30cqw,330px);aspect-ratio:1;transform:rotate(calc((1 - var(--p)) * -40deg)) scale(calc(.85 + var(--p) * .15));opacity:calc(.2 + var(--p) * .8)}
.hd-dial svg{width:100%;height:100%;overflow:visible}
.hd-face{fill:color-mix(in srgb,var(--fink),transparent 94%);stroke:color-mix(in srgb,var(--fink),transparent 80%)}
.hd-ticks line{stroke:color-mix(in srgb,var(--fink),transparent 55%);stroke-width:1.2}
.hd-nums text{fill:color-mix(in srgb,var(--fink),transparent 45%);font:700 8px/1 var(--font-body),Inter,sans-serif;text-anchor:middle}
.hd-track{fill:none;stroke:color-mix(in srgb,var(--fink),transparent 88%);stroke-width:14}
.hd-arc{fill:none;stroke:var(--acc);stroke-width:14;stroke-linecap:round;transform:rotate(-90deg);transform-origin:100px 100px;stroke-dasharray:calc(var(--len) * var(--p)) 100;stroke-dashoffset:calc(var(--a0) * -1);filter:drop-shadow(0 0 6px color-mix(in srgb,var(--acc),transparent 50%))}
.hd-hand{stroke:var(--fink);stroke-width:2.4;stroke-linecap:round;transform-origin:100px 100px}
.hd-pin{fill:var(--acc)}
.hd-mid{position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:4px;pointer-events:none}
.hd-mid b{font:400 clamp(20px,2.6cqw,30px)/1 var(--fx-newsreader),Newsreader,Georgia,serif}
.hd-mid small{font-size:12px;opacity:.7}
.hd-side{display:grid;gap:12px;opacity:var(--p);transform:translateY(calc((1 - var(--p)) * 30px))}
.hd-side>small{font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--acc)}
.hd-side h4{font:400 clamp(28px,3.6cqw,50px)/1 var(--fx-newsreader),Newsreader,Georgia,serif;letter-spacing:-.02em}
.hd-week{display:grid;gap:0;max-width:420px}
.hd-week li{display:flex;justify-content:space-between;padding:7px 10px;border-radius:8px;font-size:14px;border-bottom:1px solid color-mix(in srgb,var(--fink),transparent 88%)}
.hd-week li.hd-today{background:var(--acc);color:#fff;font-weight:700;border-color:transparent}
.hd-note{font-size:12px;opacity:.65}
.hd-legal{grid-column:1/-1;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;padding-top:12px;border-top:1px solid color-mix(in srgb,var(--fink),transparent 85%);font-size:12px;opacity:.7}
.hd-legal span{display:flex;gap:14px}
@container (max-width:640px){.hd-foot{grid-template-columns:1fr;justify-items:center}}

/* 15 · neon sign */
.ne{background:var(--wall);color:#f4ece4;font-family:var(--font-body),Inter,sans-serif}
.ne-pre{min-height:calc(var(--h) * .9);padding:clamp(22px,4cqw,64px) clamp(16px,3cqw,48px);display:flex;flex-direction:column;gap:18px}
.ne-k,.ne-scroll{font-size:13px;opacity:.65}
.ne-scroll{margin-top:auto!important}
.ne-pre h3{font:400 clamp(38px,6cqw,92px)/.96 var(--fx-newsreader),Newsreader,Georgia,serif;letter-spacing:-.03em}
.ne-p{max-width:44ch;font-size:15px;line-height:1.55;opacity:.8}
.ne-foot{padding:0 0 14px;background:var(--wall)}
.ne-wall{position:relative;display:grid;place-items:center;gap:6px;padding:clamp(40px,7cqw,96px) 16px clamp(30px,5cqw,64px);
 background:radial-gradient(ellipse at 50% 45%,color-mix(in srgb,var(--neon),transparent calc(100% - var(--glow,0%))) 0,transparent 60%),
 repeating-linear-gradient(0deg,transparent 0 30px,rgba(0,0,0,.35) 30px 33px),repeating-linear-gradient(90deg,transparent 0 62px,rgba(0,0,0,.3) 62px 65px),linear-gradient(color-mix(in srgb,var(--wall),#7a3b2a 35%),var(--wall));transition:--glow .6s}
.ne-sign{margin:0;font:400 clamp(60px,13cqw,190px)/1 "Pacifico","Brush Script MT",var(--fx-newsreader),cursive;font-style:italic;letter-spacing:.01em;color:color-mix(in srgb,var(--neon),#000 55%);text-align:center}
.ne-sign span{display:inline-block;transition:color .1s,text-shadow .1s}
.ne-on .ne-sign span{animation:neOn 1.4s steps(1) both;animation-delay:calc(var(--i) * 70ms)}
.ne-on .ne-sign span,.ne-on .ne-sign{color:#fff;text-shadow:0 0 4px #fff,0 0 12px var(--neon),0 0 28px var(--neon),0 0 60px var(--neon),0 0 100px var(--neon)}
.ne-on .ne-wall{--glow:30%}
@keyframes neOn{0%{color:color-mix(in srgb,var(--neon),#000 55%);text-shadow:none}10%{color:#fff;text-shadow:0 0 12px var(--neon),0 0 40px var(--neon)}15%{color:color-mix(in srgb,var(--neon),#000 55%);text-shadow:none}30%{color:#fff;text-shadow:0 0 12px var(--neon),0 0 40px var(--neon)}34%{color:color-mix(in srgb,var(--neon),#000 55%);text-shadow:none}45%{color:#fff;text-shadow:0 0 4px #fff,0 0 12px var(--neon),0 0 28px var(--neon),0 0 60px var(--neon)}}
.ne-flick .ne-sign span{animation:neFlick .9s steps(1) both;animation-delay:calc(var(--i) * 20ms)}
@keyframes neFlick{0%,100%{opacity:1}12%{opacity:.25}18%{opacity:1}40%{opacity:.4}46%{opacity:1}}
.ne-open{margin:8px 0 0;padding:6px 14px;border:2px solid color-mix(in srgb,var(--neon2),#000 50%);border-radius:10px;font:800 clamp(14px,1.6cqw,20px)/1 var(--font-body),Inter,sans-serif;letter-spacing:.3em;color:color-mix(in srgb,var(--neon2),#000 50%)}
.ne-on .ne-open{border-color:var(--neon2);color:#fff;box-shadow:0 0 10px var(--neon2),inset 0 0 10px var(--neon2);text-shadow:0 0 8px var(--neon2),0 0 20px var(--neon2);animation:neHum 2.6s 1.6s infinite}
@keyframes neHum{0%,92%,100%{opacity:1}94%{opacity:.5}96%{opacity:1}97%{opacity:.6}}
.ne-sub{margin-top:14px;font-size:13px;letter-spacing:.14em;text-transform:uppercase;opacity:.75}
.ne-row{display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:16px clamp(16px,4cqw,64px) 0;font-size:13px}
.ne-row span{display:flex;gap:16px;flex-wrap:wrap}
.ne-legal{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin:14px clamp(16px,4cqw,64px) 0;padding-top:12px;border-top:1px solid rgba(255,255,255,.12);font-size:12px;opacity:.6}
/* 16 · big marquee */
.mq{--p:0;background:var(--bg);color:var(--ink);font-family:var(--font-body),Inter,sans-serif}
.mq-pre{min-height:calc(var(--h) * .9);padding:clamp(22px,4cqw,64px) clamp(16px,3cqw,48px);display:flex;flex-direction:column;gap:18px}
.mq-k,.mq-scroll{font-size:13px;opacity:.65}
.mq-scroll{margin-top:auto!important}
.mq-pre h3{font:400 clamp(38px,6cqw,92px)/.96 var(--fx-newsreader),Newsreader,Georgia,serif;letter-spacing:-.03em}
.mq-p{max-width:44ch;font-size:15px;line-height:1.55;opacity:.8}
.mq-foot{padding:clamp(24px,4cqw,56px) 0 14px;background:var(--foot);color:var(--fink);overflow:hidden}
.mq-band{overflow:hidden;padding:4px 0;opacity:calc(.3 + var(--p) * .7)}
.mq-track{display:flex;width:max-content;will-change:transform}
.mq-track span{padding-right:.4em;font:400 clamp(70px,13cqw,190px)/1 var(--fx-newsreader),Newsreader,Georgia,serif;letter-spacing:-.04em;white-space:nowrap}
.mq-track i{font-style:normal;color:var(--acc);display:inline-block;margin:0 .15em;font-size:.6em;vertical-align:.25em}
.mq-mail{display:inline-flex;align-items:center;gap:14px;margin:clamp(14px,2.4cqw,32px) clamp(16px,4cqw,64px) 0;font:600 clamp(22px,3.2cqw,44px)/1 var(--font-body),Inter,sans-serif;letter-spacing:-.02em;border-bottom:2px solid currentColor;padding-bottom:6px}
.mq-mail b{color:var(--acc);transition:transform .3s}
.mq-mail:hover b{transform:translateX(8px)}
.mq-cols{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin:clamp(20px,3cqw,40px) clamp(16px,4cqw,64px) 0}
.mq-cols h4{font-size:12px;letter-spacing:.12em;text-transform:uppercase;opacity:.6;margin:0 0 10px}
.mq-cols li{padding:2px 0;font-size:14px}
.mq-legal{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin:18px clamp(16px,4cqw,64px) 0;padding-top:12px;border-top:1px solid color-mix(in srgb,var(--fink),transparent 85%);font-size:12px;opacity:.7}

/* 17 · corkboard */
.cb{--p:0;background:var(--bg);color:var(--ink);font-family:var(--font-body),Inter,sans-serif}
.cb-pre{min-height:calc(var(--h) * .9);padding:clamp(22px,4cqw,64px) clamp(16px,3cqw,48px);display:flex;flex-direction:column;gap:18px}
.cb-k,.cb-scroll{font-size:13px;opacity:.65}
.cb-scroll{margin-top:auto!important}
.cb-pre h3{font:400 clamp(38px,6cqw,92px)/.96 var(--fx-newsreader),Newsreader,Georgia,serif;letter-spacing:-.03em}
.cb-p{max-width:44ch;font-size:15px;line-height:1.55;opacity:.8}
.cb-foot{padding:clamp(20px,3cqw,40px) clamp(16px,3cqw,48px) 14px;background:var(--bg)}
.cb-board{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:center;gap:clamp(12px,2cqw,26px);padding:clamp(22px,3.4cqw,48px);border:clamp(8px,1.2cqw,14px) solid #8a6a48;border-radius:10px;background:radial-gradient(circle at 20% 30%,rgba(0,0,0,.08) 0 1px,transparent 2px) 0 0/9px 9px,radial-gradient(circle at 70% 60%,rgba(255,255,255,.1) 0 1px,transparent 2px) 0 0/7px 7px,var(--cork);box-shadow:inset 0 4px 14px rgba(0,0,0,.3)}
.cb-note{--f:clamp(0,calc((var(--p) - var(--i,0) * .08) / .45),1);position:relative;width:clamp(130px,17cqw,200px);min-height:clamp(110px,14cqw,160px);padding:22px 14px 12px;background:var(--c);color:#2c2620;box-shadow:0 10px 18px -8px rgba(0,0,0,.45);transform-origin:50% 0;transform:rotate(calc(var(--r) + (1 - var(--f)) * 40deg)) translateY(calc((1 - var(--f)) * -40px));opacity:var(--f);transition:transform .3s}
.cb-note:hover{transform:rotate(calc(var(--r) * .3)) translateY(-6px) scale(1.04);z-index:2}
.cb-note p{margin:0;font:italic 400 clamp(15px,1.7cqw,20px)/1.3 var(--fx-newsreader),Newsreader,Georgia,serif}
.cb-note small{display:block;margin-top:10px;font-size:11px;opacity:.6}
.cb-pin{position:absolute;left:50%;top:6px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff8 0 2px,transparent 3px),var(--acc);box-shadow:0 3px 4px rgba(0,0,0,.4)}
.cb-new{animation:cbPin .6s cubic-bezier(.3,1.5,.5,1) both;--f:1}
@keyframes cbPin{from{transform:translateY(-60px) rotate(25deg) scale(1.2);opacity:0}}
.cb-form{display:grid;gap:8px;align-content:start;width:clamp(160px,20cqw,230px);padding:16px;background:#fff;color:#2c2620;transform:rotate(1.5deg);box-shadow:0 10px 18px -8px rgba(0,0,0,.45)}
.cb-form b{font:400 20px/1.1 var(--fx-newsreader),Newsreader,Georgia,serif}
.cb-form input{padding:8px 10px;border:1px solid #ddd;border-radius:6px;font:inherit;font-size:14px}
.cb-form button{padding:8px 12px;border:0;border-radius:99px;background:var(--acc);color:#fff;font:inherit;font-weight:700;cursor:pointer}
.cb-row{display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-top:16px;font-size:13px;opacity:.8}
.cb-row span{display:flex;gap:16px}
.vp{font:16px/1.5 var(--font-body),Inter,system-ui,sans-serif;letter-spacing:-.011em;color:#111;-webkit-font-smoothing:antialiased;text-align:left}
.vp.is-preview{position:absolute;left:0;top:0;width:1200px;height:750px;transform-origin:0 0;overflow:hidden;pointer-events:none}
.vp.is-live{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain}
/* 18 · find-anything footer (Young Serif, from Open Foundry) */
.fd{--p:0;background:var(--bg);color:var(--ink);font-family:var(--font-body),Inter,sans-serif}
.fd-pre{min-height:calc(var(--h) * .9);padding:clamp(22px,4cqw,64px) clamp(16px,3cqw,48px);display:flex;flex-direction:column;gap:18px}
.fd-k,.fd-scroll{font-size:13px;opacity:.65}
.fd-scroll{margin-top:auto!important}
.fd-pre h3{font:400 clamp(36px,5.6cqw,84px)/1 'Young Serif',Georgia,serif;letter-spacing:-.02em}
.fd-p{max-width:44ch;font-size:15px;line-height:1.55;opacity:.8}
.fd-foot{padding:clamp(26px,4cqw,56px) clamp(16px,3cqw,48px) 16px;background:var(--foot);color:var(--fink);opacity:calc(.3 + var(--p) * .7);transform:translateY(calc((1 - var(--p)) * 30px))}
.fd-top{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:10px clamp(14px,2.4cqw,32px);padding-bottom:clamp(18px,2.6cqw,32px);border-bottom:1px solid color-mix(in srgb,var(--fink) 18%,transparent)}
.fd-top h4{font:400 clamp(24px,2.8cqw,38px)/1.05 'Young Serif',Georgia,serif;margin:0}
.fd-box{display:flex;align-items:center;gap:10px;max-width:520px;height:52px;padding:0 8px 0 16px;border-radius:99px;background:color-mix(in srgb,var(--fink) 10%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fink) 22%,transparent)}
.fd-box:focus-within{box-shadow:inset 0 0 0 2px var(--acc)}
.fd-box svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;opacity:.7;flex:none}
.fd-box input{flex:1;min-width:0;height:100%;border:0;background:none;color:inherit;font:inherit;font-size:16px;outline:none}
.fd-box input::placeholder{color:inherit;opacity:.55}
.fd-box input::-webkit-search-cancel-button{display:none}
.fd-clear{width:32px;height:32px;border:0;border-radius:50%;background:none;color:inherit;font-size:20px;cursor:pointer;opacity:0;pointer-events:none}
.fd-on .fd-clear{opacity:.7;pointer-events:auto}
.fd-say{grid-column:2;min-height:1.5em;margin:0;font-size:14px;line-height:1.45}
.fd-say b{font-weight:600}
.fd-say span{opacity:.7}
.fd-say em{font-style:normal;padding:1px 7px;border-radius:99px;background:var(--acc);color:#1b1b1b;font-weight:600}
.fd-say a{text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.fd-pop{grid-column:2;display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0;font-size:13px;opacity:.75}
.fd-on .fd-pop{display:none}
.fd-pop button{padding:4px 11px;border:1px solid color-mix(in srgb,var(--fink) 30%,transparent);border-radius:99px;background:none;color:inherit;font:inherit;cursor:pointer}
.fd-pop button:hover{background:var(--acc);border-color:var(--acc);color:#1b1b1b}
.fd-cols{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:clamp(14px,2.4cqw,32px);padding:clamp(20px,3cqw,36px) 0}
.fd-col h5{margin:0 0 12px;font:400 18px/1.1 'Young Serif',Georgia,serif;transition:opacity .25s}
.fd-col ul{list-style:none;margin:0;padding:0;display:grid;gap:7px}
.fd-col a{display:inline-block;font-size:14.5px;opacity:.82;transition:opacity .25s,transform .25s,background .25s,color .25s;border-radius:6px;cursor:pointer}
.fd-col a:hover{text-decoration:underline;text-underline-offset:3px}
.fd-on .fd-col a{opacity:.25}
.fd-on .fd-col:not(.fd-has) h5{opacity:.35}
.fd-on .fd-col a.fd-hit{opacity:1;padding:2px 8px;margin:-2px -8px;background:var(--acc);color:#1b1b1b;font-weight:600;transform:translateX(8px)}
.fd-col a.fd-also::after{content:' ←';opacity:.7}
.fd-legal{display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;padding-top:14px;border-top:1px solid color-mix(in srgb,var(--fink) 18%,transparent);font-size:13px;opacity:.75}
.fd-legal span{display:flex;gap:16px}
@container (max-width:700px){.fd-top{grid-template-columns:1fr}.fd-say,.fd-pop{grid-column:1}.fd-cols{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}

/* clear the doubts */
.q{background:#f3f7f9;color:#10273a;font-family:var(--font-body),Inter,sans-serif}
.q-pre{min-height:var(--h);display:flex;flex-direction:column;justify-content:center;gap:22px;padding:7cqw 5cqw}
.q-pre h3{max-width:15ch;font-size:clamp(36px,7cqw,104px);font-weight:600;letter-spacing:-.05em;line-height:.96}
.q-pre p{font-size:clamp(15px,1.5cqw,21px)}
.q-more{margin-top:3cqw!important;opacity:.7}
.q-foot{position:relative;display:flex;flex-direction:column;height:max(560px,var(--h));padding:clamp(22px,3cqw,46px) clamp(18px,4cqw,60px) clamp(16px,2cqw,26px);background:var(--bg);color:var(--ink);overflow:hidden;isolation:isolate}
.q-water{position:absolute;inset:0;z-index:-1;overflow:hidden}
.q-water video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 100%}
.q-water::before,.q-water::after{content:"";position:absolute;inset:0;z-index:1}
.q-water::before{background:var(--bg);mix-blend-mode:color}
.q-water::after{background:linear-gradient(color-mix(in srgb,var(--bg) 88%,transparent),color-mix(in srgb,var(--bg) 52%,transparent) 30%,color-mix(in srgb,var(--bg) 18%,transparent) 60%,color-mix(in srgb,var(--bg) 34%,transparent) 84%,color-mix(in srgb,var(--bg) 88%,transparent))}
.q-top{position:relative;z-index:3;display:flex;align-items:flex-start;justify-content:space-between;gap:24px}
.q-say{min-height:clamp(96px,10.5cqw,150px)}
.q-say h4{font-size:clamp(27px,3.7cqw,56px);font-weight:600;letter-spacing:-.045em;line-height:1.02}
.q-say p{max-width:46ch;margin-top:12px;font-size:clamp(15px,1.45cqw,21px);line-height:1.45}
.q-btn{flex:none;display:grid;place-items:center;min-height:54px;padding:0 1.5em;border-radius:12px;background:var(--acc);color:#10182a;font-size:clamp(15px,1.3cqw,19px);font-weight:700;transition:transform .5s cubic-bezier(.2,1.4,.4,1);transform-origin:100% 0}
.q-done .q-btn{transform:scale(1.18)}
.q-pit{position:relative;flex:1;min-height:0;touch-action:pan-y}
.q-big{position:absolute;inset:auto 0 0;font-size:clamp(74px,18.5cqw,300px);font-weight:700;letter-spacing:-.075em;line-height:.78;padding-bottom:.08em;color:var(--acc);opacity:.94}
.q-big span{display:block}
.q-big span+span{text-align:right}
.q-b{--c:var(--b1);position:absolute;left:0;top:0;padding:.62em .92em .68em;border:0;border-radius:.2em;background:none;isolation:isolate;filter:drop-shadow(0 .16em .2em rgb(0 14 34/.38));color:#10182a;font:600 clamp(23px,4cqw,64px)/1.05 var(--font-body),Inter,sans-serif;letter-spacing:-.045em;white-space:nowrap;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}
.q-b:active{cursor:grabbing}
.q-b:focus-visible{outline:4px solid var(--acc);outline-offset:3px}
.q-b[data-n="2"]{--c:var(--b2)}
.q-b[data-n="3"]{--c:var(--b3)}
/* A rubber diving brick in grey, dyed to match. */
.q-b::before,.q-b::after{content:"";position:absolute;inset:0;z-index:-1;border-radius:.2em}
.q-b::before{border:.56em solid transparent;border-image:url(/studio/media/pool-brick.webp) 60 fill/.56em stretch}
.q-b::after{background:var(--c);mix-blend-mode:multiply}
.q-row{position:relative;z-index:3;display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 24px;margin-top:clamp(12px,1.6cqw,22px);padding-top:clamp(12px,1.4cqw,20px);border-top:1px solid color-mix(in srgb,var(--ink) 35%,transparent);font-size:clamp(13px,1.1cqw,16px)}
.q-row a+a{margin-left:20px}
@container (max-width:600px){.q-foot{height:max(478px,var(--h));padding-top:18px}.q-top{flex-direction:column;gap:8px}.q-say{min-height:98px}.q-say p{margin-top:7px}.q-b{padding:.5em .8em .56em;font-size:clamp(18px,calc(var(--h)*.036),27px)}.q-btn{width:100%}.q-done .q-btn{transform:none}}
`;
