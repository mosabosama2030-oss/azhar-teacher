/* export/html.js — يرسم نفس البلوكات في HTML للطباعة (PDF عبر Chromium).
   الخط مدمج كـ base64، والتقسيم لصفحات بيحصل جوّه الصفحة (paginate.js) عشان
   أرقام صفحات الفهرس تبقى مضبوطة ومكتوبة عندنا. */
"use strict";

var fs = require("fs");
var path = require("path");
var paginateScript = require("./paginate.js");
var BIDI = require("./bidi.js");

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/* نص محتوى: تهريب + عزل المقاطع اللاتينية/الأرقام عشان الترتيب المختلط */
function tx(s) {
  return BIDI.segments(s).map(function (seg) {
    var e = esc(seg.text);
    return seg.ltr ? '<span class="ltr">' + e + "</span>" : e;
  }).join("");
}

function fontFace(fontsDir) {
  if (!fontsDir) return "";
  var css = "";
  [["NotoNaskhArabic-Regular.ttf", 400], ["NotoNaskhArabic-Bold.ttf", 700]].forEach(function (f) {
    var p = path.join(fontsDir, f[0]);
    if (!fs.existsSync(p)) return;
    var b64 = fs.readFileSync(p).toString("base64");
    css += '@font-face{font-family:"NaskhEmbedded";font-style:normal;font-weight:' + f[1] +
      ';src:url(data:font/ttf;base64,' + b64 + ') format("truetype");}\n';
  });
  return css;
}

var CSS = [
  ':root{--ink:#1f2b26;--muted:#5b6660;--line:#c3cec8;--head:#1f3a2e;--band:#f5f2e9;--accent:#8a5a2b}',
  '*{box-sizing:border-box}',
  'html,body{margin:0;padding:0;background:#fff;color:var(--ink)}',
  'body{font-family:"NaskhEmbedded","Noto Naskh Arabic",Tahoma,serif;font-size:11pt;line-height:1.55;direction:rtl}',
  '#src{position:absolute;left:-9999px;top:0;width:657px}',
  '#book{width:657px;margin:0 auto}',
  '.page{width:657px;height:962px;overflow:hidden;page-break-after:always;break-after:page;position:relative;padding:0}',
  '.page:last-child{page-break-after:auto;break-after:auto}',
  'h1,h2,h3{margin:0;font-weight:700;color:var(--head)}',
  'h1{font-size:16pt;margin:0 0 8px;padding-bottom:5px;border-bottom:2px solid var(--head)}',
  'h2{font-size:13.5pt;margin:12px 0 6px;color:#2c5545}',
  'h3{font-size:11.5pt;margin:10px 0 4px;color:#3a3a3a}',
  'p{margin:0 0 6px;text-align:justify}',
  '.muted{color:var(--muted)}',
  '.small{font-size:8.5pt}',
  '.ltr{direction:ltr;unicode-bidi:isolate;display:inline-block}',
  'ul{margin:2px 0 8px;padding-inline-start:18px}',
  'li{margin:1px 0}',
  '.callout{background:#f0f4ef;border:1px solid var(--line);border-right:4px solid var(--head);padding:7px 9px;margin:0 0 10px;font-size:9.5pt;color:#26382f}',
  'table{border-collapse:collapse;width:100%;margin:0 0 10px;table-layout:fixed}',
  'th,td{border:1px solid #a9b7b0;padding:3px 5px;font-size:8.6pt;vertical-align:top;text-align:right;word-wrap:break-word;overflow-wrap:anywhere}',
  'th{background:var(--head);color:#fff;font-weight:700;font-size:8.8pt}',
  'tbody tr:nth-child(even) td{background:var(--band)}',
  '.c{text-align:center}',
  '.kv td:first-child{background:#eef2ee;font-weight:700;width:26%}',
  '.cover{height:962px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}',
  '.cover .t{font-size:30pt;font-weight:700;color:var(--head);line-height:1.3;margin-bottom:14px}',
  '.cover .l{font-size:12.5pt;color:#4a4a4a;margin:3px 0}',
  '.cover .stamp{margin-top:26px;font-size:10pt;color:var(--muted);border-top:1px solid var(--line);padding-top:10px}',
  '.cover .rule{width:180px;height:3px;background:var(--accent);margin:16px 0}',
  '.toc h1{margin-bottom:10px}',
  '.toc table{margin-top:6px}',
  '.toc td{border:none;border-bottom:1px dotted #b9c4be;padding:4px 2px;font-size:10pt}',
  '.toc tr.lvl2 td{padding-inline-start:18px;font-size:9.4pt;color:#39463f}',
  '.toc td.pg{width:44px;text-align:center;color:var(--muted)}',
  '.sig h1{margin-top:0}',
  '@page{size:A4;margin:18mm}',
  '@media print{body{margin:0}#book{width:auto}.page{margin:0}}'
].join("\n");

function cellHtml(content, col) {
  var align = col && col.align === "center" ? " c" : "";
  if (content == null || content === "") return '<td class="' + align.trim() + '"></td>';
  if (typeof content === "object" && content.lines) {
    return '<td class="' + align.trim() + '">' + content.lines.map(function (l) {
      var lo = typeof l === "object" ? l : { text: l };
      return '<div' + (lo.small ? ' class="small"' : "") + (lo.muted ? ' class="muted"' : "") + '>' +
        (lo.ltr ? '<span class="ltr">' + esc(lo.text) + "</span>" : tx(lo.text)) + "</div>";
    }).join("") + "</td>";
  }
  var c = typeof content === "object" ? content : { text: content };
  var cls = [align.trim(), c.small ? "small" : "", c.muted ? "muted" : ""].filter(Boolean).join(" ");
  var inner = c.ltr ? '<span class="ltr">' + esc(c.text) + "</span>" : tx(c.text);
  if (c.bold) inner = "<strong>" + inner + "</strong>";
  return "<td" + (cls ? ' class="' + cls + '"' : "") + ">" + inner + "</td>";
}

function tableHtml(columns, rows) {
  var total = columns.reduce(function (s, c) { return s + c.width; }, 0);
  var cols = columns.map(function (c) {
    return '<col style="width:' + (c.width / total * 100).toFixed(2) + '%">';
  }).join("");
  var head = "<thead><tr>" + columns.map(function (c) {
    return "<th" + (c.align === "center" ? ' class="c"' : "") + ">" + esc(c.label) + "</th>";
  }).join("") + "</tr></thead>";
  var body = "<tbody>" + rows.map(function (r) {
    return "<tr>" + r.map(function (cell, i) { return cellHtml(cell, columns[i]); }).join("") + "</tr>";
  }).join("") + "</tbody>";
  return '<table data-split="rows"><colgroup>' + cols + "</colgroup>" + head + body + "</table>";
}

function blocksToFlow(doc) {
  var out = [];
  doc.blocks.forEach(function (b) {
    switch (b.type) {
      case "cover":
        out.push('<div class="cover"><div class="t">' + tx(b.title) + "</div>" + b.lines.map(function (l) {
          return '<div class="l">' + tx(l) + "</div>";
        }).join("") + '<div class="rule"></div><div class="stamp">تاريخ التوليد: ' + esc(b.stamp) + "</div></div>");
        break;
      case "toc":
        out.push({ toc: b.title || "فهرس المحتويات" });
        break;
      case "h1": out.push('<h1 data-toc="1">' + tx(b.text) + "</h1>"); break;
      case "h2": out.push('<h2 data-toc="2">' + tx(b.text) + "</h2>"); break;
      case "h3": out.push("<h3>" + tx(b.text) + "</h3>"); break;
      case "p": out.push('<p class="' + (b.muted ? "muted small" : "") + '">' + (b.bold ? "<strong>" + tx(b.text) + "</strong>" : tx(b.text)) + "</p>"); break;
      case "bullets":
        /* القوائم الطويلة تتقسّم أجزاء صغيرة عشان تتوزّع على صفحات من غير قص */
        var items = b.items || [];
        for (var bi = 0; bi < items.length; bi += 6) {
          out.push("<ul>" + items.slice(bi, bi + 6).map(function (i) { return "<li>" + tx(i) + "</li>"; }).join("") + "</ul>");
        }
        break;
      case "callout": out.push('<div class="callout">' + tx(b.text) + "</div>"); break;
      case "kv": out.push(tableHtml([{ label: "البند", width: 26 }, { label: "التفصيل", width: 74 }],
        b.rows.map(function (r) { return [{ text: r[0], bold: true }, r[1]]; })).replace("<table ", '<table class="kv" ')); break;
      case "table": out.push(tableHtml(b.columns, b.rows)); break;
      case "signature":
        var s = '<div class="sig"><h1>' + tx(b.title) + "</h1>" + '<p class="small muted">' + tx(b.intro) + "</p>" +
          tableHtml([{ label: "البند", width: 30 }, { label: "التفصيل", width: 70 }],
            b.rows.map(function (r) { return [{ text: r[0], bold: true }, r[1]]; }));
        if (b.provRows.length) {
          s += "<h3>" + tx(b.provTitle) + "</h3>" + tableHtml([{ label: "#", width: 7, align: "center" }, { label: "المصدر", width: 93 }], b.provRows);
        }
        if (b.mixed && b.mixedNote) s += '<p class="small muted">' + tx(b.mixedNote) + "</p>";
        s += tableHtml([{ label: "البند", width: 30 }, { label: "التفصيل", width: 70 }],
          b.tail.map(function (r) { return [{ text: r[0], bold: true }, r[1]]; })) + "</div>";
        out.push(s);
        break;
      case "pagebreak": out.push({ br: true }); break;
      default: break;
    }
  });
  return out;
}

function renderHtml(doc, opts) {
  opts = opts || {};
  var flow = blocksToFlow(doc);
  var items = flow.map(function (f) {
    if (typeof f === "string") return f;
    if (f.toc) return '<div class="toc"><h1>' + tx(f.toc) + '</h1><div id="toc-body">' +
      '<table data-split="rows"><colgroup><col style="width:86%"><col style="width:14%"></colgroup>' +
      '<thead><tr><th>القسم</th><th class="c">صفحة</th></tr></thead><tbody></tbody></table></div></div>';
    if (f.br) return '<div data-br="1"></div>';
    return "";
  }).join("\n");

  return "<!DOCTYPE html>\n<html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\">" +
    "<title>" + esc(doc.title) + " — " + esc(doc.headerText || "") + "</title>" +
    "<style>" + fontFace(opts.fontsDir) + CSS + "</style></head><body>" +
    '<div id="src">' + items + "</div>" +
    '<div id="book"></div>' +
    "<script>" + paginateScript(opts) + "</script>" +
    "</body></html>";
}

module.exports = { renderHtml: renderHtml, CSS: CSS };
