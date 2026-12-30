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
        '<td>' + esc(it ? it.text.slice(0, 60) : r.code) + '</td>' +
        '<td>' + (r.correct ? "✔" : "✘") + '</td><td>' + mmss(r.secs || 0) + '</td>' +
        '<td class="hint">' + esc(it ? (it.source + " — " + it.page) : "") + '</td></tr>';
    });
    if (!rows.length) h += '<tr><td colspan="6" class="hint">لا يوجد سجل بعد. ابدأ اختبارًا ليظهر هنا.</td></tr>';
    h += '</tbody></table></div>';
    view.innerHTML = h;
    bind();
    Array.prototype.forEach.call(view.querySelectorAll("[data-start]"), function (b) {
      b.addEventListener("click", function () { startSession(b.getAttribute("data-start"), b.getAttribute("data-mode")); });
    });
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

  function viewProgress() {
    header("progress", "التقدم");
    var plan = buildPlan(), total = 0, done = 0, per = {};
    plan.forEach(function (d) { d.slots.forEach(function (s) {
      total++; if (state.progress.slots[s.key]) { done++; per[s.subjectId] = (per[s.subjectId] || 0) + 1; }
    }); });
    var pct = total ? Math.round(done / total * 100) : 0;
    var h = '<div class="grid two"><div class="card"><div class="stat"><span class="v">' + pct + '%</span><span class="k">إنجاز الخطة</span></div>' +
      '<div class="bar" style="margin-top:12px"><span style="width:' + pct + '%"></span></div></div>' +
      '<div class="card"><div class="stat"><span class="v">' + done + ' من ' + total + '</span><span class="k">جلسة مراجعة تمت</span></div></div></div>';
    var qids = Object.keys(state.progress.quizzes || {});
    if (qids.length) {
      h += '<h2 class="section">الاختبارات</h2><div class="card">';
      qids.forEach(function (id) {
        var r = state.progress.quizzes[id], q = QUIZZES[id];
        h += '<div class="lesson"><span>' + esc(q ? q.title : id) + '</span><span class="pg">أفضل ' + r.best + ' من ' + (q ? q.questions.length : '?') + '</span></div>';
      });
      h += '</div>';
    }
    h += '<h2 class="section">بالمواد</h2><div class="card">';
    Object.keys(per).forEach(function (k) {
      h += '<div class="lesson"><span>' + esc(shortName(k)) + '</span><span class="pg">' + per[k] + ' جلسة</span></div>';
    });
    if (!Object.keys(per).length) h += '<p class="hint">لسه مفيش جلسات متعلمة.</p>';
    h += '</div>';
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


  window.EXT = {
    viewPredict: viewPredict,
    viewPredictPaper: viewPredictPaper,
    viewHow: viewHow,
    viewLog: viewLog,
    viewProgress: viewProgress,
    viewAssistant: viewAssistant
  };
  /* لو الصفحة فُتحت على مسار من هذه المسارات قبل تحميل الملف، نعيد الرسم. */
  var r0 = state.route || "";
  if (["log", "progress", "how", "assistant", "predict"].indexOf(r0) >= 0 || r0.indexOf("predict:") === 0) {
    try { A.render(); } catch (e) {}
  }
})();
