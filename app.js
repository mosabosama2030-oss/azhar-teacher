/* معلمة الأزهر — منطق التطبيق. يعمل أوفلاين بالكامل، بدون أي طلب شبكة. */
(function () {
  "use strict";

  var STORE_KEY = "azhar-teacher-v1";
  var state = {
    route: "home",
    settings: { track: "regular", madhhab: "hanafi" },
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
    { label: "٤:٠٠ – ٥:٣٠ م", minutes: 90 },
    { label: "٦:٠٠ – ٧:٣٠ م", minutes: 90 },
    { label: "٨:٠٠ – ٩:٠٠ م", minutes: 60 }
  ];

  function buildPlan() {
    var exams = activeExams();
    var bySubject = {};
    exams.forEach(function (e) {
      if (!bySubject[e.subjectId]) bySubject[e.subjectId] = { id: e.subjectId, date: e.date, title: e.title };
    });
    var subjects = Object.keys(bySubject).map(function (k) { return bySubject[k]; });
    var weights = {};
    subjects.forEach(function (s) {
      var w = subj(s.id) ? subj(s.id).weight : 4;
      weights[s.id] = { total: Math.max(2, Math.round(w * 1.2)), done: 0 };
    });
    var examDates = {}; exams.forEach(function (e) { examDates[e.date] = true; });
    var plan = [], d = CONFIG.termStart;
    while (d <= CONFIG.lastExam) {
      var isExamDay = !!examDates[d];
      var day = { date: d, weekday: weekdayOf(d), isExam: isExamDay, slots: [] };
      if (isExamDay) {
        var next = subjects.filter(function (s) { return s.date > d; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
        if (next) day.slots.push({ key: d + "-0", subjectId: next.id, title: "بعد الامتحان: مراجعة " + shortName(next.id), meta: "٦:٠٠ – ٧:٣٠ م · مراجعة خفيفة", minutes: 60 });
      } else {
        var used = {};
        for (var i = 0; i < SLOT_TIMES.length; i++) {
          var cands = subjects.filter(function (s) {
            return s.date > d && !used[s.id] && weights[s.id].done < weights[s.id].total;
          }).sort(function (a, b) {
            if (a.date !== b.date) return a.date < b.date ? -1 : 1;
            return weights[b.id].done - weights[a.id].done;
          });
          if (!cands.length) break;
          var pick = cands[0];
          used[pick.id] = true; weights[pick.id].done++;
          day.slots.push({
            key: d + "-" + i, subjectId: pick.id,
            title: shortName(pick.id),
            meta: SLOT_TIMES[i].label + " · امتحانه " + fmtDate(pick.date) + " (" + daysBetween(d, pick.date) + " يوم)",
            minutes: SLOT_TIMES[i].minutes
          });
        }
      }
      plan.push(day);
      d = addDays(d, 1);
    }
    return plan;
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
    view.innerHTML = h;
    bind();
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
        (u.lessons || []).forEach(function (l) {
          h += '<div class="lesson"><span>' + esc(l.title) + '</span><span class="pg">ص ' + l.page + '</span></div>';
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
    var h = '<div class="card empty"><div class="big">✎</div><div>بنك الأسئلة بيتجهز.</div>' +
      '<p class="hint" style="margin-top:8px">كل سؤال لازم إجابته تكون من الكتاب الرسمي بصفحته، مش من الذاكرة. ' +
      'لما أسئلة أول مادة تخلص هتلاقيها هنا، والنتيجة بتتحفظ وتظهر في صفحة التقدم.</p></div>';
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
    h += '<h2 class="section">بالمواد</h2><div class="card">';
    Object.keys(per).forEach(function (k) {
      h += '<div class="lesson"><span>' + esc(shortName(k)) + '</span><span class="pg">' + per[k] + ' جلسة</span></div>';
    });
    if (!Object.keys(per).length) h += '<p class="hint">لسه مفيش جلسات متعلمة.</p>';
    h += '</div>';
    view.innerHTML = h;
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
    if (state.route === "home") return viewHome();
    if (state.route === "schedule") return viewSchedule();
    if (state.route === "plan") return viewPlan();
    if (state.route === "subjects") return viewSubjects();
    if (state.route === "quizzes") return viewQuizzes();
    if (state.route === "progress") return viewProgress();
    return viewHome();
  }

  function boot() {
    load();
    var h = decodeURIComponent((location.hash || "").slice(1));
    if (h) state.route = h;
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
