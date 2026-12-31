/* مخزن الأسئلة — كود ثابت لكل سؤال يبقى صالحًا بعد أي تحديث.
   الكود: <معرف الاختبار>:q<رقم السؤال>  مثال: fiqh:q3
   كل سؤال يحمل مصدره (اسم الكتاب أو الملزمة + الصفحة) ونوعه وصيغته. */
window.ITEMS = (function () {
  var out = {};
  var Q = window.QUIZZES || {};
  Object.keys(Q).forEach(function (qid) {
    var quiz = Q[qid];
    (quiz.questions || []).forEach(function (item, i) {
      var code = qid + ":q" + (i + 1);
      out[code] = {
        code: code,
        subjectId: quiz.subjectId,
        quizId: qid,
        idx: i,
        type: item.type || "mcq",
        ev: item.ev || null,
        format: item.format || "تعريف",
        text: item.q,
        options: item.options || null,
        answer: item.answer != null ? item.answer : null,
        model: item.model || null,
        rubric: item.rubric || null,
        explain: item.explain || "",
        page: item.page || "",
        source: item.source || quiz.source || ""
      };
    });
    /* المقالي: البنود اللي data-normalize نقلها لمصفوفة essays (بلا خيارات) بتدخل المخزن
       بكود <quiz>:e<رقم> عشان جلسة «تدريب مقالي» تلاقيها وتقدر تعرض النموذج والروبريك. */
    (quiz.essays || []).forEach(function (item, i) {
      var ecode = qid + ":e" + (i + 1);
      out[ecode] = {
        code: ecode,
        subjectId: quiz.subjectId,
        quizId: qid,
        idx: i,
        type: "essay",
        ev: item.ev || null,
        format: item.format || "مقالي",
        text: item.q,
        options: null,
        answer: null,
        model: item.model || null,
        rubric: item.rubric || null,
        explain: item.explain || "",
        page: item.page || "",
        source: item.source || quiz.source || ""
      };
    });
  });
  return out;
})();

window.itemCode = function (quizId, idx) { return quizId + ":q" + (idx + 1); };
