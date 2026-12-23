try{var t=localStorage.getItem("stico-theme");if(t==="light"||t==="dark")document.documentElement.style.colorScheme=t;}catch(e){}

"use strict";
var EN_STRINGS = Ohgi.enStrings;

var LABEL = { eng:"Engine assembly", cyl:"Cylinder", head:"Head", crk:"Crankshaft",
  pst2:"Piston \u03c652.5", rng:"Ring set", pin:"Piston pin",
  pin2:"Lightweight pin", cir:"Circlips", rod:"Connecting rod", gsk:"Gasket" };
var IMG = { eng:"img/engine.svg", cyl:"img/case.svg", head:"img/head.svg", crk:"img/crank.svg",
  pst2:"img/piston.svg", rng:"img/ring.svg", pin:"img/pin.svg", pin2:"img/pin.svg",
  cir:"img/circlip.svg", rod:"img/conrod.svg", gsk:"img/gasket.svg" };
var nodes = {}; Object.keys(LABEL).forEach(function(k){ nodes[k] = { label: LABEL[k], img: IMG[k] }; });
var edges = [
  ["eng","cyl",1],["eng","head",1],["eng","crk",1],["eng","gsk",1],
  ["cyl","pst2",1],["pst2","rng",1],["pst2","pin2",1],["pin2","cir",2],
  ["crk","rod",1],["rod","pin",1]
];
Ohgi.render(document.getElementById("stage1"), Ohgi.fromEdges(nodes, edges, "eng"), { size: 520, strings: EN_STRINGS });

Ohgi.render(document.getElementById("stage3"), Ohgi.fromEdges(nodes, edges, "eng"), { mode: "icicle", width: 780, strings: EN_STRINGS });

Ohgi.render(document.getElementById("stage4"), Ohgi.fromEdges(nodes, edges, "eng"), { mode: "icicle", orientation: "vertical", height: 560, bandHeight: 52, strings: EN_STRINGS });

var EDGES_V2 = [
  ["eng","cyl",1],["eng","head",1],["eng","crk",1],["eng","plg",1],
  ["cyl","pst2",1],["pst2","rng",1],["pst2","pin2",1],["pin2","cir",2],
  ["crk","rod",1],["rod","pin",1],["plg","cap",1]
];
var NODES_V2 = {}; Object.keys(LABEL).forEach(function(k){ NODES_V2[k] = { label: LABEL[k], img: IMG[k] }; });
NODES_V2.plg = { label: "Spark plug" }; NODES_V2.cap = { label: "Plug cap" };
Ohgi.render(document.getElementById("stage6"),
  Ohgi.fromEdges(NODES_V2, EDGES_V2, "eng"),
  { size: 520, strings: EN_STRINGS, diff: Ohgi.fromEdges(nodes, edges, "eng") });

Ohgi.render(document.getElementById("stage7"),
  Ohgi.fromEdges(nodes, edges, "eng"),
  { size: 520, strings: EN_STRINGS, marks: { head: "flag", rng: "decided" } });

var CSV_TEXT = [
  "id,parent,name,value",
  "fr,,Front end,",
  "tire,fr,Tires,2",
  "hub,fr,Hubs,2",
  "brk,fr,Brakes,",
  "pad,brk,Pads,2",
  "dsc,brk,Disc,1",
  "str,fr,Steering,1"
].join("\n");
Ohgi.render(document.getElementById("stage5"), Ohgi.fromCSV(CSV_TEXT), { size: 420, strings: EN_STRINGS });

Ohgi.render(document.getElementById("stage2"), {
  name: "Event operations",
  children: [
    { name: "Race control", children: [ { name: "Controllers", value: 3 }, { name: "Radio / records", value: 2 } ] },
    { name: "Course", children: [ { name: "Marshals", value: 12 }, { name: "Medical", value: 3 }, { name: "Recovery", value: 2 } ] },
    { name: "Pit", children: [ { name: "Scrutineering", value: 4 }, { name: "Timing liaison", value: 2 } ] },
    { name: "Welcome / PR", children: [ { name: "Reception", value: 3 }, { name: "PR", value: 1 } ] }
  ]
}, { size: 520, strings: EN_STRINGS });

(function(){var b=document.getElementById("stThemeBtn");if(!b)return;b.hidden=false;
function cur(){var s=document.documentElement.style.colorScheme;
  if(s==="light"||s==="dark")return s;
  return window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}
b.setAttribute("aria-pressed",cur()==="dark"?"true":"false");
b.onclick=function(){var n=cur()==="dark"?"light":"dark";
  document.documentElement.style.colorScheme=n;
  try{localStorage.setItem("stico-theme",n);}catch(e){}
  b.setAttribute("aria-pressed",n==="dark"?"true":"false");};})();
