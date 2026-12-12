[English](README.md) · [日本語](README.ja.md)

# ohgi

<p align="center">
  <img src="assets/logo-b-fan.svg" alt="ohgi — a folding fan opening" width="180">
</p>

A sunburst viewer for the composition of a tree — pass it a tree,
it opens as a fan.

**ohgi's seat in the family: the whole at a glance.** It answers
"what is this tree made of, and where does it bulge?" in one static
picture. For drilling in — making one part the whole and re-measuring
against it — that is [holon](https://github.com/taisukey/holon)'s seat.

**A dependency-free sunburst chart library in a single file** — the same tree also draws as an icicle chart.

- **One file, 11.0 KB gzip** (`ohgi.js`, 39.0 KB raw) — one call,
  no build step, no framework
- **Runs on old browsers** — plain ES5-style code, in the class
  verified on a 2012 iPad
- **Zero dependencies** — nothing else arrives with it
- **Measured** — layout of 10,101 nodes in 38 ms (node, median
  of 5; series bench)
- **Two shapes, one division** — the same layout drawn as a fan
  (sunburst) or as stacked bands (icicle)
- **BOM in** — build the tree from parts × quantities with `fromEdges`

> ohgi — pass it a tree, it opens as a fan.
> Concept: symmetria — part and whole in balance.

Status: published on npm as @taisukey/ohgi. "ohgi" is a working
name, paired with the concept word symmetria.

It also speaks the keifu grammar directly: `Ohgi.fromKeifu(data)` takes `{ nodes, edges }` exactly as keifu, keifu-tui and keifu-mcp speak it.

## Example

A bicycle as a parts tree — groups, parts and quantities, built
with `fromEdges` (a leaf's weight is the product of quantities
along its path: 28 spokes per wheel, 4 brake pads, 2 pedals).

![A bicycle parts tree drawn with ohgi](assets/example-bicycle.en.svg)

The generator page is `example-bicycle.en.html` in this repo
(the Japanese README uses the Japanese-labelled twin).

## Use

```html
<script src="ohgi.js"></script>
<div id="stage"></div>
<script>
  Ohgi.render(document.getElementById("stage"), {
    name: "All",
    children: [
      { name: "A", value: 3 },
      { name: "B", children: [ { name: "B1", value: 1 }, { name: "B2", value: 1 } ] }
    ]
  });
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

Working examples are in `demo.html` and `playground.html` — the playground switches sample datasets (engine BOM, bicycle) and downloads their CSV / JSON (example 1: an engine assembly's
composition; example 2: a staffing composition; example 3: the same
engine in icicle mode).

## Rows and CSV

Parent-child rows (the shape of a spreadsheet BOM) and CSV text
import directly, with the same semantics as holon — value counts
on leaves only, inner totals are sums:

```js
var tree = Ohgi.fromCSV("id,parent,name,value\nr,,root,\na,r,A,2\n");
Ohgi.render(el, tree);
```

`Ohgi.fromRows([{ id, parent, name, value, img? }])` takes the
same rows as objects.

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
`demo-photo.html` is a working sample.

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

In vertical icicle mode, a node may carry an `img` URL: the image is
drawn at the head of its segment with the vertical label below it —
a visual index. Segments too short for both keep the image and let
the legend carry the name. Column width (`bandHeight`) of about 48
or more suits this.

Returns: `{ focus(node), back(), toSVG(), destroy(), layout }`

## Tests

```
node test/layout.test.js
```

The layout (weights, angles, depths) is a pure function that never
touches the DOM, available on its own as `Ohgi.layout(data)`.
Measured on the keifu series board (2026-12-06): layout takes
2.5 ms at 1,025 nodes and 36.6 ms at 10,101 nodes (Node, median
of 5).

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

Roles decided 2026-12-07. **B, the folding fan, is the signboard**
(the mark above; E is its wordmark form) — its ribs are the layers,
its opening angle the composition. **A, the full sunburst, is the
icon** — it survives at 16 px, where the fan's ribs collapse;
D is A set in an app-icon tile.

<p>
  <img src="assets/logo-a-sunburst.svg" alt="A — full sunburst icon" width="120">
  <img src="assets/logo-d-appicon.svg" alt="D — A in an app-icon tile" width="120">
  <img src="assets/logo-e-wordmark.svg" alt="E — wordmark" width="240">
</p>

Ink and paper, with one strong colour: vermilion `#e8481f`.
A dark-background variant of A is in `assets/` as well.

## The family

One grammar, a renderer for each role:

- [keifu](https://github.com/taisukey/keifu) — 2D in the browser, to read
- [keifu-3d](https://github.com/taisukey/keifu-3d) — 3D, to look at
- [keifu-tui](https://github.com/taisukey/keifu-tui) — the terminal, to check from a shell
- [keifu-mcp](https://github.com/taisukey/keifu-mcp) — MCP, for agents to ask the lineage
- ohgi — sunburst / icicle views of the same trees (this repo)
- [holon](https://github.com/taisukey/holon) — tree exploration where every part can become the whole

Not an all-in-one charting library — a craftsman's toolbox. Each tool
does one job, shares the same steel (the grammar), and adding a tool
never makes the others heavier.

## License

MIT. See [LICENSE](LICENSE). Contributions are welcome — see
[CONTRIBUTING.md](CONTRIBUTING.md). Accessibility notes are in
[ACCESSIBILITY.md](ACCESSIBILITY.md).
