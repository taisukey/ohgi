---
name: ohgi
description: Show the composition of a tree — a bill of materials (BOM), parts list, budget, or any nested breakdown — as one static sunburst fan or icicle chart where the whole and its bulges read at a glance, using the zero-dependency single-file ohgi library. Use when the user wants a one-picture composition view, imports from parent–child rows / CSV / XLSX / keifu nodes-edges, a revision diff, or a marks-and-decision-list hand-off, with no build step and no framework.
next:
  text: 'Top — README'
  link: '/'
---

# ohgi

ohgi （扇， a folding fan) is a sunburst viewer for the composition of a
tree: pass it a tree, it opens as a fan. The same division also draws
as stacked bands (icicle mode). Its seat in the keifu family is **the
whole at a glance** — for drilling in, where one part becomes the
whole, use holon instead.

One file, 25.4 KB gzip (KB = 1,024 bytes; includes the Excel reader), zero dependencies, plain ES5-style code
(verified on a 2012 iPad-class device). Current version: 0.12.0. MIT
licensed.

## When to use / when not to

keifu-family: view layer, stable. Its seat is the whole at a
glance.

Use ohgi when:

- The composition of one tree — a BOM, parts list, budget, or any
  nested breakdown — should read in a single static picture, bulges
  included (sunburst fan or icicle).
- The input arrives as parent-child rows, CSV, XLSX, or keifu
  nodes/edges, and one render call with no build step is wanted.

Do not use ohgi when:

- The reader needs to drill in, making one part the whole and
  re-measuring shares against it — that is holon's seat. The
  reverse is also wrong: do not send a one-picture question to
  holon.
- The data is a lineage over days — who came from whom, what
  changed between two dates — that is keifu's seat.
- The subject is a landscape of conversation threads — that is
  chatmap's seat.

## Install

```sh
npm install @taisukey/ohgi
```

```html
<script src="https://cdn.jsdelivr.net/npm/@taisukey/ohgi@0.12.0/ohgi.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@taisukey/ohgi@0.12.0/ohgi.en.js"></script>
```

UI words are Japanese by default. Load `ohgi.en.js` after `ohgi.js` and
pass `{ strings: Ohgi.enStrings }` for English.

## The data (minimum shape)

A nested tree. A leaf's weight is its `value` (default 1); an inner
arc's weight is the sum of the leaves under it.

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

Clicking an arc — or a breakdown row — focuses that part and re-opens
it from the centre; clicking the centre goes one level back. A node
may carry `img`, `href` and `note` for a photo-BOM shelf with a quick
view. `Ohgi.render` returns `{ focus(node), back(), toSVG(), destroy(),
layout }`; `Ohgi.layout(data)` is the pure layout function (weights,
angles, depths) with no DOM.

Gauges answer two neighbouring questions with the same data:
`Ohgi.gauge(el, data, { unit: "g" })` draws one ring per top-level
part — its share of the known total, value at the centre — and
`Ohgi.gaugeCoverage(el, data, { unit: "g" })` draws one ring for
how much of the whole is known, the unknown rest left as red
hatching and counted in no total. The coverage denominator
includes the missing placeholders, so its share is an
approximation and the caption says "about". Data may also be an
explicit segment list (`[{ name, value } | { name, missing }]`);
`Ohgi.gaugeLayout(data)` is the pure computation behind both.
Gauge options are only `size`, `unit`, `strings` and `roll`
(odometer roll of the centre numbers, off by default). Both
return `{ toSVG(), destroy(), layout }`.

Importers build the tree from the shapes real data arrives in:

```js
Ohgi.fromEdges(nodes, edges, rootId);  // BOM: part × qty; a leaf's
                                       // weight is the product of qtys
                                       // along its path
Ohgi.fromKeifu({ nodes, edges });      // the keifu grammar, unchanged
Ohgi.fromRows([{ id, parent, name, value }]);
Ohgi.fromCSV("id,parent,name,value\nr,,root,\na,r,A,2\n");
await Ohgi.fromXLSX(await file.arrayBuffer(), { filename: file.name });
```

`fromXLSX` is the only async importer: read-only, first visible sheet,
formulas read as cached values and never evaluated, external links and
macros never opened. `.xls`, `.xlsm` and `.xlsb` are refused by name.

Useful options: `mode: "icicle"` (bands instead of arcs; long names
read horizontally), `diff: previousTree` (additions outlined in
vermilion, removals kept as ink ghosts, changes named in the
breakdown), `marks` / `onMark` (flag / decided / rejected chips and a
decision list exportable as CSV or JSON), `size`, `palette`,
`monochrome`, `legend`, `onFocus`. Pure helpers: `Ohgi.diffTrees(a,
b)`, `Ohgi.decisionList(tree, marks)`, `Ohgi.marksToCSV(rows)`.

## What it does not do

- No finished documents: no forms, orders or documents themselves.
  The work ends at the hand-off.
- No framework skin in the core, no fetching, servers or tracking.
  Your data stays where you put it.
- No multi-parent graphs: single-parent trees only. Relations with
  several parents are keifu's seat; `fromKeifu` flattens shared parts
  into one occurrence per use.
- No forced labels: a label that does not fit its arc is not drawn;
  the legend and breakdown carry the name instead.
- No new setting without a removal.

## Common mistakes

- **Putting `value` on inner nodes.** Only leaves carry weight; inner
  totals are sums. With `fromEdges`, weight comes from `qty` products
  along the path, not from a value on the assembly.
- **Expecting bad rows to be skipped.** Importers report bad input by
  name — unknown parents, missing ids, non-finite values, extra CSV
  cells — instead of silently dropping parts.
- **Forgetting the English strings.** Without `ohgi.en.js` and
  `{ strings: Ohgi.enStrings }`, the UI speaks Japanese. That is the
  default, not a bug.
- **Treating the fan as the only shape.** Long part names fight
  tangential arc labels; `mode: "icicle"` draws the identical division
  with horizontal labels.
- **Reading a missing label as missing data.** Small parts are named,
  with their share, in the breakdown. Nothing is silently dropped.

## Try it

- Playground (sample datasets, CSV/JSON download):
  https://taisukey.github.io/ohgi/playground.en.html
- Live demo: https://taisukey.github.io/ohgi/
- npm: https://www.npmjs.com/package/@taisukey/ohgi
- Source: https://github.com/taisukey/ohgi

One grammar. Many small tools. The data passes between them unchanged —
the same `{ nodes, edges }` feeds keifu (lineage) and holon (drill in).
