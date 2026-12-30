/* بوابة صف البنك: بتحكم على صف واحد. نفس الحكم بيتنفذ على صف آلي وعلى صف
   قفله مراجع بإيده — عشان المسار اليدوي ما يبقاش هو الخرم في الحيطة.
   التشغيل لصف واحد: node tools/bank/gate.mjs --row row.json
   التشغيل لجدول:   node tools/bank/gate.mjs --table t.csv [--images DIR] */

import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

/* ---------- توحيد النص العربي (نفس قاعدة المولّد) ---------- */
const DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
export function norm(s) {
  if (s == null) return "";
  let t = String(s).replace(DIACRITICS, "");
  t = t.replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ک/g, "ك").replace(/ی/g, "ي");
  t = t.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660));
  t = t.replace(/[^\p{L}\p{N}]+/gu, " ").trim().toLowerCase();
  return t.replace(/\s+/g, " ");
}

/* ---------- الأعمدة وقيمها المسموحة ---------- */
export const ENUMS = {
  subject: ["fiqh_shafii", "fiqh_hanafi", "osoul1", "osoul2", "quran", "arabic1", "arabic2", "english", "science", "social", "math", "computer"],
  grade: ["الثالث الإعدادي", "الشهادة الإعدادية", "الأول الثانوي", "الثاني الثانوي"],
  term: ["1", "2"],
  type: ["mcq", "truefalse", "fill_blank", "essay", "term"],
  part_letter: ["أ", "ب", "ج", "د"],
  /* «none» = غياب معلن (مفيش مفتاح)، مش حقل فاضي */
  answer_source: ["official_key", "publisher_solve", "textbook", "teacher_verified", "none"],
  /* الورقة اللي بتطبع امتحانين في ملف واحد: المادة لوحدها مش كفاية */
  section: ["الحديث", "السيرة", "التفسير", "التوحيد", "القرآن الكريم", "التجويد"],
  key_layer: ["text", "scan", "ticks", "none"],
  /* حكم صح/خطأ: كلمة مطبوعة في النص، ولا علامة مرسومة اتقرت من صورة */
  /* text_word: كلمة مطبوعة. text_symbol: علامة عاشت في طبقة النص. image_symbol: علامة اتقرت من صورة.
     العلامتين بيتعاملوا بنفس القاعدة: مفيش كلام يتقارن بيه. */
  verdict_source: ["text_word", "text_symbol", "image_symbol"],
};
/* أنواع التصديق: مصدر مستقل، أو جملة كتاب أكّدها قارئ.
   التاني مش مصدر تاني — لازم يبان مختلف في الصف عشان أي مراجعة بعد كده تفرّق. */
export const CORROBORATION_KINDS = ["independent_source", "reader_book_sentence"];

/* source_id: هوية مستند المفتاح نفسه، مش الصفحة. صفين من نفس الملحق في صفحتين
   مصدر واحد مش مصدرين، والتوثيق لازم يكون من مستند تاني. */
export const sameDocument = (a, b) => norm(a) === norm(b);

/* أي شهادة بتتطلب قسم، وأي أقسام تخصها */
export const SECTION_OF = {
  osoul1: ["الحديث", "السيرة"],
  osoul2: ["التفسير", "التوحيد"],
  osoul: ["الحديث", "السيرة", "التفسير", "التوحيد"],
  quran: ["القرآن الكريم", "التجويد"],
};
/* المرفوض: الصف نفسه مش مقروء أو مش من عندنا (شكل). المعلَّق: الصف سليم والمفتاح
   محتاج عين (محتوى). عشان كده answer وkey_raw مش في القائمة دي: غيابهم بيعلّم الصف
   للمراجعة، مش بيرميه. */
/* branch_no مش إجباري: في أوراق البند بيبقى الجزء كله بند واحد («س٢-ب» بلا رقم)،
   وساعتها الجزء لوحده بيعرّف البند. الإجباري إن البند يبقى له موقع: جزء أو رقم بند. */
export const REQUIRED = ["paper_id", "subject", "grade", "year", "term", "zone", "page",
  "q_marker", "type", "stem", "answer_source",
  "source_ref", "source_id", "key_layer"];

const END_DANGLE = new Set(["و", "أو", "ثم", "من", "في", "على", "عن", "إلى", "أن", "التي", "الذي", "ب", "ل", "ك", "أنه", "أنها"]);
const END_VERB = /^(و|ف)?(تحرم|يحرم|يجب|تجب|تكون|يكون|يحد|تحد|تنتقل|ينتقل|يستمر|تستمر|تصح|يصح|تبطل|يبطل|تسقط|يسقط|يثبت|تثبت|يلزم|تلزم|امتنع|امتنعت)$/;

/* توحيد للمقارنة بس (مش للعرض): بيشيل «ال» من أول الكلمة وحركة آخرها،
   عشان «العدة عليها» و«لا عدة عليها» و«عشرًا» و«عشره» يتقارنوا زي ما القارئ بيقارنهم. */
export function bare(tok) {
  let t = tok;
  if (t.length > 3 && t.startsWith("ال")) t = t.slice(2);
  /* آخر الكلمة: الألف المقصورة والتاء المربوطة بيتكتبوا باله في المفتاح */
  if (t.length > 2 && /[اى]$/.test(t)) t = t.slice(0, -1) + "ه";
  return t;
}
const bareSet = (s) => new Set(norm(s).split(" ").filter((w) => w.length > 2).map(bare));

/* ---------- مطابقة المفتاح بالخيارات: نص، مش حروف، ومفيش «أقرب خيار» ---------- */
export function matchOption(answerText, options) {
  const a = norm(answerText);
  if (!a || !options?.length) return { index: -1, how: "none" };
  const ns = options.map(norm);
  const nb = options.map((o) => norm(o).split(" ").map(bare).join(" "));
  const ab = a.split(" ").map(bare).join(" ");
  const exact = ns.findIndex((o) => o === a);
  if (exact >= 0) return { index: exact, how: "exact" };
  /* الجواب جزء من خيار أو العكس، والجزء المشترك ٣ حروف فأكثر */
  const inside = [];
  for (let i = 0; i < nb.length; i++) {
    const o = nb[i];
    if (!o) continue;
    const [short, long] = o.length <= ab.length ? [o, ab] : [ab, o];
    if (short.length >= 3 && long.includes(short)) inside.push(i);
  }
  if (inside.length === 1) return { index: inside[0], how: "shortened" };
  if (inside.length > 1) return { index: -1, how: "ambiguous" };
  /* تشابه كلمات ٧٠٪ فأكثر مع خيار واحد */
  const at = bareSet(answerText);
  const scored = nb.map((o, i) => {
    const ot = bareSet(o);
    let n = 0;
    for (const t of at) if (ot.has(t)) n++;
    return { i, score: n / Math.max(1, Math.min(at.size, ot.size)) };
  }).filter((x) => x.score >= 0.7);
  if (scored.length === 1) return { index: scored[0].i, how: "similar" };
  if (scored.length > 1) return { index: -1, how: "ambiguous" };
  return { index: -1, how: "none" };
}

/* ---------- التصديق: مصدر مستند تاني بيوافق على نفس الحقيقة ----------
   الرسمي والكتاب وتحقق المدرّس بيصدّقوا كامل. ناشر تاني نص تصديق، ومحتاج اتنين.
   نفس المستند (source_id) مش مصدر مستقل مهما اختلفت الصفحات. */
export function corroborate(row, all) {
  const a = norm(row.answer);
  if (!a) return 0;
  const toks = bareSet(row.stem);
  let n = 0;
  for (const o of all) {
    if (o === row) continue;
    if (norm(o.answer) !== a) continue;
    const ot = bareSet(o.stem);
    let shared = 0;
    for (const t of toks) if (ot.has(t)) shared++;
    if (shared / Math.max(1, Math.min(toks.size, ot.size)) < 0.5) continue;
    if (norm(o.source_id) === norm(row.source_id)) continue;
    if (["textbook", "teacher_verified", "official_key"].includes(o.answer_source)) n += 1;
    else n += 0.5;
  }
  return Math.floor(n);
}

/* ---------- الحكم على صف واحد ----------
   ctx: { imageExists(path) -> bool, corroboration: عدد المصادر المستقلة الموافقة } */
export function judge(row, ctx = {}) {
  const reject = [], flag = [], notes = [];
  const has = (k) => row[k] != null && String(row[k]).trim() !== "";
  const R = (code, msg) => reject.push({ code, msg });
  const F = (code, msg) => flag.push({ code, msg });
  const corroboration = Number.isFinite(ctx.corroboration) ? ctx.corroboration : 0;
  const corrKind = String(ctx.corroboration_kind || "independent_source").trim();
  const corrQuote = String(ctx.corroboration_quote || "").trim();
  const corrPage = String(ctx.corroboration_page || "").trim();

  /* ١) الباب: الحقول المطلوبة وصورتها */
  for (const k of REQUIRED) if (!has(k)) R("missing_" + k, `حقل مطلوب فاضي: ${k}`);
  /* الصورة: إجبارية للورقة الممسوحة، وللصف المعلَّق. الصف من طبقة نص بيستغنى
     عنها برقم صفحة المفتاح، والصورة بتتعمل وقت ما مراجع يفتح الصف. */
  const layer = String(row.key_layer || "").trim();
  const scan = layer === "scan";
  if (scan && !has("image_path")) R("missing_image_path", "ورقة ممسوحة بلا مسار صورة");
  if (layer === "none" || String(row.answer_source || "").trim() === "none") F("no_key", "مفيش مفتاح للبند (غياب معلن)");
  if (has("image_path")) {
    const ok = ctx.imageExists ? ctx.imageExists(row.image_path) : null;
    if (ok === false) R("image_not_found", `الصورة مش موجودة: ${row.image_path}`);
  }
  if (!scan && has("source_ref") && !/\d/.test(String(row.source_ref))) R("no_key_page", "مصدر المفتاح بلا رقم صفحة");
  /* ٢) القيم المسموحة — بعد تطبيع الأشكال المطبوعة (الفصل الأول = 1، «ب)» = ب) */
  const SUBJ_ALIAS = { "quran_tajweed": "quran", "osoul": "osoul" };
  if (row.subject && SUBJ_ALIAS[String(row.subject).trim()]) row = { ...row, subject: SUBJ_ALIAS[String(row.subject).trim()] };
  if (row.grade) {
    const g = String(row.grade).trim().replace(/^الصف\s+/, "");
    if (g !== String(row.grade).trim()) row = { ...row, grade: g };
  }
  const TERM_ALIAS = { "الأول": "1", "الاول": "1", "الثاني": "2", "١": "1", "٢": "2" };
  if (row.term != null && TERM_ALIAS[String(row.term).trim()]) row = { ...row, term: TERM_ALIAS[String(row.term).trim()] };
  if (row.part_letter && !/^[?؟\-–—]$/.test(String(row.part_letter).trim())) {
    const letter = String(row.part_letter).replace(/[^\u0621-\u064A]/g, "").slice(0, 1);
    if (letter && letter !== String(row.part_letter).trim()) row = { ...row, part_letter: letter };
  }

  for (const [k, allowed] of Object.entries(ENUMS)) {
    if (!has(k)) continue;
    /* العلامات اللي معناها «مش مقروء» بتتعلّم، مش بتترفض كقيمة غلط */
    if (k === "part_letter" && /^[?؟\-–—]$/.test(String(row[k]).trim())) continue;
    if (!allowed.includes(String(row[k]).trim())) R("bad_" + k, `قيمة مش مسموحة في ${k}: ${row[k]}`);
  }
  /* إقليم غير مقروء: ما ينفعش نوزّعه على أقرب إقليم — بيتعلّم مش بيترفض */
  if (has("zone") && /غير مقروء|مقطوع|غير واضح/.test(String(row.zone))) F("unreadable_zone", "رأس الورقة مقطوع: الإقليم غير مقروء");

  /* القسم: إجباري لأي مادة بتطبع ورقتين في ملف واحد */
  const needSection = SECTION_OF[String(row.subject || "").trim()];
  if (needSection) {
    if (!has("section")) R("missing_section", `المادة ${row.subject} بتطبع ورقتين في ملف واحد وبلا قسم`);
    else if (!needSection.includes(String(row.section).trim())) R("bad_section", `القسم ${row.section} مش تابع للمادة ${row.subject}`);
  }
  /* الدرجة اختيارية: لو الحقل فيه كلام مش رقم، بنشيله بملاحظة مش بنرمي الصف */
  if (has("marks") && String(row.marks).trim() !== "") {
    const m = Number(row.marks);
    if (!Number.isFinite(m) || m < 0.5 || m > 20) { notes.push(`الدرجة مش رقم («${String(row.marks).slice(0, 30)}») — اتشالت`); row = { ...row, marks: "" }; }
  }
  if (!has("part_letter") && !has("branch_no")) R("missing_item_locator", "البند بلا حرف جزء وبلا رقم بند: مفيش حاجة تعرّفه");
  /* «؟» في حرف الجزء = مش مقروء، مش قيمة غلط */
  if (has("part_letter") && /^[?؟\-–—]$/.test(String(row.part_letter).trim())) F("unreadable_part", "حرف الجزء غير مقروء");
  /* رقم بند فيه أكتر من بند = صف بيغطي بنود، لازم يتفصل */
  if (has("branch_no") && /[;،,\/]/.test(String(row.branch_no))) F("multi_branch", "رقم البند بيغطي أكتر من بند");

  /* ٣) شكل البند */
  const stem = String(row.stem || "").trim();
  const words = norm(stem).split(" ").filter(Boolean);
  /* نص قصير: في الاختيار من متعدد الخيارات هي اللي بتكمل المعنى («أركان الرضاع»)،
     فالتنبيه ملاحظة مش تعليق. في صح/خطأ والإكمال النص لازم يقف لوحده. */
  if (words.length < 3) {
    if (row.type === "mcq") notes.push("نص قصير: مقبول لأن الخيارات بتكمل المعنى");
    else F("short_stem", "النص أقصر من ٣ كلمات ومش قادر يقف لوحده");
  }
  const last = words[words.length - 1] || "";
  if (END_DANGLE.has(last) || END_VERB.test(last)) F("truncated_stem", "الجملة مقطوعة: آخرها عطف أو جر أو فعل معلّق");

  /* المفتاح الخام هو أثر التدقيق: من غيره الصف مقبول بس مش قابل للمراجعة */
  if (has("answer") && !has("key_raw")) F("no_key_raw", "إجابة بلا نص مفتاح مطبوع: مش قابل للمراجعة");

  const opts = Array.isArray(row.options) ? row.options.filter((o) => String(o).trim() !== "") : [];
  let resolved = null;
  if (row.type === "mcq") {
    if (opts.length < 2 || opts.length > 6) R("bad_options", `عدد الخيارات ${opts.length} خارج ٢–٦`);
    if (!has("answer")) F("missing_answer", "اختيار من متعدد بلا إجابة مقروءة");
    else {
      resolved = matchOption(row.answer, opts);
      if (resolved.how === "none") F("key_no_match", "المفتاح مالوش مقابل في الخيارات");
      if (resolved.how === "ambiguous") F("key_ambiguous", "المفتاح بيطابق أكتر من خيار أو مش قاطع");
      if (resolved.how === "shortened") notes.push("المفتاح مختصر لكنه مطابق لخيار واحد");
      if (resolved.how === "similar") F("key_shortened", "المفتاح معاد صياغته: تشابه كلمات بس، محتاج عين");
    }
  } else if (row.type === "truefalse") {
    const v = norm(row.answer);
    const rawAns = String(row.answer || "").trim();
    const SYM = /^[✓✔√☑✗✘✕×]$/u;
    const isSymbol = SYM.test(rawAns);
    const okVerdict = isSymbol || ["صحيحه", "خطا", "صح", "خطا", "صواب", "true", "false"].includes(v);
    /* مفتاحه علامات: الحكم مقروء من صورة بحكم الأمر الواقع */
    const vsrc = String(row.verdict_source || "").trim() || (layer === "ticks" ? "image_symbol" : "");
    if (!has("answer")) F("missing_verdict", "صح/خطأ بلا حكم");
    else if (!okVerdict) F("bad_verdict", `الحكم مش مقروء: ${row.answer}`);
    else if (!vsrc) F("unknown_verdict_source", "الحكم موجود ومصدره مش معروف: كلمة مطبوعة ولا علامة من صورة");
    /* حكم من صورة: محتجز لحد ما مستند تاني أو الكتاب يأكده. العلامة المرسومة
       بتتقلب بسهولة، والحكم المقلوب مش بيبان كغلطة — بيبان كإجابة. */
    else if ((vsrc === "image_symbol" || vsrc === "text_symbol" || layer === "ticks") && corroboration < 1)
      F("verdict_from_symbol", "حكم من علامة (مش كلمة) بلا تأكيد من مستند تاني");
  } else if (row.type === "essay" || row.type === "term") {
    if (!has("answer")) notes.push("بند مقالي بلا إجابة نموذجية");
  } else if (row.type === "fill_blank") {
    if (!has("answer")) F("missing_answer", "بند إكمال بلا إجابة");
  }

  /* ٤) مصدر الإجابة */
  const src = String(row.answer_source || "").trim();
  if (src === "publisher_solve" && corroboration < 1)
    F("publisher_uncorroborated", "إجابة ناشر بلا مصدر تاني موافق: محتجز بره البنك");
  if (src === "official_key" && corroboration < 0) F("official_conflict", "تعارض مع مصدر رسمي");

  /* اقتران مكسور: نوع البند في الورقة ونوع جواب المفتاح مش من نفس النوع —
     دي قراءة غلط لواحد من الاتنين، مش خلاف على إجابة. ليها حالتها. */
  const broken = [];
  const B = (code, msg) => broken.push({ code, msg });
  const ansN = norm(row.answer);
  const verdictLike = ["صحيحه", "خطا", "صح", "خطا", "صواب", "true", "false", "√", "×"].includes(ansN);
  if (has("answer")) {
    if (row.type === "mcq" && verdictLike) B("broken_pairing", "الورقة بند اختيار والمفتاح بيدي حكم صح/خطأ");
    if (row.type === "truefalse" && !verdictLike && opts.length > 1) B("broken_pairing", "الورقة بند صح/خطأ والمفتاح بيدي نص خيار");
  }

  /* تصديق بجملة كتاب: نوعه لوحده، ولازم معاه الاقتباس والصفحة،
     وما بيعوّضش عن تعارض — صف فيه تعارض بيفضل محتجز مهما كان الاقتباس. */
  let corroborationKind = "";
  if (corroboration >= 1 && corrKind === "reader_book_sentence") {
    if (!corrQuote || !corrPage) F("book_corroboration_without_evidence", "تصديق بجملة كتاب بلا اقتباس أو بلا صفحة");
    else if (broken.length || has("conflict_group")) F("book_corroboration_over_conflict", "تعارض قائم: جملة الكتاب ما بتحلّوش");
    else {
      corroborationKind = "reader_book_sentence";
      notes.push("تصديق من جملة كتاب أكّدها قارئ — مش مصدر ناشر تاني");
    }
  } else if (corroboration >= 1) corroborationKind = "independent_source";

  const verdict = reject.length ? "reject" : broken.length ? "broken" : flag.length ? "flag" : "accept";
  const codes = [...reject, ...broken, ...flag].map((x) => x.code);
  /* صف من طبقة نص بيقف في الطابور: الصورة بتتعمل عند الفتح من صفحة المفتاح */
  const imageOnDemand = !scan && !has("image_path") && verdict !== "accept";
  return { verdict, codes, reject, broken, flag, notes, resolved, image_on_demand: imageOnDemand,
           corroboration_kind: corroborationKind,
           corroboration_evidence: corroborationKind === "reader_book_sentence"
             ? { quote: corrQuote, page: corrPage } : null };
}

/* ---------- تشغيل من سطر الأوامر ---------- */
const isMain = process.argv[1] && process.argv[1].endsWith("gate.mjs");
if (isMain) {
  const argv = process.argv.slice(2);
  const arg = (k, d) => { const i = argv.indexOf("--" + k); return i >= 0 ? argv[i + 1] : d; };
  const rowFile = arg("row");
  if (!rowFile) { console.error("usage: gate.mjs --row row.json  |  --table t.csv [--images DIR]"); process.exit(2); }
  const row = JSON.parse(readFileSync(rowFile, "utf8"));
  const images = arg("images");
  const ctx = {
    imageExists: images ? (p) => existsSync(join(images, p)) : undefined,
    corroboration: Number(arg("corroboration", "0")),
  };
  const out = judge(row, ctx);
  console.log(JSON.stringify(out, null, 1));
  process.exit(out.verdict === "reject" ? 1 : 0);
}
