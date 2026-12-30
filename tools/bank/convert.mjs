/* المحوّل: جدول ورقة (بالأعمدة اللي في المواصفة) → صفوف بنك + طابور معلَّق + تقرير.
   كل صف بيعدي على البوابة (gate.mjs) قبل ما يدخل، والصف اللي قفله مراجع بيدخل من
   نفس البوابة بالظبط — نفس الدالة، مفيش مسار يدوي بيعدّي من غير فحص.
   التشغيل: node tools/bank/convert.mjs --table t1.csv t2.csv [--images DIR] [--bank bank.json] --out out/ */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { parseCsv } from "./csv.mjs";
import { judge, norm, corroborate } from "./gate.mjs";

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf("--" + k); return i >= 0 ? argv[i + 1] : d; };
const multi = (k) => { const i = argv.indexOf("--" + k); if (i < 0) return []; const out = []; for (let j = i + 1; j < argv.length && !argv[j].startsWith("--"); j++) out.push(argv[j]); return out; };
const tables = multi("table");
const images = arg("images");
const bankFile = arg("bank");
const outDir = arg("out", "gen/bank");
if (!tables.length) { console.error("usage: convert.mjs --table a.csv [b.csv] [--images DIR] [--bank bank.json] --out DIR"); process.exit(2); }

const splitOptions = (s) => String(s || "").split(/\s*\|\s*/).map((x) => x.trim()).filter(Boolean);

function rowFrom(r) {
  const row = {
    paper_id: (r.paper_id || "").trim(),
    subject: (r.subject || "").trim(),
    grade: (r.grade || "").trim(),
    year: (r.year || "").trim(),
    term: (r.term || "").trim(),
    zone: (r.zone || "").trim(),
    page: (r.page || "").trim(),
    q_marker: (r.q_marker || "").trim(),
    part_letter: (r.part_letter || "").trim(),
    branch_no: (r.branch_no || "").trim(),
    type: (r.type || "").trim(),
    stem: (r.stem || "").trim(),
    options: splitOptions(r.options),
    answer: (r.answer || "").trim(),
    key_raw: (r.key_raw || "").trim(),
    answer_source: (r.answer_source || "").trim(),
    source_ref: (r.source_ref || "").trim(),
    source_id: (r.source_id || "").trim(),
    /* verdict_source كان بيتوه في الخريطة: العمود كان في الجدول والبوابة بتطلبه،
       والمحوّل مش بينقله — فكل صف صح/خطأ كان بيطلع «مصدر الحكم مش معروف». */
    verdict_source: (r.verdict_source || "").trim(),
    image_path: (r.image_path || "").trim(),
    key_layer: (r.key_layer || "").trim(),
    section: (r.section || "").trim(),
  };
  if ((r.marks || "").trim()) row.marks = Number(r.marks);
  if ((r.conflict_group || "").trim()) row.conflict_group = r.conflict_group.trim();
  return row;
}

/* ---------- قراءة البنك الموجود (عشان التكرار يتحسب على اللي دخل فعلًا) ---------- */
const known = bankFile && existsSync(bankFile) ? JSON.parse(readFileSync(bankFile, "utf8")) : [];
const knownFacts = known.map((r) => ({ answer: norm(r.answer), toks: new Set(norm(r.stem).split(" ").filter((w) => w.length > 2)), stem: norm(r.stem), paper: r.paper_id }));

const overlap = (a, b) => { let n = 0; for (const t of a) if (b.has(t)) n++; return n / Math.max(1, Math.min(a.size, b.size)); };

/* ---------- تحويل كل جدول ---------- */
const rows = [];
for (const t of tables) {
  const parsed = parseCsv(readFileSync(t, "utf8"));
  for (const r of parsed) {
    if (!r || !Object.keys(r).length) continue;
    rows.push({ ...rowFrom(r), _table: t });
  }
}

/* ---------- الحكم ---------- */
const ctxBase = { imageExists: images ? (p) => existsSync(join(images, p)) : undefined };
const accepted = [], queue = [], report = {};
const seenFacts = [...knownFacts];

for (const row of rows) {
  const p = report[row.paper_id] ||= { rows: 0, accepted: 0, flagged: 0, broken: 0, rejected: 0, new_facts: 0, new_phrasings: 0, exact_repeats: 0, conflicts: 0 };
  p.rows++;
  const corr = corroborate(row, rows);
  const res = judge(row, { ...ctxBase, corroboration: corr });
  row._judge = res;
  row.corroboration = corr;

  if (res.verdict === "reject") { p.rejected++; queue.push({ ...row, state: "rejected" }); continue; }
  if (res.verdict === "broken") { p.broken++; queue.push({ ...row, state: "broken_pairing", image: res.image_on_demand ? "on_demand" : row.image_path }); continue; }

  /* التعارض بيتكشف قبل الحجز على المصدر: صف محتجز بيخالف صف تاني لازم يبان،
     وإلا التعارض يستخبى لحد ما الكتاب يفك الاتنين. */
  const a = norm(row.answer);
  const toks = new Set(norm(row.stem).split(" ").filter((w) => w.length > 2));
  const sameStem = seenFacts.find((f) => f.stem === norm(row.stem));
  if (a && sameStem && sameStem.answer !== a) {
    p.conflicts++;
    queue.push({ ...row, state: "conflict", conflict_with: sameStem.paper });
    continue;
  }

  /* الصف المحتجز حقيقة شوفناها: بيتسجل عشان صف تاني يخالفه يبان */
  seenFacts.push({ answer: a, toks, stem: norm(row.stem), paper: row.paper_id });
  if (res.verdict === "flag") { p.flagged++; queue.push({ ...row, state: "flagged", image: res.image_on_demand ? "on_demand" : row.image_path }); continue; }

  /* التكرار على مستوى الحقيقة (بعد ما الصف عدّى) */
  const sameAnswer = seenFacts.find((f) => f.answer === a && overlap(f.toks, toks) >= 0.5);
  if (sameStem) { p.exact_repeats++; row.duplicate_of = sameStem.paper; }
  else if (sameAnswer) { p.new_phrasings++; row.family_of = sameAnswer.paper; }
  else p.new_facts++;

  p.accepted++;
  accepted.push(row);
}

/* ---------- الكتابة ---------- */
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "rows.json"), JSON.stringify(accepted, null, 1));
writeFileSync(join(outDir, "queue.json"), JSON.stringify(queue, null, 1));

const lines = [];
lines.push(`صفوف مقروءة: ${rows.length} · داخلة: ${accepted.length} · معلَّقة: ${queue.filter((q) => q.state === "flagged").length} · اقتران مكسور: ${queue.filter((q) => q.state === "broken_pairing").length} · مرفوضة: ${queue.filter((q) => q.state === "rejected").length} · تعارضات: ${queue.filter((q) => q.state === "conflict").length}`);
lines.push("");
lines.push("paper_id                 rows  accept  flag  broken  reject  new  phrasing  repeat  conflict");
for (const [id, p] of Object.entries(report)) {
  lines.push(`${id.padEnd(24)} ${String(p.rows).padStart(4)} ${String(p.accepted).padStart(7)} ${String(p.flagged).padStart(5)} ${String(p.broken).padStart(7)} ${String(p.rejected).padStart(7)} ${String(p.new_facts).padStart(4)} ${String(p.new_phrasings).padStart(9)} ${String(p.exact_repeats).padStart(7)} ${String(p.conflicts).padStart(9)}`);
}
const rej = {}, flg = {}, brk = {};
for (const q of queue) {
  for (const x of q._judge.reject) rej[x.code] = (rej[x.code] || 0) + 1;
  for (const x of q._judge.flag) flg[x.code] = (flg[x.code] || 0) + 1;
  for (const x of q._judge.broken || []) brk[x.code] = (brk[x.code] || 0) + 1;
}
lines.push("");
lines.push("أسباب الرفض (الصف مش داخل أصلًا):");
for (const [c, n] of Object.entries(rej).sort((a, b) => b[1] - a[1])) lines.push(`  ${c}: ${n}`);
lines.push("أسباب التعليق (صف سليم محتاج عين):");
for (const [c, n] of Object.entries(flg).sort((a, b) => b[1] - a[1])) lines.push(`  ${c}: ${n}`);
lines.push("اقتران مكسور:");
for (const [c, n] of Object.entries(brk).sort((a, b) => b[1] - a[1])) lines.push(`  ${c}: ${n}`);
/* أسباب التعليق حسب النوع: نوع كامل بيقع على سبب واحد لازم يبان،
   مش يستخبى جوه رقم إجمالي. */
const byTypeCause = {};
for (const q of queue) {
  const t = q.type || "?";
  const box = byTypeCause[t] ||= {};
  for (const c of q._judge.codes) box[c] = (box[c] || 0) + 1;
}
lines.push("");
lines.push("أسباب حسب النوع:");
for (const [t, box] of Object.entries(byTypeCause)) {
  lines.push(`  ${t}: ` + Object.entries(box).sort((a, b) => b[1] - a[1]).map(([c, n]) => `${c} ${n}`).join(" · "));
}

/* حارس الأنواع: عدد كل نوع في الدخل لازم يساوي مجموعه في الخارج.
   نوع كامل يختفي من غير ما حد ياخد باله هو أسوأ من صف مرفوض. */
const inTypes = {}, outTypes = {};
for (const r of rows) inTypes[r.type] = (inTypes[r.type] || 0) + 1;
for (const r of [...accepted, ...queue]) outTypes[r.type] = (outTypes[r.type] || 0) + 1;
lines.push("");
lines.push("حارس الأنواع (دخل → خارج):");
let lost = false;
for (const t of Object.keys(inTypes)) {
  const a = inTypes[t], b = outTypes[t] || 0;
  lines.push(`  ${t}: ${a} → ${b}${a === b ? "" : "  ← ناقص"}`);
  if (a !== b) lost = true;
}
if (lost) lines.push("FAIL: نوع ضاع في التحويل");

const text = lines.join("\n");
writeFileSync(join(outDir, "report.txt"), text);
console.log(text);
if (lost) process.exit(1);
