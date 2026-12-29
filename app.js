/* معلمة الأزهر — منطق التطبيق. يعمل أوفلاين بالكامل، بدون أي طلب شبكة. */
(function () {
  "use strict";

  var STORE_KEY = "azhar-teacher-v1";
  var state = {
    route: "home",
    settings: { track: "model", madhhab: "shafii", oralQuran: "", oralArabic: "" },
    progress: { slots: {}, quizzes: {}, opened: {} }
  };

  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var d = JSON.parse(raw);
        if (d.settings) state.settings = Object.assign(state.settings, d.settings);
        if (d.progress) state.progress = Object.assign(state.progress, d.progress);
      }
    } catch (e) {}
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ settings: state.settings, progress: state.progress })); } catch (e) {}
  }

  /* ---------- helpers ---------- */
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseDay(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function daysBetween(a, b) { return Math.round((parseDay(b) - parseDay(a)) / 86400000); }
  function addDays(s, n) { var d = parseDay(s); d.setDate(d.getDate() + n); return ymd(d); }
  var AR_DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  var AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  function weekdayOf(s) { return AR_DAYS[parseDay(s).getDay()]; }
  function fmtDate(s) { var d = parseDay(s); return d.getDate() + " " + AR_MONTHS[d.getMonth()]; }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }
  function todayISO() {
    var n = new Date();
    var s = ymd(n);
    return s < CONFIG.termStart ? CONFIG.termStart : (s > CONFIG.lastExam ? CONFIG.lastExam : s);
  }
  function minutes(hhmm) { var p = hhmm.split(":"); return +p[0] * 60 + +p[1]; }
  function dur(a, b) { var m = minutes(b) - minutes(a); return (m / 60).toString().replace(".0", "") + " ساعة"; }
  function clock(hhmm) {
    var p = hhmm.split(":"), h = +p[0], m = p[1];
    var suf = h < 12 ? "ص" : "م", h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ":" + m + " " + suf;
  }
  function subj(id) { for (var i = 0; i < SUBJECTS.length; i++) if (SUBJECTS[i].id === id) return SUBJECTS[i]; return null; }
  function activeExams() { return EXAMS.filter(function (e) { return !(e.optional && state.settings.track !== "model"); }); }
  function examsByDate() {
    var out = [], map = {};
    activeExams().forEach(function (e) {
      if (!map[e.date]) { map[e.date] = { date: e.date, weekday: e.weekday, exams: [] }; out.push(map[e.date]); }
      map[e.date].exams.push(e);
    });
    return out;
  }

  /* ---------- plan generation ---------- */
  var SLOT_TIMES = [
    { label: "٤:٠٠ – ٥:٠٠ م", minutes: 60 },
    { label: "٦:٠٠ – ٧:٠٠ م", minutes: 60 },
    { label: "٨:٠٠ – ٩:٠٠ م", minutes: 60 }
  ];

  function buildPlan() {
    var exams = activeExams();
    var bySubject = {};
    exams.forEach(function (e) {
      if (!bySubject[e.subjectId]) bySubject[e.subjectId] = { id: e.subjectId, date: e.date, title: e.title };
    });
    var subjects = Object.keys(bySubject).map(function (k) { return bySubject[k]; });
    var examDates = {}; exams.forEach(function (e) { examDates[e.date] = true; });

    var days = [], d = CONFIG.termStart;
    while (d <= CONFIG.lastExam) { days.push(d); d = addDays(d, 1); }
    var capacity = days.reduce(function (n, day) { return n + (examDates[day] ? 1 : SLOT_TIMES.length); }, 0);

    var wsum = subjects.reduce(function (n, s) { var w = subj(s.id); return n + (w ? w.weight : 4); }, 0);
    var weights = {};
    subjects.forEach(function (s) {
      var w = subj(s.id) ? subj(s.id).weight : 4;
      weights[s.id] = { total: Math.max(2, Math.round(w * capacity / wsum)), done: 0 };
    });

    function score(s, day) {
      var w = subj(s.id) ? subj(s.id).weight : 4;
      return daysBetween(day, s.date) / w;
    }

    var plan = [];
    days.forEach(function (day) {
      var isExamDay = !!examDates[day];
      var out = { date: day, weekday: weekdayOf(day), isExam: isExamDay, slots: [] };
      if (isExamDay) {
        var next = subjects.filter(function (s) { return s.date > day; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
        if (next) out.slots.push({ key: day + "-0", subjectId: next.id, title: shortName(next.id), meta: "٦:٠٠ – ٧:٠٠ م · مراجعة خفيفة بعد الامتحان", minutes: 60 });
      } else {
        var used = {};
        for (var i = 0; i < SLOT_TIMES.length; i++) {
          var cands = subjects.filter(function (s) {
            return s.date > day && !used[s.id] && weights[s.id].done < weights[s.id].total;
          }).sort(function (a, b) {
            var sa = score(a, day), sb = score(b, day);
            if (Math.abs(sa - sb) > 0.001) return sa - sb;
            return weights[b.id].done - weights[a.id].done;
          });
          if (!cands.length) break;
          var pick = cands[0];
          used[pick.id] = true; weights[pick.id].done++;
          out.slots.push({
            key: day + "-" + i, subjectId: pick.id,
            title: shortName(pick.id),
            meta: SLOT_TIMES[i].label + " · " + nextTask(pick.id) + " · الامتحان " + fmtDate(pick.date),
            minutes: SLOT_TIMES[i].minutes
          });
        }
      }
      plan.push(out);
    });
    return plan;
  }

  function nextTask(id) {
    var o = OUTLINE[id];
    if (o && o.units && o.units.length) {
      for (var i = 0; i < o.units.length; i++) {
        var ls = o.units[i].lessons || [];
        for (var j = 0; j < ls.length; j++) {
          if (LESSONS[id + ":" + i + ":" + j]) return "افتح: " + ls[j].title;
        }
      }
      return "من فهرس الكتاب: " + o.units[0].title;
    }
    return "مراجعة من الكتاب الرسمي";
  }

  function shortName(id) {
    var s = subj(id);
    if (!s) return id;
    var map = {
      fiqh: "مراجعة الفقه", arabic1: "النحو والصرف", arabic2: "المطالعة والنصوص وفنون الكتابة",
      osoul1: "الحديث والسيرة", osoul2: "التفسير والتوحيد", science: "العلوم والصحة",
      social: "الدراسات الاجتماعية", math: "الرياضيات", english: "الإنجليزية",
      culture: "الثقافة الإسلامية", quran: "القرآن والتجويد", computer: "الكمبيوتر",
      art: "التربية الفنية", advanced: "المستوى الرفيع"
    };
    return map[id] || s.name;
  }

  /* ---------- views ---------- */
  var view = document.getElementById("view");

  function header(route, title) {
    document.getElementById("page-title").textContent = title;
    Array.prototype.forEach.call(document.querySelectorAll(".nav-item"), function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-route") === route);
    });
  }

  function nextExam() {
    var t = todayISO();
    var list = activeExams().filter(function (e) { return e.date >= t; });
    return list[0] || null;
  }

  function viewHome() {
    header("home", "الرئيسية");
    var t = todayISO(), nx = nextExam();
    var left = nx ? daysBetween(t, nx.date) : 0;
    var doneSlots = Object.keys(state.progress.slots).filter(function (k) { return state.progress.slots[k]; }).length;
    var totalSlots = buildPlan().reduce(function (n, d) { return n + d.slots.length; }, 0);
    var pct = totalSlots ? Math.round(doneSlots / totalSlots * 100) : 0;
    var todayPlan = buildPlan().filter(function (d) { return d.date === t; })[0];
    var html = "";

    html += '<section class="hero"><div>' +
      '<h1>' + (left === 0 ? "امتحانك النهارده" : "باقي " + left + " يوم على أول امتحان") + '</h1>' +
      '<p>' + (nx ? ("أول امتحان: <strong>" + esc(nx.title) + "</strong> — " + nx.weekday + " " + fmtDate(nx.date) + " الساعة " + clock(nx.start) + ". آخر امتحان " + fmtDate(CONFIG.lastExam) + ". الخطة تحت جاهزة من النهارده لباب الامتحانات.")
        : "خلصت الامتحانات.") + '</p>' +
      '</div><div class="hero-side"><span class="num">' + (nx ? left : "✓") + '</span><span class="lbl">' + (nx ? "يوم متبقي" : "تم") + '</span></div></section>';

    html += '<h2 class="section">النهارده</h2><div class="card">';
    if (todayPlan && todayPlan.slots.length) {
      todayPlan.slots.forEach(function (s) { html += slotRow(s, true); });
    } else html += '<p class="hint">مفيش جلسات مراجعة النهارده.</p>';
    html += '</div>';

    html += '<h2 class="section">نظرة سريعة</h2><div class="grid three">' +
      '<div class="card"><div class="stat"><span class="v">' + pct + '%</span><span class="k">من خطة المراجعة خلص</span></div><div class="bar" style="margin-top:12px"><span style="width:' + pct + '%"></span></div></div>' +
      '<div class="card"><div class="stat"><span class="v">' + activeExams().length + '</span><span class="k">امتحان في الجدول</span></div><p class="hint" style="margin-top:10px">من ' + fmtDate(CONFIG.firstExam) + ' لـ' + fmtDate(CONFIG.lastExam) + '</p></div>' +
      '<div class="card"><div class="stat"><span class="v">' + SUBJECTS.filter(function (s) { return s.status === "verified" || s.status === "partial"; }).length + '</span><span class="k">مادة بمنهج مستخرج من الكتاب الرسمي</span></div><p class="hint" style="margin-top:10px">الباقي قيد التحقق</p></div>' +
      '</div>';

    html += '<h2 class="section">أقرب امتحانات</h2><div>';
    examsByDate().slice(0, 3).forEach(function (d) { html += dayBlock(d, false); });
    html += '</div>';
    view.innerHTML = html;
    bind();
  }

  function dayBlock(d, withButtons) {
    var t = todayISO();
    var h = '<div class="day-block"><div class="day-head">' +
      '<div class="day-date' + (d.date === t ? " today" : "") + '">' + fmtDate(d.date) + '</div>' +
      '<div class="day-name">' + d.weekday + (d.date === t ? " · النهارده" : "") + '</div></div>';
    d.exams.forEach(function (e) {
      var cls = e.date < t ? " passed" : (e.date === t ? " now" : "");
      h += '<div class="exam-row' + cls + '"><div><div class="exam-name">' + esc(e.title) + '</div>' +
        '<div class="exam-sub">' + (subj(e.subjectId) && subj(e.subjectId).name !== e.title ? esc(subj(e.subjectId).name) : "امتحان تحريري") + '</div></div>' +
        '<div class="exam-time">' + clock(e.start) + ' — ' + clock(e.end) + '</div>' +
        '<div class="exam-dur">' + dur(e.start, e.end) + '</div></div>';
    });
    return h + '</div>';
  }

  function slotRow(s, compact) {
    var done = !!state.progress.slots[s.key];
    return '<div class="slot' + (done ? " done" : "") + '" data-slot="' + s.key + '" data-subject="' + s.subjectId + '">' +
      '<input type="checkbox" ' + (done ? "checked" : "") + ' data-check="' + s.key + '">' +
      '<div class="s-main"><div class="s-title">' + esc(s.title) + '</div><div class="s-meta">' + esc(s.meta) + '</div></div>' +
      '<button class="go" data-open="' + s.subjectId + '">افتح</button></div>';
  }

  function viewSchedule() {
    header("schedule", "جدول الامتحانات");
    var h = '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">' +
      'الجدول المعتمد من قطاع المعاهد الأزهرية للشهادة الإعدادية الأزهرية — الترم الأول ' + CONFIG.year + '. ' +
      'اتحقق من ٥ مصادر مستقلة يوم ' + fmtDate(CONFIG.verifiedOn) + '.</p></div>';
    examsByDate().forEach(function (d) { h += dayBlock(d, true); });
    h += '<div class="card" style="margin-top:18px"><h3 style="margin:0 0 10px;font-size:15px">ملاحظات</h3><ul class="hint" style="margin:0;padding-inline-start:18px">';
    CONFIG.notes.forEach(function (n) { h += "<li>" + esc(n) + "</li>"; });
    h += '</ul></div>';
    h += '<div class="card" style="margin-top:16px"><h3 style="margin:0 0 10px;font-size:15px">الامتحانات الشفهية</h3>' +
      '<p class="hint" style="margin:0 0 12px">موعد الشفهي في القرآن والمطالعة بيحدده المعهد. سجّله هنا لما يعلنوه، وهيظهر في الجدول والخطة.</p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end">' +
      '<label class="field" style="margin:0"><span>القرآن والتجويد (شفهي)</span><input type="date" id="oral-quran" value="' + esc(state.settings.oralQuran || "") + '"></label>' +
      '<label class="field" style="margin:0"><span>المطالعة والنصوص (شفهي)</span><input type="date" id="oral-arabic" value="' + esc(state.settings.oralArabic || "") + '"></label>' +
      '<button class="primary-btn" id="oral-save">حفظ</button></div></div>';
    view.innerHTML = h;
    bind();
    var os = document.getElementById("oral-save");
    if (os) os.addEventListener("click", function () {
      state.settings.oralQuran = document.getElementById("oral-quran").value;
      state.settings.oralArabic = document.getElementById("oral-arabic").value;
      save();
      os.textContent = "تم الحفظ";
    });
  }

  function viewPlan() {
    header("plan", "خطة المراجعة");
    var plan = buildPlan(), t = todayISO();
    var h = '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">' +
      'الخطة مبنية على الجدول: كل مادة بتاخد جلسات مراجعة قبل امتحانها، والأولوية للمادة اللي امتحانها أقرب. ' +
      'علامة ✔ بتتحفظ على الجهاز وبتفضل موجودة لما تفتح التطبيق تاني.</p></div>';
    plan.forEach(function (d) {
      var tag = d.isExam ? '<span class="tag">يوم امتحان</span>' : "";
      h += '<div class="plan-day"><div class="plan-side"><div class="plan-date">' + fmtDate(d.date) + (d.date === t ? " · النهارده" : "") + '</div>' +
        '<div class="plan-weekday">' + d.weekday + '</div>' + tag + '</div><div>';
      if (!d.slots.length) h += '<div class="slot"><div class="s-main"><div class="s-meta">راحة</div></div></div>';
      d.slots.forEach(function (s) { h += slotRow(s); });
      h += '</div></div>';
    });
    view.innerHTML = h;
    bind();
  }

  function viewSubjects() {
    header("subjects", "المواد");
    var h = '<div class="grid auto">';
    SUBJECTS.forEach(function (s) {
      if (s.optional && state.settings.track !== "model") return;
      var badge = s.status === "verified" ? '<span class="badge ok">المنهج مستخرج</span>'
        : s.status === "partial" ? '<span class="badge warn">جزئي</span>' : '<span class="badge muted">قيد التحقق</span>';
      var ex = EXAMS.filter(function (e) { return e.subjectId === s.id; })[0];
      h += '<div class="subj-card" data-subject="' + s.id + '"><div class="subj-icon">' + s.icon + '</div>' +
        '<div class="subj-name">' + esc(s.name) + '</div>' +
        '<div class="subj-meta">' + (ex ? "الامتحان: " + ex.weekday + " " + fmtDate(ex.date) : "") + '</div>' + badge + '</div>';
    });
    h += '</div>';
    view.innerHTML = h;
    bind();
  }

  function viewSubject(id) {
    var s = subj(id); if (!s) return viewSubjects();
    header("subjects", s.name);
    var o = OUTLINE[id];
    var h = '<button class="ghost-btn dark" data-route-go="subjects" style="margin-bottom:16px">← رجوع للمواد</button>';
    h += '<div class="card"><h2 style="margin:0 0 8px;font-size:20px">' + esc(s.name) + '</h2>' +
      '<p class="hint" style="margin:0 0 12px">' + (o && o.verified ? "المنهج من الكتاب الرسمي نفسه." : "لم يُستخرج المنهج بعد من الكتاب الرسمي — معروض كغير متحقق.") + '</p>';
    if (s.books.length) {
      h += '<div class="hint">المرجع الرسمي: ';
      s.books.filter(function (b) { return !b.madhhab || b.madhhab === state.settings.madhhab; }).forEach(function (b) {
        h += '<a href="' + b.url + '" target="_blank" rel="noopener">' + esc(b.title) + '</a> ';
      });
      h += '</div>';
    }
    h += '</div>';
    if (o && o.units.length) {
      h += '<h2 class="section">فهرس المنهج</h2>';
      if (o.termScope === "year") h += '<div class="card tight" style="margin-bottom:12px"><p class="hint" style="margin:0">⚠️ الكتاب للعام كله. مقرر الترم الأول منه لم يُثبت بعد، فالمعروض هنا فهرس الكتاب كامل وليس مقرر الامتحان.</p></div>';
      o.units.forEach(function (u, i) {
        h += '<div class="unit" data-unit="' + i + '"><div class="unit-head"><strong>' + esc(u.title) + '</strong>' +
          '<span class="badge muted">' + (u.page ? "ص " + u.page : "—") + '</span></div><div class="unit-body">';
        if (u.note) h += '<p class="hint">' + esc(u.note) + '</p>';
        (u.lessons || []).forEach(function (l, li) {
          var key = id + ':' + i + ':' + li;
          var has = !!LESSONS[key];
          h += '<div class="lesson"><span>' + esc(l.title) + '</span><span class="pg">ص ' + l.page +
            (has ? ' · <button class="go" data-lesson="' + key + '">افتح</button>' : '') + '</span></div>';
        });
        h += '<div style="margin-top:12px"><button class="go" data-focus="' + id + '" data-unit-index="' + i + '">وضع التركيز</button></div>';
        h += '</div></div>';
      });
    } else {
      h += '<div class="card empty"><div class="big">⏳</div><div>منهج المادة لسه بيتحقق من الكتاب الرسمي.</div>' +
        '<p class="hint" style="margin-top:8px">مش هنحط محتوى تخميني في مادة بيدخلها امتحان.</p></div>';
    }
    view.innerHTML = h;
    bind();
  }

  function viewQuizzes() {
    header("quizzes", "الاختبارات");
    var ids = Object.keys(QUIZZES);
    var h = '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">كل سؤال إجابته من نص الكتاب الرسمي بصفحته. النتيجة بتتحفظ على الجهاز.</p></div>';
    if (!ids.length) {
      h += '<div class="card empty"><div class="big">✎</div><div>بنك الأسئلة بيتجهز.</div></div>';
      view.innerHTML = h; return bind();
    }
    h += '<div class="grid auto">';
    ids.forEach(function (id) {
      var q = QUIZZES[id], r = state.progress.quizzes[id];
      h += '<div class="subj-card" data-quiz="' + id + '"><div class="subj-icon">✎</div>' +
        '<div class="subj-name">' + esc(q.title) + '</div>' +
        '<div class="subj-meta">' + q.questions.length + ' سؤال · ' + esc(q.source) + '</div>' +
        (r ? '<span class="badge ok">أفضل نتيجة ' + r.best + ' / ' + q.questions.length + '</span>' : '<span class="badge muted">لسه ما اتعملش</span>') +
        '</div>';
    });
    h += '</div>';
    view.innerHTML = h;
    bind();
  }

  function viewQuiz(id) {
    var q = QUIZZES[id];
    if (!q) return viewQuizzes();
    header("quizzes", q.title);
    if (!state.quiz || state.quiz.id !== id) state.quiz = { id: id, idx: 0, answers: [], done: false };
    var st = state.quiz;
    var h = '<button class="ghost-btn dark" data-route-go="quizzes" style="margin-bottom:16px">← رجوع</button>';

    if (st.done) {
      var score = st.answers.filter(function (a) { return a.correct; }).length;
      var prev = state.progress.quizzes[id] || { best: 0, attempts: 0 };
      prev.best = Math.max(prev.best || 0, score);
      prev.last = score; prev.attempts = (prev.attempts || 0) + 1; prev.at = new Date().toISOString();
      state.progress.quizzes[id] = prev; save();
      h += '<div class="card"><h2 style="margin:0 0 10px">النتيجة: ' + score + ' / ' + q.questions.length + '</h2>' +
        '<p class="hint">أفضل نتيجة محفوظة: ' + prev.best + ' من ' + q.questions.length + ' · عدد المحاولات: ' + prev.attempts + '</p>';
      st.answers.forEach(function (a, i) {
        var qq = q.questions[i];
        h += '<div class="lesson"><span>' + (a.correct ? '✔' : '✘') + ' ' + esc(qq.q) + '</span><span class="pg">' + esc(qq.page) + '</span></div>';
      });
      h += '<div style="margin-top:16px"><button class="primary-btn" data-retry="' + id + '">أعد الاختبار</button></div></div>';
      view.innerHTML = h; return bind();
    }

    var qq = q.questions[st.idx];
    var answered = st.answers.length > st.idx;
    h += '<div class="card"><div class="hint" style="margin-bottom:8px">سؤال ' + (st.idx + 1) + ' من ' + q.questions.length + '</div>' +
      '<h2 style="margin:0 0 16px;font-size:19px;line-height:1.7">' + esc(qq.q) + '</h2>';
    qq.options.forEach(function (o, i) {
      var cls = "option";
      if (answered) {
        if (i === qq.answer) cls += " correct";
        else if (i === st.answers[st.idx].picked) cls += " wrong";
      }
      h += '<button class="' + cls + '" data-opt="' + i + '" ' + (answered ? "disabled" : "") + '>' + esc(o) + '</button>';
    });
    if (answered) {
      var a = st.answers[st.idx];
      h += '<div class="card tight" style="margin-top:14px;background:' + (a.correct ? "#eef7f2" : "#fdf0ea") + '">' +
        '<strong>' + (a.correct ? "إجابة صحيحة" : "الإجابة الصحيحة: " + esc(qq.options[qq.answer])) + '</strong>' +
        '<p class="hint" style="margin:6px 0 0">' + esc(qq.explain) + ' <span style="opacity:.7">(' + esc(qq.page) + ')</span></p></div>' +
        '<div style="margin-top:14px"><button class="primary-btn" data-next="1">' + (st.idx + 1 < q.questions.length ? "السؤال التالي" : "اعرض النتيجة") + '</button></div>';
    }
    h += '</div>';
    view.innerHTML = h;
    bind();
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
      '<div class="card"><div class="stat"><span class="v">' + done + " / " + total + '</span><span class="k">جلسة مراجعة</span></div></div></div>';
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
  function normAr(t) {
    return String(t == null ? "" : t)
      .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
      .replace(/[\u0623\u0625\u0622]/g, "\u0627")
      .replace(/\u0649/g, "\u064A")
      .replace(/\u0629/g, "\u0647")
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .toLowerCase();
  }
  function stem(w) {
    var pre = ["وال", "بال", "كال", "فال", "لل", "ال", "و", "ف", "ب", "ك", "ل"];
    for (var i = 0; i < pre.length; i++) {
      var p = pre[i];
      if (w.length - p.length >= 3 && w.indexOf(p) === 0) { w = w.slice(p.length); break; }
    }
    return w;
  }
  function toks(t) {
    return normAr(t).split(/\s+/)
      .filter(function (w) { return w.length > 1; })
      .map(stem);
  }

  var IDX = null;
  function buildIndex() {
    var docs = [];
    Object.keys(LESSONS).forEach(function (k) {
      var L = LESSONS[k], sid = k.split(":")[0];
      L.summary.forEach(function (par, i) {
        docs.push({ kind: "lesson", key: k, sid: sid, title: L.title, page: L.pages, text: par, idx: i, source: L.source });
      });
      (L.keyPoints || []).forEach(function (kp) {
        docs.push({ kind: "lesson", key: k, sid: sid, title: L.title, page: L.pages, text: kp, idx: 99, source: L.source });
      });
    });
    Object.keys(OUTLINE).forEach(function (sid) {
      var o = OUTLINE[sid];
      (o.units || []).forEach(function (u, ui) {
        docs.push({ kind: "outline", sid: sid, title: u.title, page: u.page ? "ص " + u.page : "", text: u.title, unit: ui });
        (u.lessons || []).forEach(function (l, li) {
          docs.push({ kind: "outline", sid: sid, title: l.title, page: "ص " + l.page, text: l.title, unit: ui, lesson: li, key: sid + ":" + ui + ":" + li });
        });
      });
    });
    Object.keys(QUIZZES).forEach(function (qid) {
      QUIZZES[qid].questions.forEach(function (q) {
        docs.push({ kind: "quiz", sid: qid, title: q.q, page: q.page, text: q.q + " " + q.options.join(" "), answer: q.options[q.answer], explain: q.explain, qref: q.q });
      });
    });
    var df = {}, totalLen = 0;
    docs.forEach(function (d) {
      var seen = {}, ts = toks(d.text);
      d.len = ts.length; totalLen += d.len;
      ts.forEach(function (t) { if (!seen[t]) { seen[t] = 1; df[t] = (df[t] || 0) + 1; } });
      d.tf = {};
      ts.forEach(function (t) { d.tf[t] = (d.tf[t] || 0) + 1; });
    });
    var avgLen = totalLen / Math.max(1, docs.length);
    IDX = { docs: docs, df: df, n: docs.length, avg: avgLen };
  }

  function search(q) {
    if (!IDX) buildIndex();
    var qs = toks(q);
    if (!qs.length) return [];
    var k1 = 1.2, b = 0.75;
    var scored = IDX.docs.map(function (d) {
      var sc = 0;
      qs.forEach(function (t) {
        var f = d.tf[t] || 0;
        if (!f) return;
        var idf = Math.log(1 + IDX.n / (1 + (IDX.df[t] || 0)));
        sc += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / Math.max(1, IDX.avg)));
      });
      var tl = normAr(d.title);
      qs.forEach(function (t) { if (tl.indexOf(t) >= 0) sc += 0.9; });
      if (d.kind === "lesson") sc *= 1.15;
      return { d: d, sc: sc };
    }).filter(function (x) { return x.sc > 0; });
    scored.sort(function (a, b) { return b.sc - a.sc; });
    return scored.slice(0, 6);
  }

  function viewAssistant() {
    header("assistant", "المساعد");
    var h = '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">' +
      'المساعد ده بيدور في مادة التطبيق نفسه — فهارس المنهج، والدروس المكتوبة، وبنك الأسئلة — وبيجاوب من اللي موجود بس. ' +
      'مفيش موديل لغوي ولا إنترنت: لو السؤال مش في المادة، هيقولك إنه مش موجود بدل ما يخترع.</p></div>';
    h += '<div class="card"><div style="display:flex;gap:10px">' +
      '<input id="ask-input" class="ask" placeholder="اسأل عن حاجة في المنهج… مثال: إيه أنواع الإضافة؟" />' +
      '<button class="primary-btn" id="ask-btn">اسأل</button></div>' +
      '<div id="ask-out" style="margin-top:16px"></div></div>';
    view.innerHTML = h;
    bind();
    var inp = document.getElementById("ask-input");
    var go = function () { answer(inp.value); };
    document.getElementById("ask-btn").addEventListener("click", go);
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
    if (state.ask) { inp.value = state.ask; answer(state.ask); }
  }

  function answer(q) {
    var out = document.getElementById("ask-out");
    if (!q || !q.trim()) { out.innerHTML = ""; return; }
    var res = search(q);
    if (!res.length) {
      out.innerHTML = '<div class="card tight" style="background:#fdf6e8"><strong>مفيش حاجة في المادة اللي عندي عن السؤال ده.</strong>' +
        '<p class="hint" style="margin:6px 0 0">مش هخمّن. اللي متاح دلوقتي: ' + Object.keys(LESSONS).length + ' درسًا مكتوبًا، وفهارس المنهج، وبالنك أسئلة. لو السؤال عن درس لسه مش مكتوب، افتحه من صفحة المادة.</p></div>';
      return;
    }
    var top = res[0].d;
    var html = "";
    if (top.kind === "lesson") {
      var L = LESSONS[top.key];
      html += '<div class="card tight"><div class="hint">من درس</div><h3 style="margin:4px 0 10px">' + esc(L.title) + '</h3>';
      res.filter(function (r) { return r.d.kind === "lesson" && r.d.key === top.key; }).slice(0, 3).forEach(function (r) {
        html += '<p style="margin:0 0 10px;line-height:1.9">' + esc(r.d.text) + '</p>';
      });
      html += '<p class="hint" style="margin:0">' + esc(L.source) + ' — ' + esc(L.pages) + '</p>' +
        '<div style="margin-top:12px"><button class="go" data-lesson="' + top.key + '">افتح الدرس</button></div></div>';
    } else if (top.kind === "quiz") {
      html += '<div class="card tight"><div class="hint">من بنك الأسئلة</div><h3 style="margin:4px 0 10px">' + esc(top.title) + '</h3>' +
        '<p style="margin:0 0 8px"><strong>الإجابة: </strong>' + esc(top.answer) + '</p>' +
        '<p class="hint" style="margin:0">' + esc(top.explain) + ' (' + esc(top.page) + ')</p></div>';
    } else {
      html += '<div class="card tight"><div class="hint">من فهرس المنهج</div><h3 style="margin:4px 0 8px">' + esc(top.title) + '</h3>' +
        '<p style="margin:0"><strong>' + esc(subj(top.sid) ? subj(top.sid).name : top.sid) + '</strong> — ' + esc(top.page) + '</p>' +
        '<p class="hint" style="margin:8px 0 0">الدرس ده موجود في الكتاب، ولسه ملخصه مش مكتوب في التطبيق.</p></div>';
    }
    var others = res.filter(function (r) { return r.d !== top; }).slice(0, 3);
    if (others.length) {
      html += '<p class="hint" style="margin:14px 0 6px">كمان قريب من السؤال:</p>';
      others.forEach(function (r) {
        html += '<div class="lesson"><span>' + esc(r.d.title) + '</span><span class="pg">' + esc(subj(r.d.sid) ? subj(r.d.sid).name : "") + ' ' + esc(r.d.page || "") + '</span></div>';
      });
    }
    out.innerHTML = html;
    bind();
  }

  /* ---------- focus mode ---------- */
  var focusTimer = null, focusStart = 0;
  function openFocus(subjectId, unitIndex) {
    var s = subj(subjectId), o = OUTLINE[subjectId];
    var u = o && o.units[unitIndex];
    document.getElementById("focus-title").textContent = s ? s.name : "";
    var body = '<h2>' + esc(u ? u.title : (s ? s.name : "")) + '</h2>';
    if (u && u.lessons && u.lessons.length) {
      body += '<div class="card">';
      u.lessons.forEach(function (l) { body += '<div class="lesson"><span>' + esc(l.title) + '</span><span class="pg">ص ' + l.page + '</span></div>'; });
      body += '</div>';
    } else if (u && u.note) body += '<p class="muted">' + esc(u.note) + '</p>';
    body += '<p class="muted" style="margin-top:26px;font-size:14px">اقرأ الدرس من الكتاب الرسمي، وعلّم الجلسة لما تخلص. Esc للخروج.</p>';
    document.getElementById("focus-body").innerHTML = body;
    document.getElementById("focus-overlay").hidden = false;
    document.body.classList.add("focusing");
    focusStart = Date.now();
    clearInterval(focusTimer);
    focusTimer = setInterval(function () {
      var s2 = Math.floor((Date.now() - focusStart) / 1000);
      document.getElementById("focus-timer").textContent = pad(Math.floor(s2 / 60)) + ":" + pad(s2 % 60);
    }, 1000);
    if (document.documentElement.requestFullscreen) { try { document.documentElement.requestFullscreen(); } catch (e) {} }
  }
  function openLesson(key) {
    var L = LESSONS[key];
    if (!L) return;
    document.getElementById("focus-title").textContent = L.title;
    var body = '<h2>' + esc(L.title) + '</h2>';
    body += '<div class="card">';
    L.summary.forEach(function (p) { body += '<p style="margin:0 0 14px">' + esc(p) + '</p>'; });
    body += '</div>';
    if (L.keyPoints && L.keyPoints.length) {
      body += '<h3 style="margin:26px 0 10px;font-size:17px;color:#efdca6">خلاصة سريعة</h3><ul style="line-height:2;margin:0;padding-inline-start:22px">';
      L.keyPoints.forEach(function (k) { body += '<li>' + esc(k) + '</li>'; });
      body += '</ul>';
    }
    body += '<p class="muted" style="margin-top:26px;font-size:13px">المصدر: ' + esc(L.source) + ' — ' + esc(L.pages) + '</p>';
    document.getElementById("focus-body").innerHTML = body;
    document.getElementById("focus-overlay").hidden = false;
    document.body.classList.add("focusing");
    focusStart = Date.now();
    clearInterval(focusTimer);
    focusTimer = setInterval(function () {
      var s2 = Math.floor((Date.now() - focusStart) / 1000);
      document.getElementById("focus-timer").textContent = pad(Math.floor(s2 / 60)) + ":" + pad(s2 % 60);
    }, 1000);
    if (document.documentElement.requestFullscreen) { try { document.documentElement.requestFullscreen(); } catch (e) {} }
  }

  function closeFocus() {
    document.getElementById("focus-overlay").hidden = true;
    document.body.classList.remove("focusing");
    clearInterval(focusTimer);
    if (document.fullscreenElement && document.exitFullscreen) { try { document.exitFullscreen(); } catch (e) {} }
  }

  /* ---------- wiring ---------- */
  function bind() {
    Array.prototype.forEach.call(view.querySelectorAll("[data-subject]"), function (el) {
      el.addEventListener("click", function (ev) {
        if (ev.target.hasAttribute("data-check")) return;
        var id = el.getAttribute("data-subject");
        if (el.classList.contains("subj-card")) { state.route = "subject:" + id; render(); }
      });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-check]"), function (cb) {
      cb.addEventListener("change", function () {
        var k = cb.getAttribute("data-check");
        state.progress.slots[k] = cb.checked;
        save(); render();
      });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-open]"), function (b) {
      b.addEventListener("click", function () { state.route = "subject:" + b.getAttribute("data-open"); render(); });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-route-go]"), function (b) {
      b.addEventListener("click", function () { state.route = b.getAttribute("data-route-go"); render(); });
    });
    Array.prototype.forEach.call(view.querySelectorAll(".unit-head"), function (h) {
      h.addEventListener("click", function () { h.parentNode.classList.toggle("open"); });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-quiz]"), function (el) {
      el.addEventListener("click", function () { state.quiz = null; state.route = "quiz:" + el.getAttribute("data-quiz"); render(); });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-retry]"), function (b) {
      b.addEventListener("click", function () { state.quiz = null; render(); });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-opt]"), function (b) {
      b.addEventListener("click", function () {
        var q = QUIZZES[state.quiz.id], qq = q.questions[state.quiz.idx], i = +b.getAttribute("data-opt");
        if (state.quiz.answers.length > state.quiz.idx) return;
        state.quiz.answers.push({ picked: i, correct: i === qq.answer });
        render();
      });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-next]"), function (b) {
      b.addEventListener("click", function () {
        state.quiz.idx++;
        if (state.quiz.idx >= QUIZZES[state.quiz.id].questions.length) state.quiz.done = true;
        render();
      });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-lesson]"), function (b) {
      b.addEventListener("click", function (ev) { ev.stopPropagation(); openLesson(b.getAttribute("data-lesson")); });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-focus]"), function (b) {
      b.addEventListener("click", function (ev) {
        ev.stopPropagation();
        openFocus(b.getAttribute("data-focus"), +b.getAttribute("data-unit-index"));
      });
    });
  }

  function render() {
    try { if (location.hash.slice(1) !== state.route) history.replaceState(null, "", "#" + state.route); } catch (e) {}
    if (state.route.indexOf("subject:") === 0) return viewSubject(state.route.split(":")[1]);
    if (state.route.indexOf("quiz:") === 0) return viewQuiz(state.route.split(":")[1]);
    if (state.route === "home") return viewHome();
    if (state.route === "schedule") return viewSchedule();
    if (state.route === "plan") return viewPlan();
    if (state.route === "subjects") return viewSubjects();
    if (state.route === "quizzes") return viewQuizzes();
    if (state.route === "assistant") return viewAssistant();
    if (state.route === "progress") return viewProgress();
    return viewHome();
  }

  function boot() {
    load();
    var h = decodeURIComponent((location.hash || "").slice(1));
    if (h.indexOf("?") > -1) { var parts = h.split("?"); state.route = parts[0]; state.ask = parts.slice(1).join("?"); }
    else if (h) state.route = h;
    Array.prototype.forEach.call(document.querySelectorAll(".nav-item"), function (b) {
      b.addEventListener("click", function () { state.route = b.getAttribute("data-route"); render(); });
    });
    document.getElementById("focus-btn").addEventListener("click", function () {
      openFocus("fiqh", 0);
    });
    document.getElementById("focus-exit").addEventListener("click", closeFocus);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeFocus(); });

    var modal = document.getElementById("settings-modal");
    document.getElementById("settings-btn").addEventListener("click", function () {
      document.getElementById("set-track").value = state.settings.track;
      document.getElementById("set-madhhab").value = state.settings.madhhab;
      modal.hidden = false;
    });
    document.getElementById("settings-cancel").addEventListener("click", function () { modal.hidden = true; });
    document.getElementById("settings-save").addEventListener("click", function () {
      state.settings.track = document.getElementById("set-track").value;
      state.settings.madhhab = document.getElementById("set-madhhab").value;
      save(); modal.hidden = true; render(); paintChrome();
    });

    paintChrome();
    render();
  }

  function paintChrome() {
    var t = todayISO(), nx = nextExam();
    var left = nx ? daysBetween(t, nx.date) : 0;
    document.getElementById("side-countdown").textContent = nx ? ("باقي " + left + " يوم على أول امتحان") : "خلصت الامتحانات";
    document.getElementById("track-pill").textContent = state.settings.track === "model" ? "معهد نموذجي/خاص" : "معهد عادي";
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
