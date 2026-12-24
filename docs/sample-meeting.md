---
title: "ohgi — 会議と API 利用の見本（架空サンプル）"
---

<style>
.pg-sample-meeting * { box-sizing: border-box; }
:root {color-scheme:light dark;
    --ink:light-dark(#151516,#f7f7f8);--paper:light-dark(#f7f7f8,#151516);
    --line:light-dark(#e8e8ea,#333338);--muted:light-dark(#6d6d72,#a1a1a6)}
.pg-sample-meeting {margin:0;background:var(--paper);color:var(--ink);
    font-family:system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;
    line-height:1.7;-webkit-font-smoothing:antialiased}
.pg-sample-meeting .col {max-width:760px;margin:0 auto;padding:24px 16px 56px}
.pg-sample-meeting h1 {font-size:20px;margin:0 0 6px}
.pg-sample-meeting h2 {font-size:16px;margin:28px 0 4px}
.pg-sample-meeting .lede, .pg-sample-meeting .note {color:var(--muted);font-size:13px;line-height:1.7;margin:0 0 14px}
.pg-sample-meeting .chart {border:1px solid var(--line);border-radius:8px;padding:12px}
.pg-sample-meeting a {color:var(--ink)}
.pg-sample-meeting .lockup {display:flex;align-items:center;gap:16px}
.pg-sample-meeting .lockup .mark {flex:none;color:var(--color-fg,#151516)}
.pg-sample-meeting .lockup .mark svg {height:40px;width:auto;display:block}
.pg-sample-meeting .lockup .word {font-weight:700;font-size:15px;letter-spacing:.06em;white-space:nowrap}
.pg-sample-meeting .lockup .cursor {animation:kfblink 1.1s steps(1) infinite}
@keyframes kfblink {50%{opacity:0}}
.pg-sample-meeting .lockup .typed {color:var(--color-fg3,#8a8a90);font-weight:400}
@media (prefers-reduced-motion: reduce) {.pg-sample-meeting .lockup .cursor {animation:none}}
.pg-sample-meeting .sg-head {margin:0 0 26px}
.pg-sample-meeting .lockup .mark {color:var(--ink)}
.pg-sample-meeting .lockup .typed {color:var(--muted)}
.pg-sample-meeting footer.st-foot {font-size:13px;line-height:22px}
.pg-sample-meeting footer.st-foot .ficons {display:inline-flex;align-items:center}
.pg-sample-meeting footer.st-foot .ficons a {color:inherit;opacity:.6;line-height:0;margin-right:15px}
.pg-sample-meeting footer.st-foot .ficons a:last-child {margin-right:0}
.pg-sample-meeting footer.st-foot .ficons a:hover {opacity:1;background:none}
.pg-sample-meeting footer.st-foot .ficons svg {width:17px;height:17px;display:block}
.pg-sample-meeting footer.st-foot .frow {display:flex;align-items:center;margin-top:9px}
.pg-sample-meeting footer.st-foot .frow:first-child {margin-top:56px}
.pg-sample-meeting footer.st-foot .frow .mark {flex:none;color:inherit;margin-right:12px}
.pg-sample-meeting footer.st-foot .frow .mark svg {height:26px;width:auto;display:block}
.pg-sample-meeting footer.st-foot .ckglyph {flex:none;margin-right:12px;display:inline-flex;opacity:.6}
.pg-sample-meeting footer.st-foot .ckglyph svg {width:17px;height:17px;display:block}
.pg-sample-meeting footer.st-foot .muted {opacity:.65}
@media (max-width:560px) {.pg-sample-meeting .lockup .word {white-space:normal}
.pg-sample-meeting .lockup {align-items:flex-start}}
.pg-sample-meeting .st-themerow {display:flex;margin:0 0 4px}
.pg-sample-meeting .st-themebtn {margin-left:auto;background:none;border:0;padding:10px 8px;min-height:36px;color:#55555c;cursor:pointer;display:inline-flex;align-items:center}
.pg-sample-meeting .st-themebtn:hover {color:#151516}
.pg-sample-meeting .st-themebtn svg {width:15px;height:15px;display:block}
html[data-sttheme="dark"] {--color-fg:#e8e8ea;--color-fg3:#9a9aa0}
html[data-sttheme="dark"] .pg-sample-meeting {background:#151516;color:#e8e8ea}
html[data-sttheme="dark"] .pg-sample-meeting p, html[data-sttheme="dark"] .pg-sample-meeting li {color:#d8d8dc}
html[data-sttheme="dark"] .pg-sample-meeting a {color:#e8e8ea}
html[data-sttheme="dark"] .pg-sample-meeting .st-themebtn {color:#b9b9be}
html[data-sttheme="dark"] .pg-sample-meeting .st-themebtn:hover {color:#e8e8ea}
html[data-sttheme="dark"] .pg-sample-meeting img {border-color:#333336}
html[data-sttheme="dark"] .pg-sample-meeting pre {border:1px solid #333336}
</style>

<div class="pg pg-sample-meeting">
<div class="col"><div class="sg-head">
<div class="st-themerow"><button type="button" class="st-themebtn" id="stThemeBtn" hidden aria-pressed="false" aria-label="テーマを切り替える" title="テーマを切り替える"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg></button></div></div>
  <h1>会議と API 利用の見本</h1>
  <p class="lede">架空サンプルです。実データは入っていません。
  ohgi の扇は、部品の構成比だけでなく「誰が・何に・どれだけ」の占有にも使えます。
  <a href="sample-meeting.en.html">English</a></p>

  <h2>1. 会議の発話量 — 議題 → 話者（秒）</h2>
  <p class="note">第2回 製品会議、60分。議題ごとに、誰がどれだけ話したか。
  文字起こしが欠けた部分は消さず、斜線の「不明」として残します。</p>
  <div class="chart" id="meeting"></div>

  <h2>2. API 利用の内訳 — サービス → エンドポイント（呼び出し回数）</h2>
  <p class="note">1か月分の呼び出し。どの入口が量を占めているか、ひと目で分かります。
  計測が始まっていない入口は「不明」のまま置きます。</p>
  <div class="chart" id="api"></div>

  <h2>3. 期間の占有 — 月 → 週 → 会議（分）</h2>
  <p class="note">会議時間の置き場所。記録の無い週は、ゼロではなく「不明」です。
  ゼロと未計測を分けるのが、欠けの文法の仕事です。</p>
  <div class="chart" id="period"></div>
  <p class="note" style="margin-top:40px">同じ会議データを、兄弟の道具でも見られます。
  <a href="https://taisukey.github.io/holon/sample-meeting.html" target="_blank" rel="noreferrer">holon（潜って調べる）</a>／
  <a href="https://taisukey.github.io/keifu-tui/sample-meeting.html" target="_blank" rel="noreferrer">keifu-tui（端末で辿る）</a>／
  <a href="https://taisukey.github.io/chatmap/sample-quote-drawer.html" target="_blank" rel="noreferrer">chatmap（来歴を辿る）</a></p>
</div>
</div>

<PageScript src="/page-js/sample-meeting.js" :deps="['/ohgi.js']" />
