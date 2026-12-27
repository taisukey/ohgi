---
title: "ohgi"
next:
  text: 'Top — README'
  link: '/'
---

<style>
.pg-example-bicycle-en {background:#f7f7f8;font-family:"Hiragino Sans","Noto Sans JP",sans-serif;margin:0;color:#151516}
.pg-example-bicycle-en #stage {max-width:880px;margin:0 auto;padding:28px 20px 48px}
.pg-example-bicycle-en .st-themerow {display:flex;margin:0 0 4px}
.pg-example-bicycle-en .st-themebtn {margin-left:auto;background:none;border:0;padding:10px 8px;min-height:36px;color:#55555c;cursor:pointer;display:inline-flex;align-items:center}
.pg-example-bicycle-en .st-themebtn:hover {color:#151516}
.pg-example-bicycle-en .st-themebtn svg {width:15px;height:15px;display:block}
html[data-sttheme="dark"] {--color-fg:#e8e8ea;--color-fg3:#9a9aa0}
html[data-sttheme="dark"] .pg-example-bicycle-en {background:#151516;color:#e8e8ea}
html[data-sttheme="dark"] .pg-example-bicycle-en p, html[data-sttheme="dark"] .pg-example-bicycle-en li {color:#d8d8dc}
html[data-sttheme="dark"] .pg-example-bicycle-en a {color:#e8e8ea}
html[data-sttheme="dark"] .pg-example-bicycle-en .st-themebtn {color:#b9b9be}
html[data-sttheme="dark"] .pg-example-bicycle-en .st-themebtn:hover {color:#e8e8ea}
html[data-sttheme="dark"] .pg-example-bicycle-en img {border-color:#333336}
html[data-sttheme="dark"] .pg-example-bicycle-en pre {border:1px solid #333336}
</style>

<div class="pg pg-example-bicycle-en">
<div class="st-themerow"><button type="button" class="st-themebtn" id="stThemeBtn" hidden aria-pressed="false" aria-label="Switch theme" title="Switch theme"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg></button></div>
<div id="stage"></div>
</div>

<PageScript src="/page-js/example-bicycle.en.js" :deps="['/ohgi.js', '/ohgi.en.js']" />
