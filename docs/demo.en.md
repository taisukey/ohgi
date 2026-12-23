---
title: "ohgi — demo"
---

<style>
.pg-demo.en * { box-sizing: border-box; }
.pg-demo.en { margin: 0; background: #f7f7f8; color: #151516;
         font-family: system-ui, -apple-system, "Hiragino Sans", sans-serif; }
.pg-demo.en .col { max-width: 880px; margin: 0 auto; padding: 28px 20px 48px; }
.pg-demo.en h1 { font-size: 22px; margin: 0 0 6px; }
.pg-demo.en h2 { font-size: 16px; margin: 36px 0 4px; }
.pg-demo.en .lede { color: #55555c; font-size: 13.5px; margin: 0 0 18px; line-height: 1.6; }
.pg-demo.en .note { color: #55555c; font-size: 12.5px; line-height: 1.7; }
:root {color-scheme:light dark;
    --ink:light-dark(#151516,#f7f7f8);--paper:light-dark(#f7f7f8,#151516);
    --line:light-dark(#e8e8ea,#333338);--muted:light-dark(#6d6d72,#a1a1a6)}
.pg-demo.en {background:var(--paper);color:var(--ink);
    font-family:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,"Cascadia Mono",Consolas,"Liberation Mono","Hiragino Kaku Gothic ProN",monospace;
    font-size:13px;line-height:22px;-webkit-font-smoothing:antialiased}
.pg-demo.en .col {max-width:640px;margin:0;padding:40px}
.pg-demo.en .st-lockup {display:flex;align-items:center;gap:16px;color:var(--ink);text-decoration:none}
.pg-demo.en .st-lockup .mark {flex:none;color:var(--ink)}
.pg-demo.en .st-lockup .mark svg {height:52px;width:auto;display:block}
.pg-demo.en .st-lockup .wordcol {display:flex;flex-direction:column;gap:2px}
.pg-demo.en .st-lockup .word {font-weight:700;font-size:15px;letter-spacing:.06em;white-space:nowrap}
.pg-demo.en .st-lockup .tagline {color:var(--muted);font-size:13px}
.pg-demo.en .st-lockup .cursor {animation:stblink 1.1s steps(1) infinite}
@keyframes stblink {50%{opacity:0}}
@media (prefers-reduced-motion:reduce) {.pg-demo.en .st-lockup .cursor {animation:none}}
.pg-demo.en .st-practice {margin:14px 0 0;color:var(--muted)}
.pg-demo.en .st-themerow {display:flex;margin:26px 0 4px}
.pg-demo.en .st-themebtn {margin-left:auto;background:none;border:0;padding:10px 8px;min-height:36px;
    color:var(--muted);cursor:pointer;display:inline-flex;align-items:center}
.pg-demo.en .st-themebtn:hover {color:var(--ink)}
.pg-demo.en .st-themebtn svg {width:15px;height:15px;display:block}
@media (max-width:560px) {.pg-demo.en .st-lockup .mark svg {height:44px}}
@media (max-width:520px) {.pg-demo.en .col {padding:24px 20px}}
.pg-demo.en .col {max-width:880px}
.pg-demo.en h1 {font-size:15px;margin:18px 0 6px}
.pg-demo.en h2 {font-size:13px;margin:36px 0 4px}
.pg-demo.en .lede, .pg-demo.en .note {color:var(--muted);font-size:13px;line-height:22px}
.pg-demo.en a {color:var(--ink)}
.pg-demo.en footer .ficons {display:inline-flex;align-items:center}
.pg-demo.en footer .ficons a {color:var(--muted);line-height:0;margin-right:15px}
.pg-demo.en footer .ficons a:last-child {margin-right:0}
.pg-demo.en footer .ficons a:hover {color:var(--ink);background:none}
.pg-demo.en footer .ficons svg {width:17px;height:17px;display:block}
.pg-demo.en footer .frow {display:flex;align-items:center;margin-top:9px}
.pg-demo.en footer .frow:first-child {margin-top:72px}
.pg-demo.en footer .frow .mark {flex:none;color:var(--ink);margin-right:12px}
.pg-demo.en footer .frow .mark svg {height:26px;width:auto;display:block}
.pg-demo.en footer .muted {color:var(--muted)}
.pg-demo.en footer .cknote {font-size:11px;line-height:16px}
.pg-demo.en footer .ckglyph {line-height:0;color:var(--muted);flex:none;margin-right:5px}
.pg-demo.en footer .ckglyph svg {width:11px;height:11px;display:block}
</style>

<div class="pg pg-demo.en">
<div class="col">
<header>
  
  <p class="st-practice">INDEPENDENT PRACTICE — ENGINEERING / LANGUAGE / SOFTWARE</p>
  <div class="st-themerow"><button type="button" class="st-themebtn" id="stThemeBtn" hidden aria-pressed="false" aria-label="Switch theme" title="Switch theme"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg></button></div>
</header>

  <h1>ohgi <span style="color:#55555c;font-size:14px;">— pass it a tree, it opens as a fan</span></h1>
<PairLink />
  <p class="lede">keifu family · the whole at a glance — for drilling in, see <a href="https://github.com/taisukey/holon">holon</a>; for multi-parent lineage, see <a href="https://github.com/taisukey/keifu">keifu</a>.</p>
  <p class="lede">The composition of a tree, read at a glance from the angles of arcs spreading concentrically from the centre. Click an arc or a breakdown row to re-open around that part; click the centre to go back.</p>

  <h2>Example 1: an engine assembly (BOM form — parts and quantities)</h2>
  <div id="stage1"></div>

  <h2>Example 2: the same engine assembly as bands (icicle)</h2>
  <p class="note">The same division as the sunburst, drawn as rectangular bands. Labels fit horizontally and depth reads as rows — the better face for long, symbolic part names.</p>
  <div id="stage3"></div>

  <h2>Example 3: icicle transposed — a visual index (prototype)</h2>
  <p class="note">The same division turned 90 degrees: depth runs left to right as columns, shares run down the vertical axis, and each band carries a part image at its head with the name below it — a visual index. The images here are line icons; in real use they would be part photos.</p>
  <div id="stage4"></div>

  <h2>Example 4: marks and the decision list</h2>
  <p class="note">Each press of a row’s Mark button cycles none → check (?) → decided (✓) → rejected (×). Marked parts collect in the decision list below and export as CSV / JSON. The head starts as \u201ccheck\u201d, the ring set as \u201cdecided\u201d.</p>
  <div id="stage7"></div>

  <h2>Example 5: revision diff (previous → current)</h2>
  <p class="note">Checking a BOM revision: additions get a vermilion outline, removals stay as ghosts (ink, dashed, at their previous size), and changed parts read \u201cNow x% (was y%)\u201d in the breakdown. The first line summarises the diff.</p>
  <div id="stage6"></div>

  <h2>Example 6: from CSV (a parent-child table as-is)</h2>
  <p class="note">Paste a spreadsheet parent-child table as CSV and it draws as-is — the same import semantics as holon (value counts on leaves only; inner nodes sum).</p>
  <div id="stage5"></div>

  <h2>Example 7: event staffing (a nested tree, directly)</h2>
  <div id="stage2"></div>
  <p class="note">Colour is a sign for the top-level branch. Parts too small to label on the arc are named, with their share, in the breakdown on the right.</p>
</div>
</div>

<PageScript src="/page-js/demo.en.js" :deps="['/ohgi.js', '/ohgi.en.js']" />
