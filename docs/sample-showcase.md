---
title: "ohgi — 扇に合う題材（試作）"
---

<style>
.pg-sample-showcase * { box-sizing: border-box; }
:root {color-scheme:light dark;
    --ink:light-dark(#151516,#f7f7f8);--paper:light-dark(#f7f7f8,#151516);
    --line:light-dark(#e8e8ea,#333338);--muted:light-dark(#6d6d72,#a1a1a6)}
.pg-sample-showcase {margin:0;background:var(--paper);color:var(--ink);
    font-family:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,Consolas,"Hiragino Kaku Gothic ProN",monospace;
    font-size:13px;line-height:22px;-webkit-font-smoothing:antialiased}
.pg-sample-showcase .col {max-width:920px;margin:0 auto;padding:40px 20px 56px}
.pg-sample-showcase h1 {font-size:21px;margin:0 0 6px}
.pg-sample-showcase h2 {font-size:15px;margin:44px 0 4px}
.pg-sample-showcase .lede, .pg-sample-showcase .note {color:var(--muted);font-size:12.5px;line-height:1.7;margin:0 0 14px}
.pg-sample-showcase .card {border:1px solid var(--line);border-radius:10px;padding:16px}
.pg-sample-showcase .photo {width:100%;height:300px;object-fit:cover;border-radius:8px;display:block;margin-bottom:12px}
.pg-sample-showcase .swatches {display:flex;gap:6px;margin:8px 0 0}
.pg-sample-showcase .sw {width:22px;height:22px;border-radius:50%;border:1px solid var(--line)}
</style>

<div class="pg pg-sample-showcase">
<div class="col">
  <h1>扇に合う題材は、部品の外にもある</h1>
  <PairLink />
  <p class="lede">題材は全部架空、写真は生成画像です。
  扇が映えるのは「全体があって、部分の割合が本物」のデータです。
  重さ・値段・原価——測れる割合なら、扇に開けます。</p>

  <h2>1. キャンプ道具一式 — 重さ（グラム）</h2>
  <p class="note">軽量化の世界では、1グラムの居場所が全部見える事が大事です。
  幕と寝具で全体の半分、という現実がひと目で分かります。</p>
  <div class="card">
    <img class="photo" src="./public/demo-img/showcase/camp.jpg" alt="キャンプ道具一式">
    <div id="camp"></div>
    <div class="swatches" id="camp-sw"></div>
  </div>

  <h2>2. カメラ機材一式 — 値段（円）</h2>
  <p class="note">ボディよりレンズ、という写真家の財布の現実です。
  「次に買う一本」が全体のどこを占めるかも、扇なら先に分かります。</p>
  <div class="card">
    <img class="photo" src="./public/demo-img/showcase/camera.jpg" alt="カメラ機材一式">
    <div id="camera"></div>
    <div class="swatches" id="camera-sw"></div>
  </div>

  <h2>3. コーヒー1杯 — 原価（円）</h2>
  <p class="note">小さな全体ほど、扇は正直です。豆が6割、水と光熱は数円。
  値付けの相談は、まずこの絵から始められます。</p>
  <div class="card">
    <img class="photo" src="./public/demo-img/showcase/coffee.jpg" alt="コーヒー抽出の道具">
    <div id="coffee"></div>
    <div class="swatches" id="coffee-sw"></div>
  </div>
</div>
</div>

<PageScript src="/page-js/sample-showcase.js" :deps="['/ohgi.js']" />
