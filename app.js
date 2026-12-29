/* معلمة الأزهر — منطق التطبيق. يعمل أوفلاين بالكامل، بدون أي طلب شبكة. */
(function () {
  "use strict";

  var STORE_KEY = "azhar-teacher-v1";
  var state = {
    route: "home",
    settings: { track: "model", madhhab: "shafii", oralQuran: "", oralArabic: "" },
    progress: { slots: {}, quizzes: {}, opened: {} },
    log: []
  };

  function load() {
    try { engCfg(); } catch (e) {}
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var d = JSON.parse(raw);
        if (d.settings) state.settings = Object.assign(state.settings, d.settings);
        if (d.progress) state.progress = Object.assign(state.progress, d.progress);
        if (d.log) state.log = d.log;
      }
    } catch (e) {}
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ settings: state.settings, progress: state.progress, log: state.log })); } catch (e) {}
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

  var KIND = {
    quran: "memorise", osoul1: "memorise", osoul2: "memorise", culture: "memorise", arabic2: "memorise",
    fiqh: "understand", arabic1: "understand", science: "understand", math: "understand",
    english: "understand", social: "understand", computer: "understand", art: "understand", advanced: "understand"
  };
  var PASS_LABEL = { "new": "أول مرة", d1: "مراجعة بعد يوم", d3: "مراجعة بعد ٣ أيام", d7: "مراجعة بعد أسبوع" };
  var PASS_GAP = { d1: 1, d3: 3, d7: 7 };

  function lessonList(sid) {
    var o = OUTLINE[sid], out = [];
    if (!o || !o.units) return out;
    o.units.forEach(function (u, ui) {
      (u.lessons || []).forEach(function (l, li) {
        out.push({ key: sid + ":" + ui + ":" + li, title: l.title, page: l.page });
      });
    });
    return out;
  }

  function pickLesson(sid, day, sim, usedToday) {
    usedToday = usedToday || {};
    var ls = lessonList(sid);
    if (!ls.length) return { title: "مراجعة من الكتاب الرسمي", pass: "new", key: null };
    var due = null, fresh = null;
    for (var i = 0; i < ls.length; i++) {
      if (usedToday[ls[i].key]) continue;
      var st = sim.lessons[ls[i].key];
      if (!st) { if (!fresh) fresh = ls[i]; continue; }
      var gaps = ["d7", "d3", "d1"];
      for (var g = 0; g < gaps.length; g++) {
        if (st.passes && st.passes[gaps[g]]) continue;
        var dueAt = addDays(st.first, PASS_GAP[gaps[g]]);
        if (day >= dueAt && !due) { due = { l: ls[i], pass: gaps[g] }; }
        break;
      }
    }
    if (due) return { title: due.l.title, pass: due.pass, key: due.l.key, page: due.l.page };
    if (fresh) return { title: fresh.title, pass: "new", key: fresh.key, page: fresh.page };
    return { title: ls[ls.length - 1].title, pass: "d7", key: ls[ls.length - 1].key, page: ls[ls.length - 1].page };
  }

  function markSim(sim, sid, day, pick) {
    if (!pick.key) return;
    var st = sim.lessons[pick.key];
    if (!st) { sim.lessons[pick.key] = { first: day, passes: {} }; st = sim.lessons[pick.key]; }
    if (pick.pass !== "new") {
      st.passes[pick.pass] = day;
      var order = ["d1", "d3", "d7"], idx = order.indexOf(pick.pass);
      for (var k = 0; k < idx; k++) if (!st.passes[order[k]]) st.passes[order[k]] = day;
    }
  }

  function weakBoost(sid) {
    var r = state.progress.quizzes && state.progress.quizzes[sid];
    var base = subj(sid) ? (subj(sid).weight || 4) : 4;
    if (subj(sid) && subj(sid).weak) base += 1;
    if (r && r.last != null && QUIZZES[sid]) {
      var pct = r.last / QUIZZES[sid].questions.length;
      if (pct < 0.6) base += 2; else if (pct > 0.85) base -= 1;
    }
    return Math.max(2, base);
  }

  function buildPlan() {
    var exams = activeExams();
    var bySub = {};
    exams.forEach(function (e) { if (!bySub[e.subjectId]) bySub[e.subjectId] = { id: e.subjectId, date: e.date }; });
    var subs = Object.keys(bySub).map(function (k) { return bySub[k]; });
    var examDates = {}; exams.forEach(function (e) { examDates[e.date] = true; });

    var days = [], d = CONFIG.termStart;
    while (d <= CONFIG.lastExam) { days.push(d); d = addDays(d, 1); }

    var sim = { lessons: JSON.parse(JSON.stringify(state.progress.lessons || {})) };
    var capacity = days.reduce(function (n, day) { return n + (examDates[day] ? 1 : SLOT_TIMES.length); }, 0);
    var wsum = subs.reduce(function (n, s) { return n + weakBoost(s.id); }, 0);
    var target = {}, doneCount = {};
    subs.forEach(function (s) {
      target[s.id] = Math.max(2, Math.round(weakBoost(s.id) * capacity / wsum));
      doneCount[s.id] = 0;
    });
    var lastDay = {};
    var plan = [];

    days.forEach(function (day) {
      var isExamDay = !!examDates[day];
      var tomorrow = addDays(day, 1);
      var locked = subs.filter(function (s) { return s.date === tomorrow; });
      var out = { date: day, weekday: weekdayOf(day), isExam: isExamDay, slots: [], dropped: [], locked: locked.length > 0 };

      if (locked.length) {
        var sid = locked[0].id, todayUsed = {};
        for (var i = 0; i < SLOT_TIMES.length; i++) {
          var pick = pickLesson(sid, day, sim, todayUsed);
          if (pick.key) todayUsed[pick.key] = 1;
          markSim(sim, sid, day, pick);
          out.slots.push({
            key: day + "-L" + i, subjectId: sid, title: shortName(sid) + " · " + pick.title,
            meta: SLOT_TIMES[i].label + " · " + PASS_LABEL[pick.pass] + " · امتحانه بكرة", minutes: 60
          });
        }
        lastDay[sid] = day;
        doneCount[sid] = (doneCount[sid] || 0) + SLOT_TIMES.length;
        out.dropped = subs.filter(function (s) { return s.date > tomorrow; })
          .map(function (s) { return shortName(s.id); }).slice(0, 3);
      } else if (isExamDay) {
        var nxt = subs.filter(function (s) { return s.date > day; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
        if (nxt) {
          var pk = pickLesson(nxt.id, day, sim);
          markSim(sim, nxt.id, day, pk);
          out.slots.push({
            key: day + "-E", subjectId: nxt.id, title: shortName(nxt.id) + " · " + pk.title,
            meta: "٦:٠٠ – ٧:٠٠ م · مراجعة خفيفة بعد الامتحان · " + PASS_LABEL[pk.pass], minutes: 60
          });
          lastDay[nxt.id] = day;
        }
      } else {
        var used = {}, kinds = {}, todayUsed = {};
        for (var j = 0; j < SLOT_TIMES.length; j++) {
          var cands = subs.filter(function (s) {
            if (used[s.id] || !(s.date > day)) return false;
            var gap = daysBetween(day, s.date);
            if (lastDay[s.id] === addDays(day, -1) && gap > 2) return false;
            return true;
          });
          if (!cands.length) break;
          var need = j === 0 ? null : (kinds.memorise ? "understand" : (kinds.understand ? "memorise" : null));
          var pool = cands;
          if (need) {
            var mixed = cands.filter(function (s) { return KIND[s.id] === need; });
            if (mixed.length) pool = mixed;
          }
          pool = pool.filter(function (s) {
            if (doneCount[s.id] < target[s.id]) return true;
            return daysBetween(day, s.date) <= 2;
          });
          if (!pool.length) break;
          pool.sort(function (a, b) {
            var sa = daysBetween(day, a.date) / weakBoost(a.id) - 2 * (doneCount[a.id] / target[a.id]);
            var sb = daysBetween(day, b.date) / weakBoost(b.id) - 2 * (doneCount[b.id] / target[b.id]);
            return sa - sb;
          });
          var pickS = pool[0];
          used[pickS.id] = true; kinds[KIND[pickS.id] || "understand"] = true; lastDay[pickS.id] = day;
          doneCount[pickS.id] = (doneCount[pickS.id] || 0) + 1;
          var pl = pickLesson(pickS.id, day, sim, todayUsed);
          if (pl.key) todayUsed[pl.key] = 1;
          markSim(sim, pickS.id, day, pl);
          out.slots.push({
            key: day + "-" + j, subjectId: pickS.id, title: shortName(pickS.id) + " · " + pl.title,
            meta: SLOT_TIMES[j].label + " · " + PASS_LABEL[pl.pass] + " · الامتحان " + fmtDate(pickS.date), minutes: 60
          });
        }
      }
      plan.push(out);
    });
    return plan;
  }

  function missedCount() {
    var plan = buildPlan(), t = todayISO(), n = 0;
    plan.forEach(function (d) { if (d.date < t) d.slots.forEach(function (s) { if (!state.progress.slots[s.key]) n++; }); });
    return n;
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

  function viewExamDay(sid) {
    var n = window.EXAMNOTES && EXAMNOTES[sid]; if (!n) return viewPlan();
    var s = subj(sid);
    header("plan", n.title);
    var h = '<button class="ghost-btn dark" data-route-go="plan" style="margin-bottom:16px">← رجوع للخطة</button>';
    h += '<div class="card"><h2 style="margin:0 0 10px;font-size:20px">' + esc(n.title) + '</h2>' +
      '<p class="hint" style="margin:0">' + esc(n.source) + '</p></div>';
    h += '<h2 class="section">أهم النقاط</h2><div class="card"><ul style="margin:0;padding-inline-start:20px;line-height:2">';
    n.summary.forEach(function (x) { h += '<li>' + esc(x) + '</li>'; });
    h += '</ul></div>';
    h += '<h2 class="section">أسئلة متوقعة وإجابتها</h2>';
    n.top.forEach(function (q, i) {
      h += '<div class="unit" data-unit="x' + i + '"><div class="unit-head"><strong>' + (i + 1) + '. ' + esc(q.q) + '</strong>' +
        '<span class="badge muted">' + esc(q.page) + '</span></div>' +
        '<div class="unit-body"><p style="margin:0;line-height:1.9">' + esc(q.a) + '</p></div></div>';
    });
    if (s) h += '<button class="ghost-btn dark" data-route-go="subject:' + sid + '" style="margin-top:14px">افتح دروس ' + esc(shortName(sid)) + '</button>';
    view.innerHTML = h;
    bind();
  }

  function viewPlan() {
    header("plan", "خطة المراجعة");
    var plan = buildPlan(), t = todayISO();
    var missed = 0;
    plan.forEach(function (d) { if (d.date < t) d.slots.forEach(function (s) { if (!state.progress.slots[s.key]) missed++; }); });
    var h = '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">' +
      'الخطة مبنية على الجدول: كل مادة بتاخد جلسات مراجعة قبل امتحانها، والأولوية للمادة اللي امتحانها أقرب. ' +
      'علامة ✔ بتتحفظ على الجهاز وبتفضل موجودة لما تفتح التطبيق تاني.</p></div>' +
      (missed ? '<div class="card tight" style="margin-bottom:16px;background:#fdf6e8"><strong>' + missed + ' جلسة فايتة.</strong> ' +
        '<span class="hint">مش هتتراكم في الآخر: الدرس اللي ما اتذاكرش بيفضل مستحق، فبيتحرك تلقائيًا لأقرب يوم مناسب.</span></div>' : '');
    plan.forEach(function (d) {
      var tag = d.isExam ? '<span class="tag">يوم امتحان</span>' : "";
      h += '<div class="plan-day"><div class="plan-side"><div class="plan-date">' + fmtDate(d.date) + (d.date === t ? " · النهارده" : "") + '</div>' +
        '<div class="plan-weekday">' + d.weekday + '</div>' + tag + '</div><div>';
      if (!d.slots.length) h += '<div class="slot"><div class="s-main"><div class="s-meta">راحة</div></div></div>';
      d.slots.forEach(function (s) { h += slotRow(s); });
      if (d.locked) h += '<p class="hint" style="margin:6px 0 0">آخر ٢٤ ساعة قبل الامتحان: اليوم كله للمادة دي. ' +
        (d.dropped && d.dropped.length ? 'اتأجل: ' + d.dropped.join('، ') : '') + '</p>';
      if (d.locked && d.slots.length && window.EXAMNOTES && EXAMNOTES[d.slots[0].subjectId]) {
        h += '<button class="ghost-btn dark" data-route-go="examday:' + d.slots[0].subjectId + '" style="margin-top:10px">' +
          '📋 ملخص ليلة الامتحان — ' + esc(shortName(d.slots[0].subjectId)) + '</button>';
      }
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
      '<p class="hint" style="margin:0 0 12px">' + (o && o.verified ? "المنهج من الكتاب الرسمي نفسه." : "لم يُستخرج المنهج بعد من الكتاب الرسمي — معروض كغير متحقق.") + '</p>' +
      (o && o.note ? '<p class="hint" style="margin:0 0 12px">' + esc(o.note) + '</p>' : '');
    h += '<div style="display:flex;gap:10px;flex-wrap:wrap;margin:4px 0 12px">' +
      '<button class="primary-btn" data-start="' + id + '" data-mode="practice">تدريب تكيفي</button>' +
      '<button class="ghost-btn dark" data-start="' + id + '" data-mode="mock">امتحان تجريبي</button>' +
      '<button class="ghost-btn dark" data-start="' + id + '" data-mode="essay">تدريب مقالي</button></div>';
    if (window.EXAMNOTES && EXAMNOTES[id]) {
      h += '<button class="ghost-btn dark" data-route-go="examday:' + id + '" style="margin-top:4px">📋 ملخص ليلة الامتحان</button>';
    }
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

  function paperMinutes(sid) {
    var e = (window.EXAMS || []).filter(function (x) { return x.subjectId === sid; })[0];
    if (!e || !e.start || !e.end) return null;
    var a = e.start.split(":"), b = e.end.split(":");
    var m = (+b[0] * 60 + +b[1]) - (+a[0] * 60 + +a[1]);
    return m > 0 ? m : null;
  }

  function mmss(sec) {
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60), s2 = sec % 60;
    return m + ":" + (s2 < 10 ? "0" : "") + s2;
  }

  function startQuizClock(st, mins, nq) {
    if (window.__qc) { clearInterval(window.__qc); window.__qc = null; }
    if (!mins) return;
    window.__qc = setInterval(function () {
      var el = document.getElementById("qclock"); if (!el) return;
      var used = (Date.now() - st.startedAt) / 1000;
      var left = mins * 60 - used;
      var per = mins * 60 / nq;
      var qused = (Date.now() - st.qStart) / 1000;
      el.className = "clock " + (left < 0 ? "over" : (qused > per * 1.5 ? "warn" : ""));
      el.innerHTML = (left < 0 ? "خلص وقت الورقة بزيادة " + mmss(-left) : "الباقي من وقت الورقة " + mmss(left)) +
        " · السؤال الحالي " + mmss(qused) + " من نحو " + Math.round(per) + " ثانية";
    }, 1000);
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
    if (!state.quiz || state.quiz.id !== id) state.quiz = { id: id, idx: 0, answers: [], done: false, startedAt: Date.now(), qStart: Date.now(), times: [] };
    if (!state.quiz.startedAt) state.quiz.startedAt = Date.now();
    if (!state.quiz.qStart) state.quiz.qStart = Date.now();
    var st = state.quiz;
    var h = '<button class="ghost-btn dark" data-route-go="quizzes" style="margin-bottom:16px">← رجوع</button>';

    if (st.done) {
      var score = st.answers.filter(function (a) { return a.correct; }).length;
      var prev = state.progress.quizzes[id] || { best: 0, attempts: 0 };
      prev.best = Math.max(prev.best || 0, score);
      prev.last = score; prev.attempts = (prev.attempts || 0) + 1; prev.at = new Date().toISOString();
      state.progress.quizzes[id] = prev; save();
      var tmin = paperMinutes(q.subjectId), used = Math.round((Date.now() - (st.startedAt || Date.now())) / 1000);
      var perTarget = tmin ? Math.round(tmin * 60 / q.questions.length) : null;
      h += '<div class="card"><h2 style="margin:0 0 10px">النتيجة: ' + score + ' / ' + q.questions.length + '</h2>' +
        (tmin ? '<p class="hint">الوقت المستغرق ' + mmss(used) + ' من ' + tmin + ' دقيقة (' + (used > tmin * 60 ? 'تجاوزت وقت الورقة بـ ' + mmss(used - tmin * 60) : 'داخل الوقت') + ').</p>' : '') +
        '<p class="hint">أفضل نتيجة محفوظة: ' + prev.best + ' من ' + q.questions.length + ' · عدد المحاولات: ' + prev.attempts + '</p>';
      st.answers.forEach(function (a, i) {
        var qq = q.questions[i];
        var tsec = (st.times && st.times[i]) || 0;
        var over = perTarget && tsec > perTarget * 1.5;
        h += '<div class="lesson"><span>' + (a.correct ? '✔' : '✘') + ' ' + esc(qq.q) +
          (tsec ? ' <span class="hint" style="opacity:.8">(' + mmss(tsec) + (over ? ' — أطول من المتوقع' : '') + ')</span>' : '') +
          '</span><span class="pg">' + esc(qq.page) + '</span></div>';
      });
      h += '<div style="margin-top:16px"><button class="primary-btn" data-retry="' + id + '">أعد الاختبار</button></div></div>';
      view.innerHTML = h; return bind();
    }

    var qq = q.questions[st.idx];
    var answered = st.answers.length > st.idx;
    var mins = paperMinutes(q.subjectId);
    if (mins) {
      h += '<div class="card tight" style="margin-bottom:12px"><div class="hint" style="margin:0 0 4px">⏱ زمن الورقة الرسمي ' + mins +
        ' دقيقة · ' + q.questions.length + ' سؤال · نحو ' + Math.round(mins * 60 / q.questions.length) + ' ثانية للسؤال</div>' +
        '<div id="qclock" class="clock"></div></div>';
    }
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
    startQuizClock(st, mins, q.questions.length);
  }

  /* ---------- محرك التدريب التكيفي ---------- */
  function engCfg() {
    if (!state.settings.engine) state.settings.engine = {
      recentPenaltyHours: 48, ladder: true, missDueDays: 1,
      intervals: [1, 3, 7, 14], practiceCount: 10, mockCount: 20, overFactor: 1.5
    };
    return state.settings.engine;
  }

  function subjectAccuracy(sid) {
    var n = 0, ok = 0;
    (state.log || []).forEach(function (r) { if (r.subjectId === sid) { n++; if (r.correct) ok++; } });
    return n ? ok / n : null;
  }

  function itemHistory(code) {
    var h = { n: 0, ok: 0, last: 0, secs: 0 };
    (state.log || []).forEach(function (r) {
      if (r.code !== code) return;
      h.n++; if (r.correct) h.ok++;
      var t = r.at ? Date.parse(r.at) : 0; if (t > h.last) h.last = t;
      h.secs += (r.secs || 0);
    });
    return h;
  }

  function itemScore(code, it) {
    var h = itemHistory(code), now = Date.now(), cfg = engCfg();
    var err = h.n ? 1 - (h.ok / h.n) : 0.6;
    var days = h.last ? (now - h.last) / 86400000 : 99;
    var due = Math.min(3, days / (cfg.intervals[0] || 1));
    var acc = subjectAccuracy(it.subjectId);
    var weak = acc == null ? 0.5 : (1 - acc);
    var recent = (h.last && (now - h.last) < cfg.recentPenaltyHours * 3600000) ? 1.2 : 0;
    return err * 3 + due * 1.2 + weak - recent;
  }

  function buildSession(sid, mode) {
    var cfg = engCfg();
    var codes = Object.keys(window.ITEMS || {}).filter(function (c) {
      var it = ITEMS[c];
      if (it.subjectId !== sid) return false;
      if (mode === "essay") return it.type === "essay";
      return it.type !== "essay";
    });
    var scored = codes.map(function (c) { return { c: c, s: itemScore(c, ITEMS[c]) }; });
    scored.sort(function (x, y) { return y.s - x.s; });
    var n = mode === "mock" ? Math.min(cfg.mockCount, scored.length) : Math.min(cfg.practiceCount, scored.length);
    var picked = scored.slice(0, n).map(function (x) { return x.c; });
    if (mode === "mock") {
      for (var i = picked.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)), t = picked[i]; picked[i] = picked[j]; picked[j] = t;
      }
    }
    return picked;
  }

  function startSession(sid, mode) {
    var queue = buildSession(sid, mode);
    if (!queue.length) { state.route = "subject:" + sid; return render(); }
    var mins = paperMinutes(sid);
    state.session = {
      sid: sid, mode: mode, queue: queue, idx: 0, answers: [],
      startedAt: Date.now(), qStart: Date.now(), times: [],
      limitSec: mode === "mock" && mins ? mins * 60 : null
    };
    state.route = "session";
    render();
  }

  function viewSession() {
    var ss = state.session;
    if (!ss) return viewQuizzes();
    var it = ITEMS[ss.queue[ss.idx]];
    if (!it) { ss.idx = 0; it = ITEMS[ss.queue[0]]; }
    var total = ss.queue.length;
    header("quizzes", (ss.mode === "mock" ? "امتحان تجريبي — " : (ss.mode === "essay" ? "تدريب مقالي — " : "تدريب تكيفي — ")) + shortName(ss.sid));
    if (ss.done) return viewSessionSummary();
    var h = '<div class="card tight" style="margin-bottom:12px"><div class="hint" style="margin:0 0 4px">سؤال ' + (ss.idx + 1) + ' من ' + total +
      ' · ' + (ss.mode === "mock" ? 'وضع الامتحان: بدون تصحيح قبل التسليم' : (ss.mode === "essay" ? 'وضع المقالي: كتابة ثم تقييم بالنموذج' : 'وضع التدريب: التصحيح بعد كل سؤال')) +
      (ss.limitSec ? ' · زمن الورقة ' + Math.round(ss.limitSec / 60) + ' دقيقة' : '') + '</div><div id="qclock" class="clock"></div></div>';
    var answered = ss.answers.length > ss.idx;
    h += '<div class="card"><h2 style="margin:0 0 16px;font-size:19px;line-height:1.7">' + esc(it.text) + '</h2>';
    if (it.type === "essay") {
      var ea = ss.answers[ss.idx];
      h += '<p class="hint" style="margin:0 0 8px">سؤال مقالي · اكتب إجابتك ثم قارنها بالنموذج وقيّم نفسك بنقاط الروبرك.</p>' +
        '<textarea id="essaybox" rows="7" style="width:100%;padding:12px;border-radius:10px;border:1px solid rgba(0,0,0,.15);font-family:inherit;font-size:15px" ' +
        (ea ? 'disabled' : '') + '>' + (ea && ea.written ? esc(ea.written) : '') + '</textarea>';
      if (!ea) {
        h += '<div style="margin-top:12px"><button class="primary-btn" data-essayshow="1">أظهر النموذج والتقييم</button></div>';
      } else {
        h += '<div class="card tight" style="margin-top:14px;background:#f7f9f7"><strong>النموذج:</strong>' +
          '<p style="margin:8px 0 0;line-height:1.9">' + esc(it.model || "") + '</p>' +
          '<p class="hint" style="margin:8px 0 0">' + esc(it.source || "") + ' — ' + esc(it.page) + '</p></div>';
        h += '<div class="card tight" style="margin-top:10px"><strong>التقييم:</strong>';
        (it.rubric || []).forEach(function (r, ri) {
          h += '<label style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid rgba(0,0,0,.06)">' +
            '<input type="checkbox" data-rub="' + ri + '"' + (ea.rub && ea.rub[ri] ? " checked" : "") + '>' +
            '<span style="flex:1">' + esc(r.point) + '</span><span class="badge muted">' + r.mark + '</span></label>';
        });
        h += '<p class="hint" style="margin:10px 0 0">الدرجة: ' + (ea.mark || 0) + ' من ' + (ea.total || 0) + '</p></div>';
        h += '<div style="margin-top:14px"><button class="primary-btn" data-essaysave="1">حفظ الدرجة والانتقال</button></div>';
      }
      h += '</div>';
      view.innerHTML = h;
      bind();
      return;
    }
    (it.options || []).forEach(function (o, i) {
      var cls = "option";
      if (answered && ss.mode !== "mock") {
        if (i === it.answer) cls += " correct";
        else if (i === ss.answers[ss.idx].chosen) cls += " wrong";
      } else if (answered && ss.mode === "mock" && i === ss.answers[ss.idx].chosen) cls += " correct";
      h += '<button class="' + cls + '" data-sopt="' + i + '" ' + (answered ? "disabled" : "") + '>' + esc(o) + '</button>';
    });
    if (answered && ss.mode !== "mock") {
      var a = ss.answers[ss.idx];
      h += '<div class="card tight" style="margin-top:14px;background:' + (a.correct ? "#eef7f2" : "#fdf0ea") + '">' +
        '<strong>' + (a.correct ? "إجابة صحيحة" : "الإجابة الصحيحة: " + esc(it.options[it.answer])) + '</strong>' +
        '<p class="hint" style="margin:6px 0 0">' + esc(it.explain) + ' <span style="opacity:.7">(' + esc(it.source) + ' — ' + esc(it.page) + ')</span></p></div>';
    }
    if (answered) {
      h += '<div style="margin-top:14px"><button class="primary-btn" data-snext="1">' + (ss.idx + 1 < total ? "السؤال التالي" : "اعرض النتيجة") + '</button></div>';
    }
    h += '</div>';
    view.innerHTML = h;
    bind();
    startQuizClock({ startedAt: ss.startedAt, qStart: ss.qStart }, ss.limitSec ? ss.limitSec / 60 : paperMinutes(ss.sid), total);
  }

  function viewSessionSummary() {
    var ss = state.session, total = ss.queue.length;
    var right = ss.answers.filter(function (a) { return a.correct; }).length;
    var used = Math.round((Date.now() - ss.startedAt) / 1000);
    var byLesson = {};
    ss.answers.forEach(function (a) {
      var it = ITEMS[ss.queue[a.i]];
      var k = it.quizId + " · " + (it.page || "");
      var o = byLesson[k] || (byLesson[k] = { n: 0, ok: 0 });
      o.n++; if (a.correct) o.ok++;
    });
    var weak = Object.keys(byLesson).map(function (k) { return { k: k, r: byLesson[k].ok / byLesson[k].n }; })
      .sort(function (x, y) { return x.r - y.r; }).slice(0, 3);
    var over = ss.answers.filter(function (a, i) { return (ss.times[i] || 0) > 90; }).length;
    var h = '<button class="ghost-btn dark" data-route-go="quizzes" style="margin-bottom:16px">← رجوع للاختبارات</button>';
    h += '<div class="card"><h2 style="margin:0 0 10px">النتيجة: ' + right + ' / ' + total + '</h2>' +
      '<p class="hint">الزمن المستغرق ' + mmss(used) + (ss.limitSec ? ' من ' + Math.round(ss.limitSec / 60) + ' دقيقة' : '') +
      ' · أسئلة أخذت وقتًا أطول من ٩٠ ثانية: ' + over + '</p></div>';
    h += '<h2 class="section">أضعف النقاط</h2><div class="card">';
    weak.forEach(function (w) { h += '<div class="lesson"><span>' + esc(w.k) + '</span><span class="pg">' + Math.round(w.r * 100) + '%</span></div>'; });
    h += '</div>';
    h += '<h2 class="section">التفصيل</h2><div class="card">';
    ss.answers.forEach(function (a, i) {
      var it = ITEMS[ss.queue[a.i]];
      h += '<div class="lesson"><span>' + (a.correct ? "✔" : "✘") + ' ' + esc(it.text.slice(0, 70)) +
        ' <span class="hint">(' + mmss(ss.times[i] || 0) + ')</span></span><span class="pg">' + esc(it.page) + '</span></div>';
    });
    h += '</div>';
    h += '<div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap"><button class="primary-btn" data-again="' + ss.sid + '" data-mode="' + ss.mode + '">جلسة أخرى</button>' +
      '<button class="ghost-btn dark" data-route-go="log">افتح السجل</button></div>';
    view.innerHTML = h;
    bind();
  }

  function recordAttempt(rec) {
    rec.at = new Date().toISOString();
    state.log = state.log || [];
    state.log.push(rec);
    if (state.log.length > 5000) state.log = state.log.slice(-5000);
    save();
  }

  function logStats() {
    var bySub = {}, total = 0, right = 0;
    (state.log || []).forEach(function (r) {
      total++; if (r.correct) right++;
      var s = bySub[r.subjectId] || (bySub[r.subjectId] = { n: 0, ok: 0, secs: 0 });
      s.n++; if (r.correct) s.ok++; s.secs += (r.secs || 0);
    });
    return { total: total, right: right, bySub: bySub };
  }

  function exportLog() {
    var payload = { exportedAt: new Date().toISOString(), settings: state.settings, progress: state.progress, log: state.log || [] };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "azhar-log-" + todayISO() + ".json";
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  /* ---------- الإعدادات: جدول واحد يولّد الشاشة وشرح «كيف يعمل» ---------- */
  function getPath(path) {
    var parts = path.split("."), o = state.settings;
    for (var i = 0; i < parts.length; i++) {
      if (o == null) return undefined;
      if (parts[i] === "*") return undefined;
      o = o[parts[i]];
    }
    return o;
  }
  function setPath(path, val) {
    var parts = path.split("."), o = state.settings;
    for (var i = 0; i < parts.length - 1; i++) {
      if (o[parts[i]] == null) o[parts[i]] = {};
      o = o[parts[i]];
    }
    o[parts[parts.length - 1]] = val;
    save();
  }

  function settingsSpec() {
    var spec = [
      { g: "محرك التدريب", k: "engine.practiceCount", label: "عدد أسئلة جلسة التدريب", type: "num", min: 5, max: 30, def: 10,
        help: "عدد الأسئلة في كل جلسة تدريب تكيفي." },
      { g: "محرك التدريب", k: "engine.mockCount", label: "عدد أسئلة الامتحان التجريبي", type: "num", min: 10, max: 40, def: 20,
        help: "عدد الأسئلة في الامتحان التجريبي للورقة." },
      { g: "محرك التدريب", k: "engine.recentPenaltyHours", label: "عقوبة التكرار القريب (ساعات)", type: "num", min: 0, max: 168, def: 48,
        help: "السؤال الذي أُجيب عنه خلال هذه المدة يقل ترتيبه في الجلسة التالية." },
      { g: "محرك التدريب", k: "engine.intervals.0", label: "أول فاصل مراجعة (أيام)", type: "num", min: 1, max: 7, def: 1,
        help: "أساس حساب الاستحقاق: كلما مرّ أكثر من هذا العدد من الأيام على السؤال ارتفعت أولويته." },
      { g: "محرك التدريب", k: "engine.overFactor", label: "حد التحذير الزمني (مضاعف زمن السؤال)", type: "num", min: 1, max: 3, step: 0.1, def: 1.5,
        help: "متى يتحول لون الساعة إلى تحذير: عند تجاوز زمن السؤال بهذا المضاعف." },
      { g: "المواد", k: "madhhab", label: "مذهب الفقه", type: "select", options: [["shafii", "شافعي"], ["hanafi", "حنفي"], ["maliki", "مالكي"]],
        help: "يحدد كتاب الفقه المعروض في المادة." },
      { g: "الامتحانات الشفوية", k: "oralQuran", label: "تاريخ الشفوي — القرآن", type: "text",
        help: "يُعرض في الخطة. اتركه فارغًا حتى يتحدد." },
      { g: "الامتحانات الشفوية", k: "oralArabic", label: "تاريخ الشفوي — المطالعة", type: "text",
        help: "يُعرض في الخطة. اتركه فارغًا حتى يتحدد." }
    ];
    SUBJECTS.forEach(function (s) {
      spec.push({ g: "أوزان المواد", k: "weights." + s.id, label: s.name + " — الوزن", type: "num", min: 1, max: 10, def: s.weight,
        help: "وزن المادة في توزيع جلسات الخطة. الأعلى يعني أولوية أكبر." });
      spec.push({ g: "أوزان المواد", k: "weights." + s.id + "_weak", label: s.name + " — مادة ضعيفة", type: "bool", def: !!s.weak,
        help: "يضاعف أولويتها في الخطة." });
    });
    return spec;
  }

  function specValue(e) {
    var v = getPath(e.k);
    if (v === undefined && e.def !== undefined) return e.def;
    if (v === undefined && e.type === "num") return "";
    return v;
  }

  function viewSettings() {
    header("settings", "الإعدادات");
    var spec = settingsSpec(), groups = {}, order = [];
    spec.forEach(function (e) { if (!groups[e.g]) { groups[e.g] = []; order.push(e.g); } groups[e.g].push(e); });
    var h = '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">كل إعداد هنا يقرأه المحرك فعليًا؛ لا يوجد مفتاح بلا أثر. القيم تُحفظ على الجهاز.</p></div>';
    order.forEach(function (g) {
      h += '<h2 class="section">' + esc(g) + '</h2><div class="card">';
      groups[g].forEach(function (e) {
        var v = specValue(e);
        h += '<div style="padding:10px 0;border-bottom:1px solid rgba(0,0,0,.06)">' +
          '<div style="display:flex;justify-content:space-between;gap:14px;align-items:center;flex-wrap:wrap">' +
          '<div style="flex:1;min-width:220px"><strong>' + esc(e.label) + '</strong>' +
          '<div class="hint" style="margin-top:4px">' + esc(e.help || "") + '</div></div><div>';
        if (e.type === "bool") {
          h += '<button class="' + (v ? "primary-btn" : "ghost-btn dark") + '" data-set="' + e.k + '" data-type="bool" data-val="' + (v ? "0" : "1") + '">' + (v ? "مفعّل" : "موقوف") + '</button>';
        } else if (e.type === "select") {
          h += '<select data-set="' + e.k + '" data-type="select" style="padding:8px;border-radius:8px">';
          e.options.forEach(function (o) { h += '<option value="' + o[0] + '"' + (v === o[0] ? " selected" : "") + '>' + esc(o[1]) + '</option>'; });
          h += '</select>';
        } else if (e.type === "text") {
          h += '<input type="date" data-set="' + e.k + '" data-type="text" value="' + esc(v || "") + '" style="padding:8px;border-radius:8px">';
        } else {
          h += '<input type="number" data-set="' + e.k + '" data-type="num" min="' + (e.min || 0) + '" max="' + (e.max || 999) + '" step="' + (e.step || 1) + '" value="' + (v === "" ? "" : v) + '" style="width:90px;padding:8px;border-radius:8px">';
        }
        h += '</div></div></div>';
      });
      h += '</div>';
    });
    h += '<div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap"><button class="primary-btn" data-route-go="how">كيف يعمل التطبيق؟</button>' +
      '<button class="ghost-btn dark" data-logexport2="1">تصدير النتائج والإعدادات</button></div>';
    view.innerHTML = h;
    bind();
    Array.prototype.forEach.call(view.querySelectorAll("[data-set]"), function (el) {
      var ev = el.getAttribute("data-type") === "bool" ? "click" : "change";
      el.addEventListener(ev, function () {
        var k = el.getAttribute("data-set"), t = el.getAttribute("data-type"), val;
        if (t === "bool") val = el.getAttribute("data-val") === "1";
        else if (t === "num") val = el.value === "" ? undefined : Number(el.value);
        else val = el.value;
        setPath(k, val);
        if (t === "bool") render();
      });
    });
    var ex2 = view.querySelector("[data-logexport2]");
    if (ex2) ex2.addEventListener("click", exportLog);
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
      var sc = 0, hits = 0;
      qs.forEach(function (t) {
        var f = d.tf[t] || 0;
        if (!f) return;
        hits++;
        var idf = Math.log(1 + IDX.n / (1 + (IDX.df[t] || 0)));
        sc += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / Math.max(1, IDX.avg)));
      });
      var tl = normAr(d.title);
      qs.forEach(function (t) { if (tl.indexOf(t) >= 0) sc += 0.9; });
      if (d.kind === "lesson") sc *= 1.15;
      return { d: d, sc: sc, hits: hits };
    }).filter(function (x) {
      var need = qs.length >= 3 ? 2 : 1;
      return x.sc >= 1.2 && x.hits >= need;
    });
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
        state.quiz.times = state.quiz.times || [];
        state.quiz.times[state.quiz.idx] = Math.round((Date.now() - (state.quiz.qStart || Date.now())) / 1000);
        recordAttempt({
          code: (window.itemCode ? itemCode(state.quiz.id, state.quiz.idx) : state.quiz.id + ":q" + (state.quiz.idx + 1)),
          subjectId: q.subjectId, chosen: i, correct: i === qq.answer,
          secs: state.quiz.times[state.quiz.idx], mode: "practice"
        });
        render();
      });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-next]"), function (b) {
      b.addEventListener("click", function () {
        state.quiz.idx++;
        state.quiz.qStart = Date.now();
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
    if (window.__qc) { clearInterval(window.__qc); window.__qc = null; }
    try { if (location.hash.slice(1) !== state.route) history.replaceState(null, "", "#" + state.route); } catch (e) {}
    if (state.route.indexOf("subject:") === 0) return viewSubject(state.route.split(":")[1]);
    if (state.route.indexOf("quiz:") === 0) return viewQuiz(state.route.split(":")[1]);
    if (state.route === "home") return viewHome();
    if (state.route === "schedule") return viewSchedule();
    if (state.route === "plan") return viewPlan();
    if (state.route.indexOf("examday:") === 0) return viewExamDay(state.route.split(":")[1]);
    if (state.route === "log") return viewLog();
    if (state.route === "session") return viewSession();
    if (state.route === "settings") return viewSettings();
    if (state.route === "how") return viewHow();
    if (state.route.indexOf("practice:") === 0) return startSession(state.route.split(":")[1], "practice");
    if (state.route.indexOf("mock:") === 0) return startSession(state.route.split(":")[1], "mock");
    if (state.route.indexOf("essay:") === 0) return startSession(state.route.split(":")[1], "essay");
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
