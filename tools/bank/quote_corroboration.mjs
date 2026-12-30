/* تصديق من الكتاب: مراجع فتح الكتاب وأكّد الجملة اللي بتنص الحكم.
   ده نوع تصديق لوحده — مش بيتحسب جوّه عدّاد الناشر، عشان اللي بيراجع
   بعد كده يفرّق بين «ناشر تاني وافق» و«مراجع قرأ الكتاب».
   الملف ده مش موصول بـgate.mjs ومحدش بيستورده: الحكم لسه عند صاحب المنتج. */

/* confirmed: [{ paper_id, q, part, branch, source_id, page, quote, reader }] */
export function quoteCorroboration(row, confirmed) {
  if (!Array.isArray(confirmed) || !confirmed.length) return null;
  const k = (r) => [r.paper_id, r.q ?? r.q_marker, r.part ?? r.part_letter, r.branch ?? r.branch_no].join("|");
  const hit = confirmed.find((c) => k(c) === k(row) && String(c.quote || "").trim());
  if (!hit) return null;
  return {
    kind: "reader_confirmed_book",
    source_id: hit.source_id || "",
    page: hit.page || "",
    quote: hit.quote,
    reader: hit.reader || "",
    counts_as_independent_source: true,
  };
}

/* الشكل اللي gate.judge محتاجه لما يتقرر: تصديق الكتاب بيتسجّل كـcorroboration
   بجانب عدّاد الناشر، والصف بيشيل مصدره واقتباسه وصفحته. */
export function corroborationFor(row, allRows, confirmed) {
  const q = quoteCorroboration(row, confirmed);
  return { publisher: 0, reader_book: q ? 1 : 0, evidence: q };
}
