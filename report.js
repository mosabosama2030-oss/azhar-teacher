/* تقرير الأسبوع — صفحة الأب، مش صفحتها.
   قراءة أسبوعها من بياناتها المحلية: أيام المذاكرة، الجلسات المكتملة والمنسحبة، الأسئلة والدقة مع الفرق
   عن الأسبوع اللي قبله، اللي اتجنبته، وقت ما بتوقف، وإجاباتها عن سؤال الحالة بالترتيب.
   مفيش سجل لكل نقرة، ومفيش حكم عليها، ومفيش أرقام مُختلقة. */
(function () {
  var STORE_KEY = "azhar-teacher-v1";

  function readState() {
    try { var r = localStorage.getItem(STORE_KEY); return r ? JSON.parse(r) : {}; } catch (e) { return {}; }
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function arNum(v) { return String(v).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function dayIso(d) {
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function daysAgo(n) { var d = new Date(); d.setDate(d.getDate() - n); return dayIso(d); }

  function window7(fromDaysAgo, toDaysAgo) {
    var st = readState();
    var log = st.log || [], sessions = (st.progress && st.progress.sessions) || [];
    var from = daysAgo(fromDaysAgo), to = daysAgo(toDaysAgo);
    var inWin = function (iso) { return iso && iso.slice(0, 10) > from && iso.slice(0, 10) <= to; };
    var ans = log.filter(function (r) { return inWin(r.at); });
    var ses = sessions.filter(function (s) { return inWin(s.start); });
    var days = {};
    ans.forEach(function (r) { days[r.at.slice(0, 10)] = 1; });
    var ok = ans.filter(function (r) { return r.correct; }).length;
    return {
      from: from, to: to, answers: ans, sessions: ses,
      daysStudied: Object.keys(days).length,
      completed: ses.filter(function (s) { return s.end && !s.abandoned; }).length,
      abandoned: ses.filter(function (s) { return s.abandoned; }).length,
      n: ans.length, ok: ok, acc: ans.length ? Math.round(ok / ans.length * 100) : null
    };
  }

  function checkinsInWeek() {
    var st = readState();
    var out = [];
    (st.log || []).forEach(function (r) {
      if (r.checkin != null && r.at) {
        var day = r.at.slice(0, 10);
        if (!out.length || out[out.length - 1].day !== day) out.push({ day: day, v: r.checkin });
      }
    });
    return out.slice(-7);
  }

  function avoided() {
    var st = readState();
    var log = st.log || [];
    var bySub = {}, last = {};
    log.forEach(function (r) {
      if (!r.at) return;
      var o = bySub[r.subjectId] = bySub[r.subjectId] || { n: 0, ok: 0 };
      o.n++; if (r.correct) o.ok++;
      if (!last[r.subjectId] || r.at > last[r.subjectId]) last[r.subjectId] = r.at;
    });
    var subs = window.SUBJECTS || [];
    var out = null;
    subs.forEach(function (s) {
      var o = bySub[s.id];
      var daysSince = last[s.id] ? Math.round((Date.now() - Date.parse(last[s.id])) / 86400000) : null;
      if (!o) { if (!out) out = { name: s.name, reason: "لسه ما بدأتيش فيها" }; return; }
      if (daysSince != null && daysSince >= 5 && (!out || out.daysSince < daysSince)) {
        out = { name: s.name, daysSince: daysSince, reason: "بقالها " + daysSince + " يوم ما فتحتهاش" };
      }
    });
    return out;
  }

  function stopTime() {
    var st = readState();
    var ses = (st.progress && st.progress.sessions) || [];
    var hrs = {};
    ses.forEach(function (s) {
      if (!s.start) return;
      var h = new Date(s.start).getHours();
      hrs[h] = (hrs[h] || 0) + 1;
    });
    var best = null;
    Object.keys(hrs).forEach(function (h) { if (!best || hrs[h] > hrs[best]) best = h; });
    return best == null ? null : +best;
  }

  function sentences(cur, prev) {
    var out = [];
    if (!cur.n) {
      out.push("مفيش مذاكرة مسجّلة الأسبوع ده.");
      return out;
    }
    var d = prev.acc != null && cur.acc != null ? cur.acc - prev.acc : null;
    out.push("ذاكرت " + arNum(cur.daysStudied) + " أيام الأسبوع ده، وحلّت " + arNum(cur.n) + " سؤال.");
    if (d == null) out.push("مفيش أسبوع سابق كامل نقارن بيه، فالرقم ده هو أول خط أساس.");
    else if (d > 3) out.push("دقتها " + arNum(cur.acc) + "٪، أعلى من الأسبوع اللي فات بـ" + arNum(d) + " نقطة.");
    else if (d < -3) out.push("دقتها " + arNum(cur.acc) + "٪، أقل من الأسبوع اللي فات بـ" + arNum(-d) + " نقطة — وده طبيعي لما تكون بتدخل درس جديد.");
    else out.push("دقتها " + arNum(cur.acc) + "٪، ثابتة تقريبًا زي الأسبوع اللي فات.");
    if (cur.abandoned > cur.completed) out.push("أغلب الجلسات اتقطعت في النص، وده اللي يستاهل نظرة — مش تقصير منها.");
    return out.slice(0, 3);
  }

  function render(root) {
    var st = readState();
    var off = !!(st.settings && st.settings.pressureOff);
    var cur = window7(7, 0), prev = window7(14, 7);
    var h = '<h2 class="section">تقرير الأسبوع</h2><div class="card">';
    sentences(cur, prev).forEach(function (s) { h += '<p style="margin:0 0 8px;line-height:1.9">' + esc(s) + "</p>"; });

    h += '<div style="margin-top:12px">';
    h += '<div class="lesson"><span>أيام المذاكرة</span><span class="pg">' + arNum(cur.daysStudied) + " من ٧</span></div>";
    h += '<div class="lesson"><span>جلسات كاملة / منسحبة</span><span class="pg">' + arNum(cur.completed) + " / " + arNum(cur.abandoned) + "</span></div>";
    h += '<div class="lesson"><span>أسئلة</span><span class="pg">' + arNum(cur.n) + "</span></div>";
    h += '<div class="lesson"><span>الدقة</span><span class="pg">' +
      (cur.acc == null ? "لسه" : arNum(cur.acc) + "٪" + (prev.acc != null ? " (كانت " + arNum(prev.acc) + "٪)" : "")) + "</span></div>";
    var av = avoided();
    if (av) h += '<div class="lesson"><span>أقل مادة اتعرضت لها</span><span class="pg">' + esc(av.name) + " — " + esc(av.reason) + "</span></div>";
    var stp = stopTime();
    if (stp != null) h += '<div class="lesson"><span>أغلب الجلسات بتبدأ</span><span class="pg">' + arNum(stp) + ":00</span></div>";
    h += "</div>";

    h += '<h3 style="margin:16px 0 6px;font-size:15px">إجاباتها عن سؤال الحالة</h3>';
    if (off) {
      h += '<p class="hint" style="margin:0">طبقة الحالة متوقفة من الإعدادات، فمفيش إجابات متسجلة — ده اختيارها، مش نقص في البيانات.</p>';
    } else {
      var ci = checkinsInWeek();
      if (!ci.length) h += '<p class="hint" style="margin:0">مفيش إجابات متسجلة الأسبوع ده.</p>';
      else {
        var names = { 0: "تمام", 1: "تعبانة", 2: "زهقانة" };
        h += '<div class="hint" style="margin:0">' + ci.map(function (c) { return c.day.slice(5) + ": " + esc(names[c.v] || "—"); }).join(" · ") + "</div>";
      }
    }
    h += '<p class="hint" style="margin:14px 0 0">ده قراءة أسبوعها، مش سجل تفاصيل: مفيش توقيت لكل نقرة ولا تقييم لكل سؤال.</p>';
    h += "</div>";
    root.innerHTML = h;
  }

  window.AZHAR_REPORT_WEEK = { render: render, data: function () { return { current: window7(7, 0), previous: window7(14, 7) }; } };
})();
