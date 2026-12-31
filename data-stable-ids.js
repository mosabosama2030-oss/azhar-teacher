/* أكواد ثابتة للسؤال — الكود بيتحسب من نص السؤال ومادته، مش من ترتيبه.
   السبب: الترتيب بيتغير مع كل تقسيم بنك أو حذف مكرر، والكود القديم fiqh:q19
   كان معناه إن إصلاح محتوى بيحرّك تقدّم الطالبة لسؤال تاني من غير ما حد ياخد باله.
   الملف صغير ومستقل لأن app.js أكبر من حد محرر الويب على GitHub.
   يتحمّل بعد data-normalize.js (لأن normalize بيعيد بناء الأسئلة) وقبل app.js. */
(function () {
  "use strict";

  /* FNV-1a 32 بت، مكتوب بالإيد: مفيش مكتبات في التطبيق */
  function hash32(s) {
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = (h + (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24)) >>> 0;
    }
    return ("0000000" + h.toString(16)).slice(-8);
  }

  /* تطبيع خفيف للنص: تشكيل وألف/dtال ونقط مش مؤثرة، ومسافات */
  function normStem(s) {
    return String(s == null ? "" : s)
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
      .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
      .replace(/\u0649/g, "\u064A")
      .replace(/\u0629/g, "\u0647")
      .replace(/\s+/g, " ")
      .trim();
  }

  function codeFor(subjectId, stem) {
    return "q-" + (subjectId || "x") + "-" + hash32((subjectId || "x") + "\u0000" + normStem(stem));
  }

  /* الكود الثابت لسؤال بموضعه الحالي */
  window.stableCode = function (quizId, idx) {
    var Q = window.QUIZZES || {}, quiz = Q[quizId];
    var item = quiz && (quiz.questions || [])[idx];
    if (!item) return null;
    /* كود مثبّت صريح على السؤال: يُفضَّل على الهاش المحسوب من النص، فأي تصحيح
       نصي بعد كده ما يضيّعش تقدّم الطالبة على السؤال. */
    if (item.stableCode) return item.stableCode;
    return codeFor(quiz.subjectId || quizId, item.q);
  };

  /* itemCode هو اللي app.js بينده عليه وقت تسجيل المحاولة */
  window.itemCode = function (quizId, idx) {
    return window.stableCode(quizId, idx) || (quizId + ":q" + (idx + 1));
  };

  /* الترحيل: البلوب القديم كان مفهرس بالترتيب. بنحوّل كل مفتاح قديم للكود الثابت
     بالسؤال اللي واقف في نفس الموضع دلوقتي، وبنسيب المفتاح القديم زي ما هو لو
     الموضع مش موجود — بلوب مقروء دايمًا ولا يتكسرش. */
  var STORE_KEY = "azhar-teacher-v1";
  function migrate() {
    var raw;
    try { raw = localStorage.getItem(STORE_KEY); } catch (e) { return { ok: false, reason: "no storage" }; }
    if (!raw) return { ok: true, migrated: 0, note: "empty" };
    var d;
    try { d = JSON.parse(raw); } catch (e) { return { ok: false, reason: "unreadable" }; }
    var p = d && d.progress;
    if (!p) return { ok: true, migrated: 0, note: "no progress" };
    var moved = 0, kept = 0;

    /* qstats: { "fiqh:q19": {...} } -> { "q-fiqh-1a2b3c4d": {...} } */
    var qs = p.qstats || {}, next = {};
    Object.keys(qs).forEach(function (k) {
      if (/^q-[a-z0-9]+-[0-9a-f]{8}$/.test(k)) { next[k] = qs[k]; return; }   /* ثابت بالفعل */
      var m = /^(.+):q(\d+)$/.exec(k);
      var code = m ? window.stableCode(m[1], parseInt(m[2], 10) - 1) : null;
      if (code) { next[code] = qs[k]; moved++; } else { next[k] = qs[k]; kept++; }
    });
    p.qstats = next;

    /* سجل المحاولات: كل rec.code */
    var log = d.log || [];
    log.forEach(function (rec) {
      if (!rec || typeof rec.code !== "string") return;
      if (/^q-[a-z0-9]+-[0-9a-f]{8}$/.test(rec.code)) return;
      var m = /^(.+):q(\d+)$/.exec(rec.code);
      var code = m ? window.stableCode(m[1], parseInt(m[2], 10) - 1) : null;
      if (code) { rec.code = code; rec.codeFrom = "index"; }
    });

    d.schema = Math.max(d.schema || 1, 2);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch (e) { return { ok: false, reason: "write failed" }; }
    return { ok: true, migrated: moved, kept: kept, schema: d.schema };
  }

  window.AZHAR_PROGRESS_MIGRATION = migrate();
})();
