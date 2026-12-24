---
title: "ohgi — meetings and API usage (fictional sample)"
---

<style>
.pg-sample-meeting.en * { box-sizing: border-box; }
:root {color-scheme:light dark;
    --ink:light-dark(#151516,#f7f7f8);--paper:light-dark(#f7f7f8,#151516);
    --line:light-dark(#e8e8ea,#333338);--muted:light-dark(#6d6d72,#a1a1a6)}
.pg-sample-meeting.en {margin:0;background:var(--paper);color:var(--ink);
    font-family:system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;
    line-height:1.7;-webkit-font-smoothing:antialiased}
.pg-sample-meeting.en .col {max-width:760px;margin:0 auto;padding:24px 16px 56px}
.pg-sample-meeting.en h1 {font-size:20px;margin:0 0 6px}
.pg-sample-meeting.en h2 {font-size:16px;margin:28px 0 4px}
.pg-sample-meeting.en .lede, .pg-sample-meeting.en .note {color:var(--muted);font-size:13px;line-height:1.7;margin:0 0 14px}
.pg-sample-meeting.en .chart {border:1px solid var(--line);border-radius:8px;padding:12px}
.pg-sample-meeting.en a {color:var(--ink)}
.pg-sample-meeting.en .lockup {display:flex;align-items:center;gap:16px}
.pg-sample-meeting.en .lockup .mark {flex:none;color:var(--color-fg,#151516)}
.pg-sample-meeting.en .lockup .mark svg {height:40px;width:auto;display:block}
.pg-sample-meeting.en .lockup .word {font-weight:700;font-size:15px;letter-spacing:.06em;white-space:nowrap}
.pg-sample-meeting.en .lockup .cursor {animation:kfblink 1.1s steps(1) infinite}
@keyframes kfblink {50%{opacity:0}}
.pg-sample-meeting.en .lockup .typed {color:var(--color-fg3,#8a8a90);font-weight:400}
@media (prefers-reduced-motion: reduce) {.pg-sample-meeting.en .lockup .cursor {animation:none}}
.pg-sample-meeting.en .sg-head {margin:0 0 26px}
.pg-sample-meeting.en .lockup .mark {color:var(--ink)}
.pg-sample-meeting.en .lockup .typed {color:var(--muted)}
.pg-sample-meeting.en footer.st-foot {font-size:13px;line-height:22px}
.pg-sample-meeting.en footer.st-foot .ficons {display:inline-flex;align-items:center}
.pg-sample-meeting.en footer.st-foot .ficons a {color:inherit;opacity:.6;line-height:0;margin-right:15px}
.pg-sample-meeting.en footer.st-foot .ficons a:last-child {margin-right:0}
.pg-sample-meeting.en footer.st-foot .ficons a:hover {opacity:1;background:none}
.pg-sample-meeting.en footer.st-foot .ficons svg {width:17px;height:17px;display:block}
.pg-sample-meeting.en footer.st-foot .frow {display:flex;align-items:center;margin-top:9px}
.pg-sample-meeting.en footer.st-foot .frow:first-child {margin-top:56px}
.pg-sample-meeting.en footer.st-foot .frow .mark {flex:none;color:inherit;margin-right:12px}
.pg-sample-meeting.en footer.st-foot .frow .mark svg {height:26px;width:auto;display:block}
.pg-sample-meeting.en footer.st-foot .ckglyph {flex:none;margin-right:12px;display:inline-flex;opacity:.6}
.pg-sample-meeting.en footer.st-foot .ckglyph svg {width:17px;height:17px;display:block}
.pg-sample-meeting.en footer.st-foot .muted {opacity:.65}
@media (max-width:560px) {.pg-sample-meeting.en .lockup .word {white-space:normal}
.pg-sample-meeting.en .lockup {align-items:flex-start}}
.pg-sample-meeting.en .st-themerow {display:flex;margin:0 0 4px}
.pg-sample-meeting.en .st-themebtn {margin-left:auto;background:none;border:0;padding:10px 8px;min-height:36px;color:#55555c;cursor:pointer;display:inline-flex;align-items:center}
.pg-sample-meeting.en .st-themebtn:hover {color:#151516}
.pg-sample-meeting.en .st-themebtn svg {width:15px;height:15px;display:block}
html[data-sttheme="dark"] {--color-fg:#e8e8ea;--color-fg3:#9a9aa0}
html[data-sttheme="dark"] .pg-sample-meeting.en {background:#151516;color:#e8e8ea}
html[data-sttheme="dark"] .pg-sample-meeting.en p, html[data-sttheme="dark"] .pg-sample-meeting.en li {color:#d8d8dc}
html[data-sttheme="dark"] .pg-sample-meeting.en a {color:#e8e8ea}
html[data-sttheme="dark"] .pg-sample-meeting.en .st-themebtn {color:#b9b9be}
html[data-sttheme="dark"] .pg-sample-meeting.en .st-themebtn:hover {color:#e8e8ea}
html[data-sttheme="dark"] .pg-sample-meeting.en img {border-color:#333336}
html[data-sttheme="dark"] .pg-sample-meeting.en pre {border:1px solid #333336}
</style>

<div class="pg pg-sample-meeting.en">
<div class="col"><div class="sg-head">
<div class="st-themerow"><button type="button" class="st-themebtn" id="stThemeBtn" hidden aria-pressed="false" aria-label="Switch theme" title="Switch theme"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg></button></div></div>
  <h1>Meetings and API usage</h1>
  <p class="lede">A fictional sample; no real data.
  The ohgi fan shows not only part composition but any
  "who, on what, how much" share. <a href="sample-meeting.html">日本語</a></p>

  <h2>1. Speaking time — agenda &rarr; speaker (seconds)</h2>
  <p class="note">Product meeting No. 2, 60 minutes. Who spoke, on which
  agenda item, for how long. A missing transcript stays as a hatched
  "unknown" instead of vanishing.</p>
  <div class="chart" id="meeting"></div>

  <h2>2. API usage — service &rarr; endpoint (calls)</h2>
  <p class="note">One month of calls. Which entrance carries the volume
  is visible at a glance. An unmeasured entrance stays "unknown".</p>
  <div class="chart" id="api"></div>

  <h2>3. Time share — month &rarr; week &rarr; meeting (minutes)</h2>
  <p class="note">Where meeting time sits. A week with no record is
  "unknown", not zero. Separating zero from unmeasured is the job of
  the missing-value grammar.</p>
  <div class="chart" id="period"></div>
  <p class="note" style="margin-top:40px">The same meeting data, through sibling tools:
  <a href="https://taisukey.github.io/holon/sample-meeting.en.html" target="_blank" rel="noreferrer">holon (dive in and inspect)</a> /
  <a href="https://taisukey.github.io/keifu-tui/sample-meeting.en.html" target="_blank" rel="noreferrer">keifu-tui (walk it in the terminal)</a> /
  <a href="https://taisukey.github.io/chatmap/sample-quote-drawer.en.html" target="_blank" rel="noreferrer">chatmap (trace the provenance)</a></p>
</div>
</div>

<PageScript src="/page-js/sample-meeting.en.js" :deps="['/ohgi.js', '/ohgi.en.js']" />
