/* export/bidi.js — تقسيم النص إلى مقاطع عربية ولاتينية عشان الترتيب المختلط يطلع صح
   (زي «1448هـ / 2026-2027م» أو «SO2 وNO»). يُستخدم في DOCX وفي HTML بنفس القاعدة. */
"use strict";

var RE = /([A-Za-z][A-Za-z0-9\-_./:%+#&@]*|[0-9][0-9\-_./:%,]*[0-9A-Za-z]*)/g;

function segments(text) {
  var s = String(text == null ? "" : text);
  var out = [], last = 0, m;
  RE.lastIndex = 0;
  while ((m = RE.exec(s))) {
    if (m.index > last) out.push({ text: s.slice(last, m.index), ltr: false });
    out.push({ text: m[0], ltr: true });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ text: s.slice(last), ltr: false });
  if (!out.length) out.push({ text: s, ltr: false });
  return out;
}

module.exports = { segments: segments };
