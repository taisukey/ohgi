// Run: node test/xlsx.test.js  (no DOM needed)
// Fixtures are built here with a minimal zip writer, so the
// reader is tested against bytes, not against itself.
const fs = require("fs"), vm = require("vm"), zlib = require("zlib");
function load(extra) {
  const sandbox = Object.assign({ console, Promise, TextDecoder }, extra || {});
  vm.runInNewContext(fs.readFileSync(__dirname + "/../ohgi.js", "utf8"), sandbox);
  return sandbox.Ohgi;
}
const Ohgi = load({ DecompressionStream, Blob, Response });
const OhgiNoDS = load({}); // stored entries only, no inflate path
let fail = 0;
function eq(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log((ok ? "ok   " : "FAIL ") + name +
    (ok ? "" : " got=" + JSON.stringify(got) + " want=" + JSON.stringify(want)));
  if (!ok) fail++;
}
async function rejects(name, promise, re) {
  let ok = false, msg = "";
  try { await promise; } catch (e) { msg = e.name + ": " + e.message; ok = re.test(msg); }
  eq(name, ok, true);
  if (!ok) console.log("     rejected with: " + msg);
}

/* --- minimal zip writer for fixtures --- */
const CRC_T = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (const b of buf) c = CRC_T[(c ^ b) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
// entries: { name, data, method? (0 stored | 8 deflate), usize? (lie) }
function zip(entries) {
  const chunks = [], central = [];
  let offset = 0;
  for (const e of entries) {
    const nameBuf = Buffer.from(e.name, "utf8");
    const data = Buffer.isBuffer(e.data) ? e.data : Buffer.from(e.data, "utf8");
    const method = e.method == null ? 8 : e.method;
    const comp = method === 8 ? zlib.deflateRawSync(data) : data;
    const usize = e.usize == null ? data.length : e.usize;
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034B50, 0); local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); local.writeUInt16LE(method, 8);
    local.writeUInt32LE(crc, 14); local.writeUInt32LE(comp.length, 18);
    local.writeUInt32LE(usize, 22); local.writeUInt16LE(nameBuf.length, 26);
    chunks.push(local, nameBuf, comp);
    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014B50, 0); cd.writeUInt16LE(20, 4);
    cd.writeUInt16LE(20, 6); cd.writeUInt16LE(0x0800, 8);
    cd.writeUInt16LE(method, 10); cd.writeUInt32LE(crc, 16);
    cd.writeUInt32LE(comp.length, 20); cd.writeUInt32LE(usize, 24);
    cd.writeUInt16LE(nameBuf.length, 28); cd.writeUInt32LE(offset, 42);
    central.push(cd, nameBuf);
    offset += local.length + nameBuf.length + comp.length;
  }
  const cdBuf = Buffer.concat(central);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054B50, 0);
  eocd.writeUInt16LE(entries.length, 8); eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12); eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...chunks, cdBuf, eocd]);
}

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Build a workbook around one sheet's inner XML.
// opts: shared (array of strings | raw xml), sheets, extra entries, method
function workbook(sheetInner, opts) {
  opts = opts || {};
  const sheets = opts.sheets || [{ name: "BOM", target: "worksheets/sheet1.xml" }];
  const entries = [
    { name: "[Content_Types].xml", data: XML + "<Types/>" },
    { name: "xl/workbook.xml", data: XML +
      `<workbook ${NS} xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>` +
      sheets.map((s, i) =>
        `<sheet name="${esc(s.name)}" sheetId="${i + 1}"` +
        (s.state ? ` state="${s.state}"` : "") + ` r:id="rId${i + 1}"/>`).join("") +
      "</sheets></workbook>" },
    { name: "xl/_rels/workbook.xml.rels", data: XML +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      sheets.map((s, i) =>
        `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="${s.target}"/>`).join("") +
      "</Relationships>" },
  ];
  if (opts.shared != null) {
    const data = Array.isArray(opts.shared)
      ? XML + `<sst ${NS} count="${opts.shared.length}" uniqueCount="${opts.shared.length}">` +
        opts.shared.map((s) => `<si><t xml:space="preserve">${esc(s)}</t></si>`).join("") + "</sst>"
      : opts.shared;
    entries.push({ name: "xl/sharedStrings.xml", data });
  }
  sheets.forEach((s, i) => {
    entries.push({ name: "xl/" + s.target,
      data: XML + `<worksheet ${NS}>${i === 0 || !s.inner ? sheetInner : s.inner}</worksheet>` });
  });
  for (const e of opts.extra || []) entries.push(e);
  if (opts.method != null) entries.forEach((e) => { if (e.method == null) e.method = opts.method; });
  return zip(entries);
}
const sheetData = (rows) => `<sheetData>${rows}</sheetData>`;
// grid -> sheet rows with shared strings; numbers stay numeric
function gridSheet(grid, shared) {
  const idx = new Map(shared.map((s, i) => [s, i]));
  return sheetData(grid.map((row, r) =>
    `<row r="${r + 1}">` + row.map((v, c) => {
      if (v === "" || v == null) return "";
      const ref = String.fromCharCode(65 + c) + (r + 1);
      return typeof v === "number"
        ? `<c r="${ref}"><v>${v}</v></c>`
        : `<c r="${ref}" t="s"><v>${idx.get(v)}</v></c>`;
    }).join("") + "</row>").join(""));
}
function sharedOf(grid) {
  const out = [];
  for (const row of grid) for (const v of row)
    if (typeof v === "string" && v !== "" && !out.includes(v)) out.push(v);
  return out;
}
const HEAD = ["id", "label", "kind", "group", "day", "parent", "qty", "code", "note"];

(async function main() {
  /* --- normal path: template headers, Japanese, core semantics --- */
  const grid = [HEAD,
    ["engine", "エンジン ASSY", "root", "組立", 0, "", "", "ENG-001", "根の注記"],
    ["cyl", "シリンダー", "assembly", "吸排気", 0, "engine", "", "CYL-001", ""],
    ["ring", "リングセット", "part", "回転系", 1, "cyl", 2, "RNG-001", "φ52 用、単リング"],
    ["cir", "サークリップ", "part", "回転系", 1, "cyl", 0, "CIR-001", "qty ゼロ"],
    ["ring", "リングセット（重複行）", "part", "回転系", 1, "cyl", 99, "RNG-999", "重複辺"],
  ];
  const shared = sharedOf(grid);
  const buf = workbook(gridSheet(grid, shared), { shared });

  const tree = await Ohgi.fromXLSX(buf); // DecompressionStream path
  eq("xlsx root name (no mojibake)", tree.name, "エンジン ASSY");
  eq("xlsx kind/group/day/code kept",
    [tree.kind, tree.group, tree.day, tree.code], ["root", "組立", "0", "ENG-001"]);
  eq("xlsx child label", tree.children[0].children[0].name, "リングセット");
  eq("xlsx note kept", tree.children[0].children[0].note, "φ52 用、単リング");
  // duplicate id row: first wins (core semantics); qty 0 leaf weighs 0
  eq("xlsx duplicate row first wins", tree.children[0].children.length, 2);
  eq("xlsx total (qty 2 + qty 0)", Ohgi.layout(tree).total, 2);
  eq("xlsx qty 0 share", Ohgi.layout(tree).segments.filter(s => s.name === "サークリップ")[0].share, 0);

  const treeInflate = await Ohgi.fromXLSX(buf,
    { inflate: (bytes) => zlib.inflateRawSync(bytes) }); // Node zlib injection
  eq("xlsx injected inflate", Ohgi.layout(treeInflate).total, 2);
  const treeBlob = await Ohgi.fromXLSX(new Blob([buf]), { filename: "bom.xlsx" });
  eq("xlsx Blob input", treeBlob.name, "エンジン ASSY");

  /* --- shipped template imports through the same reader --- */
  const tpl = fs.readFileSync(__dirname + "/../ohgi-template.xlsx");
  const tplTree = await Ohgi.fromXLSX(tpl, { filename: "ohgi-template.xlsx" });
  eq("template example row", [tplTree.id, tplTree.name, tplTree.code],
    ["engine", "エンジン ASSY", "ENG-001"]);

  /* --- stored entries need no inflate; deflate without a path refuses --- */
  const stored = workbook(gridSheet(grid, shared), { shared, method: 0 });
  eq("xlsx stored, no DecompressionStream",
    (await OhgiNoDS.fromXLSX(stored)).name, "エンジン ASSY");
  await rejects("xlsx deflate, no inflate path refuses by name",
    OhgiNoDS.fromXLSX(buf), /DecompressionStream/);

  /* --- formulas: cached value only, never evaluated --- */
  const fShared = [...HEAD, "root", "全体", "a", "部品A", "b", "部品B"];
  const fSheet = sheetData(
    `<row r="1">${HEAD.map((h, i) =>
      `<c r="${String.fromCharCode(65 + i)}1" t="s"><v>${fShared.indexOf(h)}</v></c>`).join("")}</row>` +
    `<row r="2"><c r="A2" t="s"><v>9</v></c><c r="B2" t="s"><v>10</v></c></row>` +
    // cached 3, formula text would give anything else if evaluated
    `<row r="3"><c r="A3" t="s"><v>11</v></c><c r="B3" t="str"><f>CONCAT("部品","A")</f><v>部品A</v></c>` +
    `<c r="F3" t="s"><v>9</v></c><c r="G3"><f>SUM(G99:G100)*999</f><v>3</v></c></row>` +
    // no cached value: blank, not calculated (leaf weighs the default 1)
    `<row r="4"><c r="A4" t="s"><v>13</v></c><c r="B4" t="s"><v>14</v></c>` +
    `<c r="F4" t="s"><v>9</v></c><c r="G4"><f>1+1</f></c></row>`) +
    '<hyperlinks><hyperlink ref="B3" r:id="rId9" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/></hyperlinks>';
  const fBuf = workbook(fSheet, { shared: fShared, extra: [
    { name: "xl/externalLinks/externalLink1.xml", data: XML + "<externalLink/>" },
    { name: "xl/worksheets/_rels/sheet1.xml.rels", data: XML +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId9" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://example.invalid/" TargetMode="External"/></Relationships>' },
  ]});
  const fTree = await Ohgi.fromXLSX(fBuf);
  eq("formula cached qty only", fTree.children[0].value, 3);
  eq("formula cached string label", fTree.children[0].name, "部品A");
  eq("formula without cache reads blank", Ohgi.layout(fTree).total, 4);
  eq("hyperlink not followed into href", fTree.children[0].href, undefined);

  /* --- inline strings + headerless positional grid --- */
  const iSheet = sheetData(
    '<row r="1"><c r="A1" t="inlineStr"><is><t>r</t></is></c>' +
    '<c r="C1" t="inlineStr"><is><t>全体</t></is></c></row>' +
    '<row r="2"><c r="A2" t="inlineStr"><is><t>a</t></is></c>' +
    '<c r="B2" t="inlineStr"><is><t>r</t></is></c>' +
    '<c r="C2" t="inlineStr"><is><r><t>部品</t></r><r><t>（改）</t></r></is></c>' +
    '<c r="D2"><v>5</v></c></row>');
  const iTree = await Ohgi.fromXLSX(workbook(iSheet));
  eq("inlineStr rich text + headerless", [iTree.children[0].name, Ohgi.layout(iTree).total],
    ["部品（改）", 5]);

  /* --- self-closing blank cells must not swallow the next cell
     (openpyxl writes empty strings this way; styled blanks too),
     and the missing column reads through the same grid path --- */
  const mSheet = sheetData(
    '<row r="1"><c r="A1" t="inlineStr"><is><t>id</t></is></c>' +
    '<c r="B1" t="inlineStr"><is><t>parent</t></is></c>' +
    '<c r="C1" t="inlineStr"><is><t>name</t></is></c>' +
    '<c r="D1" t="inlineStr"><is><t>value</t></is></c>' +
    '<c r="E1" t="inlineStr"><is><t>missing</t></is></c></row>' +
    '<row r="2"><c r="A2" t="inlineStr"><is><t>eng</t></is></c>' +
    '<c r="B2" t="inlineStr" /><c r="C2" t="inlineStr"><is><t>Engine</t></is></c>' +
    '<c r="D2" t="inlineStr" /><c r="E2" t="inlineStr" /></row>' +
    '<row r="3"><c r="A3" t="inlineStr"><is><t>carb</t></is></c>' +
    '<c r="B3" t="inlineStr"><is><t>eng</t></is></c>' +
    '<c r="C3" t="inlineStr"><is><t>Carb</t></is></c>' +
    '<c r="D3" t="inlineStr" />' +
    '<c r="E3" t="inlineStr"><is><t>unpriced</t></is></c></row>');
  const mTree = await Ohgi.fromXLSX(workbook(mSheet));
  eq("self-closing blanks + missing column",
    [mTree.name, mTree.children[0].name, mTree.children[0].missing],
    ["Engine", "Carb", "unpriced"]);

  /* --- sheet selection: first visible, or by name --- */
  const twoSheets = workbook(gridSheet(grid, shared), { shared, sheets: [
    { name: "隠し", target: "worksheets/sheet1.xml", state: "hidden",
      inner: sheetData('<row r="1"><c r="A1" t="inlineStr"><is><t>x</t></is></c></row>') },
    { name: "BOM", target: "worksheets/sheet2.xml" },
  ]});
  eq("first visible sheet", (await Ohgi.fromXLSX(twoSheets)).name, "エンジン ASSY");
  await rejects("unknown sheet name refuses",
    Ohgi.fromXLSX(twoSheets, { sheet: "無い" }), /no sheet/);

  /* --- refusals: xls / xlsm / xlsb, with guidance --- */
  const guide = /OhgiXLSXError: .*xlsxかCSVで保存し直してください/;
  await rejects("xlsm macro part refused",
    Ohgi.fromXLSX(workbook(gridSheet(grid, shared),
      { shared, extra: [{ name: "xl/vbaProject.bin", data: Buffer.from([1, 2, 3]) }] })),
    guide);
  await rejects("xlsm filename refused",
    Ohgi.fromXLSX(buf, { filename: "bom.xlsm" }), guide);
  await rejects("xls OLE magic refused",
    Ohgi.fromXLSX(Buffer.from([0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1, 0, 0])),
    guide);
  await rejects("not a zip refused with guidance",
    Ohgi.fromXLSX(Buffer.from("id,parent\nr,\n")), guide);

  /* --- refusals: DTD / entities --- */
  await rejects("DOCTYPE in sharedStrings refused",
    Ohgi.fromXLSX(workbook(gridSheet(grid, shared), { shared:
      XML + '<!DOCTYPE sst [<!ENTITY x "y">]>' + `<sst ${NS}></sst>` })),
    /DOCTYPE\/DTD/);
  await rejects("unknown entity refused",
    Ohgi.fromXLSX(workbook(sheetData(
      '<row r="1"><c r="A1" t="inlineStr"><is><t>&xxe;</t></is></c></row>'))),
    /entity/);

  /* --- refusals: zip limits, judged before inflating --- */
  const many = Array.from({ length: 2049 }, (_, i) =>
    ({ name: "xl/dummy" + i + ".xml", data: "<x/>", method: 0 }));
  await rejects("entry count limit",
    Ohgi.fromXLSX(workbook(gridSheet(grid, shared), { shared, extra: many })),
    /entries \(limit 2048\)/);
  await rejects("per-entry expanded size limit (declared)",
    Ohgi.fromXLSX(workbook(gridSheet(grid, shared),
      { shared, extra: [{ name: "xl/big.xml", data: "<x/>", usize: 40000000 }] })),
    /expands to 40000000 bytes \(limit 32 MB\)/);
  await rejects("compression ratio limit",
    Ohgi.fromXLSX(workbook(gridSheet(grid, shared),
      { shared, extra: [{ name: "xl/bomb.xml", data: Buffer.alloc(200000, 97) }] })),
    /expands more than 100x/);
  // total: three entries declaring 30 MB each, ratio kept under 100
  const noisy = require("crypto").randomBytes(400000);
  await rejects("total expanded size limit (declared)",
    Ohgi.fromXLSX(workbook(gridSheet(grid, shared), { shared, extra: [0, 1, 2].map((i) =>
      ({ name: "xl/part" + i + ".xml", data: noisy, usize: 30000000 })) })),
    /past 64 MB in total/);
  await rejects("duplicate zip entry refused",
    Ohgi.fromXLSX(workbook(gridSheet(grid, shared),
      { shared, extra: [{ name: "xl/workbook.xml", data: XML + "<workbook/>" }] })),
    /duplicate zip entry/);
  await rejects("path traversal entry refused",
    Ohgi.fromXLSX(workbook(gridSheet(grid, shared),
      { shared, extra: [{ name: "../evil.xml", data: "<x/>" }] })),
    /suspicious zip entry name/);

  /* --- refusals: corrupt / inconsistent parts --- */
  await rejects("shared string index out of range",
    Ohgi.fromXLSX(workbook(sheetData(
      '<row r="1"><c r="A1" t="s"><v>99</v></c></row>'), { shared: ["only"] })),
    /shared string index 99/);
  const corrupt = Buffer.from(buf);
  corrupt[corrupt.length - 60] ^= 0xFF; // inside last entry's data or CD
  await rejects("corrupt bytes refused, not misread",
    Ohgi.fromXLSX(corrupt), /OhgiXLSXError/);

  /* --- spreadsheet error cells: used column refuses, unused ignored --- */
  const eHead = [...HEAD, "check"];
  const eShared = [...eHead, "root", "全体", "a", "部品A"];
  const eRow = (r, cells) => `<row r="${r}">${cells}</row>`;
  const eHeadRow = eRow(1, eHead.map((h, i) =>
    `<c r="${String.fromCharCode(65 + i)}1" t="s"><v>${i}</v></c>`).join(""));
  const eBase = eHeadRow +
    eRow(2, '<c r="A2" t="s"><v>10</v></c><c r="B2" t="s"><v>11</v></c>');
  await rejects("error cell in qty refused by name",
    Ohgi.fromXLSX(workbook(sheetData(eBase +
      eRow(3, '<c r="A3" t="s"><v>12</v></c><c r="B3" t="s"><v>13</v></c>' +
              '<c r="F3" t="s"><v>10</v></c><c r="G3" t="e"><v>#DIV/0!</v></c>')),
      { shared: eShared })),
    /spreadsheet error cell #DIV\/0!/);
  const eOk = await Ohgi.fromXLSX(workbook(sheetData(eBase +
    eRow(3, '<c r="A3" t="s"><v>12</v></c><c r="B3" t="s"><v>13</v></c>' +
            '<c r="F3" t="s"><v>10</v></c><c r="G3"><v>2</v></c>' +
            '<c r="J3" t="e"><v>#N/A</v></c>')),
    { shared: eShared }));
  eq("error cell in unused column ignored", Ohgi.layout(eOk).total, 2);

  console.log(fail ? fail + " FAILURES" : "all ok (xlsx)");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
