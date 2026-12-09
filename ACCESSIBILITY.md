# Accessibility

What ohgi does — and does not — do about accessibility, stated
plainly so nobody has to guess. This document describes ohgi 0.2.0
(fan and icicle modes). If you find a gap that is not listed here,
please open an issue.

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
  (icicle) are focusable (`tabindex="0"`) and activate with Enter
  or Space to focus that part; the centre also activates with
  Enter or Space to go back one level.
- **The chart announces its subject.** The SVG carries `role="img"`
  and an `aria-label` naming the root.
- **No animation to reduce.** ohgi renders instantly and has no
  transitions, so there is no motion that needs a
  `prefers-reduced-motion` accommodation.
- **Colour is a sign, not the only channel.** Branch colours mark
  the top-level branch; every part also carries a text label or a
  named row in the breakdown. A `monochrome` option draws in ink
  and shades only.

## Known gaps

- **Breakdown rows are pointer-first.** Rows with children respond
  to clicks, but they are not keyboard-focusable yet. Keyboard
  users reach the same focus operation through the arcs and bands
  in the chart.
- **Screen-reader support is best-effort.** Labels are exposed as
  text, but the tree's spatial structure is not described in
  words. The breakdown carries the focused level's information in
  linear form and is the recommended reading path.
- **Arc accessible names are the part names only.** Percentages
  live in the breakdown rows, not in the arcs' names.

## The demo page

`demo.html` follows the same approach: real text, native controls,
and no tracking.
