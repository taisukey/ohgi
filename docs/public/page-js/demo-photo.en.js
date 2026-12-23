try{var t=localStorage.getItem("stico-theme");if(t!=="light"&&t!=="dark")t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.style.colorScheme=t;document.documentElement.setAttribute("data-sttheme",t);}catch(e){}

var EN_STRINGS = Ohgi.enStrings;
  var tree = { name: "Engine assembly", img: "demo-img/engine.jpg", href: "#part-engine", note: "2-stroke single (sample data)", children: [
    { name: "Cylinder", img: "demo-img/cylinder.jpg", href: "#part-cylinder", children: [
      { name: "Piston \u03c652", img: "demo-img/piston.jpg", href: "#part-piston", note: "Single ring, KT-compatible (provisional)", children: [
        { name: "Ring set", value: 1, img: "demo-img/ring.jpg", href: "#part-ring", note: "For \u03c652, one ring" },
        { name: "Piston pin", value: 1, img: "demo-img/pin.jpg", href: "#part-pin" },
        { name: "Circlips", value: 2, img: "demo-img/circlip.jpg", href: "#part-circlip" } ] },
      { name: "Gasket", value: 1, img: "demo-img/gasket.jpg", href: "#part-gasket" } ] },
    { name: "Head", value: 3, img: "demo-img/head.jpg", href: "#part-head" },
    { name: "Crankshaft", img: "demo-img/crank.jpg", href: "#part-crank", children: [
      { name: "Connecting rod", value: 1, img: "demo-img/conrod.jpg", href: "#part-conrod" },
      { name: "Bearings", value: 2, img: "demo-img/bearing.jpg", href: "#part-bearing" } ] },
    { name: "Crankcase", value: 4, img: "demo-img/case.jpg", href: "#part-case" } ] };
  Ohgi.render(document.getElementById("fan"), tree, { size: 520, strings: EN_STRINGS });
  Ohgi.render(document.getElementById("icicle"), tree, { mode: "icicle", size: 520, strings: EN_STRINGS });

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
