/* export/docx.js — يرسم بلوكات المستند في ملف Word حقيقي (OOXML) بجداول حقيقية وRTL.
   بلا مكتبات خارجية: الحزمة تُبنى بـ zip.js، والخط يُدمج داخل الملف (odttf). */
"use strict";

var fs = require("fs");
var path = require("path");
var P = require("./docx-parts.js");
var Z = require("./zip.js");
var BIDI = require("./bidi.js");

var PAGE_W = 11906, PAGE_H = 16838, MARGIN = 1134;
var CONTENT_W = PAGE_W - MARGIN * 2; /* 9638 twips */

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function rpr(o) {
  o = o || {};
  var x = "<w:rPr>";
  x += '<w:rFonts w:ascii="' + P.FONT + '" w:hAnsi="' + P.FONT + '" w:cs="' + P.FONT + '"/>';
  if (o.bold) x += "<w:b/><w:bCs/>";
  if (o.small) x += '<w:sz w:val="17"/><w:szCs w:val="17"/>';
  else if (o.big) x += '<w:sz w:val="28"/><w:szCs w:val="28"/>';
  if (o.color) x += '<w:color w:val="' + o.color + '"/>';
  if (o.ltr) x += '<w:rtl w:val="0"/>';
  else x += "<w:rtl/>";
  x += '<w:lang w:val="en-US" w:bidi="ar-EG"/></w:rPr>';
  return x;
}

function run(text, o) {
  o = o || {};
  var lines = String(text == null ? "" : text).split("\n");
  var out = "";
  for (var i = 0; i < lines.length; i++) {
    if (i) out += "<w:r>" + rpr(o) + "<w:br/></w:r>";
    var segs = o.ltr ? [{ text: lines[i], ltr: true }] : BIDI.segments(lines[i]);
    for (var j = 0; j < segs.length; j++) {
      var ro = { bold: o.bold, small: o.small, big: o.big, color: o.color, ltr: segs[j].ltr || o.ltr };
      out += "<w:r>" + rpr(ro) + '<w:t xml:space="preserve">' + esc(segs[j].text) + "</w:t></w:r>";
    }
  }
  return out;
}

function para(runsXml, o) {
  o = o || {};
  var ppr = "<w:pPr>";
  if (o.style) ppr += '<w:pStyle w:val="' + o.style + '"/>';
  ppr += "<w:bidi/>";
  if (o.align) ppr += '<w:jc w:val="' + o.align + '"/>';
  if (o.indent) ppr += '<w:ind w:right="' + o.indent + '" w:hanging="' + (o.hanging || 0) + '"/>';
  if (o.border) ppr += '<w:pBdr><w:top w:val="single" w:sz="6" w:space="6" w:color="C9D3CD"/><w:left w:val="single" w:sz="6" w:space="6" w:color="C9D3CD"/><w:bottom w:val="single" w:sz="6" w:space="6" w:color="C9D3CD"/><w:right w:val="single" w:sz="6" w:space="6" w:color="C9D3CD"/></w:pBdr>';
  if (o.shade) ppr += '<w:shd w:val="clear" w:color="auto" w:fill="' + o.shade + '"/>';
  ppr += "</w:pPr>";
  return "<w:p>" + ppr + runsXml + "</w:p>";
}

function cellPara(content, o) {
  o = o || {};
  if (content == null || content === "") return para("", { style: o.head ? "CellHead" : "CellText", align: o.align });
  if (typeof content === "object" && content.lines) {
    var xml = "";
    content.lines.forEach(function (line, i) {
      var lo = (typeof line === "object") ? line : { text: line };
      xml += para(run(lo.text, { bold: lo.bold, small: lo.small || content.small, muted: lo.muted, ltr: lo.ltr }),
        { style: o.head ? "CellHead" : "CellText", align: o.align, shade: lo.muted ? null : null });
    });
    return xml;
  }
  var c = (typeof content === "object") ? content : { text: content };
  return para(run(c.text, { bold: c.bold || o.head, small: c.small || o.small, ltr: c.ltr, color: o.head ? "FFFFFF" : (c.muted ? "555555" : null) }),
    { style: o.head ? "CellHead" : "CellText", align: o.align, shade: o.head ? "1F3A2E" : null });
}

function table(columns, rows) {
  var total = columns.reduce(function (s, c) { return s + c.width; }, 0);
  var widths = columns.map(function (c) { return Math.round(CONTENT_W * c.width / total); });
  var grid = widths.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join("");
  var x = "<w:tbl><w:tblPr>" +
    '<w:tblStyle w:val="TableGrid"/><w:bidiVisual/>' +
    '<w:tblW w:w="' + CONTENT_W + '" w:type="dxa"/>' +
    '<w:jc w:val="right"/>' +
    '<w:tblBorders>' +
    '<w:top w:val="single" w:sz="6" w:space="0" w:color="9AA9A1"/>' +
    '<w:left w:val="single" w:sz="6" w:space="0" w:color="9AA9A1"/>' +
    '<w:bottom w:val="single" w:sz="6" w:space="0" w:color="9AA9A1"/>' +
    '<w:right w:val="single" w:sz="6" w:space="0" w:color="9AA9A1"/>' +
    '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="C3CEC8"/>' +
    '<w:insideV w:val="single" w:sz="4" w:space="0" w:color="C3CEC8"/>' +
    "</w:tblBorders>" +
    '<w:tblLayout w:type="fixed"/>' +
    '<w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar>' +
    "</w:tblPr><w:tblGrid>" + grid + "</w:tblGrid>";

  x += '<w:tr><w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>';
  columns.forEach(function (c, i) {
    x += '<w:tc><w:tcPr><w:tcW w:w="' + widths[i] + '" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="1F3A2E"/><w:vAlign w:val="center"/></w:tcPr>' +
      cellPara({ text: c.label, bold: true }, { head: true, align: c.align }) + "</w:tc>";
  });
  x += "</w:tr>";

  rows.forEach(function (row, ri) {
    var shade = ri % 2 === 1 ? "F5F2E9" : null;
    x += '<w:tr><w:trPr><w:cantSplit/></w:trPr>';
    row.forEach(function (cell, ci) {
      var col = columns[ci] || {};
      x += '<w:tc><w:tcPr><w:tcW w:w="' + widths[ci] + '" w:type="dxa"/>' +
        (shade ? '<w:shd w:val="clear" w:color="auto" w:fill="' + shade + '"/>' : "") +
        '<w:vAlign w:val="top"/></w:tcPr>' + cellPara(cell, { align: col.align }) + "</w:tc>";
    });
    x += "</w:tr>";
  });
  x += "</w:tbl>";
  /* فقرة فاصلة صغيرة بعد الجدول: Word يحتاج فقرة بين جدولين متتاليين */
  return x + para("", { style: "CellText" });
}

function tocBlock(title) {
  return para(run(title || "فهرس المحتويات", { bold: true, big: true }), { style: "Heading1" }) +
    para(run("الفهرس بيتحدّث أول ما تفتح الملف في Word (Word بيسأل: تحديث الحقول؟ اختار «نعم»). في نسخة PDF الفهرس بأرقام صفحاته جاهز.", { small: true, muted: true }), { style: "CellText" }) +
    '<w:p><w:pPr><w:bidi/><w:jc w:val="right"/></w:pPr>' +
    '<w:r><w:fldChar w:fldCharType="begin"/></w:r>' +
    '<w:r><w:instrText xml:space="preserve"> TOC \\o "1-2" \\h \\z \\u </w:instrText></w:r>' +
    '<w:r><w:fldChar w:fldCharType="separate"/></w:r>' +
    run("فهرس المحتويات — اضغط بزر الفأرة الأيمن واختار «تحديث الحقل» لو مظهرش.", { small: true, muted: true }) +
    '<w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>';
}

function coverBlock(b) {
  var x = para(run(b.title, { bold: true }), { style: "CoverTitle" });
  b.lines.forEach(function (l) { x += para(run(l), { style: "CoverLine" }); });
  x += para(run("تاريخ التوليد: " + b.stamp), { style: "CoverLine" });
  return x;
}

function signatureBlock(b) {
  var x = para(run(b.title, { bold: true }), { style: "Heading1" });
  x += para(run(b.intro, { small: true }), { style: "CellText" });
  x += table([{ label: "البند", width: 30 }, { label: "التفصيل", width: 70 }],
    b.rows.map(function (r) { return [{ text: r[0], bold: true }, r[1]]; }));
  if (b.provRows.length) {
    x += para(run(b.provTitle, { bold: true }), { style: "Heading3" });
    x += table([{ label: "#", width: 7, align: "center" }, { label: "المصدر", width: 93 }], b.provRows);
  }
  if (b.mixed && b.mixedNote) x += para(run(b.mixedNote, { small: true, muted: true }), { style: "CellText" });
  x += table([{ label: "البند", width: 30 }, { label: "التفصيل", width: 70 }],
    b.tail.map(function (r) { return [{ text: r[0], bold: true }, { text: r[1], ltr: /^[\x00-\x7F]+$/.test(r[1]) }]; }));
  return x;
}

function blocksToXml(blocks) {
  var x = "";
  blocks.forEach(function (b) {
    switch (b.type) {
      case "cover": x += coverBlock(b); break;
      case "toc": x += tocBlock(b.title); break;
      case "h1": x += para(run(b.text, { bold: true }), { style: "Heading1" }); break;
      case "h2": x += para(run(b.text, { bold: true }), { style: "Heading2" }); break;
      case "h3": x += para(run(b.text, { bold: true }), { style: "Heading3" }); break;
      case "p": x += para(run(b.text, { small: b.muted, muted: b.muted, bold: b.bold }), { style: "CellText", align: "both" }); break;
      case "bullets":
        (b.items || []).forEach(function (it) {
          x += para(run("•  " + it), { style: "CellText", align: "right", indent: 300, hanging: 240 });
        });
        break;
      case "callout":
        x += para(run(b.text, { small: true }), { style: "CellText", shade: "F0F4EF", border: true, align: "right" });
        break;
      case "kv": x += table([{ label: "البند", width: 26 }, { label: "التفصيل", width: 74 }],
        b.rows.map(function (r) { return [{ text: r[0], bold: true }, r[1]]; })); break;
      case "table": x += table(b.columns, b.rows); break;
      case "signature": x += signatureBlock(b); break;
      case "pagebreak": x += para('<w:r><w:br w:type="page"/></w:r>', { style: "CellText" }); break;
      default: break;
    }
  });
  return x;
}

function documentXml(doc, agent) {
  var sect = "<w:sectPr>" +
    '<w:headerReference w:type="default" r:id="rIdHeader"/>' +
    '<w:footerReference w:type="default" r:id="rIdFooter"/>' +
    '<w:type w:val="continuous"/>' +
    '<w:pgSz w:w="' + PAGE_W + '" w:h="' + PAGE_H + '"/>' +
    '<w:pgMar w:top="1134" w:right="' + MARGIN + '" w:bottom="1134" w:left="' + MARGIN + '" w:header="567" w:footer="567" w:gutter="0"/>' +
    "<w:bidi/>" +
    '<w:docGrid w:linePitch="360"/>' +
    "</w:sectPr>";
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    "<w:body>" + blocksToXml(doc.blocks) + sect + "</w:body></w:document>";
}

/* يبني الـBuffer النهائي لملف .docx */
function buildDocx(doc, opts) {
  opts = opts || {};
  var agent = opts.agentName || "وكيل التخزين";
  var date = opts.date instanceof Date ? opts.date : new Date();
  var embed = null;
  var entries = [];

  if (opts.fontsDir) {
    var reg = path.join(opts.fontsDir, "NotoNaskhArabic-Regular.ttf");
    var bold = path.join(opts.fontsDir, "NotoNaskhArabic-Bold.ttf");
    if (fs.existsSync(reg) && fs.existsSync(bold)) {
      var gReg = Z.guidFrom(doc.slug + ":regular"), gBold = Z.guidFrom(doc.slug + ":bold");
      entries.push({ name: "word/fonts/font1.odttf", data: Z.obfuscateFont(fs.readFileSync(reg), gReg) });
      entries.push({ name: "word/fonts/font2.odttf", data: Z.obfuscateFont(fs.readFileSync(bold), gBold) });
      embed = { regular: { key: gReg }, bold: { key: gBold } };
    }
  }

  entries.push({ name: "[Content_Types].xml", data: P.contentTypes(!!embed) });
  entries.push({ name: "_rels/.rels", data: P.rootRels() });
  entries.push({ name: "word/document.xml", data: documentXml(doc, agent) });
  entries.push({ name: "word/_rels/document.xml.rels", data: P.documentRels() });
  entries.push({ name: "word/styles.xml", data: P.styles() });
  entries.push({ name: "word/settings.xml", data: P.settings() });
  entries.push({ name: "word/fontTable.xml", data: P.fontTable(embed) });
  entries.push({ name: "word/_rels/fontTable.xml.rels", data: P.fontTableRels(!!embed) });
  entries.push({ name: "word/header1.xml", data: P.header(esc(doc.headerText || doc.title)) });
  entries.push({ name: "word/footer1.xml", data: P.footer(esc(agent)) });
  entries.push({ name: "docProps/core.xml", data: P.coreXml(esc(doc.title), esc(agent), date.toISOString().replace(/\.\d+Z$/, "Z")) });
  entries.push({ name: "docProps/app.xml", data: P.appXml() });

  return Z.zip(entries, { date: date });
}

module.exports = { buildDocx: buildDocx, esc: esc };
