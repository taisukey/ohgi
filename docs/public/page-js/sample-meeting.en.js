try{var t=localStorage.getItem("stico-theme");if(t!=="light"&&t!=="dark")t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.style.colorScheme=t;document.documentElement.setAttribute("data-sttheme",t);}catch(e){}

var S = { strings: Ohgi.enStrings, size: 520 };
  Ohgi.render(document.getElementById("meeting"), {
    name: "Product meeting No. 2",
    children: [
      { name: "Release date", children: [
        { name: "Tanaka", value: 420 }, { name: "Sato", value: 260 },
        { name: "Suzuki", value: 90 } ]},
      { name: "Pricing", children: [
        { name: "Sato", value: 540 }, { name: "Tanaka", value: 380 },
        { name: "Takahashi", value: 210 },
        { name: "Transcript missing", missing: "unknown" } ]},
      { name: "Stock report", children: [
        { name: "Takahashi", value: 300 }, { name: "Suzuki", value: 140 } ]},
      { name: "Next actions", children: [
        { name: "Tanaka", value: 180 }, { name: "Sato", value: 120 },
        { name: "Suzuki", value: 60 } ]}
    ]
  }, S);
  Ohgi.render(document.getElementById("api"), {
    name: "API usage (December)",
    children: [
      { name: "Part search", children: [
        { name: "GET /parts", value: 48200 },
        { name: "GET /parts/:id", value: 31500 },
        { name: "POST /parts/search", value: 12800 } ]},
      { name: "Stock", children: [
        { name: "GET /stock", value: 19400 },
        { name: "POST /stock/move", value: 2600 } ]},
      { name: "Photos", children: [
        { name: "POST /photos", value: 5300 },
        { name: "GET /photos/similar", missing: "unknown" } ]},
      { name: "Auth", children: [
        { name: "POST /login", value: 4100 },
        { name: "POST /refresh", value: 9800 } ]}
    ]
  }, S);
  Ohgi.render(document.getElementById("period"), {
    name: "December meeting time",
    children: [
      { name: "Week 1", children: [
        { name: "Product meeting", value: 60 },
        { name: "Stock check", value: 30 } ]},
      { name: "Week 2", children: [
        { name: "Product meeting", value: 75 },
        { name: "Pricing", value: 45 },
        { name: "Customer meeting", value: 90 } ]},
      { name: "Week 3", children: [
        { name: "No record", missing: "unknown" } ]},
      { name: "Week 4", children: [
        { name: "Product meeting", value: 60 },
        { name: "Retrospective", value: 40 } ]}
    ]
  }, S);

(function () {
  var lock = document.querySelector(".lockup");
  if (!lock) return;
  var t = lock.querySelector(".typed");
  if (!t) return;
  var MSG = " makes small things better.", timer = null;
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function type() {
    var i = 0; clearInterval(timer);
    if (reduced) { t.textContent = MSG; return; }
    timer = setInterval(function () { i++; t.textContent = MSG.slice(0, i); if (i >= MSG.length) clearInterval(timer); }, 55);
  }
  function erase() {
    var i = t.textContent.length; clearInterval(timer);
    if (reduced) { t.textContent = ""; return; }
    timer = setInterval(function () { i--; t.textContent = MSG.slice(0, Math.max(i, 0)); if (i <= 0) { clearInterval(timer); t.textContent = ""; } }, 14);
  }
  lock.addEventListener("mouseenter", type);
  lock.addEventListener("mouseleave", erase);
})();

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
