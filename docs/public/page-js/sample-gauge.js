// sample-gauge: circular gauges for shares, and for what is unknown.
// Grammar (shelf #37, parts taken): an arc is a share of the whole at a
// glance; centre numbers roll like an odometer, always monospace so the
// digits never jitter; one small circle packs value + share + state.
// The missing share follows the keifu-flow rule — red hatching, never
// counted in a total — written as a shape: the big ring does not close.
//
// Data is fictional bicycle parts in grams. Every leaf carries a design
// (nominal) weight; a leaf whose measured weight is null is unweighed.
// All displayed numbers are computed from this data at runtime.
(function () {
  var DATA = [
    { ja: 'フレームまわり', en: 'Frame set', children: [
      { ja: 'フレーム', en: 'Frame', nominal: 1420, measured: 1420 },
      { ja: 'フロントフォーク', en: 'Fork', nominal: 640, measured: 640 }
    ] },
    { ja: '駆動系', en: 'Drivetrain', children: [
      { ja: 'クランク', en: 'Crankset', nominal: 680, measured: 680 },
      { ja: 'チェーン', en: 'Chain', nominal: 250, measured: 250 },
      { ja: 'カセット', en: 'Cassette', nominal: 290, measured: 290 }
    ] },
    { ja: '車輪', en: 'Wheels', children: [
      { ja: '前輪', en: 'Front wheel', nominal: 780, measured: 780 },
      { ja: '後輪', en: 'Rear wheel', nominal: 910, measured: 910 },
      { ja: 'タイヤ（前後）', en: 'Tyres (pair)', nominal: 640, measured: null }
    ] },
    { ja: '仕上げ部品', en: 'Finishing kit', children: [
      { ja: 'サドル', en: 'Saddle', nominal: 230, measured: 230 },
      { ja: 'ハンドル', en: 'Handlebar', nominal: 250, measured: 250 },
      { ja: 'グリップ', en: 'Grips', nominal: 460, measured: null },
      { ja: '小物一式', en: 'Small parts set', nominal: 420, measured: null }
    ] }
  ];

  // Page language from the URL, per ohgi's pair convention
  // (bare = Japanese, .en = English). documentElement.lang is not a
  // reliable source here: the app runtime rewrites it on mount.
  var lang = /\.en\.html$/.test(location.pathname) ? 'en' : 'ja';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fmt = function (n) { return n.toLocaleString('en-US'); };

  function sums(root) {
    var known = 0, nominal = 0, hasMissing = false;
    root.children.forEach(function (c) {
      nominal += c.nominal;
      if (c.measured == null) hasMissing = true; else known += c.measured;
    });
    return { known: known, nominal: nominal, hasMissing: hasMissing };
  }

  var roots = DATA.map(function (r) {
    var s = sums(r);
    return { name: r[lang], known: s.known, nominal: s.nominal, hasMissing: s.hasMissing };
  });
  var totalKnown = roots.reduce(function (a, r) { return a + r.known; }, 0);
  var totalNominal = roots.reduce(function (a, r) { return a + r.nominal; }, 0);
  var totalMissing = totalNominal - totalKnown;
  var knownShare = totalKnown / totalNominal;

  function roll(el, target, format) {
    if (reduced) { el.textContent = format(target); return; }
    var t0 = null, dur = 900;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = format(Math.round(target * e));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function arcCircle(cx, cy, r, frac, w) {
    var c = 2 * Math.PI * r;
    var el = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    el.setAttribute('cx', cx); el.setAttribute('cy', cy); el.setAttribute('r', r);
    el.setAttribute('fill', 'none');
    el.setAttribute('stroke', 'var(--ink)');
    el.setAttribute('stroke-width', w);
    el.setAttribute('transform', 'rotate(-90 ' + cx + ' ' + cy + ')');
    el.setAttribute('class', 'arc');
    el.setAttribute('stroke-dasharray', '0 ' + c);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        el.setAttribute('stroke-dasharray', (frac * c) + ' ' + c);
      });
    });
    return el;
  }

  function trackCircle(cx, cy, r, w) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    el.setAttribute('cx', cx); el.setAttribute('cy', cy); el.setAttribute('r', r);
    el.setAttribute('fill', 'none');
    el.setAttribute('stroke', 'var(--line)');
    el.setAttribute('stroke-width', w);
    return el;
  }

  // Annular sector path; angles in degrees, 0 = top, clockwise.
  function sector(cx, cy, rO, rI, a0, a1) {
    function pt(r, a) {
      var rad = a * Math.PI / 180;
      return (cx + r * Math.sin(rad)).toFixed(2) + ' ' + (cy - r * Math.cos(rad)).toFixed(2);
    }
    var large = (a1 - a0) > 180 ? 1 : 0;
    return 'M ' + pt(rO, a0) +
      ' A ' + rO + ' ' + rO + ' 0 ' + large + ' 1 ' + pt(rO, a1) +
      ' L ' + pt(rI, a1) +
      ' A ' + rI + ' ' + rI + ' 0 ' + large + ' 0 ' + pt(rI, a0) + ' Z';
  }

  // --- upper: one small ring per root --------------------------------
  var host = document.getElementById('gaugeRoots');
  if (host) {
    host.innerHTML = '';
    roots.forEach(function (r) {
      var share = r.known / totalKnown;
      var box = document.createElement('div');
      box.className = 'root';
      var wrap = document.createElement('div');
      wrap.className = 'ringwrap';
      wrap.style.width = '120px'; wrap.style.height = '120px';
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', '120'); svg.setAttribute('height', '120');
      svg.setAttribute('viewBox', '0 0 120 120');
      svg.appendChild(trackCircle(60, 60, 46, 10));
      svg.appendChild(arcCircle(60, 60, 46, share, 10));
      wrap.appendChild(svg);
      var cnum = document.createElement('div');
      cnum.className = 'cnum';
      var num = document.createElement('span');
      num.className = 'num';
      var unit = document.createElement('span');
      unit.className = 'unit'; unit.textContent = 'g';
      cnum.appendChild(num); cnum.appendChild(unit);
      wrap.appendChild(cnum);
      box.appendChild(wrap);
      var name = document.createElement('div');
      name.className = 'rname'; name.textContent = r.name;
      box.appendChild(name);
      var shareEl = document.createElement('div');
      shareEl.className = 'rshare';
      var shareTxt = (lang === 'ja' ? '取り分 ' : 'share ') + Math.round(share * 100) + '%';
      if (r.hasMissing) {
        var mark = document.createElement('span');
        mark.className = 'missmark';
        shareEl.appendChild(mark);
        shareTxt += lang === 'ja' ? '・未計量あり' : ' · partly unweighed';
      }
      shareEl.appendChild(document.createTextNode(shareTxt));
      box.appendChild(shareEl);
      host.appendChild(box);
      roll(num, r.known, fmt);
    });
  }

  // --- lower: one big ring, known share vs hatched missing ------------
  var big = document.getElementById('gaugeBig');
  if (big) {
    big.innerHTML = '';
    var svg2 = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg2.setAttribute('width', '220'); svg2.setAttribute('height', '220');
    svg2.setAttribute('viewBox', '0 0 220 220');
    var defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    var pat = document.createElementNS('http://www.w3.org/2000/svg', 'pattern');
    pat.setAttribute('id', 'gaugeHatch');
    pat.setAttribute('width', '7'); pat.setAttribute('height', '7');
    pat.setAttribute('patternUnits', 'userSpaceOnUse');
    pat.setAttribute('patternTransform', 'rotate(45)');
    var ln = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    ln.setAttribute('x', '0'); ln.setAttribute('y', '0');
    ln.setAttribute('width', '3'); ln.setAttribute('height', '7');
    ln.setAttribute('fill', 'var(--hatch)');
    pat.appendChild(ln);
    defs.appendChild(pat);
    svg2.appendChild(defs);
    svg2.appendChild(trackCircle(110, 110, 85, 14));
    var miss = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    miss.setAttribute('d', sector(110, 110, 92, 78, knownShare * 360, 360));
    miss.setAttribute('fill', 'url(#gaugeHatch)');
    svg2.appendChild(miss);
    svg2.appendChild(arcCircle(110, 110, 85, knownShare, 14));
    big.appendChild(svg2);
    var cnum2 = document.createElement('div');
    cnum2.className = 'cnum';
    var num2 = document.createElement('span');
    num2.className = 'num';
    var unit2 = document.createElement('span');
    unit2.className = 'unit';
    unit2.textContent = lang === 'ja' ? '量れている割合' : 'weighed';
    cnum2.appendChild(num2); cnum2.appendChild(unit2);
    big.appendChild(cnum2);
    roll(num2, Math.round(knownShare * 100), function (n) { return n + '%'; });

    var cap = document.getElementById('gaugeBigCap');
    if (cap) {
      cap.textContent = lang === 'ja'
        ? '量れているのは ' + fmt(totalKnown) + 'g（全体の設計値 ' + fmt(totalNominal) + 'g に対して ' + Math.round(knownShare * 100) + '%）。残りの ' + fmt(totalMissing) + 'g 分は未計量で、合計には入れていません。赤い縞がその分です。'
        : 'Weighed so far: ' + fmt(totalKnown) + ' g of a ' + fmt(totalNominal) + ' g whole (design values) — ' + Math.round(knownShare * 100) + '%. The remaining ' + fmt(totalMissing) + ' g is unweighed and is not counted in any total; the red hatching is that part.';
    }
  }
})();
