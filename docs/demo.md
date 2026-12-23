---
title: "ohgi — demo"
---

<style>
.pg-demo * { box-sizing: border-box; }
.pg-demo { margin: 0; background: #f7f7f8; color: #151516;
         font-family: system-ui, -apple-system, "Hiragino Sans", sans-serif; }
.pg-demo .col { max-width: 880px; margin: 0 auto; padding: 28px 20px 48px; }
.pg-demo h1 { font-size: 22px; margin: 0 0 6px; }
.pg-demo h2 { font-size: 16px; margin: 36px 0 4px; }
.pg-demo .lede { color: #55555c; font-size: 13.5px; margin: 0 0 18px; line-height: 1.6; }
.pg-demo .note { color: #55555c; font-size: 12.5px; line-height: 1.7; }
:root {color-scheme:light dark;
    --ink:light-dark(#151516,#f7f7f8);--paper:light-dark(#f7f7f8,#151516);
    --line:light-dark(#e8e8ea,#333338);--muted:light-dark(#6d6d72,#a1a1a6)}
.pg-demo {background:var(--paper);color:var(--ink);
    font-family:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,"Cascadia Mono",Consolas,"Liberation Mono","Hiragino Kaku Gothic ProN",monospace;
    font-size:13px;line-height:22px;-webkit-font-smoothing:antialiased}
.pg-demo .col {max-width:640px;margin:0;padding:40px}
.pg-demo .st-lockup {display:flex;align-items:center;gap:16px;color:var(--ink);text-decoration:none}
.pg-demo .st-lockup .mark {flex:none;color:var(--ink)}
.pg-demo .st-lockup .mark svg {height:52px;width:auto;display:block}
.pg-demo .st-lockup .wordcol {display:flex;flex-direction:column;gap:2px}
.pg-demo .st-lockup .word {font-weight:700;font-size:15px;letter-spacing:.06em;white-space:nowrap}
.pg-demo .st-lockup .tagline {color:var(--muted);font-size:13px}
.pg-demo .st-lockup .cursor {animation:stblink 1.1s steps(1) infinite}
@keyframes stblink {50%{opacity:0}}
@media (prefers-reduced-motion:reduce) {.pg-demo .st-lockup .cursor {animation:none}}
.pg-demo .st-practice {margin:14px 0 0;color:var(--muted)}
.pg-demo .st-themerow {display:flex;margin:26px 0 4px}
.pg-demo .st-themebtn {margin-left:auto;background:none;border:0;padding:10px 8px;min-height:36px;
    color:var(--muted);cursor:pointer;display:inline-flex;align-items:center}
.pg-demo .st-themebtn:hover {color:var(--ink)}
.pg-demo .st-themebtn svg {width:15px;height:15px;display:block}
@media (max-width:560px) {.pg-demo .st-lockup .mark svg {height:44px}}
@media (max-width:520px) {.pg-demo .col {padding:24px 20px}}
.pg-demo .col {max-width:880px}
.pg-demo h1 {font-size:15px;margin:18px 0 6px}
.pg-demo h2 {font-size:13px;margin:36px 0 4px}
.pg-demo .lede, .pg-demo .note {color:var(--muted);font-size:13px;line-height:22px}
.pg-demo a {color:var(--ink)}
.pg-demo footer .ficons {display:inline-flex;align-items:center}
.pg-demo footer .ficons a {color:var(--muted);line-height:0;margin-right:15px}
.pg-demo footer .ficons a:last-child {margin-right:0}
.pg-demo footer .ficons a:hover {color:var(--ink);background:none}
.pg-demo footer .ficons svg {width:17px;height:17px;display:block}
.pg-demo footer .frow {display:flex;align-items:center;margin-top:9px}
.pg-demo footer .frow:first-child {margin-top:72px}
.pg-demo footer .frow .mark {flex:none;color:var(--ink);margin-right:12px}
.pg-demo footer .frow .mark svg {height:26px;width:auto;display:block}
.pg-demo footer .muted {color:var(--muted)}
.pg-demo footer .cknote {font-size:11px;line-height:16px}
.pg-demo footer .ckglyph {line-height:0;color:var(--muted);flex:none;margin-right:5px}
.pg-demo footer .ckglyph svg {width:11px;height:11px;display:block}
</style>

<div class="pg pg-demo">
<div class="col">
<header>
  
  <p class="st-practice">INDEPENDENT PRACTICE — エンジニアリング／言語／ソフトウェア</p>
  <div class="st-themerow"><button type="button" class="st-themebtn" id="stThemeBtn" hidden aria-pressed="false" aria-label="テーマを切り替える" title="テーマを切り替える"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg></button></div>
</header>

  <h1>ohgi <span style="color:#55555c;font-size:14px;">— 木を渡せば、扇に開く</span></h1>
<PairLink />
  <p class="lede">keifu 一家 · 全体を一瞥 — 潜って調べるのは <a href="https://github.com/taisukey/holon">holon</a>、複数の親を持つ系譜は <a href="https://github.com/taisukey/keifu">keifu</a> の席です。</p>
  <p class="lede">木構造の構成比を、中心から同心円状に広がる弧の角度で一望する表示。弧や右の内訳を押すと、その部分を中心に開き直す。中心を押すと戻る。</p>

  <h2>例1：エンジンASSYの構成（BOM形式：部品と個数から）</h2>
  <div id="stage1"></div>

  <h2>例2：同じエンジンASSYを、帯グラフ（icicle）で</h2>
  <p class="note">サンバーストと同じ割り算を長方形の段で。ラベルは横書きで収まり、階層は段として読める。エンジン系パーツのように名前が長く記号的なデータでは、こちらの顔の方が合う。</p>
  <div id="stage3"></div>

  <h2>例3：icicle を縦軸に——視覚索引（試作）</h2>
  <p class="note">同じ割り算を90°倒した形。階層は左から右へ列として進み、割合は縦軸に沿う。各帯の頭に部品の絵（アイコン／写真）を置き、その下に本物の縦書きで名前を続ける「写真つきの縦目次」。絵はダミーの線画で、実務では部品写真が入る想定。</p>
  <div id="stage4"></div>

  <h2>例4：印と決定リスト</h2>
  <p class="note">凡例の行の「印」を押すたびに、なし → 要確認（？）→ 決定（✓）→ 却下（×）と回ります。印つきは下の決定リストに集まり、CSV／JSON で書き出せます。最初から付いている印は、ヘッド＝要確認、リングセット＝決定です。</p>
  <div id="stage7"></div>

  <h2>例5：改訂の差分（前版 → 現版）</h2>
  <p class="note">BOM の改訂照合。追加は朱の輪郭、削除は亡霊（墨・破線、前版の大きさで残る）、変更は内訳に「今 x%（前 y%）」。先頭の一文が差分の要約。</p>
  <div id="stage6"></div>

  <h2>例6：CSV から（親子表の文字列をそのまま）</h2>
  <p class="note">スプレッドシートの親子表を CSV で貼れば、そのまま描ける。holon と同じ取り込み口の意味論（value は葉だけ、内側は合計）。</p>
  <div id="stage5"></div>

  <h2>例7：イベント運営の人員構成（入れ子の木を直接）</h2>
  <div id="stage2"></div>
  <p class="note">色は最上位の分岐を示す符号。弧に名前が入らない小さな部分は、右の内訳に名前と割合を出す。</p>
</div>
</div>

<PageScript src="/page-js/demo.js" :deps="['/ohgi.js']" />
