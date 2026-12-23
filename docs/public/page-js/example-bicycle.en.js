try{var t=localStorage.getItem("stico-theme");if(t!=="light"&&t!=="dark")t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.style.colorScheme=t;document.documentElement.setAttribute("data-sttheme",t);}catch(e){}

var EN_STRINGS = Ohgi.enStrings;
var NODES = {
  bike:{label:"Bicycle"}, frame:{label:"Frame set"}, drive:{label:"Drivetrain"}, wheel:{label:"Wheels"}, brake:{label:"Brakes"}, cockpit:{label:"Cockpit"}, seat:{label:"Seat"},
  frm:{label:"Frame"}, fork:{label:"Fork"}, crank:{label:"Crankset"}, chain:{label:"Chain"}, gear:{label:"Derailleur"}, pedal:{label:"Pedals"},
  wf:{label:"Front wheel"}, wr:{label:"Rear wheel"}, rim:{label:"Rim"}, tire:{label:"Tire"}, spoke:{label:"Spokes"}, hub:{label:"Hub"},
  lever:{label:"Brake levers"}, caliper:{label:"Calipers"}, pad:{label:"Brake pads"},
  bar:{label:"Handlebar"}, stem:{label:"Stem"}, grip:{label:"Grips"}, saddle:{label:"Saddle"}, post:{label:"Seatpost"}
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
Ohgi.render(document.getElementById("stage"), Ohgi.fromEdges(NODES, EDGES, "bike"), { size: 560, strings: EN_STRINGS });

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
