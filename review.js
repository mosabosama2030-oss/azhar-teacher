/* المراجعة المتباعدة — كل سؤال بيتجاوب عليه بيدخل جدول مراجعة ليه تاريخ جاي.
   القاعدة: غلط → بكرة. صح أول مرة → ٣ أيام. صح تاني → أسبوع. صح تالت → ٢١ يوم.
   وغلط في أي مرحلة بيرجّع السؤال لبكرة ويصفّر العدّاد.
   التخزين: progress.review جوه نفس حفظ التقدم (app.js: save)، فالبيانات بتتحفظ في
   localStorage ونسخة على القرص مع بعض، وبترجع زي ما هي بعد قفل التطبيق.
   كل مفتاح = كود السؤال الثابت من data-items.js (مثال: fiqh:q3). */
(function () {
  "use strict";

  /* أيام المراجعة الجاية حسب عدد المرات الصح المتتالية: ١ → ٣ أيام، ٢ → أسبوع، ٣ → ٢١ يوم */
  var LADDER = [3, 7, 21];
  var WRONG_GAP = 1;          /* الغلط: السؤال يرجع بكرة */
  var STAGE_MAX = LADDER.length;
  var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
  var AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var answered = null;        /* آخر إجابة في وضع السؤال، عشان تتعرض النتيجة قبل الانتقال */

  function A() { return window.APP || {}; }
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return AR_DIGITS.charAt(+d); }); }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function esc(t) {
    var f = A().esc;
    if (typeof f === "function") return f(t);
    return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c];
    });
  }

  /* زر القراءة بصوت — الشكل والنطق في speech.js */
  function spkRow(kind, text, label) {
    var S = window.AZHAR_SPEECH;
    if (!S || typeof S.btn !== "function") return "";
    return '<div class="azh-speak-row">' + S.btn(kind, text, label) + '</div>';
  }

  /* اليوم الحقيقي — مش todayISO بتاع الخطة اللي بيتحدد في نطاق الترم */
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function addDays(s, n) {
    var p = String(s).split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    d.setDate(d.getDate() + n);
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function daysBetween(a, b) {
    var p = String(a).split("-"), q = String(b).split("-");
    return Math.round((new Date(+q[0], +q[1] - 1, +q[2]) - new Date(+p[0], +p[1] - 1, +p[2])) / 86400000);
  }
  function fmtDate(s) {
    var p = String(s).split("-");
    return (+p[2]) + " " + AR_MONTHS[+p[1] - 1];
  }

  function store() {
    var s = A().state;
    if (!s) return null;
    s.progress = s.progress || {};
    s.progress.review = s.progress.review || {};
    return s.progress.review;
  }

  /* السؤال اللي بيتسجل: لازم يكون في مخزن الأسئلة وعنده اختيارات.
     المقالي مش بيتسجل: مفيش تصحيح آلي ليه، فميعرفش يتقال عليه صح ولا غلط. */
  function trackable(code) {
    var it = (window.ITEMS || {})[code];
    return !!(it && it.options && it.options.length);
  }

  /* تحديث جدول سؤال واحد بعد إجابة. بيرجع المدخل بعد التحديث. */
  function touch(code, correct, day) {
    if (!code || !trackable(code)) return null;
    var m = store();
    if (!m) return null;
    var t = day || todayStr();
    var e = m[code] || { last: null, wrong: 0, ok: 0, stage: 0, seen: 0, due: t, at: null };
    e.seen = (e.seen || 0) + 1;
    e.at = new Date().toISOString();
    if (correct) {
      e.ok = (e.ok || 0) + 1;
      e.stage = Math.min(STAGE_MAX, (e.ok || 1));
      e.due = addDays(t, LADDER[e.stage - 1]);
      e.last = "right";
    } else {
      e.wrong = (e.wrong || 0) + 1;
      e.ok = 0;
      e.stage = 0;
      e.due = addDays(t, WRONG_GAP);
      e.last = "wrong";
    }
    m[code] = e;
    return e;
  }

  /* المستحق النهاردة — الأقدم أولًا (تاريخ الاستحقاق، وبعده تاريخ آخر إجابة) */
  /* خريطة الأسئلة المتجاوبة من حالة التطبيق — المراجعة بتبدأ باللي لسه ما اتجاوبش */
  function answeredMap() {
    var s = A().state || {};
    return (s.progress && s.progress.answered) || {};
  }

  function due(day) {
    var m = store(), t = day || todayStr(), out = [];
    if (!m) return out;
    Object.keys(m).forEach(function (code) {
      var e = m[code];
      if (!e || !e.due || e.due > t) return;
      if (!trackable(code)) return;
      out.push({ code: code, entry: e, it: window.ITEMS[code], overdue: daysBetween(e.due, t) });
    });
    var am = answeredMap();
    out.sort(function (x, y) {
      var qx = (am[x.code] && am[x.code].at) ? 1 : 0, qy = (am[y.code] && am[y.code].at) ? 1 : 0;
      if (qx !== qy) return qx - qy;
      if (x.entry.due !== y.entry.due) return x.entry.due < y.entry.due ? -1 : 1;
      var ax = x.entry.at || "", ay = y.entry.at || "";
      if (ax !== ay) return ax < ay ? -1 : 1;
      return x.code < y.code ? -1 : 1;
    });
    return out;
  }

  function all() { return store() || {}; }

  /* أقرب مراجعة جاية بعد النهاردة — للرسالة وقت ما مفيش مستحق */
  function nextDue(day) {
    var m = all(), t = day || todayStr(), best = null;
    Object.keys(m).forEach(function (code) {
      var e = m[code];
      if (!e || !e.due || e.due <= t) return;
      if (!best || e.due < best.due) best = { due: e.due, count: 0 };
    });
    if (!best) return null;
    Object.keys(m).forEach(function (code) { if (m[code] && m[code].due === best.due) best.count++; });
    return best;
  }

  /* اللي جاي بعد النهاردة — بيتعرض وقت ما مفيش مستحق، عشان السؤال اللي اتجاوب غلط
     النهاردة يبان في الشاشة بتاريخه (بكرة) مش يختفي */
  function upcoming(day, limit) {
    var m = all(), t = day || todayStr(), out = [];
    Object.keys(m).forEach(function (code) {
      var e = m[code];
      if (!e || !e.due || e.due <= t) return;
      if (!trackable(code)) return;
      out.push({ code: code, entry: e, it: window.ITEMS[code] });
    });
    out.sort(function (x, y) {
      if (x.entry.due !== y.entry.due) return x.entry.due < y.entry.due ? -1 : 1;
      return x.code < y.code ? -1 : 1;
    });
    return limit ? out.slice(0, limit) : out;
  }

  /* بكرة / بعد ٣ أيام / التاريخ — بيفرق في القراية */
  function dateLabel(due, t) {
    var n = daysBetween(t, due);
    if (n === 1) return "بكرة";
    if (n === 0) return "النهاردة";
    if (n > 1 && n <= 7) return "بعد " + arNum(n) + " أيام";
    return fmtDate(due);
  }

  function subjName(sid) {
    var f = A().shortName;
    return typeof f === "function" ? f(sid) : sid;
  }

  /* عدّاد الشريط: عدد المستحق على زرار «مراجعة النهاردة» */
  function paintNav() {
    var el = document.getElementById("review-nav-count");
    if (!el) return;
    var n = due().length;
    el.textContent = n ? arNum(n) : "";
    el.hidden = !n;
  }

  function header(route, title) {
    var f = A().header;
    if (typeof f === "function") f(route, title);
    paintNav();
  }

  function viewEl() {
    var v = A().view;
    if (typeof v === "function") return v();
    return document.getElementById("view");
  }

  /* ---------- الشاشة ---------- */
  function show() {
    var s = A().state;
    if (!s) return;
    paintNav();
    if (s.route === "review:ask") return ask();
    answered = null;
    return list();
  }

  function emptyCard(title, body, extra) {
    return '<div class="card empty"><div class="big">⟳</div><div><strong>' + esc(title) + '</strong></div>' +
      '<p class="hint" style="margin:8px 0 0">' + body + '</p>' + (extra || '') + '</div>';
  }

  function list() {
    header("review", "مراجعة النهاردة");
    var t = todayStr(), d = due(t), m = all(), known = Object.keys(m).length;
    var h = "";

    if (!known) {
      h += emptyCard("لسه مفيش أسئلة داخلة المراجعة",
        "أول ما تجاوبي على أي سؤال في الاختبارات أو التدريب، السؤال بيدخل هنا لوحده، وبيتعاد في اليوم اللي بعده لو غلط، وبعد ٣ أيام وبعد أسبوع وبعد ٢١ يوم لو صح.",
        '<div style="margin-top:14px"><button class="primary-btn" data-route-go="quizzes">افتحي الاختبارات</button></div>');
      viewEl().innerHTML = h;
      bindList();
      return;
    }

    if (!d.length) {
      var nx = nextDue(t);
      h += emptyCard("مفيش أسئلة مستحقة النهاردة",
        nx
          ? ("كل الأسئلة اللي في المراجعة مش مستحقة النهاردة. أقرب مراجعة جاية: <strong>" + esc(fmtDate(nx.due)) + "</strong> — " +
            arNum(nx.count) + " سؤال" + (nx.count === 1 ? "" : " أسئلة") + ".")
          : "كل الأسئلة اللي في المراجعة مش مستحقة النهاردة.",
        '<div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap"><button class="primary-btn" data-route-go="quizzes">اختبار جديد</button>' +
        '<button class="ghost-btn dark" data-route-go="progress">شوفي تقدمك</button></div>');
      h += '<p class="hint" style="margin-top:12px">أسئلة في المراجعة: ' + arNum(known) + ' · قواعد المواعيد: غلط → بكرة، صح أول مرة → ٣ أيام، صح تاني → أسبوع، صح تالت → ٢١ يوم.</p>';
      var up = upcoming(t);
      if (up.length) {
        h += '<h2 class="section">الجاي</h2><div class="card">';
        up.slice(0, 30).forEach(function (x) {
          h += '<div class="lesson"><span>' +
            '<span class="hint" style="opacity:.8">' + esc(subjName(x.it.subjectId)) + '</span> ' +
            esc(String(x.it.text || "").slice(0, 100)) +
            (String(x.it.text || "").length > 100 ? "…" : "") +
            '</span><span class="pg">' + esc(dateLabel(x.entry.due, t)) + '</span></div>';
        });
        if (up.length > 30) h += '<div class="lesson"><span class="hint">و' + arNum(up.length - 30) + ' سؤال كمان</span><span class="pg"></span></div>';
        h += '</div>';
      }
      viewEl().innerHTML = h;
      bindList();
      return;
    }

    var oldest = d[d.length - 1].overdue;
    h += '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">' +
      'مستحق النهاردة: <strong>' + arNum(d.length) + '</strong> سؤال' +
      (oldest > 0 ? ' — أقدمهم مستني من ' + arNum(oldest) + ' يوم' : '') +
      '. مرتبين بالأقدم، والمراجعة بتتسجّل في السجل زي أي إجابة تانية.</p></div>';
    h += '<div style="margin-bottom:16px;display:flex;gap:10px;flex-wrap:wrap"><button class="primary-btn" data-review-start="1">ابدأي المراجعة (' + arNum(d.length) + ')</button>' +
      '<button class="ghost-btn dark" data-route-go="errors">صفحة الأخطاء</button></div>';
    h += '<div class="card">';
    d.forEach(function (x) {
      var e = x.entry;
      h += '<div class="lesson"><span>' +
        '<span class="hint" style="opacity:.8">' + esc(subjName(x.it.subjectId)) + '</span> ' +
        esc(String(x.it.text || "").slice(0, 110)) +
        (String(x.it.text || "").length > 110 ? "…" : "") +
        '</span><span class="pg">' +
        (x.overdue > 0 ? 'متأخر ' + arNum(x.overdue) + ' يوم' : 'النهاردة') +
        (e.wrong ? ' · غلط ' + arNum(e.wrong) + ' مرة' : '') +
        ((answeredMap()[x.code] && answeredMap()[x.code].at) ? ' · ✓ اتحل' : '') +
        '</span></div>';
    });
    h += '</div>';
    h += '<p class="hint" style="margin-top:12px">أسئلة في المراجعة كلها: ' + arNum(known) + ' · قواعد المواعيد: غلط → بكرة، صح أول مرة → ٣ أيام، صح تاني → أسبوع، صح تالت → ٢١ يوم.</p>';
    viewEl().innerHTML = h;
    bindList();
  }

  /* نتيجة الإجابة اللي لسه متجاوبة: الاختيار الصح، الشرح، وتاريخ المراجعة الجاي */
  function feedback(a) {
    var it = (window.ITEMS || {})[a.code];
    var left = due().length;
    var h = '<button class="ghost-btn dark" data-route-go="review" style="margin-bottom:16px">← رجوع للقايمة</button>';
    if (!it) {
      viewEl().innerHTML = h + '<div class="card">السؤال مش في المخزن.</div>';
      bindList();
      return;
    }
    h += '<div class="card"><h2 style="margin:0 0 12px;font-size:19px;line-height:1.7">' + esc(it.text) + '</h2>' +
      spkRow("q", it.text);
    (it.options || []).forEach(function (o, i) {
      var cls = "option";
      if (i === it.answer) cls += " correct";
      else if (i === a.chosen) cls += " wrong";
      h += '<button class="' + cls + '" disabled>' + esc(o) + '</button>';
    });
    h += '<div class="card tight" style="margin-top:14px;background:' + (a.correct ? "#eef7f2" : "#fdf0ea") + '">' +
      '<strong>' + (a.correct ? "إجابة صحيحة" : "الإجابة الصحيحة: " + esc(it.options[it.answer])) + '</strong>' +
      '<p class="hint" style="margin:6px 0 0">' + esc(it.explain || "") + ' <span style="opacity:.7">(' + esc(it.page || "") + ')</span></p>' +
      '<p class="hint" style="margin:8px 0 0">المراجعة الجاية: <strong>' + esc(fmtDate(a.due)) + '</strong></p>' +
      spkRow("a", (a.correct ? "إجابة صحيحة. " : "الإجابة الصحيحة: " + it.options[it.answer] + ". ") + (it.explain || "")) + '</div>';
    h += '<div style="margin-top:14px"><button class="primary-btn" data-review-next="1">' +
      (left ? "السؤال اللي بعده (" + arNum(left) + ")" : "خلاص، اعرض الخلاصة") + '</button></div>';
    h += '</div>';
    viewEl().innerHTML = h;
    bindList();
  }

  function ask() {
    var s = A().state;
    var d = due();
    header("review", "مراجعة النهاردة");

    /* نتيجة آخر إجابة بتتعرض الأول — حتى لو ده كان آخر سؤال مستحق، عشان الإجابة
       الصحيحة والتاريخ الجاي يبانوا قبل شاشة الخلاصة */
    if (answered) return feedback(answered);

    /* خلص المستحق */
    if (!d.length) {
      var h = '<div class="card"><h2 style="margin:0 0 10px">خلصت مراجعة النهاردة</h2>' +
        '<p class="hint" style="margin:0">كل الأسئلة المستحقة اتجاوبت، وكل واحد خد تاريخه الجاي حسب إجابته.</p>' +
        '<div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap"><button class="primary-btn" data-route-go="review">رجوع للمراجعة</button>' +
        '<button class="ghost-btn dark" data-route-go="quizzes">اختبار جديد</button></div></div>';
      viewEl().innerHTML = h;
      bindList();
      return;
    }

    var x = d[0], it = x.it, e = x.entry;
    var h2 = '<button class="ghost-btn dark" data-route-go="review" style="margin-bottom:16px">← رجوع للقايمة</button>';
    h2 += '<div class="card tight" style="margin-bottom:12px"><div class="hint" style="margin:0">' +
      'سؤال مستحق · فاضل ' + arNum(d.length) + ' · ' + esc(subjName(it.subjectId)) +
      (x.overdue > 0 ? ' · متأخر ' + arNum(x.overdue) + ' يوم' : '') +
      ' · غلط قبل كده ' + arNum(e.wrong || 0) + ' مرة</div></div>';

    h2 += '<div class="card"><div class="hint" style="margin-bottom:8px">اختر الإجابة</div>' +
      '<h2 style="margin:0 0 10px;font-size:19px;line-height:1.7">' + esc(it.text) + '</h2>' +
      '<p class="hint" style="margin:0 0 16px;opacity:.85">المصدر: ' + esc(it.source || "") + (it.page ? ' — ' + esc(it.page) : '') + '</p>' +
      spkRow("q", it.text);
    (it.options || []).forEach(function (o, i) {
      h2 += '<button class="option" data-ropt="' + i + '">' + esc(o) + '</button>';
    });
    h2 += '</div>';
    viewEl().innerHTML = h2;
    bindList();
  }

  function bindList() {
    var v = viewEl();
    if (!v || !v.querySelectorAll) return;
    Array.prototype.forEach.call(v.querySelectorAll("[data-review-start]"), function (b) {
      b.addEventListener("click", function () {
        answered = null;
        A().state.route = "review:ask";
        A().render();
      });
    });
    Array.prototype.forEach.call(v.querySelectorAll("[data-review-next]"), function (b) {
      b.addEventListener("click", function () {
        answered = null;
        A().render();
      });
    });
    Array.prototype.forEach.call(v.querySelectorAll("[data-ropt]"), function (b) {
      b.addEventListener("click", function () {
        var s = A().state;
        var d = due();
        if (!d.length) return;
        var it = d[0].it, i = +b.getAttribute("data-ropt");
        var correct = i === it.answer;
        /* نفس مسار أي إجابة في التطبيق: يتسجل في السجل، وrecordAttempt بينادي touch فبيتحدث الجدول */
        if (typeof A().recordAttempt === "function") {
          A().recordAttempt({ code: it.code, subjectId: it.subjectId, chosen: i, correct: correct, secs: 0, mode: "review" });
        } else {
          touch(it.code, correct);
          if (typeof A().save === "function") A().save();
        }
        var e = (all())[it.code] || {};
        answered = { code: it.code, chosen: i, correct: correct, due: e.due };
        paintNav();
        A().render();
      });
    });
  }

  window.AZHAR_REVIEW = {
    touch: touch,
    due: due,
    all: all,
    nextDue: nextDue,
    upcoming: upcoming,
    show: show,
    today: todayStr,
    addDays: addDays,
    ladder: LADDER.slice(),
    paintNav: paintNav
  };
})();
