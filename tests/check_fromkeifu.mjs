// fromKeifu checks: keifu grammar { nodes, edges } in, tree out.
import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert";

function load(path, globalName) {
  const sandbox = { console, module: { exports: {} } };
  sandbox.window = sandbox; sandbox.global = sandbox; sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(readFileSync(path, "utf8"), sandbox);
  return sandbox[globalName] || sandbox.module.exports;
}
const home = process.env.HOME;
const Ohgi = load(home + "/muse-work/ohgi/ohgi.js", "Ohgi");
const Holon = load(home + "/muse-work/holon/holon.js", "Holon");

const data = {
  nodes: [
    { id: "proj", label: "Project" }, { id: "eng", label: "Engine" },
    { id: "pst", label: "Piston" }, { id: "crk", label: "Crankshaft" },
    { id: "clip", label: "Circlip" }
  ],
  edges: [
    { from: "proj", to: "eng" }, { from: "eng", to: "pst" }, { from: "eng", to: "crk" },
    { from: "pst", to: "clip", qty: 2 }, { from: "crk", to: "clip", qty: 2 }
  ]
};
for (const [name, api] of [["ohgi", Ohgi], ["holon", Holon]]) {
  const tree = api.fromKeifu(data);
  assert.equal(tree.name, "Project", name + " root");
  const eng = tree.children[0];
  assert.equal(eng.children.length, 2, name + " two children");
  // shared child appears once per parent, leaf value = qty product
  assert.equal(eng.children[0].children[0].name, "Circlip");
  assert.equal(eng.children[0].children[0].value, 2, name + " qty");
  assert.equal(eng.children[1].children[0].value, 2, name + " qty via crank");
  assert.throws(() => api.fromKeifu({}), /needs \{ nodes, edges \}/, name + " guard");
  assert.throws(
    () => api.fromKeifu({ nodes: [{ id: "a", label: "A" }], edges: [{ from: "a", to: "a" }] }),
    /cycle|no root/, name + " cycle");
}
console.log("check_fromkeifu: ok");
