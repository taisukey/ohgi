function sw(id, colors) {
    var el = document.getElementById(id);
    colors.forEach(function (c) {
      var s = document.createElement("span");
      s.className = "sw"; s.style.background = c; s.title = c;
      el.appendChild(s);
    });
  }

  var CAMP = ["#c96f2e", "#5d7a3a", "#7a6a53", "#4f7d7a", "#8a5a72", "#64748b"];
  Ohgi.render(document.getElementById("camp"), {
    name: "キャンプ道具一式 4,860g", img: "demo-img/showcase/camp.jpg",
    children: [
      { name: "幕と寝具", children: [
        { name: "テント", value: 1180 }, { name: "シュラフ", value: 720 },
        { name: "マット", value: 410 } ]},
      { name: "背負う物", children: [
        { name: "ザック 50L", value: 1250 } ]},
      { name: "調理", children: [
        { name: "バーナー", value: 280 }, { name: "クッカー", value: 190 },
        { name: "カトラリー", value: 60 } ]},
      { name: "衣類", children: [
        { name: "レインウェア", value: 320 }, { name: "防寒着", value: 260 } ]},
      { name: "小物", children: [
        { name: "ヘッドランプ", value: 85 }, { name: "ポール", value: 105 } ]}
    ]
  }, { size: 520, palette: CAMP });
  sw("camp-sw", CAMP);

  var CAMERA = ["#3e5c76", "#748cab", "#5d7a3a", "#a3762a", "#8a6472", "#4f7d7a"];
  Ohgi.render(document.getElementById("camera"), {
    name: "カメラ機材一式 ¥612,000", img: "demo-img/showcase/camera.jpg",
    children: [
      { name: "レンズ", children: [
        { name: "24-70mm F2.8", value: 168000 },
        { name: "50mm F1.4", value: 72000 },
        { name: "70-200mm F4", value: 118000 } ]},
      { name: "ボディ", children: [
        { name: "ミラーレス本体", value: 198000 } ]},
      { name: "持ち運び", children: [
        { name: "カメラバッグ", value: 24000 },
        { name: "三脚", value: 18000 } ]},
      { name: "記録と電源", children: [
        { name: "メモリカード", value: 8000 },
        { name: "予備バッテリー", value: 6000 } ]}
    ]
  }, { size: 520, palette: CAMERA });
  sw("camera-sw", CAMERA);

  var COFFEE = ["#8a5a2b", "#b08968", "#6d8155", "#5f7d95", "#8a6472"];
  Ohgi.render(document.getElementById("coffee"), {
    name: "コーヒー1杯 ¥96",
    children: [
      { name: "豆 15g", value: 58 },
      { name: "ミルク", value: 22 },
      { name: "水と光熱", value: 6 },
      { name: "フィルター", value: 4 },
      { name: "カップと蓋", value: 6 }
    ]
  }, { size: 520, palette: COFFEE });
  sw("coffee-sw", COFFEE);
