try{var t=localStorage.getItem("stico-theme");if(t!=="light"&&t!=="dark")t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.style.colorScheme=t;document.documentElement.setAttribute("data-sttheme",t);}catch(e){}

var NODES = {
  bike:{label:"自転車"}, frame:{label:"車体"}, drive:{label:"駆動系"}, wheel:{label:"車輪"}, brake:{label:"ブレーキ"}, cockpit:{label:"ハンドルまわり"}, seat:{label:"座席"},
  frm:{label:"フレーム"}, fork:{label:"フロントフォーク"}, crank:{label:"クランクセット"}, chain:{label:"チェーン"}, gear:{label:"変速機"}, pedal:{label:"ペダル"},
  wf:{label:"前輪"}, wr:{label:"後輪"}, rim:{label:"リム"}, tire:{label:"タイヤ"}, spoke:{label:"スポーク"}, hub:{label:"ハブ"},
  lever:{label:"ブレーキレバー"}, caliper:{label:"キャリパー"}, pad:{label:"ブレーキパッド"},
  bar:{label:"ハンドルバー"}, stem:{label:"ステム"}, grip:{label:"グリップ"}, saddle:{label:"サドル"}, post:{label:"シートポスト"}
};
var EDGES = [
  ["bike","frame",1],["bike","drive",1],["bike","wheel",1],["bike","brake",1],["bike","cockpit",1],["bike","seat",1],
  ["frame","frm",1],["frame","fork",1],
  ["drive","crank",1],["drive","chain",1],["drive","gear",1],["drive","pedal",2],
  ["wheel","wf",1],["wheel","wr",1],
  ["wf","rim",1],["wf","tire",1],["wf","spoke",28],["wf","hub",1],
  ["wr","rim",1],["wr","tire",1],["wr","spoke",28],["wr","hub",1],
  ["brake","lever",2],["brake","caliper",2],["brake","pad",4],
  ["cockpit","bar",1],["cockpit","stem",1],["cockpit","grip",2],
  ["seat","saddle",1],["seat","post",1]
];
Ohgi.render(document.getElementById("stage"), Ohgi.fromEdges(NODES, EDGES, "bike"), { size: 560 });

(function () {
  var b = document.getElementById("stThemeBtn");
  if (!b) return;
  b.hidden = false;
  function cur() { return document.documentElement.getAttribute("data-sttheme") || "light"; }
  b.setAttribute("aria-pressed", cur() === "dark" ? "true" : "false");
  b.onclick = function () {
    var n = cur() === "dark" ? "light" : "dark";
    document.documentElement.style.colorScheme = n;
    document.documentElement.setAttribute("data-sttheme", n);
    try { localStorage.setItem("stico-theme", n); } catch (e) {}
    b.setAttribute("aria-pressed", n === "dark" ? "true" : "false");
  };
})();
