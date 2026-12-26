/* ohgi — a zero-dependency, single-file sunburst viewer.
 * Pass it a tree, it opens as a fan. (MIT)
 * https://github.com/taisukey/ohgi
 * Ohgi.render(el, tree, options) — tree { name, value?, children? };
 * importers fromEdges / fromRows / fromCSV / fromXLSX
 * (async, read-only); diffTrees;
 * decisionList / marksToCSV. Options and details: README.md.
 */
(function (global) {
  "use strict";

  var INK = "#151516", PAPER = "#f7f7f8", XLINK = "http://www.w3.org/1999/xlink";
  var DEFAULT_PALETTE = ["#a3762a", "#5f7d95", "#6d8155", "#8a6472",
                         "#7a6a9a", "#4f7d7a", "#b08968", "#64748b"];
  var NS = "http://www.w3.org/2000/svg";

  /* ----- pure layout (no DOM; testable) ----- */

  /* placeholder: the stand-in weight for missing leaves, so
     legend shares agree with the fan's angles. Without it a
     missing leaf counts 1 (the pre-missing behaviour). */
  function weightOf(node, placeholder) {
    var ch = node.children || [];
    if (!ch.length) {
      if (node.missing && placeholder != null) return placeholder;
      return typeof node.value === "number" && isFinite(node.value) ? Math.max(node.value, 0) : 1;
    }
    var s = 0;
    for (var i = 0; i < ch.length; i++) s += weightOf(ch[i], placeholder);
    return s;
  }

  /* Reject malformed trees by name instead of drawing lies:
     non-object nodes, non-array children, non-finite values,
     and reference cycles (a shared subtree object counts). */
  function checkTree(root, who) {
    if (!root || typeof root !== "object")
      throw new Error("ohgi." + who + ": needs a tree object");
    var seen = typeof WeakMap !== "undefined" ? new WeakMap() : [], stack = [root];
    while (stack.length) {
      var n = stack.pop();
      if (!n || typeof n !== "object")
        throw new Error("ohgi." + who + ": node is not an object");
      var dup = seen.get ? seen.get(n) : seen.indexOf(n) >= 0;
      if (dup)
        throw new Error("ohgi." + who + ": cycle or shared subtree in tree at \"" + (n.name || "?") + "\"");
      if (seen.set) seen.set(n, 1); else seen.push(n);
      if (n.missing != null && n.missing !== "unpriced" && n.missing !== "unweighed" && n.missing !== "unknown")
        throw new Error("ohgi." + who + ": missing of \"" + (n.name || "?") + "\" is not unpriced / unweighed / unknown");
      if (n.value != null && (typeof n.value !== "number" || !isFinite(n.value)))
        throw new Error("ohgi." + who + ": value of \"" + (n.name || "?") + "\" is not a finite number");
      if (n.children != null) {
        if (Object.prototype.toString.call(n.children) !== "[object Array]")
          throw new Error("ohgi." + who + ": children of \"" + (n.name || "?") + "\" is not an array");
        for (var i = 0; i < n.children.length; i++) stack.push(n.children[i]);
      }
    }
    return root;
  }
  function tooDeep(who, e) {
    if (e && e.name === "RangeError")
      throw new Error("ohgi." + who + ": tree is too deep to walk");
    throw e;
  }

  function maxDepth(node, d) {
    var ch = node.children || [], m = d;
    for (var i = 0; i < ch.length; i++) m = Math.max(m, maxDepth(ch[i], d + 1));
    return m;
  }

  /* Flatten a tree into segments with angles (radians, -PI/2 start).
     Weights are weighed once into a cache: recomputing subtree
     weights per node made deep trees quadratic. */
  /* Missing values (prototype): a leaf may carry
     missing: "unpriced" | "unweighed" | "unknown" instead of a
     value. It keeps a place in the fan at a placeholder size
     (half the median known leaf) and is drawn hatched, so the
     unknown share of the whole stays visible and named. */
  function missingStats(root) {
    var known = 0, leaves = [], missing = 0;
    (function walk(n) {
      var ch = n.children || [];
      if (!ch.length) {
        if (n.missing) missing++;
        else if (typeof n.value === "number") { known += Math.max(n.value, 0); leaves.push(Math.max(n.value, 0)); }
        return;
      }
      for (var i = 0; i < ch.length; i++) walk(ch[i]);
    })(root);
    leaves.sort(function (a, b) { return a - b; });
    var med = leaves.length ? leaves[Math.floor(leaves.length / 2)] : 0;
    return { knownTotal: known, missingCount: missing,
             placeholder: med ? med * 0.5 : 1 };
  }
  function countMissing(node) {
    var ch = node.children || [];
    if (!ch.length) return node.missing ? 1 : 0;
    var s = 0;
    for (var i = 0; i < ch.length; i++) s += countMissing(ch[i]);
    return s;
  }

  function layout(root) {
    checkTree(root, "layout");
    var stats = missingStats(root);
    var cache = typeof WeakMap !== "undefined" ? new WeakMap() : null;
    function weigh(node) {
      if (cache && cache.get(node) != null) return cache.get(node);
      var ch = node.children || [], w;
      if (!ch.length) w = node.missing ? stats.placeholder
        : typeof node.value === "number" ? Math.max(node.value, 0) : 1;
      else { w = 0; for (var i = 0; i < ch.length; i++) w += weigh(ch[i]); }
      if (cache) cache.set(node, w);
      return w;
    }
    var segs = [], total;
    function walk(node, depth, a0, a1, branch) {
      var ch = node.children || [], w = weigh(node);
      if (depth > 0) {
        segs.push({ node: node, name: node.name == null ? "" : node.name, depth: depth,
                    a0: a0, a1: a1, branch: branch, weight: w,
                    share: total > 0 ? w / total : 0,
                    missing: node.missing || null });
      }
      var a = a0;
      for (var i = 0; i < ch.length; i++) {
        var span = w > 0 ? (a1 - a0) * weigh(ch[i]) / w : 0;
        walk(ch[i], depth + 1, a, a + span, depth === 0 ? i : branch);
        a += span;
      }
    }
    try {
      total = weigh(root);
      walk(root, 0, -Math.PI / 2, Math.PI * 1.5, -1);
      return { segments: segs, total: total, depth: maxDepth(root, 0),
               knownTotal: stats.knownTotal, missingCount: stats.missingCount };
    } catch (e) { tooDeep("layout", e); }
  }


  /* ----- gauges: shares as rings (pure; no DOM) -----
     Two questions, two functions (decision 2): gaugeLayout feeds
     gauge() — each top-level part's share of the KNOWN total —
     and gaugeCoverage() — how much of the whole (placeholders
     included) is known at all. Totals are always computed here;
     callers never pass a total or a share (decision 5). */

  function gaugeTop(t) {
    var known = 0, mc = 0, kinds = [];
    (function walk(n) {
      var ch = n.children || [];
      if (!ch.length) {
        if (n.missing && typeof n.value === "number")
          throw new Error("ohgi.gaugeLayout: \"" + (n.name || "?") + "\" carries both value and missing");
        if (n.missing) { mc++; if (kinds.indexOf(n.missing) < 0) kinds.push(n.missing); }
        else if (typeof n.value === "number") known += Math.max(n.value, 0);
        return;
      }
      for (var i = 0; i < ch.length; i++) walk(ch[i]);
    })(t);
    return { name: t.name == null ? "" : t.name, known: known,
             missingCount: mc, missingKinds: kinds, node: t };
  }

  function finishGauge(segs, total, knownTotal, missingCount) {
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      s.share = knownTotal > 0 ? s.known / knownTotal : 0;
      if (!isFinite(s.share)) s.share = 0;
      s.hasMissing = s.missingCount > 0;
    }
    var coverage = total > 0 ? knownTotal / total : 0;
    if (!isFinite(coverage)) coverage = 0;
    return { segments: segs, total: total, knownTotal: knownTotal,
             missingCount: missingCount, coverage: coverage };
  }

  function gaugeFromTree(root) {
    checkTree(root, "gaugeLayout");
    try {
      var stats = missingStats(root);
      var tops = root.children || [], segs = [];
      if (!tops.length && root.missing && typeof root.value === "number")
        throw new Error("ohgi.gaugeLayout: \"" + (root.name || "?") + "\" carries both value and missing");
      for (var i = 0; i < tops.length; i++) segs.push(gaugeTop(tops[i]));
      return finishGauge(segs, weightOf(root, stats.placeholder),
                         stats.knownTotal, stats.missingCount);
    } catch (e) { tooDeep("gaugeLayout", e); }
  }

  /* Explicit segment list: [{ name, value } | { name, missing }].
     A missing segment has no measured size anywhere, so its
     placeholder in the total is 1 — the same stand-in weightOf
     gives a value-less leaf. */
  function gaugeFromSegments(list) {
    var segs = [], total = 0, knownTotal = 0, mc = 0, i, s;
    for (i = 0; i < list.length; i++) {
      s = list[i];
      if (!s || typeof s !== "object")
        throw new Error("ohgi.gaugeLayout: segment is not an object");
      if (s.value != null && s.missing != null)
        throw new Error("ohgi.gaugeLayout: \"" + (s.name || "?") + "\" carries both value and missing");
      if (s.missing != null && s.missing !== "unpriced" && s.missing !== "unweighed" && s.missing !== "unknown")
        throw new Error("ohgi.gaugeLayout: missing of \"" + (s.name || "?") + "\" is not unpriced / unweighed / unknown");
      if (s.value != null && (typeof s.value !== "number" || !isFinite(s.value)))
        throw new Error("ohgi.gaugeLayout: value of \"" + (s.name || "?") + "\" is not a finite number");
      var known = s.missing ? 0 : (typeof s.value === "number" ? Math.max(s.value, 0) : 1);
      segs.push({ name: s.name == null ? "" : s.name, known: known,
                  missingCount: s.missing ? 1 : 0,
                  missingKinds: s.missing ? [s.missing] : [], node: s });
      knownTotal += known;
      total += s.missing ? 1 : known;
      if (s.missing) mc++;
    }
    return finishGauge(segs, total, knownTotal, mc);
  }

  function gaugeLayout(data) {
    if (data && Object.prototype.toString.call(data) === "[object Array]")
      return gaugeFromSegments(data);
    return gaugeFromTree(data);
  }

  function fromEdges(nodes, edges, rootId) {
    var info = {}, list = [], i, k;
    if (Object.prototype.toString.call(nodes) === "[object Array]") list = nodes;
    else for (k in nodes) if (nodes.hasOwnProperty(k)) list.push({ id: k, label: nodes[k].label || nodes[k].name, name: nodes[k].name, img: nodes[k].img, href: nodes[k].href, note: nodes[k].note });
    for (i = 0; i < list.length; i++) {
      var s = list[i];
      if (s == null || s.id == null || s.id === "")
        throw new Error("ohgi.fromEdges: node without id at index " + i);
      if (info[s.id])
        throw new Error("ohgi.fromEdges: duplicate node id \"" + s.id + "\"");
      if (s.missing)
        throw new Error("ohgi.fromEdges: \"" + s.id + "\" carries missing, but fromEdges composes quantities; missing belongs to value data (fromRows / fromCSV / tree)");
      info[s.id] = { id: s.id, name: s.label || s.name || String(s.id), img: s.img, href: s.href, note: s.note };
    }
    var childrenOf = {}, hasParent = {}, j, e;
    for (j = 0; j < edges.length; j++) {
      e = edges[j];
      var from = e.from != null ? e.from : e[0], to = e.to != null ? e.to : e[1],
          qty = e.qty != null ? e.qty : (e[2] != null ? e[2] : 1);
      if (e.missing != null)
        throw new Error("ohgi.fromEdges: edge \"" + from + "\" -> \"" + to + "\" carries missing, but fromEdges composes quantities; missing-qty belongs to keifu-tui / keifu-mcp");
      if (!info[from] || !info[to])
        throw new Error("ohgi.fromEdges: edge references unknown node \"" + (!info[from] ? from : to) + "\"");
      qty = +qty;
      if (!isFinite(qty) || qty < 0)
        throw new Error("ohgi.fromEdges: qty on edge \"" + from + "\" -> \"" + to + "\" is not a finite, non-negative number");
      (childrenOf[from] || (childrenOf[from] = [])).push({ id: to, qty: qty });
      hasParent[to] = true;
    }
    /* Fresh node per occurrence (a shared child appears once per
       parent, with its own path product). Cycles are reported.
       Leaf weight = product of quantities along the path. Shared
       parts multiply occurrences, so the build is capped: a deep
       diamond of shared subassemblies would otherwise explode. */
    var built = 0, visited = {};
    function build(id, acc, path) {
      if (++built > 200000)
        throw new Error("ohgi.fromEdges: shared parts expand past 200000 nodes; split the tree or raise the cap in code");
      if (path[id]) throw new Error("ohgi.fromEdges: cycle detected at \"" + id + "\"");
      path[id] = true; visited[id] = true;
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
    var tree;
    if (roots.length === 1) tree = build(roots[0], 1, {});
    else tree = null;
    /* several parentless roots: wrap them all (named root first) */
    var ordered = [], r;
    if (rootId != null && info[rootId] && !hasParent[rootId]) ordered.push(rootId);
    for (r = 0; r < roots.length; r++) if (roots[r] !== rootId) ordered.push(roots[r]);
    if (!tree) {
      tree = { id: "__root__", name: "root", children: [] };
      for (r = 0; r < ordered.length; r++) tree.children.push(build(ordered[r], 1, {}));
    }
    for (id2 in info) if (!visited[id2])
      throw new Error("ohgi.fromEdges: unreachable node \"" + id2 + "\" (cycle or disconnected component)");
    return tree;
  }


  /* ----- data import: parent-child rows and CSV -----
     Same semantics as holon: rows { id, parent, name, value,
     img?, href?, note? }, parent empty = root; value counts on
     leaves only. CSV header optional. */

  function fromRows(rows) {
    if (!rows || !rows.length) throw new Error("ohgi.fromRows: no rows");
    var byId = {}, order = [], i, r, n;
    for (i = 0; i < rows.length; i++) {
      r = rows[i];
      if (r == null || r.id == null || r.id === "")
        throw new Error("ohgi.fromRows: row without id at index " + i);
      if (byId[String(r.id)]) continue; /* duplicate id: first row wins (documented) */
      n = { id: String(r.id), name: r.name || r.label || String(r.id), children: [] };
      if (r.value != null && r.value !== "") {
        n.value = +r.value;
        if (!isFinite(n.value) || n.value < 0)
          throw new Error("ohgi.fromRows: value of \"" + r.id + "\" is not a finite, non-negative number");
      }
      if (r.missing) {
        if (r.missing !== "unpriced" && r.missing !== "unweighed" && r.missing !== "unknown")
          throw new Error("ohgi.fromRows: missing of \"" + r.id + "\" is not unpriced / unweighed / unknown");
        if (n.value != null)
          throw new Error("ohgi.fromRows: \"" + r.id + "\" has both value and missing; keep one");
        n.missing = r.missing;
      }
      if (r.img) n.img = r.img;
      if (r.href) n.href = r.href;
      if (r.note) n.note = r.note;
      /* keifu node words ride along untouched (template columns) */
      var extra = ["kind", "group", "day", "code"], ei;
      for (ei = 0; ei < extra.length; ei++)
        if (r[extra[ei]] != null && r[extra[ei]] !== "") n[extra[ei]] = r[extra[ei]];
      byId[n.id] = n; order.push(r);
    }
    var roots = [];
    for (i = 0; i < order.length; i++) {
      r = order[i]; n = byId[String(r.id)];
      if (r.parent == null || r.parent === "") { roots.push(n); continue; }
      if (String(r.parent) === n.id)
        throw new Error("ohgi.fromRows: \"" + r.id + "\" is its own parent");
      var par = byId[String(r.parent)];
      if (!par)
        throw new Error("ohgi.fromRows: parent \"" + r.parent + "\" of \"" + r.id + "\" not found");
      par.children.push(n);
    }
    function prune(node) {
      if (!node.children) return;
      if (!node.children.length) { delete node.children; return; }
      delete node.value; delete node.missing;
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

  /* One grid -> tree path for CSV and XLSX alike: same header
     vocabulary, same row semantics. errCells (xlsx only) maps
     "row,col" of spreadsheet error cells; one landing in a used
     column is reported by name instead of read as blank. */
  function gridToTree(grid, who, errCells) {
    var head = null, start = 0, out = [], i, r;
    var HEADER_NAMES = {};
    "id code parent parent_id parentid name label title value qty quantity count img image icon photo href url link note memo desc kind group day missing".split(" ").forEach(function (w) { HEADER_NAMES[w] = 1; });
    if (grid.length) {
      /* header = a row of known column names (exact match, >= 2);
         a substring guess ate data rows containing "id" */
      var matches = 0;
      for (i = 0; i < grid[0].length; i++) if (HEADER_NAMES[grid[0][i].replace(/^\s+|\s+$/g, "").toLowerCase()]) matches++;
      if (matches >= 2) {
        head = []; for (i = 0; i < grid[0].length; i++) head.push(grid[0][i].replace(/^\s+|\s+$/g, "").toLowerCase());
        for (i = 0; i < head.length; i++)
          if (head[i] && head.indexOf(head[i]) !== i)
            throw new Error("ohgi." + who + ": duplicate header column \"" + head[i] + "\"");
        start = 1;
      }
    }
    if (errCells && start === 1)
      for (var ek in errCells)
        if (ek.indexOf("0,") === 0)
          throw new Error("ohgi." + who + ": spreadsheet error cell " +
            errCells[ek] + " in the header row; fix the cell or clear it");
    function colIdx(names, dflt) {
      if (!head) return dflt;
      for (var j = 0; j < names.length; j++) { var k = head.indexOf(names[j]); if (k >= 0) return k; }
      return -1;
    }
    /* field -> column index, resolved once */
    var F = {
      id: colIdx(["id"], 0), code: colIdx(["code"], -1),
      parent: colIdx(["parent", "parent_id", "parentid"], 1),
      name: colIdx(["name", "label", "title"], 2),
      value: colIdx(["value", "qty", "quantity", "count"], 3),
      img: colIdx(["img", "image", "icon", "photo"], 4),
      href: colIdx(["href", "url", "link"], 5),
      note: colIdx(["note", "memo", "desc"], 6),
      kind: colIdx(["kind"], -1), group: colIdx(["group"], -1),
      day: colIdx(["day"], -1),
      /* missing is header-only: headerless grids keep 7 columns */
      missing: colIdx(["missing"], -1)
    };
    if (!head) F.id = 0;
    else if (F.id < 0) F.id = F.code;
    function cell(r, rowNo, idx) {
      if (idx < 0) return undefined;
      if (errCells && errCells[rowNo + "," + idx])
        throw new Error("ohgi." + who + ": spreadsheet error cell " +
          errCells[rowNo + "," + idx] + " in row " + (rowNo + 1) +
          "; fix the cell or clear it, values are never guessed");
      return r[idx];
    }
    for (i = start; i < grid.length; i++) {
      r = grid[i];
      if (r.length > (head ? head.length : 7))
        throw new Error("ohgi." + who + ": row " + (i + 1) + " has more cells than the header");
      var idv = cell(r, i, F.id);
      if ((idv == null || idv === "") && F.code >= 0 && F.code !== F.id)
        idv = cell(r, i, F.code);
      out.push({
        id: idv,
        parent: cell(r, i, F.parent),
        name: cell(r, i, F.name),
        value: cell(r, i, F.value),
        img: cell(r, i, F.img),
        href: cell(r, i, F.href),
        note: cell(r, i, F.note),
        missing: cell(r, i, F.missing),
        kind: cell(r, i, F.kind),
        group: cell(r, i, F.group),
        day: cell(r, i, F.day),
        code: F.code === F.id ? undefined : cell(r, i, F.code)
      });
    }
    return fromRows(out);
  }

  function fromCSV(text) {
    return gridToTree(parseCSV(text), "fromCSV", null);
  }



  /* ----- data import: minimal read-only XLSX -----
     fromXLSX(arrayBuffer | Uint8Array | Blob, options?) ->
     Promise<tree>: the one async importer (browsers inflate
     via DecompressionStream "deflate-raw"; Node injects
     options.inflate(bytes, partName) -> bytes, e.g.
     zlib.inflateRawSync; stored entries need neither).
     options.filename feeds the .xls/.xlsm/.xlsb refusal;
     options.sheet picks a sheet by name or 0-based index
     (default first visible). Read-only and suspicious: only
     xl/workbook.xml, xl/_rels/workbook.xml.rels,
     xl/sharedStrings.xml and one xl/worksheets/sheet*.xml are
     read; external links, hyperlinks, macros and all other
     parts are never opened, entry names never reach disk,
     formulas are never evaluated (cached value only, none =
     blank), nothing is resolved or written back. Zip limits
     are judged from the central directory before inflating
     (<= 2048 entries, <= 32 MB per entry, <= 64 MB total,
     ratio <= 100 past 16 KB), every offset is bounds checked,
     overlaps and header mismatches are refused. DOCTYPE/DTD
     is refused on sight; only predefined entities and numeric
     references decode. Shared strings (200k / 40k chars /
     16M total), rows (100k), cells (1M), columns (128) are
     capped. The grid joins the CSV path above:
     same header vocabulary, same row semantics. */
  function xerr(msg) {
    var e = new Error("ohgi.fromXLSX: " + msg);
    e.name = "OhgiXLSXError"; e._ohgiXlsx = 1;
    return e;
  }
  function xGuide(what) {
    return xerr(what + " は読みません。xlsxかCSVで保存し直してください" +
      " (save as .xlsx or CSV and try again)");
  }
  function xu16(b, o) { return b[o] | (b[o + 1] << 8); }
  function xu32(b, o) {
    return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16)) + b[o + 3] * 16777216;
  }
  var xCrcTable = null;
  function xcrc(b) {
    var i, c;
    if (!xCrcTable) {
      xCrcTable = [];
      for (i = 0; i < 256; i++) {
        c = i;
        for (var k = 0; k < 8; k++) c = c & 1 ? 3988292384 ^ (c >>> 1) : c >>> 1;
        xCrcTable[i] = c >>> 0;
      }
    }
    c = 4294967295;
    for (i = 0; i < b.length; i++) c = xCrcTable[(c ^ b[i]) & 255] ^ (c >>> 8);
    return (c ^ 4294967295) >>> 0;
  }
  function xname(bytes) {
    if (typeof TextDecoder !== "undefined") {
      try { return new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
      catch (e) { /* fall through to byte-per-char */ }
    }
    var s = "", i;
    for (i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return s;
  }
  function xutf8(bytes, part) {
    var s, i, bin;
    try {
      if (typeof TextDecoder !== "undefined")
        s = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      else {
        bin = "";
        for (i = 0; i < bytes.length; i += 8192)
          bin += String.fromCharCode.apply(null,
            bytes.subarray(i, Math.min(i + 8192, bytes.length)));
        s = decodeURIComponent(escape(bin));
      }
    } catch (e) { throw xerr(part + " is not valid UTF-8"); }
    if (s.charCodeAt(0) === 0xFEFF) s = s.slice(1);
    var m = /^<\?xml[^>]*encoding\s*=\s*["']([^"']+)["']/i.exec(s.slice(0, 256));
    if (m && !/^(utf-8|utf8|us-ascii)$/i.test(m[1]))
      throw xerr(part + " declares encoding \"" + m[1] + "\"; only UTF-8 workbooks are read");
    if (/<!DOCTYPE/i.test(s) || /<!ENTITY/i.test(s) || /<!\[(?!CDATA\[)/.test(s))
      throw xerr(part + " contains a DOCTYPE/DTD; refused (entities are never resolved)");
    if (s.indexOf("\u0000") >= 0) throw xerr(part + " contains a NUL character");
    return s;
  }
  function xdecode(s, part) {
    if (s.indexOf("&") < 0) return s;
    var bad = s.replace(/&(?:#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, "");
    if (bad.indexOf("&") >= 0)
      throw xerr(part + " contains an unknown or malformed entity; refused");
    return s.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g,
      function (all, g) {
        if (g === "amp") return "&";
        if (g === "lt") return "<";
        if (g === "gt") return ">";
        if (g === "quot") return "\"";
        if (g === "apos") return "'";
        var cp = g.charAt(1) === "x" ? parseInt(g.slice(2), 16)
                                     : parseInt(g.slice(1), 10);
        if (!(cp === 9 || cp === 10 || cp === 13 ||
              (cp >= 32 && cp <= 55295) || (cp >= 57344 && cp <= 65533) ||
              (cp >= 65536 && cp <= 1114111)))
          throw xerr(part + " contains a character reference outside XML 1.0");
        if (cp > 65535) {
          cp -= 65536;
          return String.fromCharCode(55296 + (cp >> 10), 56320 + (cp & 1023));
        }
        return String.fromCharCode(cp);
      });
  }
  function xtext(raw, part) {
    var out = "", last = 0, m, re = /<!\[CDATA\[([\s\S]*?)\]\]>/g;
    while ((m = re.exec(raw))) {
      out += xdecode(raw.slice(last, m.index), part) + m[1];
      last = m.index + m[0].length;
    }
    return out + xdecode(raw.slice(last), part);
  }
  /* Excel writes control characters in strings as _xHHHH_;
     a literal "_xHHHH_" is itself written _x005F_xHHHH_. */
  function xstr(s) {
    if (s.indexOf("_x") < 0) return s;
    return s.replace(/_x005F_(_x[0-9A-Fa-f]{4}_)|_x([0-9A-Fa-f]{4})_/g,
      function (all, literal, hex) {
        if (literal) return literal;
        var cp = parseInt(hex, 16);
        return cp === 9 || cp === 10 || cp === 13 || cp >= 32
          ? String.fromCharCode(cp) : all;
      });
  }
  function xattrs(inner, part) {
    var a = {}, m, re = /([A-Za-z_][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
    while ((m = re.exec(inner))) {
      var v = xdecode(m[2] != null ? m[2] : m[3], part);
      a[m[1]] = v;
      var local = m[1].split(":").pop();
      if (a[local] == null) a[local] = v;
    }
    return a;
  }
  function xopenRe(name) {
    return new RegExp("<(?:[A-Za-z_][\\w.-]*:)?" + name +
      "(?=[\\s/>])((?:\"[^\"]*\"|'[^']*'|[^'\">])*)>", "g");
  }
  function xelemRe(name) {
    /* attrs are lazy: greedy attrs eat the "/" of a self-closing
       tag (<c r="B2" />) and the match then swallows the next
       element as its inner text, shifting every later column */
    return new RegExp("<((?:[A-Za-z_][\\w.-]*:)?)" + name +
      "(?=[\\s/>])((?:\"[^\"]*\"|'[^']*'|[^'\">])*?)" +
      "(?:/>|>([\\s\\S]*?)</\\1" + name + "\\s*>)", "g");
  }
  /* Rich text: concatenate <t> runs, drop phonetic guides. */
  function xrich(inner, part) {
    var s = inner.replace(new RegExp(
      "<(?:[A-Za-z_][\\w.-]*:)?rPh(?=[\\s/>])" +
      "(?:\"[^\"]*\"|'[^']*'|[^'\">])*?" +
      "(?:/>|>[\\s\\S]*?</(?:[A-Za-z_][\\w.-]*:)?rPh\\s*>)", "g"), "");
    var out = "", m, re = xelemRe("t");
    while ((m = re.exec(s))) out += xtext(m[3] || "", part);
    return out;
  }

  function xzip(b) {
    if (b.length > 134217728)
      throw xerr("file is larger than 128 MB; refused");
    var start = Math.max(0, b.length - 22 - 65535), eocd = -1, i;
    for (i = b.length - 22; i >= start; i--) {
      if (xu32(b, i) === 101010256 && i + 22 + xu16(b, i + 20) === b.length) {
        eocd = i; break;
      }
    }
    if (eocd < 0)
      throw xerr("not a zip (no end-of-central-directory); " +
        "xlsxかCSVで保存し直してください (save as .xlsx or CSV)");
    var nDisk = xu16(b, eocd + 8), n = xu16(b, eocd + 10),
        cdSize = xu32(b, eocd + 12), cdOff = xu32(b, eocd + 16);
    if (xu16(b, eocd + 4) || xu16(b, eocd + 6) || nDisk !== n)
      throw xerr("multi-disk zip; refused");
    if (n === 65535 || cdSize === 4294967295 || cdOff === 4294967295)
      throw xerr("ZIP64 workbook; refused (split the sheet or save as CSV)");
    if (n > 2048) throw xerr("zip has " + n + " entries (limit 2048); refused");
    if (cdOff > eocd || cdSize > eocd - cdOff)
      throw xerr("central directory points outside the file; refused");
    var entries = {}, list = [], total = 0, p = cdOff, cdEnd = cdOff + cdSize;
    for (i = 0; i < n; i++) {
      if (p + 46 > cdEnd || xu32(b, p) !== 33639248)
        throw xerr("bad central directory; refused");
      var flags = xu16(b, p + 8), method = xu16(b, p + 10),
          crc = xu32(b, p + 16), csize = xu32(b, p + 20),
          usize = xu32(b, p + 24), nameLen = xu16(b, p + 28),
          extraLen = xu16(b, p + 30), commentLen = xu16(b, p + 32),
          localOff = xu32(b, p + 42);
      if (xu16(b, p + 34)) throw xerr("multi-disk zip; refused");
      if (csize === 4294967295 || usize === 4294967295 ||
          localOff === 4294967295)
        throw xerr("ZIP64 entry; refused (split the sheet or save as CSV)");
      if (p + 46 + nameLen + extraLen + commentLen > cdEnd)
        throw xerr("truncated central directory; refused");
      var name = xname(b.subarray(p + 46, p + 46 + nameLen));
      if (!name || name.charAt(0) === "/" || name.indexOf("\\") >= 0 ||
          name.indexOf("\u0000") >= 0 || /(^|\/)\.\.(\/|$)/.test(name))
        throw xerr("suspicious zip entry name \"" + name + "\"; refused");
      if (entries[name])
        throw xerr("duplicate zip entry \"" + name + "\"; refused");
      if (flags & 1) throw xerr("entry \"" + name + "\" is encrypted; refused");
      if (method !== 0 && method !== 8)
        throw xerr("entry \"" + name + "\" uses compression method " +
          method + "; only stored/deflate are read");
      if (usize > 33554432)
        throw xerr("entry \"" + name + "\" expands to " + usize +
          " bytes (limit 32 MB); refused before inflating");
      total += usize;
      if (total > 67108864)
        throw xerr("workbook expands past 64 MB in total; refused before inflating");
      if (usize > 16384 && (csize === 0 || usize > csize * 100))
        throw xerr("entry \"" + name + "\" expands more than 100x; refused before inflating");
      if (method === 0 && csize !== usize)
        throw xerr("stored entry \"" + name + "\" size mismatch; refused");
      if (localOff + 30 > cdOff || xu32(b, localOff) !== 67324752)
        throw xerr("entry \"" + name + "\" local header is outside the file; refused");
      var lnameLen = xu16(b, localOff + 26),
          lextraLen = xu16(b, localOff + 28),
          dataOff = localOff + 30 + lnameLen + lextraLen;
      if (dataOff > cdOff || csize > cdOff - dataOff)
        throw xerr("entry \"" + name + "\" data points outside the file; refused");
      if (xname(b.subarray(localOff + 30, localOff + 30 + lnameLen)) !== name)
        throw xerr("entry name mismatch between headers for \"" + name + "\"; refused");
      if (xu16(b, localOff + 8) !== method)
        throw xerr("entry \"" + name + "\" method mismatch between headers; refused");
      var lcsize = xu32(b, localOff + 18), lusize = xu32(b, localOff + 22);
      if ((lcsize && lcsize !== csize) || (lusize && lusize !== usize))
        throw xerr("entry \"" + name + "\" size mismatch between headers; refused");
      var entry = { name: name, method: method, crc: crc, csize: csize,
                    usize: usize, off: dataOff, local: localOff,
                    end: dataOff + csize };
      entries[name] = entry; list.push(entry);
      p += 46 + nameLen + extraLen + commentLen;
    }
    if (p !== cdEnd)
      throw xerr("central directory size mismatch; refused");
    list.sort(function (a, c) { return a.local - c.local; });
    for (i = 1; i < list.length; i++)
      if (list[i].local < list[i - 1].end)
        throw xerr("zip entries overlap; refused");
    return entries;
  }

  function xbytes(out, part) {
    if (typeof ArrayBuffer !== "undefined" && ArrayBuffer.isView(out))
      return new Uint8Array(out.buffer, out.byteOffset, out.byteLength);
    if (out && Object.prototype.toString.call(out) === "[object ArrayBuffer]")
      return new Uint8Array(out);
    throw xerr(part + " inflate returned something that is not bytes");
  }
  function xread(b, entry, options) {
    var comp = b.subarray(entry.off, entry.off + entry.csize);
    function done(out) {
      var u8 = xbytes(out, entry.name);
      if (u8.length !== entry.usize)
        throw xerr(entry.name + " expanded to " + u8.length +
          " bytes, central directory said " + entry.usize + "; refused");
      if (xcrc(u8) !== entry.crc)
        throw xerr(entry.name + " fails its CRC check; the file is corrupt");
      return u8;
    }
    function failed(e) {
      if (e && e._ohgiXlsx) throw e;
      throw xerr(entry.name + " could not be inflated (" +
        (e && e.message ? e.message : e) + ")");
    }
    if (entry.method === 0)
      return Promise.resolve().then(function () { return done(new Uint8Array(comp)); });
    if (options && typeof options.inflate === "function")
      return Promise.resolve()
        .then(function () { return options.inflate(new Uint8Array(comp), entry.name); })
        .then(done, failed);
    if (typeof DecompressionStream === "undefined")
      return Promise.reject(xerr("this browser has no DecompressionStream, " +
        "so a deflated xlsx cannot be read here; " +
        "xlsxかCSVで保存し直してください (or pass options.inflate)"));
    var stream;
    try {
      var src = typeof Blob !== "undefined" && Blob.prototype.stream
        ? new Blob([comp]).stream() : new Response(comp).body;
      stream = src.pipeThrough(new DecompressionStream("deflate-raw"));
    } catch (e) {
      return Promise.reject(xerr("DecompressionStream(\"deflate-raw\") " +
        "is unavailable here; xlsxかCSVで保存し直してください"));
    }
    var reader = stream.getReader(), chunks = [], got = 0;
    function step() {
      return reader.read().then(function (r) {
        if (r.done) {
          var out = new Uint8Array(got), pos = 0, i;
          for (i = 0; i < chunks.length; i++) {
            out.set(chunks[i], pos); pos += chunks[i].length;
          }
          return done(out);
        }
        got += r.value.length;
        if (got > entry.usize) {
          if (reader.cancel) reader.cancel();
          throw xerr(entry.name + " expands past its declared size; refused");
        }
        chunks.push(r.value);
        return step();
      });
    }
    return step().then(null, failed);
  }

  function xshared(xml) {
    var part = "xl/sharedStrings.xml", out = [], total = 0, m;
    var head = xopenRe("sst").exec(xml);
    var attrs = head ? xattrs(head[1], part) : {};
    var re = xelemRe("si");
    while ((m = re.exec(xml))) {
      if (out.length >= 200000)
        throw xerr(part + " has more than 200000 strings; refused");
      var s = xstr(xrich(m[3] || "", part));
      if (s.length > 40000)
        throw xerr(part + " string " + out.length + " is " + s.length +
          " characters (limit 40000); refused");
      total += s.length;
      if (total > 16000000)
        throw xerr(part + " holds more than 16M characters in total; refused");
      out.push(s);
    }
    if (attrs.uniqueCount != null && +attrs.uniqueCount !== out.length)
      throw xerr(part + " declares uniqueCount=" + attrs.uniqueCount +
        " but holds " + out.length + " strings; refused");
    return out;
  }

  function xcell(inner, a, shared) {
    var t = a.t || "n", vm = xelemRe("v").exec(inner),
        v = vm ? xtext(vm[3] || "", "worksheet") : null;
    if (t === "inlineStr") {
      var im = xelemRe("is").exec(inner);
      return im ? xstr(xrich(im[3] || "", "worksheet")) : "";
    }
    /* No cached value (styled blank, or a formula Excel never
       calculated): blank. The formula itself is never read. */
    if (v == null) return "";
    if (t === "s") {
      var s = v.replace(/^\s+|\s+$/g, "");
      if (!/^\d+$/.test(s))
        throw xerr("shared string index \"" + v + "\" is malformed; refused");
      if (!shared || +s >= shared.length)
        throw xerr("shared string index " + s +
          " has no string (sharedStrings missing or short); refused");
      return shared[+s];
    }
    if (t === "str" || t === "d") return xstr(v);
    if (t === "b") {
      if (v === "1" || /^true$/i.test(v)) return "TRUE";
      if (v === "0" || /^false$/i.test(v)) return "FALSE";
      throw xerr("boolean cell value \"" + v + "\" is malformed; refused");
    }
    if (t === "e") return { err: v || "#ERROR" };
    if (t === "n") {
      var num = v.replace(/^\s+|\s+$/g, "");
      if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(num) ||
          !isFinite(+num))
        throw xerr("numeric cell value \"" + v + "\" is malformed; refused");
      return String(+num);
    }
    throw xerr("cell type t=\"" + t + "\" is not read; refused");
  }

  function xsheet(xml, shared) {
    var sd = xelemRe("sheetData"), m, body = null, count = 0;
    while ((m = sd.exec(xml))) { count++; body = m[3] || ""; }
    if (count !== 1)
      throw xerr("worksheet has " + count + " sheetData elements; refused");
    var grid = [], errCells = {}, cells = 0, lastRow = 0;
    var rowRe = xelemRe("row"), rm;
    while ((rm = rowRe.exec(body))) {
      var rattrs = xattrs(rm[2], "worksheet"),
          rnum = rattrs.r != null ? +rattrs.r : null;
      if (rnum != null && (!isFinite(rnum) || rnum < 1 || rnum > 1048576 ||
                           Math.floor(rnum) !== rnum))
        throw xerr("worksheet row number \"" + rattrs.r + "\" is out of range; refused");
      if (rnum != null && rnum <= lastRow)
        throw xerr("worksheet rows are duplicated or out of order at row " + rnum + "; refused");
      if (rnum != null) lastRow = rnum;
      if (grid.length >= 100000)
        throw xerr("worksheet has more than 100000 rows; refused");
      var row = [], seen = {}, nextCol = 0, hasErr = false;
      var cellRe = xelemRe("c"), cm;
      while ((cm = cellRe.exec(rm[3] || ""))) {
        if (++cells > 1000000)
          throw xerr("worksheet has more than 1000000 cells; refused");
        var a = xattrs(cm[2], "worksheet"), col = nextCol;
        if (a.r != null) {
          var ref = /^([A-Za-z]{1,3})(\d{1,7})$/.exec(a.r);
          if (!ref)
            throw xerr("cell reference \"" + a.r + "\" is malformed; refused");
          col = 0;
          for (var li = 0; li < ref[1].length; li++)
            col = col * 26 + (ref[1].toUpperCase().charCodeAt(li) - 64);
          col -= 1;
          if (rnum != null && +ref[2] !== rnum)
            throw xerr("cell " + a.r + " sits in row " + rnum + "; refused");
        }
        if (col >= 128)
          throw xerr("worksheet uses column " + (col + 1) + " (limit 128); refused");
        if (seen[col])
          throw xerr("duplicate cell in column " + (col + 1) +
            " of row " + (rnum || grid.length + 1) + "; refused");
        seen[col] = 1; nextCol = col + 1;
        var val = xcell(cm[3] || "", a, shared);
        if (val && typeof val === "object") {
          errCells[grid.length + "," + col] = val.err;
          hasErr = true; val = "";
        }
        if (val.length > 40000)
          throw xerr("cell text is " + val.length + " characters (limit 40000); refused");
        while (row.length <= col) row.push("");
        row[col] = val;
      }
      while (row.length && row[row.length - 1] === "" &&
             !errCells[grid.length + "," + (row.length - 1)]) row.pop();
      if (hasErr || row.join("") !== "") grid.push(row);
    }
    return { grid: grid, errCells: errCells };
  }

  function xtarget(t) {
    if (t == null) return null;
    t = String(t);
    try { t = decodeURIComponent(t); } catch (e) { /* keep raw */ }
    if (t.indexOf("\\") >= 0 || /^[a-z][a-z0-9+.-]*:/i.test(t))
      throw xerr("workbook relationship target \"" + t + "\" points outside; refused");
    if (t.charAt(0) === "/") t = t.slice(1);
    else if (t.indexOf("xl/") !== 0) t = "xl/" + t;
    var seg = t.split("/"), out = [], i;
    for (i = 0; i < seg.length; i++) {
      if (seg[i] === "" || seg[i] === ".") continue;
      if (seg[i] === "..") {
        if (!out.length)
          throw xerr("workbook relationship target \"" + t + "\" escapes the package; refused");
        out.pop();
      } else out.push(seg[i]);
    }
    return out.join("/");
  }

  function xworkbook(xml, relsXml, entries, options) {
    var sheets = [], m, re = xopenRe("sheet");
    while ((m = re.exec(xml))) {
      var a = xattrs(m[1], "xl/workbook.xml");
      sheets.push({ name: a.name || "", state: a.state || "visible", rid: a.id });
    }
    if (!sheets.length) throw xerr("workbook.xml lists no sheets; refused");
    if (sheets.length > 256)
      throw xerr("workbook lists " + sheets.length + " sheets (limit 256); refused");
    var rels = {}, rm;
    if (relsXml != null) {
      var rre = xopenRe("Relationship");
      while ((rm = rre.exec(relsXml))) {
        var ra = xattrs(rm[1], "xl/_rels/workbook.xml.rels");
        if (ra.Type && /\/vbaProject$/.test(ra.Type))
          throw xGuide(".xlsm（マクロ付き）");
        if (ra.Id) rels[ra.Id] = ra;
      }
    }
    var pick = null, i;
    if (options.sheet != null) {
      if (typeof options.sheet === "number") pick = sheets[options.sheet] || null;
      else for (i = 0; i < sheets.length; i++)
        if (sheets[i].name === String(options.sheet)) pick = sheets[i];
      if (!pick)
        throw xerr("no sheet \"" + options.sheet + "\" (sheets: " +
          sheets.map(function (s) { return s.name; }).join(", ") + ")");
    } else {
      for (i = 0; i < sheets.length; i++)
        if (sheets[i].state === "visible") { pick = sheets[i]; break; }
      if (!pick) throw xerr("every sheet is hidden; refused");
    }
    var target = null;
    if (pick.rid && rels[pick.rid]) {
      var rel = rels[pick.rid];
      if (rel.TargetMode && /^external$/i.test(rel.TargetMode))
        throw xerr("sheet \"" + pick.name +
          "\" points outside the workbook; external links are never followed");
      target = xtarget(rel.Target);
    }
    if (!target) target = "xl/worksheets/sheet" + (sheets.indexOf(pick) + 1) + ".xml";
    if (!/^xl\/worksheets\/sheet[^\/]*\.xml$/.test(target))
      throw xerr("sheet \"" + pick.name + "\" resolves to \"" + target +
        "\", not a worksheet part; refused");
    if (!entries[target])
      throw xerr("sheet part " + target + " is missing from the zip; refused");
    return target;
  }

  function xinput(input) {
    if (input && typeof input.arrayBuffer === "function" &&
        !(typeof ArrayBuffer !== "undefined" && ArrayBuffer.isView(input)))
      return Promise.resolve()
        .then(function () { return input.arrayBuffer(); }).then(xinput);
    return Promise.resolve().then(function () {
      if (typeof ArrayBuffer !== "undefined" && ArrayBuffer.isView(input))
        return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
      if (input && Object.prototype.toString.call(input) === "[object ArrayBuffer]")
        return new Uint8Array(input);
      throw xerr("needs an ArrayBuffer, Uint8Array or Blob/File; got " +
        (input === null ? "null" : typeof input));
    });
  }

  function fromXLSX(input, options) {
    if (typeof Promise === "undefined")
      throw xerr("needs Promise; this browser is too old for xlsx (CSV still works)");
    options = options || {};
    var fname = options.filename || options.name ||
      (input && input.name) || "";
    return xinput(input).then(function (b) {
      var ext = /\.([a-z0-9]+)$/i.exec(String(fname));
      if (ext && /^(xls|xlsm|xlsb)$/i.test(ext[1]))
        throw xGuide("." + ext[1].toLowerCase() + " ファイル");
      if (b.length >= 4 && b[0] === 0xD0 && b[1] === 0xCF &&
          b[2] === 0x11 && b[3] === 0xE0)
        throw xGuide(".xls ファイル（旧形式）");
      var entries = xzip(b);
      if (entries["xl/vbaProject.bin"]) throw xGuide(".xlsm（マクロ付き）");
      if (entries["xl/workbook.bin"]) throw xGuide(".xlsb（バイナリ形式）");
      if (!entries["xl/workbook.xml"])
        throw xerr("zip has no xl/workbook.xml; not an xlsx workbook. " +
          "xlsxかCSVで保存し直してください");
      var ctx = { shared: null, sheet: null, workbook: null };
      return xread(b, entries["xl/workbook.xml"], options)
        .then(function (wb) {
          ctx.workbook = xutf8(wb, "xl/workbook.xml");
          var relEntry = entries["xl/_rels/workbook.xml.rels"];
          return relEntry ? xread(b, relEntry, options) : null;
        })
        .then(function (relBytes) {
          ctx.sheet = xworkbook(ctx.workbook,
            relBytes ? xutf8(relBytes, "xl/_rels/workbook.xml.rels") : null,
            entries, options);
          var ss = entries["xl/sharedStrings.xml"];
          return ss ? xread(b, ss, options) : null;
        })
        .then(function (ssBytes) {
          if (ssBytes) ctx.shared = xshared(xutf8(ssBytes, "xl/sharedStrings.xml"));
          return xread(b, entries[ctx.sheet], options);
        })
        .then(function (sheetBytes) {
          var parsed = xsheet(xutf8(sheetBytes, ctx.sheet), ctx.shared);
          if (!parsed.grid.length)
            throw xerr("sheet is empty; no rows to read");
          return gridToTree(parsed.grid, "fromXLSX", parsed.errCells);
        });
    }).then(null, function (e) {
      if (e && e._ohgiXlsx) throw e;
      throw xerr((e && e.message ? e.message : String(e))
        .replace(/^ohgi\.\w+: /, ""));
    });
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
    if (n.kind != null) c.kind = n.kind;
    if (n.group != null) c.group = n.group;
    if (n.day != null) c.day = n.day;
    if (n.code != null) c.code = n.code;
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
    /* Ghosts splice into an internal B node. Into a B leaf they
       would replace its value with the gone sum and draw the
       part as hollow though it still exists, so a leaf keeps
       its value and only counts the removed places. */
    if (bKids.length) {
      for (i = 0; i < aKids.length; i++) {
        if (!used[i]) {
          var pos = Math.min(i, out.length);
          out.splice(pos, 0, markGone(aKids[i]));
        }
      }
    } else if (aKids.length) {
      b._removedKids = aKids.length;
    }
    if (out.length) b.children = out; else delete b.children;
    return b;
  }
  function diffTrees(a, b) {
    checkTree(a, "diffTrees"); checkTree(b, "diffTrees");
    var tree;
    try { tree = mergeTrees(cloneTree(a), cloneTree(b)); }
    catch (e) { tooDeep("diffTrees", e); }
    var summary = { added: 0, removed: 0, changed: 0 };
    (function count(n, isRoot, inChanged) {
      var deeper = inChanged;
      if (n._removedKids) summary.removed += n._removedKids;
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

  /* UI words. Japanese by default; pass options.strings to
     override any subset (the English demos do). %s placeholders
     fill in order. */
  var DEFAULT_STRINGS = {
    breakdown: "%s の内訳", back: "← ひとつ上へ戻る", backLabel: "ひとつ上へ戻る",
    backShort: "戻る", openNode: "%s を開く", quickOpen: "部品ページを開く",
    close: "閉じる", quickThumb: "すぐ見る",
    added: "（追加）", removed: "（削除）",
    diffSummary: "前版との差分：追加 %s ・ 削除 %s ・ 変更 %s",
    removedPrev: "削除（前 %s）", changedNow: "今 %s（前 %s）",
    markButton: "印", markCycle: "印を付け替える",
    markCurrent: "（現在：%s）", markNone: "なし",
    markTitle: "印を付け替える（なし→要確認→決定→却下）",
    markTitleCurrent: "：現在は%s",
    decisions: "決定リスト（%s件）",
    exportCSV: "CSV で書き出す", exportJSON: "JSON で書き出す",
    missingNote: "欠け %s件（大きさは仮）",
    missingUnpriced: "未見積り", missingUnweighed: "未計量",
    missingUnknown: "不明", missingIn: "（欠け%s）",
    gaugeShare: "取り分 %s", gaugeShareMissing: "取り分 %s・欠けあり",
    gaugeKnownLabel: "量れている割合", gaugeApprox: "約%s",
    gaugeCaption: "量れているのは %s%s（全体は約%s%s、大きさは仮）で、約%sです。残りは量れていない分で、合計には入れていません。",
    gaugeRingLabel: "%s：%s%s（取り分 %s）",
    gaugeCoverageLabel: "量れている割合は約%sです（大きさは仮）"
  };
  function fmt(tpl) {
    var args = arguments, i = 1;
    return String(tpl).replace(/%s/g, function () { return args[i++]; });
  }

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
    checkTree(tree, "decisionList");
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
      out.push([q(r.key), q(r.name), q(r.path), r.mark, (isFinite(r.share) ? r.share : 0).toFixed(4)].join(","));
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
  var hatchId = "ohgi-hatch-" + Math.floor(Math.random() * 1e9);
  function addHatch(svg) {
    var defs = el("defs", {}, svg);
    var pat = el("pattern", { id: hatchId, width: 6, height: 6,
      patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    el("rect", { x: 0, y: 0, width: 6, height: 6, fill: "#e8e8ea" }, pat);
    el("rect", { x: 0, y: 0, width: 2, height: 6, fill: "#8a8a90" }, pat);
  }

  function render(target, data, options) {
    checkTree(data, "render");
    if (options && options.diff) checkTree(options.diff, "render");
    options = options || {};
    var size = options.size > 0 && isFinite(options.size) ? options.size : 560;
    var palette = options.palette && options.palette.length ? options.palette : DEFAULT_PALETTE;
    var mono = !!options.monochrome;
    var fontSize = options.fontSize > 0 && isFinite(options.fontSize) ? options.fontSize : 12;
    var showLegend = options.legend !== false;
    var mode = options.mode === "icicle" ? "icicle" : "fan";
    var strings = {}, sk;
    for (sk in DEFAULT_STRINGS) strings[sk] = DEFAULT_STRINGS[sk];
    function missingWord(node) {
      return node.missing === "unpriced" ? strings.missingUnpriced
        : node.missing === "unweighed" ? strings.missingUnweighed
        : strings.missingUnknown;
    }
    if (options.strings) for (sk in options.strings) strings[sk] = options.strings[sk];
    var markWord = options.strings && options.strings.markWords ? options.strings.markWords : MARK_WORD;

    var root = data;
    (function fillNames(n) {
      if (n.name == null) n.name = "";
      var ch = n.children || [];
      for (var i = 0; i < ch.length; i++) fillNames(ch[i]);
    })(root);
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
      /* href allowlist: control characters are stripped before
         judging, so "java\nscript:" cannot slip past. Relative
         links and http/https/mailto pass; the rest get no button. */
      var safeHref = null;
      if (node.href) {
        var cleaned = String(node.href).replace(/[\u0000-\u0020\u007f]/g, "");
        if (/^(https?:|mailto:)/i.test(cleaned) || !/^[a-z][a-z0-9+.-]*:/i.test(cleaned)) safeHref = cleaned;
      }
      if (safeHref) {
        var a = mkEl("a");
        a.href = safeHref; a.textContent = strings.quickOpen;
        a.style.cssText = "background:#151516;color:#f7f7f8;padding:7px 12px;border-radius:6px;text-decoration:none;font-size:13px;";
        brow.appendChild(a);
      }
      var cl = mkEl("button");
      cl.textContent = strings.close;
      cl.style.cssText = "padding:7px 12px;font-size:13px;";
      cl.addEventListener("click", function () { quick.style.display = "none"; });
      brow.appendChild(cl);
      card.appendChild(brow);
      quick.appendChild(card);
      quick.style.display = "flex";
      if (cl.focus) cl.focus();
    }
    quick.addEventListener("click", function (e) { if (e.target === quick) quick.style.display = "none"; });
    function onKeydown(ev) {
      if (ev.keyCode === 27 && quick.style.display !== "none") quick.style.display = "none";
    }
    document.addEventListener("keydown", onKeydown);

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
      rb.setAttribute("role", "button");
      rb.setAttribute("aria-label", strings.backLabel);
      var back = function () { var par = parentOf(focusNode); if (par) setFocus(par); };
      rb.addEventListener("click", back);
      rb.addEventListener("keydown", function (ev) { if (ev.keyCode === 13 || ev.keyCode === 32) { ev.preventDefault(); back(); } });
      var rh = el("title", {}, rb); rh.textContent = strings.backShort;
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
            fill: seg.missing ? "url(#" + hatchId + ")" : colour(seg.branch, seg.depth), opacity: seg.missing ? 1 : opacity(seg.depth) }, svg);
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
          title.textContent = seg.missing
            ? seg.name + " — " + missingWord(seg.node)
            : seg.name + " — " + pct(seg.weight / lay.total) +
              (seg.node._diff === "new" ? strings.added : seg.node._diff === "gone" ? strings.removed : "");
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
            fill: seg.missing ? "url(#" + hatchId + ")" : colour(seg.branch, seg.depth), opacity: seg.missing ? 1 : opacity(seg.depth) }, svg);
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
          title.textContent = seg.missing
            ? seg.name + " — " + missingWord(seg.node)
            : seg.name + " — " + pct(seg.weight / lay.total) +
              (seg.node._diff === "new" ? strings.added : seg.node._diff === "gone" ? strings.removed : "");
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
      addHatch(svg);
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
            fill: seg.missing ? "url(#" + hatchId + ")" : colour(seg.branch, seg.depth),
            opacity: seg.missing ? 1 : opacity(seg.depth),
            stroke: seg.missing ? INK : PAPER, "stroke-width": 1.5,
            "stroke-dasharray": seg.missing ? "4 3" : "none" }, svg);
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
          title.textContent = seg.missing
            ? seg.name + " — " + missingWord(seg.node)
            : seg.name + " — " + pct(seg.weight / lay.total) +
              (seg.node._diff === "new" ? strings.added : seg.node._diff === "gone" ? strings.removed : "");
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
            t.setAttribute("fill", seg.missing ? INK : PAPER);
            t.textContent = seg.missing ? seg.name + " ?" : seg.name;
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
          sum.textContent = fmt(strings.diffSummary, diffSummary.added, diffSummary.removed, diffSummary.changed);
          legend.appendChild(sum);
        }
        var head = mkEl("div");
        head.style.cssText = "font-weight:600;margin-bottom:6px;";
        head.textContent = fmt(strings.breakdown, focusNode.name);
        legend.appendChild(head);
        var missN = countMissing(focusNode);
        if (missN) {
          var mn = mkEl("div");
          mn.style.cssText = "color:#55555c;margin-bottom:6px;";
          mn.textContent = fmt(strings.missingNote, missN);
          legend.appendChild(mn);
        }
        var ch = (focusNode.children || []).slice();
        var ph = missingStats(focusNode).placeholder;
        var totalW = weightOf(focusNode, ph);
        ch.sort(function (a, b) { return weightOf(b, ph) - weightOf(a, ph); });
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
              (child.missing ? "repeating-linear-gradient(45deg,#8a8a90 0 2px,#e8e8ea 2px 6px)"
                : (focusNode === root ? colour(order, 1) : colourOfNode(child))) + ";";
            var nm = mkEl("span"); nm.textContent = child.name;
            var pc = mkEl("span");
            pc.style.cssText = "margin-left:auto;color:#55555c;";
            if (diffSummary && child._diff === "gone") {
              pc.textContent = fmt(strings.removedPrev, pct(focusNode._prevTotal ? weightOf(child) / focusNode._prevTotal : 0));
              row.style.opacity = "0.6";
            } else if (diffSummary && child._diff === "changed") {
              pc.textContent = fmt(strings.changedNow,
                pct(focusNode._totalB ? (child._totalB || 0) / focusNode._totalB : 0),
                pct(focusNode._prevTotal ? (child._prevTotal || 0) / focusNode._prevTotal : 0));
            } else if (diffSummary) {
              pc.textContent = pct(weightOf(child, ph) / totalW) +
                (child._diff === "new" ? strings.added : "");
            } else if (child.missing) {
              pc.textContent = missingWord(child);
            } else {
              var cm = countMissing(child);
              pc.textContent = pct(weightOf(child, ph) / totalW) +
                (cm ? fmt(strings.missingIn, cm) : "");
            }
            row.appendChild(chip);
            if (child.img) {
              var th = mkEl("img");
              th.src = child.img; th.alt = "";
              th.title = strings.quickThumb;
              th.style.cssText = "flex:none;width:30px;height:30px;object-fit:contain;border:1px solid #e2e2e6;border-radius:5px;background:#fff;padding:2px;cursor:pointer;";
              (function (node) { th.addEventListener("click", function (ev) { ev.stopPropagation(); openQuick(node); }); })(child);
              row.appendChild(th);
            }
            row.appendChild(nm); row.appendChild(pc);
            if (marks) {
              var mv3 = marks[keyFor(child)];
              var mb = mkEl("button");
              mb.type = "button";
              mb.setAttribute("aria-label", strings.markCycle + fmt(strings.markCurrent, mv3 ? markWord[mv3] : strings.markNone));
              mb.textContent = mv3 ? MARK_GLYPH[mv3] : strings.markButton;
              mb.title = strings.markTitle + (mv3 ? fmt(strings.markTitleCurrent, markWord[mv3]) : "");
              mb.style.cssText = "flex:none;cursor:pointer;margin-left:10px;padding:0 7px;" +
                "border:1px solid " + (mv3 === "flag" ? "#e8481f" : "#c9c9ce") + ";border-radius:8px;font-size:11px;" +
                (mv3 === "flag" ? "color:#e8481f;font-weight:700;" : mv3 ? "color:#151516;" : "color:#8a8a90;");
              (function (node) {
                mb.addEventListener("click", function (ev) { ev.stopPropagation(); cycleMark(node); });
              })(child);
              row.appendChild(mb);
            }
            if ((child.children || []).length) {
              row.addEventListener("click", function () { setFocus(child); });
              row.setAttribute("tabindex", "0");
              row.setAttribute("role", "button");
              row.setAttribute("aria-label", fmt(strings.openNode, child.name));
              row.addEventListener("keydown", function (ev) {
                if (ev.keyCode === 13 || ev.keyCode === 32) { ev.preventDefault(); setFocus(child); }
              });
            }
            legend.appendChild(row);
          })(ch[i], i);
        }
        if (focusNode !== root) {
          var up = mkEl("div");
          up.style.cssText = "margin-top:8px;color:#55555c;cursor:pointer;";
          up.textContent = strings.back;
          up.setAttribute("tabindex", "0");
          up.setAttribute("role", "button");
          var goUp = function () { var p = parentOf(focusNode); if (p) setFocus(p); };
          up.addEventListener("click", goUp);
          up.addEventListener("keydown", function (ev) {
            if (ev.keyCode === 13 || ev.keyCode === 32) { ev.preventDefault(); goUp(); }
          });
          legend.appendChild(up);
        }
        if (marks) {
          var drows = decisionList(root, marks);
          if (drows.length) {
            var dh = mkEl("div");
            dh.style.cssText = "font-weight:600;margin:12px 0 6px;";
            dh.textContent = fmt(strings.decisions, drows.length);
            legend.appendChild(dh);
            drows.forEach(function (r) {
              var dr = mkEl("div");
              dr.style.cssText = "display:flex;gap:8px;align-items:baseline;padding:2px 0;";
              var dn = mkEl("span"); dn.textContent = r.name;
              var dm = mkEl("span");
              dm.textContent = MARK_GLYPH[r.mark] + " " + markWord[r.mark];
              if (r.mark === "flag") { dm.style.color = "#e8481f"; dm.style.fontWeight = "700"; }
              var dp = mkEl("span");
              dp.style.cssText = "margin-left:auto;color:#55555c;";
              dp.textContent = pct(r.share);
              dr.appendChild(dn); dr.appendChild(dm); dr.appendChild(dp);
              legend.appendChild(dr);
            });
            var brow = mkEl("div");
            brow.style.cssText = "margin-top:8px;display:flex;gap:8px;";
            [[strings.exportCSV, "ohgi-decisions.csv", "text/csv", function () { return marksToCSV(decisionList(root, marks)); }],
             [strings.exportJSON, "ohgi-decisions.json", "application/json", function () { return JSON.stringify(decisionList(root, marks), null, 2); }]].forEach(function (spec) {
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

    var destroyed = false;
    function setFocus(node) {
      if (destroyed) return;
      focusNode = node;
      svg.setAttribute("aria-label", node === root ? root.name : root.name + " / " + node.name);
      draw();
      if (typeof options.onFocus === "function") options.onFocus(node);
    }

    draw();

    return {
      focus: setFocus,
      back: function () { if (destroyed) return; var p = parentOf(focusNode); if (p) setFocus(p); },
      toSVG: function () { return destroyed ? "" : new XMLSerializer().serializeToString(svg); },
      destroy: function () {
        destroyed = true;
        document.removeEventListener("keydown", onKeydown);
        target.innerHTML = "";
      },
      layout: layout(root)
    };
  }


  /* ----- gauges: drawing (real DOM, like render) -----
     Ink arcs and red hatching only: in a gauge the arc IS the
     quantity, so colour stays a sign, never a palette (decision 4).
     The hatched sector is the missing share — visible on the ring,
     counted in no total (decision 5). */

  var gaugeSeq = 0;

  function addGaugeHatch(svg, id) {
    var defs = el("defs", {}, svg);
    var pat = el("pattern", { id: id, width: 7, height: 7,
      patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    el("rect", { x: 0, y: 0, width: 3, height: 7, fill: "#c0392b" }, pat);
  }

  /* One ring: grey track, ink arc for frac of the circle; the
     remaining missFrac (when > 0) is a hatched annular sector. */
  function gaugeRing(svg, cx, cy, r, w, frac, missFrac, hatchId) {
    el("circle", { cx: cx, cy: cy, r: r, fill: "none",
      stroke: "#dddde1", "stroke-width": w }, svg);
    if (missFrac > 0)
      el("path", { d: arcPath(cx, cy, r - w / 2, r + w / 2,
                              -Math.PI / 2 + frac * Math.PI * 2,
                              -Math.PI / 2 + (frac + missFrac) * Math.PI * 2),
                   fill: "url(#" + hatchId + ")", stroke: "none" }, svg);
    if (frac > 0) {
      var c = 2 * Math.PI * r;
      el("circle", { cx: cx, cy: cy, r: r, fill: "none",
        stroke: INK, "stroke-width": w,
        transform: "rotate(-90 " + cx + " " + cy + ")",
        "stroke-dasharray": (frac * c) + " " + c }, svg);
    }
  }

  function gaugeText(svg, x, y, str, size, mono) {
    var attrs = { x: x, y: y, "text-anchor": "middle",
                  "font-size": size, fill: INK };
    if (mono) attrs["font-family"] = "ui-monospace, Menlo, Consolas, monospace";
    var t = el("text", attrs, svg);
    t.textContent = str;
    return t;
  }

  function gaugeNum(n) {
    if (!isFinite(n)) n = 0;
    return (Math.round(n * 10) / 10).toLocaleString("en-US");
  }

  /* Odometer roll (900 ms, fixed): only when the caller opts in
     with options.roll, and never under prefers-reduced-motion —
     there the number simply lands (decision 6). */
  function gaugeRoll(textEl, target, format) {
    var reduced = typeof window !== "undefined" && window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof requestAnimationFrame !== "function") {
      textEl.textContent = format(target);
      return;
    }
    var t0 = null, dur = 900;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      textEl.textContent = format(target * e);
      if (p < 1) requestAnimationFrame(step);
      else textEl.textContent = format(target);
    }
    requestAnimationFrame(step);
  }

  function gaugeOptions(options, defaultSize) {
    options = options || {};
    var strings = {}, sk;
    for (sk in DEFAULT_STRINGS) strings[sk] = DEFAULT_STRINGS[sk];
    if (options.strings) for (sk in options.strings) strings[sk] = options.strings[sk];
    return {
      size: options.size > 0 && isFinite(options.size) ? options.size : defaultSize,
      unit: options.unit == null ? "" : String(options.unit),
      strings: strings,
      roll: !!options.roll
    };
  }

  function gaugeMissingWord(strings, kind) {
    return kind === "unpriced" ? strings.missingUnpriced
      : kind === "unweighed" ? strings.missingUnweighed
      : strings.missingUnknown;
  }

  function gaugeHandle(target, svgs, lay) {
    var destroyed = false;
    return {
      toSVG: function () {
        if (destroyed) return "";
        var out = [];
        for (var i = 0; i < svgs.length; i++)
          out.push(new XMLSerializer().serializeToString(svgs[i]));
        return out.join("\n");
      },
      destroy: function () { destroyed = true; target.innerHTML = ""; },
      layout: lay
    };
  }

  /* Shares: one small ring per top-level part. The arc is the
     part's share of the known total; a part that is not known at
     all keeps an empty, hatched-marked ring instead of vanishing. */
  function gauge(target, data, options) {
    var lay = gaugeLayout(data);
    var o = gaugeOptions(options, 120), strings = o.strings;
    target.innerHTML = "";
    var wrap = mkEl("div");
    wrap.style.cssText = "display:flex;gap:20px;align-items:flex-start;flex-wrap:wrap;font-family:inherit;";
    target.appendChild(wrap);
    var D = o.size, w = Math.max(6, Math.round(D / 12));
    var r = D / 2 - w / 2 - 3, cx = D / 2, cy = D / 2;
    var svgs = [];
    for (var i = 0; i < lay.segments.length; i++) {
      (function (seg) {
        var cell = mkEl("div");
        cell.style.cssText = "text-align:center;width:" + D + "px;";
        var svg = el("svg", { width: D, height: D, viewBox: "0 0 " + D + " " + D,
          role: "img" }, null);
        var valueText = seg.known > 0 ? gaugeNum(seg.known)
          : gaugeMissingWord(strings, seg.missingKinds[0]);
        var label = fmt(strings.gaugeRingLabel, seg.name, valueText, o.unit, pct(seg.share));
        if (seg.hasMissing && seg.known > 0)
          label += fmt(strings.missingIn, seg.missingCount);
        svg.setAttribute("aria-label", label);
        var hid = "ohgi-gauge-hatch-" + (++gaugeSeq);
        if (seg.known <= 0 && seg.hasMissing) addGaugeHatch(svg, hid);
        gaugeRing(svg, cx, cy, r, w, seg.share,
                  seg.known <= 0 && seg.hasMissing ? 1 : 0, hid);
        var num = gaugeText(svg, cx, cy + D * 0.03, valueText,
                            seg.known > 0 ? Math.round(D * 0.23) : Math.round(D * 0.13), true);
        if (o.unit && seg.known > 0)
          gaugeText(svg, cx, cy + D * 0.19, o.unit, Math.round(D * 0.09), false);
        if (o.roll && seg.known > 0)
          gaugeRoll(num, seg.known, gaugeNum);
        cell.appendChild(svg);
        var nm = mkEl("div");
        nm.style.cssText = "font-size:13px;margin-top:6px;";
        nm.textContent = seg.name;
        cell.appendChild(nm);
        var sh = mkEl("div");
        sh.style.cssText = "font-size:12px;color:#6a6a70;";
        sh.textContent = fmt(seg.hasMissing ? strings.gaugeShareMissing : strings.gaugeShare,
                             pct(seg.share));
        cell.appendChild(sh);
        wrap.appendChild(cell);
        svgs.push(svg);
      })(lay.segments[i]);
    }
    return gaugeHandle(target, svgs, lay);
  }

  /* Coverage: one big ring — the known share of the whole. The
     denominator includes the placeholders, so the share is an
     approximation and the caption says so (decision 5-A). The
     unknown rest stays on the ring as red hatching. */
  function gaugeCoverage(target, data, options) {
    var lay = gaugeLayout(data);
    var o = gaugeOptions(options, 220), strings = o.strings;
    target.innerHTML = "";
    var wrap = mkEl("div");
    wrap.style.cssText = "font-family:inherit;";
    target.appendChild(wrap);
    var D = o.size, w = Math.max(8, Math.round(D / 16));
    var r = D / 2 - w / 2 - 3, cx = D / 2, cy = D / 2;
    var cell = mkEl("div");
    cell.style.cssText = "text-align:center;width:" + D + "px;";
    var svg = el("svg", { width: D, height: D, viewBox: "0 0 " + D + " " + D,
      role: "img" }, null);
    svg.setAttribute("aria-label", fmt(strings.gaugeCoverageLabel, pct(lay.coverage)));
    var hid = "ohgi-gauge-hatch-" + (++gaugeSeq);
    if (lay.coverage < 1) addGaugeHatch(svg, hid);
    gaugeRing(svg, cx, cy, r, w, lay.coverage, 1 - lay.coverage, hid);
    var num = gaugeText(svg, cx, cy + D * 0.03,
                        fmt(strings.gaugeApprox, pct(lay.coverage)),
                        Math.round(D * 0.2), true);
    gaugeText(svg, cx, cy + D * 0.17, strings.gaugeKnownLabel, Math.round(D * 0.07), false);
    if (o.roll)
      gaugeRoll(num, lay.coverage, function (x) {
        return fmt(strings.gaugeApprox, pct(x));
      });
    cell.appendChild(svg);
    wrap.appendChild(cell);
    var cap = mkEl("div");
    cap.style.cssText = "font-size:12px;color:#6a6a70;margin-top:8px;max-width:" + D + "px;";
    cap.textContent = fmt(strings.gaugeCaption,
                          gaugeNum(lay.knownTotal), o.unit,
                          gaugeNum(lay.total), o.unit, pct(lay.coverage));
    wrap.appendChild(cap);
    return gaugeHandle(target, [svg], lay);
  }

  /* keifu grammar in, tree out: data { nodes, edges } exactly as
     keifu / keifu-tui / keifu-mcp speak it. Same steel. */
  function fromKeifu(data) {
    if (!data || !data.nodes || !data.edges) throw new Error("ohgi.fromKeifu: needs { nodes, edges }");
    if (data.grammar != null && data.grammar !== 1) throw new Error("ohgi.fromKeifu: unsupported grammar " + data.grammar + " (this build speaks grammar 1)");
    return fromEdges(data.nodes, data.edges);
  }

  global.Ohgi = { render: render, layout: layout, gaugeLayout: gaugeLayout, gauge: gauge, gaugeCoverage: gaugeCoverage, fromKeifu: fromKeifu, fromEdges: fromEdges, fromRows: fromRows, fromCSV: fromCSV, fromXLSX: fromXLSX, diffTrees: diffTrees, decisionList: decisionList, marksToCSV: marksToCSV, version: "0.12.0" };
})(typeof window !== "undefined" ? window : this);
