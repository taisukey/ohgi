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
    name: "Camping kit 4,860 g", img: "demo-img/showcase/camp.jpg",
    children: [
      { name: "Shelter & sleep", children: [
        { name: "Tent", value: 1180 }, { name: "Sleeping bag", value: 720 },
        { name: "Mat", value: 410 } ]},
      { name: "Carry", children: [
        { name: "Pack 50L", value: 1250 } ]},
      { name: "Cooking", children: [
        { name: "Stove", value: 280 }, { name: "Cooker", value: 190 },
        { name: "Cutlery", value: 60 } ]},
      { name: "Clothing", children: [
        { name: "Rainwear", value: 320 }, { name: "Insulation", value: 260 } ]},
      { name: "Small gear", children: [
        { name: "Headlamp", value: 85 }, { name: "Poles", value: 105 } ]}
    ]
  }, { size: 520, palette: CAMP, strings: Ohgi.enStrings });
  sw("camp-sw", CAMP);

  var CAMERA = ["#3e5c76", "#748cab", "#5d7a3a", "#a3762a", "#8a6472", "#4f7d7a"];
  Ohgi.render(document.getElementById("camera"), {
    name: "Camera kit ¥612,000", img: "demo-img/showcase/camera.jpg",
    children: [
      { name: "Lenses", children: [
        { name: "24-70mm F2.8", value: 168000 },
        { name: "50mm F1.4", value: 72000 },
        { name: "70-200mm F4", value: 118000 } ]},
      { name: "Body", children: [
        { name: "Mirrorless body", value: 198000 } ]},
      { name: "Carry", children: [
        { name: "Camera bag", value: 24000 },
        { name: "Tripod", value: 18000 } ]},
      { name: "Media & power", children: [
        { name: "Memory cards", value: 8000 },
        { name: "Spare batteries", value: 6000 } ]}
    ]
  }, { size: 520, palette: CAMERA, strings: Ohgi.enStrings });
  sw("camera-sw", CAMERA);

  var COFFEE = ["#8a5a2b", "#b08968", "#6d8155", "#5f7d95", "#8a6472"];
  Ohgi.render(document.getElementById("coffee"), {
    name: "One cup ¥96",
    children: [
      { name: "Beans 15 g", value: 58 },
      { name: "Milk", value: 22 },
      { name: "Water & power", value: 6 },
      { name: "Filter", value: 4 },
      { name: "Cup & lid", value: 6 }
    ]
  }, { size: 520, palette: COFFEE, strings: Ohgi.enStrings });
  sw("coffee-sw", COFFEE);
