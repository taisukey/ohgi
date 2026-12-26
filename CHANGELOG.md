# Changelog

## 0.12.0 — 2026-12-26

- Gauges: the composition as rings, callable as components.
  `Ohgi.gaugeLayout(data)` (pure) computes each top-level part's
  share of the known total, and how much of the whole is known;
  `Ohgi.gauge(el, data, options)` draws one small ring per part,
  `Ohgi.gaugeCoverage(el, data, options)` one big ring for the
  known share. Data is a tree, or an explicit segment list
  (`[{ name, value } | { name, missing }]`). The unknown share
  stays on the ring as red hatching and is counted in no total;
  the coverage denominator includes the missing placeholders, so
  the share is stated as an approximation ("about"), never as an
  exact figure. The centre numbers can roll like an odometer
  with `roll: true` — off by default, and always off under
  `prefers-reduced-motion`; ACCESSIBILITY.md is revised to say
  so. Tests: `test/gauge.test.js`.

## 0.11.0 — 2026-12-16

- Conformance fixture synced with keifu-tui (missing-qty cases).
  An edge carrying `missing` is now refused by name in
  `fromEdges` / `fromKeifu` instead of silently composing as
  qty 1; missing quantities belong to keifu-tui / keifu-mcp.

- Missing values: a leaf whose value is not known yet can say
  why — `missing: "unpriced" | "unweighed" | "unknown"` — and is
  drawn as a hatched placeholder segment with no share, instead
  of vanishing like a zero or a blank. Accepted by trees,
  `fromRows`, `fromCSV`, and `fromXLSX` (a `missing` column;
  header row required); `fromEdges` / `fromKeifu` refuse it by
  name, since quantities need a different grammar. Guide:
  `docs/missing.md` / `docs/missing.en.md`, including a map of
  what each kind of blank does.
- Fix: self-closing blank cells in XLSX (`<c r="B2" />`, as
  openpyxl and styled blanks write them) no longer swallow the
  next cell and shift every later column.
- Sample datasets move to `samples/` (20 files); the playground
  embeds its copies, so downloads are unchanged.

## 0.10.1 — 2026-12-15

- Expression review fixes across README and demo pages; English UI
  strings now ship as `ohgi.en.js` (`Ohgi.enStrings`), the XLSX
  template and Japanese README join the npm package, and the
  playground gains washing-machine, chair, and IoT-sensor samples.

- `Ohgi.fromXLSX(arrayBuffer, options?)` — a minimal read-only
  XLSX importer, the one async importer (browsers inflate via
  `DecompressionStream`; Node injects `options.inflate`).
  Same header vocabulary and row semantics as CSV;
  `ohgi-template.xlsx` ships the
  `id,label,kind,group,day,parent,qty,code,note` header with
  one example row (regenerate with
  `node tools/make-ohgi-template.mjs`). Formulas read as
  cached values only; external links, hyperlinks and macros
  are never opened; zip entry/size/ratio limits are judged
  from the central directory before inflating; DOCTYPE/DTD
  is refused on sight. `.xls` / `.xlsm` / `.xlsb` are refused
  by name with save-as guidance.

## 0.10.0 — 2026-12-15

- Budget: the series budget for ohgi is revised to 13.5 KB
  gzip (taisukey, 2026-12-15, same line as holon); this
  release measures 13.3 KB gzip with all of the below.
- `Ohgi.fromKeifu(data)` speaks the keifu grammar directly:
  `{ nodes, edges }` exactly as keifu, keifu-tui and keifu-mcp
  speak it. Same steel.
- Inspection round (2026-12-15), ten loops. The importers and
  the pure functions now report bad input by name instead of
  dropping parts silently or dying with raw TypeErrors:
  unknown-node edges, duplicate node ids, id `0` edges (lost
  before), NaN / negative quantities and values, rows without
  id, unknown parents, self-parents, empty input, extra CSV
  cells, duplicate CSV headers, null trees, non-array children,
  cyclic or shared subtrees, and trees too deep to walk.
  Shared-part expansion in `fromEdges` is capped at 200,000
  built nodes with a named error instead of an out-of-memory
  crash on deep diamonds of shared subassemblies.
- Diff: a part that became a leaf keeps its current value; the
  removed places under it are counted in the summary instead
  of ghost children hollowing the segment out.
- Quick view: `href` is allowlisted (relative, http, https,
  mailto) after stripping control characters, so
  `java\nscript:` gets no button.
- `options.strings` replaces every built-in UI word (Japanese
  by default). English twins of the demo, photo demo and
  playground ship alongside, with an English engine BOM sample.
- Breakdown rows and the back row are keyboard-operable; the
  centre / root band carries a button role and label; the
  SVG's aria-label follows focus; the quick view focuses its
  close button. ACCESSIBILITY.md rewritten to match the code
  (it still described 0.2.0 and claimed `role="img"`).
- `destroy()` removes the Escape listener and the handle goes
  quiet afterwards. Empty palettes and non-positive sizes fall
  back to defaults instead of drawing `fill="undefined"`.
- Layout weighs each subtree once: a 2,000-deep chain went
  from 2.1 s to 8 ms; 10,101 nodes measure 17.4 ms.
- `ohgi.d.ts` ships with the package (`types` field).
- Repo hygiene: `.DS_Store` untracked, `tests/` merged into
  `test/`, the fromKeifu check loads ohgi from the repo instead
  of a hardcoded machine path, demo image paths fixed (they
  pointed at files that do not exist), favicons on demo pages.

## 0.9.0 — 2026-12-09

- Pre-release review fixes (independent reviews, two rounds of
  probes). The importers no longer lose data silently:
  - `fromCSV` / `fromRows` carry `href` and `note` through (the
    photo BOM's quick view needs them); CSV also accepts a
    `photo` column name for `img`.
  - Header detection is an exact column-name match (two or more),
    never a substring guess — a headerless file whose first part
    name contains "id" no longer loses the whole dataset, and
    synonym headers (`code` / `label` / `qty`) work.
  - Duplicate row ids keep the first row instead of crashing.
  - `fromEdges`: a child shared by two parents (the ordinary
    BOM case) is cloned per occurrence and keeps its per-path
    weight; extra parentless roots are wrapped, not dropped;
    cycles are reported with an Error in both importers instead
    of overflowing the stack or silently amputating a subtree.
  - `diffTrees` keeps `href` / `note` on the merged tree.
- Photo layer: the centre photo no longer swallows clicks when
  focused below the root (clicks reach the back-navigation ring);
  the centre image also sets `xlink:href` (old Safari); the
  quick view positions without `inset`, sizes its photo without
  `object-fit`, is a `role="dialog"` card and closes on Escape.
- The legend mark chip is now a real `<button>` with an
  accessible name.
- Real photos in the demo: `demo-photo.html`, the sample BOM and
  the Playground now use seven CC-licensed photos from Wikimedia
  Commons (`demo-img/`, credits in `demo-img/CREDITS.md`); the
  line icons remain for parts without a photo.
- Budget: the series budget for ohgi is revised to 11 KB gzip
  (as holon's was), and the file measures 39.0 KB raw /
  11.0 KB gzip with all of the above included.
- Second review round added:
  - A focus with a single child now renders: an arc spanning
    exactly 2π has identical start/end points and SVG draws
    nothing, so full annuli are drawn as two half arcs.
  - Diff labels now use the same (union) denominator as the
    geometry — wedges include ghosts at their A weight, so
    titles and legend shares match the picture; the legend
    still shows explicit now/before shares for changed nodes.
  - Leaf `value: 0` is honoured (share 0); negative values
    clamp to 0; an all-zero tree stays finite (no NaN shares).
    A `qty` of 0 in `fromEdges` is a real quantity, not a 1.
  - The SVG root is `role="group"`, not `role="img"`, so
    interactive segments stay exposed to assistive tech; the
    icicle root bars are keyboard-operable like the fan centre.
  - Known limitation: mark keys for id-less nodes are name
    paths, so two same-named siblings share a key.
- Tests: 37 cases (19 new regression cases for the above).

## 0.8.0 — 2026-12-08

- Photo BOM: nodes may carry `img` / `href` / `note`. The fan's
  centre shows the focused part's photo (framed, whole picture
  visible, vermilion ring); breakdown rows gain thumbnails;
  clicking a thumbnail or the centre photo opens a quick view —
  framed photo, name, note, and an "open part page" button.
  Trial sample: `demo-photo.html` with `img/` line icons.
- Size honesty: the photo layer takes the file to 38.9 KB raw /
  10.8 KB gzip — over the series' 10 KB budget by about 0.8 KB.
  The measured figure is what the README carries.

## 0.7.0 — 2026-12-07

- Marks and decision list (M3, series spec `series-m3-spec.md`):
  pass `marks` (and optionally `onMark`) to `render` and each
  breakdown row gains a mark chip cycling none → flag (?)
  → decided (✓) → rejected (×). Marked nodes collect into a
  decision list in the panel, exportable as CSV / JSON.
  Pure halves: `Ohgi.decisionList(tree, marks)` and
  `Ohgi.marksToCSV(rows)`. Mark keys are node ids, falling back
  to the name path from the root.
- Fix: `fromEdges` now keeps each node's `id` on the built tree
  (it was dropped, so id matching in diff/marks silently fell
  back to names for BOM data).
- File: 35.0 KB raw / 9.8 KB gzip — inside the 10 KB series
  budget, with little headroom left.

## 0.6.0 — 2026-12-07

- Composition diff (series spec, shared with holon):
  `Ohgi.diffTrees(a, b)` returns `{ tree, summary }` — B with gone
  ghosts spliced in at their A positions, every node carrying
  `_diff` (new/gone/changed/same), `_prevTotal` and `_totalB`.
  Children match by id first, else by name. Summary counts places
  to look, not propagations.
- `Ohgi.render(el, b, { diff: a })` draws it in all three faces:
  new in a vermilion outline, gone as an ink ghost with a dashed
  outline sized by A, changed named in the breakdown as
  "now x% (was y%)", and a headline "追加 n ・ 削除 n ・ 変更 n".
- File: 28.1 KB raw / 8.0 KB gzip (series budget: 10 KB gzip).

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
