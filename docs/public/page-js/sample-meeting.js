try{var t=localStorage.getItem("stico-theme");if(t!=="light"&&t!=="dark")t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.style.colorScheme=t;document.documentElement.setAttribute("data-sttheme",t);}catch(e){}

// 1. 会議の発話量（秒）
  Ohgi.render(document.getElementById("meeting"), {
    name: "第2回 製品会議",
    children: [
      { name: "発売日の確認", children: [
        { name: "田中", value: 420 },
        { name: "佐藤", value: 260 },
        { name: "鈴木", value: 90 }
      ]},
      { name: "価格の相談", children: [
        { name: "佐藤", value: 540 },
        { name: "田中", value: 380 },
        { name: "高橋", value: 210 },
        { name: "文字起こし欠落", missing: "unknown" }
      ]},
      { name: "在庫の報告", children: [
        { name: "高橋", value: 300 },
        { name: "鈴木", value: 140 }
      ]},
      { name: "次の宿題", children: [
        { name: "田中", value: 180 },
        { name: "佐藤", value: 120 },
        { name: "鈴木", value: 60 }
      ]}
    ]
  }, { size: 520 });

  // 2. API 利用の内訳（呼び出し回数）
  Ohgi.render(document.getElementById("api"), {
    name: "API 利用（12月）",
    children: [
      { name: "部品検索", children: [
        { name: "GET /parts", value: 48200 },
        { name: "GET /parts/:id", value: 31500 },
        { name: "POST /parts/search", value: 12800 }
      ]},
      { name: "在庫", children: [
        { name: "GET /stock", value: 19400 },
        { name: "POST /stock/move", value: 2600 }
      ]},
      { name: "写真", children: [
        { name: "POST /photos", value: 5300 },
        { name: "GET /photos/similar", missing: "unknown" }
      ]},
      { name: "認証", children: [
        { name: "POST /login", value: 4100 },
        { name: "POST /refresh", value: 9800 }
      ]}
    ]
  }, { size: 520 });

  // 3. 期間の占有（分）
  Ohgi.render(document.getElementById("period"), {
    name: "12月の会議時間",
    children: [
      { name: "第1週", children: [
        { name: "製品会議", value: 60 },
        { name: "在庫確認", value: 30 }
      ]},
      { name: "第2週", children: [
        { name: "製品会議", value: 75 },
        { name: "価格相談", value: 45 },
        { name: "顧客打ち合わせ", value: 90 }
      ]},
      { name: "第3週", children: [
        { name: "記録なし", missing: "unknown" }
      ]},
      { name: "第4週", children: [
        { name: "製品会議", value: 60 },
        { name: "振り返り", value: 40 }
      ]}
    ]
  }, { size: 520 });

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
