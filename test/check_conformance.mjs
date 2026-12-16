// Conformance: shared grammar fixture, core semantics.
// Canonical fixture: keifu-tui examples/conformance.json.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";
import assert from "node:assert";
const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "conformance.json"), "utf8");
assert.equal(createHash("sha256").update(raw).digest("hex"),
  "57c357eaadb59882c3a63bc3924f5ce1d2896ba6f9e0d37707a07e71df512d89", "fixture copy stale vs canonical");
const doc = JSON.parse(raw);
function load(path, name) {
  const sandbox = { console, module: { exports: {} } };
  sandbox.window = sandbox; sandbox.global = sandbox; sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(readFileSync(path, "utf8"), sandbox);
  return sandbox[name] || sandbox.module.exports;
}
const Ohgi = load(join(here, "..", "ohgi.js"), "Ohgi");
for (const c of doc.cases) {
  if (c.appliesTo && !c.appliesTo.includes("ohgi")) continue;
  let ok = true;
  try { Ohgi.fromKeifu(JSON.parse(JSON.stringify(c.data))); } catch (e) { ok = false; }
  assert.equal(ok, c.expect === "accept", "ohgi " + c.name);
}
// data unchanged: shared part total and edge count survive the trip
const sample = doc.cases.find((c) => c.name === doc.unchanged.case).data;
assert.equal(sample.edges.length, doc.unchanged.edgeCount);
let clipTotal = 0;
(function walk(n) {
  if (n.id === doc.unchanged.part && n.value != null) clipTotal += n.value;
  (n.children || []).forEach(walk);
})(Ohgi.fromKeifu(JSON.parse(JSON.stringify(sample))));
assert.equal(clipTotal, doc.unchanged.totalQty, "ohgi unchanged totalQty");
console.log("check_conformance (ohgi): ok");
