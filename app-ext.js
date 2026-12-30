/* واجهات إضافية: التوقع، السجل، التقدم، كيف يعمل، والمساعد. تعمل على نفس حالة app.js عبر window.APP. */
(function () {
  "use strict";
  var A = window.APP;
  var view = document.getElementById("view");
  var state = A.state, esc = A.esc, shortName = A.shortName, fmtDate = A.fmtDate, subj = A.subj,
    header = A.header, bind = A.bind, mmss = A.mmss, minutes = A.minutes, paperMinutes = A.paperMinutes,
    exportLog = A.exportLog, save = A.save, engCfg = A.engCfg, activeExams = A.activeExams,
    srcAllowed = A.srcAllowed, srcTypeOf = A.srcTypeOf,
    logStats = A.logStats, recordAttempt = A.recordAttempt, startSession = A.startSession, buildPlan = A.buildPlan;

  /* ---------- طبقة التوقع: قائمة مستقلة عن بنك التدريب ---------- */
  var PRED_TIER = {
    model: { label: "عالي", cls: "ok", why: "سؤال من نموذج الامتحان الرسمي بالكتاب مع إجابته النموذجية" },
    rule: { label: "متوسط", cls: "warn", why: "قاعدة منصوصة في الكتاب المقرر؛ صياغة السؤال قد تختلف" },
    exercise: { label: "متوسط", cls: "warn", why: "من تدريبات الكتاب المقرر" },
    text: { label: "منخفض", cls: "muted", why: "معلومة من نص الدرس أو من كتاب الوزارة؛ احتمال ورودها أقل" }
  };

  function predEvidence(it) {
    var b = QUIZZES[it.quizId] || {};
    if (PRED_TIER[it.ev]) return it.ev;
    if (PRED_TIER[b.evidence]) return b.evidence;
    return "text";
  }

  function predItems(sid) {
    var order = { model: 0, rule: 1, exercise: 2, text: 3 }, out = [];
    if (!srcAllowed(sid)) return out;
    Object.keys(window.ITEMS || {}).forEach(function (c) {
      var it = ITEMS[c];
      if (it.subjectId === sid && !it.dup) out.push(it);
    });
    out.sort(function (a, b) {
      var ea = order[predEvidence(a)], eb = order[predEvidence(b)];
      if (ea !== eb) return ea - eb;
      return a.code < b.code ? -1 : (a.code > b.code ? 1 : 0);
    });
    return out;
  }

  function viewPredict() {
    header("predict", "المتوقع في الامتحان");
    var papers = activeExams().slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var h = '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">' +
      'قائمة مستقلة عن بنك التدريب: كل سؤال هنا له مصدر رسمي وإجابة صحيحة، والدرجة تعبّر عن قوة الدليل لا عن اليقين. ' +
      'لا يُستخدم سؤال منخفض الثقة في حساب مستواك في التدريب التكيفي.</p></div>';
    h += '<div class="grid auto">';
    papers.forEach(function (e) {
      var list = predItems(e.subjectId), t = { model: 0, rule: 0, exercise: 0, text: 0 };
      list.forEach(function (it) { t[predEvidence(it)]++; });
      h += '<div class="subj-card" data-route-go="predict:' + e.subjectId + '">' +
        '<div class="subj-name">' + esc(shortName(e.subjectId)) + '</div>' +
        '<div class="subj-meta">' + e.weekday + ' ' + fmtDate(e.date) + '</div>' +
        (list.length
          ? '<div class="subj-meta">' + list.length + ' سؤالًا موثقًا</div>' +
            '<span class="badge ok">عالي ' + t.model + '</span> <span class="badge warn">متوسط ' + (t.rule + t.exercise) + '</span> <span class="badge muted">منخفض ' + t.text + '</span>'
          : '<span class="badge muted">لا يوجد مصدر منشور كافٍ</span>') +
        '</div>';
    });
    h += '</div>';
    view.innerHTML = h;
    bind();
  }

  function viewPredictPaper(sid) {
    var list = predItems(sid), e = EXAMS.filter(function (x) { return x.subjectId === sid; })[0];
    header("predict", "المتوقع — " + shortName(sid));
    var h = '<button class="ghost-btn dark" data-route-go="predict" style="margin-bottom:16px">← رجوع</button>';
    h += '<div class="card"><h2 style="margin:0 0 8px;font-size:20px">' + esc(shortName(sid)) + '</h2>' +
      '<p class="hint" style="margin:0">' + (e ? "الامتحان: " + e.weekday + " " + fmtDate(e.date) + " · " : "") +
      'المتوقع المتاح: ' + list.length + ' سؤالًا موثقًا.</p>';
    if (!list.length) {
      h += '<p class="hint" style="margin:10px 0 0">لا يوجد مصدر منشور كافٍ للتنبؤ بهذه الورقة، فلا نضع فيها تخمينًا. ' +
        (srcTypeOf(sid) === "ministry" ? 'المحتوى المتاح من منهج الوزارة لم يُستخرج بالكامل بعد.' : 'الورقة شفهية أو لا كتاب رسمي منشور لها.') + '</p>';
    } else if (list.length < 40) {
      h += '<p class="hint" style="margin:10px 0 0">البنك الموثق لهذه الورقة أقل من ٤٠ سؤالًا؛ نعرض كل ما له مصدر صحيح بدلًا من ملء القائمة بتخمين. ' +
        'القائمة تكبر تلقائيًا مع تعميق بنك الأسئلة.</p>';
    }
    h += '</div>';
    if (list.length) {
      h += '<div class="card">';
      list.slice(0, 60).forEach(function (it, i) {
        var t = PRED_TIER[predEvidence(it)];
        h += '<div style="padding:12px 0;border-bottom:1px solid rgba(0,0,0,.07)">' +
          '<div style="display:flex;gap:10px;align-items:flex-start">' +
          '<span class="badge ' + t.cls + '" style="flex:0 0 auto">' + t.label + '</span>' +
          '<div style="flex:1"><strong style="line-height:1.9">' + (i + 1) + '. ' + esc(it.text) + '</strong>' +
          '<p class="hint" style="margin:6px 0 0">' + esc(t.why) + '</p>' +
          (it.options ? '<p class="hint" style="margin:4px 0 0">الإجابة: ' + esc(it.options[it.answer]) + '</p>'
            : '<p class="hint" style="margin:4px 0 0">إجابة مقالية بنموذج — راجعها في التدريب المقالي.</p>') +
          '<p class="hint" style="margin:4px 0 0;opacity:.75">' + esc(it.source) + ' — ' + esc(it.page) + '</p>' +
          '</div></div></div>';
      });
      h += '</div>';
    }
    view.innerHTML = h;
    bind();
  }

  function viewHow() {
    header("how", "كيف يعمل");
    var h = '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">شرح بالعربية لما يفعله التطبيق فعلًا، وبجانب كل شرح الرقم الذي يستخدمه الآن.</p></div>';
    var cfg = engCfg();
    var blocks = [
      { t: "اختيار الأسئلة", d: "لكل سؤال في المادة درجة: نسبة الخطأ فيه، وكم مضى على آخر مرة، وضعف المادة، وعقوبة إن كان قريب العهد. الأعلى درجة يُختار أولًا، فلا تكرار ولا ترتيب ثابت.", v: "عقوبة التكرار القريب: " + cfg.recentPenaltyHours + " ساعة" },
      { t: "المراجعة المتباعدة", d: "السؤال الذي أخطأت فيه يعود في اليوم التالي، والذي أجبت عنه صحيحًا يتأخر عوده. الفواصل: " + (cfg.intervals || []).join(" / ") + " يومًا.", v: "أول فاصل: " + (cfg.intervals ? cfg.intervals[0] : 1) + " يوم" },
      { t: "توزيع الوقت", d: "زمن كل ورقة من الجدول المعتمد، وزمن السؤال = زمن الورقة ÷ عدد الأسئلة. الساعة تتحول إلى تحذير عند تجاوز زمن السؤال، وإلى أحمر عند تجاوز زمن الورقة.", v: "حد التحذير: " + cfg.overFactor + " × زمن السؤال" },
      { t: "الأوزان", d: "الخطة توزّع الجلسات بحسب وزن كل مادة، والمادة الضعيفة تزيد أولويتها. يمكن تغيير كل وزن من صفحة الإعدادات.", v: "عدد المواد: " + SUBJECTS.length },
      { t: "التصحيح", d: "اختيار من متعدد يُصحح تلقائيًا. كل إجابة تُسجل بكود السؤال ومصدره والزمن، فتظهر في السجل وتؤثر في الجلسة التالية.", v: "أسئلة مسجلة: " + Object.keys(window.ITEMS || {}).length },
      { t: "التكيف", d: "نتيجة كل جلسة تغيّر ترتيب الأسئلة في الجلسة التالية، وأضعف النقاط تُعرض في نهاية كل جلسة.", v: "طول جلسة التدريب: " + cfg.practiceCount + " سؤال" }
    ];
    blocks.forEach(function (b) {
      h += '<div class="card" style="margin-bottom:12px"><h3 style="margin:0 0 8px;font-size:17px">' + esc(b.t) + '</h3>' +
        '<p style="margin:0 0 8px;line-height:1.9">' + esc(b.d) + '</p>' +
        '<span class="badge muted">' + esc(b.v) + '</span></div>';
    });
    view.innerHTML = h;
    bind();
  }

  function viewLog() {
    header("log", "السجل والتحليلات");
    var st = logStats(), rows = (state.log || []).slice().reverse();
    var sortKey = state.logSort || "recent";
    if (sortKey === "subject") rows.sort(function (a, b) { return a.subjectId < b.subjectId ? -1 : 1; });
    if (sortKey === "wrong") rows.sort(function (a, b) { return (a.correct ? 1 : 0) - (b.correct ? 1 : 0); });
    var h = '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">كل إجابة تُسجَّل بكود السؤال ومصدره والزمن والنتيجة. السجل محفوظ على الجهاز، ويُصدَّر ملفًا في أي وقت.</p></div>';
    h += '<div class="grid two"><div class="card"><div class="stat"><span class="v">' + st.total + '</span><span class="k">إجابة مسجلة</span></div></div>' +
      '<div class="card"><div class="stat"><span class="v">' + (st.total ? Math.round(st.right / st.total * 100) : 0) + '%</span><span class="k">دقة كلية</span></div></div></div>';
    h += '<h2 class="section">بالمادة</h2><div class="card"><table class="tbl"><thead><tr><th>المادة</th><th>محاولات</th><th>صحيحة</th><th>دقة</th><th>متوسط الزمن</th></tr></thead><tbody>';
    Object.keys(st.bySub).forEach(function (sid) {
      var s = st.bySub[sid];
      h += '<tr><td>' + esc(shortName(sid)) + '</td><td>' + s.n + '</td><td>' + s.ok + '</td><td>' + Math.round(s.ok / s.n * 100) + '%</td><td>' + mmss(s.secs / s.n) + '</td></tr>';
    });
    if (!Object.keys(st.bySub).length) h += '<tr><td colspan="5" class="hint">لا يوجد سجل بعد.</td></tr>';
    h += '</tbody></table></div>';
    h += '<h2 class="section">آخر الإجابات</h2>' +
      '<div class="card tight" style="margin-bottom:10px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">' +
      '<button class="ghost-btn dark" data-logsort="recent">الأحدث</button>' +
      '<button class="ghost-btn dark" data-logsort="subject">بالمادة</button>' +
      '<button class="ghost-btn dark" data-logsort="wrong">الأخطاء أولًا</button>' +
      '<button class="primary-btn" data-logexport="1">تصدير السجل</button></div>';
    h += '<div class="card"><table class="tbl"><thead><tr><th>التاريخ</th><th>المادة</th><th>السؤال</th><th>النتيجة</th><th>الزمن</th><th>المصدر</th></tr></thead><tbody>';
    rows.slice(0, 40).forEach(function (r) {
      var it = (window.ITEMS || {})[r.code];
      var when = r.at ? new Date(r.at) : null;
      var ds = when ? (when.getDate() + "/" + (when.getMonth() + 1) + " " + (when.getHours() < 10 ? "0" : "") + when.getHours() + ":" + (when.getMinutes() < 10 ? "0" : "") + when.getMinutes()) : "";
      h += '<tr><td class="hint">' + ds + '</td><td>' + esc(shortName(r.subjectId)) + '</td>' +
        '<td>' + esc(it ? it.text.slice(0, 60) : String(r.text || r.code).slice(0, 60)) + '</td>' +
        '<td>' + (r.correct ? "✔" : "✘") + '</td><td>' + mmss(r.secs || 0) + '</td>' +
        '<td class="hint">' + esc(it ? (it.source + " — " + it.page) : (r.source ? (r.source + (r.page ? " — " + r.page : "")) : "")) + '</td></tr>';
    });
    if (!rows.length) h += '<tr><td colspan="6" class="hint">لا يوجد سجل بعد. ابدأ اختبارًا ليظهر هنا.</td></tr>';
    h += '</tbody></table></div>';
    view.innerHTML = h;
    bind();
    var eshow = view.querySelector("[data-essayshow]");
    if (eshow) eshow.addEventListener("click", function () {
      var ss = state.session, it = ITEMS[ss.queue[ss.idx]];
      var txt = (document.getElementById("essaybox") || {}).value || "";
      var total = (it.rubric || []).reduce(function (n, r) { return n + r.mark; }, 0);
      ss.times[ss.idx] = Math.round((Date.now() - (ss.qStart || Date.now())) / 1000);
      ss.answers.push({ i: ss.idx, written: txt, rub: {}, mark: 0, total: total, correct: false });
      render();
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-rub]"), function (cb) {
      cb.addEventListener("change", function () {
        var ss = state.session, a = ss.answers[ss.idx], it = ITEMS[ss.queue[ss.idx]];
        a.rub = a.rub || {};
        a.rub[cb.getAttribute("data-rub")] = cb.checked;
        var mark = 0;
        (it.rubric || []).forEach(function (r, ri) { if (a.rub[ri]) mark += r.mark; });
        a.mark = mark;
        a.correct = a.total ? (mark / a.total) >= 0.5 : false;
        render();
      });
    });
    var esave = view.querySelector("[data-essaysave]");
    if (esave) esave.addEventListener("click", function () {
      var ss = state.session, a = ss.answers[ss.idx], it = ITEMS[ss.queue[ss.idx]];
      recordAttempt({ code: it.code, subjectId: it.subjectId, chosen: null, correct: a.correct,
        secs: ss.times[ss.idx], mode: ss.mode, type: "essay", mark: a.mark, total: a.total });
      ss.idx++; ss.qStart = Date.now();
      if (ss.idx >= ss.queue.length) ss.done = true;
      render();
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-sopt]"), function (b) {
      b.addEventListener("click", function () {
        var ss = state.session; if (!ss) return;
        if (ss.answers.length > ss.idx) return;
        var it = ITEMS[ss.queue[ss.idx]], i = +b.getAttribute("data-sopt");
        ss.times[ss.idx] = Math.round((Date.now() - (ss.qStart || Date.now())) / 1000);
        ss.answers.push({ i: ss.idx, chosen: i, correct: i === it.answer });
        recordAttempt({ code: it.code, subjectId: it.subjectId, chosen: i, correct: i === it.answer, secs: ss.times[ss.idx], mode: ss.mode });
        render();
      });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-snext]"), function (b) {
      b.addEventListener("click", function () {
        var ss = state.session; if (!ss) return;
        ss.idx++; ss.qStart = Date.now();
        if (ss.idx >= ss.queue.length) { ss.done = true; }
        render();
      });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-again]"), function (b) {
      b.addEventListener("click", function () { startSession(b.getAttribute("data-again"), b.getAttribute("data-mode")); });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-logsort]"), function (b) {
      b.addEventListener("click", function () { state.logSort = b.getAttribute("data-logsort"); render(); });
    });
    var ex = view.querySelector("[data-logexport]");
    if (ex) ex.addEventListener("click", exportLog);
  }

  function viewWeekReport() {
    header("settings", "تقرير الأسبوع");
    var h = '<button class="ghost-btn dark" data-route-go="settings" style="margin-bottom:16px">← رجوع للإعدادات</button><div id="wr-root"></div>';
    view.innerHTML = h;
    bind();
    var root = document.getElementById("wr-root");
    if (window.AZHAR_REPORT_WEEK) window.AZHAR_REPORT_WEEK.render(root);
    else root.innerHTML = '<p class="hint">لسه مفيش بيانات.</p>';
  }

  function viewProgress() {
    header("progress", "التقدم");
    var report = null;
    try {
      if (window.AzhariAnalytics && window.AZHAR_LOG) {
        report = window.AzhariAnalytics.analyze({
          answers: window.AZHAR_LOG.answers(),
          sessions: window.AZHAR_LOG.sessions(),
          subjects: (window.SUBJECTS || []).map(function (s) { return { id: s.id, name: s.name }; }),
          exams: (window.EXAMS || []).map(function (e) { return { subjectId: e.subjectId, date: e.date }; }),
          now: new Date().toISOString()
        });
      }
    } catch (e) { report = null; }

    var h = "";
    if (!report || !report.tubes || !report.tubes.length) {
      h += '<div class="card" style="text-align:center;padding:36px 18px"><p style="margin:0;font-weight:700">لسه مفيش بيانات كفاية</p>' +
        '<p class="hint" style="margin:8px 0 0">أول ما تحلي ٥ أسئلة على الأقل في مادة، هتظهر هنا نسبتها وأنبوبها.</p></div>';
      view.innerHTML = h; bind(); return;
    }

    /* الأنابيب: كل مادة بأنبوبها الممتلئ بنسبتها — الطول هو النسبة، مفيش ألوان تحذير */
    h += '<h2 class="section">بالمواد</h2><div class="card">';
    report.tubes.forEach(function (t) {
      if (!t.shown) {
        h += '<div class="lesson"><span>' + esc(t.name) + '</span><span class="pg">لسه</span></div>';
        return;
      }
      var pctv = Math.max(0, Math.min(100, t.percent));
      h += '<div style="padding:8px 0">' +
        '<div style="display:flex;justify-content:space-between;gap:10px"><span>' + esc(t.name) + '</span>' +
        '<span class="pg">' + esc(t.label || (pctv + "٪")) + ' · ' + t.n + ' سؤال</span></div>' +
        '<div style="height:12px;border-radius:8px;background:rgba(0,0,0,.08);overflow:hidden;margin-top:6px">' +
        '<div style="height:100%;width:' + pctv + '%;border-radius:8px;background:var(--azh-accent, #2f6b4f)"></div></div></div>';
    });
    h += '</div>';

    /* الدقة آخر ٧ وأخر ٣٠ يومًا */
    var s7 = report.series && report.series.last7, s30 = report.series && report.series.last30;
    function spark(series, label) {
      if (!series || !series.length) return '<div class="lesson"><span>' + label + '</span><span class="pg">لسه</span></div>';
      var w = 300, hh = 60, max = 0;
      series.forEach(function (d) { if ((d.answers || 0) > max) max = d.answers; });
      var pts = series.map(function (d, i) {
        var x = series.length === 1 ? w / 2 : (i * w / (series.length - 1));
        var y = hh - (max ? ((d.answers || 0) / max) * (hh - 8) : 0) - 4;
        return x.toFixed(1) + "," + y.toFixed(1);
      }).join(" ");
      var totalN = series.reduce(function (a, d) { return a + (d.answers || 0); }, 0);
      var accs = series.filter(function (d) { return d.accuracy != null; });
      var accAvg = accs.length ? Math.round(accs.reduce(function (a, d) { return a + d.accuracy; }, 0) / accs.length * 100) : null;
      return '<div style="padding:6px 0"><div style="display:flex;justify-content:space-between"><span>' + label + '</span>' +
        '<span class="pg">' + totalN + ' سؤال' + (accAvg == null ? '' : ' · دقة ' + accAvg + '٪') + '</span></div>' +
        '<svg viewBox="0 0 ' + w + ' ' + hh + '" preserveAspectRatio="none" style="width:100%;height:60px">' +
        '<polyline fill="none" stroke="var(--azh-accent, #2f6b4f)" stroke-width="2" points="' + pts + '"></polyline></svg></div>';
    }
    h += '<h2 class="section">آخر ٧ أيام</h2><div class="card">' + spark(s7, "أسئلة في اليوم") + '</div>';
    h += '<h2 class="section">آخر ٣٠ يومًا</h2><div class="card">' + spark(s30, "أسئلة في اليوم") + '</div>';

    /* الترتيب من الأضعف للأقوى — أنبوب قصير مش لون أحمر */
    var ranked = report.tubes.filter(function (t) { return t.shown; }).slice().sort(function (a, b) { return a.percent - b.percent; });
    if (ranked.length) {
      h += '<h2 class="section">من الأضعف للأقوى</h2><div class="card">';
      ranked.forEach(function (t) {
        h += '<div class="lesson"><span>' + esc(t.name) + '</span><span class="pg">' + t.percent + '٪</span></div>';
      });
      h += '</div>';
    }
    view.innerHTML = h;
    bind();
  }



  /* ---------- المساعد: بحث في مادة التطبيق فقط ---------- */

  /* ---------- المساعد: كل الإجابات من مادة التطبيق عبر ASSIST ---------- */
  function viewAssistant() {
    header("assistant", "المساعد");
    var h = '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">' +
      'المساعد بيدور في مادة التطبيق نفسه — الدروس المكتوبة، فهارس المنهج، وبنك الأسئلة — وبيجاوب من اللي موجود بس، بمصدره وصفحته. ' +
      'مفيش موديل لغوي ولا إنترنت: لو السؤال مش في المادة، هيقولك إنه مش موجود بدل ما يخترع.</p></div>';
    h += '<div class="card" style="margin-bottom:16px"><strong style="font-size:16px">مستشارتك</strong>' +
      '<p class="hint" style="margin:6px 0 12px">قرارين بيتبنوا من بياناتك إنتي: دقتك المسجّلة، ومواعيد امتحاناتك، وساعات مذاكرتك ويوم راحتك من الإعدادات. مفيش رقم من عندي.</p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<button class="primary-btn" id="adv-today">أذاكر إيه النهاردة؟</button>' +
      '<button class="ghost-btn dark" id="adv-week">اعمليلي خطة الأسبوع</button></div>' +
      '<div id="adv-out" style="margin-top:14px"></div></div>';
    h += '<div class="card"><div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<input id="ask-input" class="ask" style="flex:1;min-width:240px" placeholder="اسأل عن حاجة في المنهج… مثال: إيه أنواع الإضافة؟" />' +
      '<button class="primary-btn" id="ask-btn">اسأل</button></div>' +
      '<div class="hint" style="margin-top:10px">جرّب: «ليه الإجابة دي صح؟» · «اشرحلي الدرس أبسط» · «فين درس المنادى في المنهج؟»</div>' +
      '<div id="ask-out" style="margin-top:16px"></div></div>';
    view.innerHTML = h;
    bind();
    var inp = document.getElementById("ask-input");
    var go = function () { answer(inp.value); };
    document.getElementById("ask-btn").addEventListener("click", go);
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
    if (state.ask) { inp.value = state.ask; answer(state.ask); }

    var advOut = document.getElementById("adv-out");
    document.getElementById("adv-today").addEventListener("click", function () {
      if (!window.AZHAR_ADVISOR) return;
      var r = window.AZHAR_ADVISOR.today();
      if (r.rows && r.rows.length && window.AZHAR_VOICE) {
        try { window.AZHAR_VOICE.say("a-" + r.rows[0].s.id); } catch (e) {}
      }
      if (r.empty) { advOut.innerHTML = '<p class="hint" style="margin:0">' + r.empty + '</p>'; return; }
      var out = '<p style="margin:0 0 8px;font-weight:700">' + r.head + '</p><ol style="margin:0;padding-inline-start:18px">';
      r.top.forEach(function (line) {
        out += '<li style="margin:6px 0">' + line.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>") + '</li>';
      });
      out += '</ol><p class="hint" style="margin:8px 0 0">' + r.foot + '</p>';
      advOut.innerHTML = out;
    });
    document.getElementById("adv-week").addEventListener("click", function () {
      if (!window.AZHAR_ADVISOR) return;
      var pz = window.AZHAR_ADVISOR.planner ? window.AZHAR_ADVISOR.planner() : null;
      if (pz) {
        advOut.innerHTML = '<p style="margin:0 0 8px;font-weight:700">خطة الأسبوع</p>' +
          window.AZHAR_ADVISOR.renderPlanner(pz) +
          '<div style="margin-top:10px"><button class="ghost-btn dark" id="adv-rebuild">حدّثيها من جديد</button></div>';
        var rb0 = document.getElementById("adv-rebuild");
        if (rb0) rb0.addEventListener("click", function () { document.getElementById("adv-week").click(); });
        return;
      }
      var r = window.AZHAR_ADVISOR.week(false);
      var body = window.AZHAR_ADVISOR.renderPlan(r.plan);
      var head = r.existing
        ? '<p style="margin:0 0 8px;font-weight:700">خطة محفوظة (اتعملت ' + r.plan.generatedAt + ')</p>'
        : '<p style="margin:0 0 8px;font-weight:700">خطة جديدة</p>';
      advOut.innerHTML = head + body +
        '<div style="margin-top:10px"><button class="ghost-btn dark" id="adv-rebuild">' +
        (r.existing ? "اعمليها من جديد" : "اعمليها من جديد بنفس البيانات") + '</button></div>';
      var rb = document.getElementById("adv-rebuild");
      if (rb) rb.addEventListener("click", function () {
        var r2 = window.AZHAR_ADVISOR.week(true);
        advOut.innerHTML = '<p style="margin:0 0 8px;font-weight:700">خطة جديدة</p>' + window.AZHAR_ADVISOR.renderPlan(r2.plan);
      });
    });
  }

  var INTENT_LABEL = { lookup: "تعريف أو قاعدة", why: "تصحيح وتعليل", simplify: "شرح مبسط", locate: "مكان الدرس في المنهج" };

  function answer(q) {
    var out = document.getElementById("ask-out");
    if (!out) return;
    if (!q || !q.trim()) { out.innerHTML = ""; return; }
    if (!window.ASSIST) { out.innerHTML = '<div class="card tight">المساعد غير محمّل في هذه النسخة.</div>'; return; }
    var r = window.ASSIST.ask(q);
    if (r.refused) {
      out.innerHTML = '<div class="card tight" style="background:#fdf6e8"><strong>مفيش حاجة في المادة اللي عندي عن السؤال ده.</strong>' +
        '<p class="hint" style="margin:8px 0 0">' + esc(r.text) + '</p>' +
        '<p class="hint" style="margin:8px 0 0">المتاح دلوقتي: ' + Object.keys(LESSONS).length + ' درسًا مكتوبًا، وفهارس المنهج، و' +
        Object.keys(window.ITEMS || {}).length + ' سؤالًا في البنك.</p></div>';
      return;
    }
    var h = '<div class="card tight"><div class="hint">' + esc(INTENT_LABEL[r.intent] || "من المادة") + '</div>';
    String(r.text || "").split("\n").forEach(function (par) {
      if (par.trim()) h += '<p style="margin:8px 0 0;line-height:1.95">' + esc(par) + '</p>';
    });
    h += '</div>';
    var seenRef = {};
    var refs = (r.refs || []).filter(function (d) {
      var k = (d.key || d.title || "") + "|" + (d.page || "");
      if (seenRef[k]) return false;
      seenRef[k] = 1;
      if (r.doc && (d.key === r.doc.key) && (d.title === r.doc.title)) return false;
      return true;
    }).slice(0, 3);
    if (refs.length) {
      h += '<p class="hint" style="margin:14px 0 6px">كمان قريب من السؤال:</p>';
      refs.forEach(function (d) {
        h += '<div class="lesson"><span>' + esc(d.title || d.qtext || "") + '</span><span class="pg">' +
          esc(d.meta && d.meta.subject ? d.meta.subject : (subj(d.sid) ? subj(d.sid).name : "")) + ' ' + esc(d.page || "") + '</span></div>';
      });
    }
    out.innerHTML = h;
    bind();
  }


  /* ---------- خلاصة الفيديوهات ----------
     قسم مستقل عن بنك الأسئلة. كل عنصر يعرض مصدره بوضوح: المدرس، القناة،
     المنهج (أزهري/عام)، رابط الفيديو، والدقيقة. لا يُخلط أبدًا مع سؤال بنك. */
  function videoItems() {
    var v = window.VIDEOS || {};
    return Array.isArray(v.items) ? v.items.filter(function (x) { return x && x.subjectId && x.teacher && x.url; }) : [];
  }

  function videoBadge(track) {
    return '<span class="badge ' + (track === "azhar" ? "ok" : "warn") + '">' +
      (track === "azhar" ? "منهج أزهري" : "منهج عام") + '</span>';
  }

  function viewVideos() {
    header("videos", "خلاصة الفيديوهات");
    var all = videoItems();
    var h = '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">' +
      'هنا خلاصة فيديوهات المراجعة: كل عنصر مكتوب فيه اسم المدرس والقناة ورابط الفيديو والدقيقة اللي تبدأ عندها النقطة. ' +
      'دي حاجة مختلفة عن بنك الأسئلة: سؤال البنك مصدره كتاب بصفحته، وعنصر الفيديو مصدره شرح مسجّل.' +
      '</p></div>';
    var V = window.VIDEOS || {};
    if (all.length && Array.isArray(V.coverage) && V.coverage.length) {
      h += '<div class="card tight" style="margin-bottom:16px"><strong style="font-size:15px">التغطية: إيه اللي اتغطى فعلاً</strong>' +
        '<table style="width:100%;border-collapse:collapse;margin-top:8px;font-size:13px">' +
        '<tr><th style="text-align:start;padding:4px">المادة</th><th style="text-align:start;padding:4px">المنهج</th>' +
        '<th style="text-align:start;padding:4px">الحالة</th><th style="text-align:start;padding:4px">عدد العناصر</th></tr>';
      V.coverage.forEach(function (c) {
        h += '<tr style="border-top:1px solid rgba(0,0,0,.07)">' +
          '<td style="padding:4px">' + esc(c.subject) + '</td>' +
          '<td style="padding:4px">' + esc(c.track) + '</td>' +
          '<td style="padding:4px">' + esc(String(c.status).replace(/\*\*/g, '')) + '</td>' +
          '<td style="padding:4px">' + esc(c.count) + '</td></tr>';
      });
      h += '</table>';
      if (Array.isArray(V.notes) && V.notes.length) {
        h += '<ul style="margin:10px 0 0;padding-inline-start:18px;font-size:13px">';
        V.notes.forEach(function (n) { h += '<li style="margin:3px 0">' + esc(String(n).replace(/\*\*/g, '')) + '</li>'; });
        h += '</ul>';
      }
      h += '</div>';
    }
    if (!all.length) {
      h += '<div class="card" style="text-align:center;padding:44px 18px">' +
        '<div style="font-size:34px;opacity:.35">▷</div>' +
        '<p style="margin:12px 0 6px;font-weight:700">لسه مفيش خلاصات فيديو مضافة.</p>' +
        '<p class="hint" style="margin:0">القسم ده بيتملى لما توصل الخلاصات بمصادرها (المدرس، القناة، الرابط، الدقيقة). ' +
        'مش بنحط محتوى مؤقت في مكانه.</p></div>';
      view.innerHTML = h;
      bind();
      return;
    }
    var bySub = {};
    all.forEach(function (it) { (bySub[it.subjectId] = bySub[it.subjectId] || []).push(it); });
    h += '<div class="grid auto">';
    Object.keys(bySub).forEach(function (sid) {
      var list = bySub[sid];
      h += '<div class="subj-card" data-route-go="videos:' + sid + '">' +
        '<div class="subj-name">' + esc(shortName(sid)) + '</div>' +
        '<div class="subj-meta">' + list.length + ' خلاصة</div>' +
        '<div class="subj-meta">' + esc(list[0].teacher || "") + '</div>' +
        '</div>';
    });
    h += '</div>';
    view.innerHTML = h;
    bind();
  }

  /* ترتيب الحلقة داخل سلسلة المدرس: «الحلقة ٣ من ١٠» بدل رقم خام */
  function epLabel(it, total) {
    var n = Number(it.episode || 0);
    if (!n) return "";
    return "الحلقة " + arNum2(n) + (total ? " من " + arNum2(total) : "");
  }

  function arNum2(v) {
    return String(v).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; });
  }

  function seriesOf(list) {
    /* تجميع: مدرس ← سلسلة ← حلقات مرتّبة */
    var byTeacher = {};
    list.forEach(function (it) {
      var t = it.teacher || "—";
      var s = it.series || it.title || "—";
      byTeacher[t] = byTeacher[t] || {};
      (byTeacher[t][s] = byTeacher[t][s] || []).push(it);
    });
    Object.keys(byTeacher).forEach(function (t) {
      Object.keys(byTeacher[t]).forEach(function (s) {
        byTeacher[t][s].sort(function (a, b) { return Number(a.episode || 0) - Number(b.episode || 0); });
      });
    });
    return byTeacher;
  }

  function missingOf(items) {
    var have = {}, max = 0;
    items.forEach(function (it) {
      var n = Number(it.episode || 0);
      if (n) { have[n] = 1; if (n > max) max = n; }
      if (Number(it.totalEpisodes || 0) > max) max = Number(it.totalEpisodes);
    });
    var miss = [];
    for (var i = 1; i <= max; i++) if (!have[i]) miss.push(i);
    return { max: max, miss: miss };
  }

  function viewVideosSubject(sid) {
    header("videos", "خلاصة الفيديوهات — " + shortName(sid));
    var list = videoItems().filter(function (x) { return x.subjectId === sid; });
    var h = '<button class="ghost-btn dark" data-route-go="videos" style="margin-bottom:16px">← رجوع للخلاصات</button>';
    if (!list.length) {
      h += '<div class="card" style="text-align:center;padding:40px 18px"><p class="hint" style="margin:0">لسه مفيش خلاصات فيديو للمادة دي.</p></div>';
      view.innerHTML = h;
      bind();
      return;
    }
    var groups = seriesOf(list);
    Object.keys(groups).forEach(function (teacher) {
      h += '<h2 class="section">' + esc(teacher) + '</h2>';
      Object.keys(groups[teacher]).forEach(function (seriesName) {
        var items = groups[teacher][seriesName];
        var info = missingOf(items);
        h += '<div class="card" style="margin-bottom:14px"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px">' +
          '<strong style="font-size:16px">' + esc(seriesName) + '</strong>' +
          (info.max ? '<span class="badge muted">المتاح ' + arNum2(items.length) + ' من ' + arNum2(info.max) + '</span>' : '') +
          (info.miss.length ? '<span class="badge warn">حلقات ناقصة: ' + info.miss.map(arNum2).join("، ") + '</span>' : '') +
          '</div>';
        items.forEach(function (it) { renderVideoCard(it); });
        h += '</div>';
      });
    });
    view.innerHTML = h;
    bind();

    function renderVideoCard(it) {
      h += '<div style="border-top:1px solid rgba(0,0,0,.07);padding-top:12px;margin-top:12px">' +
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">' +
          '<span class="badge" style="background:#e8eef4;color:#2b4a63">خلاصة فيديو</span>' + videoBadge(it.track) +
          (epLabel(it, it.totalEpisodes || 0) ? '<span class="badge ok">' + epLabel(it, it.totalEpisodes || 0) + '</span>' : '') +
          (it.minute ? '<span class="badge muted">الدقيقة ' + esc(it.minute) + '</span>' : '') +
        '</div>' +
        '<h3 style="margin:0 0 6px;font-size:17px">' + esc(it.title || "خلاصة") + '</h3>' +
        '<p class="hint" style="margin:0 0 10px">المدرس: ' + esc(it.teacher || "") +
          (it.channel ? ' · القناة: ' + esc(it.channel) : '') +
          (it.duration ? ' · المدة: ' + esc(it.duration) : '') + '</p>' +
        (it.summary ? '<p style="margin:0 0 10px;font-size:14px">' + esc(it.summary) + '</p>' : '');
      if (it.points && it.points.length) {
        h += '<div style="margin:0 0 10px"><strong style="font-size:14px">النقاط الأساسية</strong><ul style="margin:6px 0 0;padding-inline-start:18px">';
        it.points.forEach(function (p) { h += '<li style="margin:3px 0">' + esc(p) + '</li>'; });
        h += '</ul></div>';
      }
      if (it.predicted && it.predicted.length) {
        h += '<div style="margin:0 0 10px"><strong style="font-size:14px">أسئلة متوقعة من الفيديو</strong><ol style="margin:6px 0 0;padding-inline-start:18px">';
        it.predicted.forEach(function (p) { h += '<li style="margin:3px 0">' + esc(p) + '</li>'; });
        h += '</ol></div>';
      }
      if (it.note) h += '<p class="hint" style="margin:0 0 8px">' + esc(it.note) + '</p>';
      h += '<p class="hint" style="margin:0">الرابط (يفتح لما يكون فيه إنترنت): <span style="direction:ltr;display:inline-block">' +
        esc(it.url) + '</span></p></div>';
    }
  }

  /* ---------- مراجعات الكتب الخارجية ----------
     مصدر ثالث مستقل: كتاب خارجي بصفحاته وعدد ما أُخذ منه.
     لا يُخلط مع بنك الوزارة ولا مع خلاصات الفيديو. */
  function externalItems() {
    var e = window.EXTERNAL || {};
    return Array.isArray(e.items) ? e.items.filter(function (x) { return x && x.subjectId && x.book; }) : [];
  }

  function viewExternal() {
    header("external", "مراجعات الكتب الخارجية");
    var all = externalItems();
    var total = all.reduce(function (s, x) { return s + Number(x.questionsCount || 0); }, 0);
    var h = '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">' +
      'كل سطر هنا كتاب خارجي أو مراجعة منشورة، ومعه صفحاته وعدد الأسئلة اللي اتاخدت منه فعليًا. ' +
      'دي حاجة تالتة مختلفة: بنك الوزارة مصدره كتاب الوزارة، خلاصة الفيديو مصدرها شرح مسجّل، والكتب الخارجية مصدرها كتاب تجاري بصفحاته.' +
      '</p></div>';
    if (!all.length) {
      h += '<div class="card" style="text-align:center;padding:44px 18px">' +
        '<div style="font-size:34px;opacity:.35">▤</div>' +
        '<p style="margin:12px 0 6px;font-weight:700">لسه مفيش كتب خارجية مضافة.</p>' +
        '<p class="hint" style="margin:0">القسم بيتملى لما يوصل المحتوى بمصدره (الكتاب، الناشر، الصفحات، عدد الأسئلة). ' +
        'مفيش محتوى مؤقت في مكانه.</p></div>';
      view.innerHTML = h;
      bind();
      return;
    }
    var bySub = {};
    all.forEach(function (it) { (bySub[it.subjectId] = bySub[it.subjectId] || []).push(it); });
    h += '<div class="card tight" style="margin-bottom:14px"><p style="margin:0;font-weight:700">إجمالي ما أُخذ: ' + arNum2(total) + ' سؤالًا من ' +
      arNum2(all.length) + ' مصدرًا خارجيًا.</p></div>';
    Object.keys(bySub).forEach(function (sid) {
      var list = bySub[sid];
      h += '<h2 class="section">' + esc(shortName(sid)) + '</h2><div class="card">';
      list.forEach(function (it) {
        h += '<div style="padding:10px 0;border-bottom:1px solid rgba(0,0,0,.06)">' +
          '<div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">' +
            '<div style="flex:1;min-width:200px"><strong>' + esc(it.book) + '</strong>' +
            '<div class="hint" style="margin-top:4px">' + esc(it.publisher || "") +
              (it.pages ? ' · ' + esc(it.pages) : '') + '</div></div>' +
            '<div><span class="badge ok">' + arNum2(Number(it.questionsCount || 0)) + ' سؤالًا</span></div>' +
          '</div>' + (it.note ? '<div class="hint" style="margin-top:6px">' + esc(it.note) + '</div>' : '') + '</div>';
      });
      h += '</div>';
    });
    view.innerHTML = h;
    bind();
  }

  window.EXT = {
    viewPredict: viewPredict,
    viewPredictPaper: viewPredictPaper,
    viewHow: viewHow,
    viewLog: viewLog,
    viewProgress: viewProgress,
    viewWeekReport: viewWeekReport,
    viewAssistant: viewAssistant,
    viewVideos: viewVideos,
    viewVideosSubject: viewVideosSubject,
    viewExternal: viewExternal
  };
  /* لو الصفحة فُتحت على مسار من هذه المسارات قبل تحميل الملف، نعيد الرسم. */
  var r0 = state.route || "";
  if (["log", "progress", "how", "assistant", "predict", "videos", "external"].indexOf(r0) >= 0 || r0.indexOf("predict:") === 0 || r0.indexOf("videos:") === 0) {
    try { A.render(); } catch (e) {}
  }
})();
