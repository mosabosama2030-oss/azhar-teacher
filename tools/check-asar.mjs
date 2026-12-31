/* بوابة المُسطِّب: تقرأ رأس app.asar جوه نسخة ويندوز المجمّعة وتتأكد إن
   التطبيق نفسه موجود جواها: كل ملفات البنوك، وخطوط، وأصوات التعليقات.
   السبب: مُسطِّب ٦٢ ميجا بيبان سليم وهو جوّاه تطبيق ناقص.
   التشغيل: node tools/check-asar.mjs release/win-ia32-unpacked/resources/app.asar */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const p = process.argv[2] || join(root, "release", "win-ia32-unpacked", "resources", "app.asar");

if (!existsSync(p)) {
  console.error("check-asar: app.asar not found at", p);
  process.exit(2);
}

/* صيغة asar: ١٦ بايت رأس، آخر ٤ منها طول JSON الفهرس، ثم الفهرس نفسه */
const buf = readFileSync(p);
const jsonLen = buf.readUInt32LE(12);
const index = JSON.parse(buf.subarray(16, 16 + jsonLen).toString("utf8"));

const paths = [];
(function walk(node, prefix) {
  for (const [name, v] of Object.entries(node.files || {})) {
    const path = prefix + "/" + name;
    if (v.files) walk(v, path);
    else paths.push(path);
  }
})(index, "");

const banksInTree = readdirSync(root).filter((f) => /^data-bank-[a-z0-9]+\.js$/.test(f));
const banksInAsar = paths.filter((x) => /\/data-bank-[a-z0-9]+\.js$/.test(x)).map((x) => x.split("/").pop());
const fonts = paths.filter((x) => /\/assets\/fonts\/[^/]+\.woff2?$/.test(x));
const voice = paths.filter((x) => /\/assets\/voice\/[^/]+\.mp3$/.test(x));

const missing = banksInTree.filter((f) => !banksInAsar.includes(f));

console.log("app.asar:", p);
console.log("files in asar:", paths.length);
console.log("banks: tree", banksInTree.length, "| in asar", banksInAsar.length);
console.log("fonts in asar:", fonts.length, "| voice clips in asar:", voice.length);

let failed = false;
if (missing.length) {
  console.error("\nFAIL: " + missing.length + " bank file(s) missing from the packaged app:");
  for (const f of missing.slice(0, 20)) console.error("  - " + f);
  failed = true;
}
/* كل require نسبي في ملفات العملية الرئيسية لازم يكون جوه الحزمة نفسها.
   السبب: 1.1.5 طلعت للمستخدم وكرشت أول ما فتحت بـ"Cannot find module './export/store.js'"
   — main.js كان بيطلبه وexport/ مكانش في قائمة build.files أصلًا، والبوابات القديمة
   كانت بتفتح index.html في متصفح ومش بتشغّل العملية الرئيسية خالص. */
const mainFiles = ["main.js", "preload.js"].filter((f) => existsSync(join(root, f)));
const missingRequires = [];
for (const f of mainFiles) {
  const src = readFileSync(join(root, f), "utf8");
  const re = /require\(\s*["'](\.[^"']+)["']\s*\)/g;
  let m;
  while ((m = re.exec(src))) {
    const rel = m[1].replace(/^\.\//, "");
    const candidates = [rel, rel + ".js", rel + "/index.js"];
    if (!candidates.some((c) => paths.includes("/" + c))) missingRequires.push(f + " -> " + m[1]);
  }
}
console.log("relative requires in the main process:", mainFiles.length ? "checked " + mainFiles.join(", ") : "no main.js/preload.js");
if (missingRequires.length) {
  console.error("\nFAIL: " + missingRequires.length + " required file(s) are not inside the packaged app:");
  for (const r of missingRequires.slice(0, 20)) console.error("  - " + r);
  failed = true;
}
if (!fonts.length) { console.error("\nFAIL: no fonts in the packaged app (assets/fonts empty)"); failed = true; }
if (!voice.length) { console.error("\nFAIL: no voice clips in the packaged app (assets/voice empty)"); failed = true; }
if (failed) process.exit(1);
console.log("\nOK: the packaged app carries every bank, the fonts and the voice clips.");
