// Run: node test/layout.test.js  (no DOM needed; layout is pure)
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
const tree = { name: "root", children: [
  { name: "a", value: 3 },
  { name: "b", children: [ { name: "b1", value: 1 }, { name: "b2", value: 1 } ] }
]};
const lay = Ohgi.layout(tree);
eq("total", lay.total, 5);
eq("depth", lay.depth, 2);
eq("shares", lay.segments.map(s => [s.name, +s.share.toFixed(2)]), [["a",0.6],["b",0.4],["b1",0.2],["b2",0.2]]);
eq("full circle", +((lay.segments[1].a1 - lay.segments[0].a0)).toFixed(6), +(Math.PI*2 - (lay.segments[0].a1-lay.segments[0].a0) - (lay.segments[1].a1-lay.segments[1].a0) + (lay.segments[0].a1-lay.segments[0].a0) + (lay.segments[1].a1-lay.segments[1].a0)).toFixed(6));
const bom = Ohgi.fromEdges(
  { eng:{label:"エンジン"}, cyl:{label:"シリンダー"}, cir:{label:"サークリップ"} },
  [ ["eng","cyl",1], ["cyl","cir",2] ], "eng");
eq("fromEdges leaf weight (qty product)", Ohgi.layout(bom).total, 2);
console.log(fail ? fail + " FAILURES" : "all ok");
process.exit(fail ? 1 : 0);
