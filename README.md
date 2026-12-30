[English](README.md) · [日本語](README.ja.md) <a href="https://deepwiki.com/taisukey/ohgi"><img src="https://devin.ai/assets/askdeepwiki.png" alt="Ask DeepWiki" height="20"></a>

# ohgi

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo-b-fan-dark.svg">
    <img src="assets/logo-b-fan.svg" alt="ohgi — a folding fan opening" width="180">
  </picture>
</p>

A sunburst viewer for the composition of a tree — pass it a tree,
it opens as a fan.

**Live demo: https://taisukey.github.io/ohgi/demo.html**

## Screenshots

[![The demo — an engine assembly as a fan](assets/shot-demo.en.png)](https://taisukey.github.io/ohgi/demo.en.html)
[The demo](https://taisukey.github.io/ohgi/demo.en.html) — an engine assembly as a fan, with its breakdown.

[![Gauges — shares and the weighed proportion](assets/shot-gauge.en.png)](https://taisukey.github.io/ohgi/sample-gauge.en.html)
[Gauges](https://taisukey.github.io/ohgi/sample-gauge.en.html) — one ring per group, one ring for how much is weighed; what is unknown stays as red hatching.

[![Photo BOM — the fan with part photos](assets/shot-photo.en.png)](https://taisukey.github.io/ohgi/demo-photo.en.html)
[Photo BOM](https://taisukey.github.io/ohgi/demo-photo.en.html) — the focused part's photo in the centre, thumbnails in the breakdown.

> keifu-family: view layer · stable

**ohgi's seat in the family: the whole at a glance.** It answers
"what is this tree made of, and where does it bulge?" in one static
picture. For drilling in — making one part the whole and re-measuring
against it — that is [holon](https://github.com/taisukey/holon)'s seat.

**A dependency-free sunburst chart library in a single file** — the same tree also draws as an icicle chart.

- **One file, 22.4 KB gzip** (`ohgi.js`, 78.0 KB raw, including the Excel reader; zlib,
  KB = 1,024 bytes) — one render call,
  no build step, no framework
- **Runs on old browsers** — plain ES5-style code, verified on
  a 2012 iPad-class device
- **Zero dependencies** — nothing else arrives with it
- **Measured** — layout of 10,101 nodes in 17.4 ms (Node,
  median of 5; 2026-12-15)
- **Two shapes, one division** — the same layout drawn as a fan
  (sunburst) or as stacked bands (icicle)
- **BOM in** — build the tree from parts × quantities with `fromEdges`

> ohgi — pass it a tree, it opens as a fan.
> Concept: symmetria — part and whole in balance.

It also speaks the keifu grammar directly: `Ohgi.fromKeifu(data)` takes `{ nodes, edges }` exactly as keifu, keifu-tui and keifu-mcp speak it.

## Example

A bicycle as a parts tree — groups, parts and quantities, built
with `fromEdges` (a leaf's weight is the product of quantities
along its path: 28 spokes per wheel, 4 brake pads, 2 pedals).

![A bicycle parts tree drawn with ohgi](assets/example-bicycle.en.svg)

The generator page is `example-bicycle.en.html` in this repo.

## Install

```sh
npm install @taisukey/ohgi
```

```html
<script src="https://cdn.jsdelivr.net/npm/@taisukey/ohgi@0.12.0/ohgi.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@taisukey/ohgi@0.12.0/ohgi.en.js"></script>
```

Or copy `ohgi.js` into your project — it is one file, MIT licensed.
Handwritten TypeScript declarations ship as `ohgi.d.ts`. The UI
words are Japanese by default; load `ohgi.en.js` after `ohgi.js`
and pass `{ strings: Ohgi.enStrings }` for English.

**For coding agents:** a skill is included — `npx skills add taisukey/ohgi`
teaches your agent the edges/rows/CSV inputs, fan vs icicle, and the
non-features, so it writes ohgi data without guessing.
Agent-readable summary: [llms.txt](https://taisukey.github.io/ohgi/llms.txt) · [llms-full.txt](https://taisukey.github.io/ohgi/llms-full.txt)

## Use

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

- A leaf's weight is its `value` (default 1). An inner arc's weight
  is the sum of the leaves under it.
- Clicking an arc — or a row in the breakdown on the right — focuses
  that part and re-opens it from the centre. Clicking the centre
  goes one level back. Keyboard: Enter / Space.
- Labels are drawn along the arc, only when they fit. A part too
  small to label is named, with its share, in the breakdown instead
  — nothing is silently dropped.

## From a BOM

For parts-list data ("part × quantity"), build the tree with
`fromEdges` first. A leaf's weight is the product of the quantities
along its path.

```js
var tree = Ohgi.fromEdges(
  { eng: { label: "Engine ASSY" }, cyl: { label: "Cylinder" } },
  [ ["eng", "cyl", 1] ],
  "eng"
);
Ohgi.render(el, tree, { size: 520 });
```

Working examples are in `demo.en.html` (example 1: an engine
assembly's composition; example 2: the same engine in icicle mode;
example 7: a staffing composition). The
[playground](https://taisukey.github.io/ohgi/playground.en.html)
switches sample datasets — engine BOM, bicycle, washing machine,
chair, IoT sensor — and downloads their CSV / JSON.
- [Showcase: camp, camera, coffee](https://taisukey.github.io/ohgi/sample-showcase.en.html)
- [Gauges: shares and the weighed proportion](https://taisukey.github.io/ohgi/sample-gauge.en.html)
- [Photo BOM: parts with photos](https://taisukey.github.io/ohgi/demo-photo.en.html)
- [The missing-value grammar](https://taisukey.github.io/ohgi/docs/missing.en.html)
- [Example: a bicycle parts tree](https://taisukey.github.io/ohgi/example-bicycle.en.html)
Beyond parts, the [meeting / API usage sample](https://taisukey.github.io/ohgi/sample-meeting.en.html)
shows speaking time, endpoint share, and time share with missing values.

## Rows and CSV

Parent-child rows (the shape of a spreadsheet BOM) and CSV text
import directly, with the same semantics as holon — value counts
on leaves only, inner totals are sums:

```js
var tree = Ohgi.fromCSV("id,parent,name,value\nr,,root,\na,r,A,2\n");
Ohgi.render(el, tree);
```

`Ohgi.fromRows([{ id, parent, name, value, img? }])` takes the
same rows as objects. Importers report bad input by name —
unknown parents, missing ids, non-finite values, extra CSV
cells — instead of silently dropping parts.

An `.xlsx` workbook imports too — the only async importer,
because browsers inflate asynchronously:

```js
var tree = await Ohgi.fromXLSX(await file.arrayBuffer(),
  { filename: file.name });
```

Same header vocabulary as CSV — `label` is the `name` alias and
`qty` the `value` alias (`id,label,kind,group,day,parent,qty,
code,note` is the shipped `ohgi-template.xlsx`; kind/group/day/
code ride along on the nodes). The reader is
minimal and read-only: first visible sheet (or
`options.sheet`), formulas read as their cached values and
never evaluated, external links, hyperlinks and macros never
opened, zip and string sizes capped before anything inflates.
`.xls`, `.xlsm` and `.xlsb` are refused by name — save as
`.xlsx` or CSV. In Node, pass `options.inflate` (raw deflate
in, bytes out, e.g. `zlib.inflateRawSync`); browsers use
`DecompressionStream`.

## Diff against a previous version

```js
Ohgi.render(el, currentTree, { diff: previousTree });
```

Draws the current tree with the revision made visible: additions
outlined in vermilion, removals kept as ink ghosts at their old
size, changes named in the breakdown, and a one-line summary
(additions / removals / changes, counted as places to look).
`Ohgi.diffTrees(a, b)` is the pure half — it returns the merged
tree and the counts, with the same vocabulary as holon
(new / gone / changed / same).

## Photo BOM

Give a node `img`, `href` and `note` and the chart becomes a
parts shelf: the fan's centre shows the focused part's photo —
framed, the whole picture visible, never cropped — breakdown
rows carry thumbnails, and a click opens a quick view with the
photo, the note and a button to the part's own page.
`demo-photo.en.html` is a working sample.

## Marks and the decision list

```js
Ohgi.render(el, tree, { marks: { head: "flag" }, onMark: save });
```

With `marks` passed, every breakdown row gains a small chip that
cycles a mark — none → **flag** (?) → **decided** (✓) →
**rejected** (×). Marked nodes gather into a decision list at
the foot of the panel, exportable as CSV or JSON: the chart
hands over what was decided, ready to become an order, a meeting
or an estimate. `Ohgi.decisionList(tree, marks)` and
`Ohgi.marksToCSV(rows)` are the pure halves. Mark keys are node
ids, or the name path from the root when a node has no id.

## Icicle mode

```js
Ohgi.render(el, data, { mode: "icicle" });
```

The division is identical to the fan's; only the drawing changes —
rectangles in bands instead of arcs. Labels sit horizontally and
read left to right, which suits long names (engine parts, for
example) that fight tangential labels in a fan.
The name is the English word *icicle* (pronounced EYE-si-kul):
in the vertical form the bands hang like icicles.

## Gauges

The same tree as rings, for two questions the fan does not ask:

```js
Ohgi.gauge(el, data, { unit: "g" });         // one ring per top-level part
Ohgi.gaugeCoverage(el, data, { unit: "g" }); // one ring: how much is known
```

- `gauge` draws each top-level part's share of the **known** total
  as an arc, with the value at the centre. A part that is entirely
  missing keeps an empty, hatched ring instead of vanishing.
- `gaugeCoverage` draws how much of the whole is known. The
  denominator includes the placeholders missing parts stand in
  with, so the share is an approximation and the caption says
  "about". The unknown rest stays on the ring as red hatching;
  it is counted in no total.
- Data is a tree, or an explicit segment list
  (`[{ name, value } | { name, missing }]`). Totals and shares are
  always computed by `Ohgi.gaugeLayout(data)` (pure, no DOM) —
  callers never pass them.
- Options: `size`, `unit`, `strings`, `roll` (an odometer roll of
  the centre numbers; off by default, and always off under
  `prefers-reduced-motion`). Colour is not an option: ink arcs,
  red hatching for the missing.
- Both return `{ toSVG(), destroy(), layout }`.

## Options

| Name | Default | What it does |
|---|---|---|
| `size` | 560 | Side of the chart (px) |
| `palette` | built-in 8 colours | Colour per top-level branch (used as signs) |
| `monochrome` | false | Draw in ink only, with shades |
| `legend` | true | Show the breakdown on the right |
| `fontSize` | 12 | Label size |
| `onFocus` | — | Called when focus moves |
| `mode` | "fan" | "fan" = sunburst / "icicle" = bands |
| `width` / `bandHeight` | 720 / 34 | Icicle width and band height |
| `orientation` | "horizontal" | Icicle only: "vertical" transposes the bands — depth runs left to right as columns, shares run down the vertical axis. Labels use real vertical writing (kanji/kana upright; Latin runs turn sideways as one block, the standard Japanese behaviour). Prototype; adoption undecided |
| `height` | 520 | Vertical icicle total height |
| `diff` | — | Previous tree; draws the revision (see Diff) |
| `marks` / `onMark` | — | Decision marks (see Marks) |
| `strings` | Japanese | UI words; override any subset (the English demos show the full set) |

In vertical icicle mode, a node may carry an `img` URL: the image is
drawn at the head of its segment with the vertical label below it —
a visual index. Segments too short for both keep the image and let
the legend carry the name. Column width (`bandHeight`) of about 48
or more suits this.

Returns: `{ focus(node), back(), toSVG(), destroy(), layout }`
(`layout` is the snapshot taken at render time).

## Tests

```
node test/layout.test.js
node test/gauge.test.js
node test/check_fromkeifu.mjs
```

The layout (weights, angles, depths) is a pure function that never
touches the DOM, available on its own as `Ohgi.layout(data)`.
Measured 2026-12-15: layout takes 1.4 ms at 1,025 nodes and
17.4 ms at 10,101 nodes (Node, median of 5).

## Non-features

What ohgi deliberately leaves out — the other half of the spec:

- **No finished documents.** It never generates forms, orders
  or documents themselves; the work ends at the hand-off.
- **No framework skin in the core.** One plain JavaScript file;
  skins live outside the core.
- **No fetching, servers or tracking.** Your data stays where
  you put it.
- **No silent data loss.** Input it cannot use is reported,
  never quietly dropped.
- **No new setting without a removal.** A setting is added only
  together with a proposal for what it replaces.
- **No multi-parent graphs.** Single-parent trees only;
  relations with several parents are keifu's seat.
- **No forced labels.** A label that does not fit its arc is
  not drawn; the legend and the breakdown carry the name.

## Logo

The mark and its rules are in [docs/logo.md](docs/logo.md).

## The family

One grammar, a renderer for each role:

- [keifu](https://github.com/taisukey/keifu) — 2D in the browser, to read
- [keifu-3d](https://github.com/taisukey/keifu-3d) — 3D, to look at
- [keifu-tui](https://github.com/taisukey/keifu-tui) — the terminal, to check from a shell
- [keifu-mcp](https://github.com/taisukey/keifu-mcp) — for AI tools to query the lineage (Model Context Protocol)
- [keifu-balloon](https://github.com/taisukey/keifu-balloon) — the expression layer, to play back
- [keifu-quicklook](https://github.com/taisukey/keifu-quicklook) — Quick Look in Finder, to glance
- ohgi — sunburst / icicle views of the same trees (this repo)
- [holon](https://github.com/taisukey/holon) — tree exploration where every part can become the whole
- [chatmap](https://github.com/taisukey/chatmap) — a skill that maps chat threads
- The grammar itself: [keifu grammar 1](https://taisukey.github.io/keifu/grammar.html) — the spec in words, with the JSON Schema and the conformance guide.


## License

MIT. See [LICENSE](LICENSE). Contributions are welcome — see
[CONTRIBUTING.md](CONTRIBUTING.md). Accessibility notes are in
[ACCESSIBILITY.md](ACCESSIBILITY.md).

Maintained by [Studio Tico](https://studiotico.com/).
