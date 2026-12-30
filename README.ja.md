[English](README.md) · [日本語](README.ja.md) <a href="https://deepwiki.com/taisukey/ohgi"><img src="https://devin.ai/assets/askdeepwiki.png" alt="Ask DeepWiki" height="20"></a>

# ohgi

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo-b-fan-dark.svg">
    <img src="assets/logo-b-fan.svg" alt="ohgi — 開く折り扇" width="180">
  </picture>
</p>

ツリー構造の構成比を、中心から同心円状に広がる弧（サンバースト）で一望する表示ライブラリです。

**ライブデモ： https://taisukey.github.io/ohgi/demo.html**

## スクリーンショット

[![デモ——エンジンASSYの扇](assets/shot-demo.png)](https://taisukey.github.io/ohgi/demo.html)
[デモ](https://taisukey.github.io/ohgi/demo.html)——エンジンASSYの扇と、その内訳。

[![計器——取り分と量れている割合](assets/shot-gauge.png)](https://taisukey.github.io/ohgi/sample-gauge.html)
[計器の見本](https://taisukey.github.io/ohgi/sample-gauge.html)——まとまりごとの輪と、量れている割合の輪。分からない分は赤い縞で残る。

[![写真つきBOM](assets/shot-photo.png)](https://taisukey.github.io/ohgi/demo-photo.html)
[写真つきBOM](https://taisukey.github.io/ohgi/demo-photo.html)——中心にフォーカス中の部品の写真、内訳の行にサムネイル。

> keifu-family：ビュー・レイヤー・stable

**一家での ohgi の席は「全体を一瞥」です。**「この木は何でできていて、どこが膨らんでいるか」に、静止した1枚の絵で答えます。部分を全体にして潜り、測り直すのは [holon](https://github.com/taisukey/holon) の席です。
単一ファイル（`ohgi.js`、78.0 KB／gzip 22.4 KB、Excel リーダー込み）、一呼び出しで描けます。古いブラウザ（2012年の iPad 級）でも動く素の ES5 風コードで、依存ゼロです。

**サンバーストチャートのライブラリ**——階層データの可視化を、依存ゼロ・単一ファイルで。同じツリーはアイスシクルチャート（帯の積み重ね）でも描けます。

> ohgi — pass it a tree, it opens as a fan.
> Concept: symmetria — part and whole in balance.

keifu の文法もそのまま受け取ります。`Ohgi.fromKeifu(data)` は keifu／keifu-tui／keifu-mcp と同じ `{ nodes, edges }` を受け取ります。

## 例

自転車を部品のツリーとして描いたもの——グループ・部品・個数を `fromEdges` で組み立てています（リーフの重みは経路の個数の積：スポークは1輪28本、ブレーキパッドは4枚、ペダルは2つ）。

![ohgi で描いた自転車の部品構成](assets/example-bicycle.svg)

生成ページは repo 内の `example-bicycle.html` です。

## 導入

```sh
npm install @taisukey/ohgi
```

```html
<script src="https://cdn.jsdelivr.net/npm/@taisukey/ohgi@0.12.0/ohgi.js"></script>
```

`ohgi.js` をプロジェクトへコピーしても使えます。1ファイル、MIT ライセンスです。手書きの TypeScript 型定義 `ohgi.d.ts` も同梱しています。画面の言葉は日本語が既定で、英語にする場合は `ohgi.en.js` を読み込んで `{ strings: Ohgi.enStrings }` を渡してください。

**コーディングエージェント向け:** スキルを同梱しています。`npx skills add taisukey/ohgi`
で、辺／行データ／CSV 入力、扇とつららの使い分け、やらない事をエージェントへ教えられます。
エージェント向けの要約は [llms.txt](https://taisukey.github.io/ohgi/llms.txt) と [llms-full.txt](https://taisukey.github.io/ohgi/llms-full.txt) にあります。

## 使い方

```html
<script src="ohgi.js"></script>
<div id="stage"></div>
<script>
Ohgi.render(document.getElementById("stage"), {
  name: "全体",
  children: [
    { name: "A", value: 3 },
    { name: "B", children: [ { name: "B1", value: 1 }, { name: "B2", value: 1 } ] }
  ]
});
</script>
```

- リーフの重みは `value` です（省略時は 1）。内側の弧の重みは、その下のリーフの合計になります。
- 弧か右の内訳を押すと、その部分を中心に開き直します（フォーカス）。中心を押すと、ひとつ上へ戻ります。キーボードは Enter / Space です。
- 弧に名前が入らない小さな部分は、右の内訳（凡例）に名前と割合を出します。ラベルは弧に沿って置き、弧の長さに収まる時だけ描きます。黙って落とすことはしません。

## BOM 形式から

部品表のような「部品 × 個数」のデータは、`fromEdges` でツリーに直してから渡します。
リーフの重みは、経路上の個数の積になります。

```js
var tree = Ohgi.fromEdges(
  { eng: { label: "エンジンASSY" }, cyl: { label: "シリンダー" } },
  [ ["eng", "cyl", 1] ],
  "eng"
);
Ohgi.render(el, tree, { size: 520 });
```

- [題材の見本：キャンプ・カメラ・コーヒー](https://taisukey.github.io/ohgi/sample-showcase.html)
- [計器の見本：取り分と量れている割合](https://taisukey.github.io/ohgi/sample-gauge.html)
- [写真つきBOM](https://taisukey.github.io/ohgi/demo-photo.html)
- [欠けの文法](https://taisukey.github.io/ohgi/docs/missing.html)
- [例：自転車の部品ツリー](https://taisukey.github.io/ohgi/example-bicycle.html)
動く例は `demo.html` にあります（例1＝エンジンASSYの構成、例2＝同じエンジンの icicle 表示、例7＝人員構成）。[Playground](https://taisukey.github.io/ohgi/playground.html) ではサンプル（エンジン BOM、自転車、洗濯機、椅子、IoTセンサー）を切り替えて描け、CSV／JSON をダウンロードできます（実ファイルは `samples/sample-bom.csv` 等）。部品以外では、[会議・API 利用の見本](https://taisukey.github.io/ohgi/sample-meeting.html)で発話量・エンドポイントの占有・期間の占有と欠けの表示が見られます。

## 親子表と CSV から

スプレッドシートの親子表（行）と CSV の文字列も、そのまま取り込めます。意味論は holon と同じで、value はリーフだけに効き、内側は合計です。

```js
var tree = Ohgi.fromCSV("id,parent,name,value\nr,,全体,\na,r,A,2\n");
Ohgi.render(el, tree);
```

行の形は `Ohgi.fromRows([{ id, parent, name, value, img? }])` です。取り込み口は、知らない親、id の欠け、有限でない値、余分な CSV セルといった悪い入力を、部品を黙って落とさず名前付きで報告します。

`.xlsx` のワークブックも取り込めます。ブラウザでの展開が非同期のため、取り込み口の中でこれだけが非同期です。

```js
var tree = await Ohgi.fromXLSX(await file.arrayBuffer(),
  { filename: file.name });
```

見出しの語彙は CSV と同じで（label は name、qty は value の別名です）、`id,label,kind,group,day,parent,qty,code,note` の `ohgi-template.xlsx` を同梱しています（kind／group／day／code はノードにそのまま付いてきます）。読み取りは最小・読み取り専用です。最初に見えるシート（`options.sheet` で指定も可）を読み、数式はキャッシュ値だけを読み評価はせず、外部リンク・ハイパーリンク・マクロは開かず、zip と文字列の大きさは展開前に上限で止めます。`.xls`／`.xlsm`／`.xlsb` は名前付きで拒否しますので、`.xlsx` か CSV で保存し直してください。Node では `options.inflate`（生の deflate を受けてバイト列を返す関数、例 `zlib.inflateRawSync`）を渡し、ブラウザでは `DecompressionStream` を使います。

## 前版との差分

```js
Ohgi.render(el, 現版のツリー, { diff: 前版のツリー });
```

現版を描きながら改訂を見せます。追加は朱の輪郭、削除は前版の大きさのまま墨の亡霊として残り、変更は内訳に名前が出て、先頭に要約の一文（追加・削除・変更、数え方は「見るべき場所」の数）が付きます。純粋関数の半分は `Ohgi.diffTrees(a, b)` で、語彙（new／gone／changed／same）は holon と共通です。

## 写真つき BOM

ノードに `img`／`href`／`note` を持たせると、図が部品棚になります：扇の中心にフォーカス中の部品の写真（枠つき、全体が見える形で切り取らない）、内訳の行にサムネイル、押すと「すぐ見る」が開いて写真・要点・部品ページへのボタンが出ます。実働サンプルは `demo-photo.html`。

## 印と決定リスト

```js
Ohgi.render(el, ツリー, { marks: { head: "flag" }, onMark: 保存係 });
```

`marks` を渡すと、内訳の各行に小さい印チップが付き、なし → **要確認**（？）→ **決定**（✓）→ **却下**（×）と回ります。印つきのノードはパネルの末尾の決定リストに集まり、CSV／JSON で書き出せます——決めたことが、発注・会議・見積の入力になる形で図から渡ります。純粋関数の半分は `Ohgi.decisionList(ツリー, marks)` と `Ohgi.marksToCSV(rows)`。印のキーはノードの id、無ければ根からの名前の経路です。

## icicle モード

```js
Ohgi.render(el, data, { mode: "icicle" });
```

割り算の計算は扇と完全に同じで、描く形だけを長方形の段に替えます。ラベルは横書きで左から読めるため、接線ラベルと相性の悪い長い名前（エンジン系パーツ等）に向きます。

## 計器（ゲージ）

同じ木を輪で読む、扇とは別の2つの問いのために。

```js
Ohgi.gauge(el, data, { unit: "g" });         // 深さ1の子ごとの取り分の輪
Ohgi.gaugeCoverage(el, data, { unit: "g" }); // 量れている割合の輪
```

- `gauge` は、深さ1の子ごとに、**量れている分の中での取り分**を弧で描き、中央に値を置きます。全部が欠けている子は、消えずに空の輪と縞の印で残ります。
- `gaugeCoverage` は、全体のどれだけが量れているかを描きます。分母は欠けの placeholder 込みなので割合は近似で、説明文には「約」と付きます。量れていない残りは赤縞として輪に残り、合計には入りません。
- データは木、または明示セグメント列（`[{ name, value } | { name, missing }]`）。合計も割合も `Ohgi.gaugeLayout(data)`（純粋、DOM 無し）が計算し、呼び手は渡しません。
- オプションは `size`、`unit`、`strings`、`roll`（中央数字の転がり。既定 off、`prefers-reduced-motion` では常に off）だけ。色は選べません：弧は墨、欠けは赤縞です。
- 戻りはどちらも `{ toSVG(), destroy(), layout }`。

## オプション

| 名前 | 既定 | 内容 |
|---|---|---|
| `size` | 560 | 図の一辺（px） |
| `palette` | 既定の8色 | 最上位の分岐ごとの色（符号） |
| `monochrome` | false | 墨一色＋濃淡で描く |
| `legend` | true | 右の内訳を出す |
| `fontSize` | 12 | ラベルの字の大きさ |
| `onFocus` | — | フォーカスが移った時に呼ばれる |
| `mode` | "fan" | "fan"＝サンバースト／"icicle"＝帯グラフ（アイシクル、つらら型）。同じ割り算を長方形の段で描く。ラベルは横書きになり、名前の長いデータ（エンジン系パーツ等）で読みやすい |
| `width` / `bandHeight` | 720 / 34 | icicle の幅と1段の高さ |
| `orientation` | "horizontal" | icicle のみ："vertical" で帯を転置する——階層は左から右へ列として進み、割合は縦軸に沿う。ラベルは本物の縦書き（漢字・かなは正立、ローマ字の連なりはひとかたまりで横倒しになる、日本語の縦組みの標準の振る舞い）。試作で、採用は未決定 |
| `height` | 520 | 縦型 icicle の全体の高さ |
| `diff` | — | 前版の木。改訂を描く（差分の節） |
| `marks` / `onMark` | — | 決定の印（印の節） |
| `strings` | 日本語 | UI の言葉。部分的に上書きできる（英語デモが全項目の例） |

縦型 icicle では、ノードに `img`（画像の URL）を持たせられる。帯の頭に画像、その下に縦書きの名前が続く「視覚索引」になる。両方入らない短い帯は画像を残し、名前は内訳（凡例）が持つ。列幅（`bandHeight`）は48以上が向く。

戻り値：`{ focus(node), back(), toSVG(), destroy(), layout }`（`layout` は描画時点の写しです）。

## テスト

```
node test/layout.test.js
node test/gauge.test.js
node test/check_fromkeifu.mjs
```

レイアウト計算（重み・角度・深さ）は DOM に触れない純粋な部分で、`Ohgi.layout(data)` として単体で確認できます。
実測（2026-12-15）：layout は 1,025 ノードで 1.4 ms、10,101 ノードで 17.4 ms です（Node、5回の中央値）。

## 入れないもの（Non-Features）

ohgi が意図的に入れないもの——仕様のもう半分です：

- **完成品は作らない**：帳票・発注・文書そのものは生成しません。仕事は「渡す」までです
- **フレームワークの皮は中核に混ぜない**：素の JavaScript 1ファイル。皮は中核の外に置きます
- **データの取得・サーバ・トラッキングはしない**：データは置いた場所に留まります
- **データを黙って落とさない**：使えない入力は報告します。黙って捨てることはしません
- **設定は、既存の何かを消す提案とセットでなければ増やさない**
- **多親のグラフは扱わない**：単親のツリーだけ。親が複数ある関係は keifu の席です
- **ラベルを無理に押し込まない**：弧に収まらないラベルは描かず、凡例と内訳リストが名前の置き場になります

## ロゴ

マークとその規則は [docs/logo.md](docs/logo.md) にあります。

## 一家

文法は1つ、役割ごとに描く口を分けます。

- [keifu](https://github.com/taisukey/keifu) — ブラウザの 2D、読むため
- [keifu-3d](https://github.com/taisukey/keifu-3d) — 3D、眺めるため
- [keifu-tui](https://github.com/taisukey/keifu-tui) — ターミナル、シェルから確認するため
- [keifu-mcp](https://github.com/taisukey/keifu-mcp) — AI ツールが系譜を問い合わせるため（Model Context Protocol）
- [keifu-balloon](https://github.com/taisukey/keifu-balloon) — 吹き出しの表現層、流すため
- [keifu-quicklook](https://github.com/taisukey/keifu-quicklook) — Finder の Quick Look、ひと目で見るため
- ohgi — 同じ木のサンバースト／icicle 表示 （この repo）
- [holon](https://github.com/taisukey/holon) — どの部分も全体になれる木の探索
- [chatmap](https://github.com/taisukey/chatmap) — チャットのスレッドを地図にするスキル
- 文法そのもの：[keifu 文法 1](https://taisukey.github.io/keifu/grammar.ja.html) — 言葉での仕様。JSON Schema と適合の案内もここから辿れます。


## ライセンス

MIT です。[LICENSE](LICENSE) をご覧ください。貢献も歓迎します。[CONTRIBUTING.md](CONTRIBUTING.md) を、アクセシビリティについては [ACCESSIBILITY.md](ACCESSIBILITY.md) をご覧ください。

保守は [Studio Tico](https://studiotico.com/) が行っています。
