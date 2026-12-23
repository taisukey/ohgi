# Contributing to ohgi

Thank you for your interest. ohgi is a small project maintained by
one person, so small and focused contributions are the most welcome
kind.

## Reporting bugs

- Please check the existing Issues first.
- Include what you expected, what actually happened, the steps to
  reproduce it, and your environment (OS, browser, Node version).
  A minimal example tree helps a lot.

## Suggesting a feature

Open an Issue and describe the use case first, before writing code.
A short conversation up front saves us both time. ohgi does one
job — the composition of a tree, at a glance — in two shapes (fan
and icicle) that share one layout. Features are judged against
that.

## Sending a pull request

1. Fork the repository and work on a topic branch.
2. Keep the change small: one topic per pull request.
3. In the description, say what changed, why, and how you verified
   it. There is no build step — run `node test/layout.test.js` and
   open `demo.html` in a browser and check both modes.
4. ohgi is dependency-zero and single-file by design. Pull
   requests that add a runtime dependency, or split the library
   into modules, will not be accepted. The layout must stay a pure
   function that never touches the DOM.
5. Size is a feature. The core (fan, icicle, importers) is held
   to a gzip budget; the Excel reader rides in the same file and
   is counted separately in the README's measured size. If a
   change grows the file, say so in the description and why it
   is worth it.

## AI-assisted contributions

Using AI tools is fine, and there is no need to hide it — please
mention it in the pull request. You are responsible for what you
submit: understand the code, keep it as small as you would write by
hand, and be able to explain it. Large, unexplained,
machine-generated pull requests may be closed without a full
review; review time is the scarcest resource in a one-person
project.

## Conduct

Be kind and concrete. Disagreement about code is welcome; personal
attacks are not.

## License

By contributing, you agree that your contributions are licensed
under the MIT License, the same license as the project.
