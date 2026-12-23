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

// --- data import (same semantics as holon) ---
const rowsTree = Ohgi.fromRows([
  { id: "r", parent: "", name: "全体" },
  { id: "a", parent: "r", name: "A", value: 2 },
  { id: "b", parent: "r", name: "B" },
  { id: "b1", parent: "b", name: "B1", value: 3 }
]);
eq("fromRows total", Ohgi.layout(rowsTree).total, 5);
const csvTree = Ohgi.fromCSV("id,parent,name,value\nr,,全体,\na,r,\"A, 改\",2\nb,r,B,\nb1,b,B1,3\n");
eq("fromCSV total", Ohgi.layout(csvTree).total, 5);
eq("fromCSV quoted name", csvTree.children[0].name, "A, 改");

// --- composition diff (series spec, shared with holon) ---
const A = { name: "全体", children: [
  { id: "x", name: "X", children: [ { id: "x1", name: "X1", value: 2 }, { id: "x2", name: "X2", value: 1 } ] },
  { id: "y", name: "Y", value: 3 },
  { id: "z", name: "Z", value: 1 }
]};
const B = { name: "全体", children: [
  { id: "x", name: "X", children: [ { id: "x1", name: "X1", value: 2 }, { id: "x2", name: "X2", value: 2 } ] },
  { id: "y", name: "Y", value: 3 },
  { id: "w", name: "W", value: 1 }
]};
const dres = Ohgi.diffTrees(A, B);
eq("diff summary", dres.summary, { added: 1, removed: 1, changed: 1 });
const names = dres.tree.children.map(c => c.name + ":" + c._diff);
eq("diff states (ghost keeps its A position)", names, ["X:changed", "Y:same", "Z:gone", "W:new"]);
eq("ghost prevTotal", dres.tree.children[2]._prevTotal, 1);
eq("changed prevTotal", dres.tree.children[0]._prevTotal, 3);
eq("inputs untouched", [A.children.length, B.children.length, !!A.children[0]._diff], [3, 3, false]);

// --- marks & decision list (M3) ---
const MT = { name: "全体", children: [
  { id: "a", name: "A部品", value: 3 },
  { name: "B群", children: [ { name: "B1", value: 1 }, { id: "b2", name: "B2", value: 1 } ] }
]};
const dlist = Ohgi.decisionList(MT, { a: "decided", "全体/B群/B1": "flag", b2: "rejected" });
eq("decisionList count", dlist.length, 3);
eq("decisionList order+marks", dlist.map(r => r.mark), ["decided", "flag", "rejected"]);
eq("decisionList share", dlist[0].share, 0.6);
eq("decisionList path key", dlist[1].key, "全体/B群/B1");
eq("marksToCSV head", Ohgi.marksToCSV(dlist).split("\n")[0], "key,name,path,mark,share");

/* --- pre-release review regressions (2026-12-09) --- */
(function () {
  // H1: CSV import keeps href and note (photo BOM fields)
  var bom = Ohgi.fromCSV("id,parent,name,value,img,href,note\n" +
    "eng,,Engine,,e.jpg,#eng,root note\npst,eng,Piston,1,p.jpg,#pst,single ring\n");
  var pst = bom.children[0];
  eq("csv keeps href", pst.href, "#pst");
  eq("csv keeps note", pst.note, "single ring");

  // H2: headerless CSV whose first name contains "id" keeps its data
  var hd = Ohgi.fromCSV("a,,Spider,2\nb,a,Leg,3\n");
  eq("headerless id-substring total", Ohgi.layout(hd).total, 3);

  // M1: synonym header without the substring "id"
  var syn = Ohgi.fromCSV("code,parent,label,qty\nr,,Root,\na,r,Part,2\n");
  eq("synonym header total", Ohgi.layout(syn).total, 2);

  // H3: duplicate id does not crash; first row wins
  var dup = Ohgi.fromRows([
    { id: "r", parent: "", name: "Root" },
    { id: "x", parent: "r", name: "First", value: 2 },
    { id: "x", parent: "r", name: "Second", value: 5 }
  ]);
  eq("duplicate id first wins", dup.children.length === 1 && dup.children[0].name, "First");

  // H4: a child shared by two parents keeps per-path weights
  var shared = Ohgi.fromEdges(
    { r: { label: "R" }, a: { label: "A" }, b: { label: "B" }, bolt: { label: "Bolt" } },
    [["r", "a", 1], ["r", "b", 1], ["a", "bolt", 4], ["b", "bolt", 2]], "r");
  eq("shared child total", Ohgi.layout(shared).total, 6);
  eq("shared child weights", shared.children[0].children[0].value + "/" + shared.children[1].children[0].value, "4/2");

  // M2: cycles are reported, not crashed on or silently dropped
  var threwE = false, threwR = false;
  try { Ohgi.fromEdges({ a: { label: "A" }, b: { label: "B" } }, [["a", "b", 1], ["b", "a", 1]], "a"); } catch (e) { threwE = /cycle/.test(e.message); }
  try { Ohgi.fromRows([{ id: "a", parent: "b", name: "A", value: 5 }, { id: "b", parent: "a", name: "B", value: 7 }, { id: "r", parent: "", name: "R", value: 1 }]); } catch (e) { threwR = /unreachable/.test(e.message); }
  eq("fromEdges cycle reported", threwE, true);
  eq("fromRows cycle reported", threwR, true);

  // M3: diff keeps href/note
  var dA = { name: "R", children: [{ name: "P", value: 1, href: "#p", note: "n1" }] };
  var dB = { name: "R", children: [{ name: "P", value: 2, href: "#p", note: "n1" }] };
  var dd = Ohgi.diffTrees(dA, dB);
  eq("diff keeps href", dd.tree.children[0].href, "#p");
  eq("diff keeps note", dd.tree.children[0].note, "n1");

  // M8: extra parentless roots are wrapped, not dropped
  var two = Ohgi.fromEdges(
    { a: { label: "A" }, b: { label: "B" }, c: { label: "C" } },
    [["a", "b", 3]], "zzz");
  eq("extra roots wrapped", two.children.length, 2);
  eq("extra roots total", Ohgi.layout(two).total, 4);
})();



  // DeepSeek round: zero values are honoured, zero totals stay finite
  var zt = Ohgi.layout({ name: "R", children: [{ name: "z", value: 0 }, { name: "o", value: 2 }] });
  eq("zero leaf share", zt.segments[0].share, 0);
  var at = Ohgi.layout({ name: "R", children: [{ name: "z", value: 0 }, { name: "y", value: 0 }] });
  eq("zero total shares finite", at.segments.map(function (s) { return isFinite(s.share); }), [true, true]);
  var q0 = Ohgi.fromEdges({ r: { label: "R" }, a: { label: "A" } }, [["r", "a", 0]], "r");
  eq("qty 0 edge", Ohgi.layout(q0).total, 0);
  var one = Ohgi.layout({ name: "R", children: [{ name: "only", value: 5 }] });
  eq("single child full span", +(one.segments[0].a1 - one.segments[0].a0).toFixed(6), +(Math.PI * 2).toFixed(6));

  // Inspection round 2026-12-15: silent drops become named errors
  function throws(name, fn, re) {
    var ok = false;
    try { fn(); } catch (e) { ok = re.test(e.message); }
    eq(name, ok, true);
  }
  throws("fromEdges unknown node", function () {
    Ohgi.fromEdges([{ id: "r" }], [{ from: "r", to: "ghost" }]);
  }, /unknown node/);
  eq("fromEdges id 0", Ohgi.fromEdges([{ id: 0, name: "Z" }, { id: 1, name: "O" }],
    [{ from: 0, to: 1, qty: 3 }]).children[0].value, 3);
  throws("fromEdges dup node id", function () {
    Ohgi.fromEdges([{ id: "r" }, { id: "r" }], []);
  }, /duplicate node id/);
  throws("fromEdges NaN qty", function () {
    Ohgi.fromEdges([{ id: "r" }, { id: "a" }], [{ from: "r", to: "a", qty: "x" }]);
  }, /qty/);
  throws("fromRows missing id", function () {
    Ohgi.fromRows([{ parent: "", name: "NoId" }]);
  }, /without id/);
  throws("fromRows missing parent", function () {
    Ohgi.fromRows([{ id: "a", parent: "ghost", name: "A" }]);
  }, /not found/);
  throws("fromRows empty", function () { Ohgi.fromRows([]); }, /no rows/);
  throws("fromCSV extra cells", function () {
    Ohgi.fromCSV("id,parent,name,value\nr,,R,\na,r,A,3,EXTRA\n");
  }, /more cells/);
  throws("fromCSV dup header", function () {
    Ohgi.fromCSV("id,id,name,value\nr,X,R,\n");
  }, /duplicate header/);
  throws("diffTrees null", function () { Ohgi.diffTrees(null, { name: "b" }); }, /needs a tree/);
  throws("layout cyclic", function () {
    var t = { name: "r", children: [] }; t.children.push(t); Ohgi.layout(t);
  }, /cycle or shared/);
  throws("layout children not array", function () {
    Ohgi.layout({ name: "r", children: "nope" });
  }, /not an array/);
  throws("layout NaN value", function () {
    Ohgi.layout({ name: "r", children: [{ name: "a", value: NaN }] });
  }, /finite/);
  // diff: a part that became a leaf keeps its B value; removed
  // places are counted, ghosts do not hollow it out
  var dl = Ohgi.diffTrees(
    { name: "root", children: [{ name: "x", children: [{ name: "x1", value: 6 }, { name: "x2", value: 4 }] }] },
    { name: "root", children: [{ name: "x", value: 5 }, { name: "y", value: 5 }] });
  eq("diff leaf total", Ohgi.layout(dl.tree).total, 10);
  eq("diff leaf summary", [dl.summary.added, dl.summary.removed, dl.summary.changed], [1, 2, 1]);
  // shared-part expansion is capped by name, not by OOM
  throws("fromEdges expansion cap", function () {
    var nodes = [{ id: "n0" }], edges = [], i;
    for (i = 1; i <= 22; i++) {
      nodes.push({ id: "a" + i }, { id: "b" + i }, { id: "n" + i });
      var p = i === 1 ? "n0" : "n" + (i - 1);
      edges.push({ from: p, to: "a" + i }, { from: p, to: "b" + i },
                 { from: "a" + i, to: "n" + i }, { from: "b" + i, to: "n" + i });
    }
    Ohgi.fromEdges(nodes, edges);
  }, /expand past/);

  // missing values: placeholder segment, named reason, no share
  var ml = Ohgi.layout({ name: "r", children: [
    { name: "a", value: 100 }, { name: "b", value: 60 },
    { name: "c", missing: "unpriced" }] });
  eq("missing knownTotal", ml.knownTotal, 160);
  eq("missing count", ml.missingCount, 1);
  eq("missing placeholder is half the median leaf",
     ml.segments[2].weight, 50);
  eq("missing segment carries reason", ml.segments[2].missing, "unpriced");
  var mc = Ohgi.fromCSV("id,parent,name,value,missing\nr,,R,,\na,r,A,10,\nb,r,B,,unweighed\n");
  eq("fromCSV missing column", mc.children[1].missing, "unweighed");
  throws("value and missing both", function () {
    Ohgi.fromRows([{ id: "a", value: 1, missing: "unknown" }]);
  }, /both value and missing/);
  throws("missing typo", function () {
    Ohgi.fromRows([{ id: "a", missing: "unweidhed" }]);
  }, /not unpriced/);
  throws("fromEdges rejects missing", function () {
    Ohgi.fromEdges([{ id: "a", missing: "unknown" }], []);
  }, /composes quantities/);

console.log(fail ? fail + " FAILURES (incl. M3)" : "all ok (incl. M3)");
process.exit(fail ? 1 : 0);