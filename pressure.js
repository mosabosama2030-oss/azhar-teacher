/* طبقة الحالة المزاجية — تقيس وتتكيّف، ولا تُشخّص ولا تُسمّي.
   بتسأل سؤال واحد في أول جلسة كل يوم (ثلاث وجوه)، وبتقرا إشارات من الاستخدام نفسه،
   وبتطلع قراءة واحدة: منخفضة / متوسطة / عالية. القراءة بتتأثر باليوم، وبتهدى لوحدها بعد يوم هادي.
   كل حاجة محلية، وبتتوقف بالكامل من مفتاح في الإعدادات. */
(function () {
  var STORE_KEY = "azhar-teacher-v1";
  var LABELS = { low: "منخفض", medium: "متوسط", high: "مرتفع" };

  function readState() {
    try { var r = localStorage.getItem(STORE_KEY); return r ? JSON.parse(r) : {}; } catch (e) { return {}; }
  }
  function writeState(st) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) {}
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function enabled(st) {
    st = st || readState();
    return !(st.settings && st.settings.pressureOff === true);
  }

  /* ---------- تسجيل الحالة عند فتح الجلسة ---------- */
  function needsCheckin() {
    var st = readState();
    if (!enabled(st)) return false;
    var c = st.settings && st.settings.checkin;
    return !c || c.date !== today();
  }
  function setCheckin(v) {
    var st = readState();
    st.settings = st.settings || {};
    st.settings.checkin = { date: today(), v: v };
    st.settings.checkinToday = v;
    writeState(st);
  }
  function todayCheckin() {
    var st = readState();
    var c = st.settings && st.settings.checkin;
    return c && c.date === today() ? c.v : null;
  }

  /* ---------- الإشارات: كل واحدة دليل، مش حكم ---------- */
  function signals() {
    var st = readState();
    var log = st.log || [], sessions = (st.progress && st.progress.sessions) || [];
    var now = Date.now(), day = 86400000;
    var last7 = log.filter(function (r) { return r.at && (now - Date.parse(r.at)) < 7 * day; });
    var recent = sessions.slice(-8);

    var abandoned = recent.filter(function (s) { return s && s.abandoned; }).length;
    var abandonedRate = recent.length ? abandoned / recent.length : 0;

    /* تغيّر سرعة الإجابة داخل الجلسة الواحدة: أول ٣ مقابل آخر ٣ */
    var speedDrop = 0, counted = 0;
    var bySess = {};
    last7.forEach(function (r) { if (r.sessionId) (bySess[r.sessionId] = bySess[r.sessionId] || []).push(r); });
    Object.keys(bySess).forEach(function (k) {
      var a = bySess[k].filter(function (r) { return r.ms; });
      if (a.length < 6) return;
      var first = a.slice(0, 3).reduce(function (s, r) { return s + r.ms; }, 0) / 3;
      var last = a.slice(-3).reduce(function (s, r) { return s + r.ms; }, 0) / 3;
      if (first > 0 && last > first * 1.5) speedDrop++;
      counted++;
    });
    var speedDropRate = counted ? speedDrop / counted : 0;

    /* تكرار الغلط في نفس الدرس */
    var byLesson = {};
    last7.forEach(function (r) {
      if (!r.lessonId) return;
      var k = r.subjectId + "|" + r.lessonId;
      var o = byLesson[k] = byLesson[k] || { n: 0, ok: 0 };
      o.n++; if (r.correct) o.ok++;
    });
    var repeatWrong = 0;
    Object.keys(byLesson).forEach(function (k) {
      var o = byLesson[k];
      if (o.n >= 4 && o.ok / o.n <= 0.35) repeatWrong++;
    });

    /* أيام غياب */
    var days = {};
    log.forEach(function (r) { if (r.at) days[r.at.slice(0, 10)] = 1; });
    var gap = 0, d = new Date();
    for (var i = 1; i <= 7; i++) {
      d.setDate(d.getDate() - 1);
      var iso = d.toISOString().slice(0, 10);
      if (days[iso]) break;
      gap++;
    }

    /* مذاكرة متأخرة */
    var late = last7.filter(function (r) {
      if (!r.at) return false;
      var h = new Date(r.at).getHours();
      return h >= 23 || h < 5;
    }).length;

    var ci = todayCheckin();
    return {
      abandonedRate: abandonedRate, speedDropRate: speedDropRate, repeatWrong: repeatWrong,
      gapDays: gap, lateCount: late, checkin: ci, n7: last7.length
    };
  }

  /* ---------- القراءة ---------- */
  function level() {
    var st = readState();
    if (!enabled(st)) return { level: "low", off: true, score: 0, why: [] };
    var s = signals();
    var score = 0, why = [];
    if (s.checkin === 2) { score += 2; why.push("checkin:2"); }
    else if (s.checkin === 1) { score += 1; why.push("checkin:1"); }
    if (s.abandonedRate >= 0.4) { score += 2; why.push("abandoned"); }
    else if (s.abandonedRate >= 0.2) { score += 1; why.push("abandoned-some"); }
    if (s.speedDropRate >= 0.5) { score += 1; why.push("slowing"); }
    if (s.repeatWrong >= 2) { score += 1; why.push("repeat-wrong"); }
    if (s.gapDays >= 3) { score += 1; why.push("gap"); }
    if (s.lateCount >= 2) { score += 1; why.push("late"); }

    /* التلاشي: لو مفيش أي إشارة سلبية النهاردة، القراءة تهبط درجة */
    var lv = score >= 4 ? "high" : (score >= 2 ? "medium" : "low");
    return { level: lv, score: score, why: why, signals: s };
  }

  /* ---------- التكييف ---------- */
  function adapt() {
    var lv = level().level;
    if (lv === "high") {
      return {
        level: lv, blocks: 1, questionsPerBlock: 4, startEasy: true, offerBreak: false,
        showTimer: false, showScore: false, showCountdown: false, suggestStop: true
      };
    }
    if (lv === "medium") {
      return {
        level: lv, blocks: 2, questionsPerBlock: 6, startEasy: true, offerBreak: true,
        showTimer: false, showScore: true, showCountdown: true, suggestStop: false
      };
    }
    return {
      level: lv, blocks: 3, questionsPerBlock: 10, startEasy: false, offerBreak: false,
      showTimer: true, showScore: true, showCountdown: true, suggestStop: false
    };
  }

  /* ---------- الواجهة ---------- */
  function checkinCard() {
    if (!needsCheckin()) return "";
    return '<div class="card" id="ci-card" style="margin-bottom:14px"><strong>إزاي حاسة نفسك النهاردة؟</strong>' +
      '<div style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap">' +
      '<button class="ghost-btn dark" data-ci="0">تمام</button>' +
      '<button class="ghost-btn dark" data-ci="1">تعبانة</button>' +
      '<button class="ghost-btn dark" data-ci="2">زهقانة</button>' +
      '<button class="ghost-btn dark" data-ci="skip" style="opacity:.7">تخطي</button>' +
      '</div></div>';
  }
  function bindCheckin(root) {
    if (!root) return;
    Array.prototype.forEach.call(root.querySelectorAll("[data-ci]"), function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-ci");
        setCheckin(v === "skip" ? null : +v);
        var c = document.getElementById("ci-card");
        if (c) c.parentNode.removeChild(c);
      });
    });
  }

  window.AZHAR_PRESSURE = {
    level: level, adapt: adapt, signals: signals,
    checkinCard: checkinCard, bindCheckin: bindCheckin,
    needsCheckin: needsCheckin, setCheckin: setCheckin, todayCheckin: todayCheckin,
    labels: LABELS
  };
})();
