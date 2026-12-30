/*!
 * data-planner.js — محرّك الخطة والتدريب التكيّفي لتطبيق "معلمة الأزهر"
 * version 1.0.0
 *
 * بيقرا تقرير التحليل (AzhariAnalytics.analyze) + تواريخ الامتحانات + النهاردة،
 * ويرجّع خطة: النهاردة إيه بالترتيب، الأسبوع، وممرّ لكل مادة، وإعادة توزيع لما تتأخر.
 * مفيش اعتماديات، مفيش شبكة، بيشتغل offline، ES5، deterministic (نفس المدخلات = نفس الخطة بالحرف).
 *
 *   AzhariPlanner.plan(input)                  -> plan
 *   AzhariPlanner.rebalance(previousPlan, input) -> { plan, changes }
 *   AzhariPlanner.VERSION / CONFIG / CONTRACT
 *
 * مش بيلمس app.js ولا index.html ولا data-analytics.js ولا أي ملف بيانات.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.AzhariPlanner = factory();
}(this, function () {
  "use strict";

  var VERSION = "1.0.0";
  var DAY = 86400000;

  /* ------------------------------------------------------------------ *
   * CONFIG — كل رقم ثابت في المحرّك مكتوب هنا ومبرَّر في INTEGRATION.md
   * ------------------------------------------------------------------ */
  var CONFIG = {
    utcOffsetMinutes: 120,      // توقيت القاهرة (EET). بيحدد بداية "اليوم".
    horizonDays: 7,             // طول خطة الأسبوع
    maxHorizonDays: 45,         // أقصى مدى بتحاكي فيه لحد آخر امتحان
    probeQuestions: 5,          // أسئلة أول جلسة في مادة ملهاش بيانات
    minBlockQuestions: 4,       // أقل بلوك يستاهل يتخطط
    perSubjectMaxShare: 0.5,    // مادة واحدة ما تاخدش أكتر من نص اليوم
    reviewShareCap: 0.35,       // سقف أسئلة المراجعة في اليوم
    reviewQuestionsPerLesson: 4,// كام سؤال يكفي لمراجعة درس واحد
    warmupMinutes: 4,           // تسخين قصير في أول الجلسة
    consolidateShare: 0.12,     // نسبة آخر الجلسة للتثبيت
    reserveRatio: 0.2,          // نسبة أيام آخر المدة اللي بتتساب مراجعة مش دروس جديدة
    reserveMaxDays: 3,
    sessionSplitAt: 1.5,        // لو بتعمل أكتر من ١.٥ جلسة/يوم، اليوم يتقسم جلسات
    activeDaysFloorPerWeek: 2,  // أقل عدد أيام شغل في الأسبوع لو سجلها بيقول أقل
    questionsPerLessonDefault: 12, // لما مفيش سجل دروس كفاية
    minutesPerQuestionDefault: 45, // لما مفيش أي توقيت مسجَّل (بيتعلن كافتراض)
    maxReviewLessonsPerDay: 2,
    // أوزان الأولوية — مجموعها ١. كل واحدة بتتحسب ٠..١ وبعدين بتتجمع.
    priority: { urgency: 0.40, weakness: 0.25, coverageGap: 0.20, recency: 0.10, weight: 0.05 },
    // تباعد المراجعة حسب الإتقان (أيام)
    spacing: [
      { minMastery: 0.85, days: 7 },
      { minMastery: 0.70, days: 5 },
      { minMastery: 0.55, days: 3 },
      { minMastery: 0.35, days: 2 },
      { minMastery: -1, days: 1 }
    ],
    floors: {
      capacitySessions: 2,   // أقل عدد جلسات نقدر نحسب منها سعة
      rateDays: 3,           // أقل عدد أيام نشطة نحسب منها معدل الدروس
      accuracy: 5,           // نفس سقف التحليل
      mastery: 4,
      retention: 3
    }
  };

  var CONTRACT = {
    input: {
      report: "مخرج AzhariAnalytics.analyze (إجباري)",
      now: "ISO string أو Date (اختياري — الافتراضي report.generatedAt)",
      exams: "[{ subjectId, date:'YYYY-MM-DD', kind:'written'|'oral', weight? }]",
      subjects: "[{ id, name, weight?, lessons:[{ id, title, weight? }] }] أو [{ subjectId, name, lessonsTotal }]",
      capacity: "{ questionsPerSession, sessionMinutes, sessionsPerDay, minutesPerQuestion, activeDaysRatio } اختياري",
      horizonDays: "عدد أيام خطة الأسبوع (افتراضي ٧)"
    },
    output: {
      status: "'ok' | 'partial' | 'needs-data'",
      capacity: "السعة الحقيقية المقاسة ومصدر كل رقم",
      today: "{ blocks[], totalQuestions, totalMinutes, stop{}, when, her }",
      week: "{ days[], totals }",
      subjects: "ممر كل مادة: فاضل كام درس، كام يوم، مطلوب/يوم، ممكن/يوم، feasible",
      training: "طول الجلسة + تدرّج الصعوبة + تباعد المراجعة",
      changes: "لما يُعاد التوزيع: إيه اللي اتحرك وليه، وإيه اللي اتشال",
      needs: "اللي المحرّك محتاج يعرفه عشان يخطط أدق",
      assumptions: "أي رقم مش مقاس ومستخدم كافتراض معلن"
    }
  };

  /* ------------------------------------------------------------------ *
   * أدوات صغيرة
   * ------------------------------------------------------------------ */
  function isNum(v) { return typeof v === "number" && isFinite(v); }
  function num(v, d) { return isNum(v) ? v : d; }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function r2(v) { return isNum(v) ? Math.round(v * 100) / 100 : null; }
  function r1(v) { return isNum(v) ? Math.round(v * 10) / 10 : null; }
  function sum(a) { var t = 0; for (var i = 0; i < a.length; i++) t += a[i]; return t; }
  function arr(v) { return Object.prototype.toString.call(v) === "[object Array]" ? v : []; }

  function dayStartMs(ms, offMin) {
    var t = ms + offMin * 60000;
    return Math.floor(t / DAY) * DAY - offMin * 60000;
  }
  function dayNumOf(ms, offMin) { return Math.floor((ms + offMin * 60000) / DAY); }
  function dayNumFromYmd(s) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(s || ""));
    if (!m) return null;
    return Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / DAY);
  }
  function ymdOfDayNum(n) {
    var d = new Date(n * DAY);
    function p(x) { return (x < 10 ? "0" : "") + x; }
    return d.getUTCFullYear() + "-" + p(d.getUTCMonth() + 1) + "-" + p(d.getUTCDate());
  }
  var AR_WD = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  var AR_MONTH = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  function weekdayIdx(dayNum) { return new Date(dayNum * DAY).getUTCDay(); }
  function arWeekday(dayNum) { return AR_WD[weekdayIdx(dayNum)]; }
  function arDate(dayNum) {
    var d = new Date(dayNum * DAY);
    return arWeekday(dayNum) + " " + d.getUTCDate() + " " + AR_MONTH[d.getUTCMonth()];
  }
  function arShortDate(dayNum) {
    var d = new Date(dayNum * DAY);
    return d.getUTCDate() + " " + AR_MONTH[d.getUTCMonth()];
  }
  function pct(v) { return isNum(v) ? Math.round(v * 100) + "٪" : "لسه"; }
  // "سؤال" بالعربي الصح حسب العدد
  function qWord(n) {
    n = Math.round(n || 0);
    if (n === 0) return "صفر أسئلة";
    if (n === 1) return "سؤال واحد";
    if (n === 2) return "سؤالين";
    if (n <= 10) return n + " أسئلة";
    return n + " سؤال";
  }
  function minWord(n) {
    n = Math.round(n || 0);
    if (n <= 0) return "أقل من دقيقة";
    if (n === 1) return "دقيقة";
    if (n === 2) return "دقيقتين";
    if (n <= 10) return n + " دقايق";
    return n + " دقيقة";
  }
  function nDaysWord(n) {
    n = Math.round(n || 0);
    if (n === 1) return "يوم واحد";
    if (n === 2) return "يومين";
    if (n <= 10) return n + " أيام";
    return n + " يوم";
  }
  function blockWord(n) {
    n = Math.round(n || 0);
    if (n === 1) return "بلوك واحد";
    if (n === 2) return "بلوكين";
    if (n <= 10) return n + " بلوكات";
    return n + " بلوك";
  }
  function lessonWord(n) {
    n = Math.round(n || 0);
    if (n === 1) return "درس واحد";
    if (n === 2) return "درسين";
    if (n <= 10) return n + " دروس";
    return n + " درس";
  }
  function pctRound(v) { return isNum(v) ? Math.round(v * 100) : null; }

  // "بعد ٣ أيام" / "بكرة" / "النهاردة" — كلام قصير، مش أرقام جافة
  function daysWord(n) {
    if (n === 0) return "النهاردة";
    if (n === 1) return "بكرة";
    if (n === 2) return "بعد بكرة";
    if (n >= 3 && n <= 10) return "بعد " + n + " أيام";
    return "بعد " + n + " يوم";
  }
  function daysLeftWord(n) {
    if (n <= 0) return "امتحانها النهاردة";
    if (n === 1) return "امتحانها بكرة";
    return "فاضل " + n + " يوم لامتحانها";
  }

  /* ------------------------------------------------------------------ *
   * تطبيع المدخلات
   * ------------------------------------------------------------------ */
  function normInput(input) {
    input = input || {};
    var cfg = {};
    for (var k in CONFIG) if (CONFIG.hasOwnProperty(k)) cfg[k] = CONFIG[k];
    if (isNum(input.horizonDays)) cfg.horizonDays = clamp(Math.round(input.horizonDays), 1, 14);
    if (isNum(input.utcOffsetMinutes)) cfg.utcOffsetMinutes = input.utcOffsetMinutes;

    var report = input.report || {};
    var offMin = cfg.utcOffsetMinutes;

    var nowMs = null;
    if (input.now instanceof Date) nowMs = input.now.getTime();
    else if (typeof input.now === "number") nowMs = input.now;
    else if (typeof input.now === "string" && isFinite(Date.parse(input.now))) nowMs = Date.parse(input.now);
    if (nowMs == null && typeof report.generatedAt === "string") nowMs = Date.parse(report.generatedAt);
    if (!isNum(nowMs)) nowMs = Date.now();

    var todayNum = dayNumOf(nowMs, offMin);

    // الامتحانات: نقبل أكتر من شكل، ونحتفظ بكل امتحان (ممكن مادتين نفس اليوم)
    var exams = [];
    arr(input.exams).forEach(function (e) {
      if (!e) return;
      var sid = e.subjectId || e.subject || e.id;
      var dn = dayNumFromYmd(e.date || e.day);
      if (!sid || dn == null) return;
      exams.push({
        subjectId: String(sid),
        dayNum: dn,
        date: ymdOfDayNum(dn),
        kind: e.kind || "written",
        weight: isNum(e.weight) ? e.weight : null
      });
    });
    exams.sort(function (a, b) { return a.dayNum - b.dayNum || (a.subjectId < b.subjectId ? -1 : 1); });

    return {
      report: report,
      nowMs: nowMs,
      todayNum: todayNum,
      offMin: offMin,
      cfg: cfg,
      exams: exams,
      subjectsInput: arr(input.subjects),
      capacityOverride: input.capacity || null,
      previous: input.previous || null
    };
  }

  /* ------------------------------------------------------------------ *
   * السعة الحقيقية — من سجلها، مش من الأمل
   * ------------------------------------------------------------------ */
  function deriveCapacity(N) {
    var rep = N.report || {};
    var w = rep.window || {};
    var m = rep.metrics || {};
    var att = m.attention || {};
    var fat = m.fatigue || {};
    var ab = att.abandonment || {};
    var series = (rep.series && rep.series.last30) || [];
    var cfg = N.cfg;
    var F = cfg.floors;

    var answers = num(w.answers, 0);
    var sessions = num(w.sessions, 0);

    // أيام نشطة في آخر ٣٠ يوم — دي بتقول كام يوم فعلاً بتفتح التطبيق
    var activeDays = 0;
    for (var i = 0; i < series.length; i++) if (num(series[i].answers, 0) > 0) activeDays++;
    var activeDaysWindow = series.length || 0;
    if (!activeDaysWindow) {
      // مفيش series: نقدّر من مدى السجل
      var from = Date.parse(w.from), to = Date.parse(w.to);
      if (isFinite(from) && isFinite(to)) activeDaysWindow = clamp(Math.round((to - from) / DAY) + 1, 1, 30);
    }

    var questionsPerSession = null, qpsBasis = null;
    if (sessions >= F.capacitySessions && answers > 0) {
      questionsPerSession = answers / sessions;
      qpsBasis = { metric: "answersPerSession", value: r1(questionsPerSession), n: sessions, from: "report.window.answers / window.sessions" };
    }
    // نقطة الانسحاب: لو بتسيب الجلسة عند ١٣.٥ سؤال، الخطة ما تبنيش على ٢٠
    var abandonAt = isNum(ab.medianQuestionsAtAbandon) ? ab.medianQuestionsAtAbandon : null;
    var plannedPerSession = questionsPerSession;
    if (isNum(plannedPerSession) && isNum(abandonAt) && abandonAt > 0 && abandonAt < plannedPerSession) {
      plannedPerSession = abandonAt;
    }

    var sessionsPerDay = null, spdBasis = null;
    if (sessions >= F.capacitySessions && activeDays > 0) {
      sessionsPerDay = sessions / activeDays;
      spdBasis = { metric: "sessionsPerActiveDay", value: r2(sessionsPerDay), n: activeDays, from: "window.sessions / أيام فيها إجابات (آخر ٣٠ يوم)" };
    } else if (sessions > 0 && activeDays > 0) {
      sessionsPerDay = sessions / activeDays;
      spdBasis = { metric: "sessionsPerActiveDay", value: r2(sessionsPerDay), n: activeDays, from: "تقديري: جلسات قليلة" };
    }

    var activeDaysRatio = activeDaysWindow ? clamp(activeDays / activeDaysWindow, 0, 1) : null;

    // دقايق السؤال
    var secC = att.medianSecCorrect, secW = att.medianSecWrong;
    var answerSeconds = null;
    if (isNum(secC) && isNum(secW)) answerSeconds = (secC + secW) / 2;
    else if (isNum(secC)) answerSeconds = secC;
    else if (isNum(secW)) answerSeconds = secW;

    // الإيقاع الحقيقي بالساعة: دقايق الجلسة ÷ أسئلتها (بيشمل الوقفات، مش وقت الإجابة بس)
    var wallMinutes = null;
    if (isNum(ab.medianMinutesAtAbandon) && isNum(ab.medianQuestionsAtAbandon) && ab.medianQuestionsAtAbandon > 0) {
      wallMinutes = ab.medianMinutesAtAbandon / ab.medianQuestionsAtAbandon;
    }
    var minutesPerQuestion = null, mpqBasis = null, mpqAssumed = false, paceSource = null;
    if (isNum(wallMinutes) && wallMinutes > 0) {
      minutesPerQuestion = wallMinutes;
      paceSource = "wallClock";
      mpqBasis = { metric: "minutesPerQuestion", value: r2(minutesPerQuestion), n: num(ab.sessions, 0), from: "medianMinutesAtAbandon ÷ medianQuestionsAtAbandon (إيقاعها بالساعة، شامل الوقفات)" };
    } else if (isNum(answerSeconds)) {
      minutesPerQuestion = answerSeconds / 60;
      paceSource = "answerTime";
      mpqBasis = { metric: "minutesPerQuestion", value: r2(minutesPerQuestion), n: num(att.timedAnswers, 0), from: "وسيط ثانية/سؤال (صح + غلط)" };
    } else {
      minutesPerQuestion = cfg.minutesPerQuestionDefault / 60;
      mpqAssumed = true;
      paceSource = "assumed";
      mpqBasis = { metric: "minutesPerQuestion", value: r2(minutesPerQuestion), n: 0, from: "افتراض معلن: مفيش توقيت مسجَّل", assumed: true };
    }

    // طول الجلسة = اللحظة اللي دقتها بتقع بعدها (onset)، مش ٦٠ دقيقة وهمية
    var sessionMinutes = null, smBasis = null;
    if (fat.shown && isNum(fat.recommendedSessionMinutes) && fat.recommendedSessionMinutes >= 5) {
      sessionMinutes = fat.recommendedSessionMinutes;
      smBasis = { metric: "sessionMinutes", value: sessionMinutes, n: num(fat.sessionsMeasured, 0), from: "fatigue.onsetMinute (أول دقيقة الدقة تنزل تحت خطها)" };
    } else if (isNum(ab.medianMinutesAtAbandon) && ab.medianMinutesAtAbandon > 0) {
      sessionMinutes = clamp(Math.round(ab.medianMinutesAtAbandon * 0.8), 5, 45);
      smBasis = { metric: "sessionMinutes", value: sessionMinutes, n: num(ab.sessions, 0), from: "medianMinutesAtAbandon × 0.8" };
    } else if (isNum(plannedPerSession) && isNum(minutesPerQuestion)) {
      sessionMinutes = clamp(Math.round(plannedPerSession * minutesPerQuestion), 5, 45);
      smBasis = { metric: "sessionMinutes", value: sessionMinutes, n: num(sessions, 0), from: "أسئلة/جلسة × دقايق/سؤال" };
    }

    // الأسئلة اللي بتخلص في طول الجلسة الحقيقي (مش اللي في الجلسة الطويلة القديمة)
    if (isNum(plannedPerSession) && isNum(sessionMinutes) && isNum(minutesPerQuestion) && minutesPerQuestion > 0) {
      var fitsInSession = Math.floor(sessionMinutes / minutesPerQuestion);
      if (fitsInSession > 0 && fitsInSession < plannedPerSession) {
        plannedPerSession = fitsInSession;
        if (qpsBasis) qpsBasis.note = "محدودة بطول الجلسة " + sessionMinutes + " دقيقة على إيقاع " + r2(minutesPerQuestion) + " دقيقة/سؤال";
      }
    }

    var questionsPerDay = null, minutesPerDay = null;
    if (isNum(plannedPerSession) && isNum(sessionsPerDay)) {
      questionsPerDay = plannedPerSession * sessionsPerDay;
      minutesPerDay = isNum(sessionMinutes) ? sessionMinutes * sessionsPerDay : null;
      // السقف الزمني: ما ينفعش نخطط أسئلة أكتر من اللي الوقت بيسمح بيه
      if (isNum(minutesPerDay) && minutesPerQuestion > 0) {
        var byTime = minutesPerDay / minutesPerQuestion;
        if (byTime < questionsPerDay) questionsPerDay = byTime;
      }
    }

    // تجاوزات يدوية من الباني
    var ov = N.capacityOverride || {};
    if (isNum(ov.questionsPerSession)) plannedPerSession = ov.questionsPerSession;
    if (isNum(ov.sessionMinutes)) sessionMinutes = ov.sessionMinutes;
    if (isNum(ov.sessionsPerDay)) sessionsPerDay = ov.sessionsPerDay;
    if (isNum(ov.minutesPerQuestion)) minutesPerQuestion = ov.minutesPerQuestion;
    if (isNum(ov.activeDaysRatio)) activeDaysRatio = clamp(ov.activeDaysRatio, 0, 1);
    if (isNum(ov.questionsPerDay)) questionsPerDay = ov.questionsPerDay;
    if (isNum(ov.minutesPerDay)) minutesPerDay = ov.minutesPerDay;
    if (isNum(plannedPerSession) && isNum(sessionsPerDay) && !isNum(questionsPerDay)) questionsPerDay = plannedPerSession * sessionsPerDay;
    if (isNum(sessionMinutes) && isNum(sessionsPerDay) && !isNum(minutesPerDay)) minutesPerDay = sessionMinutes * sessionsPerDay;

    var measured = isNum(questionsPerDay) && isNum(sessionMinutes) && questionsPerDay >= cfg.minBlockQuestions;

    return {
      questionsPerSession: isNum(plannedPerSession) ? Math.max(1, Math.round(plannedPerSession)) : null,
      questionsPerSessionMean: isNum(questionsPerSession) ? r1(questionsPerSession) : null,
      abandonAtQuestions: isNum(abandonAt) ? r1(abandonAt) : null,
      sessionMinutes: isNum(sessionMinutes) ? sessionMinutes : null,
      sessionsPerDay: isNum(sessionsPerDay) ? r2(sessionsPerDay) : null,
      minutesPerQuestion: isNum(minutesPerQuestion) ? r2(minutesPerQuestion) : null,
      paceSource: paceSource,
      answerSecondsPerQuestion: isNum(answerSeconds) ? r2(answerSeconds) : null,
      questionsPerDay: isNum(questionsPerDay) ? Math.max(1, Math.round(questionsPerDay)) : null,
      minutesPerDay: isNum(minutesPerDay) ? Math.max(1, Math.round(minutesPerDay)) : null,
      activeDays: activeDays,
      activeDaysWindow: activeDaysWindow,
      activeDaysRatio: isNum(activeDaysRatio) ? r2(activeDaysRatio) : null,
      measured: measured,
      basis: { questionsPerSession: qpsBasis, sessionsPerDay: spdBasis, minutesPerQuestion: mpqBasis, sessionMinutes: smBasis },
      assumed: { minutesPerQuestion: mpqAssumed }
    };
  }

  /* ------------------------------------------------------------------ *
   * بناء صورة كل مادة
   * ------------------------------------------------------------------ */
  function subjectMeta(N) {
    var map = {};
    var rep = N.report || {};
    var prog = (rep.metrics && rep.metrics.progress) || {};
    var pred = (rep.metrics && rep.metrics.prediction) || {};

    function ensure(id, name) {
      if (!map[id]) map[id] = { id: id, name: name || id, lessons: null, weight: 1, lessonsTotal: null };
      return map[id];
    }

    arr(prog.subjects).forEach(function (s) {
      var e = ensure(String(s.subjectId), s.name);
      e.prog = s;
      if (isNum(s.lessonsTotal)) e.lessonsTotal = s.lessonsTotal;
    });
    arr(pred.subjects).forEach(function (s) {
      var e = ensure(String(s.subjectId), s.name);
      e.pred = s;
    });
    N.exams.forEach(function (x) { ensure(x.subjectId); });

    // مدخلات الباني: أسماء + قايمة الدروس (مهمة جداً لتسمية الدرس الجاي)
    N.subjectsInput.forEach(function (s) {
      if (!s) return;
      var id = String(s.id || s.subjectId || s.code || "");
      if (!id) return;
      var e = ensure(id, s.name);
      if (s.name) e.name = s.name;
      if (isNum(s.weight)) e.weight = s.weight;
      if (isNum(s.lessonsTotal)) e.lessonsTotal = s.lessonsTotal;
      var ls = arr(s.lessons);
      if (ls.length) {
        e.lessons = ls.map(function (l, i) {
          if (typeof l === "string") return { id: l, title: l, weight: 1, order: i };
          return {
            id: String(l.id || l.lessonId || l.title || ("lesson-" + (i + 1))),
            title: String(l.title || l.name || l.id || ("درس " + (i + 1))),
            weight: isNum(l.weight) ? l.weight : 1,
            order: i
          };
        });
        if (e.lessonsTotal == null) e.lessonsTotal = e.lessons.length;
      }
    });

    // دروس شافتها من التحليل (بدون قايمة كاملة)
    var lessonsById = {};
    arr(prog.lessons).forEach(function (l) {
      var sid = String(l.subjectId), lid = String(l.lessonId);
      var key = sid + "::" + lid;
      lessonsById[key] = l;
      var e = ensure(sid);
      if (e.lessons) {
        for (var i = 0; i < e.lessons.length; i++) {
          if (e.lessons[i].id === lid || e.lessons[i].title === lid) { e.lessons[i].seen = true; e.lessons[i].stat = l; break; }
        }
      }
    });

    return { byId: map, lessonsById: lessonsById };
  }

  function examFor(N, subjectId) {
    var best = null;
    for (var i = 0; i < N.exams.length; i++) {
      var x = N.exams[i];
      if (x.subjectId !== subjectId) continue;
      if (!best || x.dayNum < best.dayNum) best = x;
    }
    return best;
  }

  function buildSubjects(N, meta, cap) {
    var rep = N.report || {};
    var prog = (rep.metrics && rep.metrics.progress) || {};
    var corr = (rep.metrics && rep.metrics.correlations) || {};
    var F = N.cfg.floors;
    var cfg = N.cfg;

    // سؤال/درس من سجلها: كام سؤال وهي بتخلص درس
    var lessonNs = [];
    arr(prog.lessons).forEach(function (l) { if (num(l.n, 0) > 0) lessonNs.push(l.n); });
    lessonNs.sort(function (a, b) { return a - b; });
    var questionsPerLesson = null, qplBasis = null;
    if (lessonNs.length >= F.rateDays) {
      var mid = lessonNs[Math.floor(lessonNs.length / 2)];
      questionsPerLesson = clamp(Math.round(mid), 6, 12);
      qplBasis = { metric: "questionsPerLesson", value: questionsPerLesson, n: lessonNs.length, from: "وسيط عدد الإجابات لكل درس في سجلها (محدود ٦–١٢ كبلوك واحد)" };
    } else {
      questionsPerLesson = cfg.questionsPerLessonDefault;
      qplBasis = { metric: "questionsPerLesson", value: questionsPerLesson, n: lessonNs.length, from: "افتراض معلن (سجل دروس قليل)", assumed: true };
    }

    var activeDays = cap.activeDays || 0;
    var out = [];
    Object.keys(meta.byId).sort().forEach(function (id) {
      var e = meta.byId[id];
      var p = e.prog || null;
      var pr = e.pred || null;
      var ex = examFor(N, id);
      var daysLeft = ex ? (ex.dayNum - N.todayNum) : null;
      var lessonsTotal = e.lessonsTotal != null ? e.lessonsTotal : (p && isNum(p.lessonsTotal) ? p.lessonsTotal : (e.lessons ? e.lessons.length : null));
      var lessonsSeen = p ? num(p.lessonsSeen, 0) : 0;
      var answered = p ? num(p.answered, 0) : 0;
      var accuracy = (p && p.accuracyShown && isNum(p.accuracy)) ? p.accuracy : null;
      var coverage = (p && isNum(p.coverage)) ? p.coverage : (lessonsTotal ? clamp(lessonsSeen / lessonsTotal, 0, 1) : null);
      var remaining = lessonsTotal != null ? Math.max(0, lessonsTotal - lessonsSeen) : null;

      // الدروس المتاحة بالتفصيل
      var lessons = [];
      if (e.lessons) {
        lessons = e.lessons.map(function (l) {
          var st = l.stat || meta.lessonsById[id + "::" + l.id] || null;
          var seen = !!st || !!l.seen;
          var mastery = (st && isNum(st.mastery)) ? st.mastery : (st && isNum(st.accuracy) ? st.accuracy : null);
          var n = st ? num(st.n, 0) : 0;
          return {
            id: l.id, title: l.title, order: l.order, weight: l.weight,
            seen: seen, mastery: seen ? mastery : null, n: n,
            lastAt: st && isNum(st.lastAt) ? st.lastAt : null,
            shown: !!(st && st.shown && mastery != null && n >= F.mastery)
          };
        });
      } else {
        // مفيش قايمة دروس: بنعرف الدروس اللي شافتها بس، والباقي بيبقى "الدرس الجاي"
        lessons = arr(prog.lessons).filter(function (l) { return String(l.subjectId) === id; }).map(function (l, i) {
          return {
            id: String(l.lessonId), title: String(l.lessonId), order: i, weight: 1,
            seen: true, mastery: isNum(l.mastery) ? l.mastery : null, n: num(l.n, 0),
            lastAt: isNum(l.lastAt) ? l.lastAt : null, shown: !!l.shown
          };
        });
        if (remaining && remaining > 0) lessons = lessons.concat([{ id: null, title: null, order: 999, weight: 1, seen: false, mastery: null, n: 0, lastAt: null, shown: false, unnamed: true }]);
      }

      // القايمة أقصر من عدد الدروس الحقيقي: نكمّلها بدروس "الدرس الجاي" عشان ما نعيدش درس متغطي
      if (e.lessons && lessonsTotal != null && lessonsTotal > lessons.length) {
        for (var pi = lessons.length; pi < lessonsTotal; pi++) {
          lessons.push({ id: null, title: null, order: 900 + pi, weight: 1, seen: false, mastery: null, n: 0, lastAt: null, shown: false, unnamed: true });
        }
      }

      var masteryVals = lessons.filter(function (l) { return l.shown; }).map(function (l) { return l.mastery; });
      var meanMastery = masteryVals.length ? sum(masteryVals) / masteryVals.length : null;

      // سرعتها الحقيقية: دروس/يوم
      var herRate = null;
      if (pr && isNum(pr.lessonsPerDayNow)) herRate = pr.lessonsPerDayNow;
      else if (lessonsSeen > 0 && activeDays >= F.rateDays) herRate = r2(lessonsSeen / activeDays);

      var usableDays = 0;
      if (daysLeft != null && daysLeft > 0) {
        var reserve = clamp(Math.round(daysLeft * cfg.reserveRatio), 0, cfg.reserveMaxDays);
        usableDays = Math.max(1, daysLeft - reserve);
      }
      var requiredPerDay = (remaining != null && usableDays > 0) ? r2(remaining / usableDays) : null;

      var status = "ok";
      if (!p || answered < F.accuracy || accuracy == null) status = "no-data";
      else if (lessonsTotal == null) status = "no-lessons";

      out.push({
        id: id,
        name: e.name || id,
        weight: e.weight,
        exam: ex,
        examDate: ex ? ex.date : null,
        daysLeft: daysLeft,
        usableDays: usableDays,
        lessonsTotal: lessonsTotal,
        lessonsSeen: lessonsSeen,
        lessonsRemaining: remaining,
        coverage: coverage,
        answered: answered,
        accuracy: accuracy,
        accuracyN: answered,
        mastery: meanMastery,
        masteryN: masteryVals.length,
        retention7: (p && p.retention7 != null) ? p.retention7 : null,
        retention7N: (p && p.retention7N != null) ? p.retention7N : null,
        lastTouched: (p && isNum(p.lastTouched)) ? p.lastTouched : null,
        daysSinceTouch: (p && isNum(p.daysSinceTouch)) ? p.daysSinceTouch : null,
        herRate: herRate,
        requiredPerDay: requiredPerDay,
        readiness: (pr && isNum(pr.readiness)) ? pr.readiness : null,
        atRisk: !!(pr && pr.atRisk),
        status: status,
        inReport: !!p,
        lessons: lessons,
        questionsPerLesson: questionsPerLesson
      });
    });

    return { subjects: out, questionsPerLesson: questionsPerLesson, qplBasis: qplBasis };
  }

  /* ------------------------------------------------------------------ *
   * تباعد المراجعة + الأولوية
   * ------------------------------------------------------------------ */
  function spacingFor(mastery, cfg) {
    var base = 2;
    if (isNum(mastery)) {
      base = 1;
      for (var i = 0; i < cfg.spacing.length; i++) if (mastery >= cfg.spacing[i].minMastery) { base = cfg.spacing[i].days; break; }
    } else {
      base = cfg.spacing[cfg.spacing.length - 2].days; // غير معروف: يومين
    }
    // تعديل بالاحتفاظ الحقيقي بعد ٧ أيام (لو مقاس): بينسى بسرعة → تباعد أقصر
    var adj = num(cfg._retentionAdjust, 0);
    return clamp(base + adj, 1, 10);
  }

  function retentionAdjust(report, cfg) {
    var ret = (report.metrics && report.metrics.progress && report.metrics.progress.retention) || {};
    var d7 = ret.day7;
    if (d7 && d7.shown && isNum(d7.value) && num(d7.n, 0) >= cfg.floors.retention) {
      if (d7.value < 0.6) return -1;
      if (d7.value >= 0.85) return 1;
      return 0;
    }
    var d1 = ret.day1;
    if (d1 && d1.shown && isNum(d1.value) && num(d1.n, 0) >= cfg.floors.retention && d1.value < 0.7) return -1;
    return 0;
  }

  function dueReviews(s, dayNum, cfg, offMin, reviewedMap) {
    var due = [];
    for (var i = 0; i < s.lessons.length; i++) {
      var l = s.lessons[i];
      if (!l.seen || !isNum(l.lastAt)) continue;
      var sp = spacingFor(l.mastery, cfg);
      var lastDay = dayNumOf(l.lastAt, offMin);
      // لو المحاكاة راجعته قبل كده، التباعد بيتحسب من آخر مراجعة
      if (reviewedMap && isNum(reviewedMap[l.id]) && reviewedMap[l.id] > lastDay) lastDay = reviewedMap[l.id];
      var nextReviewDay = lastDay + sp;
      if (nextReviewDay <= dayNum) {
        due.push({
          lessonId: l.id, title: l.title,
          spacingDays: sp, nextReviewDay: nextReviewDay,
          overdueDays: dayNum - nextReviewDay,
          mastery: l.mastery, n: l.n, lastAt: l.lastAt
        });
      }
    }
    due.sort(function (a, b) { return b.overdueDays - a.overdueDays || a.nextReviewDay - b.nextReviewDay; });
    return due;
  }

  function priorityOf(s, N, maxWeight) {
    var cfg = N.cfg.priority;
    var daysLeft = s.daysLeft == null ? 30 : Math.max(0, s.daysLeft);
    var urgency = 1 / (1 + daysLeft / 3);                       // ٠ يوم = ١.٠ ، ٣ أيام = ٠.٥ ، ١٤ يوم = ٠.١٨
    var weakness = isNum(s.accuracy) ? clamp(1 - s.accuracy, 0, 1) : 0.5;
    var gap = isNum(s.coverage) ? clamp(1 - s.coverage, 0, 1) : 0.5;
    var recency = isNum(s.daysSinceTouch) ? clamp(s.daysSinceTouch / 14, 0, 1) : 0.5;
    var wNorm = maxWeight > 0 ? clamp(s.weight / maxWeight, 0, 1) : 1;
    var score = cfg.urgency * urgency + cfg.weakness * weakness + cfg.coverageGap * gap + cfg.recency * recency + cfg.weight * wNorm;
    // مادة ملهاش بيانات مش "أضعف مادة" — هي مجهولة، فما تاخدش الأولوية القصوى
    if (s.status === "no-data") score *= 0.7;
    return {
      score: r2(score),
      parts: [
        { k: "urgency", v: r2(urgency), w: cfg.urgency, why: daysLeftWord(daysLeft) },
        { k: "weakness", v: r2(weakness), w: cfg.weakness, why: isNum(s.accuracy) ? "دقة " + pct(s.accuracy) + " في " + s.accuracyN + " سؤال" : "مفيش دقة محسوبة" },
        { k: "coverageGap", v: r2(gap), w: cfg.coverageGap, why: isNum(s.coverage) ? "غطّت " + pct(s.coverage) : "مفيش تغطية محسوبة" },
        { k: "recency", v: r2(recency), w: cfg.recency, why: isNum(s.daysSinceTouch) ? "آخر مرة " + daysWord(s.daysSinceTouch) : "مفيش آخر مرة" },
        { k: "weight", v: r2(wNorm), w: cfg.weight, why: "وزن المادة " + s.weight }
      ]
    };
  }
  /* ------------------------------------------------------------------ *
   * أيام الراحة — على إيقاعها الحقيقي، مش ٧ أيام مثالية
   * ------------------------------------------------------------------ */
  function restWeekdays(N, cap, cfg) {
    var ratio = isNum(cap.activeDaysRatio) ? cap.activeDaysRatio : 0.7;
    var activeInWeek = clamp(Math.round(ratio * 7), cfg.activeDaysFloorPerWeek, 7);
    var restCount = 7 - activeInWeek;
    // ترتيب تفضيل الراحة: الجمعة، السبت، ثم بقية الأيام
    var pref = [5, 6, 0, 1, 2, 3, 4];
    var rest = {};
    for (var i = 0; i < restCount && i < pref.length; i++) rest[pref[i]] = true;
    return { rest: rest, activeInWeek: activeInWeek, restCount: restCount, basis: { metric: "activeDaysPerWeek", value: activeInWeek, n: cap.activeDays || 0, from: "أيام فيها إجابات في آخر ٣٠ يوم" } };
  }

  function examOnDay(N, dayNum) {
    for (var i = 0; i < N.exams.length; i++) if (N.exams[i].dayNum === dayNum) return N.exams[i];
    return null;
  }
  function examWithin(N, dayNum, days) {
    for (var i = 0; i < N.exams.length; i++) {
      var d = N.exams[i].dayNum - dayNum;
      if (d >= 0 && d <= days) return N.exams[i];
    }
    return null;
  }

  /* ------------------------------------------------------------------ *
   * توزيع ميزانية اليوم على المواد
   * ------------------------------------------------------------------ */
  function allocateDay(cands, budget, cfg) {
    var alloc = {};
    if (!budget || budget <= 0 || !cands.length) return alloc;
    var capPer = Math.max(cfg.minBlockQuestions, Math.ceil(budget * cfg.perSubjectMaxShare));
    var totalScore = 0;
    for (var i = 0; i < cands.length; i++) totalScore += Math.max(0.01, cands[i].score);

    // ١. نصيب نسبي بالأولوية، محدود بالطلب وبسقف المادة
    var head = {};
    for (i = 0; i < cands.length; i++) {
      var c = cands[i];
      var target = budget * Math.max(0.01, c.score) / totalScore;
      var ceiling = Math.min(c.demand, capPer);
      alloc[c.id] = Math.min(target, ceiling);
      head[c.id] = ceiling;
    }
    // ٢. الفايض يروح للأولوية الأعلى اللي لسه عندها سعة
    for (var pass = 0; pass < 4; pass++) {
      var used = 0;
      for (i = 0; i < cands.length; i++) used += alloc[cands[i].id] || 0;
      var left = budget - used;
      if (left <= 0.5) break;
      var order = cands.slice().sort(function (a, b) { return b.score - a.score || (a.id < b.id ? -1 : 1); });
      var moved = false;
      for (i = 0; i < order.length && left > 0.5; i++) {
        var id = order[i].id;
        var room = (head[id] || 0) - (alloc[id] || 0);
        if (room <= 0.5) continue;
        var give = Math.min(room, left);
        alloc[id] += give; left -= give; moved = true;
      }
      if (!moved) break;
    }
    // ٣. أعداد صحيحة
    var ints = {}, acc = 0;
    for (i = 0; i < cands.length; i++) { ints[cands[i].id] = Math.floor(alloc[cands[i].id] || 0); acc += ints[cands[i].id]; }
    var rem = Math.round(budget) - acc;
    var byScore = cands.slice().sort(function (a, b) { return b.score - a.score || (a.id < b.id ? -1 : 1); });
    var guard = 0;
    while (rem > 0 && guard < 200) {
      var given = false;
      for (i = 0; i < byScore.length && rem > 0; i++) {
        var cid = byScore[i].id;
        if (ints[cid] + 1 > (head[cid] || 0)) continue;
        ints[cid] += 1; rem -= 1; given = true;
      }
      if (!given) break;
      guard++;
    }
    // ٤. البلوك الصغير جداً ما يتخططش — الفايدة منه أقل من الضجة
    var big = 0;
    for (i = 0; i < byScore.length; i++) if ((ints[byScore[i].id] || 0) >= cfg.minBlockQuestions) big++;
    if (big === 0 && byScore.length) {
      // الميزانية أصغر من إنها تتقسم: تروح كلها لأولوية واحدة في بلوك واحد
      var topId = byScore[0].id;
      var topQ = Math.min(Math.round(budget), Math.max(cfg.minBlockQuestions, (head[topId] || 0)));
      for (i = 0; i < byScore.length; i++) ints[byScore[i].id] = 0;
      ints[topId] = Math.max(1, topQ);
    } else {
      var droppedSmall = [];
      for (i = 0; i < byScore.length; i++) {
        var k = byScore[i].id;
        if (ints[k] > 0 && ints[k] < cfg.minBlockQuestions) { droppedSmall.push({ subjectId: k, questions: ints[k] }); ints[k] = 0; }
      }
      if (droppedSmall.length) {
        var freeQ = 0;
        for (i = 0; i < droppedSmall.length; i++) freeQ += droppedSmall[i].questions;
        var absorbed = 0;
        for (i = 0; i < byScore.length && freeQ - absorbed > 0; i++) {
          var kk = byScore[i].id;
          if (!ints[kk]) continue;
          var room2 = Math.max(0, (head[kk] || 0) - ints[kk]);
          var add = Math.min(room2, freeQ - absorbed);
          if (add > 0) { ints[kk] += add; absorbed += add; }
        }
        // اللي مالقيش مكان يترجع لأصحابه — أحسن من إن الأسئلة تضيع
        var notAbsorbed = freeQ - absorbed;
        for (i = 0; i < droppedSmall.length && notAbsorbed > 0; i++) {
          var back = Math.min(droppedSmall[i].questions, notAbsorbed);
          ints[droppedSmall[i].subjectId] = back;
          notAbsorbed -= back;
        }
      }
    }
    for (i = 0; i < cands.length; i++) if (ints[cands[i].id] > 0) alloc[cands[i].id] = ints[cands[i].id];
    else delete alloc[cands[i].id];
    return alloc;
  }

  /* ------------------------------------------------------------------ *
   * المحاكاة: بنمشي يوم بيوم من النهاردة لآخر امتحان
   * ------------------------------------------------------------------ */
  function simulate(N, subjects, cap, qpl, cfg) {
    var maxDays = cfg.horizonDays;
    subjects.forEach(function (s) { if (s.daysLeft != null) maxDays = Math.max(maxDays, s.daysLeft + 1); });
    maxDays = clamp(maxDays, cfg.horizonDays, cfg.maxHorizonDays);

    var rests = restWeekdays(N, cap, cfg);
    var maxWeight = 1;
    subjects.forEach(function (s) { if (s.weight > maxWeight) maxWeight = s.weight; });
    var state = {};
    subjects.forEach(function (s) {
      state[s.id] = {
        questions: 0, newLessons: 0, reviewLessons: 0, probe: 0,
        remainingLeft: s.lessonsRemaining == null ? 0 : s.lessonsRemaining,
        probePending: s.status === "no-data",
        lastServedD: null,
        reviewed: {},
        assigned: {},
        byDay: {}, days: []
      };
    });

    var days = [];
    for (var d = 0; d < maxDays; d++) {
      var dayNum = N.todayNum + d;
      var examToday = examOnDay(N, dayNum);
      var forced = !!examWithin(N, dayNum, 1);
      var isRest = !forced && !!rests.rest[weekdayIdx(dayNum)] && d !== 0;
      var day = { d: d, dayNum: dayNum, active: !isRest, rest: isRest, exam: examToday ? examToday.subjectId : null, blocks: [], questions: 0, minutes: 0, lightDay: false };

      if (examToday) {
        days.push(day);
        subjects.forEach(function (s) { state[s.id].byDay[dayNum] = 0; });
        continue;
      }
      if (isRest) {
        days.push(day);
        subjects.forEach(function (s) { state[s.id].byDay[dayNum] = 0; });
        continue;
      }

      var budget = cap.questionsPerDay || 0;
      if (d === 0 && rests.rest[weekdayIdx(dayNum)]) { budget = Math.round(budget * 0.6); day.lightDay = true; }
      if (!budget) { days.push(day); continue; }

      // تسخين: أقدم مراجعة مستحقة، بلوك صغير قبل أي حساب — عشان الدرس اللي هيتنسي يرجع
      var warm = null;
      if (budget >= 3 * cfg.minBlockQuestions) {
        subjects.forEach(function (s) {
          var stw = state[s.id];
          if (s.daysLeft != null && d > s.daysLeft) return;
          var dueW = dueReviews(s, dayNum, cfg, N.offMin, stw.reviewed);
          if (!dueW.length) return;
          var top = dueW[0];
          if (!warm || top.overdueDays > warm.top.overdueDays ||
            (top.overdueDays === warm.top.overdueDays && top.nextReviewDay < warm.top.nextReviewDay)) {
            warm = { subjectId: s.id, top: top, subject: s };
          }
        });
      }
      if (warm) {
        state[warm.subjectId].reviewed[warm.top.lessonId] = dayNum;
        state[warm.subjectId].reviewLessons += 1;
        budget -= cfg.minBlockQuestions;
        day.blocks.push({
          kind: "review", subjectId: warm.subjectId, questions: cfg.minBlockQuestions,
          minutes: Math.max(1, Math.round(cfg.minBlockQuestions * (cap.minutesPerQuestion || 0.75))),
          lessonId: warm.top.lessonId, lessonTitle: warm.top.title,
          overdueDays: warm.top.overdueDays, spacingDays: warm.top.spacingDays, warmup: true,
          lessons: [warm.top]
        });
        day.questions += cfg.minBlockQuestions;
        day.minutes += day.blocks[0].minutes;
        state[warm.subjectId].questions += cfg.minBlockQuestions;
        state[warm.subjectId].lastServedD = d;
      }

      // الطلب لكل مادة النهاردة + الأولوية النهاردة
      var cands = [];
      subjects.forEach(function (s) {
        var st = state[s.id];
        if (s.daysLeft != null && d > s.daysLeft) return;
        var dLeft = s.daysLeft == null ? null : s.daysLeft - d;
        var demand = 0;
        var reviewDue = dueReviews(s, dayNum, cfg, N.offMin, st.reviewed);
        // قبل الامتحان بيوم أو يومين: مراجعة أضعف الدروس اللي شافتها، مهما كان تباعدها
        if (dLeft != null && dLeft <= 2) {
          var weak = s.lessons.filter(function (l) { return l.seen; })
            .sort(function (a, b) {
              var am = isNum(a.mastery) ? a.mastery : 0.5, bm = isNum(b.mastery) ? b.mastery : 0.5;
              return am - bm || (a.id < b.id ? -1 : 1);
            })
            .slice(0, cfg.maxReviewLessonsPerDay)
            .map(function (l) {
              return { lessonId: l.id, title: l.title, spacingDays: null, overdueDays: 0, mastery: l.mastery, n: l.n, examReview: true };
            });
          var seenIds = {};
          weak.forEach(function (w) { seenIds[w.lessonId] = 1; });
          reviewDue = weak.concat(reviewDue.filter(function (d) { return !seenIds[d.lessonId]; }));
        }
        var reviewQ = Math.min(reviewDue.length, cfg.maxReviewLessonsPerDay) * cfg.reviewQuestionsPerLesson;
        reviewQ = Math.min(reviewQ, Math.round(budget * cfg.reviewShareCap));
        if (reviewQ > 0) demand += reviewQ;
        if (s.status !== "no-data" && (dLeft == null || dLeft > 1) && st.remainingLeft > 0) {
          var usableLeft = Math.max(1, s.usableDays - d);
          var lessonsToday = Math.min(st.remainingLeft, Math.max(1, Math.ceil(st.remainingLeft / usableLeft)));
          demand += lessonsToday * qpl;
        }
        if (st.probePending) demand += cfg.probeQuestions;
        if (demand <= 0) return;
        var daysLeftNow = dLeft == null ? null : dLeft;
        var gapDays = st.lastServedD == null ? 3 : (d - st.lastServedD);
        var sc = dayScore(s, daysLeftNow, cfg, maxWeight) * (1 + 0.5 * clamp(gapDays / 2, 0, 1));
        var forceProbe = st.probePending && (dLeft == null || dLeft <= Math.max(cfg.horizonDays, 14));
        cands.push({ id: s.id, demand: demand, score: sc, reviewDue: reviewDue, dLeft: dLeft, forceProbe: forceProbe });
      });

      var alloc = allocateDay(cands, budget, cfg);

      // جلسة القياس لازم تحصل: مادة ملهاش أي بيانات ومفيش أولوية ترفعها
      cands.forEach(function (c) {
        if (!c.forceProbe || alloc[c.id]) return;
        var biggest = null;
        Object.keys(alloc).forEach(function (k) { if (!biggest || alloc[k] > alloc[biggest]) biggest = k; });
        if (biggest && alloc[biggest] >= cfg.minBlockQuestions + cfg.probeQuestions) {
          alloc[biggest] -= cfg.probeQuestions;
          alloc[c.id] = cfg.probeQuestions;
        } else if (budget >= cfg.probeQuestions + cfg.minBlockQuestions) {
          alloc[c.id] = cfg.probeQuestions; // الميزانية تسمح، حتى لو البلوك التاني صغير
        } else {
          // مش فيه مكان للاتنين: النهاردة جلسة قياس للمادة اللي ملهاش بيانات
          Object.keys(alloc).forEach(function (k) { delete alloc[k]; });
          alloc[c.id] = Math.min(budget, cfg.probeQuestions);
        }
      });

      var minutesLeft = cap.minutesPerDay || null;
      var blockOrder = cands.slice().sort(function (a, b) { return b.score - a.score || (a.id < b.id ? -1 : 1); });
      blockOrder.forEach(function (c) {
        var q = alloc[c.id] || 0;
        if (q <= 0) return;
        var s = null;
        for (var i = 0; i < subjects.length; i++) if (subjects[i].id === c.id) { s = subjects[i]; break; }
        var st = state[s.id];
        var mins = Math.max(1, Math.round(q * (cap.minutesPerQuestion || 0.75)));
        if (isNum(minutesLeft)) {
          if (minutesLeft < mins) {
            q = Math.max(0, Math.floor(minutesLeft / (cap.minutesPerQuestion || 0.75)));
            mins = Math.round(q * (cap.minutesPerQuestion || 0.75));
          }
          minutesLeft -= mins;
        }
        if (q <= 0) return;

        // تقسيم الأسئلة لبلوكات: مراجعة واحدة مجمّعة، وبعدها دروس جديدة، والفتات تثبيت
        var blocks = [];
        var left = q;
        if (st.probePending) {
          var pq = Math.min(left, cfg.probeQuestions);
          blocks.push({ kind: "probe", subjectId: s.id, questions: pq, lessonId: null, lessonTitle: null });
          left -= pq; st.probe += pq; st.probePending = false;
        }
        // البلوك بيعمل حاجة واحدة: إما مراجعة مستحقة، إما درس جديد — إلا لو فيه مكان للاتنين
        var reviewMode = false;
        var reviewDone = false;
        if (c.reviewDue.length && left >= cfg.minBlockQuestions) {
          var mostOverdue = 0, hasExamReview = false;
          for (var qi = 0; qi < c.reviewDue.length; qi++) {
            if ((c.reviewDue[qi].overdueDays || 0) > mostOverdue) mostOverdue = c.reviewDue[qi].overdueDays;
            if (c.reviewDue[qi].examReview) hasExamReview = true;
          }
          var examNear = (c.dLeft != null && c.dLeft <= 2);
          var noNewLeft = st.remainingLeft <= 0;
          // التغطية هي القيد الحقيقي: لو فاضل دروس كتير والوقت ضيق، الجديد الأول
          var paceTight = (st.remainingLeft / Math.max(1, s.usableDays - d)) > 1;
          if (hasExamReview || examNear || noNewLeft || mostOverdue >= 5) reviewMode = true;
          else if (left >= 2 * cfg.minBlockQuestions && !paceTight) reviewMode = true;
          else if (mostOverdue >= 2 && !paceTight) reviewMode = true;
        }
        if (reviewMode) {
          var take = Math.min(c.reviewDue.length, cfg.maxReviewLessonsPerDay);
          var rq = Math.min(left, take * cfg.reviewQuestionsPerLesson);
          if (left >= 2 * cfg.minBlockQuestions) rq = Math.min(rq, Math.ceil(left * 0.5));
          if (rq < cfg.minBlockQuestions) rq = Math.min(left, cfg.minBlockQuestions);
          var dueLes = c.reviewDue.slice(0, take);
          blocks.push({
            kind: "review", subjectId: s.id, questions: rq,
            lessonId: dueLes[0].lessonId,
            lessonTitle: dueLes.length > 1 ? dueLes[0].title + " و" + dueLes[1].title : dueLes[0].title,
            lessons: dueLes.map(function (x) { return { lessonId: x.lessonId, title: x.title, overdueDays: x.overdueDays, spacingDays: x.spacingDays, mastery: x.mastery, n: x.n }; }),
            overdueDays: dueLes[0].overdueDays,
            spacingDays: dueLes[0].spacingDays,
            examReview: !!dueLes[0].examReview
          });
          left -= rq; st.reviewLessons += take; reviewDone = true;
          for (var rj = 0; rj < dueLes.length; rj++) st.reviewed[dueLes[rj].lessonId] = dayNum;
        }
        var guardB = 0;
        while (left > 0 && guardB < 8) {
          guardB++;
          if (left < cfg.minBlockQuestions) {
            if (c.reviewDue.length && !reviewDone) {
              var rl = c.reviewDue[0];
              blocks.push({ kind: "review", subjectId: s.id, questions: left, lessonId: rl.lessonId, lessonTitle: rl.title, overdueDays: rl.overdueDays, spacingDays: rl.spacingDays, examReview: !!rl.examReview, lessons: [rl] });
              st.reviewed[rl.lessonId] = dayNum; st.reviewLessons += 1;
            } else if (st.remainingLeft > 0 && !reviewDone) {
              var lesS = nextUnseen(s, st);
              blocks.push({ kind: "new", subjectId: s.id, questions: left, lessonId: lesS ? lesS.id : null, lessonTitle: lesS ? lesS.title : null, unnamed: !!(lesS && lesS.unnamed) });
              st.remainingLeft = Math.max(0, st.remainingLeft - 1);
              if (lesS) {
                st.assigned[lessonKey(lesS)] = true;
                if (!lesS.unnamed) st.newLessons += 1;
              }
            } else if (reviewDone && blocks.length) {
              blocks[blocks.length - 1].questions += left; // الفتات يترجع للمراجعة بدل بلوك لوحده
            } else {
              blocks.push({ kind: "consolidate", subjectId: s.id, questions: left, lessonId: null, lessonTitle: null });
            }
            left = 0; break;
          }
          var les = nextUnseen(s, st);
          var nq = Math.min(left, qpl);
          if (left - nq > 0 && left - nq < cfg.minBlockQuestions) nq = left;
          blocks.push({ kind: "new", subjectId: s.id, questions: nq, lessonId: les ? les.id : null, lessonTitle: les ? les.title : null, unnamed: !!(les && les.unnamed) });
          left -= nq;
          st.remainingLeft = Math.max(0, st.remainingLeft - 1);
          if (les) {
            st.assigned[lessonKey(les)] = true;
            if (!les.unnamed) st.newLessons += 1;
          }
          if (st.remainingLeft <= 0) {
            if (left > 0) blocks.push({ kind: "consolidate", subjectId: s.id, questions: left, lessonId: null, lessonTitle: null });
            left = 0;
          }
        }
        blocks.forEach(function (b) {
          b.minutes = Math.max(1, Math.round(b.questions * (cap.minutesPerQuestion || 0.75)));
          day.blocks.push(b);
        });
        day.questions += q;
        day.minutes += mins;
        st.questions += q;
        st.lastServedD = d;
        st.byDay[dayNum] = (st.byDay[dayNum] || 0) + q;
      });

      day.blocks = mergeBlocks(day.blocks);
      days.push(day);
    }

    return { days: days, state: state, rests: rests, maxDays: maxDays };
  }

  // بلوكين لنفس المادة من نفس النوع = بلوك واحد (مش بلوكين صغيرين)
  function mergeBlocks(blocks) {
    var out = [];
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      var prev = out.length ? out[out.length - 1] : null;
      if (prev && prev.subjectId === b.subjectId && prev.kind === b.kind && b.kind !== "probe") {
        prev.questions += b.questions;
        prev.minutes += b.minutes;
        if (b.lessonTitle && prev.lessonTitle && prev.lessonTitle !== b.lessonTitle) {
          if (prev.lessonTitle.indexOf(b.lessonTitle) < 0) prev.lessonTitle += " و" + b.lessonTitle;
        } else if (!prev.lessonTitle && b.lessonTitle) prev.lessonTitle = b.lessonTitle;
        if (b.lessons && b.lessons.length) {
          prev.lessons = (prev.lessons || []);
          for (var j = 0; j < b.lessons.length; j++) {
            var dup = false;
            for (var k = 0; k < prev.lessons.length; k++) if (prev.lessons[k].lessonId === b.lessons[j].lessonId) dup = true;
            if (!dup) prev.lessons.push(b.lessons[j]);
          }
        }
        if (isNum(b.overdueDays) && (!isNum(prev.overdueDays) || b.overdueDays > prev.overdueDays)) prev.overdueDays = b.overdueDays;
        prev.examReview = prev.examReview || b.examReview;
      } else {
        out.push(b);
      }
    }
    return out;
  }

  function dayScore(s, dLeft, cfg, maxWeight) {
    var daysLeft = dLeft == null ? 30 : Math.max(0, dLeft);
    var urgency = 1 / (1 + daysLeft / 3);
    var weakness = isNum(s.accuracy) ? clamp(1 - s.accuracy, 0, 1) : 0.5;
    var gap = isNum(s.coverage) ? clamp(1 - s.coverage, 0, 1) : 0.5;
    var wNorm = maxWeight > 0 ? clamp(s.weight / maxWeight, 0, 1) : 1;
    var p = cfg.priority;
    var base = p.urgency * urgency + p.weakness * weakness + p.coverageGap * gap + p.weight * wNorm;
    if (s.status === "no-data") base *= 0.7;
    if (daysLeft <= 2) base *= 2; // امتحان بكرة أو بعده: الأولوية القصوى
    return base;
  }

  function lessonKey(l) { return l.id != null ? String(l.id) : ("u" + l.order); }

  function nextUnseen(s, st) {
    if (!s.lessons || !s.lessons.length) return null;
    for (var i = 0; i < s.lessons.length; i++) {
      var l = s.lessons[i];
      if (l.seen) continue;
      if (st && st.assigned && st.assigned[lessonKey(l)]) continue;
      return l;
    }
    // مفيش درس جديد في القايمة: "الدرس الجاي" بدل ما نعيد درس متغطي
    return { id: null, title: null, unnamed: true, seen: false, weight: 1, order: 999, mastery: null, n: 0, lastAt: null, shown: false };
  }

  /* ------------------------------------------------------------------ *
   * صياغة البلوكات لكلام قصير
   * ------------------------------------------------------------------ */
  // مصدر كل رقم في البلوك — مكتوب بالمسار اللي جه منه فعلاً
  function subjectBasis(s) {
    var b = [];
    if (!s) return b;
    var src = s.inReport === false ? null : ("metrics.progress.subjects[" + s.id + "]");
    if (isNum(s.accuracy) && src) b.push({ metric: "accuracy", value: r2(s.accuracy), n: s.accuracyN, from: src + ".accuracy" });
    if (isNum(s.coverage)) {
      b.push({ metric: "coverage", value: r2(s.coverage), n: s.lessonsSeen, from: src ? src + ".coverage" : "subjects[].lessons (عدد الدروس، مفيش سجل من التحليل)" });
    }
    if (s.daysLeft != null) b.push({ metric: "daysToExam", value: s.daysLeft, n: null, from: "exams" });
    return b;
  }

  function blockText(b, subj, cfg) {
    var name = subj ? subj.name : "";
    var les = b.lessonTitle || (b.unnamed ? "الدرس الجاي" : null);
    var her, him;
    if (b.kind === "probe") {
      her = name + ": " + qWord(b.questions) + " صغيرة عشان نعرف نبدأ منين";
      him = name + ": جلسة قياس " + qWord(b.questions) + " — مفيش بيانات قبلها";
    } else if (b.kind === "review") {
      her = name + ": مراجعة " + (les ? "«" + les + "»" : "درس قديم") + " — " + qWord(b.questions);
      him = name + ": مراجعة " + (les || "درس") + " (" + qWord(b.questions) + (isNum(b.overdueDays) && b.overdueDays > 0 ? "، متأخرة " + nDaysWord(b.overdueDays) : "") + ")";
    } else if (b.kind === "consolidate") {
      her = name + ": " + qWord(b.questions) + " تثبيت على اللي عملتيه";
      him = name + ": تثبيت " + qWord(b.questions);
    } else {
      her = name + ": " + (les ? "«" + les + "»" : "الدرس الجاي") + " — " + qWord(b.questions);
      him = name + ": درس جديد " + (les || "(الدرس الجاي)") + " — " + qWord(b.questions);
    }
    return { her: her, him: him };
  }

  function buildToday(N, subjects, sim, cap, qpl, cfg) {
    var day = sim.days[0];
    var byId = {};
    subjects.forEach(function (s) { byId[s.id] = s; });

    var blocks = [];
    var order = 0;
    var examToday = day.exam ? byId[day.exam] : null;

    // كل الامتحانات خلصت
    var withExam = subjects.filter(function (s) { return s.daysLeft != null; });
    var allDone = withExam.length > 0 && withExam.every(function (s) { return s.daysLeft < 0; });
    if (allDone) {
      return {
        date: ymdOfDayNum(day.dayNum), dayName: arWeekday(day.dayNum), phase: "done",
        blocks: [], totalQuestions: 0, totalMinutes: 0, when: null, stop: null, lightDay: false,
        her: "خلصت الامتحانات. مفيش خطة.",
        him: "كل تواريخ الامتحانات عدّت — الخطة وقفت.",
        basis: []
      };
    }

    if (examToday) {
      return {
        date: ymdOfDayNum(day.dayNum),
        dayName: arWeekday(day.dayNum),
        phase: "exam",
        blocks: [],
        totalQuestions: 0,
        totalMinutes: 0,
        when: null,
        stop: null,
        lightDay: false,
        her: "النهاردة امتحان " + examToday.name + ". مفيش خطة، ولو حبيتي راجعي الورقة بس.",
        him: "يوم امتحان " + examToday.name + " — الخطة فاضية عن قصد.",
        basis: []
      };
    }

    if (!day.blocks.length) {
      return {
        date: ymdOfDayNum(day.dayNum),
        dayName: arWeekday(day.dayNum),
        phase: "rest",
        blocks: [], totalQuestions: 0, totalMinutes: 0, when: null, stop: null, lightDay: true,
        her: "النهاردة يوم راحة عندك. لو حبيتي، افتحي درس واحد بس وشوفيه.",
        him: "يوم راحة حسب إيقاعها المسجَّل (بتشتغل " + sim.rests.activeInWeek + " أيام في الأسبوع).",
        basis: [sim.rests.basis]
      };
    }

    // ترتيب نفسي: تسخين قصير، بعدين الشغل التقيل، وبعدين تثبيت
    var reviews = day.blocks.filter(function (b) { return b.kind === "review"; });
    var probes = day.blocks.filter(function (b) { return b.kind === "probe"; });
    var news = day.blocks.filter(function (b) { return b.kind === "new"; });
    var cons = day.blocks.filter(function (b) { return b.kind === "consolidate"; });
    var ordered = [];

    // ١. تسخين: أقصر مراجعة مستحقة (أو مفيش)
    if (reviews.length) {
      var warm = reviews.slice().sort(function (a, b) { return a.questions - b.questions; })[0];
      ordered.push(warm);
      reviews = reviews.filter(function (b) { return b !== warm; });
    }
    // ٢. الشغل الجديد والتقيل
    var accOf = function (b) { var s = byId[b.subjectId]; return s && isNum(s.accuracy) ? s.accuracy : 0.5; };
    news.sort(function (a, b) { return accOf(a) - accOf(b) || b.questions - a.questions || (a.subjectId < b.subjectId ? -1 : 1); });
    ordered = ordered.concat(news);
    // ٣. باقي المراجعة
    ordered = ordered.concat(reviews);
    // ٤. جلسة القياس (لو موجودة) قبل التثبيت — أسئلة سهلة في مادة جديدة
    ordered = ordered.concat(probes);
    // ٥. التثبيت آخر حاجة
    ordered = ordered.concat(cons);

    var totalQ = 0, totalM = 0;
    var out = ordered.map(function (b) {
      order += 1;
      var s = byId[b.subjectId] || null;
      var t = blockText(b, s, cfg);
      totalQ += b.questions; totalM += b.minutes;
      var basis = subjectBasis(s);
      if (b.kind === "review") basis.push({ metric: "reviewSpacing", value: b.spacingDays, n: 1, from: "spacingFor(mastery, retention)" });
      return {
        order: order,
        kind: b.kind,
        subjectId: b.subjectId,
        subjectName: s ? s.name : b.subjectId,
        lessonId: b.lessonId || null,
        lessonTitle: b.lessonTitle || (b.unnamed ? null : null),
        unnamedLesson: !!b.unnamed,
        questions: b.questions,
        minutes: b.minutes,
        text: t.her,
        textForHim: t.him,
        basis: basis
      };
    });

    // تقسيم اليوم لجلسات بحجم نقطة التعب — الجلسة ما تزيدش عن اللي دقتها بتقف عنده
    var perSession = isNum(cap.sessionMinutes) && cap.sessionMinutes > 0 ? cap.sessionMinutes : totalM;
    var sessionPlan = [];
    out.forEach(function (b) {
      var last = sessionPlan.length ? sessionPlan[sessionPlan.length - 1] : null;
      if (!last || (last.minutes > 0 && last.minutes + b.minutes > perSession)) {
        last = { index: sessionPlan.length + 1, minutes: 0, questions: 0, blockOrders: [] };
        sessionPlan.push(last);
      }
      last.minutes += b.minutes; last.questions += b.questions; last.blockOrders.push(b.order);
      b.session = last.index;
    });
    if (!sessionPlan.length) sessionPlan.push({ index: 1, minutes: 0, questions: 0, blockOrders: [] });
    var sessionCount = sessionPlan.length;

    // نقطة التوقف — من انسحابها وإيقاعها، مش من رقم مخترع
    var stop = {
      afterMinutes: totalM,
      afterQuestions: totalQ,
      perSessionMinutes: perSession,
      sessions: sessionCount,
      signal: null,
      basis: []
    };
    var stab = (N.report.metrics && N.report.metrics.stability) || {};
    var cas = stab.cascade || {};
    if (isNum(cas.lift) && cas.lift >= 0.1 && num(cas.n, 0) >= 20) {
      stop.signal = "لو غلطتي سؤالين ورا بعض، خدي دقيقتين وارجعي";
      stop.basis.push({ metric: "errorCascade", value: r2(cas.lift), n: cas.n, from: "metrics.stability.cascade.lift" });
    } else {
      stop.signal = "لو حسيتي إنك خلاص، وقفي. اللي عملتيه كفاية.";
    }
    if (sessionCount > 1) stop.signal = stop.signal + " وخدي بريك بين الجلستين.";
    if (isNum(cap.abandonAtQuestions)) stop.basis.push({ metric: "abandonAtQuestions", value: cap.abandonAtQuestions, n: num((N.report.metrics.attention || {}).abandonment && N.report.metrics.attention.abandonment.sessions, 0), from: "metrics.attention.abandonment.medianQuestionsAtAbandon" });

    // أحسن وقت — بس لو الفرق بين الأوقات حقيقي
    var tod = ((N.report.metrics || {}).correlations || {}).timeOfDay || {};
    var when = null;
    if (tod.best && isNum(tod.spread) && tod.spread >= 0.08) {
      when = {
        label: tod.best.label,
        accuracy: r2(tod.best.accuracy),
        n: tod.best.n,
        spread: r2(tod.spread),
        her: "أحسن وقت عندك " + tod.best.label + " — لو تقدري، خليها فيه.",
        him: "أحسن وقت: " + tod.best.label + " (" + pct(tod.best.accuracy) + " من " + tod.best.n + " سؤال، فرق " + pct(tod.spread) + " عن أضعف وقت)",
        basis: { metric: "timeOfDay", value: r2(tod.best.accuracy), n: tod.best.n, from: "metrics.correlations.timeOfDay.best" }
      };
    }

    var phase = "mixed";
    var hasNew = false, hasRev = false, hasProbe = false;
    out.forEach(function (b) {
      if (b.kind === "new") hasNew = true;
      else if (b.kind === "review") hasRev = true;
      else if (b.kind === "probe") hasProbe = true;
    });
    if (!hasNew && hasRev) phase = "review";
    else if (hasNew && !hasRev) phase = hasProbe ? "mixed" : "new";

    var firstSubj = out.length ? out[0].subjectName : null;
    var sessWord = sessionCount > 1 ? " على " + (sessionCount === 2 ? "جلستين" : sessionCount + " جلسات") + " مع بريك بينهم" : "";
    var her = day.lightDay
      ? "النهاردة خفيف: " + qWord(totalQ) + " في حوالي " + minWord(totalM) + sessWord + "."
      : (out.length ? "النهاردة " + qWord(totalQ) + " في حوالي " + minWord(totalM) + sessWord + "، وأول حاجة: " + firstSubj + "." : "مفيش خطة النهاردة.");

    return {
      date: ymdOfDayNum(day.dayNum),
      dayName: arWeekday(day.dayNum),
      phase: phase,
      lightDay: !!day.lightDay,
      blocks: out,
      totalQuestions: totalQ,
      totalMinutes: totalM,
      sessions: sessionCount,
      sessionPlan: sessionPlan,
      when: when,
      stop: stop,
      her: her,
      him: (day.lightDay ? "يوم خفيف (يوم راحة عندها أصلاً). " : "") + qWord(totalQ) + " / " + minWord(totalM) + " على " + blockWord(out.length) + "، مبني على سعة " + qWord(cap.questionsPerDay || 0) + " في اليوم.",
      basis: [
        { metric: "questionsPerDay", value: cap.questionsPerDay, n: cap.activeDays, from: "capacity" },
        { metric: "minutesPerDay", value: cap.minutesPerDay, n: cap.activeDays, from: "capacity" },
        { metric: "sessionMinutes", value: cap.sessionMinutes, n: null, from: "fatigue.onsetMinute" }
      ]
    };
  }

  function buildWeek(N, subjects, sim, cap, cfg, today) {
    var byId = {};
    subjects.forEach(function (s) { byId[s.id] = s; });
    var out = [];
    var totals = { questions: 0, minutes: 0, activeDays: 0, restDays: 0 };
    for (var i = 0; i < cfg.horizonDays && i < sim.days.length; i++) {
      var day = sim.days[i];
      var phase = "mixed", note = null, blocks = [];
      if (i === 0 && today && today.blocks && today.blocks.length) {
        // نفس ترتيب النهاردة (تسخين → شغل → تثبيت)
        today.blocks.forEach(function (b) {
          blocks.push({ kind: b.kind, subjectId: b.subjectId, subjectName: b.subjectName, lessonTitle: b.lessonTitle, questions: b.questions, minutes: b.minutes, text: b.text, textForHim: b.textForHim, basis: b.basis });
        });
      }
      if (day.exam) {
        phase = "exam";
        note = "امتحان " + (byId[day.exam] ? byId[day.exam].name : day.exam);
      } else if (!day.active) {
        phase = "rest";
        note = "يوم راحة";
        totals.restDays++;
      } else {
        totals.activeDays++;
        var hasNew = false, hasRev = false;
        if (blocks.length) {
          blocks.forEach(function (b) { if (b.kind === "new") hasNew = true; if (b.kind === "review") hasRev = true; });
        } else day.blocks.forEach(function (b) {
          var s = byId[b.subjectId];
          var t = blockText(b, s, cfg);
          if (b.kind === "new") hasNew = true;
          if (b.kind === "review") hasRev = true;
          var basis = subjectBasis(s);
          if (b.kind === "review") basis.push({ metric: "reviewSpacing", value: b.spacingDays, n: 1, from: "spacingFor(mastery, retention)" });
          blocks.push({
            kind: b.kind, subjectId: b.subjectId, subjectName: s ? s.name : b.subjectId,
            lessonTitle: b.lessonTitle || null, questions: b.questions, minutes: b.minutes,
            text: t.her, textForHim: t.him, basis: basis
          });
        });
        phase = hasNew && hasRev ? "mixed" : (hasNew ? "new" : (hasRev ? "review" : "mixed"));
        var ev = examWithin(N, day.dayNum + 1, 0);
        if (ev) note = "بكرة امتحان " + (byId[ev.subjectId] ? byId[ev.subjectId].name : ev.subjectId);
      }
      totals.questions += day.questions;
      totals.minutes += day.minutes;
      out.push({
        date: ymdOfDayNum(day.dayNum),
        dayName: arWeekday(day.dayNum),
        dateLabel: arShortDate(day.dayNum),
        phase: phase,
        isToday: i === 0,
        questions: day.questions,
        minutes: day.minutes,
        blocks: blocks,
        note: note
      });
    }
    totals.avgQuestionsPerActiveDay = totals.activeDays ? Math.round(totals.questions / totals.activeDays) : 0;
    return { days: out, totals: totals };
  }
  /* ------------------------------------------------------------------ *
   * التدريب: طول الجلسة، تدرّج الصعوبة، تباعد المراجعة
   * ------------------------------------------------------------------ */
  function buildTraining(N, subjects, cap, cfg) {
    var todayNum = N.todayNum;
    var spacing = [];
    subjects.forEach(function (s) {
      s.lessons.forEach(function (l) {
        if (!l.seen || !isNum(l.lastAt)) return;
        var sp = spacingFor(l.mastery, cfg);
        var lastDay = dayNumOf(l.lastAt, N.offMin);
        var nextDay = lastDay + sp;
        spacing.push({
          subjectId: s.id,
          subjectName: s.name,
          lessonId: l.id,
          lessonTitle: l.title,
          mastery: isNum(l.mastery) ? r2(l.mastery) : null,
          masteryN: l.n,
          spacingDays: sp,
          lastSeenDay: ymdOfDayNum(lastDay),
          nextReviewDay: ymdOfDayNum(nextDay),
          dueInDays: nextDay - todayNum,
          due: nextDay <= todayNum,
          basis: { metric: "mastery", value: isNum(l.mastery) ? r2(l.mastery) : null, n: l.n, from: "metrics.progress.lessons" }
        });
      });
    });
    spacing.sort(function (a, b) { return a.dueInDays - b.dueInDays || (a.lessonId < b.lessonId ? -1 : 1); });

    var masteredN = 0, knownN = 0;
    subjects.forEach(function (s) {
      s.lessons.forEach(function (l) {
        if (l.shown && isNum(l.mastery)) { knownN++; if (l.mastery >= 0.7) masteredN++; }
      });
    });
    var share = knownN ? masteredN / knownN : null;

    var level, dHer, dHim;
    if (share == null) {
      level = "unknown";
      dHer = "نبدأ من الأول بهدوء، ونشوف مستواك إيه.";
      dHim = "مفيش إتقان محسوب لدرس واحد — التدرّج هيتبني بعد أول جلسات.";
    } else if (share < 0.3) {
      level = "easy";
      dHer = "نبدأ بأسئلة سهلة، ولما تجاوبي صح ٥ مرات ورا بعض نزوّد شوية.";
      dHim = "إتقان منخفض (" + pct(share) + " من " + knownN + " درس) — البداية سهلة وتدرّج بعد ٥ صح متتالي.";
    } else if (share < 0.6) {
      level = "medium";
      dHer = "نبدأ بمستوى متوسط، والصعب بعد ما تسخّني.";
      dHim = "إتقان متوسط (" + pct(share) + " من " + knownN + " درس) — متوسط ثم مستوى الامتحان.";
    } else {
      level = "exam";
      dHer = "مستواك حلو، فهنجيب أسئلة زي الامتحان ومراجعة متباعدة.";
      dHim = "إتقان عالي (" + pct(share) + " من " + knownN + " درس) — مستوى الامتحان + مراجعة متباعدة.";
    }

    var dueToday = spacing.filter(function (x) { return x.due; });

    return {
      sessionMinutes: cap.sessionMinutes,
      sessionsPerDay: cap.sessionsPerDay,
      questionsPerSession: cap.questionsPerSession,
      minutesPerQuestion: cap.minutesPerQuestion,
      difficulty: { level: level, masteredShare: isNum(share) ? r2(share) : null, n: knownN, her: dHer, him: dHim },
      spacing: spacing,
      dueToday: dueToday,
      retentionAdjustDays: num(cfg._retentionAdjust, 0),
      her: cap.sessionMinutes ? "الجلسة حوالي " + minWord(cap.sessionMinutes) + "، وبعدها نوقف." : null,
      him: cap.sessionMinutes ? "طول الجلسة " + cap.sessionMinutes + " دقيقة (نقطة هبوط الدقة)" : "طول الجلسة غير محسوب لسه."
    };
  }

  /* ------------------------------------------------------------------ *
   * الممر لكل مادة + الحد الأدنى المجدي
   * ------------------------------------------------------------------ */
  function lessonYield(l) {
    var m = isNum(l.mastery) ? l.mastery : 0;
    var y = (isNum(l.weight) ? l.weight : 1) * (1 - clamp(m, 0, 1));
    if (l.seen) y *= 1.15; // إصلاح درس متشاف أرخص من درس من الأول
    return y;
  }

  function minimumViable(s, achievableLessons, qpl, cfg) {
    var all = s.lessons.slice();
    if (!all.length) return null;
    var named = all.filter(function (l) { return !l.unnamed; });
    var hasWeights = false;
    for (var i = 0; i < all.length; i++) if (isNum(all[i].weight) && all[i].weight !== 1) { hasWeights = true; break; }
    var pool = named.length ? named : all;
    var ranked = pool.slice().sort(function (a, b) {
      return lessonYield(b) - lessonYield(a) || a.order - b.order || (a.id < b.id ? -1 : 1);
    });
    var takeN = clamp(Math.round(achievableLessons), 0, ranked.length);
    var picked = ranked.slice(0, takeN);
    // مفيش وقت لدروس جديدة خالص: أحسن استغلال = مراجعة أضعف اللي شافته
    if (takeN === 0) {
      var seenWeak = pool.filter(function (l) { return l.seen; })
        .sort(function (a, b) {
          var am = isNum(a.mastery) ? a.mastery : 0.5, bm = isNum(b.mastery) ? b.mastery : 0.5;
          return am - bm || a.order - b.order;
        })
        .slice(0, 3);
      if (seenWeak.length) {
        return {
          lessons: seenWeak.map(function (l) { return { lessonId: l.id, title: l.title, weight: l.weight, seen: true, mastery: isNum(l.mastery) ? r2(l.mastery) : null, masteryN: l.n, yield: r2(lessonYield(l)) }; }),
          lessonsCount: 0,
          reviewOnly: true,
          shareOfMarks: null,
          yieldBasis: "review",
          unnamedLeft: s.lessonsRemaining,
          her: "مفيش وقت لدروس جديدة قبل الامتحان — راجعي " + seenWeak.slice(0, 2).map(function (l) { return "«" + l.title + "»"; }).join(" و") + " بس.",
          him: s.name + ": مفيش وقت كافي لدروس جديدة قبل الامتحان (" + s.lessonsRemaining + " درس فاضل و" + s.daysLeft + " يوم). أحسن استغلال: مراجعة أضعف الدروس اللي شافتها — " + seenWeak.map(function (l) { return l.title; }).join("، ") + "."
        };
      }
    }
    var totalW = 0, pickedW = 0;
    for (i = 0; i < pool.length; i++) totalW += isNum(pool[i].weight) ? pool[i].weight : 1;
    for (i = 0; i < picked.length; i++) pickedW += isNum(picked[i].weight) ? picked[i].weight : 1;
    var share = totalW > 0 ? pickedW / totalW : null;
    var unseenLeft = s.lessonsRemaining == null ? null : Math.max(0, s.lessonsRemaining - picked.filter(function (l) { return !l.seen; }).length);

    var her = picked.length
      ? "لو الوقت ضاق: " + picked.slice(0, 4).map(function (l) { return "«" + l.title + "»"; }).join("، ") + (picked.length > 4 ? " وكام درس كمان" : "") + "."
      : null;
    var him = "مش هتلحق تغطي " + s.name + " كله: فاضل " + (s.lessonsRemaining == null ? "؟" : lessonWord(s.lessonsRemaining)) +
      " و" + (s.daysLeft == null ? "؟" : nDaysWord(s.daysLeft)) + ". أقصى حاجة ممكنة بمعدلها " + lessonWord(achievableLessons) + ". أهم " + lessonWord(picked.length) + " فيهم " +
      (hasWeights ? pct(share) + " من الدرجات" : pct(share) + " من الدروس (مفيش أوزان درجات)") + ".";

    return {
      lessons: picked.map(function (l) { return { lessonId: l.id, title: l.title, weight: l.weight, seen: l.seen, mastery: isNum(l.mastery) ? r2(l.mastery) : null, masteryN: l.n, yield: r2(lessonYield(l)) }; }),
      lessonsCount: picked.length,
      shareOfMarks: isNum(share) ? r2(share) : null,
      yieldBasis: hasWeights ? "weights" : "count",
      unnamedLeft: unseenLeft,
      her: her,
      him: him
    };
  }

  function buildRunway(N, subjects, sim, cap, qpl, cfg) {
    var out = [];
    var maxWeight = 1;
    subjects.forEach(function (s) { if (s.weight > maxWeight) maxWeight = s.weight; });

    subjects.forEach(function (s) {
      var st = sim.state[s.id];
      var achievableLessons = st ? st.newLessons : 0;
      var achievablePerDay = (s.usableDays > 0) ? r2(achievableLessons / s.usableDays) : null;
      var feasible = null, shortfall = null;
      var simulated = !!(sim && sim.days && sim.days.length);
      if (simulated && s.daysLeft != null && s.lessonsRemaining != null && s.status !== "no-data") {
        feasible = achievableLessons >= s.lessonsRemaining;
        shortfall = Math.max(0, s.lessonsRemaining - achievableLessons);
      }
      var pr = priorityOf(s, N, maxWeight);
      var min = (feasible === false) ? minimumViable(s, achievableLessons, qpl, cfg) : null;

      var her = null, him = null;
      if (s.status === "no-data") {
        her = s.name + ": لسه مفيش بيانات — جلسة صغيرة ونعرف.";
        him = s.name + ": مفيش إجابات كفاية (" + s.answered + ") — الخطة جلسة قياس بس.";
      } else if (feasible === true) {
        her = s.name + ": " + (s.lessonsRemaining === 0 ? "غطيتي دروسها كلها." : "فاضل " + lessonWord(s.lessonsRemaining) + "، وممكن تخلصيهم قبل الامتحان.");
        him = s.name + ": فاضل " + lessonWord(s.lessonsRemaining) + " في " + nDaysWord(s.usableDays) + " قابل للشغل — ممكن بمعدل " + achievablePerDay + " درس/يوم (معدلها الحالي " + (s.herRate == null ? "؟" : s.herRate) + ").";
      } else if (feasible === false) {
        her = s.name + ": فاضل " + lessonWord(s.lessonsRemaining) + "، والوقت مش كفاية لكلهم — هنركز على أهمهم.";
        if (achievableLessons === 0) {
          him = s.name + ": مفيش وقت كافي لدروس جديدة قبل الامتحان. فاضل " + lessonWord(s.lessonsRemaining) + " و" + nDaysWord(s.daysLeft) + " — الخطة مراجعة لأضعف اللي شافته بس.";
        } else {
          him = s.name + ": مش هتلحق كل الدروس. فاضل " + lessonWord(s.lessonsRemaining) + " و" + nDaysWord(s.daysLeft) + "، وأقصى حاجة " + lessonWord(achievableLessons) + " (نقص " + lessonWord(shortfall) + ").";
        }
      } else if (!simulated) {
        her = s.name + ": محتاجة جلسة أولى عشان نعرف نخطط.";
        him = s.name + ": مفيش سعة مقاسة — الممر مش محسوب.";
      } else {
        her = s.name + ": محتاجة تاريخ امتحان عشان نظبط الخطة.";
        him = s.name + ": مفيش تاريخ امتحان — الممر مش محسوب.";
      }

      out.push({
        subjectId: s.id,
        name: s.name,
        status: s.status,
        examDate: s.examDate,
        daysLeft: s.daysLeft,
        usableDays: s.usableDays,
        lessonsTotal: s.lessonsTotal,
        lessonsSeen: s.lessonsSeen,
        lessonsRemaining: s.lessonsRemaining,
        coverage: isNum(s.coverage) ? r2(s.coverage) : null,
        coverageN: s.lessonsSeen,
        accuracy: isNum(s.accuracy) ? r2(s.accuracy) : null,
        accuracyN: s.accuracyN,
        mastery: isNum(s.mastery) ? r2(s.mastery) : null,
        masteryN: s.masteryN,
        readiness: isNum(s.readiness) ? r2(s.readiness) : null,
        herRate: s.herRate,
        requiredPerDay: s.requiredPerDay,
        achievablePerDay: achievablePerDay,
        achievableLessons: achievableLessons,
        feasible: feasible,
        shortfallLessons: shortfall,
        atRisk: s.atRisk,
        priority: pr.score,
        priorityParts: pr.parts,
        plannedQuestions: st ? st.questions : 0,
        minimum: min,
        her: her,
        him: him
      });
    });
    out.sort(function (a, b) { return (b.priority || 0) - (a.priority || 0) || (a.subjectId < b.subjectId ? -1 : 1); });
    return out;
  }

  /* ------------------------------------------------------------------ *
   * إعادة التوزيع: إيه اللي اتحرك وليه، وإيه اللي اتشال
   * ------------------------------------------------------------------ */
  function diffPlans(previous, today, runway) {
    if (!previous || !previous.today) return null;
    var prevQ = {}, nowQ = {}, names = {};
    arr(previous.today.blocks).forEach(function (b) {
      prevQ[b.subjectId] = (prevQ[b.subjectId] || 0) + (b.questions || 0);
      names[b.subjectId] = b.subjectName;
    });
    arr(today.blocks).forEach(function (b) {
      nowQ[b.subjectId] = (nowQ[b.subjectId] || 0) + (b.questions || 0);
      names[b.subjectId] = b.subjectName;
    });
    var movedUp = [], movedDown = [], dropped = [], added = [];
    var ids = {};
    Object.keys(prevQ).forEach(function (k) { ids[k] = 1; });
    Object.keys(nowQ).forEach(function (k) { ids[k] = 1; });
    Object.keys(ids).sort().forEach(function (id) {
      var a = prevQ[id] || 0, b = nowQ[id] || 0;
      var rec = { subjectId: id, name: names[id] || id, before: a, now: b };
      if (b > a) (a === 0 ? added : movedUp).push(rec);
      else if (b < a) (a > 0 && b === 0 ? dropped : movedDown).push(rec);
    });

    var reasons = [];
    if (previous.today && previous.today.date && today.date) {
      var gap = dayNumFromYmd(today.date) - dayNumFromYmd(previous.today.date);
      if (gap > 0) reasons.push("عدّى " + gap + " يوم من الخطة القديمة");
    }
    var shrunk = [];
    arr(runway).forEach(function (r) {
      var old = null;
      arr(previous.subjects).forEach(function (p) { if (p.subjectId === r.subjectId) old = p; });
      if (old && old.daysLeft != null && r.daysLeft != null && r.daysLeft < old.daysLeft) {
        shrunk.push(r.name + ": فاضل " + r.daysLeft + " يوم بدل " + old.daysLeft);
      }
      if (old && old.feasible !== false && r.feasible === false) {
        shrunk.push(r.name + ": بقت مش قابلة للتغطية كاملة (نقص " + r.shortfallLessons + " درس)");
      }
    });
    if (shrunk.length) reasons = reasons.concat(shrunk);

    var her = null;
    if (dropped.length) her = "الخطة اتغيّرت شوية: شيلنا " + dropped.map(function (d) { return d.name; }).join(" و") + " النهاردة.";
    else if (movedUp.length) her = "الخطة اتظبطت: " + movedUp[0].name + " بقت أطول شوية النهاردة.";

    return {
      movedUp: movedUp,
      movedDown: movedDown,
      dropped: dropped,
      added: added,
      reasons: reasons,
      her: her,
      him: (dropped.length || movedUp.length || movedDown.length)
        ? "إعادة توزيع: " + (dropped.length ? "اتشال " + dropped.map(function (d) { return d.name + " (" + qWord(d.before) + ")"; }).join("، ") + ". " : "") +
          (movedUp.length ? "زاد " + movedUp.map(function (d) { return d.name + " بمقدار " + qWord(d.now - d.before); }).join("، ") + ". " : "") +
          (movedDown.length ? "قل " + movedDown.map(function (d) { return d.name + " بمقدار " + qWord(d.before - d.now); }).join("، ") + ". " : "") +
          (reasons.length ? "السبب: " + reasons.join("؛ ") + "." : "")
        : "مفيش تغيير في توزيع النهاردة."
    };
  }

  /* ------------------------------------------------------------------ *
   * اللي المحرّك محتاجه + الافتراضات المعلنة
   * ------------------------------------------------------------------ */
  function buildNeeds(N, subjects, cap) {
    var needs = [];
    var assumptions = [];

    if (!cap.measured) {
      needs.push({
        what: "سعة حقيقية",
        why: "مفيش جلسات كفاية مقاسة (start/end/abandoned) عشان نعرف هي بتخلص كام سؤال في كام دقيقة",
        field: "sessions[] فيها start و end و abandoned"
      });
    }
    if (cap.assumed && cap.assumed.minutesPerQuestion) {
      assumptions.push({ what: "دقايق السؤال", value: cap.minutesPerQuestion, why: "مفيش توقيت مسجَّل — استخدمنا " + Math.round(cap.minutesPerQuestion * 60) + " ثانية كافتراض معلن" });
    }
    var noList = subjects.filter(function (s) { return !s.lessons || !s.lessons.length; });
    if (noList.length) {
      needs.push({
        what: "قايمة دروس كل مادة",
        why: "من غيرها الخطة بتقول «الدرس الجاي» وما تقدرش تسمّي الدرس ولا تحسب الحد الأدنى المجدي بالاسم",
        field: "subjects[].lessons[] (OUTLINE)"
      });
    }
    var noData = subjects.filter(function (s) { return s.status === "no-data"; });
    if (noData.length) {
      needs.push({
        what: "أول بيانات في " + noData.map(function (s) { return s.name; }).join("، "),
        why: "مفيش إجابات كفاية في المواد دي، فخطتها جلسة قياس صغيرة مش خطة",
        field: "answers[] في المادة"
      });
    }
    var noExam = subjects.filter(function (s) { return s.daysLeft == null; });
    if (noExam.length) {
      needs.push({
        what: "تاريخ امتحان " + noExam.map(function (s) { return s.name; }).join("، "),
        why: "من غير تاريخ مفيش ممر ولا أولوية زمنية",
        field: "exams[]"
      });
    }
    var ret = (N.report.metrics && N.report.metrics.progress && N.report.metrics.progress.retention) || {};
    if (!ret.day7 || !ret.day7.shown) {
      needs.push({
        what: "احتفاظ بعد ٧ أيام",
        why: "مفيش أسئلة اتسألت تاني بعد أسبوع، فتباعد المراجعة مبني على الإتقان لوحده",
        field: "answers[] فيها questionId مكرر بعد أيام"
      });
    }
    if (!N.exams.length) {
      needs.push({ what: "تواريخ الامتحانات", why: "المحرّك مش هيقدر يرتب أولوية ولا يحكم على الجدوى", field: "exams[]" });
    }
    return { needs: needs, assumptions: assumptions };
  }

  /* ------------------------------------------------------------------ *
   * plan()
   * ------------------------------------------------------------------ */
  function run(input) {
    var N = normInput(input);
    N.cfg._retentionAdjust = retentionAdjust(N.report, N.cfg);
    var cap = deriveCapacity(N);
    var meta = subjectMeta(N);
    var built = buildSubjects(N, meta, cap);
    var subjects = built.subjects;
    var qpl = built.questionsPerLesson;
    var sim = null;
    if (subjects.length && cap.measured) sim = simulate(N, subjects, cap, qpl, N.cfg);
    return { N: N, cap: cap, subjects: subjects, qpl: qpl, sim: sim, built: built };
  }

  function plan(input) {
    var R = run(input);
    var N = R.N, cap = R.cap, subjects = R.subjects, qpl = R.qpl, sim = R.sim;
    var cfg = N.cfg;

    var emptyWeek = { days: [], totals: { questions: 0, minutes: 0, activeDays: 0, restDays: 0, avgQuestionsPerActiveDay: 0 } };
    var nd = buildNeeds(N, subjects, cap);

    if (!subjects.length) {
      return {
        version: VERSION,
        generatedAt: new Date(N.nowMs).toISOString(),
        date: ymdOfDayNum(N.todayNum),
        status: "needs-data",
        capacity: cap,
        today: null,
        week: emptyWeek,
        subjects: [],
        training: null,
        changes: null,
        needs: [{ what: "مواد", why: "مفيش مواد ولا امتحانات في المدخلات", field: "subjects / exams" }].concat(nd.needs),
        assumptions: nd.assumptions,
        summary: { her: "محتاجة نعرف موادك وامتحاناتك الأول.", him: "مفيش مواد في المدخلات." }
      };
    }

    if (!cap.measured) {
      return {
        version: VERSION,
        generatedAt: new Date(N.nowMs).toISOString(),
        date: ymdOfDayNum(N.todayNum),
        status: "needs-data",
        capacity: cap,
        today: {
          date: ymdOfDayNum(N.todayNum), dayName: arWeekday(N.todayNum), phase: "needs-data",
          blocks: [], totalQuestions: 0, totalMinutes: 0, when: null, stop: null, lightDay: false,
          her: "محتاجة أعرف إيقاعك الأول: اعملي جلسة واحدة عادية، وبعدها هحطلك خطة على مقاسك.",
          him: "مفيش سعة مقاسة (جلسات/أسئلة/دقايق). الخطة مش هتتولد من رقم مخترع.",
          basis: []
        },
        week: emptyWeek,
        subjects: buildRunway(N, subjects, { state: {}, days: [] }, cap, qpl, cfg),
        training: buildTraining(N, subjects, cap, cfg),
        changes: null,
        needs: nd.needs,
        assumptions: nd.assumptions,
        summary: { her: "محتاجة جلسة واحدة الأول.", him: "الخطة موقوفة لحد ما توجد سعة مقاسة." }
      };
    }

    var today = buildToday(N, subjects, sim, cap, qpl, cfg);
    var week = buildWeek(N, subjects, sim, cap, cfg, today);
    var runway = buildRunway(N, subjects, sim, cap, qpl, cfg);
    var training = buildTraining(N, subjects, cap, cfg);
    var changes = N.previous ? diffPlans(N.previous, today, runway) : null;

    // status بيتكلم عن البيانات مش عن الجدوى: الجدوى بتتقال في subjects[].feasible
    var status = "ok";
    if (subjects.some(function (s) { return s.status === "no-data" || s.status === "no-lessons"; })) status = "partial";
    if (subjects.some(function (s) { return !s.lessons || !s.lessons.length; })) status = "partial";

    var short = runway.filter(function (r) { return r.feasible === false; });
    var her = today.her;
    var him = today.him;
    if (short.length) {
      him += " مادة مش هتلحق كامل: " + short.map(function (r) { return r.name + " (نقص " + lessonWord(r.shortfallLessons) + ")"; }).join("، ") + ".";
    }

    return {
      version: VERSION,
      generatedAt: new Date(N.nowMs).toISOString(),
      date: ymdOfDayNum(N.todayNum),
      status: status,
      capacity: cap,
      today: today,
      week: week,
      subjects: runway,
      training: training,
      changes: changes,
      infeasible: runway.filter(function (r) { return r.feasible === false; }).map(function (r) { return r.subjectId; }),
      needs: nd.needs,
      assumptions: nd.assumptions,
      restPattern: sim.rests,
      summary: { her: her, him: him }
    };
  }

  function rebalance(previousPlan, input) {
    var inp = {};
    for (var k in (input || {})) if (input.hasOwnProperty(k)) inp[k] = input[k];
    inp.previous = previousPlan;
    var p = plan(inp);
    return { plan: p, changes: p.changes };
  }

  return {
    VERSION: VERSION,
    CONFIG: CONFIG,
    CONTRACT: CONTRACT,
    plan: plan,
    rebalance: rebalance,
    _run: run,
    _internals: {
      normInput: normInput,
      deriveCapacity: deriveCapacity,
      simulate: simulate,
      allocateDay: allocateDay,
      spacingFor: spacingFor,
      dayScore: dayScore
    }
  };
}));
