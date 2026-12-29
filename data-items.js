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
  });
  return out;
})();

window.itemCode = function (quizId, idx) { return quizId + ":q" + (idx + 1); };
