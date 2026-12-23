try{var t=localStorage.getItem("stico-theme");if(t!=="light"&&t!=="dark")t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.style.colorScheme=t;document.documentElement.setAttribute("data-sttheme",t);}catch(e){}

var tree = { name: "エンジン ASSY", img: "demo-img/engine.jpg", href: "#part-engine", note: "2ストローク単気筒（試作データ）", children: [
    { name: "シリンダー", img: "demo-img/cylinder.jpg", href: "#part-cylinder", children: [
      { name: "ピストン φ52", img: "demo-img/piston.jpg", href: "#part-piston", note: "単リング、KT 互換（仮）", children: [
        { name: "リングセット", value: 1, img: "demo-img/ring.jpg", href: "#part-ring", note: "φ52 用、1 本リング" },
        { name: "ピストンピン", value: 1, img: "demo-img/pin.jpg", href: "#part-pin" },
        { name: "サークリップ", value: 2, img: "demo-img/circlip.jpg", href: "#part-circlip" } ] },
      { name: "ガスケット", value: 1, img: "demo-img/gasket.jpg", href: "#part-gasket" } ] },
    { name: "ヘッド", value: 3, img: "demo-img/head.jpg", href: "#part-head" },
    { name: "クランク", img: "demo-img/crank.jpg", href: "#part-crank", children: [
      { name: "コンロッド", value: 1, img: "demo-img/conrod.jpg", href: "#part-conrod" },
      { name: "ベアリング", value: 2, img: "demo-img/bearing.jpg", href: "#part-bearing" } ] },
    { name: "ケース", value: 4, img: "demo-img/case.jpg", href: "#part-case" } ] };
  Ohgi.render(document.getElementById("fan"), tree, { size: 520 });
  Ohgi.render(document.getElementById("icicle"), tree, { mode: "icicle", size: 520 });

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
