try{var t=localStorage.getItem("stico-theme");if(t==="light"||t==="dark")document.documentElement.style.colorScheme=t;}catch(e){}

"use strict";
var LABEL = { eng:"エンジンASSY", cyl:"シリンダー", head:"ヘッド", crk:"クランク",
  pst2:"ピストン φ52.5", rng:"リングセット", pin:"ピストンピン",
  pin2:"軽量ピン", cir:"サークリップ", rod:"コンロッド", gsk:"ガスケット" };
var IMG = { eng:"img/engine.svg", cyl:"img/case.svg", head:"img/head.svg", crk:"img/crank.svg",
  pst2:"img/piston.svg", rng:"img/ring.svg", pin:"img/pin.svg", pin2:"img/pin.svg",
  cir:"img/circlip.svg", rod:"img/conrod.svg", gsk:"img/gasket.svg" };
var nodes = {}; Object.keys(LABEL).forEach(function(k){ nodes[k] = { label: LABEL[k], img: IMG[k] }; });
var edges = [
  ["eng","cyl",1],["eng","head",1],["eng","crk",1],["eng","gsk",1],
  ["cyl","pst2",1],["pst2","rng",1],["pst2","pin2",1],["pin2","cir",2],
  ["crk","rod",1],["rod","pin",1]
];
Ohgi.render(document.getElementById("stage1"), Ohgi.fromEdges(nodes, edges, "eng"), { size: 520 });

Ohgi.render(document.getElementById("stage3"), Ohgi.fromEdges(nodes, edges, "eng"), { mode: "icicle", width: 780 });

Ohgi.render(document.getElementById("stage4"), Ohgi.fromEdges(nodes, edges, "eng"), { mode: "icicle", orientation: "vertical", height: 560, bandHeight: 52 });

var EDGES_V2 = [
  ["eng","cyl",1],["eng","head",1],["eng","crk",1],["eng","plg",1],
  ["cyl","pst2",1],["pst2","rng",1],["pst2","pin2",1],["pin2","cir",2],
  ["crk","rod",1],["rod","pin",1],["plg","cap",1]
];
var NODES_V2 = {}; Object.keys(LABEL).forEach(function(k){ NODES_V2[k] = { label: LABEL[k], img: IMG[k] }; });
NODES_V2.plg = { label: "点火プラグ" }; NODES_V2.cap = { label: "プラグキャップ" };
Ohgi.render(document.getElementById("stage6"),
  Ohgi.fromEdges(NODES_V2, EDGES_V2, "eng"),
  { size: 520, diff: Ohgi.fromEdges(nodes, edges, "eng") });

Ohgi.render(document.getElementById("stage7"),
  Ohgi.fromEdges(nodes, edges, "eng"),
  { size: 520, marks: { head: "flag", rng: "decided" } });

var CSV_TEXT = [
  "id,parent,name,value",
  "fr,,フロント周り,",
  "tire,fr,タイヤ,2",
  "hub,fr,ハブ,2",
  "brk,fr,ブレーキ,",
  "pad,brk,パッド,2",
  "dsc,brk,ディスク,1",
  "str,fr,ステアリング,1"
].join("\n");
Ohgi.render(document.getElementById("stage5"), Ohgi.fromCSV(CSV_TEXT), { size: 420 });

Ohgi.render(document.getElementById("stage2"), {
  name: "イベント運営",
  children: [
    { name: "レース管制", children: [ { name: "管制官", value: 3 }, { name: "無線・記録", value: 2 } ] },
    { name: "コース", children: [ { name: "マーシャル", value: 12 }, { name: "救急", value: 3 }, { name: "回収", value: 2 } ] },
    { name: "ピット", children: [ { name: "車検", value: 4 }, { name: "計測連携", value: 2 } ] },
    { name: "受付・広報", children: [ { name: "受付", value: 3 }, { name: "広報", value: 1 } ] }
  ]
}, { size: 520 });

(function(){var b=document.getElementById("stThemeBtn");if(!b)return;b.hidden=false;
function cur(){var s=document.documentElement.style.colorScheme;
  if(s==="light"||s==="dark")return s;
  return window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}
b.setAttribute("aria-pressed",cur()==="dark"?"true":"false");
b.onclick=function(){var n=cur()==="dark"?"light":"dark";
  document.documentElement.style.colorScheme=n;
  try{localStorage.setItem("stico-theme",n);}catch(e){}
  b.setAttribute("aria-pressed",n==="dark"?"true":"false");};})();
