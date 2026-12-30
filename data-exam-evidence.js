/* data-exam-evidence.js — يحسب «ظهر في X سؤال» للدروس اللي الفهرس سايبها من غير أرقام.
   المصدر: صفحات الأسئلة الحقيقية في البنوك (كل سؤال عنده حقل page).
   القاعدة: كل سؤال يتنسب لدرس واحد بس — الدرس اللي صفحة بدايته أقرب صفحة قبل صفحة السؤال.
   الدروس اللي عندها examEvidence محسوب من تحليل الأوراق ما بتتلمسش.
   البنك مش ورقة امتحان، فالسطر بيقول «ظهر في X سؤال» بس، من غير «٠ ورقة». */
(function () {
  "use strict";

  function toAscii(s) {
    return String(s == null ? "" : s).replace(/[٠-٩]/g, function (d) {
      return String("٠١٢٣٤٥٦٧٨٩".indexOf(d));
    });
  }
  function firstPage(v) {
    var m = toAscii(v).match(/\d+/);
    return m ? +m[0] : null;
  }

  function build() {
    var O = window.OUTLINE || {};
    var Q = window.QUIZZES || {};
    var injected = 0;

    Object.keys(O).forEach(function (sid) {
      var subj = O[sid];
      if (!subj || !Array.isArray(subj.units)) return;
      var qs = (Q[sid] && Q[sid].questions) || [];
      if (!qs.length) return;

      var flat = [];
      subj.units.forEach(function (u) {
        (u.lessons || []).forEach(function (l) {
          var p = firstPage(l.page);
          if (p != null) flat.push({ l: l, p: p });
        });
      });
      if (!flat.length) return;
      flat.sort(function (a, b) { return a.p - b.p; });

      var counts = {};
      qs.forEach(function (q) {
        var qp = firstPage(q.page);
        if (qp == null) return;
        var idx = 0;
        for (var i = 0; i < flat.length; i++) {
          if (flat[i].p <= qp) idx = i; else break;
        }
        counts[idx] = (counts[idx] || 0) + 1;
      });

      flat.forEach(function (c, i) {
        var l = c.l;
        var n = counts[i] || 0;
        if (!n) return;
        if (l.examEvidence && (l.examEvidence.questions || l.examEvidence.papers)) return;
        l.examEvidence = { questions: n, papers: 0, years: "", source: "بنك الأسئلة" };
        injected++;
      });
    });

    window.AZHAR_EXAM_EVIDENCE = { injected: injected };
    stripZeroPapers();
  }

  /* التطبيق بيكتب «ظهر في ٦٠ سؤال في ٠ ورقة» لأن مفيش ورقة امتحان للبنك.
     بنشيل «في ٠ ورقة» من النص المعروض، في أي مكان وفي أي إعادة رسم. */
  var ZERO = / في ٠ ورقة/g;
  function clean(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) {
      if (n.nodeValue && n.nodeValue.indexOf(" في ٠ ورقة") >= 0) {
        n.nodeValue = n.nodeValue.replace(ZERO, "");
      }
    }
  }
  function stripZeroPapers() {
    var obs = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        if (m.target) clean(m.target.nodeType === 1 ? m.target : m.target.parentNode);
      });
    });
    ["view", "focus-body"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      clean(el);
      obs.observe(el, { childList: true, subtree: true, characterData: true });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
