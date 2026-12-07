# Changelog

## 0.5.0 — 2026-12-07

- Data import, matching holon: `Ohgi.fromRows(rows)` builds a tree
  from parent-child rows (BOM shape), `Ohgi.fromCSV(text)` from CSV
  text (columns id,parent,name,value[,img]; header optional, quoted
  fields supported). Value counts on leaves only.
- File: 22.0 KB raw / 6.6 KB gzip (series budget: 10 KB gzip).

## 0.4.0 — 2026-12-06

- Visual index: in vertical icicle mode a node may carry `img`;
  the image sits at the head of its segment with the vertical label
  below. Short segments keep the image and let the legend carry
  the name.

## 0.3.0 — 2026-12-06

- Vertical icicle prototype: `orientation: "vertical"` transposes
  the bands (depth as columns, shares down the vertical axis).
  Labels use real vertical writing (writing-mode: vertical-rl):
  kanji/kana upright, Latin runs sideways as one block.

## 0.2.0 — 2026-12-06

- Icicle mode: `Ohgi.render(el, data, { mode: "icicle" })` draws
  the same layout as stacked bands instead of arcs. Labels sit
  horizontally, which suits long names. Demo example 3 shows the
  engine assembly in both shapes.
- Measured on the keifu series board: layout 2.5 ms at 1,025
  nodes, 36.6 ms at 10,101 nodes (Node, median of 5). File:
  12.3 KB raw / 4.3 KB gzip.

## 0.1.0 — 2026-12-05

- First working version. `Ohgi.render(el, tree, opts)` draws a
  sunburst of a tree's composition: tangential labels only when
  they fit, small parts named in the breakdown on the right,
  click to focus, centre click to go back.
- `Ohgi.fromEdges(nodes, edges, rootId)` builds a tree from
  BOM-shaped data; a leaf's weight is the product of quantities
  along its path.
- `Ohgi.layout(data)` is a pure function (no DOM), covered by
  node tests.
- Zero dependencies, single file, ES5-style.
