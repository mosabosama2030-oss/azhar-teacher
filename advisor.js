/* مستشارة المذاكرة — «أذاكر إيه النهاردة؟» و«اعمليلي خطة الأسبوع».
   كل توصية مبنية على بيانات حقيقية من جهازها: دقة إجاباتها من السجل، ومواعيد امتحاناتها،
   والساعات ويوم الراحة من الإعدادات. مفيش رقم مُختلق: أي مادة بلا بيانات تتقال بصراحة مع أول خطوة.
   كله محلي وحتمي (نفس المدخلات = نفس الخطة)، وبنفس لهجة نصوص التشجيع. */
(function () {
  var STORE_KEY = "azhar-teacher-v1";

  function readState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }
  function writeState(st) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) {}
  }
  function isoToday() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function parseDay(s) { var p = String(s || "").split("-"); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  function daysBetween(a, b) { return Math.round((parseDay(b) - parseDay(a)) / 86400000); }
  function arNum(v) { return String(v).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function subjects() { return Array.isArray(window.SUBJECTS) ? window.SUBJECTS : []; }
  function exams() { return Array.isArray(window.EXAMS) ? window.EXAMS : []; }
  function quizzes() { return window.QUIZZES || {}; }

  function examOf(sid, today) {
    var best = null;
    exams().forEach(function (e) {
      if (e.subjectId !== sid || !e.date || e.date < today) return;
      if (!best || e.date < best.date) best = e;
    });
    return best;
  }

  /* دقة كل مادة + دقة كل مجموعة (صفحة/درس) جوّاها */
  function stats(log) {
    var bySub = {};
    (log || []).forEach(function (r) {
      if (!r || !r.subjectId) return;
      var s = bySub[r.subjectId] || (bySub[r.subjectId] = { n: 0, ok: 0, topics: {} });
      s.n++; if (r.correct) s.ok++;
      var q = questionByCode(r.code);
      var key = q ? (q.page || q.topic || "عام") : "عام";
      var t = s.topics[key] || (s.topics[key] = { n: 0, ok: 0 });
      t.n++; if (r.correct) t.ok++;
    });
    Object.keys(bySub).forEach(function (k) {
      var s = bySub[k];
      s.acc = s.n ? Math.round(s.ok / s.n * 100) : null;
    });
    return bySub;
  }

  function questionByCode(code) {
    var qs = quizzes();
    for (var sid in qs) {
      var list = qs[sid].questions || [];
      for (var i = 0; i < list.length; i++) {
        var c = "q:" + sid + ":" + (i + 1);
        if (code === c) return list[i];
      }
    }
    return null;
  }

  /* أضعف موضوع في مادة: أقل دقة، وبشرط ٣ إجابات على الأقل */
  function weakestTopic(sub) {
    var best = null;
    Object.keys(sub.topics).forEach(function (k) {
      var t = sub.topics[k];
      if (t.n < 3) return;
      var acc = t.ok / t.n;
      if (!best || acc < best.acc) best = { topic: k, acc: acc, n: t.n, ok: t.ok };
    });
    return best;
  }

  function nameOf(sid) {
    var list = subjects();
    for (var i = 0; i < list.length; i++) if (list[i].id === sid) return list[i].name;
    return sid;
  }

  /* ---------- أذاكر إيه النهاردة؟ ---------- */
  function todayAdvice() {
    var st = readState(), log = st.log || [], today = isoToday();
    var bySub = stats(log), rows = [];

    subjects().forEach(function (s) {
      var ex = examOf(s.id, today);
      if (!ex) return;
      var sub = bySub[s.id];
      var days = daysBetween(today, ex.date);
      var acc = sub && sub.acc != null ? sub.acc : null;
      var weak = sub ? weakestTopic(sub) : null;
      /* الأولوية: قرب الامتحان + ضعف الدقة. مادة بلا بيانات تاخد أولوية متوسطة عشان تبدأ. */
      var score = (acc == null ? 55 : (100 - acc)) + Math.max(0, 40 - days * 2);
      rows.push({ s: s, ex: ex, days: days, acc: acc, weak: weak, n: sub ? sub.n : 0, score: score });
    });
    rows.sort(function (a, b) { return b.score - a.score; });

    if (!rows.length) {
      return { empty: "مفيش امتحانات جاية في الجدول، فمفيش توصية بترتيب امتحانات. ابدئي بأي مادة وضعفها هيظهر في الأرقام بعد أول ١٠ أسئلة." };
    }

    var top = rows.slice(0, 3).map(function (r) {
      var bank = quizzes()[r.s.id] ? (quizzes()[r.s.id].questions || []).length : 0;
      var line;
      if (r.acc == null) {
        line = "**" + nameOf(r.s.id) + "**: لسه مفيش نتائج محفوظة فيها، والامتحان بعد " + arNum(r.days) + " يوم. " +
          "ابدئي بـ " + arNum(Math.min(10, bank || 10)) + " أسئلة من بنك المادة — ده أول رقم حقيقي في السجل.";
      } else if (r.weak) {
        line = "**" + nameOf(r.s.id) + "**: " + arNum(r.acc) + "٪ في المادة، وأضعف حتة «" + r.weak.topic + "» (" +
          arNum(r.weak.ok) + " من " + arNum(r.weak.n) + " صح)، والامتحان بعد " + arNum(r.days) + " يوم. " +
          "اعملي " + arNum(Math.min(10, Math.max(5, bank))) + " أسئلة من " + r.weak.topic + ".";
      } else {
        line = "**" + nameOf(r.s.id) + "**: " + arNum(r.acc) + "٪ والامتحان بعد " + arNum(r.days) + " يوم. " +
          "محتاجة ٣ إجابات على الأقل في نفس الدرس عشان أعرف أضعف نقطة عندك بدقة.";
      }
      return line;
    });

    var hours = (st.settings && st.settings.plan && st.settings.plan.hours) || 3;
    return {
      rows: rows, top: top,
      head: "النهاردة، بالترتيب ده، وفي حدود " + arNum(hours) + " ساعات:",
      foot: "الترتيب مبني على دقتك المسجّلة وقرب الامتحان، مش على رأي."
    };
  }

  /* ---------- خطة الأسبوع ---------- */
  function weekPlan(force) {
    var st = readState(), today = isoToday();
    var saved = st.settings && st.settings.advisorWeek;
    if (!force && saved && saved.generatedAt && saved.days && saved.days.length) {
      return { existing: true, plan: saved };
    }
    var hours = (st.settings && st.settings.plan && st.settings.plan.hours) || 3;
    var rest = (st.settings && st.settings.plan && st.settings.plan.rest) || "friday";
    var bySub = stats(st.log || []);
    var upcoming = [];
    subjects().forEach(function (s) {
      var ex = examOf(s.id, today);
      if (ex) upcoming.push({ s: s, ex: ex, days: daysBetween(today, ex.date) });
    });
    upcoming.sort(function (a, b) { return a.days - b.days; });

    var days = [], d = new Date(parseDay(today));
    var REST_DAYS = { friday: 5, saturday: 6, sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4 };
    for (var i = 0; i < 7 && upcoming.length; i++) {
      var dt = new Date(d.getTime() + i * 86400000);
      var iso = dt.toISOString().slice(0, 10);
      var isRest = dt.getUTCDay() === (REST_DAYS[rest] == null ? 5 : REST_DAYS[rest]);
      if (isRest) { days.push({ date: iso, rest: true }); continue; }
      var slots = [];
      for (var h = 0; h < hours; h++) {
        var pick = upcoming[(i + h) % upcoming.length];
        if (pick.ex.date < iso) continue;
        var sub = bySub[pick.s.id];
        slots.push({
          subjectId: pick.s.id,
          subject: nameOf(pick.s.id),
          minutes: 60,
          focus: sub && weakestTopic(sub) ? weakestTopic(sub).topic : "مراجعة عامة + أسئلة",
          reason: "امتحانها " + pick.ex.date + (pick.days === 0 ? " النهاردة" : " بعد " + arNum(pick.days) + " يوم")
        });
      }
      days.push({ date: iso, slots: slots });
    }
    var plan = { generatedAt: today, hours: hours, rest: rest, days: days };
    st.settings = st.settings || {};
    st.settings.advisorWeek = plan;
    writeState(st);
    return { existing: false, plan: plan };
  }

  function renderPlan(plan) {
    var out = "";
    (plan.days || []).forEach(function (d) {
      out += '<div style="padding:8px 0;border-bottom:1px solid rgba(0,0,0,.06)"><strong>' + esc(d.date) + "</strong>";
      if (d.rest) { out += ' <span class="badge muted">يوم راحة</span>'; }
      else if (!d.slots || !d.slots.length) { out += ' <span class="badge muted">مفيش بلوكات</span>'; }
      else {
        d.slots.forEach(function (s) {
          out += '<div style="margin-top:4px">• ' + esc(s.subject) + " — " + esc(s.focus) +
            ' <span class="hint">(' + esc(s.reason) + ")</span></div>";
        });
      }
      out += "</div>";
    });
    return out;
  }


  /* ---------- خطة الأسبوع من محرّك التخطيط (AzhariPlanner) ---------- */
  function buildSubjectsForEngines() {
    var idx = (window.AZHAR_LOG && window.AZHAR_LOG.lessonIndex) ? window.AZHAR_LOG.lessonIndex() : {};
    return subjects().map(function (s) {
      var ls = (idx[s.id] || []).map(function (l) { return { id: l.id, title: l.title }; });
      return { id: s.id, name: s.name, lessons: ls, lessonsTotal: ls.length || null };
    });
  }

  function analyticsReport() {
    if (!window.AzhariAnalytics || !window.AZHAR_LOG) return null;
    try {
      return window.AzhariAnalytics.analyze({
        answers: window.AZHAR_LOG.answers(),
        sessions: window.AZHAR_LOG.sessions(),
        subjects: buildSubjectsForEngines(),
        exams: exams().map(function (e) { return { subjectId: e.subjectId, date: e.date }; }),
        now: new Date().toISOString()
      });
    } catch (e) { return null; }
  }

  function plannerPlan() {
    var rep = analyticsReport();
    if (!rep || !window.AzhariPlanner) return null;
    try {
      return window.AzhariPlanner.plan({
        report: rep, now: new Date().toISOString(), exams: exams(), subjects: buildSubjectsForEngines()
      });
    } catch (e) { return null; }
  }

  function renderPlannerWeek(plan) {
    var h = "";
    if (plan.status === "needs-data") {
      return '<p class="hint" style="margin:0">' + esc(plan.summary || "لسه محتاجة بيانات أكتر عشان أعملك خطة حقيقية. أول ١٠ أسئلة في أي مادة كفاية للبداية.") + "</p>";
    }
    if (plan.today && plan.today.blocks && plan.today.blocks.length) {
      h += '<div style="margin-bottom:10px"><strong>النهاردة (' + esc(plan.today.dayName || plan.date) + ")</strong>";
      plan.today.blocks.forEach(function (b) {
        h += '<div style="margin-top:4px">• ' + esc(b.text || (b.subjectName + " — " + b.lessonTitle)) + "</div>";
      });
      h += "</div>";
    }
    (plan.week || []).forEach(function (d) {
      h += '<div style="padding:6px 0;border-bottom:1px solid rgba(0,0,0,.06)"><strong>' + esc(d.date) + "</strong>";
      if (d.rest) { h += ' <span class="badge muted">راحة</span>'; }
      else {
        (d.blocks || []).forEach(function (b) {
          h += '<div style="margin-top:3px">• ' + esc(b.subjectName) + " — " + esc(b.lessonTitle || "") +
            (b.questions ? ' <span class="hint">(' + b.questions + " أسئلة)</span>" : "") + "</div>";
        });
        if (!(d.blocks || []).length) h += ' <span class="hint">مفيش بلوكات</span>';
      }
      h += "</div>";
    });
    (plan.subjects || []).forEach(function (s) {
      if (s.feasible === false) {
        h += '<p class="hint" style="margin:8px 0 0">' + esc(s.subjectName || s.subjectId) + ": الخطة مش هتغطي المنهج كله بالمعدل الحالي — أقل حاجة «" +
          esc((s.minimum && s.minimum.her) || "الحد الأدنى") + "».</p>";
      }
    });
    if (plan.summary) h += '<p class="hint" style="margin:8px 0 0">' + esc(plan.summary) + "</p>";
    return h;
  }

  window.AZHAR_ADVISOR = {
    today: todayAdvice,
    week: weekPlan,
    planner: plannerPlan,
    renderPlanner: renderPlannerWeek,
    renderPlan: renderPlan,
    stats: function () { return stats((readState().log) || []); }
  };
  window.questionByCode = questionByCode;
})();
