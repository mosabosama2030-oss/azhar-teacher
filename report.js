/* تقريري — تقرير أسبوعي لولي الأمر، من بيانات التطبيق نفسها.
   آخر ٧ أيام مقابل الـ٧ اللي قبلها: عدد الأسئلة، الدقة، الوقت التقريبي،
   كل مادة في سطر واحد (قبل / بعد)، وتلات حاجات محتاجة تركيز بالأسماء.
   لو الأسبوع مش كامل أو البيانات قليلة، التقرير بيقول كده بصراحة قبل أي رقم،
   ومش بيرسم تقرير فاضي. مفيش رقم هنا محسوب من غير سجل في التطبيق. */
(function () {
  "use strict";

  var STORE_KEY = "azhar-teacher-v1";
  var FLOOR = 5;        /* أقل عدد أسئلة عشان نسبة مادة تتعرض */
  var MIN_ANSWERS = 15; /* أقل عدد أسئلة عشان الأسبوع يبقى تقرير مش عيّنة */
  var MIN_DAYS = 3;     /* أقل عدد أيام مذاكرة في الأسبوع */
  var IMPROVE = 5;      /* فرق النقاط اللي يتقال عليه اتحسنت أو نزلت */
  var FOCUS_N = 3;      /* «محتاجة تركيز» بتلاتة بس */

  var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var SHORT = {
    fiqh: "الفقه", arabic1: "النحو والصرف", arabic2: "المطالعة والنصوص",
    osoul1: "الحديث والسيرة", osoul2: "التفسير والتوحيد", science: "العلوم والصحة",
    social: "الدراسات الاجتماعية", math: "الرياضيات", english: "الإنجليزية",
    culture: "الثقافة الإسلامية", quran: "القرآن والتجويد", tajweed: "التجويد",
    computer: "الكمبيوتر", art: "التربية الفنية", advanced: "المستوى الرفيع"
  };

  /* ---------- أدوات ---------- */
  function readState() {
    try { var r = localStorage.getItem(STORE_KEY); return r ? JSON.parse(r) : {}; } catch (e) { return {}; }
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function arNum(v) { return String(v == null ? "" : v).replace(/[0-9]/g, function (d) { return AR_DIGITS.charAt(+d); }); }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function dayIso(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function midnight(d) { var x = new Date(d.getTime()); x.setHours(0, 0, 0, 0); return x; }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function fmtDay(iso) { var p = String(iso).split("-"); return arNum(+p[2]) + " " + (MONTHS[+p[1] - 1] || ""); }
  function subjectName(id) {
    if (SHORT[id]) return SHORT[id];
    var list = window.SUBJECTS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].name;
    return id;
  }
  function timeLabel(min) {
    if (min == null) return "—";
    if (min < 1) return "أقل من دقيقة";
    var h = Math.floor(min / 60), m = Math.round(min % 60);
    if (!h) return arNum(m) + " دقيقة";
    return arNum(h) + "س" + (m ? " " + arNum(m) + "د" : "");
  }
  function pctLabel(v) { return v == null ? "—" : arNum(Math.round(v)) + "٪"; }

  /* ---------- الحساب: الأسبوع الحالي والأسبوع اللي قبله ---------- */
  function build(now) {
    var st = readState();
    var log = (st.log || []).filter(function (r) { return r && r.at && r.subjectId; });
    var sessions = ((st.progress && st.progress.sessions) || []).filter(function (s) { return s && s.start; });

    var today = midnight(now || new Date());
    var from = addDays(today, -6);        /* ٧ أيام شاملة النهارده */
    var prevTo = addDays(today, -7);
    var prevFrom = addDays(today, -13);
    var fromIso = dayIso(from), todayIso = dayIso(today);
    var prevFromIso = dayIso(prevFrom), prevToIso = dayIso(prevTo);

    var cur = { n: 0, ok: 0, secs: 0, days: {}, subjects: {} };
    var prev = { n: 0, ok: 0, subjects: {} };
    var firstAt = null, lastAt = null;

    function slot(map, id) {
      var s = map[id];
      if (!s) s = map[id] = { n: 0, ok: 0, secs: 0, lastAt: null };
      return s;
    }

    log.forEach(function (r) {
      var day = String(r.at).slice(0, 10);
      if (!firstAt || r.at < firstAt) firstAt = r.at;
      if (!lastAt || r.at > lastAt) lastAt = r.at;
      var secs = r.secs != null ? +r.secs : (r.ms ? +r.ms / 1000 : 0);
      if (!isFinite(secs) || secs < 0) secs = 0;
      if (day >= fromIso && day <= todayIso) {
        var s = slot(cur.subjects, r.subjectId);
        s.n++; s.secs += secs; if (r.correct) s.ok++;
        if (!s.lastAt || r.at > s.lastAt) s.lastAt = r.at;
        cur.n++; cur.secs += secs; if (r.correct) cur.ok++;
        cur.days[day] = true;
      } else if (day >= prevFromIso && day <= prevToIso) {
        var p = slot(prev.subjects, r.subjectId);
        p.n++; if (r.correct) p.ok++;
        prev.n++; if (r.correct) prev.ok++;
      }
    });

    /* الوقت: مدة الجلسات المسجلة لو أطول، وإلا مجموع زمن الإجابات — الاتنين مسجلين في التطبيق */
    var sessSec = 0;
    sessions.forEach(function (s) {
      var d = String(s.start).slice(0, 10);
      if (d < fromIso || d > todayIso) return;
      if (!s.end) return;
      var a = Date.parse(s.start), b = Date.parse(s.end);
      if (isFinite(a) && isFinite(b) && b > a) sessSec += (b - a) / 1000;
    });
    var bySession = sessSec > cur.secs;
    var minutes = Math.round((bySession ? sessSec : cur.secs) / 60);

    var ids = {};
    Object.keys(cur.subjects).forEach(function (k) { ids[k] = 1; });
    Object.keys(prev.subjects).forEach(function (k) { ids[k] = 1; });

    var subjects = Object.keys(ids).map(function (id) {
      var c = cur.subjects[id] || { n: 0, ok: 0, secs: 0, lastAt: null };
      var p = prev.subjects[id] || { n: 0, ok: 0 };
      var acc = c.n ? Math.round(c.ok / c.n * 100) : null;
      var prevAcc = p.n ? Math.round(p.ok / p.n * 100) : null;
      var lastAtSub = c.lastAt;
      if (!lastAtSub) {
        log.forEach(function (r) { if (r.subjectId === id && (!lastAtSub || r.at > lastAtSub)) lastAtSub = r.at; });
      }
      var daysSince = lastAtSub ? Math.max(0, Math.round((today - midnight(new Date(lastAtSub))) / 86400000)) : null;
      return {
        id: id, name: subjectName(id), n: c.n, ok: c.ok, acc: acc,
        prevN: p.n, prevOk: p.ok, prevAcc: prevAcc,
        delta: (acc != null && prevAcc != null) ? acc - prevAcc : null,
        minutes: Math.round(c.secs / 60), lastAt: lastAtSub, daysSince: daysSince
      };
    });

    /* ترتيب الصفوف: اللي اتحسن الأول، وبعده اللي نزل، وبعده اللي مالوش مقارنة */
    subjects.sort(function (a, b) {
      var da = a.delta == null ? -999 : a.delta, db = b.delta == null ? -999 : b.delta;
      if (da !== db) return db - da;
      if ((b.n || 0) !== (a.n || 0)) return (b.n || 0) - (a.n || 0);
      return a.name < b.name ? -1 : 1;
    });

    var improved = subjects.filter(function (s) { return s.delta != null && s.delta >= IMPROVE && s.n >= FLOOR && s.prevN >= FLOOR; });
    var declined = subjects.filter(function (s) { return s.delta != null && s.delta <= -IMPROVE && s.n >= FLOOR && s.prevN >= FLOOR; });

    /* «محتاجة تركيز»: أدلة حقيقية بس — دقة ضعيفة، أو نزول واضح، أو مادة مفتوحتش من أيام */
    var focus = subjects.map(function (s) {
      var score = 0, why = null, strongest = 0;
      if (s.n >= FLOOR && s.acc != null) {
        score += (100 - s.acc) / 100;
        if (s.acc < 75) { why = "دقتها " + pctLabel(s.acc) + " في " + arNum(s.n) + " سؤال"; strongest = (100 - s.acc) / 100; }
      }
      if (s.delta != null && s.delta <= -IMPROVE) {
        var w = Math.min(1, -s.delta / 40) * 0.9;
        score += w;
        if (w > strongest) { why = "نزلت " + arNum(-s.delta) + " نقطة عن الأسبوع اللي قبله"; strongest = w; }
      }
      if (s.daysSince != null && s.daysSince >= 5 && (s.n + s.prevN) > 0) {
        var w2 = Math.min(1, s.daysSince / 10) * 0.9;
        score += w2;
        if (w2 > strongest) { why = "بقالها " + arNum(s.daysSince) + " يوم مفتوحتش"; strongest = w2; }
      }
      var qualifies = (s.n >= FLOOR && s.acc != null && s.acc < 75) ||
        (s.delta != null && s.delta <= -IMPROVE) ||
        (s.daysSince != null && s.daysSince >= 5 && (s.n + s.prevN) > 0);
      return { id: s.id, name: s.name, reason: why, score: score, n: s.n, acc: s.acc, daysSince: s.daysSince, ok: qualifies };
    }).filter(function (f) { return f.ok && f.reason; })
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, FOCUS_N);

    var daysStudied = Object.keys(cur.days).length;
    var coverage = 0;
    if (firstAt) coverage = Math.min(7, Math.round((today - midnight(new Date(firstAt))) / 86400000) + 1);

    var status = "ok", note = null;
    if (cur.n === 0) {
      status = "empty";
      note = firstAt
        ? "آخر نشاط مسجّل في التطبيق: " + fmtDay(String(lastAt).slice(0, 10)) + ". مفيش أي إجابة في آخر ٧ أيام، فمفيش تقرير أسبوعي."
        : "التطبيق لسه ما اتسجلش فيه أي إجابة، فمفيش تقرير أسبوعي. أول ما تحل أسئلة، التقرير بيبدأ يتكوّن.";
    } else if (coverage < 7) {
      status = "partial";
      note = "الأسبوع مش كامل: أول نشاط مسجّل يوم " + fmtDay(String(firstAt).slice(0, 10)) +
        "، يعني " + arNum(coverage) + " يوم من ٧. الأرقام اللي تحت عن الأيام دي بس، مش عن أسبوع كامل.";
    } else if (cur.n < MIN_ANSWERS || daysStudied < MIN_DAYS) {
      status = "thin";
      note = "الأسبوع كامل بس البيانات قليلة: " + arNum(cur.n) + " سؤال في " + arNum(daysStudied) +
        " يوم. محتاجين " + arNum(MIN_ANSWERS) + " سؤال على " + arNum(MIN_DAYS) + " أيام على الأقل عشان التقرير يبان صح.";
    }

    return {
      status: status, note: note,
      from: fromIso, to: todayIso, prevFrom: prevFromIso, prevTo: prevToIso,
      n: cur.n, ok: cur.ok, acc: cur.n ? Math.round(cur.ok / cur.n * 100) : null,
      prevN: prev.n, prevAcc: prev.n ? Math.round(prev.ok / prev.n * 100) : null,
      minutes: minutes, bySession: bySession,
      daysStudied: daysStudied, coverage: coverage,
      subjects: subjects, improved: improved, declined: declined, focus: focus,
      firstAt: firstAt, lastAt: lastAt, floor: FLOOR, minAnswers: MIN_ANSWERS
    };
  }

  /* ---------- الشاشة ---------- */
  var STYLE_ID = "azhar-report-style";
  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement("style");
    s.id = STYLE_ID;
    s.textContent = [
      ".rp-hero{border-radius:22px;padding:26px 26px 22px;color:#f3f8f5;position:relative;overflow:hidden;",
      "background:linear-gradient(155deg,var(--emerald) 0%,#0a2f25 72%);box-shadow:0 16px 40px rgba(12,58,45,.18)}",
      ".rp-hero::after{content:'';position:absolute;inset-inline-start:-40px;top:-60px;width:220px;height:220px;border-radius:50%;",
      "background:radial-gradient(circle,rgba(200,165,60,.30),transparent 68%)}",
      ".rp-kicker{font-size:12.5px;letter-spacing:.4px;color:rgba(243,248,245,.72)}",
      ".rp-title{font-size:29px;font-weight:700;margin:6px 0 4px}",
      ".rp-range{font-size:14px;color:var(--gold-soft)}",
      ".rp-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin:16px 0 4px}",
      ".rp-stat{background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:16px 16px 14px;box-shadow:var(--shadow-sm)}",
      ".rp-stat b{display:block;font-size:26px;line-height:1.3;color:var(--emerald);font-variant-numeric:tabular-nums}",
      ".rp-stat span{font-size:12.5px;color:var(--muted)}",
      ".rp-stat small{display:block;font-size:11.5px;color:var(--muted);margin-top:4px}",
      ".rp-note{display:flex;gap:10px;align-items:flex-start;border-radius:14px;padding:14px 16px;font-size:13.5px;line-height:1.85;",
      "background:rgba(200,165,60,.10);border:1px solid rgba(200,165,60,.34);color:#6b5416;margin:14px 0 0}",
      ".rp-note.hard{background:rgba(180,69,47,.07);border-color:rgba(180,69,47,.28);color:#8a2b2b}",
      ".rp-row{display:grid;grid-template-columns:1fr 104px 78px 88px;gap:6px;align-items:center;padding:11px 0 12px;border-bottom:1px dashed var(--line)}",
      ".rp-row:last-child{border-bottom:0}",
      ".rp-name{font-size:14px;font-weight:600}",
      ".rp-before,.rp-after{text-align:center;font-size:13px;font-variant-numeric:tabular-nums;white-space:nowrap}",
      ".rp-before{color:var(--muted)}",
      ".rp-after{font-weight:700;color:var(--ink);font-size:15px}",
      ".rp-delta{font-size:12.5px;font-weight:700;padding:3px 8px;border-radius:999px;white-space:nowrap;text-align:center;justify-self:center}",
      ".rp-delta.up{color:#1f6448;background:rgba(47,125,93,.12)}",
      ".rp-delta.down{color:#9c3a26;background:rgba(180,69,47,.12)}",
      ".rp-delta.flat{color:var(--muted);background:rgba(108,124,116,.12)}",
      ".rp-bar{grid-column:1/-1;height:7px;border-radius:6px;background:rgba(12,58,45,.08);position:relative;overflow:hidden;margin-top:2px}",
      ".rp-bar i{position:absolute;inset-inline-start:0;top:0;bottom:0;border-radius:6px;background:linear-gradient(90deg,var(--emerald-3),var(--emerald))}",
      ".rp-bar u{position:absolute;top:-2px;bottom:-2px;width:2px;background:rgba(200,165,60,.9);border-radius:2px}",
      ".rp-focus{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}",
      ".rp-focus-card{background:linear-gradient(180deg,#fffdf8,#fbf8ef);border:1px solid rgba(200,165,60,.38);border-radius:16px;padding:16px}",
      ".rp-rank{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:9px;",
      "background:var(--emerald);color:#fff;font-size:13px;font-weight:700;margin-bottom:9px}",
      ".rp-focus-name{font-size:15px;font-weight:700;margin:0 0 6px}",
      ".rp-focus-why{font-size:13px;line-height:1.8;margin:0;color:#5c5340}",
      ".rp-focus-evi{font-size:11.5px;color:var(--muted);margin:8px 0 0}",
      ".rp-actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center}",
      ".rp-status{font-size:12.5px;color:var(--muted);margin:10px 0 0;line-height:1.8}",
      ".rp-foot{font-size:11.5px;color:var(--muted);line-height:1.9;margin:12px 0 0}"
    ].join("");
    document.head.appendChild(s);
  }

  function deltaChip(s) {
    if (!s.n) return '<span class="rp-delta flat">مفتوحتش</span>';
    if (s.delta == null) return '<span class="rp-delta flat">أول أسبوع</span>';
    if (s.delta > 0) return '<span class="rp-delta up">▲ ' + arNum(s.delta) + "</span>";
    if (s.delta < 0) return '<span class="rp-delta down">▼ ' + arNum(-s.delta) + "</span>";
    return '<span class="rp-delta flat">ثابتة</span>';
  }

  function subjectRow(s) {
    var afterW = s.acc == null ? 0 : Math.max(0, Math.min(100, s.acc));
    var beforePos = s.prevAcc == null ? null : Math.max(0, Math.min(100, s.prevAcc));
    var h = '<div class="rp-row" data-subject-row="' + esc(s.id) + '">';
    h += '<div class="rp-name">' + esc(s.name) + "</div>";
    h += '<div class="rp-before">' + (s.prevAcc == null ? "—" : "قبل " + pctLabel(s.prevAcc)) + "</div>";
    h += '<div class="rp-after">' + pctLabel(s.acc) + "</div>";
    h += deltaChip(s);
    h += '<div class="rp-bar"><i style="width:' + afterW + '%"></i>' +
      (beforePos == null ? "" : '<u style="inset-inline-start:' + beforePos + '%"></u>') + "</div>";
    h += "</div>";
    return h;
  }

  function emptyBody(m) {
    var h = '<div class="card">';
    h += '<div class="rp-note hard" style="margin:0 0 14px"><span>ⓘ</span><span>' + esc(m.note) + "</span></div>";
    if (m.n > 0) {
      h += '<div class="lesson"><span>أسئلة في آخر ٧ أيام</span><span class="pg">' + arNum(m.n) + "</span></div>";
      h += '<div class="lesson"><span>أيام مذاكرة</span><span class="pg">' + arNum(m.daysStudied) + " من ٧</span></div>";
    }
    h += '<div class="lesson"><span>عشان التقرير يظهر</span><span class="pg">٧ أيام من أول استخدام</span></div>';
    h += '<div class="lesson"><span>وعلى الأقل</span><span class="pg">' + arNum(MIN_ANSWERS) + " سؤال على " + arNum(MIN_DAYS) + " أيام</span></div>";
    h += '<p class="rp-foot">التقرير مش بيتولّد فاضي: لو مفيش بيانات أسبوع، بتظهر الرسالة دي بدل أرقام ملهاش معنى. ' +
      "الأرقام كلها من سجل التطبيق على الجهاز، وبتتحسب لوحدها أول ما البيانات تكفي.</p>";
    h += "</div>";
    return h;
  }

  function render(root) {
    ensureStyle();
    var m = build(new Date());
    var h = "";

    h += '<div class="rp-hero">' +
      '<div class="rp-kicker">معلمة الأزهر · الصف الثالث الإعدادي الأزهري</div>' +
      '<div class="rp-title">تقريري</div>' +
      '<div class="rp-range">من ' + fmtDay(m.from) + " إلى " + fmtDay(m.to) + " · آخر ٧ أيام</div>" +
      "</div>";

    if (m.status === "empty") {
      h += emptyBody(m);
      root.innerHTML = h;
      return m;
    }

    if (m.note) h += '<div class="rp-note"><span>ⓘ</span><span>' + esc(m.note) + "</span></div>";

    /* الأرقام الأساسية */
    var accSub = m.prevAcc == null ? "مفيش أسبوع سابق للمقارنة"
      : "كانت " + pctLabel(m.prevAcc) + " الأسبوع اللي قبله";
    h += '<div class="rp-stats">' +
      '<div class="rp-stat" data-stat="questions"><b>' + arNum(m.n) + '</b><span>سؤال في ٧ أيام</span><small>' + arNum(m.ok) + " إجابة صح</small></div>" +
      '<div class="rp-stat" data-stat="accuracy"><b>' + pctLabel(m.acc) + '</b><span>الدقة</span><small>' + esc(accSub) + "</small></div>" +
      '<div class="rp-stat" data-stat="minutes"><b>' + esc(timeLabel(m.minutes)) + '</b><span>وقت تقريبي</span><small>' +
      (m.bySession ? "من مدة الجلسات المسجلة" : "من زمن الإجابات المسجل") + "</small></div>" +
      '<div class="rp-stat" data-stat="days"><b>' + arNum(m.daysStudied) + '/٧</b><span>أيام مذاكرة</span><small>في آخر ٧ أيام</small></div>' +
      "</div>";

    /* المواد: قبل / بعد */
    h += '<h2 class="section">المواد — قبل / بعد</h2><div class="card">';
    h += '<p class="hint" style="margin:0 0 10px">«قبل» = دقة المادة في الأسبوع اللي فات (١٤–٧ أيام)، «بعد» = دقة آخر ٧ أيام. ' +
      "الخط الذهبي على الشريط مكان «قبل».</p>";
    var rows = m.subjects.filter(function (s) { return s.n > 0 || s.prevN > 0; });
    if (!rows.length) h += '<p class="hint" style="margin:0">مفيش مواد ليها بيانات في الفترتين.</p>';
    rows.forEach(function (s) { h += subjectRow(s); });
    if (m.improved.length || m.declined.length) {
      h += '<p class="hint" style="margin:12px 0 0;line-height:2">';
      if (m.improved.length) h += "<strong>اتحسنت:</strong> " + m.improved.map(function (s) { return esc(s.name) + " +" + arNum(s.delta); }).join(" · ");
      if (m.improved.length && m.declined.length) h += " — ";
      if (m.declined.length) h += "<strong>نزلت:</strong> " + m.declined.map(function (s) { return esc(s.name) + " −" + arNum(-s.delta); }).join(" · ");
      h += "</p>";
    } else {
      h += '<p class="hint" style="margin:12px 0 0">مفيش مادة اتحركت ' + arNum(IMPROVE) +
        " نقطة أو أكتر في الاتجاهين، أو المقارنة لسه مش متاحة (محتاجة " + arNum(FLOOR) + " سؤال في كل أسبوع).</p>";
    }
    h += "</div>";

    /* محتاجة تركيز */
    h += '<h2 class="section">محتاجة تركيز</h2>';
    if (m.focus.length) {
      h += '<div class="rp-focus">';
      m.focus.forEach(function (f, i) {
        h += '<div class="rp-focus-card" data-focus="' + esc(f.id) + '"><span class="rp-rank">' + arNum(i + 1) + "</span>" +
          '<p class="rp-focus-name">' + esc(f.name) + "</p>" +
          '<p class="rp-focus-why">' + esc(f.reason) + "</p>" +
          '<p class="rp-focus-evi">' + (f.acc == null ? "مفتوحتش الأسبوع ده" : "دقة " + pctLabel(f.acc) + " · " + arNum(f.n) + " سؤال") +
          (f.daysSince == null ? "" : " · آخر مرة قبل " + arNum(f.daysSince) + " يوم") + "</p></div>";
      });
      h += "</div>";
      if (m.focus.length < FOCUS_N) {
        h += '<p class="hint" style="margin:10px 0 0">مفيش غير ' + arNum(m.focus.length) + " مواد عندها دليل كفاية؛ الباقي مفيش عليه بيانات تستاهل تحذير.</p>";
      }
    } else {
      h += '<div class="card"><p class="hint" style="margin:0">مفيش مادة محتاجة تركيز بدليل: مفيش مادة دقتها تحت ٧٥٪ ولا نازلة، ولا مادة مفتوحتش من ٥ أيام.</p></div>';
    }

    /* التصدير */
    h += '<h2 class="section">تصدير التقرير</h2><div class="card">';
    h += '<p style="margin:0 0 12px;line-height:1.9">التقرير بيتصدّر صورة أو PDF من نفس الأرقام اللي فوق، جاهزة تتبعت على واتساب.</p>';
    h += '<div class="rp-actions">' +
      '<button class="primary-btn" id="rp-png">تصدير صورة (PNG)</button>' +
      '<button class="ghost-btn dark" id="rp-pdf">تصدير PDF</button>' +
      "</div>";
    h += '<p class="rp-status" id="rp-status">الصورة بتتحفظ في مجلد التنزيلات على الجهاز. في نسخة ويندوز، الملفات بتتحفظ في «المستندات».</p>';
    h += '<p class="rp-foot">مصدر كل رقم: سجل الإجابات والجلسات المحفوظ جوه التطبيق على الجهاز — مفيش إنترنت ولا تخمين. ' +
      "الوقت تقريبي لأنه مجموع زمن الإجابات أو مدة الجلسات المسجلة، مش توقيت لكل نقرة.</p>";
    h += "</div>";

    root.innerHTML = h;

    var png = document.getElementById("rp-png");
    var pdf = document.getElementById("rp-pdf");
    var status = document.getElementById("rp-status");
    function mark(state) { if (status) status.setAttribute("data-state", state); }
    if (png) png.addEventListener("click", function () {
      status.textContent = "بنجهّز الصورة…"; mark("working");
      exportImage(m).then(function (name) {
        status.textContent = "الصورة جاهزة: " + name + " — افتح واتساب وابعت الصورة."; mark("done");
      }).catch(function (err) {
        status.textContent = "التصدير ما كملش: " + (err && err.message ? err.message : "خطأ غير معروف"); mark("failed");
      });
    });
    if (pdf) pdf.addEventListener("click", function () {
      status.textContent = "بنجهّز الـPDF…"; mark("working");
      exportPdf(m).then(function (name) {
        status.textContent = "الـPDF جاهز: " + name + " — ينفع يتبعت على واتساب كملف."; mark("done");
      }).catch(function (err) {
        status.textContent = "التصدير ما كملش: " + (err && err.message ? err.message : "خطأ غير معروف"); mark("failed");
      });
    });

    return m;
  }

  /* ---------- الرسم على canvas (نفس الموديل، مفيش أرقام تانية) ---------- */
  function drawCanvas(m) {
    var W = 1240, M = 64;
    var RM = W - M - 28, LM = M + 28;
    var rows = m.subjects.filter(function (s) { return s.n > 0 || s.prevN > 0; }).slice(0, 9);
    var focusRows = m.focus.slice(0, FOCUS_N);
    var hasSummary = !!(m.improved.length || m.declined.length);
    var subjectsH = 104 + rows.length * 88 + (hasSummary ? 74 : 40);
    var focusH = 104 + Math.max(1, focusRows.length) * 116 + 56;
    var H = 250 + 40 + (m.note ? 100 : 0) + 150 + 44 + subjectsH + 44 + focusH + 44 + 150;

    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var x = c.getContext("2d");
    x.direction = "rtl";
    x.textBaseline = "alphabetic";

    var FONT = "'Cairo','Segoe UI',Tahoma,'Noto Naskh Arabic',sans-serif";
    function font(size, weight) { x.font = (weight || 600) + " " + size + "px " + FONT; }
    function text(str, px, py, size, weight, color, align) {
      font(size, weight);
      x.fillStyle = color || "#12211b";
      x.textAlign = align || "right";
      x.fillText(String(str), px, py);
    }
    function roundRect(px, py, w, h, r, fill, stroke) {
      x.beginPath();
      x.moveTo(px + r, py);
      x.lineTo(px + w - r, py);
      x.quadraticCurveTo(px + w, py, px + w, py + r);
      x.lineTo(px + w, py + h - r);
      x.quadraticCurveTo(px + w, py + h, px + w - r, py + h);
      x.lineTo(px + r, py + h);
      x.quadraticCurveTo(px, py + h, px, py + h - r);
      x.lineTo(px, py + r);
      x.quadraticCurveTo(px, py, px + r, py);
      x.closePath();
      if (fill) { x.fillStyle = fill; x.fill(); }
      if (stroke) { x.strokeStyle = stroke; x.lineWidth = 1; x.stroke(); }
    }

    /* الخلفية والترويسة */
    x.fillStyle = "#f7f4ec";
    x.fillRect(0, 0, W, H);
    var g = x.createLinearGradient(0, 0, W, 250);
    g.addColorStop(0, "#0c3a2d"); g.addColorStop(1, "#0a2f25");
    x.fillStyle = g;
    x.fillRect(0, 0, W, 250);
    x.beginPath(); x.arc(W - 90, 30, 150, 0, Math.PI * 2);
    x.fillStyle = "rgba(200,165,60,0.13)"; x.fill();

    text("معلمة الأزهر · الصف الثالث الإعدادي الأزهري", RM, 62, 20, 400, "rgba(243,248,245,.72)");
    text("تقريري", RM, 128, 54, 700, "#f3f8f5");
    text("من " + fmtDay(m.from) + " إلى " + fmtDay(m.to) + " · آخر ٧ أيام", RM, 176, 24, 400, "#efdca6");
    var badge = m.status === "ok" ? "أسبوع كامل" : (m.status === "partial" ? "أسبوع مش كامل" : "بيانات قليلة");
    text(badge, LM, 62, 18, 600, "rgba(243,248,245,.62)", "left");

    var y = 250 + 40;

    /* ملاحظة الصدق، لو فيه */
    if (m.note) {
      roundRect(M, y, W - M * 2, 76, 14, "rgba(200,165,60,.14)", "rgba(200,165,60,.45)");
      var nl = wrap(x, m.note, W - M * 2 - 40, 19);
      var ty = y + 32;
      nl.slice(0, 2).forEach(function (ln) { text(ln, RM, ty, 19, 400, "#6b5416"); ty += 26; });
      y += 100;
    }

    /* الأرقام */
    var tiles = [
      { v: arNum(m.n), l: "سؤال في ٧ أيام", s: arNum(m.ok) + " إجابة صح" },
      { v: pctLabel(m.acc), l: "الدقة", s: m.prevAcc == null ? "مفيش أسبوع سابق" : "كانت " + pctLabel(m.prevAcc) },
      { v: timeLabel(m.minutes), l: "وقت تقريبي", s: m.bySession ? "من مدة الجلسات" : "من زمن الإجابات" },
      { v: arNum(m.daysStudied) + "/٧", l: "أيام مذاكرة", s: "في آخر ٧ أيام" }
    ];
    var tw = (W - M * 2 - 3 * 16) / 4;
    tiles.forEach(function (t, i) {
      var px = RM - tw - i * (tw + 16);
      roundRect(px, y, tw, 150, 18, "#ffffff", "#e6e1d3");
      text(t.v, px + tw - 20, y + 62, 32, 700, "#0c3a2d");
      text(t.l, px + tw - 20, y + 96, 17, 600, "#12211b");
      text(t.s, px + tw - 20, y + 124, 15, 400, "#6c7c74");
    });
    y += 150 + 44;

    /* المواد: قبل / بعد — نفس أعمدة الشاشة */
    var beforeRight = RM - 392, afterRight = beforeRight - 128, deltaRight = afterRight - 96;
    roundRect(M, y, W - M * 2, subjectsH, 20, "#ffffff", "#e6e1d3");
    text("المواد — قبل / بعد", RM, y + 46, 25, 700, "#0c3a2d");
    text("قبل = الأسبوع اللي فات · بعد = آخر ٧ أيام · الخط الذهبي مكان «قبل»", RM, y + 76, 16, 400, "#6c7c74");
    var ry = y + 104;
    rows.forEach(function (s) {
      text(s.name, RM, ry + 24, 20, 600, "#12211b");
      text(s.prevAcc == null ? "—" : "قبل " + pctLabel(s.prevAcc), beforeRight, ry + 24, 17, 400, "#6c7c74", "center");
      text(pctLabel(s.acc), afterRight, ry + 24, 22, 700, "#12211b", "center");
      if (!s.n) text("مفتوحتش", deltaRight, ry + 24, 16, 600, "#6c7c74", "center");
      else if (s.delta == null) text("أول أسبوع", deltaRight, ry + 24, 16, 600, "#6c7c74", "center");
      else if (s.delta > 0) text("▲ " + arNum(s.delta), deltaRight, ry + 24, 17, 700, "#1f6448", "center");
      else if (s.delta < 0) text("▼ " + arNum(-s.delta), deltaRight, ry + 24, 17, 700, "#9c3a26", "center");
      else text("ثابتة", deltaRight, ry + 24, 16, 600, "#6c7c74", "center");

      var trackW = RM - LM, trackX = LM, trackY = ry + 46, trackH = 10;
      roundRect(trackX, trackY, trackW, trackH, 5, "rgba(12,58,45,0.09)");
      var after = s.acc == null ? 0 : Math.max(0, Math.min(100, s.acc));
      if (after > 0) roundRect(trackX + trackW - trackW * after / 100, trackY, Math.max(8, trackW * after / 100), trackH, 5, "#15523f");
      if (s.prevAcc != null) {
        var bx = trackX + trackW - trackW * Math.max(0, Math.min(100, s.prevAcc)) / 100;
        x.fillStyle = "#c8a53c";
        x.fillRect(bx - 1.5, trackY - 4, 3, trackH + 8);
      }
      x.strokeStyle = "#eee9db"; x.lineWidth = 1;
      x.beginPath(); x.moveTo(RM, ry + 72); x.lineTo(LM, ry + 72); x.stroke();
      ry += 88;
    });
    if (hasSummary) {
      var sum = "";
      if (m.improved.length) sum += "اتحسنت: " + m.improved.map(function (s) { return s.name + " +" + arNum(s.delta); }).join(" · ");
      if (m.improved.length && m.declined.length) sum += "   |   ";
      if (m.declined.length) sum += "نزلت: " + m.declined.map(function (s) { return s.name + " −" + arNum(-s.delta); }).join(" · ");
      var sy = ry + 14;
      wrap(x, sum, W - M * 2 - 56, 17).slice(0, 2).forEach(function (ln) {
        text(ln, RM, sy, 17, 600, "#5c5340"); sy += 24;
      });
    }
    y += subjectsH + 44;

    /* محتاجة تركيز */
    roundRect(M, y, W - M * 2, focusH, 20, "#ffffff", "#e6e1d3");
    text("محتاجة تركيز", RM, y + 46, 25, 700, "#0c3a2d");
    text("تلاتة بس، وكل واحدة بدليلها", RM, y + 76, 16, 400, "#6c7c74");
    var fy = y + 100;
    if (!focusRows.length) text("مفيش مادة محتاجة تركيز بدليل في الأسبوع ده.", RM, fy + 30, 18, 400, "#6c7c74");
    focusRows.forEach(function (f, i) {
      roundRect(LM, fy, W - M * 2 - 56, 96, 14, "#fbf8ef", "rgba(200,165,60,.38)");
      roundRect(RM - 40, fy + 26, 40, 40, 12, "#0c3a2d");
      text(arNum(i + 1), RM - 20, fy + 54, 22, 700, "#ffffff", "center");
      text(f.name, RM - 58, fy + 42, 21, 700, "#12211b");
      text(f.reason, RM - 58, fy + 74, 17, 400, "#5c5340");
      fy += 116;
    });
    y += focusH + 44;

    /* التذييل */
    text("من بيانات التطبيق على الجهاز — بدون إنترنت. الوقت تقريبي: مجموع زمن الإجابات أو مدة الجلسات المسجلة.",
      RM, H - 62, 15, 400, "#6c7c74");
    text("اتولّد: " + fmtDay(dayIso(new Date())) + " " + arNum(new Date().getFullYear()), RM, H - 34, 15, 400, "#6c7c74");

    return c;
  }

  /* تقسيم النص على سطور بعرض معيّن */
  function wrap(ctx, str, maxWidth, size) {
    var words = String(str).split(" "), lines = [], line = "";
    ctx.font = "400 " + size + "px 'Cairo','Segoe UI',Tahoma,sans-serif";
    for (var i = 0; i < words.length; i++) {
      var t = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(t).width > maxWidth && line) { lines.push(line); line = words[i]; }
      else line = t;
    }
    if (line) lines.push(line);
    return lines;
  }

  function fileName(ext) { return "تقريري-" + dayIso(new Date()) + "." + ext; }

  function save(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 3000);
  }

  function ready() {
    if (document.fonts && document.fonts.ready) return document.fonts.ready;
    return Promise.resolve();
  }

  function exportImage(m) {
    return ready().then(function () {
      var c = drawCanvas(m || build(new Date()));
      return new Promise(function (resolve, reject) {
        c.toBlob(function (blob) {
          if (!blob) return reject(new Error("الصورة ما اتولدتش"));
          var name = fileName("png");
          save(blob, name);
          resolve(name);
        }, "image/png");
      });
    });
  }

  /* PDF صفحة واحدة: صورة التقرير نفسها جوّه الصفحة، من غير أي مكتبة خارجية */
  function pdfFromJpeg(jpeg, w, h) {
    var enc = new TextEncoder();
    var A4W = 595.28, A4H = 841.89, margin = 16;
    var scale = Math.min((A4W - margin * 2) / w, (A4H - margin * 2) / h);
    var iw = w * scale, ih = h * scale;
    var ox = (A4W - iw) / 2, oy = (A4H - ih) / 2;
    var content = "q " + iw.toFixed(2) + " 0 0 " + ih.toFixed(2) + " " + ox.toFixed(2) + " " + oy.toFixed(2) + " cm /Im0 Do Q";

    var chunks = [], len = 0, offsets = [];
    function put(u8) { chunks.push(u8); len += u8.length; }
    function putStr(s) { put(enc.encode(s)); }
    function obj(n, body) { offsets[n] = len; putStr(n + " 0 obj\n" + body + "\nendobj\n"); }

    putStr("%PDF-1.4\n");
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
    obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
    obj(3, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + A4W + " " + A4H + "] " +
      "/Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>");
    offsets[4] = len;
    putStr("4 0 obj\n<< /Type /XObject /Subtype /Image /Width " + w + " /Height " + h +
      " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpeg.length + " >>\nstream\n");
    put(jpeg);
    putStr("\nendstream\nendobj\n");
    offsets[5] = len;
    putStr("5 0 obj\n<< /Length " + content.length + " >>\nstream\n" + content + "\nendstream\nendobj\n");

    var xref = len;
    var table = "xref\n0 6\n0000000000 65535 f \n";
    for (var i = 1; i <= 5; i++) table += ("0000000000" + offsets[i]).slice(-10) + " 00000 n \n";
    putStr(table + "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF\n");
    return new Blob(chunks, { type: "application/pdf" });
  }

  function exportPdf(m) {
    return ready().then(function () {
      var c = drawCanvas(m || build(new Date()));
      var url = c.toDataURL("image/jpeg", 0.92);
      var bin = atob(url.split(",")[1]);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      var blob = pdfFromJpeg(bytes, c.width, c.height);
      var name = fileName("pdf");
      save(blob, name);
      return name;
    });
  }

  window.AZHAR_REPORT_WEEK = {
    render: render,
    build: build,
    data: function () { return { current: build(new Date()), previous: null }; },
    exportImage: exportImage,
    exportPdf: exportPdf,
    drawCanvas: drawCanvas
  };
})();
