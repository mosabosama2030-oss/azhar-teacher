/* export/store.js — مجلد التطبيق الواحد: كل حاجة التطبيق بيملكها تعيش جوّاه.
   بيتعمل أول تشغيل، وبيتعاد عمله لو اتمسح، وبيفضل تحت بروفايل المستخدم
   (Documents) عشان يشتغل من غير صلاحيات مدير. */
"use strict";

var fs = require("fs");
var path = require("path");

var ROOT_NAME = "معلمة-الأزهر";
var DATA_DIR = "بيانات-التطبيق";
var OUT_DIR = "التصدير";
var STATE_FILE = "تقدم-الطالبة.json";
var SNAPSHOT_FILE = "نسخة-المحتوى.json";
var README_FILE = "اقرأني.txt";

function paths(root) {
  return {
    root: root,
    data: path.join(root, DATA_DIR),
    out: path.join(root, OUT_DIR),
    state: path.join(root, DATA_DIR, STATE_FILE),
    snapshot: path.join(root, DATA_DIR, SNAPSHOT_FILE),
    readme: path.join(root, README_FILE)
  };
}

function defaultRoot(documentsDir) {
  return path.join(documentsDir, ROOT_NAME);
}

function readmeText(version) {
  return [
    "مجلد «معلمة-الأزهر» — كل حاجة التطبيق بيملكها هنا",
    "",
    "المجلد ده التطبيق بيعمله لوحده أول تشغيل، وبيعيده لو اتمسح. مفيش حاجة فيه محتاجة صلاحيات مدير،",
    "ومفيش حاجة برّاه. لو عايز تنقل البيانات أو تاخد نسخة احتياطية، انسخ المجلد ده كله وخلاص.",
    "",
    "اللي جوّاه:",
    "  بيانات-التطبيق\\تقدم-الطالبة.json   تقدم البنت في الخطة والاختبارات، والسجل، والإعدادات",
    "  بيانات-التطبيق\\نسخة-المحتوى.json    صورة من محتوى التطبيق وقت التصدير (الأسئلة والفيديوهات والكتب)",
    "  التصدير\\<تاريخ-الوقت>\\               المستندات المصدَّرة: Word و PDF لكل مادة + الفهرس",
    "",
    "ملاحظات:",
    "  - التطبيق شغال أوفلاين بالكامل؛ مفيش أي حاجة بتتبعت من هنا على النت.",
    "  - لو مسحت مجلد «التصدير» مش بيأثر على التطبيق: بيتعمل تاني في أول تصدير.",
    "  - لو مسحت المجلد كله، التطبيق بيعيد بناءه في التشغيل اللي بعده.",
    "  - إصدار التطبيق: " + (version || "—"),
    ""
  ].join("\r\n");
}

function ensureTree(root, version) {
  var p = paths(root);
  [p.root, p.data, p.out].forEach(function (d) {
    if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
  });
  if (!fs.existsSync(p.readme)) fs.writeFileSync(p.readme, "\ufeff" + readmeText(version), "utf8");
  return p;
}

function readState(root) {
  var p = paths(root);
  try {
    if (!fs.existsSync(p.state)) return null;
    return JSON.parse(fs.readFileSync(p.state, "utf8"));
  } catch (e) {
    /* الملف الأساسي اتلف (قفل مفاجئ أو نسخة جديدة وقعت وسط الكتابة): نرجع للنسخة الاحتياطية
       بدل ما نبدأ من صفر ونضيّع تقدم الطالبة. */
    try {
      if (fs.existsSync(p.state + ".bak")) return JSON.parse(fs.readFileSync(p.state + ".bak", "utf8"));
    } catch (e2) {}
    return null;
  }
}

function writeState(root, obj) {
  var p = ensureTree(root);
  var tmp = p.state + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), "utf8");
  /* نسخة احتياطية من آخر حالة سليمة قبل الاستبدال، عشان الترقية أو أي عطل في الكتابة
     ما يضيّعش تقدم الطالبة. */
  try { if (fs.existsSync(p.state)) fs.copyFileSync(p.state, p.state + ".bak"); } catch (e) {}
  fs.renameSync(tmp, p.state);
  return p.state;
}

function writeSnapshot(root, payload) {
  var p = ensureTree(root);
  fs.writeFileSync(p.snapshot, JSON.stringify(payload, null, 1), "utf8");
  return p.snapshot;
}

function newRunDir(root, date) {
  var p = ensureTree(root);
  function two(n) { return (n < 10 ? "0" : "") + n; }
  var name = date.getFullYear() + "-" + two(date.getMonth() + 1) + "-" + two(date.getDate()) +
    "-" + two(date.getHours()) + two(date.getMinutes());
  var dir = path.join(p.out, name);
  var n = 1;
  while (fs.existsSync(dir)) { dir = path.join(p.out, name + "-" + n); n++; }
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function humanPath(root) {
  /* مسار مقروء من غير رموز تقنية: بنقسمه ونرجّعه بالاسم بس */
  return ROOT_NAME;
}

module.exports = {
  ROOT_NAME: ROOT_NAME,
  DATA_DIR: DATA_DIR,
  OUT_DIR: OUT_DIR,
  paths: paths,
  defaultRoot: defaultRoot,
  ensureTree: ensureTree,
  readState: readState,
  writeState: writeState,
  writeSnapshot: writeSnapshot,
  newRunDir: newRunDir,
  readmeText: readmeText,
  humanPath: humanPath
};
