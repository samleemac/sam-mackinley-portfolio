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
.s{background:var(--bg,#e8e3d7);color:var(--dk,#4a1428);font-family:var(--fx-dmsans),"DM Sans",Inter,sans-serif}
.s-pre{min-height:calc(var(--h) * .66);padding:clamp(22px,4cqw,60px) clamp(16px,3cqw,48px);display:flex;flex-direction:column;gap:20px}
.s-k,.s-links small,.s-scroll{font-size:12px;opacity:.7}
.s-pre h3{font-weight:600;font-size:clamp(36px,5.6cqw,84px);line-height:.96;letter-spacing:-.04em}
.s-wines{max-width:680px}
.s-wines li{display:grid;grid-template-columns:2fr 1.5fr auto;gap:12px;padding:12px 0;border-top:1px solid color-mix(in srgb,var(--dk),transparent 82%);font-size:15px}
.s-scroll{margin-top:auto!important}
.s-foot{padding-top:clamp(22px,3cqw,48px)}
.s-links{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;padding:0 clamp(16px,3cqw,48px)}
.s-links ul{margin-top:12px}
.s-links li{font-size:clamp(17px,1.7cqw,22px);line-height:1.3;letter-spacing:-.015em}
.s-stairs{position:relative;height:clamp(120px,17cqw,230px);margin-top:clamp(30px,5cqw,72px);margin-bottom:-1px;overflow:hidden}
.s-shape{position:absolute;inset:0 0 -1px;background:var(--dk);clip-path:polygon(0 100%,100% 100%)}
.s-mark{position:absolute;left:20%;right:20%;bottom:0;display:flex;justify-content:center;transform:translateY(calc((1 - var(--ec,1)) * 140%));opacity:clamp(0,calc((var(--ec,1) - .8) * 5),1)}
.s-brand{display:flex;flex-direction:column;align-items:center;gap:6px;padding-bottom:8px;color:var(--on)}
.s-brand svg{width:clamp(30px,3.4cqw,46px);height:auto}
.s-brand b{font-weight:600;font-size:clamp(15px,1.5cqw,19px);font-style:normal}
.s-base{background:var(--dk);color:var(--on);text-align:center;padding:2px clamp(16px,3cqw,48px) 16px}
.s-base address{font-style:normal;font-size:clamp(15px,1.6cqw,20px);line-height:1.25}
.s-legal{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:clamp(28px,4cqw,56px);font-size:11px;opacity:.75;text-align:left}
.s-legal span{display:flex;flex-wrap:wrap;gap:4px 14px}
@container (max-width:720px){.s-links{grid-template-columns:repeat(2,1fr)}}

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
.vp{font:16px/1.5 var(--font-body),Inter,system-ui,sans-serif;letter-spacing:-.011em;color:#111;-webkit-font-smoothing:antialiased;text-align:left}
.vp.is-preview{position:absolute;left:0;top:0;width:1200px;height:750px;transform-origin:0 0;overflow:hidden;pointer-events:none}
.vp.is-live{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
`;
