---
title: "ohgi — 写真つき BOM 試作"
next:
  text: '日本語 README'
  link: '/README.ja'
---

<style>
.pg-demo-photo { font-family: "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif; margin: 24px; color: #151516; background: #fff; }
.pg-demo-photo h1 { font-size: 20px; }
.pg-demo-photo h2 { font-size: 16px; margin-top: 36px; }
.pg-demo-photo .note { color: #55555c; font-size: 13px; max-width: 44em; }
.pg-demo-photo a { color: #151516; }
.pg-demo-photo .st-lockup {display:flex;align-items:center;gap:16px;color:#151516;text-decoration:none;margin:0 0 22px}
.pg-demo-photo .st-lockup .mark {flex:none;color:#151516}
.pg-demo-photo .st-lockup .mark svg {height:52px;width:auto;display:block}
.pg-demo-photo .st-lockup .wordcol {display:flex;flex-direction:column;gap:2px}
.pg-demo-photo .st-lockup .word {font-weight:700;font-size:15px;letter-spacing:.06em;white-space:nowrap}
.pg-demo-photo .st-lockup .tagline {color:#55555c;font-size:13px}
.pg-demo-photo .st-lockup .cursor {animation:stblink 1.1s steps(1) infinite}
@keyframes stblink {50%{opacity:0}}
@media (prefers-reduced-motion:reduce) {.pg-demo-photo .st-lockup .cursor {animation:none}}
@media (max-width:560px) {.pg-demo-photo .st-lockup .mark svg {height:44px}}
.pg-demo-photo .st-themerow {display:flex;margin:0 0 4px}
.pg-demo-photo .st-themebtn {margin-left:auto;background:none;border:0;padding:10px 8px;min-height:36px;color:#55555c;cursor:pointer;display:inline-flex;align-items:center}
.pg-demo-photo .st-themebtn:hover {color:#151516}
.pg-demo-photo .st-themebtn svg {width:15px;height:15px;display:block}
html[data-sttheme="dark"] {--color-fg:#e8e8ea;--color-fg3:#9a9aa0}
html[data-sttheme="dark"] .pg-demo-photo {background:#151516;color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo p, html[data-sttheme="dark"] .pg-demo-photo li {color:#d8d8dc}
html[data-sttheme="dark"] .pg-demo-photo a {color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo .st-themebtn {color:#b9b9be}
html[data-sttheme="dark"] .pg-demo-photo .st-themebtn:hover {color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo img {border-color:#333336}
html[data-sttheme="dark"] .pg-demo-photo pre {border:1px solid #333336}
html[data-sttheme="dark"] .pg-demo-photo .st-lockup {color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo .st-lockup .mark {color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo .st-lockup .tagline {color:#9a9aa0}
html[data-sttheme="dark"] .pg-demo-photo pre {background:#1d1d1f;color:#e8e8ea}
</style>

<div class="pg pg-demo-photo">
<div class="st-themerow"><button type="button" class="st-themebtn" id="stThemeBtn" hidden aria-pressed="false" aria-label="テーマを切り替える" title="テーマを切り替える"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg></button></div>
<h1>ohgi — 写真つき BOM 試作</h1>
<p class="note">各ノードに img / href / note を持たせた試作。凡例の行のサムネイル、または中心の写真を押すと「すぐ見る」が開きます（写真は枠に全体が収まる形、切り取りなし）。扇の中心にはフォーカス中の部品の写真が出ます。</p>

<h2>扇（fan）</h2>
<div id="fan"></div>

<h2>帯（icicle）</h2>
<div id="icicle"></div>

<p class="note">写真は出典つきのライセンス画像です。出典は demo-img/CREDITS.md をご覧ください。</p>
<p class="note">keifu 一家 · 全体を一瞥 — 潜って調べるのは <a href="https://github.com/taisukey/holon">holon</a>、複数の親を持つ系譜は <a href="https://github.com/taisukey/keifu">keifu</a> の席です。</p>
</div>

<PageScript src="/page-js/demo-photo.js" :deps="['/ohgi.js']" />
