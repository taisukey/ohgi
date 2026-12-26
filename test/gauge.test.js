// Run: node test/gauge.test.js  (no DOM needed; gaugeLayout is pure)
const fs = require("fs"), vm = require("vm");
const sandbox = {};
vm.runInNewContext(fs.readFileSync(__dirname + "/../ohgi.js", "utf8"), sandbox);
const Ohgi = sandbox.Ohgi;
let fail = 0;
function eq(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log((ok ? "ok   " : "FAIL ") + name + (ok ? "" : " got=" + JSON.stringify(got) + " want=" + JSON.stringify(want)));
  if (!ok) fail++;
}
function throws(name, fn, re) {
  var ok = false;
  try { fn(); } catch (e) { ok = re.test(e.message); }
  eq(name, ok, true);
}

// known leaves 30 + 10 + 60 = 100; median known leaf 30, so the
// placeholder for a missing leaf is 15 and the whole is 130.
const tree = { name: "root", children: [
  { name: "a", children: [ { name: "a1", value: 30 }, { name: "a2", value: 10 }, { name: "a3", missing: "unweighed" } ] },
  { name: "b", children: [ { name: "b1", value: 60 } ] },
  { name: "c", children: [ { name: "c1", missing: "unpriced" } ] }
]};
const lay = Ohgi.gaugeLayout(tree);

// 1. shares are taken against the known total
eq("shares (known denominator)", lay.segments.map(s => [s.name, +s.share.toFixed(2)]),
   [["a", 0.4], ["b", 0.6], ["c", 0]]);
eq("known per root", lay.segments.map(s => s.known), [40, 60, 0]);

// 2. missing leaves are out of the totals and carry the hatch flag
eq("knownTotal excludes missing", lay.knownTotal, 100);
eq("total includes placeholders", lay.total, 130);
eq("missing count", lay.missingCount, 2);
eq("hasMissing flags", lay.segments.map(s => s.hasMissing), [true, false, true]);
eq("missing kinds kept", lay.segments.map(s => s.missingKinds), [["unweighed"], [], ["unpriced"]]);

// 3. value and missing together are refused, in both data forms
throws("tree value+missing throws", function () {
  Ohgi.gaugeLayout({ name: "r", children: [
    { name: "x", children: [ { name: "x1", value: 1, missing: "unknown" } ] } ] });
}, /both value and missing/);
throws("segment value+missing throws", function () {
  Ohgi.gaugeLayout([ { name: "x", value: 1, missing: "unknown" } ]);
}, /both value and missing/);
throws("segment missing typo throws", function () {
  Ohgi.gaugeLayout([ { name: "x", missing: "unweidhed" } ]);
}, /not unpriced/);

// 4. an all-missing root stays, with known 0
eq("all-missing root remains", [lay.segments.length, lay.segments[2].name, lay.segments[2].known],
   [3, "c", 0]);

// 5. coverage = knownTotal / total (placeholder denominator)
eq("coverage", +lay.coverage.toFixed(4), 0.7692);

// explicit segment list: same arithmetic, missing placeholder is 1
const seg = Ohgi.gaugeLayout([ { name: "x", value: 3 }, { name: "y", value: 1 },
                               { name: "z", missing: "unknown" } ]);
eq("segment shares", seg.segments.map(s => +s.share.toFixed(2)), [0.75, 0.25, 0]);
eq("segment totals", [seg.knownTotal, seg.total, +seg.coverage.toFixed(2)], [4, 5, 0.8]);

// 6. empty and all-missing data: no NaN anywhere
function finite(l) {
  return isFinite(l.coverage) && isFinite(l.total) && isFinite(l.knownTotal) &&
    l.segments.every(s => isFinite(s.share) && isFinite(s.known));
}
const empty = Ohgi.gaugeLayout([]);
eq("empty list", [empty.segments.length, empty.coverage, finite(empty)], [0, 0, true]);
const none = Ohgi.gaugeLayout({ name: "r", children: [ { name: "x", missing: "unknown" } ] });
eq("all-missing tree", [none.knownTotal, none.coverage, none.segments[0].share, finite(none)],
   [0, 0, 0, true]);

console.log(fail ? fail + " FAILURES" : "all ok (gauge)");
process.exit(fail ? 1 : 0);
