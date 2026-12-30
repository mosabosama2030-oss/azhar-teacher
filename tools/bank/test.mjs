/* اختبارات البوابة: أول اتنين هم المثالان اللي في المواصفة، والباقي الحالات
   اللي بتفرّق بين آلة بتعلّم غلط وآلة بتعلّم. التشغيل: node tools/bank/test.mjs */

import assert from "node:assert/strict";
import { judge, corroborate } from "./gate.mjs";

let pass = 0, fail = 0;
const t = (name, fn) => { try { fn(); pass++; console.log("  ✓ " + name); } catch (e) { fail++; console.log("  ✗ " + name + " — " + e.message); } };

/* المثال الكامل من المواصفة */
const complete = {
  paper_id: "FS-CAI-2026-T1", subject: "fiqh_shafii", grade: "الثالث الإعدادي",
  year: "2025/2026", term: "1", zone: "القاهرة", page: "1",
  q_marker: "ج١", part_letter: "ب", branch_no: "1", type: "mcq",
  stem: "عدة المطلقة قبل الدخول",
  options: ["ثلاثة أشهر", "لا عدة عليها", "أربعة أشهر وعشرًا"],
  answer: "لا عدة عليها", key_raw: "لا عدة عليها",
  answer_source: "official_key", source_ref: "ملحق الإجابات ص 2", source_id: "sal/2026/fiqh-cairo",
  image_path: "papers/fiqh-cairo-2026-p1.png", key_layer: "text",
};
const ok = { imageExists: () => true };

console.log("المثالان:");
t("المثال ١ — الصف الكامل بيعدّي", () => {
  const r = judge(complete, { ...ok, corroboration: 0 });
  assert.equal(r.verdict, "accept", JSON.stringify(r.codes));
  assert.equal(r.resolved.index, 1);
});

t("المثال ٢ — الصف المقطوع بيتعلّم", () => {
  const r = judge({
    ...complete, type: "truefalse", options: [],
    stem: "للمرأة أن تجد على قريب لها أو أجنبي عنها ثلاثة أيام فأقل، وتحرم",
    answer: "صحيحة", key_raw: "",
  }, ok);
  assert.equal(r.verdict, "flag");
  assert.ok(r.codes.includes("truncated_stem"), r.codes.join(","));
});

console.log("التصديق بجملة كتاب:");

const pubRow = {
  ...complete, answer_source: "publisher_solve", image_path: "",
  source_id: "publisher-booklet/2026",
};
const bookCtx = {
  ...ok, corroboration: 1, corroboration_kind: "reader_book_sentence",
  corroboration_quote: "وأركان الرضاع ثلاثة: مُرضِع ورضيع ولبن.", corroboration_page: "15",
};

t("جملة كتاب + اقتباس وصفحة: الصف بيعدّي، ونوعه مسجَّل", () => {
  const r = judge(pubRow, bookCtx);
  assert.equal(r.corroboration_kind, "reader_book_sentence", JSON.stringify(r.codes));
  assert.ok(!r.codes.includes("publisher_uncorroborated"), r.codes.join(","));
  assert.equal(r.corroboration_evidence.page, "15");
});

t("جملة كتاب بلا اقتباس: بيتعلّم مش بيعدّي", () => {
  const r = judge(pubRow, { ...bookCtx, corroboration_quote: "" });
  assert.ok(r.codes.includes("book_corroboration_without_evidence"), r.codes.join(","));
  assert.notEqual(r.corroboration_kind, "reader_book_sentence");
});

t("جملة كتاب ما بتحلّش تعارضًا قائمًا", () => {
  const r = judge({ ...pubRow, conflict_group: "c-1" }, bookCtx);
  assert.ok(r.codes.includes("book_corroboration_over_conflict"), r.codes.join(","));
  assert.notEqual(r.corroboration_kind, "reader_book_sentence");
});

t("تصديق من مصدر مستقل بيفضل نوعه لوحده", () => {
  const r = judge(pubRow, { ...ok, corroboration: 1 });
  assert.equal(r.corroboration_kind, "independent_source");
});

t("بلا تصديق خالص: الناشر لسه محتجز", () => {
  const r = judge(pubRow, ok);
  assert.ok(r.codes.includes("publisher_uncorroborated"), r.codes.join(","));
  assert.equal(r.corroboration_kind, "");
});

console.log("القسم (ورقتان في ملف واحد):");
t("أصول بلا قسم: مرفوض", () => {
  const r = judge({ ...complete, subject: "osoul1" }, ok);
  assert.equal(r.verdict, "reject");
  assert.ok(r.codes.includes("missing_section"), r.codes.join(","));
});
t("أصول ١ بقسم الحديث: داخل", () => {
  assert.equal(judge({ ...complete, subject: "osoul1", section: "الحديث" }, ok).verdict, "accept");
});
t("أصول ١ بقسم التفسير: مرفوض (قسم الورقة التانية)", () => {
  const r = judge({ ...complete, subject: "osoul1", section: "التفسير" }, ok);
  assert.ok(r.codes.includes("bad_section"), r.codes.join(","));
});
t("أصول ٢ بقسم التوحيد: داخل", () => {
  assert.equal(judge({ ...complete, subject: "osoul2", section: "التوحيد" }, ok).verdict, "accept");
});

t("إقليم غير مقروء: معلَّم مش موزّع على أقرب إقليم", () => {
  const r = judge({ ...complete, zone: "غير مقروء (رأس مقطوع)" }, ok);
  assert.equal(r.verdict, "flag");
  assert.ok(r.codes.includes("unreadable_zone"));
});

console.log("الاقتران المكسور:");
t("بند اختيار والمفتاح بيدي حكم صح/خطأ: اقتران مكسور مش خلاف", () => {
  const r = judge({ ...complete, answer: "صح", key_raw: "صح" }, ok);
  assert.equal(r.verdict, "broken", r.verdict + " " + r.codes.join(","));
  assert.ok(r.codes.includes("broken_pairing"));
});
t("بند صح/خطأ والمفتاح بيدي نص خيار: اقتران مكسور", () => {
  const r = judge({ ...complete, type: "truefalse", answer: "لا عدة عليها" }, ok);
  assert.equal(r.verdict, "broken");
});

console.log("الصورة حسب نوع المصدر:");
t("ورقة ممسوحة بلا صورة: مرفوض", () => {
  const r = judge({ ...complete, key_layer: "scan", image_path: "" }, ok);
  assert.equal(r.verdict, "reject");
  assert.ok(r.codes.includes("missing_image_path"));
});
t("طبقة نص بلا صورة: داخل، والصورة تتعمل عند الطلب", () => {
  const r = judge({ ...complete, image_path: "" }, ok);
  assert.equal(r.verdict, "accept", r.codes.join(","));
});
t("طبقة نص بلا صورة وبيتعلّم: بيقف بصورة عند الطلب", () => {
  const r = judge({ ...complete, image_path: "", stem: "أركان الظهار" , type: "truefalse", options: [], answer: "صحيحة" }, ok);
  assert.equal(r.verdict, "flag");
  assert.equal(r.image_on_demand, true);
});
t("مصدر مفتاح بلا رقم صفحة: مرفوض", () => {
  const r = judge({ ...complete, source_ref: "ملحق الإجابات" }, ok);
  assert.ok(r.codes.includes("no_key_page"), r.codes.join(","));
});
t("طبقة المفتاح مش محددة: مرفوض", () => {
  const r = judge({ ...complete, key_layer: "" }, ok);
  assert.ok(r.codes.includes("missing_key_layer"), r.codes.join(","));
});

t("بند على مستوى الجزء (بلا رقم بند): داخل", () => {
  const r = judge({ ...complete, branch_no: "" }, ok);
  assert.equal(r.verdict, "accept", r.codes.join(","));
});
t("بند بلا جزء وبلا رقم: مرفوض", () => {
  const r = judge({ ...complete, part_letter: "", branch_no: "" }, ok);
  assert.equal(r.verdict, "reject");
  assert.ok(r.codes.includes("missing_item_locator"));
});

console.log("غياب معلن وأشكال مطبوعة:");
t("«none» في answer_source: معلَّم بغياب مفتاح مش مرفوض", () => {
  const r = judge({ ...complete, answer_source: "none", key_layer: "none", answer: "", key_raw: "" }, ok);
  assert.equal(r.verdict, "flag", r.codes.join(","));
  assert.ok(r.codes.includes("no_key"), r.codes.join(","));
});
t("key_layer «ticks» مع حكم: محتجز كمقروء من صورة", () => {
  const r = judge({ ...complete, type: "truefalse", options: [], answer: "صحيحة", key_layer: "ticks" }, ok);
  assert.equal(r.verdict, "flag");
  assert.ok(r.codes.includes("verdict_from_symbol"), r.codes.join(","));
});
t("«الصف الثالث الإعدادي» و«الشهادة الإعدادية» مقبولين", () => {
  assert.equal(judge({ ...complete, grade: "الصف الثالث الإعدادي" }, ok).verdict, "accept");
  assert.equal(judge({ ...complete, grade: "الشهادة الإعدادية" }, ok).verdict, "accept");
});
t("quran_tajweed يتطبع لـ quran", () => {
  assert.equal(judge({ ...complete, subject: "quran_tajweed", section: "التجويد" }, ok).verdict, "accept", judge({ ...complete, subject: "quran_tajweed", section: "التجويد" }, ok).codes.join(","));
});

console.log("مصدر حكم صح/خطأ:");
const tfRow = { ...complete, type: "truefalse", options: [], answer: "صحيحة", verdict_source: "text_word" };
t("حكم من كلمة مطبوعة: داخل", () => {
  assert.equal(judge(tfRow, ok).verdict, "accept");
});
t("حكم من علامة في صورة: محتجز", () => {
  const r = judge({ ...tfRow, verdict_source: "image_symbol" }, ok);
  assert.equal(r.verdict, "flag");
  assert.ok(r.codes.includes("verdict_from_symbol"));
});
t("حكم من علامة عاشت في طبقة النص: محتجز برضه", () => {
  const r = judge({ ...tfRow, answer: "✓", verdict_source: "text_symbol" }, ok);
  assert.equal(r.verdict, "flag");
  assert.ok(r.codes.includes("verdict_from_symbol"));
});
t("علامة من طبقة النص ومستند تاني أكدها: داخل", () => {
  assert.equal(judge({ ...tfRow, answer: "✓", verdict_source: "text_symbol" }, { ...ok, corroboration: 1 }).verdict, "accept");
});
t("حكم من صورة ومستند تاني أكده: داخل", () => {
  assert.equal(judge({ ...tfRow, verdict_source: "image_symbol" }, { ...ok, corroboration: 1 }).verdict, "accept");
});
t("حكم بلا مصدر معروف: معلَّم", () => {
  const r = judge({ ...tfRow, verdict_source: "" }, ok);
  assert.ok(r.codes.includes("unknown_verdict_source"), r.codes.join(","));
});

console.log("مصدر الإجابة:");
t("ناشر بلا مصدر تاني: محتجز مش داخل", () => {
  const r = judge({ ...complete, answer_source: "publisher_solve" }, { ...ok, corroboration: 0 });
  assert.equal(r.verdict, "flag");
  assert.ok(r.codes.includes("publisher_uncorroborated"));
});
t("ناشر بمصدر تاني موافق: داخل", () => {
  assert.equal(judge({ ...complete, answer_source: "publisher_solve" }, { ...ok, corroboration: 1 }).verdict, "accept");
});
t("مفتاح رسمي: داخل على المفتاح", () => {
  assert.equal(judge({ ...complete, answer_source: "official_key" }, { ...ok, corroboration: 0 }).verdict, "accept");
});

console.log("استقلال المصدر:");
const pub = (over) => ({ ...complete, answer_source: "publisher_solve", ...over });
t("نفس المستند في صفحتين: مش مصدرين", () => {
  const a = pub({ source_id: "sal/fiqh-2026", source_ref: "ص 2" });
  const b = pub({ source_id: "sal/fiqh-2026", source_ref: "ص 9", zone: "الجيزة" });
  assert.equal(corroborate(a, [a, b]), 0);
});
t("مستندان مختلفان لنفس الناشر: مصدر تاني (نص تصديق)", () => {
  const a = pub({ source_id: "sal/fiqh-2026" });
  const b = pub({ source_id: "sal/fiqh-2025", zone: "الجيزة" });
  assert.equal(corroborate(a, [a, b]), 0);
  const c = pub({ source_id: "sal/fiqh-2024", zone: "أسيوط" });
  assert.equal(corroborate(a, [a, b, c]), 1);
});
t("مفتاح رسمي بيصدّق كامل", () => {
  const a = pub({ source_id: "sal/fiqh-2026" });
  const b = { ...complete, source_id: "azhar/2026/fiqh", answer_source: "official_key" };
  assert.equal(corroborate(a, [a, b]), 1);
});
t("تصديق من مستند تاني بيخرج الصف من الحجز", () => {
  const a = pub({ source_id: "sal/fiqh-2026" });
  const b = { ...complete, source_id: "azhar/2026/fiqh", answer_source: "official_key" };
  assert.equal(judge(a, { ...ok, corroboration: corroborate(a, [a, b]) }).verdict, "accept");
});

console.log("مطابقة المفتاح بالخيارات:");
t("مفتاح مختصر (جزء من خيار واحد): داخل ومتسجل مختصر", () => {
  const r = judge({ ...complete, answer: "لا عدة" }, ok);
  assert.equal(r.verdict, "accept");
  assert.equal(r.resolved.how, "shortened");
});
t("جواب بيحتوي خيار واحد: داخل ومتسجل مختصر", () => {
  const r = judge({ ...complete, answer: "لا عدة عليها أصلًا" }, ok);
  assert.equal(r.verdict, "accept");
  assert.equal(r.resolved.how, "shortened");
});
t("مفتاح معاد صياغته بترتيب مختلف (تشابه ٧٠٪): معلَّم مختصر", () => {
  const r = judge({ ...complete, options: ["دية القتل شبه العمد", "لا عدة عليها", "أربعة أشهر"], answer: "شبه العمد دية" }, ok);
  assert.equal(r.verdict, "flag");
  assert.ok(r.codes.includes("key_shortened"), r.codes.join(","));
});
t("مفتاح نصه مختلف خالص: معلَّم مفتاح غامض", () => {
  const r = judge({ ...complete, answer: "لا عدة على المطلقة" }, ok);
  assert.equal(r.verdict, "flag");
  assert.ok(r.codes.includes("key_no_match"), r.codes.join(","));
});
t("حرف بدل نص الخيار: مفتاح مالوش مقابل", () => {
  const r = judge({ ...complete, answer: "ب" }, ok);
  assert.ok(r.codes.includes("key_no_match"), r.codes.join(","));
});
t("مفتاح بيطابق أكتر من خيار: معلَّم غامض", () => {
  const r = judge({ ...complete, options: ["ثلاثة أشهر", "أشهر كاملة", "أربعة"], answer: "أشهر" }, ok);
  assert.equal(r.verdict, "flag");
  assert.ok(r.codes.includes("key_ambiguous"), r.codes.join(","));
});

t("مفتاح فيه غلطة مطبعية («العدة عليها» بدل «لا عدة عليها»): يتقارن ويتسجل مختصر", () => {
  const r = judge({ ...complete, options: ["ثلاثة أشهر", "لا عدة عليها", "أربعة أشهر وعشرًا"], answer: "العدة عليها" }, ok);
  assert.equal(r.verdict, "accept", r.codes.join(","));
  assert.equal(r.resolved.how, "shortened");
  assert.equal(r.resolved.index, 1);
});
t("فرق حركة آخر («عشرًا» و«عشره»): يتقارن", () => {
  const r = judge({ ...complete, options: ["ثالثة قروء", "أربعة أشهر وعشرًا", "ثالثة شهور"], answer: "أربعة أشهر وعشره" }, ok);
  assert.ok(!r.codes.includes("key_no_match"), r.codes.join(","));
});

console.log("الباب:");
t("صورة مش موجودة: مرفوض", () => {
  assert.equal(judge(complete, { imageExists: () => false }).verdict, "reject");
});
t("خيار واحد: مرفوض", () => {
  assert.equal(judge({ ...complete, options: ["لا عدة عليها"] }, ok).verdict, "reject");
});
t("قيمة مش مسموحة في subject: مرفوض", () => {
  assert.equal(judge({ ...complete, subject: "fiqh" }, ok).verdict, "reject");
});
t("درجة بره المدى: بتتشال بملاحظة مش بترمي الصف", () => {
  const r = judge({ ...complete, marks: 40 }, ok);
  assert.equal(r.verdict, "accept", r.codes.join(","));
  assert.ok(r.notes.some((n) => n.includes("الدرجة")));
});
t("حرف جزء غير مقروء («؟»): معلَّم", () => {
  const r = judge({ ...complete, part_letter: "؟" }, ok);
  assert.equal(r.verdict, "flag");
  assert.ok(r.codes.includes("unreadable_part"));
});
t("رقم بند بيغطي أكتر من بند: معلَّم", () => {
  const r = judge({ ...complete, branch_no: "1;2;3" }, ok);
  assert.equal(r.verdict, "flag");
  assert.ok(r.codes.includes("multi_branch"));
});
t("صح/خطأ بلا حكم: معلَّم", () => {
  const r = judge({ ...complete, type: "truefalse", options: [], answer: "" }, ok);
  assert.ok(r.codes.includes("missing_verdict"), r.codes.join(","));
});
t("بند مقالي بلا إجابة: داخل بملاحظة", () => {
  const r = judge({ ...complete, type: "essay", options: [], answer: "" }, ok);
  assert.equal(r.verdict, "accept", r.codes.join(","));
  assert.ok(r.notes.length > 0);
});
t("نص اختيار من متعدد قصير: داخل بملاحظة", () => {
  const r = judge({ ...complete, stem: "أركان الرضاع" }, ok);
  assert.equal(r.verdict, "accept");
  assert.ok(r.notes.some((n) => n.includes("قصير")));
});
t("نص صح/خطأ قصير: معلَّم", () => {
  const r = judge({ ...complete, type: "truefalse", options: [], answer: "صحيحة", stem: "الرضاع" }, ok);
  assert.ok(r.codes.includes("short_stem"), r.codes.join(","));
});

console.log(`\n${pass} نجح · ${fail} فشل`);
process.exit(fail ? 1 : 0);
