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
console.log(fail ? fail + " FAILURES (incl. M3)" : "all ok (incl. M3)");
process.exit(fail ? 1 : 0);
