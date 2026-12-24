# The missing-value grammar — rules and guide

How to keep a part whose value is not known yet in the picture,
instead of letting it vanish as zero. Written so holon can take
the same words later.

The family's one spec for the grammar is
[keifu grammar 1](https://taisukey.github.io/keifu/grammar.html);
this guide is its missing-value part, for leaf values.

## The idea

- **Missing is not zero.** Zero means "known to be nothing";
  missing means "not known yet". They get different shapes.
- Three words only. Naming the reason is the point; a missing
  value without a reason is not placed.

  | Word | Meaning | Shown as |
  |---|---|---|
  | `unweighed` | not weighed yet | 未計量 / unweighed |
  | `unpriced` | not priced yet | 未見積り / unpriced |
  | `unknown` | unknown, reason included | 不明 / unknown |

- **The size is a placeholder.** A missing segment is drawn
  hatched with a dashed outline and shows no share. Its
  placeholder size is half the median known leaf, and the
  breakdown says so ("N missing (size is a placeholder)").
  The picture itself carries the mark that this is not a
  measurement.

## Which inputs accept it

| Entrance | Missing | Why |
|---|---|---|
| Tree (`{name, value?, children?}`) | yes, `missing` on a leaf | value composition |
| `fromRows` | yes, `missing` on a row | value composition |
| `fromCSV` | yes, a `missing` column | value composition |
| `fromXLSX` | yes, a `missing` column | value composition, same path as CSV |
| `fromEdges` / `fromKeifu` | no | quantity composition; what is missing there is a quantity, which needs a different grammar |

Putting `missing` on a `fromEdges` node throws a named error
instead of being silently ignored.

## With your own data

### CSV (from a spreadsheet)

Add a `missing` column next to `value`, and write the reason on
rows that have no value. Rows with a value stay blank there.

```csv
id,parent,name,value,missing
eng,,Engine assembly,,
case,eng,Crankcase,1240,
carb,eng,Carburettor,,unpriced
pin,eng,Piston pin,,unweighed
```

### Excel (.xlsx)

Add a `missing` column to the sheet. It reads exactly like CSV.

| id | parent | name | value | missing |
|---|---|---|---|---|
| eng | | Engine assembly | | |
| case | eng | Crankcase | 1240 | |
| carb | eng | Carburettor | | unpriced |

This needs a header row. A headerless sheet has fixed column
positions (7 columns) and nowhere to put `missing`. Exporting
the same sheet as CSV works identically; existing columns stay
as they are.

### JSON / rows

```js
Ohgi.fromRows([
  { id: "eng",  name: "Engine assembly" },
  { id: "case", parent: "eng", name: "Crankcase", value: 1240 },
  { id: "carb", parent: "eng", name: "Carburettor", missing: "unpriced" }
]);
```

### A tree written directly

```js
{ name: "Carburettor", missing: "unpriced" }
```

## Troubleshooting

**A row with a blank value shows up as a tiny segment.**
Blank is not missing. A leaf without a value is drawn with
weight 1, as before. If it is not known yet, write the reason
in `missing`. Left blank, it looks like a small part.

**It complains `has both value and missing`.**
A value and a missing reason cannot both stand. When the value
becomes known, remove `missing`; when it becomes unknown,
remove the value. A row with both leaves the machine no way to
decide which is right.

**It complains `missing of "x" is not unpriced / unweighed / unknown`.**
A misspelling (for example `unweidhed`). Only the three words
are accepted. If a new reason seems needed, park it as
`unknown` first; growing the vocabulary is a family decision.

**I put `missing` on a parent row and nothing shows.**
Missing is a leaf word. A parent's size is the sum of its
children, so a parent's own missing has no meaning. Put it on
the leaves below; the breakdown adds the count to the parent
row, like "6% (2 missing)".

**The shares do not add up to 100%.**
Missing segments take placeholder room, so known shares shrink
by that much. That is the design: as missing values fill in,
the shares approach the measured ones. For the known-only
total, use `layout(tree).knownTotal`.

**The placeholder segment looks too wide / too narrow.**
Its size is half the median known leaf. With only a few known
parts, or extreme spread, the placeholder is not stable to
read. Read the count and the reasons, not the size.

**Every leaf is missing.**
There is no yardstick for the placeholder, so every segment is
the same hatched size. As a picture it says "nothing is known
yet" at a glance, which is correct.

**I want to combine it with diff (previous version).**
Unverified. When a part that was missing gains a value, is
that "added" or "changed"? That vocabulary decision comes
first.

## A map of blanks

The same parts table with only the blank moved. The living
example is the prototype `demo-blanks.html` (four panels).

| Written as | The picture | How to read it |
|---|---|---|
| CSV `carb,eng,Carburettor,,` (value blank, missing blank) | segment barely visible, breakdown 0% | **The misleading shape.** Drawn with weight 1, indistinguishable from value 0 |
| CSV `carb,eng,Carburettor,,unpriced` | hatched segment, "unpriced" in the breakdown | The right shape; the gap has a place and a reason |
| CSV `carb,eng,Carburettor,0,` | segment gone, breakdown 0% | "Known to be nothing." Only the writer's intent differs from blank |
| CSV `carb,eng,Carburettor,480,unpriced` | not drawn, an error | Both written is stopped by name |
| JSON with no `value` key / `value: null` / `value: ""` | same as CSV blank (weight 1) | All three are the same. If unknown, write `missing` |
| A parent row's blank value | drawn as the children's sum | Normal; a parent's value is never used |
| Blank `name` | an unnamed segment, blank breakdown row | Drawn but unreadable. Always write the name |
| A CSV with no `missing` column at all | as before | The column is optional; missing only acts when added |

In one line: **blank and zero cannot be told apart in the
picture.** So "not known yet" is written as a reason, not as a
blank.
