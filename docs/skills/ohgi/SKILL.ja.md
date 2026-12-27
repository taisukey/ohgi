---
name: ohgi
description: 木の構成——部品表（BOM）、部品の一覧、予算、その他の入れ子の内訳——を、全体と膨らみがひと目で読める静かなサンバーストの扇、またはつららの図として見せる。依存ゼロ・単一ファイルの ohgi ライブラリを使う。利用者が1枚絵の構成図を求める時、親子行／CSV／XLSX／keifu のノードと辺からの読み込み、版の差分、印と決定リストの引き渡しに使い、組み立て不要・フレームワーク不要で済ませる。
next:
  text: '日本語 README'
  link: '/README.ja'
---

# ohgi

ohgi（扇）は、木の構成を見るサンバーストのビューアです：木を渡すと、扇として開きます。同じ割り付けは、積んだ帯（つららモード）としても描けます。keifu 一家での席は **全体をひと目で見渡す** こと——潜って調べる方、1つの部品を全体にし直す方は holon を使ってください。

1ファイル、gzip で 25.4 KB（KB = 1,024 バイト。Excel 読み取りを含む）、依存ゼロ、素の ES5 風のコード（2012 年級の iPad 級の端末で検証済み）。現在の版：0.12.0。MIT ライセンス。

## 使う時／使わない時

keifu 一家：表示の層、安定版。その席は全体をひと目で見渡すことです。

ohgi を使うのは：

- 1つの木の構成——BOM、部品表、予算、その他の入れ子の内訳——が、膨らみも含めて1枚の静かな絵で読めるべき時（サンバーストの扇、またはつらら）。
- 入力が親子行、CSV、XLSX、keifu のノード／辺で届き、組み立てなしに1回の描画で済ませたい時。

ohgi を使わないのは：

- 読む人が潜って調べる必要がある時。1つの部品を全体にして割合を測り直すのは holon の席です。逆も間違いで、1枚絵の問いを holon へ送らないでください。
- データが日々にわたる系譜——誰が誰から生まれ、2つの日付の間に何が変わったか——の時は keifu の席です。
- 題材が会話のスレッドの景色の時は chatmap の席です。

## 導入

```sh
npm install @taisukey/ohgi
```

```html
<script src="https://cdn.jsdelivr.net/npm/@taisukey/ohgi@0.12.0/ohgi.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@taisukey/ohgi@0.12.0/ohgi.en.js"></script>
```

UI の言葉は既定で日本語です。英語にするには `ohgi.js` の後に `ohgi.en.js` を読み込み、`{ strings: Ohgi.enStrings }` を渡します。

## データ（最小の形）

入れ子の木です。葉の重みはその `value`（既定は1）。内側の弧の重みは、その下の葉の合計です。

```html
<script src="ohgi.js"></script>
<script src="ohgi.en.js"></script>
<div id="stage"></div>
<script>
  Ohgi.render(document.getElementById("stage"), {
    name: "All",
    children: [
      { name: "A", value: 3 },
      { name: "B", children: [ { name: "B1", value: 1 }, { name: "B2", value: 1 } ] }
    ]
  }, { strings: Ohgi.enStrings });
</script>
```

弧——または内訳の行——をクリックすると、その部品へフォーカスして中心から開き直します。中心をクリックすると1段戻ります。ノードは `img`、`href`、`note` を持てて、写真つき BOM の棚とクイックビューに使えます。`Ohgi.render` は `{ focus(node), back(), toSVG(), destroy(), layout }` を返します。`Ohgi.layout(data)` は DOM を持たない純粋なレイアウト関数（重み、角度、深さ）です。

計器（ゲージ）は、同じデータで隣の2つの問いに答えます：`Ohgi.gauge(el, data, { unit: "g" })` は深さ1の子ごとに輪を描き——量れている分の中での取り分と、中央の値——、`Ohgi.gaugeCoverage(el, data, { unit: "g" })` は全体のどれだけが量れているかを1つの輪で描き、量れていない残りは赤縞として残して合計には入れません。coverage の分母は欠けの placeholder 込みなので割合は近似で、説明文に「約」が付きます。データは明示セグメント列（`[{ name, value } | { name, missing }]`）でも渡せます。`Ohgi.gaugeLayout(data)` が両方の背後の純粋な計算です。ゲージのオプションは `size`、`unit`、`strings`、`roll`（中央数字の転がり。既定 off）だけ。戻りはどちらも `{ toSVG(), destroy(), layout }` です。

読み込み口は、実データが届く形から木を作ります：

```js
Ohgi.fromEdges(nodes, edges, rootId);  // BOM: 部品 × 個数。葉の重みは
                                       // 経路沿いの個数の積
Ohgi.fromKeifu({ nodes, edges });      // keifu の文法、そのまま
Ohgi.fromRows([{ id, parent, name, value }]);
Ohgi.fromCSV("id,parent,name,value\nr,,root,\na,r,A,2\n");
await Ohgi.fromXLSX(await file.arrayBuffer(), { filename: file.name });
```

`fromXLSX` だけが非同期の読み込み口です：読み取り専用、最初に見えるシート、数式はキャッシュされた値として読み、決して評価しません。外部リンクとマクロは決して開きません。`.xls`、`.xlsm`、`.xlsb` は名前で断ります。

便利なオプション：`mode: "icicle"`（弧の代わりに帯。長い名前が横に読めます）、`diff: previousTree`（追加は朱の輪郭、削除は墨の亡霊として残し、変更は内訳で名乗ります）、`marks`／`onMark`（旗／決定／却下のチップと、CSV か JSON で書き出せる決定リスト）、`size`、`palette`、`monochrome`、`legend`、`onFocus`。純粋な助っ人：`Ohgi.diffTrees(a, b)`、`Ohgi.decisionList(tree, marks)`、`Ohgi.marksToCSV(rows)`。

## しないこと

- 完成した文書は作りません：様式、注文、文書その物は扱いません。仕事は引き渡しで終わります。
- 中核にフレームワークの皮はなく、取得、サーバ、追跡もありません。データは置いた場所に留まります。
- 親が複数のグラフは扱いません：親が1つの木だけです。親が複数の関係は keifu の席で、`fromKeifu` は共有部品を使う箇所ごとに1つの現れへ平らにします。
- ラベルを強いません：弧に収まらないラベルは描かず、凡例と内訳が名前を受け持ちます。
- 外す物なしに、新しい設定は足しません。

## よくある間違い

- **内側のノードに `value` を置く。** 重みを持つのは葉だけで、内側の合計は和です。`fromEdges` では、重みは組み立て品に置いた値でなく、経路沿いの `qty` の積から来ます。
- **悪い行が飛ばされると思う。** 読み込み口は悪い入力を名前で報告します——知らない親、欠けた id、有限でない値、余分な CSV のセル——部品を黙って落とす代わりに。
- **英語の文字列を忘れる。** `ohgi.en.js` と `{ strings: Ohgi.enStrings }` が無ければ、UI は日本語を話します。それが既定であり、不具合ではありません。
- **扇だけが形だと思う。** 長い部品名は円周方向の弧ラベルと喧嘩します。`mode: "icicle"` は同じ割り付けを横のラベルで描きます。
- **ラベルが無いことを、データが無いことと読む。** 小さい部品は内訳の中で、割合と一緒に名前を持ちます。黙って落ちる物はありません。

## 試す

- Playground（見本データつき、CSV／JSON のダウンロード）:
  https://taisukey.github.io/ohgi/playground.html
- ライブデモ: https://taisukey.github.io/ohgi/
- npm: https://www.npmjs.com/package/@taisukey/ohgi
- ソース: https://github.com/taisukey/ohgi

文法は1つ。道具は小さく。データはそのまま渡ります——同じ `{ nodes, edges }` が keifu（系譜）と holon（潜って調べる）へ渡ります。
