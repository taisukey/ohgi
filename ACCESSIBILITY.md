# Accessibility

What ohgi does — and does not — do about accessibility, stated
plainly so nobody has to guess. This document describes the
current ohgi (fan and icicle modes, and the gauge components). If you find a gap that is
not listed here, please open an issue.

## What works

- **Everything is real DOM.** The chart is inline SVG with real
  `<text>` labels, not pixels on a canvas. Find-in-page works, and
  the content is present in the document for assistive technology
  to reach.
- **The same data has a non-graph view.** The breakdown on the
  right is ordinary HTML: every child of the focused node is listed
  with its name and its share, sorted by share. A part too small
  to label in the chart is named there instead — nothing is
  conveyed by arc size or colour alone, and nothing is silently
  dropped.
- **Keyboard operation in the chart.** Arcs (fan) and bands
  (icicle) that have children are focusable (`tabindex="0"`) and
  activate with Enter or Space to focus that part; the centre
  (or the icicle root band) activates the same way to go back
  one level, and carries a button role and label. Breakdown rows
  with children are likewise focusable and activate with Enter
  or Space, as is the "back one level" row.
- **The chart announces its subject.** The SVG carries
  `role="group"` and an `aria-label` naming the root, extended
  with the focused part's name as focus moves.
- **The quick view is a dialog.** It carries `role="dialog"` and
  the part's name, moves focus to its close button on open, and
  closes with Escape or a click outside the card.
- **Marks are real buttons.** The mark toggle in each breakdown
  row is a `<button>` whose label states the current mark.
- **One opt-in animation, off by default.** The fan and icicle
  render instantly and have no transitions. The gauge components
  can roll their centre numbers like an odometer, only when the
  caller passes `roll: true`; under `prefers-reduced-motion` the
  roll never runs and the numbers simply land. Nothing else
  moves.
- **Gauges keep their numbers in text.** Each ring carries its
  part's name, value and share as real text beside it, and the
  SVG's `aria-label` states name, value and share as a sentence;
  the coverage ring's label states the known share. A share is
  never carried by arc length alone.
- **Colour is a sign, not the only channel.** Branch colours mark
  the top-level branch; every part also carries a text label or a
  named row in the breakdown. A `monochrome` option draws in ink
  and shades only.
- **UI words are replaceable.** All built-in labels (breakdown,
  back, marks, diff summary, quick view) default to Japanese and
  can be overridden through `options.strings`; the English demos
  show the full set.

## Known gaps

- **Leaf arcs and bands are not focusable.** Only parts with
  children take keyboard focus in the chart; leaves are reached
  through the breakdown rows, which carry the same names and
  shares in linear form.
- **Screen-reader support is best-effort.** Labels are exposed as
  text, but the tree's spatial structure is not described in
  words. The breakdown carries the focused level's information in
  linear form and is the recommended reading path.
- **Arc accessible names are the part names only.** Percentages
  live in the breakdown rows, not in the arcs' names.
- **Focus is not restored after the quick view closes.** Focus
  moves to the close button on open; on close it returns to the
  document body rather than the thumbnail that opened it.

## The demo pages

`demo.html` / `demo.en.html` and the playgrounds follow the same
approach: real text, native controls, and no tracking.
