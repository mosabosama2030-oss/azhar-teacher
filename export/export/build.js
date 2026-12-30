/* export/build.js — خط التصدير: بيانات التطبيق ← نموذج ← مستندات ← مجلد مرتّب (DOCX + PDF).
   حتمي: نفس البيانات ونفس اللحظة = نفس الملفات. لا يلمس الشبكة. */
"use strict";

var fs = require("fs");
var path = require("path");
var crypto = require("crypto");
var os = require("os");

var LD = require("./load-data.js");
var M = require("./model.js");
var D = require("./docs.js");
var DOCX = require("./docx.js");
var HTML = require("./html.js");
var STORE = require("./store.js");

function fingerprint(model) {
  var copy = JSON.parse(JSON.stringify(model));
  delete copy.meta.fingerprint;
  delete copy.meta.generatedAt;
  delete copy.meta.generatedDay;
  return crypto.createHash("sha1").update(JSON.stringify(copy), "utf8").digest("hex").slice(0, 16);
}

function two(n) { return (n < 10 ? "0" : "") + n; }

function folderFor(doc, subject) {
  if (doc.kind === "index") return "00-" + "فهرس-المستندات";
  if (doc.kind === "schedule") return "01-" + "الجدول-الرسمي-للامتحانات";
  var n = (subject.index + 2);
  return (n < 10 ? "0" + n : String(n)) + "-" + M.slug(subject.name);
}

function folderManifest(folder, entries, subject) {
  var lines = ["مجلد: " + folder, ""];
  if (subject) {
    lines.push("المادة: " + subject.name);
    lines.push("الصف والترم: " + subject.termLine);
    lines.push("أسئلة: " + subject.counts.questions + " — دروس: " + subject.counts.lessons +
      " — فيديو: " + subject.counts.videos + " — كتب خارجية: " + subject.counts.externals);
    lines.push("");
  }
  lines.push("اللي جوّه المجلد:");
  entries.forEach(function (e) {
    lines.push("  " + e.name + "  (" + Math.round(e.bytes / 1024) + " كيلوبايت" + (e.pages ? "، " + e.pages + " صفحة" : "") + ")");
  });
  lines.push("");
  lines.push("نفس المحتوى في نسختين: Word للتعديل، و PDF للقراءة والطباعة.");
  return lines.join("\r\n");
}

async function buildAll(opts) {
  opts = opts || {};
  var appRoot = opts.appRoot || path.resolve(__dirname, "..");
  var now = opts.now instanceof Date ? opts.now : new Date();
  var agentName = opts.agentName || "وكيل التخزين";
  var fontsDir = opts.fontsDir || path.join(__dirname, "fonts");
  var printPdf = opts.printPdf;
  var progress = opts.onProgress || function () {};

  if (typeof printPdf !== "function") throw new Error("buildAll: printPdf مطلوب (دالة بتحوّل HTML لـ PDF)");

  var loaded = LD.loadAppData(appRoot);
  var model = M.buildModel(loaded.window, {
    now: now,
    agentName: agentName,
    generator: "export/build.js v1.0",
    dataFiles: loaded.files,
    sourceDocs: opts.sourceDocs || []
  });
  model.meta.fingerprint = fingerprint(model);

  var docs = D.buildDocs(model);
  var root = opts.outDir;
  if (!root) throw new Error("buildAll: outDir مطلوب");
  fs.mkdirSync(root, { recursive: true });

  var results = [];
  var subjectById = {};
  model.subjects.forEach(function (s) { subjectById[s.id] = s; });

  for (var i = 0; i < docs.length; i++) {
    var doc = docs[i];
    var subject = doc.kind === "subject" ? subjectById[doc.slug] : null;
    var folder = folderFor(doc, subject || { index: i - 2 });
    var dir = path.join(root, folder);
    fs.mkdirSync(dir, { recursive: true });
    var base = folder;
    var docxPath = path.join(dir, base + ".docx");
    var pdfPath = path.join(dir, base + ".pdf");

    progress({ stage: "docx", title: doc.title, i: i + 1, n: docs.length });
    var docxBuf = DOCX.buildDocx(doc, { agentName: agentName, date: now, fontsDir: fontsDir });
    fs.writeFileSync(docxPath, docxBuf);

    progress({ stage: "pdf", title: doc.title, i: i + 1, n: docs.length });
    var htmlPath = path.join(os.tmpdir(), "azhar-" + doc.slug + "-" + i + ".html");
    fs.writeFileSync(htmlPath, HTML.renderHtml(doc, { fontsDir: fontsDir, footer: "معلمة الأزهر — " + agentName }), "utf8");
    var pdfRes = await printPdf(htmlPath);
    var pdfBuf = Buffer.isBuffer(pdfRes) ? pdfRes : pdfRes.buffer;
    var pages = (pdfRes && pdfRes.pages) || null;
    fs.writeFileSync(pdfPath, pdfBuf);
    try { fs.unlinkSync(htmlPath); } catch (e) {}

    var entries = [
      { name: base + ".docx", bytes: docxBuf.length },
      { name: base + ".pdf", bytes: pdfBuf.length, pages: pages }
    ];
    fs.writeFileSync(path.join(dir, "محتوى-المجلد.txt"), "\ufeff" + folderManifest(folder, entries, subject ? {
      name: subject.name, termLine: model.meta.grade + " — " + model.meta.term, counts: subject.counts
    } : null), "utf8");

    results.push({
      folder: folder, kind: doc.kind, title: doc.title,
      docx: docxPath, pdf: pdfPath, bytes: docxBuf.length + pdfBuf.length, pages: pages,
      counts: subject ? subject.counts : null
    });
  }

  var manifest = {
    generatedAt: model.meta.generatedAt,
    agent: agentName,
    generator: model.meta.generator,
    appVersion: model.meta.appVersion,
    fingerprint: model.meta.fingerprint,
    grade: model.meta.grade,
    term: model.meta.term,
    year: model.meta.year,
    totals: model.totals,
    dataFiles: model.meta.dataFiles,
    docs: results.map(function (r) {
      return { folder: r.folder, title: r.title, docx: path.basename(r.docx), pdf: path.basename(r.pdf), pages: r.pages, counts: r.counts };
    })
  };
  fs.writeFileSync(path.join(root, "manifest.json"), JSON.stringify(manifest, null, 2), "utf8");

  var rootReadme = [
    "تصدير «معلمة الأزهر» — " + model.meta.term + " " + model.meta.year,
    "",
    "اتولّد: " + model.meta.generatedAt.replace("T", " — ") + " بواسطة " + agentName,
    "من: " + model.meta.dataFiles.join("، "),
    "",
    "الترتيب:",
    "  00-فهرس-المستندات\\      فهرس كل المستندات + كل المصادر",
    "  01-الجدول-الرسمي-للامتحانات\\",
    "  02-... حتى 15-...         مجلد لكل مادة: Word + PDF + محتوى-المجلد.txt",
    "",
    "الإجمالي: " + model.totals.questions + " سؤالًا، " + model.totals.lessons + " درسًا، " +
      model.totals.videos + " خلاصة فيديو، " + model.totals.externals + " كتابًا خارجيًا.",
    "بصمة المحتوى: " + model.meta.fingerprint,
    ""
  ].join("\r\n");
  fs.writeFileSync(path.join(root, "اقرأني.txt"), "\ufeff" + rootReadme, "utf8");

  return { dir: root, model: model, docs: results, manifest: manifest };
}

module.exports = { buildAll: buildAll, fingerprint: fingerprint };
