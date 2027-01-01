/* بوابة البنوك: تتأكد إن كل ملف data-bank-* في الشجرة دخل الملف المبني فعلًا،
   وإن عدد أسئلة كل مادة في الملف المبني يساوي عددها في الشجرة.
   السبب: الملف اللي بيتشحن ومحدش بيقراه هو فشل المشروع ده بالتحديد.
   التشغيل: node tools/check-banks.mjs [dist/AzharTeacher-offline.html] */
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { checkWiring, checkFigureRefs, checkLabMounts } from "./check-wiring.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const htmlPath = process.argv[2] ? process.argv[2] : join(root, "dist", "AzharTeacher-offline.html");

const isBank = (f) => /^data-bank-[a-z0-9-]+\.js$/.test(f);
const banks = readdirSync(root).filter(isBank);

/* تشغيل مجموعة سكربتات بنوك في سياق معزول وإرجاع QUIZZES */
function load(sources) {
  const win = {};
  const ctx = vm.createContext({ window: win, console });
  for (const s of sources) vm.runInContext(s, ctx, { timeout: 20000 });
  return win.QUIZZES || {};
}

function perSubject(Q) {
  const per = {};
  for (const id of Object.keys(Q)) {
    const n = ((Q[id] && Q[id].questions) || []).length;
    per[Q[id].subjectId || id] = (per[Q[id].subjectId || id] || 0) + n;
  }
  return per;
}

const treeSources = banks.map((f) => readFileSync(join(root, f), "utf8"));
const treeQ = load(treeSources);
const tree = perSubject(treeQ);

if (!existsSync(htmlPath)) {
  console.error("check-banks: built file not found at", htmlPath);
  process.exit(2);
}
const html = readFileSync(htmlPath, "utf8");

/* ١. كل ملف بنك لازم يكون موجود حرفيًا جوه الملف المبني */
const missing = banks.filter((f) => {
  const src = readFileSync(join(root, f), "utf8").trim();
  return !html.includes(src);
});

/* ٢. حساب الأسئلة من داخل الملف المبني نفسه: بلوكات <script> اللي محتواها مطابق
   حرفيًا لملف بنك، بترتيب ظهورها في الملف (نفس ترتيب التحميل). */
const bankSrc = new Set(treeSources.map((s) => s.trim()));
const inline = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let m;
while ((m = re.exec(html))) {
  const body = m[1].trim();
  if (bankSrc.has(body)) inline.push(m[1]);
}
const built = perSubject(load(inline));

/* ٣. البنك المظلَّل: ملف بيستبدل كائن مادة، وكل أسئلته اختفت من المحصلة النهائية.
   ده أخطر من مجرد مادة موزعة على أكتر من بنك: تعديل الملف ده مالوش أي أثر على الشاشة. */
const replaceOwners = {};
for (const f of banks) {
  const src = readFileSync(join(root, f), "utf8");
  if (!src.includes("Object.assign(window.QUIZZES")) continue;
  const kre = /^\s{0,2}"([a-z0-9_]+)"\s*:\s*\{/gm;
  let km;
  while ((km = kre.exec(src))) (replaceOwners[km[1]] = replaceOwners[km[1]] || []).push(f);
}
const shadowed = [];
const shared = [];
for (const [subject, files] of Object.entries(replaceOwners)) {
  if (files.length < 2) continue;
  const finalStems = new Set(((treeQ[subject] && treeQ[subject].questions) || []).map((x) => x && x.q).filter(Boolean));
  let dead = 0;
  for (const f of files.slice(0, -1)) {
    const win = {};
    try { vm.runInContext(readFileSync(join(root, f), "utf8"), vm.createContext({ window: win, console })); } catch (e) { continue; }
    const mine = (((win.QUIZZES || {})[subject] || {}).questions || []).map((x) => x && x.q).filter(Boolean);
    const alive = mine.filter((s) => finalStems.has(s)).length;
    if (mine.length && alive === 0) { dead++; shadowed.push({ subject, file: f, questions: mine.length, winner: files[files.length - 1] }); }
  }
  if (!dead) shared.push({ subject, files });
}

const subjects = Array.from(new Set([...Object.keys(tree), ...Object.keys(built)])).sort();
const rows = subjects.map((s) => [s, tree[s] || 0, built[s] || 0]);
const mismatched = rows.filter(([, a, b]) => a !== b);

const totalTree = rows.reduce((n, r) => n + r[1], 0);
const totalBuilt = rows.reduce((n, r) => n + r[2], 0);

console.log("bank files in tree:", banks.length, "| inline bank blocks in built file:", inline.length);
console.log("subject              tree   built");
for (const [s, a, b] of rows) console.log(String(s).padEnd(20), String(a).padStart(6), String(b).padStart(7));
console.log("TOTAL".padEnd(20), String(totalTree).padStart(6), String(totalBuilt).padStart(7));

let failed = false;
if (missing.length) {
  console.error("\nFAIL: " + missing.length + " bank file(s) are in the tree but not in the built file:");
  for (const f of missing) console.error("  - " + f);
  failed = true;
}
if (mismatched.length) {
  console.error("\nFAIL: per-subject question count differs between tree and built file:");
  for (const [s, a, b] of mismatched) console.error("  - " + s + ": tree " + a + " / built " + b);
  failed = true;
}
if (!totalBuilt) {
  console.error("\nFAIL: no questions at all in the built file");
  failed = true;
}
if (shadowed.length) {
  console.error("\nFAIL: a bank's block for a subject is entirely replaced by a later bank.");
  console.error("Editing these files would change nothing on screen:");
  for (const s of shadowed) console.error("  - " + s.subject + ": " + s.file + " (" + s.questions + " questions) is replaced by " + s.winner);
  failed = true;
}
if (shared.length) {
  console.log("\nnote: these subjects are built from more than one bank, which is fine:");
  for (const s of shared) console.log("  - " + s.subject + ": " + s.files.join(", "));
}

/* بوابة الربط: نفس سبب وجود الملف ده — ملف بيتشحن ومحدش بيحمّله.
   صفحتين اتشحنوا ميتين لأن bundle.mjs عنده لستة سكريبتات مكتوبة بإيده. */
try {
  const w = checkWiring(root);
  for (const n of w.notes) console.log("note: " + n);
  if (w.problems.length) {
    console.error("\nFAIL: a script file and its wiring disagree (" + w.problems.length + "):");
    for (const p of w.problems) console.error("  - " + p.file + " [" + p.family + "]: " + p.kind + " (" + p.detail + ")");
    failed = true;
  } else {
    console.log("OK: every lesson and lab file is wired in bundle.mjs and index.html (" + w.counts.lesson + " lesson, " + w.counts.lab + " lab).");
  }
} catch (e) {
  console.error("\nFAIL: wiring check crashed: " + e.message);
  failed = true;
}

/* بوابة المعامل: لاب محمّل ومش متوصّل */
try {
  const lm = checkLabMounts(root);
  for (const n of lm.notes) console.log("note: " + n);
  if (lm.problems.length) {
    console.error("\nFAIL: a lab file is loaded but never mounted (" + lm.problems.length + "):");
    for (const p of lm.problems) console.error("  - " + p.file + ": " + p.kind + " (" + p.detail + ")");
    failed = true;
  } else {
    console.log("OK: every lab file is mounted by a lesson page, extraLabs or science-anims (" + lm.labs + " labs).");
  }
} catch (e) {
  console.error("\nFAIL: lab mount check crashed: " + e.message);
  failed = true;
}

/* بوابة الأشكال: العلوم بس بتفشّل، وباقي المواد بيتطبع عدّها */
try {
  const figs = checkFigureRefs(root, join(root, "dist"));
  const others = Object.keys(figs.counts).filter((s) => s !== "science").sort();
  if (figs.problems.length) {
    console.error("\nFAIL: figure references with no file in dist (" + figs.problems.length + "):");
    for (const p of figs.problems.slice(0, 20)) console.error("  - " + p.ref);
    if (figs.problems.length > 20) console.error("  ... and " + (figs.problems.length - 20) + " more");
    failed = true;
  } else {
    const sc = figs.counts.science || { refs: 0, missing: 0 };
    console.log("OK: every science figure reference resolves in dist (" + sc.refs + " refs, 0 missing).");
  }
  const otherMiss = others.reduce((n, s) => n + (figs.counts[s].missing || 0), 0);
  if (otherMiss) {
    console.log("note: other subjects still have " + otherMiss + " figure refs with no file (not failing):");
    for (const s of others) {
      const c = figs.counts[s];
      if (c.missing) console.log("  - " + s + ": " + c.missing + " of " + c.refs);
    }
  }
} catch (e) {
  console.error("\nFAIL: figure check crashed: " + e.message);
  failed = true;
}

if (failed) process.exit(1);
console.log("\nOK: every bank file is loaded and every subject count matches (" + totalBuilt + " questions).");
