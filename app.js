/* معلمة الأزهر — منطق التطبيق. يعمل أوفلاين بالكامل، بدون أي طلب شبكة. */
(function () {
  "use strict";

  var STORE_KEY = "azhar-teacher-v1";
  /* أرقام عربية للعرض — app-screens.js عنده arD لكنه مش في نطاق الملف ده */
  var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return AR_DIGITS.charAt(+d); }); }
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
      /* أول تشغيل أو بعد مسح بيانات المتصفح: الحالة بتيجي من ملف في مجلد التطبيق */
      if (!raw && window.AZHAR && window.AZHAR.store) {
        var disk = window.AZHAR.store.read();
        if (disk) raw = JSON.stringify(disk);
      }
      if (raw) {
        var d = JSON.parse(raw);
        if (d.settings) state.settings = Object.assign(state.settings, d.settings);
        if (d.progress) state.progress = Object.assign(state.progress, d.progress);
        if (d.log) state.log = d.log;
      }
    } catch (e) {}
  }
  function save() {
    var payload = { settings: state.settings, progress: state.progress, log: state.log };
    try { localStorage.setItem(STORE_KEY, JSON.stringify(payload)); } catch (e) {}
    /* نسخة على القرص جوه مجلد التطبيق، عشان البيانات تفضل لو المتصفح اتمسح */
    try { if (window.AZHAR && window.AZHAR.store) window.AZHAR.store.write(payload); } catch (e) {}
  }

  /* ---------- تتبّع الأسئلة المتجاوبة ---------- */
  /* خريطة كود السؤال → آخر إجابة عليه. مصدرها الحالة المحفوظة، فبتفضل موجودة بعد الترقية
     وبعد قفل التطبيق. بتستخدمها شاشة الأخطاء، وشارة «اتحل»، وترتيب بداية أي جلسة. */
  function answeredMap() {
    if (!state.progress) state.progress = {};
    if (!state.progress.answered) state.progress.answered = {};
    return state.progress.answered;
  }
  function answeredEntry(code) {
    var a = answeredMap()[code];
    return (a && a.at) ? a : null;
  }
  function isAnswered(code) { return !!answeredEntry(code); }
  function answeredInQuiz(quizId) {
    var m = answeredMap(), n = 0;
    Object.keys(m).forEach(function (c) { if (c.indexOf(quizId + ":q") === 0 && m[c] && m[c].at) n++; });
    return n;
  }
  /* الأسئلة اللي آخر إجابة عليها كانت غلط — دي مادة صفحة الأخطاء */
  function wrongCodes() {
    var m = answeredMap(), out = [];
    Object.keys(m).forEach(function (c) {
      var e = m[c];
      if (!e || !e.at || e.ok) return;
      if (!ITEMS[c]) return;              /* سؤال اتشال من المنهج في نسخة أحدث */
      out.push(c);
    });
    out.sort(function (x, y) { return (m[y].at || "") < (m[x].at || "") ? -1 : 1; });
    return out;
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

  /* نص إنجليزي جوه صفحة عربية: بياخد اتجاه LTR لو حروفه اللاتينية أكتر من العربية،
     وإلا النقطة والأقواس بتطلع في المكان الغلط (".worship on Earth" بدل "worship on Earth."). */
  function isLatin(t) {
    var s2 = String(t == null ? "" : t);
    var lat = (s2.match(/[A-Za-z]/g) || []).length;
    var ar = (s2.match(/[\u0600-\u06FF]/g) || []).length;
    return lat > ar;
  }
  function escDir(t, cls) {
    var s2 = esc(t);
    return isLatin(t) ? '<span dir="ltr" class="' + (cls || '') + '" style="display:block;text-align:left">' + s2 + '</span>' : s2;
  }
  /* زر قراءة بصوت: الشكل هنا، والنطق نفسه في speech.js. لو الملف مش محمّل، الزر ما يظهرش. */
  function spk(kind, text, label) {
    if (!window.AZHAR_SPEECH || typeof window.AZHAR_SPEECH.btn !== "function") return "";
    return window.AZHAR_SPEECH.btn(kind, text, label);
  }
  function spkRow(kind, text, label) {
    var b = spk(kind, text, label);
    return b ? '<div class="azh-speak-row">' + b + '</div>' : "";
  }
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

  /* نوع مصدر المادة: كتب الأزهر الرسمية أو منهج الوزارة للمواد التي لا كتاب أزهري لها. */
  function srcTypeOf(sid) {
    var o = (typeof OUTLINE !== "undefined" && OUTLINE) ? OUTLINE[sid] : null;
    return (o && o.sourceType) || "azhar";
  }
  function srcAllowed(sid) {
    var s = state.settings.sources || {}, t = srcTypeOf(sid);
    if (t === "ministry") return s.ministry !== false;
    if (t === "external") return s.external !== false;
    return s.azhar !== false;
  }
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
  function planCfg() {
    var p = state.settings.plan || {};
    return {
      hours: Math.min(6, Math.max(1, p.hours == null ? 3 : p.hours)),
      start: /^\d{1,2}:\d{2}$/.test(p.start || "") ? p.start : "16:00",
      rest: p.rest === undefined ? "friday" : p.rest
    };
  }

  function hhmm12(m) {
    var h = Math.floor(m / 60) % 24, mm = m % 60;
    return clock(pad(h) + ":" + pad(mm));
  }

  /* مواعيد الجلسات تُحسب من إعدادات الخطة: عدد الساعات وبداية أول جلسة، بفاصل ساعة بين الجلستين. */
  function slots() {
    var cfg = planCfg(), out = [], base = minutes(cfg.start);
    for (var i = 0; i < cfg.hours; i++) {
      var a = base + i * 120;
      out.push({ label: hhmm12(a) + " – " + hhmm12(a + 60), minutes: 60 });
    }
    return out;
  }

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
    var SLOTS = slots(), pcfg = planCfg();
    var exams = activeExams();
    var bySub = {};
    exams.forEach(function (e) { if (!bySub[e.subjectId]) bySub[e.subjectId] = { id: e.subjectId, date: e.date }; });
    var subs = Object.keys(bySub).map(function (k) { return bySub[k]; });
    var examDates = {}; exams.forEach(function (e) { examDates[e.date] = true; });

    var days = [], d = CONFIG.termStart;
    while (d <= CONFIG.lastExam) { days.push(d); d = addDays(d, 1); }

    var sim = { lessons: JSON.parse(JSON.stringify(state.progress.lessons || {})) };
    var capacity = days.reduce(function (n, day) { return n + (examDates[day] ? 1 : SLOTS.length); }, 0);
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

      /* يوم الراحة الأسبوعي: لا جلسات فيه إلا لو كان يوم امتحان. */
      if (!isExamDay && pcfg.rest !== "none" && weekdayOf(day) === pcfg.rest) {
        out.rest = true;
        plan.push(out);
        return;
      }

      if (locked.length) {
        var sid = locked[0].id, todayUsed = {};
        for (var i = 0; i < SLOTS.length; i++) {
          var pick = pickLesson(sid, day, sim, todayUsed);
          if (pick.key) todayUsed[pick.key] = 1;
          markSim(sim, sid, day, pick);
          out.slots.push({
            key: day + "-L" + i, subjectId: sid, title: shortName(sid) + " · " + pick.title,
            meta: SLOTS[i].label + " · " + PASS_LABEL[pick.pass] + " · امتحانه بكرة", minutes: 60
          });
        }
        lastDay[sid] = day;
        doneCount[sid] = (doneCount[sid] || 0) + SLOTS.length;
        out.dropped = subs.filter(function (s) { return s.date > tomorrow; })
          .map(function (s) { return shortName(s.id); }).slice(0, 3);
      } else if (isExamDay) {
        var nxt = subs.filter(function (s) { return s.date > day; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
        if (nxt) {
          var pk = pickLesson(nxt.id, day, sim);
          markSim(sim, nxt.id, day, pk);
          out.slots.push({
            key: day + "-E", subjectId: nxt.id, title: shortName(nxt.id) + " · " + pk.title,
            meta: (SLOTS[1] || SLOTS[0]).label + " · مراجعة خفيفة بعد الامتحان · " + PASS_LABEL[pk.pass], minutes: 60
          });
          lastDay[nxt.id] = day;
        }
      } else {
        var used = {}, kinds = {}, todayUsed = {};
        for (var j = 0; j < SLOTS.length; j++) {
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
            meta: SLOTS[j].label + " · " + PASS_LABEL[pl.pass] + " · الامتحان " + fmtDate(pickS.date), minutes: 60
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
      '<p class="hint" style="margin:0 0 8px">الشفوي: يُعقد أثناء فترة الامتحانات التحريرية ١٣–٢٠ يناير ٢٠٢٧، والمواعيد تُعلن في المعهد.</p>' +
      '<p class="hint" style="margin:0 0 12px">مفيش امتحانات عملية في الشهادة الإعدادية الأزهرية — الجدول الرسمي تحريري بس. سجّل موعد الشفهي هنا لما المعهد يعلنه، وهيظهر في الجدول والخطة.</p>' +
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
    var hidden = SUBJECTS.filter(function (s) { return !srcAllowed(s.id); });
    var h = "";
    if (hidden.length) {
      h += '<div class="card tight" style="margin-bottom:16px;background:#fdf6e8"><span class="hint">' +
        'مخفي حسب إعدادات المصادر: ' + hidden.map(function (s) { return s.name; }).join("، ") +
        ' <button class="ghost-btn dark" data-route-go="settings" style="margin-inline-start:8px">الإعدادات</button></span></div>';
    }
    h += '<div class="grid auto">';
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
    var hasBank = !!(window.QUIZZES && QUIZZES[id] && (QUIZZES[id].questions || []).length);
    var hasEssay = hasBank && ((QUIZZES[id].questions || []).some(function (q) { return q.type === "essay"; }) || (QUIZZES[id].essays || []).length > 0);
    if (hasBank) {
      h += '<div style="display:flex;gap:10px;flex-wrap:wrap;margin:4px 0 12px">' +
        '<button class="primary-btn" data-start="' + id + '" data-mode="practice">تدريب تكيفي</button>' +
        '<button class="ghost-btn dark" data-start="' + id + '" data-mode="mock">امتحان تجريبي</button>' +
        (hasEssay ? '<button class="ghost-btn dark" data-start="' + id + '" data-mode="essay">تدريب مقالي</button>' : '') + '</div>';
    } else {
      /* مادة بلا بنك: لا نعرض أزرار تدريب لا تؤدي إلى شيء */
      h += '<div style="display:flex;gap:10px;flex-wrap:wrap;margin:4px 0 12px">' +
        '<button class="chip-off" disabled aria-disabled="true"><span class="chip-lock" aria-hidden="true">🔒</span>تدريب تكيفي</button>' +
        '<button class="chip-off" disabled aria-disabled="true"><span class="chip-lock" aria-hidden="true">🔒</span>امتحان تجريبي</button>' +
        '<button class="chip-off" disabled aria-disabled="true"><span class="chip-lock" aria-hidden="true">🔒</span>تدريب مقالي</button></div>' +
        '<p class="hint" style="margin:0 0 12px">التدريب يفتح أول ما يدخل بنك أسئلة موثق للمادة دي.</p>';
    }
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
        /* ترتيب الدراسة: الدروس اللي ليها studyRank الأول (من ملف ترتيب الدراسة)،
           والباقي بترتيب الكتاب. المفتاح بيفضل رقم الدرس الأصلي عشان الجسم ما يتلخبطش. */
        var ordered = (u.lessons || []).map(function (l, li) { return { l: l, li: li }; });
        ordered.sort(function (a, b) {
          var ra = typeof a.l.studyRank === "number" ? a.l.studyRank : null;
          var rb = typeof b.l.studyRank === "number" ? b.l.studyRank : null;
          if (ra === null && rb === null) return a.li - b.li;
          if (ra === null) return 1;
          if (rb === null) return -1;
          return ra - rb;
        });
        ordered.forEach(function (pair) {
          var l = pair.l, li = pair.li;
          var key = id + ':' + i + ':' + li;
          var has = !!LESSONS[key];
          var ev = l.examEvidence;
          var evLine = (ev && (ev.questions || ev.papers))
            ? '<span class="badge muted" style="margin-inline-start:6px">ظهر في ' + arNum(ev.questions) + ' سؤال في ' + arNum(ev.papers) + ' ورقة</span>'
            : '';
          h += '<div class="lesson"><span>' + esc(l.title) + evLine + '</span><span class="pg">ص ' + l.page +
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

  /* سطر المصدر: لا نكرر رقم الصفحة لو كان مذكورًا داخل اسم المصدر */
  function srcLine(it) {
    var s = String(it.source || "").trim(), p = String(it.page || "").trim();
    if (!p) return s;
    if (s.indexOf(p) >= 0) return s;
    /* بنك التحفيظ مرجعه رقم آية مش صفحة: لو المصدر بيذكر نفس الآية، مش نكرّرها */
    var m = /^آية\s+(\S+)/.exec(p);
    if (m && s.indexOf("الآية " + m[1]) >= 0) return s;
    return s ? s + " — " + p : p;
  }

  function viewQuizzes() {
    header("quizzes", "الاختبارات");
    var all = Object.keys(QUIZZES);
    var ids = all.filter(function (id) { return srcAllowed(QUIZZES[id].subjectId); });
    var wrongN = wrongCodes().length;
    var h = '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">كل سؤال إجابته من نص الكتاب الرسمي بصفحته. النتيجة بتتحفظ على الجهاز.</p>' +
      '<div style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap"><button class="primary-btn" data-route-go="errors">صفحة الأخطاء' +
      (wrongN ? ' (' + arNum(wrongN) + ')' : '') + '</button>' +
      '<button class="ghost-btn dark" data-route-go="analytics">التحليلات والتقارير</button></div></div>';
    if (all.length && ids.length < all.length) {
      h += '<div class="card tight" style="margin-bottom:16px;background:#fdf6e8"><span class="hint">' +
        'مخفي حسب إعدادات المصادر: ' + (all.length - ids.length) + ' بنك أسئلة من أصل ' + all.length + '. ' +
        '<button class="ghost-btn dark" data-route-go="settings" style="margin-inline-start:8px">الإعدادات</button></span></div>';
    }
    if (!ids.length) {
      h += '<div class="card empty"><div class="big">✎</div><div>بنك الأسئلة بيتجهز.</div></div>';
      view.innerHTML = h; return bind();
    }
    h += '<div class="grid auto">';
    ids.forEach(function (id) {
      var q = QUIZZES[id], r = state.progress.quizzes[id], doneN = answeredInQuiz(id);
      h += '<div class="subj-card" data-quiz="' + id + '"><div class="subj-icon">✎</div>' +
        '<div class="subj-name">' + esc(q.title) + '</div>' +
        '<div class="subj-meta">' + q.questions.length + ' سؤال' + ((q.essays || []).length ? ' · ' + q.essays.length + ' مقالي' : '') + ' · ' + esc(q.source) + '</div>' +
        (doneN ? '<span class="badge ok">اتحل ' + arNum(doneN) + ' من ' + arNum(q.questions.length) + '</span>' : '') +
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
      '<h2 style="margin:0 0 16px;font-size:19px;line-height:1.7">' + esc(qq.q) + '</h2>' +
      spkRow("q", qq.q);
    /* سؤال مقالي أو بلا خيارات: يتعرض كسؤال مفتوح بدل ما الشاشة تقع.
       data-normalize بينقل أغلبها لمجموعة essays، لكن مش كلها، وأي سؤال جديد ممكن يوصل هنا. */
    var opts = (qq && qq.options) || [];
    if (!opts.length) {
      h += '<div class="card tight" style="margin-bottom:12px"><p class="hint" style="margin:0">' +
        'السؤال ده مقالي — اكتب إجابتك في الورقة، وبعدين قارنها بالإجابة النموذجية اللي تحت.</p></div>';
      if (qq && qq.model) h += '<div class="card tight"><div class="hint" style="margin:0 0 6px">الإجابة النموذجية</div><div>' + esc(qq.model) + '</div>' + spkRow("a", qq.model) + '</div>';
      h += '<button class="primary-btn" data-next="1" style="margin-top:12px">التالي</button>';
      view.innerHTML = h; bind(); return;
    }
    opts.forEach(function (o, i) {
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
        '<p class="hint" style="margin:6px 0 0">' + esc(qq.explain) + ' <span style="opacity:.7">(' + esc(qq.page) + ')</span></p>' +
        spkRow("a", (a.correct ? "إجابة صحيحة. " : "الإجابة الصحيحة: " + qq.options[qq.answer] + ". ") + (qq.explain || "")) + '</div>' +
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
      if (it.dup) return false;              /* بند مكرر حرفيًا: لا يدخل جلسة تدريب */
      if (!srcAllowed(it.subjectId)) return false;
      if (mode === "essay") return it.type === "essay";
      if (mode === "mock") return it.type !== "essay";
      var pm = cfg.mode || "mixed";
      if (pm === "mcq") return it.type !== "essay";
      if (pm === "essay") return it.type === "essay";
      return true;
    });
    var scored = codes.map(function (c) { return { c: c, s: itemScore(c, ITEMS[c]) }; });
    /* التدريب بياخد الأسئلة اللي لسه ما اتجاوبتش الأول، وبعد كده يرتّبها بالأهمية.
       الامتحان التجريبي زي ما هو: كل الأسئلة بتدخل. */
    scored.sort(function (x, y) {
      if (mode !== "mock") {
        var ax = isAnswered(x.c) ? 1 : 0, ay = isAnswered(y.c) ? 1 : 0;
        if (ax !== ay) return ax - ay;
      }
      return y.s - x.s;
    });
    var n = mode === "mock" ? Math.min(cfg.mockCount, scored.length) : Math.min(cfg.practiceCount, scored.length);
    var picked = scored.slice(0, n).map(function (x) { return x.c; });
    /* التدريب (مش الامتحان) بيبدأ بالأسئلة اللي لسه ما اتجاوبتش، والمتجاوب بيروح لآخر الطابور
       عشان الطالبة تكمّل من حيث وقفت بدل ما تعيد من الأول. */
    if (mode !== "mock") {
      picked.sort(function (x, y) { return (isAnswered(x) ? 1 : 0) - (isAnswered(y) ? 1 : 0); });
    }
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
      sessionId: "s-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7),
      checkin: (state.settings && typeof state.settings.checkinToday === "number") ? state.settings.checkinToday : null,
      limitSec: mode === "mock" && mins ? mins * 60 : null
    };
    state.progress.sessions = state.progress.sessions || [];
    state.progress.sessions.push({
      id: state.session.sessionId, subjectId: sid, mode: mode, start: new Date().toISOString(),
      end: null, abandoned: false, questionsPlanned: queue.length, answered: 0, checkin: state.session.checkin
    });
    if (state.progress.sessions.length > 400) state.progress.sessions = state.progress.sessions.slice(-400);
    save();
    state.route = "session";
    render();
  }

  function viewSession() {
    var ss = state.session;
    if (!ss) return viewQuizzes();
    var it = ITEMS[ss.queue[ss.idx]];
    if (!it) { ss.idx = 0; it = ITEMS[ss.queue[0]]; }
    var total = ss.queue.length;
    /* أي جلسة سؤال تبدأ تحت الهيدر على طول — بدون تمركز رأسي يسيّب فراغ فوق */
    view.style.justifyContent = "flex-start";
    header(ss.navRoute || "quizzes", ss.title || ((ss.mode === "mock" ? "امتحان تجريبي — " : (ss.mode === "essay" ? "تدريب مقالي — " : "تدريب تكيفي — ")) + shortName(ss.sid)));
    if (ss.done) return viewSessionSummary();
    var P = (window.AZHAR_PRESSURE && !(state.settings && state.settings.pressureOff)) ? window.AZHAR_PRESSURE.adapt() : null;
    var h = '<div class="card tight" style="margin-bottom:12px"><div class="hint" style="margin:0 0 4px">سؤال ' + (ss.idx + 1) + ' من ' + total +
      ' · ' + (ss.mode === "mock" ? 'وضع الامتحان: بدون تصحيح قبل التسليم' : (ss.mode === "essay" ? 'وضع المقالي: كتابة ثم تقييم بالنموذج' : 'وضع التدريب: التصحيح بعد كل سؤال')) +
      (ss.limitSec && (!P || P.showTimer) ? ' · زمن الورقة ' + Math.round(ss.limitSec / 60) + ' دقيقة' : '') + '</div>' +
      (P && !P.showTimer ? '' : '<div id="qclock" class="clock"></div>') + '</div>';
    var answered = ss.answers.length > ss.idx;
    var ciCard = (window.AZHAR_PRESSURE && !(state.settings && state.settings.pressureOff) && ss.answers.length === 0 && !ss.noCheckin && ss.mode !== "essay")
      ? window.AZHAR_PRESSURE.checkinCard() : "";
    if (ciCard) h += ciCard;
    h += '<div class="card"><h2 style="margin:0 0 10px;font-size:19px;line-height:1.7">' + esc(it.text) + '</h2>' +
      '<p class="hint" style="margin:0 0 16px;opacity:.85">المصدر: ' + esc(srcLine(it)) + '</p>' +
      spkRow("q", it.text);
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
          '<p class="hint" style="margin:8px 0 0">' + esc(srcLine(it)) + '</p>' +
          spkRow("a", it.model || "", "اقرأ الإجابة") + '</div>';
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
      /* أزرار المقالي: إظهار النموذج، بنود الروبرك، وحفظ الدرجة (كانت مربوطة في app-ext بس،
         فكانت أزرار شاشة «تدريب مقالي» ميتة هنا). */
      var eshow = view.querySelector("[data-essayshow]");
      if (eshow) eshow.addEventListener("click", function () {
        var txt = (document.getElementById("essaybox") || {}).value || "";
        var total = (it.rubric || []).reduce(function (n, r) { return n + (r.mark || 0); }, 0);
        ss.times[ss.idx] = Math.round((Date.now() - (ss.qStart || Date.now())) / 1000);
        ss.answers.push({ i: ss.idx, written: txt, rub: {}, mark: 0, total: total, correct: false });
        render();
      });
      Array.prototype.forEach.call(view.querySelectorAll("[data-rub]"), function (cb) {
        cb.addEventListener("change", function () {
          var a = ss.answers[ss.idx];
          a.rub = a.rub || {};
          a.rub[cb.getAttribute("data-rub")] = cb.checked;
          var mark = 0;
          (it.rubric || []).forEach(function (r, ri) { if (a.rub[ri]) mark += (r.mark || 0); });
          a.mark = mark;
          a.correct = a.total ? (mark / a.total) >= 0.5 : false;
          render();
        });
      });
      var esave = view.querySelector("[data-essaysave]");
      if (esave) esave.addEventListener("click", function () {
        var a = ss.answers[ss.idx];
        recordAttempt({ code: it.code, subjectId: it.subjectId, chosen: null, correct: a.correct,
          secs: ss.times[ss.idx], mode: ss.mode, type: "essay", mark: a.mark, total: a.total });
        ss.idx++; ss.qStart = Date.now();
        if (ss.idx >= ss.queue.length) ss.done = true;
        render();
      });
    /* جلسة كتابة مقالي: كارت «إزاي حاسة نفسك» مالوش معنى هنا، زي ما اتشال من جلسات المراجعة */
    if (ss.mode !== "essay" && window.AZHAR_PRESSURE && !(state.settings && state.settings.pressureOff)) window.AZHAR_PRESSURE.bindCheckin(view);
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
        '<p class="hint" style="margin:6px 0 0">' + esc(it.explain) + ' <span style="opacity:.7">(' + esc(srcLine(it)) + ')</span></p>' +
        spkRow("a", (a.correct ? "إجابة صحيحة. " : "الإجابة الصحيحة: " + it.options[it.answer] + ". ") + (it.explain || "")) + '</div>';
    }
    if (answered) {
      h += '<div style="margin-top:14px"><button class="primary-btn" data-snext="1">' + (ss.idx + 1 < total ? "السؤال التالي" : "اعرض النتيجة") + '</button></div>';
    }
    h += '</div>';
    view.innerHTML = h;
    bind();
    startQuizClock({ startedAt: ss.startedAt, qStart: ss.qStart }, ss.limitSec ? ss.limitSec / 60 : paperMinutes(ss.sid), total);
  }

  /* الخطوة للين السؤال اللي بعده في الجلسة. واحدة للكل، عشان الزر ما يفضلش ميت
     في شاشة ويشتغل في تانية. */
  function sessionNext() {
    var ss = state.session;
    if (!ss || ss.done) return;
    ss.idx++;
    ss.qStart = Date.now();
    if (ss.idx >= ss.queue.length) ss.done = true;
    render();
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

  /* معرّف الدرس: من السؤال لو موجود، وإلا صفحة ثابتة داخل المادة (نفس المفتاح اللي بتبنيه فهارس التحليلات) */
  /* أرقام الصفحات بتتكتب عربي في بعض البنوك وإنجليزي في غيرها، فبنوحّدها قبل أي مقارنة
     عشان السؤال يتربط بدرسه مهما كانت صيغة الصفحة. */
  function asciiDigits(v) {
    return String(v == null ? "" : v).replace(/[٠-٩]/g, function (d) { return String(AR_DIGITS.indexOf(d)); });
  }
  function normLessonId(id) { return id == null ? id : asciiDigits(String(id)); }

  function lessonIdOf(it) {
    if (!it) return null;
    if (it.lessonId) return normLessonId(it.lessonId);
    var pg = asciiDigits(it.page).replace(/\s+/g, "");
    return it.subjectId + ":p:" + (pg || "عام");
  }

  /* الدرس الحقيقي للسؤال: بنطابقه بصفحته على مدى صفحات الدروس في data-lessons.js،
     فأي صفحة جوه مدى الدرس بترجع لنفس الدرس (ص٢٢ و ص٢٢–٢٣ ما يبقوش درسين). */
  function lessonForQuestion(it) {
    if (!it) return null;
    if (it.lessonId) return normLessonId(it.lessonId);
    var sid = it.subjectId;
    var pg = parseInt(asciiDigits(it.page).replace(/[^0-9]/g, ""), 10);
    if (pg && window.LESSONS) {
      var best = null;
      Object.keys(window.LESSONS).forEach(function (k) {
        if (k.indexOf(sid + ":") !== 0) return;
        var L = window.LESSONS[k] || {};
        var nums = asciiDigits(L.pages || L.page || "").match(/[0-9]+/g);
        if (!nums || !nums.length) return;
        var lo = Math.min.apply(null, nums.map(Number)), hi = Math.max.apply(null, nums.map(Number));
        if (pg >= lo && pg <= hi && (!best || (hi - lo) < best.span)) best = { k: k, span: hi - lo };
      });
      if (best) return best.k;
    }
    var pgs = asciiDigits(it.page).replace(/\s+/g, "");
    return sid + ":p:" + (pgs || "عام");
  }

  /* متوسط زمن الدرس من تاريخها — أساس النجوم النسبية */
  function lessonMedianMs(subjectId, lessonId) {
    var arr = [];
    (state.log || []).forEach(function (r) {
      if (r.subjectId !== subjectId || normLessonId(r.lessonId) !== normLessonId(lessonId) || !r.ms) return;
      arr.push(r.ms);
    });
    if (arr.length < 5) return null;
    arr.sort(function (a, b) { return a - b; });
    var m = Math.floor(arr.length / 2);
    return arr.length % 2 ? arr[m] : Math.round((arr[m - 1] + arr[m]) / 2);
  }

  /* ٣ سريع وصح · ٢ صح بزمن عادي · ١ صح بطيء · ٠ غلط (ولا يُعرض له نجم) */
  function starsFor(correct, ms, median) {
    if (!correct) return 0;
    if (!median) return 2;
    if (ms <= median * 0.6) return 3;
    if (ms >= median * 1.8) return 1;
    return 2;
  }

  function recordAttempt(rec) {
    rec.at = new Date().toISOString();
    if (rec.ms == null && rec.secs != null) rec.ms = Math.round(rec.secs * 1000);
    if (rec.ms == null) rec.ms = 0;
    rec.lessonId = rec.lessonId || (typeof questionByCode === "function" ? lessonForQuestion(questionByCode(rec.code)) : null);
    var ss = state.session;
    if (ss) {
      if (!rec.sessionId) rec.sessionId = ss.sessionId;
      if (rec.checkin == null) rec.checkin = ss.checkin;
    }
    if (rec.attemptNo == null) {
      var n = 0;
      (state.log || []).forEach(function (r) { if (r.code === rec.code) n++; });
      rec.attemptNo = n + 1;
    }
    if (rec.afterExplanation == null) rec.afterExplanation = rec.attemptNo > 1;
    rec.stars = starsFor(!!rec.correct, rec.ms, lessonMedianMs(rec.subjectId, rec.lessonId));
    state.log = state.log || [];
    state.log.push(rec);
    if (state.log.length > 5000) state.log = state.log.slice(-5000);
    /* السؤال بقى «متجاوب»: بنسجّل آخر إجابة عليه عشان يبان في القوائم ويبدأ التدريب من بعده */
    try {
      var am = answeredMap(), prev = am[rec.code] || null;
      am[rec.code] = {
        ok: !!rec.correct,
        at: rec.at,
        chosen: (rec.chosen != null ? rec.chosen : null),
        tries: ((prev && prev.tries) || 0) + 1
      };
    } catch (e) {}
    /* تجميع يومي للنجوم عشان تقرير الأسبوع يقدر يورّي الفرق */
    var day = rec.at.slice(0, 10);
    var st = state.progress.stars = state.progress.stars || {};
    var d = st[day] = st[day] || { n: 0, stars: 0, bySubject: {} };
    d.n++; d.stars += rec.stars;
    var bs = d.bySubject[rec.subjectId] = d.bySubject[rec.subjectId] || { n: 0, stars: 0 };
    bs.n++; bs.stars += rec.stars;
    /* عدّاد محاولات السؤال (لتقدير صعوبته من تاريخها) */
    var qs = state.progress.qstats = state.progress.qstats || {};
    var q = qs[rec.code] = qs[rec.code] || { n: 0, ok: 0, msSum: 0 };
    q.n++; if (rec.correct) q.ok++; q.msSum += rec.ms;
    if (ss) {
      var sess = (state.progress.sessions || []).filter(function (x) { return x.id === ss.sessionId; })[0];
      if (sess) { sess.answered = (sess.answered || 0) + 1; }
    }
    /* جدول المراجعة المتباعدة: كل إجابة بتحدد تاريخ السؤال الجاي (review.js) */
    try { if (window.AZHAR_REVIEW) window.AZHAR_REVIEW.touch(rec.code, !!rec.correct); } catch (e) {}
    save();
  }

  /* إغلاق الجلسة: اكتمال أو انسحاب */
  function closeSession(abandoned) {
    var ss = state.session; if (!ss) return;
    var sess = (state.progress.sessions || []).filter(function (x) { return x.id === ss.sessionId; })[0];
    if (sess) { sess.end = new Date().toISOString(); sess.abandoned = !!abandoned; }
    save();
  }

  /* فهرس الدروس لكل مادة: الدروس الحقيقية + صفحات البنك، بنفس المفاتيح اللي في السجل */
  function lessonIndex() {
    var out = {};
    function push(sid, id, title) {
      out[sid] = out[sid] || [];
      for (var i = 0; i < out[sid].length; i++) if (out[sid][i].id === id) return;
      out[sid].push({ id: id, title: title || id });
    }
    Object.keys(window.LESSONS || {}).forEach(function (k) {
      var sid = k.split(":")[0];
      push(sid, k, (window.LESSONS[k] || {}).title);
    });
    Object.keys(QUIZZES || {}).forEach(function (sid) {
      (QUIZZES[sid].questions || []).forEach(function (q) {
        push(sid, lessonIdOf(Object.assign({ subjectId: sid }, q)), q.page ? ("صفحة " + asciiDigits(q.page)) : "عام");
      });
    });
    return out;
  }

  window.AZHAR_LOG = {
    answers: function () { return state.log || []; },
    sessions: function () { return state.progress.sessions || []; },
    lessonIndex: lessonIndex,
    stars: function () { return state.progress.stars || {}; },
    qstats: function () { return state.progress.qstats || {}; }
  };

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

  /* عدد الثيمات محسوب من السجل، مش مكتوب في النص، عشان ما يغلطش لما يتغير */
  function themeCountText() {
    var n = (window.AZHAR_THEMES && window.AZHAR_THEMES.length) || 0;
    var ar = String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; });
    return "عدد الثيمات الجاهزة: " + ar + ". اختيارك بيتحفظ مع التقدم، وكل ثيم بيغيّر الألوان والرسومات وبس — مفيش حاجة في المحتوى بتتغير.";
  }

  function settingsSpec() {
    var spec = [
      { g: "المظهر", k: "theme", label: "ثيم التطبيق", type: "custom", def: "classic",
        help: themeCountText(),
        render: function () { return window.AZHAR_THEME_PICKER_HTML ? window.AZHAR_THEME_PICKER_HTML() : ""; },
        bind: function (el, cb) { if (window.AZHAR_THEME_PICKER_BIND) window.AZHAR_THEME_PICKER_BIND(el, cb); } },
      { g: "الصوت", k: "mute", label: "كتم كل الأصوات", type: "bool", def: false,
        help: "بيقفل كل حاجة مرة واحدة: القراءة والمؤثرات والترحيب والتعليقات." },
      { g: "الصوت", k: "volume", label: "المستوى العام (٠–١٠٠)", type: "num", min: 0, max: 100, def: 80,
        help: "بيتضرب في مستوى كل نوع تحت. غيّره عشان تعلّي أو توطّي كل الأصوات مع بعض." },
      { g: "الصوت", k: "voiceRate", label: "سرعة قراءة النص", type: "select",
        options: [["1", "عادي"], ["1.15", "أسرع شوية"], ["1.3", "أسرع"], ["1.5", "سريع"], ["1.75", "سريع جدًا"]], def: "1.3",
        help: "سرعة نطق السؤال والإجابة. الافتراضي أسرع من نطق ويندوز العادي (١٫٣×)." },
      { g: "الصوت", k: "clipRate", label: "سرعة التعليقات المسجّلة", type: "select",
        options: [["0.9", "أبطأ"], ["1", "عادي"], ["1.1", "أسرع شوية"], ["1.25", "أسرع"], ["1.4", "سريع"]], def: "1.1",
        help: "سرعة مقاطع معلمة الأزهر المسجّلة (النصائح والترحيب والتصحيح). النبرة بتفضل زي ما هي." },
      { g: "الصوت", k: "voiceId", label: "صوت القراءة", type: "custom",
        help: "الأصوات العربية المثبتة على ويندوز، وإزاي تتأكد إن القراءة شغالة.",
        render: function () { return window.AZHAR_SPEECH ? window.AZHAR_SPEECH.settingsCardHTML() : ""; },
        bind: function (el, cb) { if (window.AZHAR_SPEECH) window.AZHAR_SPEECH.bindSettingsCard(el, cb); } },
      { g: "التشجيع", k: "pressureOff", label: "إيقاف طبقة الحالة", type: "bool", def: false,
        help: "لما تتفعّل، التطبيق بيبطّل يسأل عن حالتك وبيبطل يعدّل الجلسات على أساسها. البيانات القديمة بتفضل مكانها." },
      { g: "التشجيع", k: "encourage", label: "رسائل التشجيع", type: "bool", def: true,
        help: "لما تقفليها، بتشوفي النتيجة والخطوة اللي بعدها وبس، من غير أي تعليق." },

      { g: "الخطة", k: "plan.hours", label: "ساعات المذاكرة في اليوم", type: "num", min: 1, max: 6, def: 3,
        help: "عدد الجلسات اليومية، كل جلسة ساعة. القيمة الافتراضية ٣ ساعات." },
      { g: "الخطة", k: "plan.start", label: "بداية أول جلسة", type: "time", def: "16:00",
        help: "تُبنى مواعيد الجلسات من هذه الساعة، بفاصل ساعة بين كل جلستين." },
      { g: "الخطة", k: "plan.rest", label: "يوم الراحة الأسبوعي", type: "select",
        options: [["friday", "الجمعة"], ["saturday", "السبت"], ["sunday", "الأحد"], ["none", "بدون يوم راحة"]], def: "friday",
        help: "اليوم الذي لا تُجدول فيه جلسات. أيام الامتحانات تظل كما هي." },
      { g: "المصادر", k: "sources.azhar", label: "محتوى كتب الأزهر الرسمية", type: "bool", def: true,
        help: "دروس وأسئلة المواد المستخرجة من كتب الأزهر. إيقافه يخفي هذه المواد من التدريب وقوائم المتوقع." },
      { g: "المصادر", k: "sources.ministry", label: "محتوى منهج الوزارة (مواد بلا كتاب أزهري)", type: "bool", def: true,
        help: "العلوم والرياضيات والدراسات والكمبيوتر من كتب الوزارة؛ امتحان الأزهر قد لا يغطي كل فصولها." },
      { g: "محرك التدريب", k: "engine.mode", label: "نوع جلسة التدريب", type: "select",
        options: [["mixed", "مختلط (اختيار من متعدد ومقالي)"], ["mcq", "اختيار من متعدد فقط"], ["essay", "مقالي فقط"]], def: "mixed",
        help: "يحدد نوع الأسئلة في جلسة التدريب التكيفي. الامتحان التجريبي يظل اختيارًا من متعدد." },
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
    /* تحكم لكل نوع صوت لوحده: مفتاح تشغيل + مستوى، فوق المستوى العام. */
    [
      ["q", "قراءة السؤال", "زر «اقرأ السؤال» في شاشة السؤال والامتحان."],
      ["a", "قراءة الإجابة", "زر «اقرأ الإجابة» في شاشة الإجابة والشرح والمراجعة."],
      ["sfx", "مؤثرات التصحيح", "مقاطع صح/غلط، تصفيق نهاية الجلسة، وتنبيه العدّاد."],
      ["greeting", "الترحيب", "مقطع الترحيب حسب وقت اليوم أول ما التطبيق يفتح."],
      ["clips", "تعليقات معلمة الأزهر", "نصيحة المادة، «لسه مبدئتيش»، وتذكير العدّاد."]
    ].forEach(function (r) {
      spec.push({ g: "الصوت", k: "audio." + r[0] + ".on", label: r[1] + " — تشغيل", type: "bool", def: true,
        help: r[2] });
      spec.push({ g: "الصوت", k: "audio." + r[0] + ".vol", label: r[1] + " — مستوى (٠–١٠٠)", type: "num", min: 0, max: 100, def: 100,
        help: "مستوى النوع ده لوحده، بيتضرب في المستوى العام." });
    });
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
    var h = '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">كل إعداد هنا يقرأه المحرك فعليًا؛ لا يوجد مفتاح بلا أثر. القيم تُحفظ على الجهاز.</p>' +
      '<div style="margin-top:10px"><button class="ghost-btn dark" data-route-go="credits">الحقوق والإسناد (صور العناصر)</button></div></div>';
    order.forEach(function (g) {
      h += '<h2 class="section">' + esc(g) + '</h2><div class="card">';
      if (g === "المصادر") {
        h += '<p class="hint" style="margin:0 0 10px">المصدران مفعّلان افتراضيًا، وكل محتوى التطبيق ظاهر. الإيقاف إجراء متعمد فقط، والرجوع متاح في أي وقت بلا إعادة تشغيل.</p>';
      }
      groups[g].forEach(function (e) {
        var v = specValue(e);
        h += '<div style="padding:10px 0;border-bottom:1px solid rgba(0,0,0,.06)">' +
          '<div style="display:flex;justify-content:space-between;gap:14px;align-items:center;flex-wrap:wrap">' +
          '<div style="flex:1;min-width:220px"><strong>' + esc(e.label) + '</strong>' +
          '<div class="hint" style="margin-top:4px">' + esc(e.help || "") + '</div></div><div>';
        if (e.type === "bool") {
          h += '<button class="' + (v ? "primary-btn" : "ghost-btn dark") + '" data-set="' + e.k + '" data-type="bool" data-val="' + (v ? "0" : "1") + '" style="min-width:118px;font-weight:700">' + (v ? "✓ مفعّل" : "✕ موقوف") + '</button>';
        } else if (e.type === "select") {
          h += '<select data-set="' + e.k + '" data-type="select" style="padding:8px;border-radius:8px">';
          e.options.forEach(function (o) { h += '<option value="' + o[0] + '"' + (v === o[0] ? " selected" : "") + '>' + esc(o[1]) + '</option>'; });
          h += '</select>';
        } else if (e.type === "text") {
          h += '<input type="date" data-set="' + e.k + '" data-type="text" value="' + esc(v || "") + '" style="padding:8px;border-radius:8px">';
        } else if (e.type === "time") {
          h += '<input type="time" data-set="' + e.k + '" data-type="time" value="' + esc(v || "16:00") + '" style="padding:8px;border-radius:8px">';
        } else if (e.type === "custom") {
          h += '<div data-custom="' + e.k + '">' + (e.render ? e.render() : "") + '</div>';
        } else {
          h += '<input type="number" data-set="' + e.k + '" data-type="num" min="' + (e.min || 0) + '" max="' + (e.max || 999) + '" step="' + (e.step || 1) + '" value="' + (v === "" ? "" : v) + '" style="width:90px;padding:8px;border-radius:8px">';
        }
        h += '</div></div></div>';
      });
      h += '</div>';
    });
    h += '<div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap"><button class="ghost-btn dark" data-route-go="weekreport">تقريري</button><button class="primary-btn" data-route-go="how">كيف يعمل التطبيق؟</button>' +
      '<button class="ghost-btn dark" data-logexport2="1">تصدير النتائج والإعدادات</button></div>';
    view.innerHTML = h;
    bind();
    spec.forEach(function (e) {
      if (e.type !== "custom") return;
      var el = view.querySelector('[data-custom="' + e.k + '"]');
      if (el && e.bind) e.bind(el, function (val) {
        setPath(e.k, val);
        if (e.k === "theme" && window.AZHAR_THEME_SET) window.AZHAR_THEME_SET(val);
      });
    });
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
    if (false) extraLabs.forEach(function (lid) { /* neutralised: placed in the wrong function */
      var ln = document.querySelector('#focus-body [data-science-lab="' + lid + '"]');
      var lab = window.AzharScience && window.AzharScience.labs && window.AzharScience.labs[lid];
      if (ln && lab && lab.mount) { try { lab.mount(ln); } catch (e) {} }
    });
    try {
      var wnode = document.querySelector('#focus-body [data-science-widget="' + widgetId + '"]');
      if (wnode && window.AzharScience && window.AzharScience.widgets && window.AzharScience.widgets[widgetId]) {
        window.AzharScience.widgets[widgetId].mount(wnode);
      }
    } catch (e) {}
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
    var body = '<h2>' + (isLatin(L.title) ? '<span dir="ltr" style="display:block;text-align:left">' + esc(L.title) + '</span>' : esc(L.title)) + '</h2>';
    /* سطر الدليل: الدرس ده ظهر في كام سؤال وكام ورقة امتحان حقيقية */
    var evd = null;
    try {
      var pp = String(key).split(":"), oo = (window.OUTLINE || {})[pp[0]];
      var uu = oo && oo.units && oo.units[Number(pp[1])];
      var ll = uu && uu.lessons && uu.lessons[Number(pp[2])];
      evd = ll && ll.examEvidence;
    } catch (e) { evd = null; }
    if (evd && (evd.questions || evd.papers)) {
      body += '<p class="hint" style="margin:0 0 12px">ظهر في ' + arNum(evd.questions) + ' سؤال في ' + arNum(evd.papers) + ' ورقة' +
        (evd.years ? ' — ' + esc(evd.years) : '') + '</p>';
    }
    body += '<div class="card">';
    (L.summary || []).forEach(function (p) { body += '<p style="margin:0 0 14px">' + escDir(p) + '</p>'; });
    body += '</div>';
    if (L.keyPoints && L.keyPoints.length) {
      body += '<h3 style="margin:26px 0 10px;font-size:17px;color:#efdca6">خلاصة سريعة</h3><ul style="line-height:2;margin:0;padding-inline-start:22px">';
      L.keyPoints.forEach(function (k) { body += '<li>' + escDir(k) + '</li>'; });
      body += '</ul>';
    }
    /* بلوك «تفاصيل الدرس» المطوي: بيرسم حقل details اللي جاي من ملفات الدروس.
       بعض الملفات بتحط details كلمة نص، وبعضها كائن {h: عنوان، t: نص}. */
    if (L.details && L.details.length) {
      body += '<details class="lesson-details" style="margin:22px 0 0;background:rgba(255,255,255,.04);border:1px solid rgba(239,220,166,.25);border-radius:14px;padding:0 16px">' +
        '<summary style="cursor:pointer;padding:14px 0;font-size:16px;color:#efdca6;font-weight:600">تفاصيل الدرس</summary>' +
        '<div style="padding:0 0 16px">';
      L.details.forEach(function (d) {
        if (d === null || d === undefined) return;
        if (typeof d === 'string') {
          body += '<p style="margin:0 0 12px;line-height:1.95">' + esc(d) + '</p>';
          return;
        }
        if (d.h) body += '<h4 style="margin:16px 0 8px;font-size:15px;color:#efdca6">' + esc(d.h) + '</h4>';
        var txt = d.t || d.text || d.body || d.content || '';
        if (txt) body += '<p style="margin:0 0 12px;line-height:1.95">' + esc(txt) + '</p>';
        if (d.points && d.points.length) {
          body += '<ul style="line-height:1.95;margin:0 0 12px;padding-inline-start:22px">';
          d.points.forEach(function (pt) { body += '<li>' + esc(pt) + '</li>'; });
          body += '</ul>';
        }
      });
      body += '</div></details>';
    }
    /* أشكال الدرس: صورة من الكتاب + وصفها. في الملف الواحد الصورة بتيجي base64 من FIGURE_DATA. */
    try {
      var figs = figureList(key);
      if (figs && figs.length) {
        body += '<h3 style="margin:26px 0 10px;font-size:17px;color:#efdca6">أشكال الدرس</h3>';
        figs.forEach(function (f) {
          /* في وضع الملفات بنستخدم النسخة المضغوطة .jpg جنب الأصل، ولو مش موجودة نرجع للأصل */
          /* أسماء بعض الأشكال فيها : (مش مسموحة على ويندوز) — الفكّ بيبدّلها بـ-
             وبنعمل نفس الاستبدال هنا عشان المسار يطابق الملف على كل الأنظمة. */
          var safeFig = function (q) { return String(q).replace(/[<>:"|?*]/g, "-"); };
          var jpg = safeFig(String(f.src).replace(/\.png$/i, ".jpg"));
          var src = (window.FIGURE_DATA && window.FIGURE_DATA[f.src]) || jpg;
          var fallback = safeFig(f.src);
          /* كابشن واحد بس: لو الصورة نفسها فيها كابشن مطبوع، السطر اللي تحتها بيبقى قصير.
             الإنجليزي: الكابشن الإنجليزي + سطر عربي أصغر. العلوم: سطر عربي واحد. */
          var cap = String(f.caption || "").trim();
          if (cap.length > 130) cap = cap.slice(0, 130).replace(/\s+\S*$/, "") + "…";
          var pageTag = f.page ? ' <span style="opacity:.75">· ص ' + esc(asciiDigits(f.page)) + '</span>' : "";
          body += '<figure style="margin:0 0 18px;padding:0">' +
            '<img src="' + esc(src) + '" alt="" onerror="if(!this.dataset.fb){this.dataset.fb=1;this.src=\'' + esc(fallback) + '\';}else{this.style.display=\'none\'}" style="max-width:100%;border-radius:12px;display:block;background:#fff">' +
            '<figcaption class="hint" style="margin-top:6px;line-height:1.8">' +
            (isLatin(cap) ? '<span dir="ltr" style="display:block;text-align:left">' + esc(cap) + '</span>' : esc(cap)) +
            (f.ar && isLatin(cap) ? '<div style="font-size:12px;opacity:.85;margin-top:4px">' + esc(f.ar) + pageTag + '</div>' : pageTag) +
            '</figcaption></figure>';
        });
      }
    } catch (e) {}

    /* شرح مبسّط (window.EXPLAIN): أقسام مطوية، وبتظهر بس للدروس اللي عندها شرح. */
    try {
      var X = (window.EXPLAIN || {})[key];
      if (X) {
        var sect = function (title, inner) {
          return '<details style="margin:14px 0 0;background:rgba(255,255,255,.04);border:1px solid rgba(239,220,166,.25);border-radius:14px;padding:0 16px">' +
            '<summary style="cursor:pointer;padding:14px 0;font-size:16px;color:#efdca6;font-weight:600">' + title + '</summary>' +
            '<div style="padding:0 0 14px">' + inner + '</div></details>';
        };
        if (X.easy && X.easy.length) {
          var eh = '';
          X.easy.forEach(function (p3) { eh += '<p style="margin:0 0 12px;line-height:1.95">' + esc(p3) + '</p>'; });
          body += sect('شرح مبسّط (بالعامية)', eh);
        }
        if (X.chunks && X.chunks.length) {
          var ch = '';
          X.chunks.forEach(function (c) {
            ch += '<h4 style="margin:14px 0 6px;font-size:15px;color:#efdca6">' + esc(c.title || '') + (c.page ? ' · ' + esc(c.page) : '') + '</h4>';
            (c.explain || []).forEach(function (x) { ch += '<p style="margin:0 0 10px;line-height:1.95">' + esc(x) + '</p>'; });
            if (c.q) {
              ch += '<div style="margin:8px 0 0;padding:10px 12px;background:rgba(255,255,255,.05);border:1px solid rgba(239,220,166,.18);border-radius:10px">' +
                '<div style="font-weight:600;margin-bottom:6px">' + escDir(c.q) + '</div>' +
                '<ul style="margin:0;padding-inline-start:20px;line-height:1.9">';
              (c.options || []).forEach(function (o, oi) {
                var ok = (oi === c.answer);
                ch += '<li style="margin:0 0 4px' + (ok ? ';color:#8ee6a8;font-weight:600' : '') + '">' + escDir(o) + (ok ? ' ✓' : '') + '</li>';
              });
              ch += '</ul>';
              if (c.why) ch += '<div class="hint" style="margin-top:6px;line-height:1.9">ليه؟ ' + escDir(c.why) + '</div>';
              ch += '</div>';
            }
          });
          body += sect('أفكار صغيرة', ch);
        }
        if (X.analogies && X.analogies.length) {
          var an = '';
          X.analogies.forEach(function (a) {
            an += '<div style="margin:0 0 12px"><strong>' + esc(a.idea || '') + ':</strong> ' + esc(a.analogy || '') +
              (a.limit ? '<div class="hint" style="margin-top:4px">حد التشبيه: ' + esc(a.limit) + '</div>' : '') + '</div>';
          });
          body += sect('تشبيهات', an);
        }
        if (X.whyWrong && X.whyWrong.length) {
          var ww = '';
          X.whyWrong.forEach(function (w) {
            ww += '<div style="margin:0 0 12px"><strong>' + esc(w.q || '') + '</strong>' +
              (w.wrong ? '<div class="hint" style="margin-top:4px">الاختيار الغلط: ' + esc(w.wrong) + '</div>' : '') +
              (w.explain ? '<div style="margin-top:4px;line-height:1.9">' + esc(w.explain) + '</div>' : '') + '</div>';
          });
          body += sect('ليه إجابتك غلط', ww);
        }
        if (X.activity && X.activity.length) {
          var ac = '';
          X.activity.forEach(function (a) {
            ac += '<div style="margin:0 0 12px"><strong>' + esc(a.title || '') + (a.page ? ' · ' + esc(a.page) : '') + '</strong>';
            (a.steps || []).forEach(function (st) { ac += '<div style="margin-top:4px;line-height:1.9">• ' + esc(st) + '</div>'; });
            ac += '</div>';
          });
          body += sect('نشاط من البيت', ac);
        }
        if (X.cards && X.cards.length) {
          var cd = '';
          X.cards.forEach(function (c) {
            cd += '<div style="margin:0 0 10px"><strong>' + esc(c.term || '') + ':</strong> ' + esc(c.meaning || '') + '</div>';
          });
          body += sect('بطاقات مصطلحات', cd);
        }
      }
    } catch (e) {}

    /* ودجت المعمل التفاعلي للدرس (ملفات widget-*.js) — بيركّب نفسه جوه صفحة الدرس */
    /* ودجت المعادلات بيتحط جوه درس التفاعلات (science:0:0) جنب ودجت الدرس */
    var page = (window.AzharScience && AzharScience.lessons && AzharScience.lessons[key]) || null;
    var extraWidgets = (key === "science:0:0" && !page) ? ["widget-equations"] : (key === "science:0:1" ? ["widget-science-0-1-lab"] : []);
    var widgetId = (page && page.widget) || ("widget-" + String(key).replace(/:/g, "-"));
    var hasWidget = false;
    try { hasWidget = !!(window.AzharScience && window.AzharScience.widgets && window.AzharScience.widgets[widgetId]); } catch (e) {}
    if (hasWidget || extraWidgets.length) {
      body += '<h3 style="margin:26px 0 10px;font-size:17px;color:#efdca6">جرّب بنفسك</h3>';
      if (hasWidget) body += '<div data-science-widget="' + esc(widgetId) + '"></div>';
      extraWidgets.forEach(function (wid) { body += '<div data-science-widget="' + esc(wid) + '"></div>'; });

    /* المعامل (lab-*.js): كل معمل بيركّب نفسه لو لقى عنصره في الصفحة، فبنحط له
       عنصر هنا وننادي mount بعده — من غير كده الملف بيتحمّل وما بيظهرش أبدًا. */
    var extraLabs = ({
      "science:0:1": ["lab-matter", "lab-decomposition"],
      "science:1:0": ["lab-electricity"],
      "science:2:0": ["lab-genetics"],
      "science:3:0": ["lab-geology"]
    })[key] || [];
    if (extraLabs.length) {
      body += '<h3 style="margin:26px 0 10px;font-size:17px;color:#efdca6">معمل الدرس</h3>';
      extraLabs.forEach(function (lid) { body += '<div data-science-lab="' + esc(lid) + '"></div>'; });
    }
    }

    /* أمثلة من الحياة الواقعية للدرس (window.EXAMPLES) — بلوك بسيط تحت التفاصيل */
    try {
      var exs = (window.EXAMPLES || {})[key];
      if (exs && exs.length) {
        body += '<h3 style="margin:26px 0 10px;font-size:17px;color:#efdca6">من الحياة</h3>' +
          '<div class="card" style="background:rgba(255,255,255,.04);border:1px solid rgba(239,220,166,.2)">' +
          '<ul style="line-height:1.95;margin:0;padding-inline-start:22px">';
        exs.forEach(function (x) { body += '<li style="margin:0 0 10px">' + escDir(x) + '</li>'; });
        body += '</ul></div>';
      }
    } catch (e) {}
    if (L.source || L.pages) body += '<p class="muted" style="margin-top:26px;font-size:13px">المصدر: ' + esc(L.source || "") + (L.pages ? ' — ' + esc(L.pages) : '') + '</p>';
    document.getElementById("focus-body").innerHTML = body;
    try {
      var wid2 = (page && page.widget) || ("widget-" + String(key).replace(/:/g, "-"));
      extraLabs.forEach(function (lid) {
        var ln = document.querySelector('#focus-body [data-science-lab="' + lid + '"]');
        var lab = window.AzharScience && window.AzharScience.labs && window.AzharScience.labs[lid];
        if (ln && lab && lab.mount) { try { lab.mount(ln); } catch (e) {} }
      });
      var wn2 = document.querySelector('#focus-body [data-science-widget="' + wid2 + '"]');
      extraWidgets.forEach(function (wid) {
        var en = document.querySelector('#focus-body [data-science-widget="' + wid + '"]');
        if (en && window.AzharScience && window.AzharScience.widgets && window.AzharScience.widgets[wid]) window.AzharScience.widgets[wid].mount(en);
      });
      if (wn2 && window.AzharScience && window.AzharScience.widgets && window.AzharScience.widgets[wid2]) {
        window.AzharScience.widgets[wid2].mount(wn2);
      }
    } catch (e) {}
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
  /* ---------- صفحة الأخطاء: الأسئلة اللي آخر إجابة عليها غلط ---------- */
  function startErrorsSession(codes, title) {
    codes = (codes || []).filter(function (c) { return !!ITEMS[c]; });
    if (!codes.length) return;
    state.session = {
      sid: (ITEMS[codes[0]] || {}).subjectId || "errors",
      mode: "practice", queue: codes, idx: 0, answers: [],
      startedAt: Date.now(), qStart: Date.now(), times: [],
      sessionId: "s-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7),
      navRoute: "errors", title: title || "إعادة حل الأخطاء",
      noCheckin: true, checkin: null, limitSec: null
    };
    save();
    state.route = "session";
    render();
  }

  function viewErrors() {
    header("errors", "صفحة الأخطاء");
    var codes = wrongCodes();
    var h = '<button class="ghost-btn dark" data-route-go="quizzes" style="margin-bottom:16px">← رجوع للاختبارات</button>';
    if (!codes.length) {
      h += '<div class="card empty"><div class="big">✓</div><div><strong>مفيش أخطاء محفوظة</strong></div>' +
        '<p class="hint" style="margin:8px 0 0">كل سؤال بتجاوبي عليه غلط بيتسجل هنا بإجابته الصح والتفسير، وتقدري تعيدي حله في أي وقت.</p>' +
        '<div style="margin-top:14px"><button class="primary-btn" data-route-go="quizzes">افتحي الاختبارات</button></div></div>';
      view.innerHTML = h;
      bind();
      return;
    }
    h += '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0 0 10px">عندك ' + arNum(codes.length) +
      ' سؤال آخر إجابة عليهم غلط. تحت كل سؤال إجابتك، والإجابة الصح، والتفسير.</p>' +
      '<button class="primary-btn" data-err-retry="__all">أعيدي حل كل الأخطاء (' + arNum(codes.length) + ')</button></div>';
    codes.forEach(function (code, i) {
      var it = ITEMS[code] || {}, e = answeredEntry(code) || {};
      var opts = it.options || [];
      h += '<div class="card" style="margin-bottom:14px">' +
        '<div class="hint" style="margin:0 0 6px">' + esc(shortName(it.subjectId || "")) + ' · سؤال ' + arNum(i + 1) + '</div>' +
        '<div style="font-size:16px;line-height:1.9;margin-bottom:10px">' + esc(it.text || code) + '</div>';
      opts.forEach(function (o, oi) {
        var cls = "opt";
        if (oi === it.answer) cls += " correct";
        else if (e.chosen != null && oi === e.chosen) cls += " wrong";
        h += '<div class="' + cls + '" style="margin:6px 0;padding:10px 12px;border-radius:10px">' + esc(o) +
          (oi === it.answer ? ' <span class="badge ok">الصح</span>' : '') +
          (e.chosen != null && oi === e.chosen && oi !== it.answer ? ' <span class="badge muted">إجابتك</span>' : '') + '</div>';
      });
      if (it.explain) h += '<p class="hint" style="margin:10px 0 0">التفسير: ' + esc(it.explain) + '</p>';
      try {
        var why = null, EX = window.EXPLAIN || {};
        Object.keys(EX).forEach(function (lk) {
          ((EX[lk] || {}).whyWrong || []).forEach(function (w) { if (!why && w && (w.code === code)) why = w; });
        });
        if (why && why.explain) h += '<p class="hint" style="margin:6px 0 0">ليه إجابتك غلط: ' + esc(why.explain) + '</p>';
      } catch (e) {}
      if (it.page) h += '<p class="muted" style="margin:6px 0 0;font-size:13px">صفحة ' + esc(asciiDigits(it.page)) + '</p>';
      h += '<div style="margin-top:12px"><button class="ghost-btn dark" data-err-retry="' + esc(code) + '">أعيدي حل السؤال</button></div></div>';
    });
    view.innerHTML = h;
    bind();
    Array.prototype.forEach.call(view.querySelectorAll("[data-err-retry]"), function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-err-retry");
        startErrorsSession(v === "__all" ? wrongCodes() : [v]);
      });
    });
  }

  /* ---------- صفحة التحليلات والتقارير ----------
     كل رقم هنا محسوب من سجل الطالبة نفسه عبر الموديولات الخمسة
     (performance / time / insights / advice / content) — مفيش رقم مكتوب بالإيد. */
  function analyticsInput() {
    var lessons = [];
    Object.keys(window.LESSONS || {}).forEach(function (k) {
      var L = window.LESSONS[k] || {}, p = String(k).split(":");
      lessons.push({ subjectId: p[0], lessonId: k, title: L.title || k, pages: L.pages || "" });
    });
    var plan = { days: [] };
    try {
      var slots = (state.progress && state.progress.slots) || {};
      Object.keys(slots).forEach(function (d) { if (slots[d]) plan.days.push({ date: d }); });
    } catch (e) {}
    return {
      log: state.log || [], answers: state.log || [], items: window.ITEMS || {},
      lessons: lessons, sessions: (state.progress && state.progress.sessions) || [],
      plan: plan, tzOffsetMinutes: -new Date().getTimezoneOffset()
    };
  }

  /* بعض الموديولات بتشاور على السؤال بالكود الثابت (q-<مادة>-<هاش>)؛ دي خريطة عكسية له */
  var _stableIndex = null;
  function itemByStable(code) {
    if (!_stableIndex) {
      _stableIndex = {};
      try {
        Object.keys(window.ITEMS || {}).forEach(function (k) {
          try {
            var it = window.ITEMS[k];
            var s = (typeof window.stableCode === "function") ? window.stableCode(it) : null;
            if (typeof s === "object" && s) s = s.stable || s.code || null;
            if (s) _stableIndex[s] = it;
            if (it && it.code) _stableIndex[it.code] = it;
          } catch (e) {}
        });
      } catch (e) {}
    }
    return _stableIndex[code] || null;
  }

  /* أشكال الدرس: بعض الملفات بتحط المفاتيح مسطحة، وبعضها تحت اسم المادة (FIGURES["science"]["science:0:0"]) */
  function figureList(key) {
    var F = window.FIGURES || {};
    if (Array.isArray(F[key])) return F[key];
    var sub = String(key).split(":")[0];
    if (F[sub] && Array.isArray(F[sub][key])) return F[sub][key];
    return null;
  }

  function aRow(k, v) {
    return '<div class="lesson"><span>' + esc(k) + '</span><span class="pg">' + esc(v) + '</span></div>';
  }
  function pct(x) { return (x == null || isNaN(x)) ? "—" : arNum(Math.round(x * 100)) + '٪'; }
  function num(x) { return (x == null || isNaN(x)) ? "—" : arNum(Math.round(x * 10) / 10); }
  function secs(x) { return (x == null || isNaN(x)) ? "—" : arNum(Math.round(x)) + ' ث'; }

  function viewAnalytics() {
    header("analytics", "التحليلات والتقارير");
    var input = analyticsInput();
    var perf = null, tm = null, ins = null, adv = null;
    try { if (window.AzhariPerformance) perf = window.AzhariPerformance.build(input, {}); } catch (e) {}
    try { if (window.AzhariTime) tm = window.AzhariTime.analyze(input, { tzOffsetMinutes: input.tzOffsetMinutes }); } catch (e) {}
    try { if (window.AzhariInsights) ins = window.AzhariInsights.insights(input, {}); } catch (e) {}
    try { if (window.AzhariAdvice) adv = window.AzhariAdvice.advise(input, {}); } catch (e) {}

    var answers = (state.log || []).length;
    var h = '<button class="ghost-btn dark" data-route-go="quizzes" style="margin-bottom:16px">← رجوع للاختبارات</button>';

    if (!answers) {
      h += '<div class="card empty"><div class="big">📊</div><div><strong>لسه محتاجة بيانات</strong></div>' +
        '<p class="hint" style="margin:8px 0 0">صفحة التحليلات بتتحسب من سجل إجاباتك. اعملي أول تدريب أو امتحان، وبعدها هتلاقي هنا أداءك بالتفصيل.</p></div>';
      view.innerHTML = h; bind(); return;
    }

    /* ===== أداء الطالبة ===== */
    h += '<h2 class="section">أداء الطالبة</h2>';
    if (perf && perf.totals) {
      var t = perf.totals;
      h += '<div class="card tight" style="margin-bottom:14px"><div class="hint" style="margin:0 0 8px">إجمالي السجل: ' +
        arNum(t.answers || answers) + ' إجابة · نسبة الصح ' + pct(t.accuracy) +
        (t.firstTryAccuracy != null ? ' · من أول محاولة ' + pct(t.firstTryAccuracy) : '') + '</div></div>';
      if (Array.isArray(perf.subjects) && perf.subjects.length) {
        var withData = perf.subjects.filter(function (x) { return (x.answered || 0) > 0; });
        h += '<div class="card"><h3 style="margin:0 0 8px;font-size:16px">المواد</h3>';
        if (!withData.length) h += '<p class="hint" style="margin:0">لسه محتاجة بيانات: مفيش مادة اتجاوب فيها.</p>';
        withData.sort(function (x, y) { return (y.answered || 0) - (x.answered || 0); }).forEach(function (x) {
          var dir = x.trend && x.trend.directionAr ? ' · ' + x.trend.directionAr : '';
          h += aRow(shortName(x.subjectId) + ' · ' + arNum(x.answered || 0) + ' إجابة',
            (x.accuracyShown === false || x.accuracy == null ? 'محتاجة بيانات أكتر' : pct(x.accuracy)) + dir);
        });
        h += '</div>';
        if (perf.coverage && perf.coverage.overall) {
          h += '<div class="card tight" style="margin-top:14px"><p class="hint" style="margin:0">تغطية المنهج: ' +
            arNum(perf.coverage.overall.solvedQuestions || 0) + ' سؤال من ' + arNum(perf.coverage.overall.totalQuestions || 0) +
            ' (' + pct(perf.coverage.overall.coverage) + ')</p></div>';
        }
      }
      if (Array.isArray(perf.repeatedWrong) && perf.repeatedWrong.length) {
        h += '<div class="card" style="margin-top:14px"><h3 style="margin:0 0 8px;font-size:16px">أسئلة بتتكرر فيها الأخطاء</h3>';
        perf.repeatedWrong.slice(0, 10).forEach(function (x) {
          var it = window.ITEMS[x.code] || itemByStable(x.code) || {};
          var label = x.text || it.text || x.code || '';
          h += aRow(String(label).slice(0, 80), arNum(x.wrong || x.wrongCount || 0) + ' مرة');
        });
        h += '</div>';
      }
    } else {
      h += '<div class="card tight"><p class="hint" style="margin:0">موديول الأداء مش محمّل.</p></div>';
    }

    /* ===== الزمن والعادات ===== */
    if (tm) {
      h += '<h2 class="section">الزمن والعادات</h2>';
      if (tm.insufficient && tm.insufficient.time) {
        h += '<div class="card tight"><p class="hint" style="margin:0">لسه محتاجة بيانات وقت: ' + esc(tm.insufficient.reason || 'الزمن المسجّل قليل') + '</p></div>';
      } else {
        var to = (tm.time || {}).overall || {};
        h += '<div class="card"><h3 style="margin:0 0 8px;font-size:16px">زمن السؤال</h3>' +
          aRow('متوسط الزمن', secs(to.meanSec)) +
          aRow('الوسيط', secs(to.medianSec)) +
          aRow('متوسط زمن الصح', secs(to.meanSecCorrect)) +
          aRow('متوسط زمن الغلط', secs(to.meanSecWrong)) + '</div>';
        if (tm.hours && (tm.hours.bestHour != null || tm.hours.best)) {
          var bh = tm.hours.bestHour != null ? tm.hours.bestHour : (tm.hours.best || {}).hour;
          var bd = tm.hours.bestDay != null ? tm.hours.bestDay : (tm.hours.best || {}).day;
          if (bh != null) h += '<div class="card tight" style="margin-top:14px"><p class="hint" style="margin:0">أفضل ساعة عندك: <strong>' + arNum(bh) + ':00</strong>' + (bd != null ? ' · أفضل يوم: <strong>' + esc(String(bd)) + '</strong>' : '') + '</p></div>';
        }
      }
    }

    /* ===== الاكتشافات ===== */
    var lines = [];
    try { if (window.AzhariInsights && ins) lines = window.AzhariInsights.lines(ins) || []; } catch (e) {}
    h += '<h2 class="section">الاكتشافات</h2>';
    if (!lines.length) {
      h += '<div class="card tight"><p class="hint" style="margin:0">' + esc((ins && ins.emptyReason && (ins.emptyReason.ar || ins.emptyReason.reason)) || 'لسه محتاجة بيانات أكتر عشان نطلع اكتشافات مسنودة بأرقام.') + '</p></div>';
    } else {
      h += '<div class="card"><ul style="line-height:1.95;margin:0;padding-inline-start:22px">';
      lines.slice(0, 12).forEach(function (l) { h += '<li style="margin:0 0 8px">' + esc(l) + '</li>'; });
      h += '</ul></div>';
    }

    /* ===== التقييم والتوصيات ===== */
    if (adv && adv.evaluations) {
      h += '<h2 class="section">التقييم والاستنتاج</h2><div class="card">';
      var EV = [["overall", "تقييم شامل"], ["behavior", "السلوك والانتظام"], ["attention", "الانتباه والتركيز"], ["comprehension", "الاستيعاب"]];
      EV.forEach(function (p2) {
        var e = adv.evaluations[p2[0]];
        if (!e) return;
        h += '<div style="margin:0 0 12px"><strong>' + p2[1] + ':</strong> ' +
          (e.available === false ? esc(e.reason || 'محتاج بيانات أكتر') : esc((e.word || '') + ' — ' + num(e.score) + '/5')) +
          (e.reason ? '<div class="hint" style="margin:4px 0 0">' + esc(e.reason) + '</div>' : '') +
          (e.raise ? '<div class="hint" style="margin:4px 0 0">إيه اللي يرفعه: ' + esc(e.raise) + '</div>' : '') + '</div>';
      });
      h += '</div>';
      if (adv.plan && Array.isArray(adv.plan.items) && adv.plan.items.length) {
        h += '<div class="card" style="margin-top:14px"><h3 style="margin:0 0 8px;font-size:16px">خطة بكرة</h3>';
        adv.plan.items.slice(0, 8).forEach(function (it) {
          h += aRow(arNum(it.rank || 0) + '. ' + (it.name || it.subjectId || ''), esc(it.when || ''));
        });
        h += '</div>';
      }
    }

    /* ===== جودة المحتوى (للمالك) ===== */
    var CR = window.CONTENT_REPORT || null;
    h += '<h2 class="section">جودة المحتوى</h2>';
    if (!CR) {
      h += '<div class="card tight"><p class="hint" style="margin:0">تقرير المحتوى مش محمّل.</p></div>';
    } else {
      var q = CR.questions || {};
      h += '<div class="card tight"><p class="hint" style="margin:0 0 6px">تقرير مولّد مقدمًا (إصدار ' + esc(CR.version || '') + ') — ' +
        arNum((CR.findings || []).length) + ' ملاحظة، ' + arNum((CR.limitations || []).length) + ' حد.</p></div>';
      if (Array.isArray(CR.findings) && CR.findings.length) {
        h += '<div class="card" style="margin-top:14px"><ul style="line-height:1.9;margin:0;padding-inline-start:22px">';
        CR.findings.slice(0, 12).forEach(function (f) {
          h += '<li style="margin:0 0 8px">' + esc(typeof f === 'string' ? f : (f.ar || f.text || f.title || JSON.stringify(f).slice(0, 140))) + '</li>';
        });
        h += '</ul></div>';
      }
    }

    h += '<p class="hint" style="margin-top:18px">كل الأرقام فوق محسوبة من سجل إجاباتك على الجهاز. لو سجل قليل، الصفحة بتقول «محتاجة بيانات» بدل ما تطلّع رقم مش مسنود.</p>';
    view.innerHTML = h;
    bind();
  }

  /* ---------- صفحة الحقوق والإسناد ----------
     صور العناصر من ويكيميديا كومنز بتراخيص CC BY / CC BY-SA / FAL / ملكية عامة،
     والتراخيص دي بتطلب ذكر المصور والترخيص ولينك المصدر جوه التطبيق. */
  function viewCredits() {
    header("credits", "الحقوق والإسناد");
    var EP = window.ELEMENT_PHOTOS || {};
    var els = EP.elements || {};
    var h = '<button class="ghost-btn dark" data-route-go="settings" style="margin-bottom:16px">← رجوع للإعدادات</button>';
    h += '<div class="card tight" style="margin-bottom:14px"><p class="hint" style="margin:0">صور العناصر من ' +
      esc((EP.meta && EP.meta.source) || 'Wikimedia Commons') + '، والترخيص والمصدر مكتوبين مع كل صورة.</p></div>';
    var keys = Object.keys(els);
    if (!keys.length) {
      h += '<div class="card empty"><div class="big">©</div><div>مفيش صور عناصر محمّلة.</div></div>';
      view.innerHTML = h; bind(); return;
    }
    h += '<div class="card">';
    keys.forEach(function (k) {
      var e = els[k] || {};
      h += '<div style="margin:0 0 14px;padding-bottom:12px;border-bottom:1px solid rgba(0,0,0,.06)">' +
        '<strong>' + esc(e.ar || k) + ' (' + esc(e.sym || k) + ')</strong>' +
        '<div class="hint" style="margin:4px 0 0">المصور: ' + esc(e.author || '—') + ' · الترخيص: ' +
        (e.licenceUrl ? '<a href="' + esc(e.licenceUrl) + '" target="_blank" rel="noopener">' + esc(e.licence || '') + '</a>' : esc(e.licence || '—')) + '</div>' +
        (e.source ? '<div class="hint" style="margin:2px 0 0"><a href="' + esc(e.source) + '" target="_blank" rel="noopener">المصدر على ويكيميديا</a></div>' : '') +
        '</div>';
    });
    h += '</div>';
    view.innerHTML = h;
    bind();
  }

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

  /* واجهة مشتركة لملفات الواجهات الإضافية (app-ext.js). */
  window.APP = {
    state: state, esc: esc, shortName: shortName, fmtDate: fmtDate, subj: subj,
    header: header, bind: bind, mmss: mmss, minutes: minutes, paperMinutes: paperMinutes,
    exportLog: exportLog, save: save, engCfg: engCfg, activeExams: activeExams,
    srcAllowed: srcAllowed, srcTypeOf: srcTypeOf,
    logStats: logStats, recordAttempt: recordAttempt, startSession: startSession, buildPlan: buildPlan,
    view: function () { return view; }, render: render, ext: ext
  };

  /* مسارات تعيش في app-ext.js؛ لو الملف مش محمّل نرجع للرئيسية بدل شاشة فاضية. */
  function ext(name, arg) {
    if (window.EXT && typeof window.EXT[name] === "function") return window.EXT[name](arg);
    viewHome(); mountTiles_(); return;
  }

  /* بلاطات الطبقة التصميمية تُركَّب بعد رسم الرئيسية */
  function mountTiles_() {
    try { if (window.AZHAR_TILES && window.AZHAR_TILES.mount) window.AZHAR_TILES.mount(); } catch (e) {}
  }


  /* ---------- وصلات للطبقة التصميمية ---------- */

  /* ---------- ربط عام لأزرار البدء وخيارات الإجابة (كانت بلا مستمع خارج شاشة السجل) ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var b = t.closest("[data-start]");
    if (b) {
      e.preventDefault();
      startSession(b.getAttribute("data-start"), b.getAttribute("data-mode"));
      return;
    }
    /* زر «السؤال التالي» في الجلسة (data-snext): كان مربوطًا في app-ext.js جوّه شاشة
       السجل بس، فكان الزر في شاشة الجلسة نفسها بلا مستمع وما بيعملش حاجة. الربط هنا
       بيغطي كل شاشة فيها الزر: التدريب، الامتحان التجريبي، ليلة الامتحان، مراجعة نهائية،
       لمّ المنهج، وتدريب المقالي. */
    var nx = t.closest("[data-snext]");
    if (nx) {
      e.preventDefault();
      sessionNext();
      return;
    }
    var o = t.closest("[data-sopt]");
    if (o && !o.disabled) {
      var ss = state.session;
      if (!ss || ss.answers.length > ss.idx) return;
      e.preventDefault();
      var it = ITEMS[ss.queue[ss.idx]], i = +o.getAttribute("data-sopt");
      if (!it) return;
      ss.times[ss.idx] = Math.round((Date.now() - (ss.qStart || Date.now())) / 1000);
      ss.answers.push({ i: ss.idx, chosen: i, correct: i === it.answer });
      recordAttempt({ code: it.code, subjectId: it.subjectId, chosen: i, correct: i === it.answer,
        secs: ss.times[ss.idx], mode: ss.mode, sessionId: ss.sid, lessonId: it.lessonId || null });
      render();
    }
  });

  window.AZHAR_GOTO = function (route) {
    if (!route) return;
    state.route = route;
    render();
  };

  window.playSound = function (kind) {
    var st = state.settings || {};
    if (st.mute) return false;
    var vol = (typeof st.volume === "number" ? st.volume : 80) / 100;
    if (vol <= 0) return false;
    try {
      if (kind === "greeting") {
        /* الترحيب مقطع مسجّل حسب الوقت (g1..g4) — مفيش ملف assets/greeting.mp3 في الحزمة */
        if (window.AZHAR_VOICE && typeof window.AZHAR_VOICE.has === "function") {
          var hh = new Date().getHours();
          var gid = (hh >= 5 && hh < 11) ? "g1" : (hh >= 11 && hh < 16) ? "g2" : (hh >= 16 && hh < 21) ? "g3" : "g4";
          if (window.AZHAR_VOICE.has(gid)) { window.AZHAR_VOICE.say(gid, { force: true }); return true; }
        }
        if (!window.AZHAR_GREETING_SRC) return false;
        var a = new Audio(window.AZHAR_GREETING_SRC);
        a.volume = Math.max(0, Math.min(1, vol));
        var pr = a.play();
        if (pr && pr.catch) pr.catch(function () {});
        return true;
      }
      if (kind === "correct" || kind === "wrong") {
        if (st.effects === false) return false;
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        var ctx = window.__azhCtx || (window.__azhCtx = new AC());
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine";
        o.frequency.value = kind === "correct" ? 660 : 220;
        g.gain.value = 0.06 * Math.max(0, Math.min(1, vol));
        o.connect(g); g.connect(ctx.destination);
        o.start();
        o.frequency.exponentialRampToValueAtTime(kind === "correct" ? 990 : 165, ctx.currentTime + 0.12);
        o.stop(ctx.currentTime + 0.16);
        return true;
      }
      return false;
    } catch (e) { return false; }
  };

  function render() {
    if (window.__qc) { clearInterval(window.__qc); window.__qc = null; }
    /* لو خرجت من الجلسة قبل ما تخلص، تتسجل منسحبة */
    if (state.session && state.route !== "session" && !state.session.done) {
      try { closeSession(true); } catch (e) {}
      state.session = null;
    }
    try { if (location.hash.slice(1) !== state.route) history.replaceState(null, "", "#" + state.route); } catch (e) {}
    /* المسارات اللي شاشتها في app-screens.js: التطبيق يسلّمها بدل ما يرسم شاشة تانية فوقها */
    if (window.AZHAR_SCREENS && /^(papers|paper:|paperres:|coverage)/.test(state.route)) return window.AZHAR_SCREENS.go(state.route);
    /* امتحان المحاكاة شاشته في mock-exam.js، وبياخد مساراته كلها بنفسه */
    if (window.AZHAR_MOCK && /^mockexam/.test(state.route)) return window.AZHAR_MOCK.go(state.route);
    /* الأربعة أقسام: شاشاتها في tests-sections.js */
    if (window.AZHAR_TESTS && window.AZHAR_TESTS.handles(state.route)) return window.AZHAR_TESTS.go(state.route);
    if (state.route.indexOf("subject:") === 0) return viewSubject(state.route.split(":")[1]);
    if (state.route.indexOf("quiz:") === 0) return viewQuiz(state.route.split(":")[1]);
    if (state.route === "search" && window.AZHAR_SEARCH_UI) return window.AZHAR_SEARCH_UI.show();
    if (state.route === "home") { viewHome(); mountTiles_(); return; }
    if (state.route === "schedule") return viewSchedule();
    if (state.route === "plan") return viewPlan();
    if (state.route.indexOf("examday:") === 0) return viewExamDay(state.route.split(":")[1]);
    if (state.route === "log") return ext("viewLog");
    if (state.route === "session") return viewSession();
    if (state.route === "settings") return viewSettings();
    if (state.route === "weekreport") return ext("viewWeekReport");
    if (state.route === "export") return ext("viewExport");
    if (state.route === "how") return ext("viewHow");
    if (state.route.indexOf("practice:") === 0) return startSession(state.route.split(":")[1], "practice");
    if (state.route.indexOf("mock:") === 0) return startSession(state.route.split(":")[1], "mock");
    if (state.route.indexOf("essay:") === 0) return startSession(state.route.split(":")[1], "essay");
    if (state.route === "subjects") return viewSubjects();
    if (state.route === "quizzes") return viewQuizzes();
    if (state.route === "errors") return viewErrors();
    if (state.route === "analytics") return viewAnalytics();
    if (state.route === "credits") return viewCredits();
    if (state.route === "review" || state.route.indexOf("review:") === 0) return window.AZHAR_REVIEW ? window.AZHAR_REVIEW.show() : viewHome();
    if (state.route === "external") return ext("viewExternal");
    if (state.route === "videos") return ext("viewVideos");
    if (state.route.indexOf("videos:") === 0) return ext("viewVideosSubject", state.route.split(":")[1]);
    if (state.route === "predict") return ext("viewPredict");
    if (state.route.indexOf("predict:") === 0) return ext("viewPredictPaper", state.route.split(":")[1]);
    if (state.route === "assistant") return ext("viewAssistant");
    if (state.route === "progress") return ext("viewProgress");
    return viewHome();
  }

  function boot() {
    load();
    var h = decodeURIComponent((location.hash || "").slice(1));
    if (h.indexOf("?") > -1) { var parts = h.split("?"); state.route = parts[0]; state.ask = parts.slice(1).join("?"); }
    else if (h) state.route = h;
    /* تحديث الصفحة على شاشة بره app.js لازم يرجّعها لنفس الشاشة، مش للرئيسية */
    var extRoute = state.route || "";
    if (window.AZHAR_SCREENS && (extRoute.indexOf("papers") === 0 || extRoute.indexOf("paper:") === 0 ||
        extRoute.indexOf("paperres:") === 0 || extRoute.indexOf("coverage") === 0)) {
      state.route = "home";
      try { window.AZHAR_SCREENS.go(extRoute); } catch (e) {}
    }
    Array.prototype.forEach.call(document.querySelectorAll(".nav-item"), function (b) {
      b.addEventListener("click", function () {
        /* الشاشات اللي بره app.js (نماذج الامتحانات، تغطية المنهج) بتملك مسارها بنفسها.
           لو كتبنا مسارها في state.route هنا، أول render بعد كده يلاقي مسار مش بتاعه. */
        if (b.hasAttribute("data-ext-route")) return;
        state.route = b.getAttribute("data-route");
        render();
      });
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
