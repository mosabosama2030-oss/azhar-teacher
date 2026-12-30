/* تمييز الأسئلة المكررة حرفيًا: تبقى بأكوادها حتى لا تتغير أكواد غيرها،
   لكنها لا تدخل جلسات التدريب ولا الاختبار التجريبي. */
(function () {
  var Q = window.QUIZZES || {};
  function mark(sid, n) {
    var bank = Q[sid];
    if (!bank || !bank.questions || !bank.questions[n]) return;
    bank.questions[n].dup = true;
  }
  /* النسخة الثانية من سؤال مكرر (الأولى تبقى) */
  mark("fiqh", 18);    /* fiqh:q19 مكرر مع fiqh:q9 */
  mark("osoul2", 18);  /* osoul2:q19 مكرر مع osoul2:q1 */
})();
