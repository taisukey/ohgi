/* ohgi — a zero-dependency, single-file sunburst viewer.
 * Pass it a tree, it opens as a fan. (MIT)
 * https://github.com/taisukey/ohgi
 * Ohgi.render(el, tree, options) — tree { name, value?, children? };
 * importers fromEdges / fromRows / fromCSV; diffTrees;
 * decisionList / marksToCSV. Options and details: README.md.
 */
(function (global) {
  "use strict";

  var INK = "#151516", PAPER = "#f7f7f8", XLINK = "http://www.w3.org/1999/xlink";
  var DEFAULT_PALETTE = ["#a3762a", "#5f7d95", "#6d8155", "#8a6472",
                         "#7a6a9a", "#4f7d7a", "#b08968", "#64748b"];
  var NS = "http://www.w3.org/2000/svg";

  /* ----- pure layout (no DOM; testable) ----- */

  function weightOf(node) {
    var ch = node.children || [];
    if (!ch.length) return typeof node.value === "number" ? Math.max(node.value, 0) : 1;
    var s = 0;
    for (var i = 0; i < ch.length; i++) s += weightOf(ch[i]);
    return s;
  }

  function maxDepth(node, d) {
    var ch = node.children || [], m = d;
    for (var i = 0; i < ch.length; i++) m = Math.max(m, maxDepth(ch[i], d + 1));
    return m;
  }

  /* Flatten a tree into segments with angles (radians, -PI/2 start). */
  function layout(root) {
    var segs = [];
    var total = weightOf(root);
    function walk(node, depth, a0, a1, branch) {
      var ch = node.children || [];
      if (depth > 0) {
        segs.push({ node: node, name: node.name, depth: depth,
                    a0: a0, a1: a1, branch: branch,
                    weight: weightOf(node),
                    share: total > 0 ? weightOf(node) / total : 0 });
      }
      var a = a0;
      var w = weightOf(node);
      for (var i = 0; i < ch.length; i++) {
        var span = w > 0 ? (a1 - a0) * weightOf(ch[i]) / w : 0;
        walk(ch[i], depth + 1, a, a + span, depth === 0 ? i : branch);
        a += span;
      }
    }
    walk(root, 0, -Math.PI / 2, Math.PI * 1.5, -1);
    return { segments: segs, total: total, depth: maxDepth(root, 0) };
  }

  function fromEdges(nodes, edges, rootId) {
    var info = {}, list = [], i, k;
    if (Object.prototype.toString.call(nodes) === "[object Array]") list = nodes;
    else for (k in nodes) if (nodes.hasOwnProperty(k)) list.push({ id: k, label: nodes[k].label || nodes[k].name, name: nodes[k].name, img: nodes[k].img, href: nodes[k].href, note: nodes[k].note });
    for (i = 0; i < list.length; i++) {
      var s = list[i];
      info[s.id] = { id: s.id, name: s.label || s.name || String(s.id), img: s.img, href: s.href, note: s.note };
    }
    var childrenOf = {}, hasParent = {}, j, e;
    for (j = 0; j < edges.length; j++) {
      e = edges[j];
      var from = e.from || e[0], to = e.to || e[1], qty = e.qty != null ? e.qty : (e[2] != null ? e[2] : 1);
      if (!info[from] || !info[to]) continue;
      (childrenOf[from] || (childrenOf[from] = [])).push({ id: to, qty: qty });
      hasParent[to] = true;
    }
    /* Fresh node per occurrence (a shared child appears once per
       parent, with its own path product). Cycles are reported.
       Leaf weight = product of quantities along the path. */
    function build(id, acc, path) {
      if (path[id]) throw new Error("ohgi.fromEdges: cycle detected at \"" + id + "\"");
      path[id] = true;
      var base = info[id], node = { id: base.id, name: base.name }, ch = childrenOf[id] || [], c;
      if (base.img) node.img = base.img;
      if (base.href) node.href = base.href;
      if (base.note) node.note = base.note;
      if (!ch.length) node.value = acc;
      else { node.children = []; for (c = 0; c < ch.length; c++) node.children.push(build(ch[c].id, acc * ch[c].qty, path)); }
      delete path[id];
      return node;
    }
    var roots = [], id2;
    for (id2 in info) if (!hasParent[id2]) roots.push(id2);
    if (rootId != null && info[rootId] && roots.length <= 1) return build(rootId, 1, {});
    if (!roots.length) throw new Error("ohgi.fromEdges: no root node (cycle?)");
    if (roots.length === 1) return build(roots[0], 1, {});
    /* several parentless roots: wrap them all (named root first) */
    var ordered = [], r;
    if (rootId != null && info[rootId] && !hasParent[rootId]) ordered.push(rootId);
    for (r = 0; r < roots.length; r++) if (roots[r] !== rootId) ordered.push(roots[r]);
    var wrap = { id: "__root__", name: "root", children: [] };
    for (r = 0; r < ordered.length; r++) wrap.children.push(build(ordered[r], 1, {}));
    return wrap;
  }


  /* ----- data import: parent-child rows and CSV -----
     Same semantics as holon: rows { id, parent, name, value,
     img?, href?, note? }, parent empty = root; value counts on
     leaves only. CSV header optional. */

  function fromRows(rows) {
    var byId = {}, order = [], i, r, n;
    for (i = 0; i < rows.length; i++) {
      r = rows[i]; if (r == null || r.id == null || r.id === "") continue;
      if (byId[String(r.id)]) continue; /* duplicate id: first row wins */
      n = { id: String(r.id), name: r.name || r.label || String(r.id), children: [] };
      if (r.value != null && r.value !== "") n.value = +r.value;
      if (r.img) n.img = r.img;
      if (r.href) n.href = r.href;
      if (r.note) n.note = r.note;
      byId[n.id] = n; order.push(r);
    }
    var roots = [];
    for (i = 0; i < order.length; i++) {
      r = order[i]; n = byId[String(r.id)];
      var par = (r.parent == null || r.parent === "") ? null : byId[String(r.parent)];
      if (par && par !== n) par.children.push(n); else roots.push(n);
    }
    function prune(node) {
      if (!node.children) return;
      if (!node.children.length) { delete node.children; return; }
      delete node.value;
      for (var j = 0; j < node.children.length; j++) prune(node.children[j]);
    }
    for (i = 0; i < roots.length; i++) prune(roots[i]);
    /* unreachable nodes are in a parent cycle: report, not drop */
    var reached = {}, stack = roots.slice(), lost = [];
    while (stack.length) { var cur = stack.pop(); reached[cur.id] = true; var cc = cur.children || []; for (i = 0; i < cc.length; i++) stack.push(cc[i]); }
    for (var bid in byId) if (!reached[bid]) lost.push(bid);
    if (lost.length) throw new Error("ohgi.fromRows: unreachable nodes (parent cycle?): " + lost.join(", "));
    if (roots.length === 1) return roots[0];
    return { id: "__root__", name: "root", children: roots };
  }

  function parseCSV(text) {
    var rows = [], row = [], cell = "", inQ = false, i, c;
    text = String(text == null ? "" : text).replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    for (i = 0; i < text.length; i++) {
      c = text.charAt(i);
      if (inQ) {
        if (c === "\"") { if (text.charAt(i + 1) === "\"") { cell += "\""; i++; } else inQ = false; }
        else cell += c;
      } else if (c === "\"") inQ = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n") { row.push(cell); cell = ""; rows.push(row); row = []; }
      else cell += c;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.join("").replace(/\s/g, "") !== ""; });
  }

  function fromCSV(text) {
    var grid = parseCSV(text), head = null, start = 0, out = [], i, r;
    var HEADER_NAMES = {};
    "id code parent parent_id parentid name label title value qty quantity count img image icon photo href url link note memo desc".split(" ").forEach(function (w) { HEADER_NAMES[w] = 1; });
    if (grid.length) {
      /* header = a row of known column names (exact match, >= 2);
         a substring guess ate data rows containing "id" */
      var matches = 0;
      for (i = 0; i < grid[0].length; i++) if (HEADER_NAMES[grid[0][i].replace(/^\s+|\s+$/g, "").toLowerCase()]) matches++;
      if (matches >= 2) {
        head = []; for (i = 0; i < grid[0].length; i++) head.push(grid[0][i].replace(/^\s+|\s+$/g, "").toLowerCase());
        start = 1;
      }
    }
    function col(r, names, dflt) {
      if (!head) return r[dflt];
      for (var j = 0; j < names.length; j++) { var k = head.indexOf(names[j]); if (k >= 0) return r[k]; }
      return undefined;
    }
    for (i = start; i < grid.length; i++) {
      r = grid[i];
      out.push({
        id: col(r, ["id", "code"], 0),
        parent: col(r, ["parent", "parent_id", "parentid"], 1),
        name: col(r, ["name", "label", "title"], 2),
        value: col(r, ["value", "qty", "quantity", "count"], 3),
        img: col(r, ["img", "image", "icon", "photo"], 4),
        href: col(r, ["href", "url", "link"], 5),
        note: col(r, ["note", "memo", "desc"], 6)
      });
    }
    return fromRows(out);
  }


  /* ----- composition diff (series spec, shared with holon) -----
     diffTrees(a, b) -> { tree, summary }: B with gone ghosts
     spliced in; nodes carry _diff, _prevTotal, _totalB. Children
     match by id, else by name. summary counts places to look. */

  function cloneTree(n) {
    var c = { name: n.name };
    if (n.id != null) c.id = n.id;
    if (typeof n.value === "number") c.value = n.value;
    if (n.img) c.img = n.img;
    if (n.href) c.href = n.href;
    if (n.note) c.note = n.note;
    var ch = n.children || [];
    if (ch.length) { c.children = []; for (var i = 0; i < ch.length; i++) c.children.push(cloneTree(ch[i])); }
    return c;
  }
  function keyOf(n) { return n.id != null && n.id !== "" ? "id:" + n.id : "nm:" + n.name; }

  function markGone(n) {
    n._diff = "gone"; n._prevTotal = weightOf(n); n._totalB = 0;
    var ch = n.children || [];
    for (var i = 0; i < ch.length; i++) markGone(ch[i]);
    return n;
  }
  function mergeTrees(a, b) {
    var ta = a ? weightOf(a) : 0, tb = weightOf(b);
    b._totalB = tb;
    b._prevTotal = a ? ta : undefined;
    b._diff = !a ? "new" : (ta !== tb ? "changed" : "same");
    var aKids = a ? (a.children || []) : [], used = {}, out = [], i, j;
    var bKids = b.children || [];
    for (i = 0; i < bKids.length; i++) {
      var ak = null;
      for (j = 0; j < aKids.length; j++) {
        if (!used[j] && keyOf(aKids[j]) === keyOf(bKids[i])) { ak = aKids[j]; used[j] = 1; break; }
      }
      out.push(mergeTrees(ak, bKids[i]));
    }
    for (i = 0; i < aKids.length; i++) {
      if (!used[i]) {
        var pos = Math.min(i, out.length);
        out.splice(pos, 0, markGone(aKids[i]));
      }
    }
    if (out.length) b.children = out; else delete b.children;
    return b;
  }
  function diffTrees(a, b) {
    var tree = mergeTrees(cloneTree(a), cloneTree(b));
    var summary = { added: 0, removed: 0, changed: 0 };
    (function count(n, isRoot, inChanged) {
      var deeper = inChanged;
      if (!isRoot) {
        if (n._diff === "new") { summary.added++; return; }
        if (n._diff === "gone") { summary.removed++; return; }
        if (n._diff === "changed" && !inChanged) { summary.changed++; deeper = true; }
      }
      var ch = n.children || [];
      for (var i = 0; i < ch.length; i++) count(ch[i], false, deeper);
    })(tree, true, false);
    return { tree: tree, summary: summary };
  }

  /* ----- marks & decision list (M3, series spec) ----- */

  var MARK_ORDER = [null, "flag", "decided", "rejected"];
  var MARK_GLYPH = { flag: "?", decided: "✓", rejected: "×" };
  var MARK_WORD = { flag: "要確認", decided: "決定", rejected: "却下" };

  function pathOf(root, target) {
    var path = [];
    (function walk(n, trail) {
      if (path.length) return;
      var here = trail.concat([n.name]);
      if (n === target) { path = here; return; }
      var ch = n.children || [];
      for (var i = 0; i < ch.length; i++) walk(ch[i], here);
    })(root, []);
    return path;
  }
  function markKeyOf(root, node) {
    if (node.id != null && node.id !== "") return String(node.id);
    return pathOf(root, node).join("/");
  }
  function decisionList(tree, marks) {
    marks = marks || {};
    var total = weightOf(tree), rows = [];
    (function walk(n, trail) {
      var here = trail.concat([n.name]);
      var key = (n.id != null && n.id !== "") ? String(n.id) : here.join("/");
      if (marks[key]) rows.push({ key: key, name: n.name, path: here.join("/"),
        mark: marks[key], share: total ? weightOf(n) / total : 0 });
      var ch = n.children || [];
      for (var i = 0; i < ch.length; i++) walk(ch[i], here);
    })(tree, []);
    return rows;
  }
  function marksToCSV(rows) {
    function q(s) { s = String(s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
    var out = ["key,name,path,mark,share"];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      out.push([q(r.key), q(r.name), q(r.path), r.mark, r.share.toFixed(4)].join(","));
    }
    return out.join("\n") + "\n";
  }

  /* ----- rendering ----- */

  function mkEl(tag, css) { var d = document.createElement(tag); if (css) d.style.cssText = css; return d; }
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function pt(cx, cy, r, a) { return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
  function arcPath(cx, cy, rIn, rOut, a0, a1) {
    var p0 = pt(cx, cy, rOut, a0), p1 = pt(cx, cy, rOut, a1),
        p2 = pt(cx, cy, rIn, a1), p3 = pt(cx, cy, rIn, a0);
    function f(pta) { return pta[0].toFixed(1) + "," + pta[1].toFixed(1); }
    if (a1 - a0 >= Math.PI * 2 - 1e-9) {
      var pm = pt(cx, cy, rOut, a0 + Math.PI), p3m = pt(cx, cy, rIn, a0 + Math.PI);
      return "M" + f(p0) + " A" + rOut + "," + rOut + " 0 1 1 " + f(pm) +
        " A" + rOut + "," + rOut + " 0 1 1 " + f(p1) + " L" + f(p2) +
        " A" + rIn + "," + rIn + " 0 1 0 " + f(p3m) +
        " A" + rIn + "," + rIn + " 0 1 0 " + f(p3) + " Z";
    }
    var large = (a1 - a0) > Math.PI ? 1 : 0;
    return "M" + p0[0].toFixed(1) + "," + p0[1].toFixed(1) +
      " A" + rOut + "," + rOut + " 0 " + large + " 1 " + p1[0].toFixed(1) + "," + p1[1].toFixed(1) +
      " L" + p2[0].toFixed(1) + "," + p2[1].toFixed(1) +
      " A" + rIn + "," + rIn + " 0 " + large + " 0 " + p3[0].toFixed(1) + "," + p3[1].toFixed(1) + " Z";
  }
  function pct(x) { if (!isFinite(x)) x = 0; return (x * 100).toFixed(1).replace(/\.0$/, "") + "%"; }

  function render(target, data, options) {
    options = options || {};
    var size = options.size || 560;
    var palette = options.palette || DEFAULT_PALETTE;
    var mono = !!options.monochrome;
    var fontSize = options.fontSize || 12;
    var showLegend = options.legend !== false;
    var mode = options.mode === "icicle" ? "icicle" : "fan";

    var root = data;
    var diffSummary = null;
    if (options.diff) {
      var dres = diffTrees(options.diff, data);
      root = dres.tree; diffSummary = dres.summary;
    }
    var focusNode = root;
    /* marks (M3): active only when the caller passes marks/onMark */
    var marks = null;
    if (options.marks || typeof options.onMark === "function") {
      marks = {};
      if (options.marks) for (var mk in options.marks) marks[mk] = options.marks[mk];
    }
    function keyFor(node) { return markKeyOf(root, node); }
    function cycleMark(node) {
      var key = keyFor(node);
      var cur = marks[key] || null;
      var next = MARK_ORDER[(MARK_ORDER.indexOf(cur) + 1) % MARK_ORDER.length];
      if (next) marks[key] = next; else delete marks[key];
      if (typeof options.onMark === "function") options.onMark(key, next, marks);
      draw();
    }
    /* quick view: framed photo (never cropped), name, note, page button */
    var quick = mkEl("div");
    quick.style.cssText = "position:absolute;top:0;right:0;bottom:0;left:0;display:none;align-items:center;justify-content:center;background:rgba(247,247,248,.88);z-index:5;";
    function openQuick(node) {
      quick.innerHTML = "";
      var card = mkEl("div");
      card.setAttribute("role", "dialog");
      card.setAttribute("aria-label", node.name);
      card.style.cssText = "background:#fff;border:1px solid #d8d8dc;border-radius:10px;padding:16px;width:300px;box-shadow:0 8px 30px rgba(21,21,22,.18);";
      if (node.img) {
        var frame = mkEl("div");
        frame.style.cssText = "border:1px solid #e2e2e6;border-radius:8px;padding:10px;background:#f7f7f8;text-align:center;";
        var im = mkEl("img");
        im.src = node.img; im.alt = "";
        im.style.cssText = "max-width:100%;max-height:180px;";
        frame.appendChild(im); card.appendChild(frame);
      }
      var nm = mkEl("div");
      nm.style.cssText = "font-weight:700;font-size:16px;margin:12px 0 4px;";
      nm.textContent = node.name;
      card.appendChild(nm);
      if (node.note) {
        var nt = mkEl("div");
        nt.style.cssText = "color:#55555c;font-size:13px;margin-bottom:6px;";
        nt.textContent = node.note;
        card.appendChild(nt);
      }
      var brow = mkEl("div");
      brow.style.cssText = "display:flex;gap:8px;margin-top:10px;";
      if (node.href) {
        var a = mkEl("a");
        a.href = node.href; a.textContent = "部品ページを開く";
        a.style.cssText = "background:#151516;color:#f7f7f8;padding:7px 12px;border-radius:6px;text-decoration:none;font-size:13px;";
        brow.appendChild(a);
      }
      var cl = mkEl("button");
      cl.textContent = "閉じる";
      cl.style.cssText = "padding:7px 12px;font-size:13px;";
      cl.addEventListener("click", function () { quick.style.display = "none"; });
      brow.appendChild(cl);
      card.appendChild(brow);
      quick.appendChild(card);
      quick.style.display = "flex";
    }
    quick.addEventListener("click", function (e) { if (e.target === quick) quick.style.display = "none"; });
    document.addEventListener("keydown", function (ev) {
      if (ev.keyCode === 27 && quick.style.display !== "none") quick.style.display = "none";
    });

    function download(name, text, type) {
      var blob = new Blob([text], { type: type });
      var a = mkEl("a");
      a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 100);
    }
    /* parent lookup by identity, via traversal */
    function backRect(rb) {
      rb.style.cursor = "pointer";
      rb.setAttribute("tabindex", "0");
      var back = function () { var par = parentOf(focusNode); if (par) setFocus(par); };
      rb.addEventListener("click", back);
      rb.addEventListener("keydown", function (ev) { if (ev.keyCode === 13 || ev.keyCode === 32) { ev.preventDefault(); back(); } });
      var rh = el("title", {}, rb); rh.textContent = "戻る";
    }
    function parentOf(node) {
      var found = null;
      (function walk(n) {
        var ch = n.children || [];
        for (var i = 0; i < ch.length; i++) { if (ch[i] === node) found = n; else walk(ch[i]); }
      })(root);
      return found;
    }

    target.innerHTML = "";
    var wrap = mkEl("div");
    wrap.style.cssText = "display:flex;gap:20px;align-items:flex-start;flex-wrap:wrap;font-family:inherit;position:relative;";
    target.appendChild(wrap);
    wrap.appendChild(quick);
    var svg = mode === "icicle"
      ? el("svg", { role: "group", "aria-label": root.name }, null)
      : el("svg", { width: size, height: size, viewBox: "0 0 " + size + " " + size,
                    role: "group", "aria-label": root.name }, null);
    svg.style.cssText = "flex:none;max-width:100%;height:auto;";
    wrap.appendChild(svg);
    var legend = null;
    if (showLegend) {
      legend = mkEl("div");
      legend.style.cssText = "min-width:180px;flex:1;font-size:13px;line-height:1.5;";
      wrap.appendChild(legend);
    }

    function colour(branch, depth) {
      if (mono) return INK;
      return palette[((branch % palette.length) + palette.length) % palette.length];
    }
    function opacity(depth) { return Math.max(0.42, 0.94 - 0.14 * (depth - 1)); }

    function drawIcicle(lay) {
      if (options.orientation === "vertical") { drawIcicleVertical(lay); return; }
      var W = options.width || 720, bandH = options.bandHeight || 34, rootH = 30;
      var H = rootH + lay.depth * bandH + 2;
      svg.setAttribute("width", W); svg.setAttribute("height", H);
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      var i, seg;
      var rb = el("rect", { x: 0, y: 0, width: W, height: rootH, fill: INK }, svg);
      var rt = el("text", { x: 10, y: rootH / 2 + fontSize * 0.35, "font-size": fontSize,
                            fill: PAPER, "pointer-events": "none" }, svg);
      rt.textContent = focusNode.name;
      if (focusNode !== root) backRect(rb);
      for (i = 0; i < lay.segments.length; i++) {
        seg = lay.segments[i];
        (function (seg) {
          var x = (seg.a0 + Math.PI / 2) / (Math.PI * 2) * W;
          var w = (seg.a1 - seg.a0) / (Math.PI * 2) * W;
          var y = rootH + (seg.depth - 1) * bandH;
          var r = el("rect", { x: x, y: y, width: Math.max(w - 1, 0.5), height: bandH - 1,
            fill: colour(seg.branch, seg.depth), opacity: opacity(seg.depth) }, svg);
          if (seg.node._diff === "new") {
            r.setAttribute("stroke", "#e8481f"); r.setAttribute("stroke-width", 2.5);
          } else if (seg.node._diff === "gone") {
            r.setAttribute("fill", INK); r.setAttribute("opacity", 0.15);
            r.setAttribute("stroke", INK); r.setAttribute("stroke-dasharray", "4 3");
            r.setAttribute("stroke-opacity", 0.5);
          }
          if ((seg.node.children || []).length) {
            r.style.cursor = "pointer";
            r.setAttribute("tabindex", "0");
            r.addEventListener("click", function () { setFocus(seg.node); });
            r.addEventListener("keydown", function (ev) {
              if (ev.keyCode === 13 || ev.keyCode === 32) { ev.preventDefault(); setFocus(seg.node); }
            });
          }
          var title = el("title", {}, r);
          title.textContent = seg.name + " — " + pct(seg.weight / lay.total) +
            (seg.node._diff === "new" ? "（追加）" : seg.node._diff === "gone" ? "（削除）" : "");
          var textLen = seg.name.length * fontSize * 0.62;
          if (seg.node._diff !== "gone" && w >= textLen + 14 && bandH >= fontSize + 8) {
            var tx = el("text", { x: x + 7, y: y + bandH / 2 + fontSize * 0.35,
              "font-size": fontSize, fill: PAPER, "pointer-events": "none" }, svg);
            tx.textContent = seg.name;
          }
          if (marks && seg.node._diff !== "gone") {
            var mv2 = marks[keyFor(seg.node)];
            if (mv2 && w >= 22) {
              var mt2 = el("text", { x: x + w - 8, y: y + bandH / 2 + 5,
                "text-anchor": "middle", "font-size": 13, "font-weight": 700,
                fill: mv2 === "flag" ? "#e8481f" : (mv2 === "decided" ? INK : "#8a8a90"),
                "pointer-events": "none" }, svg);
              mt2.textContent = MARK_GLYPH[mv2];
            }
          }
        })(seg);
      }
    }

    /* icicle transposed: depth runs left to right as columns, shares
       run down the vertical axis, labels read bottom to top. */
    function drawIcicleVertical(lay) {
      var H = options.height || 520, colW = options.bandHeight || 34, rootW = 30;
      var W = rootW + lay.depth * colW + 2;
      svg.setAttribute("width", W); svg.setAttribute("height", H);
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      var i, seg;
      var rb = el("rect", { x: 0, y: 0, width: rootW, height: H, fill: INK }, svg);
      var rcx = rootW / 2, rcy = H / 2;
      var rt = el("text", { x: rcx, y: rcy, "text-anchor": "middle", "font-size": fontSize,
        fill: PAPER, "pointer-events": "none",
        transform: "rotate(-90 " + rcx + " " + rcy + ")" }, svg);
      rt.textContent = focusNode.name;
      if (focusNode !== root) backRect(rb);
      for (i = 0; i < lay.segments.length; i++) {
        seg = lay.segments[i];
        (function (seg) {
          var y = (seg.a0 + Math.PI / 2) / (Math.PI * 2) * H;
          var h = (seg.a1 - seg.a0) / (Math.PI * 2) * H;
          var x = rootW + (seg.depth - 1) * colW;
          var r = el("rect", { x: x, y: y, width: colW - 1, height: Math.max(h - 1, 0.5),
            fill: colour(seg.branch, seg.depth), opacity: opacity(seg.depth) }, svg);
          if (seg.node._diff === "new") {
            r.setAttribute("stroke", "#e8481f"); r.setAttribute("stroke-width", 2.5);
          } else if (seg.node._diff === "gone") {
            r.setAttribute("fill", INK); r.setAttribute("opacity", 0.15);
            r.setAttribute("stroke", INK); r.setAttribute("stroke-dasharray", "4 3");
            r.setAttribute("stroke-opacity", 0.5);
          }
          if ((seg.node.children || []).length) {
            r.style.cursor = "pointer";
            r.setAttribute("tabindex", "0");
            r.addEventListener("click", function () { setFocus(seg.node); });
            r.addEventListener("keydown", function (ev) {
              if (ev.keyCode === 13 || ev.keyCode === 32) { ev.preventDefault(); setFocus(seg.node); }
            });
          }
          var title = el("title", {}, r);
          title.textContent = seg.name + " — " + pct(seg.weight / lay.total) +
            (seg.node._diff === "new" ? "（追加）" : seg.node._diff === "gone" ? "（削除）" : "");
          /* Labels use real vertical writing (writing-mode);
             length is estimated per character (approximate). */
          var estH = seg.name.length * (fontSize + 2);
          var imgSide = 0, labelTop = y + 6;
          if (seg.node._diff !== "gone" && seg.node.img && colW >= 30) {
            var cand = colW - 12;
            if (h >= cand + 24) {
              imgSide = cand;
              var im = el("image", { x: x + (colW - imgSide) / 2, y: y + 5,
                width: imgSide, height: imgSide, href: seg.node.img,
                "xlink:href": seg.node.img }, svg);
              im.setAttributeNS(XLINK, "xlink:href", seg.node.img);
              labelTop = y + 5 + imgSide + 5;
            }
          }
          if (seg.node._diff !== "gone" && h >= (labelTop - y) + estH + 4 && colW >= fontSize + 8) {
            var tx = el("text", { x: x + colW / 2, y: labelTop,
              "font-size": fontSize, fill: PAPER, "pointer-events": "none",
              style: "writing-mode: vertical-rl; text-orientation: mixed;" }, svg);
            tx.textContent = seg.name;
          }
        })(seg);
      }
    }

    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var lay = layout(focusNode);
      if (mode === "icicle") { drawIcicle(lay); drawLegend(); return; }
      var cx = size / 2, cy = size / 2;
      var R0 = size * 0.085;
      var RW = lay.depth > 0 ? (size / 2 - R0 - 4) / lay.depth : 0;
      var i, s, seg;

      for (i = 0; i < lay.segments.length; i++) {
        seg = lay.segments[i];
        (function (seg) {
          var rIn = R0 + (seg.depth - 1) * RW, rOut = R0 + seg.depth * RW;
          var p = el("path", { d: arcPath(cx, cy, rIn, rOut, seg.a0, seg.a1),
            fill: colour(seg.branch, seg.depth), opacity: opacity(seg.depth),
            stroke: PAPER, "stroke-width": 1.5 }, svg);
          if (seg.node._diff === "new") {
            p.setAttribute("stroke", "#e8481f"); p.setAttribute("stroke-width", 2.5);
          } else if (seg.node._diff === "gone") {
            p.setAttribute("fill", INK); p.setAttribute("opacity", 0.15);
            p.setAttribute("stroke", INK); p.setAttribute("stroke-dasharray", "4 3");
            p.setAttribute("stroke-opacity", 0.5);
          }
          if ((seg.node.children || []).length) {
            p.style.cursor = "pointer";
            p.setAttribute("tabindex", "0");
            p.addEventListener("click", function () { setFocus(seg.node); });
            p.addEventListener("keydown", function (ev) {
              if (ev.keyCode === 13 || ev.keyCode === 32) { ev.preventDefault(); setFocus(seg.node); }
            });
          }
          var title = el("title", {}, p);
          title.textContent = seg.name + " — " + pct(seg.weight / lay.total) +
            (seg.node._diff === "new" ? "（追加）" : seg.node._diff === "gone" ? "（削除）" : "");
          /* label: tangential, only when the arc can hold the text */
          var mid = (seg.a0 + seg.a1) / 2, rm = (rIn + rOut) / 2;
          var arcLen = rm * (seg.a1 - seg.a0);
          var textLen = seg.name.length * fontSize * 0.62;
          var drewLabel = seg.node._diff !== "gone" && (seg.a1 - seg.a0) >= 0.20 && arcLen >= textLen + 8;
          if (drewLabel) {
            var pos = pt(cx, cy, rm, mid);
            var deg = mid * 180 / Math.PI + 90;
            if (deg > 90 && deg < 270) deg += 180;
            var t = el("text", { x: pos[0], y: pos[1] + fontSize * 0.35,
              "text-anchor": "middle", "font-size": fontSize, fill: PAPER,
              transform: "rotate(" + deg.toFixed(1) + " " + pos[0] + " " + pos[1] + ")",
              "pointer-events": "none" }, svg);
            t.textContent = seg.name;
          }
          /* mark glyph: one character, just past the label's end */
          if (marks && seg.node._diff !== "gone") {
            var mv = marks[keyFor(seg.node)];
            var gAng = drewLabel ? mid + (textLen / 2 + 12) / rm : mid;
            if (mv && (seg.a1 - seg.a0) >= 0.12 && gAng <= seg.a1 - 0.03) {
              var mp = pt(cx, cy, rm, gAng);
              var mt = el("text", { x: mp[0], y: mp[1] + 5,
                "text-anchor": "middle", "font-size": 13, "font-weight": 700,
                fill: mv === "flag" ? "#e8481f" : (mv === "decided" ? INK : "#8a8a90"),
                "pointer-events": "none" }, svg);
              mt.textContent = MARK_GLYPH[mv];
            }
          }
        })(seg);
      }

      /* centre: the focused part's photo, else the ink disc */
      var c;
      if (focusNode.img) {
        var cid = "ohgi-clip-" + Math.floor(Math.random() * 1e9);
        var defs = el("defs", {}, svg);
        var cp = el("clipPath", { id: cid }, defs);
        el("circle", { cx: cx, cy: cy, r: R0 - 7 }, cp);
        c = el("circle", { cx: cx, cy: cy, r: R0 - 2, fill: "#ffffff", stroke: "#e8481f", "stroke-width": 2 }, svg);
        var cim = el("image", { x: cx - R0 + 9, y: cy - R0 + 9,
          width: (R0 - 9) * 2, height: (R0 - 9) * 2,
          preserveAspectRatio: "xMidYMid meet", "clip-path": "url(#" + cid + ")" }, svg);
        cim.setAttribute("href", focusNode.img);
        cim.setAttributeNS(XLINK, "xlink:href", focusNode.img);
        if (focusNode === root) {
          cim.style.cursor = "pointer";
          cim.addEventListener("click", function () { openQuick(focusNode); });
        } else {
          cim.style.pointerEvents = "none"; /* clicks fall through to the ring (back) */
        }
      } else {
        c = el("circle", { cx: cx, cy: cy, r: R0 - 2, fill: INK }, svg);
        var lines = String(focusNode.name).split("\n");
        for (i = 0; i < lines.length; i++) {
          var ct = el("text", { x: cx, y: cy + (i - (lines.length - 1) / 2) * (fontSize + 3) + fontSize * 0.35,
            "text-anchor": "middle", "font-size": fontSize, fill: PAPER, "pointer-events": "none" }, svg);
          ct.textContent = lines[i];
        }
      }
      if (focusNode !== root) backRect(c);

      drawLegend();
    }

    /* legend: the focused node's children, by share */
    function drawLegend() {
      var i;
      if (legend) {
        legend.innerHTML = "";
        if (diffSummary) {
          var sum = mkEl("div");
          sum.style.cssText = "font-weight:600;margin-bottom:6px;";
          sum.textContent = "前版との差分：追加 " + diffSummary.added +
            " ・ 削除 " + diffSummary.removed + " ・ 変更 " + diffSummary.changed;
          legend.appendChild(sum);
        }
        var head = mkEl("div");
        head.style.cssText = "font-weight:600;margin-bottom:6px;";
        head.textContent = focusNode.name + " の内訳";
        legend.appendChild(head);
        var ch = (focusNode.children || []).slice();
        var totalW = weightOf(focusNode);
        ch.sort(function (a, b) { return weightOf(b) - weightOf(a); });
        for (i = 0; i < ch.length; i++) {
          (function (child, idx) {
            var row = mkEl("div");
            var branchIdx = focusNode === root ? (focusNode.children || []).indexOf(child) : -1;
            row.style.cssText = "display:flex;gap:8px;align-items:baseline;padding:2px 0;" +
              ((child.children || []).length ? "cursor:pointer;" : "");
            var chip = mkEl("span");
            /* branch index for colour: recompute from layout order */
            var order = (focusNode.children || []).indexOf(child);
            chip.style.cssText = "flex:none;width:10px;height:10px;display:inline-block;background:" +
              (focusNode === root ? colour(order, 1) : colourOfNode(child)) + ";";
            var nm = mkEl("span"); nm.textContent = child.name;
            var pc = mkEl("span");
            pc.style.cssText = "margin-left:auto;color:#55555c;";
            if (diffSummary && child._diff === "gone") {
              pc.textContent = "削除（前 " + pct(focusNode._prevTotal ? weightOf(child) / focusNode._prevTotal : 0) + "）";
              row.style.opacity = "0.6";
            } else if (diffSummary && child._diff === "changed") {
              pc.textContent = "今 " + pct(focusNode._totalB ? (child._totalB || 0) / focusNode._totalB : 0) + "（前 " +
                pct(focusNode._prevTotal ? (child._prevTotal || 0) / focusNode._prevTotal : 0) + "）";
            } else if (diffSummary) {
              pc.textContent = pct(weightOf(child) / totalW) +
                (child._diff === "new" ? "（追加）" : "");
            } else {
              pc.textContent = pct(weightOf(child) / totalW);
            }
            row.appendChild(chip);
            if (child.img) {
              var th = mkEl("img");
              th.src = child.img; th.alt = "";
              th.title = "すぐ見る";
              th.style.cssText = "flex:none;width:30px;height:30px;object-fit:contain;border:1px solid #e2e2e6;border-radius:5px;background:#fff;padding:2px;cursor:pointer;";
              (function (node) { th.addEventListener("click", function (ev) { ev.stopPropagation(); openQuick(node); }); })(child);
              row.appendChild(th);
            }
            row.appendChild(nm); row.appendChild(pc);
            if (marks) {
              var mv3 = marks[keyFor(child)];
              var mb = mkEl("button");
              mb.type = "button";
              mb.setAttribute("aria-label", "印を付け替える" + (mv3 ? "（現在：" + MARK_WORD[mv3] + "）" : "（現在：なし）"));
              mb.textContent = mv3 ? MARK_GLYPH[mv3] : "印";
              mb.title = "印を付け替える（なし→要確認→決定→却下）" + (mv3 ? "：現在は" + MARK_WORD[mv3] : "");
              mb.style.cssText = "flex:none;cursor:pointer;margin-left:10px;padding:0 7px;" +
                "border:1px solid " + (mv3 === "flag" ? "#e8481f" : "#c9c9ce") + ";border-radius:8px;font-size:11px;" +
                (mv3 === "flag" ? "color:#e8481f;font-weight:700;" : mv3 ? "color:#151516;" : "color:#8a8a90;");
              (function (node) {
                mb.addEventListener("click", function (ev) { ev.stopPropagation(); cycleMark(node); });
              })(child);
              row.appendChild(mb);
            }
            if ((child.children || []).length) row.addEventListener("click", function () { setFocus(child); });
            legend.appendChild(row);
          })(ch[i], i);
        }
        if (focusNode !== root) {
          var up = mkEl("div");
          up.style.cssText = "margin-top:8px;color:#55555c;cursor:pointer;";
          up.textContent = "← ひとつ上へ戻る";
          up.addEventListener("click", function () { var p = parentOf(focusNode); if (p) setFocus(p); });
          legend.appendChild(up);
        }
        if (marks) {
          var drows = decisionList(root, marks);
          if (drows.length) {
            var dh = mkEl("div");
            dh.style.cssText = "font-weight:600;margin:12px 0 6px;";
            dh.textContent = "決定リスト（" + drows.length + "件）";
            legend.appendChild(dh);
            drows.forEach(function (r) {
              var dr = mkEl("div");
              dr.style.cssText = "display:flex;gap:8px;align-items:baseline;padding:2px 0;";
              var dn = mkEl("span"); dn.textContent = r.name;
              var dm = mkEl("span");
              dm.textContent = MARK_GLYPH[r.mark] + " " + MARK_WORD[r.mark];
              if (r.mark === "flag") { dm.style.color = "#e8481f"; dm.style.fontWeight = "700"; }
              var dp = mkEl("span");
              dp.style.cssText = "margin-left:auto;color:#55555c;";
              dp.textContent = pct(r.share);
              dr.appendChild(dn); dr.appendChild(dm); dr.appendChild(dp);
              legend.appendChild(dr);
            });
            var brow = mkEl("div");
            brow.style.cssText = "margin-top:8px;display:flex;gap:8px;";
            [["CSV で書き出す", "ohgi-decisions.csv", "text/csv", function () { return marksToCSV(decisionList(root, marks)); }],
             ["JSON で書き出す", "ohgi-decisions.json", "application/json", function () { return JSON.stringify(decisionList(root, marks), null, 2); }]].forEach(function (spec) {
              var b = mkEl("button"); b.textContent = spec[0];
              b.addEventListener("click", function () { download(spec[1], spec[3](), spec[2]); });
              brow.appendChild(b);
            });
            legend.appendChild(brow);
          }
        }
      }
    }

    /* colour of an arbitrary node = its top-level branch colour */
    function colourOfNode(node) {
      var i;
      function contains(n, targetNode) {
        if (n === targetNode) return true;
        var ch = n.children || [];
        for (var i = 0; i < ch.length; i++) if (contains(ch[i], targetNode)) return true;
        return false;
      }
      var tops = root.children || [];
      for (i = 0; i < tops.length; i++) if (contains(tops[i], node)) return colour(i, 1);
      return INK;
    }

    function setFocus(node) {
      focusNode = node;
      draw();
      if (typeof options.onFocus === "function") options.onFocus(node);
    }

    draw();

    return {
      focus: setFocus,
      back: function () { var p = parentOf(focusNode); if (p) setFocus(p); },
      toSVG: function () { return new XMLSerializer().serializeToString(svg); },
      destroy: function () { target.innerHTML = ""; },
      layout: layout(root)
    };
  }

  /* keifu grammar in, tree out: data { nodes, edges } exactly as
     keifu / keifu-tui / keifu-mcp speak it. Same steel. */
  function fromKeifu(data) {
    if (!data || !data.nodes || !data.edges) throw new Error("ohgi.fromKeifu: needs { nodes, edges }");
    return fromEdges(data.nodes, data.edges);
  }

  global.Ohgi = { render: render, layout: layout, fromKeifu: fromKeifu, fromEdges: fromEdges, fromRows: fromRows, fromCSV: fromCSV, diffTrees: diffTrees, decisionList: decisionList, marksToCSV: marksToCSV, version: "0.9.0" };
})(typeof window !== "undefined" ? window : this);
