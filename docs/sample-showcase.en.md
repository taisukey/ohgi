---
title: "ohgi — subjects that suit the fan"
---

<style>
.pg-sample-showcase.en * { box-sizing: border-box; }
:root {color-scheme:light dark;
    --ink:light-dark(#151516,#f7f7f8);--paper:light-dark(#f7f7f8,#151516);
    --line:light-dark(#e8e8ea,#333338);--muted:light-dark(#6d6d72,#a1a1a6)}
.pg-sample-showcase.en {margin:0;background:var(--paper);color:var(--ink);
    font-family:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,Consolas,"Hiragino Kaku Gothic ProN",monospace;
    font-size:13px;line-height:22px;-webkit-font-smoothing:antialiased}
.pg-sample-showcase.en .col {max-width:920px;margin:0 auto;padding:40px 20px 56px}
.pg-sample-showcase.en h1 {font-size:21px;margin:0 0 6px}
.pg-sample-showcase.en h2 {font-size:15px;margin:44px 0 4px}
.pg-sample-showcase.en .lede, .pg-sample-showcase.en .note {color:var(--muted);font-size:12.5px;line-height:1.7;margin:0 0 14px}
.pg-sample-showcase.en .card {border:1px solid var(--line);border-radius:10px;padding:16px}
.pg-sample-showcase.en .photo {width:100%;height:300px;object-fit:cover;border-radius:8px;display:block;margin-bottom:12px}
.pg-sample-showcase.en .swatches {display:flex;gap:6px;margin:8px 0 0}
.pg-sample-showcase.en .sw {width:22px;height:22px;border-radius:50%;border:1px solid var(--line)}
</style>

<div class="pg pg-sample-showcase.en">
<div class="col">
  <h1>Subjects that suit the fan live outside parts, too</h1>
  <PairLink />
  <p class="lede">All data is fictional; the photos are generated images.
  The fan shines when there is a whole and the shares are real:
  weight, price, cost — any measurable share opens into a fan.</p>

  <h2>1. Camping kit — weight (grams)</h2>
  <p class="note">In the ultralight world, every gram needs a visible place.
  Shelter and sleep are half of it — visible at a glance.</p>
  <div class="card">
    <img class="photo" src="./public/demo-img/showcase/camp.jpg" alt="Camping kit laid out flat">
    <div id="camp"></div>
    <div class="swatches" id="camp-sw"></div>
  </div>

  <h2>2. Camera kit — price (yen)</h2>
  <p class="note">Lenses over body — the photographer's wallet, as it is.
  The fan also shows where the next lens would sit before you buy it.</p>
  <div class="card">
    <img class="photo" src="./public/demo-img/showcase/camera.jpg" alt="Camera kit laid out flat">
    <div id="camera"></div>
    <div class="swatches" id="camera-sw"></div>
  </div>

  <h2>3. One cup of coffee — cost (yen)</h2>
  <p class="note">The smaller the whole, the more honest the fan. Beans are 60%; water and power are a few yen.
  Pricing talks can start from this picture.</p>
  <div class="card">
    <img class="photo" src="./public/demo-img/showcase/coffee.jpg" alt="Coffee brewing tools">
    <div id="coffee"></div>
    <div class="swatches" id="coffee-sw"></div>
  </div>
</div>
</div>

<PageScript src="/page-js/sample-showcase.en.js" :deps="['/ohgi.js', '/ohgi.en.js']" />
