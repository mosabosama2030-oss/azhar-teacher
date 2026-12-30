/* قائمة مرشّحي الفقه الحنفي: ٣٠٨ صف من الجدول الحالي، بنفس شكل عيّنة أصول الدين،
   عشان القارئ يشتغل عليها من غير ما حد يعيد الترميز.
   بذرة ثابتة (1448) = نفس العيّنة كل مرة.
   التشغيل: node tools/bank/hanafi_shortlist.mjs [--table CSV] [--out JSON] */

import { readFileSync, writeFileSync } from "node:fs";
import { parseCsv } from "./csv.mjs";
import { judge } from "./gate.mjs";

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf("--" + k); return i >= 0 ? argv[i + 1] : d; };
const table = arg("table", "/downloads/rows_final-619ff505.csv");
const outFile = arg("out", "/downloads/calibration-fiqh-hanafi-candidates-308.json");
const SEED = 1448;

/* مولد عشوائي حتمي */
const rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const splitOptions = (s) => String(s || "").split(/\s*\|\s*/).map((x) => x.trim()).filter(Boolean);

const papersFile = arg("papers", "/downloads/papers_final-ed88b33b.csv");
const paperPage = new Map(parseCsv(readFileSync(papersFile, "utf8")).map((p) => [p.paper_id, p.page]));
const all = parseCsv(readFileSync(table, "utf8"))
  .map((r, i) => ({ ...r, _src: i + 1 }))
  .filter((r) => (r.subject || "").trim() === "fiqh_hanafi");

/* هوية الصف = الأربع حقول اللي البوابة بتقف عليهم (ورقة، علامة سؤال، حرف جزء، رقم بند)
   + النوع. الـid مش رقم تسلسلي بيتغير مع الترتيب، هو نفس الهوية. */
const idOf = (r) => `${r.paper_id}#${r.q_marker}.${r.part_letter}.${r.branch_no}.${r.type}`;

const rows = all.map((r) => {
  const row = {
    paper_id: r.paper_id, subject: r.subject, grade: r.grade, year: r.year, term: r.term, zone: r.zone,
    page: r.page_pdf, q_marker: r.q_marker, part_letter: r.part_letter, branch_no: r.branch_no,
    type: r.type, stem: r.stem, options: splitOptions(r.options), answer: r.answer,
    key_raw: r.key_raw, answer_source: r.answer_source, source_ref: r.source_ref,
    image_path: r.image_path, key_layer: r.key_layer, section: r.section,
  };
  /* حكم البوابة على القطع — نفس القاعدة، مش تقدير مني */
  let codes = [];
  try { codes = judge(row, { imageExists: () => true }).codes; } catch (e) { codes = ["judge_error:" + e.message]; }
  const truncated = codes.some((c) => c === "truncated_stem" || c === "short_stem" || c === "stem_too_short");
  return {
    row_id: idOf(r),
    src_row: r._src,
    paper_id: r.paper_id,
    subject: "fiqh_hanafi",
    section: r.section,
    type: r.type,
    q: r.q_marker, part: r.part_letter, branch: r.branch_no,
    printed_page: r.page_printed,
    paper_pdf_page: paperPage.get(r.paper_id) || "",
    stem: r.stem,
    options: splitOptions(r.options).join(" | "),
    key_answer: r.answer,
    key_raw: r.key_raw,
    answer_source: r.answer_source,
    source_ref: r.source_ref,
    truncated: truncated ? "yes" : "",
    gate_codes: codes.join(","),
    expected_verdict: "",
    book_sentence: "",
    book_page: "",
    note: r.flags || "",
  };
});

/* الترتيب الطبقي: (ورقة، نوع) ثم خلط داخل الطبقة بالبذرة */
const strata = new Map();
for (const r of rows) {
  const k = `${r.paper_id}|${r.type}`;
  if (!strata.has(k)) strata.set(k, []);
  strata.get(k).push(r);
}
const keys = [...strata.keys()].sort();
const rand = rng(SEED);
const ordered = [];
for (const k of keys) {
  const g = strata.get(k).slice();
  for (let i = g.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [g[i], g[j]] = [g[j], g[i]]; }
  ordered.push(...g);
}

/* لو صفين في الجدول ادّعوا نفس الموضع المطبوع، مينفعش ندوّر عليهم id واحد —
   بنميّزهم بترتيبهم في الجدول وبنعلّم التعارض، مش بنخبّيه. */
const seenId = new Map();
for (const r of ordered) {
  const base = r.row_id;
  const n = (seenId.get(base) || 0) + 1;
  seenId.set(base, n);
  if (n > 1) { r.row_id = `${base}~${n}`; r.defect = [r.defect, "id_collision"].filter(Boolean).join(","); }
}
for (const r of ordered) {
  const extra = [];
  if (r.answer_source === "none") extra.push("no_key");
  if (r.type === "mcq" && !r.options) extra.push("mcq_without_options");
  if (r.truncated) extra.push("truncated");
  if (!r.printed_page) extra.push("no_printed_page");
  if (extra.length) r.defect = [r.defect, ...extra].filter(Boolean).join(",");
}
const dupes = ordered.map((r) => r.row_id).filter((id, i, a) => a.indexOf(id) !== i);
const truncatedCount = ordered.filter((r) => r.truncated).length;
const noKey = ordered.filter((r) => r.answer_source === "none").length;

const doc = {
  source_id: "fiqh-hanafi-1448",
  book: "الفقه الحنفي — الصف الثالث الإعدادي (١٤٤٨هـ / ٢٠٢٦–٢٠٢٧م)",
  subject: "الفقه الحنفي",
  rows_count: ordered.length,
  seed: SEED,
  note: "row_id = الورقة#علامة السؤال.حرف الجزء.رقم البند.النوع — نفس هوية البوابة. src_row = رقم الصف في الجدول الأصلي. paper_pdf_page = صفحة الورقة في ملف الأوراق (من papers_final) عشان القارئ يوصلها؛ printed_page فاضي في كل صفوف الحنفي لأن الجدول ما التقطش أرقام الصفحات المطبوعة. defect بيعلّم العيوب (id_collision, no_key, mcq_without_options, truncated, no_printed_page). كل صفوف الحنفي في الجدول (٣٠٨) — مش عيّنة، مفيش قص. الترتيب طبقي بـ(الورقة، النوع) ومخلوط جوّه الطبقة بالبذرة ١٤٤٨ عشان يتكرر. عمود section فاضي في الجدول لكل صفوف الحنفي، فالطبقات على الورقة والنوع. truncated = حكم البوابة على القطع، والصفوف المقطوعة موجودة ومعلَّمة مش محذوفة. الصفوف اللي answer_source بتاعها none مالهاش مفتاح مستخرج — القارئ يكتب verdictه و book_sentence و book_page.",
  counts: {
    total: ordered.length,
    truncated: truncatedCount,
    no_key: noKey,
    with_key: ordered.length - noKey,
    by_type: ordered.reduce((a, r) => ((a[r.type] = (a[r.type] || 0) + 1), a), {}),
    id_collisions: ordered.filter((r) => (r.defect || "").includes("id_collision")).length,
    mcq_without_options: ordered.filter((r) => r.type === "mcq" && !r.options).length,
    no_printed_page: ordered.filter((r) => !r.printed_page).length,
    by_paper: ordered.reduce((a, r) => ((a[r.paper_id] = (a[r.paper_id] || 0) + 1), a), {}),
  },
  rows: ordered,
};
writeFileSync(outFile, JSON.stringify(doc, null, 1), "utf8");
console.log(JSON.stringify({ out: outFile, rows: ordered.length, truncated: truncatedCount, no_key: noKey, dupes: dupes.length, strata: keys.length }));
