# ohgi

木構造の構成比を、中心から同心円状に広がる弧（サンバースト）で一望する表示ライブラリ。
依存ゼロ、単一ファイル（`ohgi.js`）、一呼び出し。

> ohgi — pass it a tree, it opens as a fan.
> Concept: symmetria — part and whole in balance.

状態：開発中（非公開）。名前は候補「ohgi × symmetria」の叩き台で、決定ではありません。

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

- 葉の重みは `value`（省略時は 1）。内側の弧の重みは、その下の葉の合計。
- 弧か右の内訳を押すと、その部分を中心に開き直す（フォーカス）。中心を押すとひとつ上へ戻る。キーボードは Enter / Space。
- 弧に名前が入らない小さな部分は、右の内訳（凡例）に名前と割合を出す。ラベルは弧に沿って置き、弧の長さに収まる時だけ描く。

## BOM 形式から

部品表のような「部品 × 個数」のデータは、`fromEdges` で木に直してから渡す。
葉の重みは、経路上の個数の積になる。

```js
var tree = Ohgi.fromEdges(
  { eng: { label: "エンジンASSY" }, cyl: { label: "シリンダー" } },
  [ ["eng", "cyl", 1] ],
  "eng"
);
Ohgi.render(el, tree, { size: 520 });
```

動く例は `demo.html`（例1＝エンジンASSYの構成、例2＝人員構成）。

## オプション

| 名前 | 既定 | 内容 |
|---|---|---|
| `size` | 560 | 図の一辺（px） |
| `palette` | 既定の8色 | 最上位の分岐ごとの色（符号） |
| `monochrome` | false | 墨一色＋濃淡で描く |
| `legend` | true | 右の内訳を出す |
| `fontSize` | 12 | ラベルの字の大きさ |
| `onFocus` | — | フォーカスが移った時に呼ばれる |
| `mode` | "fan" | "fan"＝サンバースト／"icicle"＝帯グラフ。同じ割り算を長方形の段で描く。ラベルは横書きになり、名前の長いデータ（エンジン系パーツ等）で読みやすい |
| `width` / `bandHeight` | 720 / 34 | icicle の幅と1段の高さ |

戻り値：`{ focus(node), back(), toSVG(), destroy(), layout }`

## テスト

```
node test/layout.test.js
```

レイアウト計算（重み・角度・深さ）は DOM に触れない純粋な部分で、`Ohgi.layout(data)` として単体で確認できる。

## ロゴ候補

`assets/` に試作 v2（A：サンバースト全円／B：折り扇）。役割分担（アイコン A／看板 B）を含め、未決定。
