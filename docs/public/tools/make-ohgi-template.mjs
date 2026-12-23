// Generate ohgi-template.xlsx (header + one example row).
// Run: node tools/make-ohgi-template.mjs
// Zero dependencies: a minimal zip writer over node:zlib.
// The template is read back by test/xlsx.test.js via
// Ohgi.fromXLSX, so generator and reader keep each other honest.
import { writeFileSync } from "node:fs";
import { deflateRawSync } from "node:zlib";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HEADERS = ["id", "label", "kind", "group", "day", "parent", "qty", "code", "note"];
// One example row: the root. Add rows below it; parent holds the
// parent row's id, qty counts on leaves only.
const EXAMPLE = ["engine", "エンジン ASSY", "root", "組立", 0, "", "", "ENG-001",
  "例の行です。下へ行を足してください。parent に親の id、qty は末端の部品だけに書きます。"];

const esc = (s) => String(s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

// Shared strings, deduplicated in first-seen order.
const strings = [];
const sIndex = new Map();
let sRefs = 0;
function sId(s) {
  sRefs++;
  if (!sIndex.has(s)) { sIndex.set(s, strings.length); strings.push(s); }
  return sIndex.get(s);
}
const colName = (i) => String.fromCharCode(65 + i);
function rowXml(r, cells) {
  const cs = cells.map((v, i) => {
    if (v === "" || v == null) return "";
    const ref = colName(i) + r;
    return typeof v === "number"
      ? `<c r="${ref}"><v>${v}</v></c>`
      : `<c r="${ref}" t="s"><v>${sId(v)}</v></c>`;
  }).join("");
  return `<row r="${r}">${cs}</row>`;
}
const sheetRows = rowXml(1, HEADERS) + rowXml(2, EXAMPLE);
const widths = [14, 22, 10, 12, 7, 14, 8, 12, 64];
const cols = widths.map((w, i) =>
  `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("");

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
const parts = [
  ["[Content_Types].xml", XML +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
    '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
    '<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>' +
    "</Types>"],
  ["_rels/.rels", XML +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
    "</Relationships>"],
  ["xl/workbook.xml", XML +
    `<workbook ${NS} xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
    '<sheets><sheet name="BOM" sheetId="1" r:id="rId1"/></sheets></workbook>'],
  ["xl/_rels/workbook.xml.rels", XML +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>' +
    "</Relationships>"],
  ["xl/sharedStrings.xml", XML +
    `<sst ${NS} count="${sRefs}" uniqueCount="${strings.length}">` +
    strings.map((s) => `<si><t xml:space="preserve">${esc(s)}</t></si>`).join("") +
    "</sst>"],
  ["xl/worksheets/sheet1.xml", XML +
    `<worksheet ${NS}>` +
    '<sheetViews><sheetView workbookViewId="0">' +
    '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' +
    "</sheetView></sheetViews>" +
    `<cols>${cols}</cols>` +
    `<sheetData>${sheetRows}</sheetData></worksheet>`],
];

// Minimal zip writer: deflate entries, UTF-8 names, no extras.
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function zip(entries) {
  const chunks = [], central = [];
  let offset = 0;
  for (const [name, text] of entries) {
    const nameBuf = Buffer.from(name, "utf8");
    const data = Buffer.from(text, "utf8");
    const comp = deflateRawSync(data, { level: 9 });
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034B50, 0);
    local.writeUInt16LE(20, 4);          // version needed
    local.writeUInt16LE(0x0800, 6);      // UTF-8 names
    local.writeUInt16LE(8, 8);           // deflate
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(comp.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    chunks.push(local, nameBuf, comp);
    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014B50, 0);
    cd.writeUInt16LE(20, 4);             // version made by
    cd.writeUInt16LE(20, 6);             // version needed
    cd.writeUInt16LE(0x0800, 8);
    cd.writeUInt16LE(8, 10);
    cd.writeUInt32LE(crc, 16);
    cd.writeUInt32LE(comp.length, 20);
    cd.writeUInt32LE(data.length, 24);
    cd.writeUInt16LE(nameBuf.length, 28);
    cd.writeUInt32LE(offset, 42);
    central.push(cd, nameBuf);
    offset += local.length + nameBuf.length + comp.length;
  }
  const cdBuf = Buffer.concat(central);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054B50, 0);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...chunks, cdBuf, eocd]);
}

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "ohgi-template.xlsx");
const buf = zip(parts);
writeFileSync(out, buf);
console.log("wrote " + out + " (" + buf.length + " bytes)");
