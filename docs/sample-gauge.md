---
title: "ohgi — 計器の見本（試作）"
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
  <h1>丸い計器で、取り分と「分からない」を見る</h1>
  <p class="lede">架空の自転車部品の重さ（グラム）の見本です。
  上の小さい輪は、部品のまとまりごとの取り分。下の大きい輪は、全体のうち実際に量れている割合です。
  量れていない分は赤い縞のまま輪に残し、合計には入れません。</p>

  <h2>1. まとまりごとの取り分</h2>
  <p class="note">弧の長さが取り分、真ん中の数字が量れている重さです。数字は等幅で、転がって着地します。
  取り分は「量れている分の中での割合」で、4つの輪で100%になります。</p>
  <div class="card"><div class="roots" id="gaugeRoots"></div></div>

  <h2>2. 量れている割合</h2>
  <p class="note">大きい輪1つで、全体（設計値）に対して量れている分を墨の弧で、まだ量れていない分を赤い縞で示します。
  輪が閉じていない事そのものが「分からない」の表示です。</p>
  <div class="card">
    <div class="ringwrap bigwrap" id="gaugeBig"></div>
    <p class="bigcap" id="gaugeBigCap"></p>
  </div>

  <p class="note" style="margin-top:26px">分からない物を「無いこと」にしないのが、この文法の約束です。
  未計量の部品は重さの合計から外し、輪の上には縞として残します。</p>
</div>
</div>

<PageScript src="/page-js/sample-gauge.js" />
