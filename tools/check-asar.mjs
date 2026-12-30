/* بوابة المُسطِّب: تقرأ رأس app.asar جوه نسخة ويندوز المجمّعة وتتأكد إن
   التطبيق نفسه موجود جواها: كل ملفات البنوك، وخطوط، وأصوات التعليقات.
   السبب: مُسطِّب ٦٢ ميجا بيبان سليم وهو جوّاه تطبيق ناقص.
   التشغيل: node tools/check-asar.mjs release/win-ia32-unpacked/resources/app.asar */
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const p = process.argv[2] || join(root, "release", "win-ia32-unpacked", "resources", "app.asar");

if (!existsSync(p)) {
  console.error("check-asar: app.asar not found at", p);
  process.exit(2);
}

/* وضع الفحص المحلي: مجلد asar مستخرج بدل الملف نفسه (نفس الفحوص بالظبط) */
const isDir = statSync(p).isDirectory();

/* صيغة asar: ١٦ بايت رأس، آخر ٤ منها طول JSON الفهرس، ثم الفهرس نفسه */
let paths = [];
let readFromArchive = (rel) => null;
if (isDir) {
  (function walk(dir, prefix) {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      const path = prefix + "/" + name;
      if (statSync(full).isDirectory()) walk(full, path);
      else paths.push(path);
    }
  })(p, "");
  readFromArchive = (rel) => {
    const f = join(p, rel.replace(/^\//, ""));
    return existsSync(f) ? readFileSync(f, "utf8") : null;
  };
} else {
  const buf = readFileSync(p);
  const jsonLen = buf.readUInt32LE(12);
  const index = JSON.parse(buf.subarray(16, 16 + jsonLen).toString("utf8"));
  (function walk(node, prefix) {
    for (const [name, v] of Object.entries(node.files || {})) {
      const path = prefix + "/" + name;
      if (v.files) walk(v, path);
      else paths.push(path);
    }
  })(index, "");
  const base = 16 + jsonLen;
  readFromArchive = (rel) => {
    let node = index;
    for (const part of rel.replace(/^\//, "").split("/")) {
      if (!node.files || !node.files[part]) return null;
      node = node.files[part];
    }
    if (node.files) return null;
    const off = base + parseInt(node.offset, 10);
    return buf.subarray(off, off + node.size).toString("utf8");
  };
}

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
/* كل سكريبت في index.html لازم يكون جوه الحزمة، وإلا البرنامج بيفتح على شاشة ميتة.
   ده اللي سمح لـv1.0.3 يطلع بمسطِّب مش بيفتح: ثمانية سكريبتات مش موجودة جوه الـasar. */
const indexHtml = readFromArchive("/index.html");
if (indexHtml == null) {
  console.error("\nFAIL: index.html is not inside the packaged app");
  failed = true;
} else {
  const srcs = [...indexHtml.matchAll(/<script[^>]+src="([^"]+)"/g)]
    .map((m) => m[1].replace(/^\.\//, ""))
    .filter((s) => !/^https?:/.test(s));
  const inAsar = new Set(paths.map((x) => x.replace(/^\//, "")));
  const missingScripts = srcs.filter((s) => !inAsar.has(s));
  console.log("scripts referenced by index.html:", srcs.length);
  if (missingScripts.length) {
    console.error("\nFAIL: " + missingScripts.length + " script(s) that index.html loads are not in the packaged app:");
    for (const s of missingScripts) console.error("  - " + s);
    console.error("  the app opens to a shell that cannot navigate. add them to build.files in package.json.");
    failed = true;
  }
    /* preload مش من سكريبتات index.html: main.js بيحمّله، فلو مش موجود النافذة بتفتح بلا جسر */
  const mainSrc = readFromArchive("/main.js") || "";
  const preloadRefs = [...mainSrc.matchAll(/preload\s*:\s*path\.join\(__dirname,\s*["']([^"']+)["']\)/g)].map((m) => m[1]);
  console.log("preload referenced by main.js:", preloadRefs.length ? preloadRefs.join(", ") : "(none found)");
  if (!inAsar.has("preload.js")) {
    console.error("\nFAIL: preload.js is not in the packaged app, but main.js loads it at runtime");
    failed = true;
  }
  for (const ref of preloadRefs) {
    if (!inAsar.has(ref)) {
      console.error("\nFAIL: main.js loads preload from " + ref + " and that file is not in the packaged app");
      failed = true;
    }
  }

  /* build.files نفسه: كل نمط لازم يطابق ملفات حقيقية، وكل ملف بيطابقه لازم يكون جوه الحزمة.
     النمط الجزئي اللي مبيطابقش حاجة (زي "app.js" اللي بيطابق ملف واحد بس) هو أصل العطب. */
  let pkg = null;
  try { pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")); } catch (e) { pkg = null; }
  if (!pkg || !pkg.build || !Array.isArray(pkg.build.files)) {
    console.error("\nFAIL: package.json has no build.files list to check against");
    failed = true;
  } else {
    const repoFiles = [];
    (function collect(dir, prefix) {
      for (const name of readdirSync(dir)) {
        if (name === "node_modules" || name === ".git" || name === "release" || name === "dist") continue;
        const full = join(dir, name);
        const rel = prefix ? prefix + "/" + name : name;
        if (statSync(full).isDirectory()) collect(full, rel);
        else repoFiles.push(rel);
      }
    })(root, "");
    const globToRe = (g) => new RegExp("^" + g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*/g, "\u0000").replace(/\*/g, "[^/]*").replace(/\u0000/g, ".*") + "$");
    let resolved = 0;
    const emptyPatterns = [];
    const notPackaged = [];
    for (const entry of pkg.build.files) {
      const re = globToRe(entry);
      const hits = repoFiles.filter((f) => re.test(f));
      if (!hits.length) {
        /* مجلد بيتولّد وقت البناء (assets/ من assets-pack) مش غلط؛ النمط اللي
           المفروض يطابق ملفات موجودة ومطابقش حاجة هو الغلط */
        const top = entry.split("/")[0];
        /* نمط في جذر المستودع ومطابقش حاجة = غلط. مجلد مش موجود أصلاً وبيتولّد
           وقت البناء (assets/) = ملاحظة مش غلط. */
        const generated = !top.includes("*") && entry.includes("/") && !existsSync(join(root, top));
        if (generated) console.log("note: '" + entry + "' selects files generated during the build (" + top + "/ is not in the tree)");
        else emptyPatterns.push(entry);
        continue;
      }
      resolved += hits.length;
      for (const h of hits) if (!inAsar.has(h)) notPackaged.push(h);
    }
    console.log("build.files entries:", pkg.build.files.length, "| files they select on disk:", resolved);
    if (emptyPatterns.length) {
      console.error("\nFAIL: build.files entries that match no file on disk:");
      for (const e of emptyPatterns) console.error("  - " + e);
      failed = true;
    }
    if (notPackaged.length) {
      console.error("\nFAIL: " + notPackaged.length + " file(s) selected by build.files are not in the packaged app:");
      for (const f of notPackaged.slice(0, 20)) console.error("  - " + f);
      failed = true;
    }
  }

/* الشاشات هي اللي بتملك المسارات؛ من غيرها كل زر تنقّل بيقف مكانه */
  if (!inAsar.has("app-screens.js")) {
    console.error("\nFAIL: app-screens.js is missing, so window.AZHAR_SCREENS is undefined in the packaged shell");
    failed = true;
  } else {
    const screens = readFromArchive("/app-screens.js") || "";
    if (!/AZHAR_SCREENS/.test(screens)) {
      console.error("\nFAIL: app-screens.js is packaged but never defines window.AZHAR_SCREENS");
      failed = true;
    }
  }
}
if (!fonts.length) { console.error("\nFAIL: no fonts in the packaged app (assets/fonts empty)"); failed = true; }
if (!voice.length) { console.error("\nFAIL: no voice clips in the packaged app (assets/voice empty)"); failed = true; }
if (failed) process.exit(1);
console.log("\nfiles checked inside the package: " + paths.length + " | scripts checked: " + (indexHtml ? [...indexHtml.matchAll(/<script[^>]+src="([^"]+)"/g)].length : 0));
console.log("OK: the packaged app carries every bank, every script index.html loads, preload, the screens module, the fonts and the voice clips.");
