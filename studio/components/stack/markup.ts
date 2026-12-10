// Server-rendered shell of the builder. stack-app.js fills in the controls and the preview.
export const MARKUP = `<section class="hero">
  <p class="crumb"><a href="/studio/templates">Templates</a> / Stack your homepage</p>
  <h1>Stack your homepage</h1>
  <p class="lede">Pick your line of work, your name and a few parts. Watch your homepage build, then send it to Sam.</p>
  <p class="note">Sample words and drawings. Your own photos and copy go in. Dashed picks are suggestions: tap one to keep it.</p>
</section>

<section class="bld" aria-label="Homepage builder">
  <div class="ctl" id="ctl"></div>
  <div class="pane" aria-label="Preview">
    <div class="bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="url" id="url"></span>
      <button type="button" class="pv-b" id="pv-hide" aria-expanded="true">Hide</button><button type="button" class="pv-b" id="pv-full">Full screen</button><button type="button" class="pv-b" id="pv-close">Close</button>
      <span class="seg" role="group" aria-label="Preview size"><button type="button" data-dev="desk" aria-pressed="true">Desktop</button><button type="button" data-dev="phone" aria-pressed="false">Phone</button></span></div>
    <div class="frame" id="frame"><div class="dev" id="dev"><div class="mkvp" id="mk" tabindex="0" aria-label="Your homepage preview, scrollable"></div></div><button type="button" class="peek" id="peek" aria-label="See your homepage full screen"></button><p class="tip gone" id="tip"></p><div class="won" id="won" role="status"><span class="medal" aria-hidden="true"></span><span>Homepage stacked</span><a id="won-go" href="#">Send it</a></div></div>
    <div class="pv-foot"><a class="btn v" id="pv-send" href="#">Send this to Sam</a></div>
  </div>
</section>
<div class="undo" id="undo" role="status"><span id="undo-t"></span><button type="button" id="undo-b">Undo</button></div>`;
