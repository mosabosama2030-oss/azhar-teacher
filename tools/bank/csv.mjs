/* قارئ CSV للبنك: نسخة مستقلة من parseCsv اللي كانت في tools/gen/corpus.mjs.
   السبب: البنك لازم يشتغل لوحده من غير ما يستورد كود المولّد — الفرع اللي
   ما بيقدرش يشغّل كوده بنفسه أسوأ من مفيش فرع. المنطق منقول حرفيًا، مش معدّل. */

export function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; } else q = false;
      } else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const head = rows.shift().map((h) => h.replace(/^\uFEFF/, "").trim());
  return rows
    .filter((r) => r.length === head.length && r.some((x) => x.trim()))
    .map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}
