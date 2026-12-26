---
title: "ohgi — a gauge sample"
---

<style>
.pg-sample-gauge * { box-sizing: border-box; }
.pg-sample-gauge { color-scheme: light;
    --ink:#151516; --paper:#f7f7f8; --line:#e8e8ea; --muted:#6d6d72; --hatch:#cf3527;
    margin:0; background:var(--paper); color:var(--ink);
    font-family:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,Consolas,"Hiragino Kaku Gothic ProN",monospace;
    font-size:13px; line-height:22px; -webkit-font-smoothing:antialiased }
html.dark .pg-sample-gauge { color-scheme: dark;
    --ink:#f7f7f8; --paper:#151516; --line:#333338; --muted:#a1a1a6; --hatch:#e05a4d }
.pg-sample-gauge .col { max-width:920px; margin:0 auto; padding:40px 20px 56px }
.pg-sample-gauge h1 { font-size:21px; margin:0 0 6px }
.pg-sample-gauge h2 { font-size:15px; margin:44px 0 4px }
.pg-sample-gauge .lede, .pg-sample-gauge .note { color:var(--muted); font-size:12.5px; line-height:1.7; margin:0 0 14px }
.pg-sample-gauge .card { border:1px solid var(--line); border-radius:10px; padding:20px 16px }
.pg-sample-gauge .roots { display:flex; flex-wrap:wrap; gap:10px; justify-content:space-between }
.pg-sample-gauge .root { width:138px; text-align:center }
.pg-sample-gauge .ringwrap { position:relative; margin:0 auto }
.pg-sample-gauge .ringwrap svg { display:block }
.pg-sample-gauge .cnum { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center }
.pg-sample-gauge .cnum .num { font-variant-numeric:tabular-nums; font-weight:700 }
.pg-sample-gauge .cnum .unit { color:var(--muted); font-size:10.5px; line-height:1.2 }
.pg-sample-gauge .roots .num { font-size:19px }
.pg-sample-gauge .rname { margin-top:8px; font-size:12.5px }
.pg-sample-gauge .rshare { color:var(--muted); font-size:11.5px }
.pg-sample-gauge .missmark { display:inline-block; width:9px; height:9px; margin-right:4px;
    background:repeating-linear-gradient(45deg, var(--hatch) 0 2px, transparent 2px, transparent 4px);
    border:1px solid var(--hatch); vertical-align:-1px }
.pg-sample-gauge .bigwrap { width:220px; margin:6px auto 0 }
.pg-sample-gauge .bigwrap .num { font-size:36px }
.pg-sample-gauge .bigcap { max-width:560px; margin:14px auto 0; text-align:center; font-size:12.5px; line-height:1.8 }
.pg-sample-gauge .arc { transition:stroke-dasharray .9s ease-out }
@media (prefers-reduced-motion: reduce) {
  .pg-sample-gauge .arc { transition:none }
}
</style>

<div class="pg pg-sample-gauge">
<div class="col">
  <h1>Round gauges for shares — and for what is unknown</h1>
  <p class="lede">A sample of fictional bicycle parts, by weight in grams.
  The small rings show each group's share; the big ring shows how much of the whole has actually been weighed.
  The unweighed part stays on the ring as red hatching, and is never counted in a total.</p>

  <h2>1. Each group's share</h2>
  <p class="note">The arc is the share; the number in the centre is the weighed weight. Digits are monospace and roll into place.
  Shares are taken within the weighed total, so the four rings add up to 100%.</p>
  <div class="card"><div class="roots" id="gaugeRoots"></div></div>

  <h2>2. How much is actually weighed</h2>
  <p class="note">One big ring: the weighed part of the whole (design values) as an ink arc, the part not yet weighed as red hatching.
  The ring not closing is itself the display of "unknown".</p>
  <div class="card">
    <div class="ringwrap bigwrap" id="gaugeBig"></div>
    <p class="bigcap" id="gaugeBigCap"></p>
  </div>

  <p class="note" style="margin-top:26px">The grammar's promise is never to turn "unknown" into "absent".
  Unweighed parts stay out of every weight total, and stay visible on the ring as hatching.</p>
</div>
</div>

<PageScript src="/page-js/sample-gauge.js" />
