---
title: "ohgi — photo BOM (prototype)"
next:
  text: 'Top — README'
  link: '/'
---

<style>
.pg-demo-photo.en { font-family: "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif; margin: 24px; color: #151516; background: #fff; }
.pg-demo-photo.en h1 { font-size: 20px; }
.pg-demo-photo.en h2 { font-size: 16px; margin-top: 36px; }
.pg-demo-photo.en .note { color: #55555c; font-size: 13px; max-width: 44em; }
.pg-demo-photo.en a { color: #151516; }
.pg-demo-photo.en .st-lockup {display:flex;align-items:center;gap:16px;color:#151516;text-decoration:none;margin:0 0 22px}
.pg-demo-photo.en .st-lockup .mark {flex:none;color:#151516}
.pg-demo-photo.en .st-lockup .mark svg {height:52px;width:auto;display:block}
.pg-demo-photo.en .st-lockup .wordcol {display:flex;flex-direction:column;gap:2px}
.pg-demo-photo.en .st-lockup .word {font-weight:700;font-size:15px;letter-spacing:.06em;white-space:nowrap}
.pg-demo-photo.en .st-lockup .tagline {color:#55555c;font-size:13px}
.pg-demo-photo.en .st-lockup .cursor {animation:stblink 1.1s steps(1) infinite}
@keyframes stblink {50%{opacity:0}}
@media (prefers-reduced-motion:reduce) {.pg-demo-photo.en .st-lockup .cursor {animation:none}}
@media (max-width:560px) {.pg-demo-photo.en .st-lockup .mark svg {height:44px}}
.pg-demo-photo.en .st-themerow {display:flex;margin:0 0 4px}
.pg-demo-photo.en .st-themebtn {margin-left:auto;background:none;border:0;padding:10px 8px;min-height:36px;color:#55555c;cursor:pointer;display:inline-flex;align-items:center}
.pg-demo-photo.en .st-themebtn:hover {color:#151516}
.pg-demo-photo.en .st-themebtn svg {width:15px;height:15px;display:block}
html[data-sttheme="dark"] {--color-fg:#e8e8ea;--color-fg3:#9a9aa0}
html[data-sttheme="dark"] .pg-demo-photo.en {background:#151516;color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo.en p, html[data-sttheme="dark"] .pg-demo-photo.en li {color:#d8d8dc}
html[data-sttheme="dark"] .pg-demo-photo.en a {color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo.en .st-themebtn {color:#b9b9be}
html[data-sttheme="dark"] .pg-demo-photo.en .st-themebtn:hover {color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo.en img {border-color:#333336}
html[data-sttheme="dark"] .pg-demo-photo.en pre {border:1px solid #333336}
html[data-sttheme="dark"] .pg-demo-photo.en .st-lockup {color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo.en .st-lockup .mark {color:#e8e8ea}
html[data-sttheme="dark"] .pg-demo-photo.en .st-lockup .tagline {color:#9a9aa0}
html[data-sttheme="dark"] .pg-demo-photo.en pre {background:#1d1d1f;color:#e8e8ea}
</style>

<div class="pg pg-demo-photo.en">
<div class="st-themerow"><button type="button" class="st-themebtn" id="stThemeBtn" hidden aria-pressed="false" aria-label="Switch theme" title="Switch theme"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg></button></div>
<h1>ohgi — photo BOM</h1>
<p class="note">Each node carries img / href / note. Click a thumbnail in the breakdown, or the centre photo, to open the quick view (the photo is framed whole, never cropped). The fan’s centre shows the focused part’s photo.</p>

<h2>Fan</h2>
<div id="fan"></div>

<h2>Icicle</h2>
<div id="icicle"></div>

<p class="note">Photos are licensed images with credits — see demo-img/CREDITS.md.</p>
<p class="note">keifu family · the whole at a glance — for drilling in, see <a href="https://github.com/taisukey/holon">holon</a>; for multi-parent lineage, see <a href="https://github.com/taisukey/keifu">keifu</a>.</p>
</div>

<PageScript src="/page-js/demo-photo.en.js" :deps="['/ohgi.js', '/ohgi.en.js']" />
