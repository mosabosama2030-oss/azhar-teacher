/* analytics-advice.js — التقييم والتوصيات لتطبيق «معلمة الأزهر».
 *
 * نقي: دوال خالصة، بلا اعتماديات، بلا DOM، بلا تخزين، حتمي (نفس المدخل = نفس المخرج).
 * مدخل: سجل الإجابات + (اختياري) مؤشرات data-analytics.js + جدول الامتحانات + المواد.
 * مخرج: JSON فيه 4 تقييمات + تقييم لكل مادة + خطة مذاكرة + تحذيرات.
 *
 * قاعدة صارمة: مفيش رقم ولا نصيحة إلا ومسنودة بأرقام من السجل.
 * أي تقييم مش عنده الحد الأدنى من البيانات بيرجع word="محتاج بيانات أكتر" و score=null،
 * ومعاه needs[] بيقول ناقص إيه بالظبط.
 *
 * API:
 *   AzhariAdvice.advise(input, options) -> advice
 *   AzhariAdvice.VERSION, AzhariAdvice.RULES
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.AzhariAdvice = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VERSION = "1.0.0";

  /* ==================== العتبات والأوزان (ثابتة ومعلنة) ==================== */
  var RULES = {
    version: VERSION,

    /* الحد الأدنى من البيانات لكل تقييم. تحت كده: «محتاج بيانات أكتر». */
    min: {
      subjectAnswers: 8,          // تقييم مادة واحدة
      overallAnswers: 15,         // التقييم الشامل
      behaviorAnswers: 20,        // تقييم السلوك
      behaviorActiveDays: 3,      // أيام فيها مذاكرة
      behaviorSessions: 2,        // جلسات معروفة
      attentionAnswers: 20,       // تقييم الانتباه
      attentionTimed: 15,         // إجابات ليها زمن
      attentionSessions: 2,       // جلسات فيها 6 إجابات على الأقل
      attentionSessionAnswers: 6, // أقل عدد إجابات في الجلسة نحسب بيها آخر الجلسة
      attentionDays: 5,           // أيام نشاط (للإيقاع)
      comprehensionAnswers: 25,   // تقييم الاستيعاب
      comprehensionLessons: 10,   // دروس اتلمست
      comprehensionPairs: 3,      // دروس فيها مقارنة أول محاولة/بعد الشرح
      retentionRepeats: 3         // أسئلة اتكررت بعد يوم أو أكتر
    },

    /* أوزان التقييمات المركّبة. كل وزن مكتوب هنا وبيطلع في المخرج. */
    weights: {
      subject: { accuracy: 0.60, coverage: 0.25, retention: 0.15 },
      overall: { subjects: 0.55, coverage: 0.25, breadth: 0.20 },
      behavior: { regularity: 0.35, streak: 0.20, sessionLength: 0.20, adherence: 0.15, abandonment: 0.10 },
      attention: { endDrop: 0.30, guessing: 0.25, speedVariance: 0.25, skipped: 0.10, rhythm: 0.10 },
      comprehension: { firstVsRepeat: 0.35, retention: 0.25, lift: 0.20, coverage: 0.10, essay: 0.10 },
      plan: { exam: 0.45, weakness: 0.35, coverage: 0.20 }
    },

    /* حدود مساعدة (زيادة على الحدود الدنيا). */
    cutoffs: {
      fastSecs: 3,            // إجابة أسرع من 3 ثواني = مرشحة للتخمين
      slowSecs: 120,          // إجابة أطول من دقيقتين
      guessAccuracy: 0.5,     // لو دقة الإجابات السريعة أقل من 50٪ تبقى تخمين
      sessionGapMin: 30,      // فجوة 30 دقيقة بتقسم الجلسة لو مفيش sessionId
      cvGood: 0.5,            // معامل تفاوت زمن الإجابة: لحد 0.5 منتظم
      cvBad: 1.5,
      dropSignificant: 0.15,  // فرق دقة أول/آخر الجلسة اللي يتحسب
      warnDays: 7,            // تحذير امتحان قريب
      warnCoverage: 0.5,      // وتحته تغطية قليلة
      streakTarget: 7,        // هدف الأيام المتتالية
      planItems: 6,           // عدد بنود الخطة
      planToday: 3,           // أول كام بند للنهاردة
      strongMastery: 0.8
    },

    /* سلّم الدرجة (0–5) → كلمة واحدة. */
    words: [
      { max: 1.5, word: "ضعيف" },
      { max: 2.5, word: "مقبول" },
      { max: 3.5, word: "جيد" },
      { max: 4.5, word: "قوي" },
      { max: 5.01, word: "متقن" }
    ],

    /* قرب الامتحان → درجة إلحاح 0–1 (خطوة ثابتة، مكتوبة). */
    urgency: [
      { maxDays: 2, value: 1.00 },
      { maxDays: 4, value: 0.80 },
      { maxDays: 7, value: 0.60 },
      { maxDays: 10, value: 0.40 },
      { maxDays: 14, value: 0.25 },
      { maxDays: 9999, value: 0.10 }
    ],

    /* مادة بلا بيانات كفاية: وزن الضعف ثابت (مفيش دقة نبنى عليها، وفيه فجوة بيانات). */
    noDataWeakness: 0.70,

    wordInsufficient: "محتاج بيانات أكتر"
  };

  /* ==================== أدوات ==================== */
  var DAY = 86400000;
  var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

  function num(v) {
    if (v === null || v === undefined || v === "") return null;
    var n = typeof v === "number" ? v : parseFloat(String(v).replace(/[^\d.\-]/g, ""));
    return isFinite(n) ? n : null;
  }
  function ms(v) {
    if (v == null) return null;
    if (typeof v === "number") return v > 1e11 ? v : (v > 1e9 ? v * 1000 : v);
    var t = Date.parse(v);
    return isNaN(t) ? null : t;
  }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; }
  function mean(a) { return a.length ? sum(a) / a.length : null; }
  function median(a) {
    if (!a.length) return null;
    var b = a.slice().sort(function (x, y) { return x - y; }), m = b.length >> 1;
    return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
  }
  function sd(a) {
    if (a.length < 2) return null;
    var m = mean(a), s = 0;
    for (var i = 0; i < a.length; i++) s += (a[i] - m) * (a[i] - m);
    return Math.sqrt(s / (a.length - 1));
  }
  function cv(a) {
    var m = mean(a), s = sd(a);
    if (m == null || !m || s == null) return null;
    return s / m;
  }
  function r1(x) { return x == null ? null : Math.round(x * 10) / 10; }
  function r2(x) { return x == null ? null : Math.round(x * 100) / 100; }
  function pctText(x) { return x == null ? "؟" : Math.round(x * 100) + "٪"; }
  function dayKey(t) {
    var d = new Date(t);
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }
  function pad2(n) { return n < 10 ? "0" + n : "" + n; }
  function dayStart(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function dateOnly(s) { return String(s == null ? "" : s).slice(0, 10); }
  function parseDay(s) {
    var p = dateOnly(s).split("-");
    if (p.length !== 3) return null;
    var t = new Date(+p[0], +p[1] - 1, +p[2]);
    return isNaN(t.getTime()) ? null : t.getTime();
  }
  /* عربي سليم للعد: 1 و2 مفرد، 3–10 جمع، 11+ مفرد. */
  function arCount(n, one, few, many) {
    n = Math.abs(Math.round(n));
    if (n === 1 || n === 2) return one;
    if (n >= 3 && n <= 10) return few;
    return many == null ? one : many;
  }
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return AR_DIGITS.charAt(+d); }); }
  function wordFor(score) {
    if (score == null) return RULES.wordInsufficient;
    for (var i = 0; i < RULES.words.length; i++) if (score < RULES.words[i].max) return RULES.words[i].word;
    return RULES.words[RULES.words.length - 1].word;
  }

  /* متوسط مرجّح بيتجاهل المكوّنات الغايبة، ويرجّع كمان الأوزان اللي استُخدمت فعلاً. */
  function weighted(parts, weights) {
    var used = [], total = 0, acc = 0;
    Object.keys(weights).forEach(function (k) {
      var p = parts[k];
      if (!p || p.quality == null) return;
      used.push({ key: k, weight: weights[k], quality: r2(p.quality) });
      acc += weights[k] * p.quality;
      total += weights[k];
    });
    if (!total) return { quality: null, used: used, weightUsed: 0 };
    return { quality: acc / total, used: used, weightUsed: r2(total) };
  }

  /* ==================== تطبيع السجل ==================== */
  function normAnswer(a, i) {
    if (!a || typeof a !== "object") return null;
    var at = ms(a.at != null ? a.at : (a.timestamp != null ? a.timestamp : a.ts));
    if (at == null) return null;
    var secs = num(a.secs != null ? a.secs : a.seconds);
    var millis = num(a.ms);
    if (millis == null && secs != null) millis = secs * 1000;
    if (millis != null && millis <= 0) millis = null;
    var after = a.afterExplanation === true || a.afterExplain === true;
    var attemptNo = num(a.attemptNo);
    var first = a.firstAttempt != null ? !!a.firstAttempt : (attemptNo != null ? attemptNo <= 1 : !after);
    var lessonId = a.lessonId != null ? String(a.lessonId)
      : (a.lesson != null ? String(a.lesson)
        : (a.quizId != null ? String(a.quizId) : (a.code ? String(a.code).split(":")[0] : null)));
    if (lessonId != null) lessonId = lessonId.replace(/[\u0660-\u0669]/g, function (d) { return String(AR_DIGITS.indexOf(d)); });
    return {
      at: at,
      day: dayKey(at),
      subjectId: a.subjectId != null ? String(a.subjectId) : (a.subject != null ? String(a.subject) : null),
      lessonId: lessonId,
      code: a.code != null ? String(a.code) : (a.questionId != null ? String(a.questionId) : "q" + i),
      correct: a.correct === true || a.correct === 1 || a.ok === true || a.right === true,
      firstAttempt: first,
      afterExplanation: after,
      essay: a.type === "essay" || a.mode === "essay",
      mark: num(a.mark),
      total: num(a.total),
      ms: millis,
      secs: millis == null ? null : Math.round(millis / 1000),
      mode: a.mode != null ? String(a.mode) : null,
      sessionId: a.sessionId != null ? String(a.sessionId) : null
    };
  }

  /* الجلسات: من input.sessions لو موجودة، وإلا بتتجمّع من sessionId، وإلا من فجوة 30 دقيقة. */
  function buildSessions(answers, rawSessions) {
    var out = [], i;
    if (rawSessions && rawSessions.length) {
      for (i = 0; i < rawSessions.length; i++) {
        var s = rawSessions[i] || {};
        var start = ms(s.start != null ? s.start : (s.startedAt != null ? s.startedAt : s.at));
        if (start == null) continue;
        out.push({
          id: s.id != null ? String(s.id) : "s" + i,
          start: start,
          end: ms(s.end != null ? s.end : (s.endedAt != null ? s.endedAt : s.finishedAt)),
          abandoned: s.abandoned === true || s.completed === false ? true : (s.abandoned === false || s.completed === true ? false : null),
          planned: num(s.questionsPlanned),
          source: "log"
        });
      }
      out.sort(function (x, y) { return x.start - y.start; });
      if (out.length) return { sessions: out, synthetic: false };
    }
    var byId = {}, keys = [];
    answers.forEach(function (a) {
      if (!a.sessionId) return;
      if (!byId[a.sessionId]) { byId[a.sessionId] = { id: a.sessionId, start: a.at, end: a.at, n: 0, abandoned: null, planned: null, source: "sessionId" }; keys.push(a.sessionId); }
      var g = byId[a.sessionId];
      g.start = Math.min(g.start, a.at); g.end = Math.max(g.end, a.at); g.n++;
    });
    if (keys.length) {
      out = keys.map(function (k) { return byId[k]; }).sort(function (x, y) { return x.start - y.start; });
      return { sessions: out, synthetic: true };
    }
    /* آخر حل: فجوة 30 دقيقة بين الإجابات. */
    var cur = null;
    answers.forEach(function (a) {
      if (!cur || (a.at - cur.end) > RULES.cutoffs.sessionGapMin * 60000) {
        cur = { id: "gap" + (out.length + 1), start: a.at, end: a.at, n: 0, abandoned: null, planned: null, source: "gap" };
        out.push(cur);
      }
      cur.end = a.at; cur.n++;
    });
    return { sessions: out, synthetic: true };
  }

  /* ==================== إشارات محسوبة من السجل ==================== */
  function buildSignals(input, options) {
    var opt = options || {};
    var raw = (input && (input.answers || input.log)) || [];
    var answers = [];
    for (var i = 0; i < raw.length; i++) {
      var a = normAnswer(raw[i], i);
      if (a && a.subjectId) answers.push(a);
    }
    answers.sort(function (x, y) { return x.at - y.at || (x.code < y.code ? -1 : (x.code > y.code ? 1 : 0)); });

    var now = ms(opt.now != null ? opt.now : (input && input.now));
    if (now == null) now = answers.length ? answers[answers.length - 1].at : Date.now();
    var todayStart = dayStart(now);

    var sess = buildSessions(answers, (input && input.sessions) || []);
    var sessions = sess.sessions;
    /* إجابات جوه كل جلسة */
    var bySession = {};
    answers.forEach(function (a) {
      if (!a.sessionId) return;
      (bySession[a.sessionId] = bySession[a.sessionId] || []).push(a);
    });
    sessions.forEach(function (s) { s.answers = bySession[s.id] || []; });

    /* مواد */
    var subjects = [];
    var seen = {};
    ((input && input.subjects) || []).forEach(function (s) {
      var id = String(s.id != null ? s.id : s.subjectId);
      if (seen[id]) return;
      seen[id] = 1;
      subjects.push({
        id: id,
        name: s.name || s.title || id,
        lessonsTotal: num(s.lessonsTotal),
        weight: num(s.weight),
        optional: !!s.optional
      });
    });
    answers.forEach(function (a) {
      if (seen[a.subjectId]) return;
      seen[a.subjectId] = 1;
      subjects.push({ id: a.subjectId, name: a.subjectId, lessonsTotal: null, weight: null, optional: false });
    });

    /* جدول الامتحانات: أقرب تاريخ لكل مادة */
    var examTable = (input && (input.exams || input.examDates)) || [];
    var exams = {};
    if (Array.isArray(examTable)) {
      examTable.forEach(function (e) {
        if (!e || e.subjectId == null) return;
        var d = dateOnly(e.date);
        if (!d) return;
        var sid = String(e.subjectId);
        if (!exams[sid] || d < exams[sid].date) {
          exams[sid] = { subjectId: sid, date: d, title: e.title || null, start: e.start || null, optional: !!e.optional };
        }
      });
    } else {
      Object.keys(examTable).forEach(function (k) {
        var d = dateOnly(examTable[k]);
        if (d) exams[k] = { subjectId: k, date: d, title: null, start: null, optional: false };
      });
    }

    /* أيام النشاط */
    var byDay = {};
    answers.forEach(function (a) { (byDay[a.day] = byDay[a.day] || []).push(a); });
    var days = Object.keys(byDay).sort();

    return {
      answers: answers, sessions: sessions, sessionsSynthetic: sess.synthetic,
      subjects: subjects, exams: exams, byDay: byDay, days: days,
      now: now, todayStart: todayStart,
      windowDays: answers.length ? Math.round((todayStart - dayStart(answers[0].at)) / DAY) + 1 : 0,
      plan: (input && input.plan) || null
    };
  }

  /* ==================== مساعدات إحصائية على السجل ==================== */
  function acc(arr) {
    var n = arr.length, ok = 0;
    for (var i = 0; i < n; i++) if (arr[i].correct) ok++;
    return { n: n, ok: ok, value: n ? ok / n : null };
  }
  function groupBy(arr, fn) {
    var map = {}, keys = [];
    arr.forEach(function (x) {
      var k = fn(x);
      if (!map[k]) { map[k] = []; keys.push(k); }
      map[k].push(x);
    });
    return { map: map, keys: keys };
  }
  function currentStreak(days, todayStart) {
    var set = {};
    days.forEach(function (d) { set[d] = 1; });
    var streak = 0, t = todayStart;
    /* لو النهاردة مفيهاش مذاكرة، نبدأ من إمبارح */
    if (!set[dayKey(t)]) t -= DAY;
    while (set[dayKey(t)]) { streak++; t -= DAY; }
    return streak;
  }
  function longestStreak(days) {
    var best = 0, cur = 0, prev = null;
    days.forEach(function (d) {
      var t = parseDay(d);
      if (t == null) return;
      cur = (prev != null && Math.round((t - prev) / DAY) === 1) ? cur + 1 : 1;
      prev = t;
      if (cur > best) best = cur;
    });
    return best;
  }
  function activeInLastDays(S, n) {
    var from = S.todayStart - (n - 1) * DAY, out = 0;
    S.days.forEach(function (d) { var t = parseDay(d); if (t != null && t >= from && t <= S.todayStart) out++; });
    return out;
  }
  function daysToExam(S, sid) {
    var e = S.exams[sid];
    if (!e) return null;
    var t = parseDay(e.date);
    if (t == null) return null;
    return Math.round((t - S.todayStart) / DAY);
  }
  function urgencyFor(days) {
    if (days == null) return 0;
    if (days < 0) return 0; /* امتحان فات */
    for (var i = 0; i < RULES.urgency.length; i++) if (days <= RULES.urgency[i].maxDays) return RULES.urgency[i].value;
    return 0.1;
  }
  function qualityByCv(c) {
    if (c == null) return null;
    if (c <= RULES.cutoffs.cvGood) return 1;
    if (c <= 1) return 0.7;
    if (c <= RULES.cutoffs.cvBad) return 0.4;
    return 0.15;
  }

  /* ==================== احتفاظ: نفس السؤال بعد يوم أو أكتر ==================== */
  function retentionStats(answers) {
    var byCode = groupBy(answers, function (a) { return a.subjectId + "|" + a.code; });
    var overall = { n: 0, ok: 0 }, bySubject = {};
    byCode.keys.forEach(function (k) {
      var seq = byCode.map[k], sid = seq[0].subjectId;
      if (!bySubject[sid]) bySubject[sid] = { n: 0, ok: 0 };
      for (var i = 0; i < seq.length; i++) {
        if (!seq[i].correct) continue;
        for (var j = i + 1; j < seq.length; j++) {
          var gap = (seq[j].at - seq[i].at) / DAY;
          if (gap < 1) continue;
          overall.n++; bySubject[sid].n++;
          if (seq[j].correct) { overall.ok++; bySubject[sid].ok++; }
          break;
        }
      }
    });
    return { overall: overall, bySubject: bySubject };
  }

  /* ==================== تقييم مادة ==================== */
  function rateSubject(S, subj, ret) {
    var w = RULES.weights.subject;
    var min = RULES.min.subjectAnswers;
    var arr = S.answers.filter(function (a) { return a.subjectId === subj.id; });
    var a = acc(arr);
    var lessonsSeen = groupBy(arr, function (x) { return x.lessonId; }).keys.length;
    var coverage = subj.lessonsTotal ? clamp(lessonsSeen / subj.lessonsTotal, 0, 1) : null;
    var r = ret.bySubject[subj.id] || { n: 0, ok: 0 };
    var retention = r.n >= RULES.min.retentionRepeats ? r.ok / r.n : null;
    var dte = daysToExam(S, subj.id);

    var numbers = {
      answers: a.n, correct: a.ok, accuracy: r2(a.value),
      lessonsSeen: lessonsSeen, lessonsTotal: subj.lessonsTotal, coverage: r2(coverage),
      retentionN: r.n, retentionOk: r.ok, retention: r2(retention),
      daysToExam: dte, examDate: S.exams[subj.id] ? S.exams[subj.id].date : null
    };

    if (a.n < min) {
      return {
        subjectId: subj.id, name: subj.name, available: false, score: null,
        word: RULES.wordInsufficient,
        reason: "فيه " + a.n + " إجابة بس على المادة (الحد الأدنى " + min + ")، والتغطية " +
          (coverage == null ? "غير معروفة (عدد الدروس مش متحدد)" : pctText(coverage) + " (" + lessonsSeen + " من " + subj.lessonsTotal + " " + arCount(subj.lessonsTotal, "درس", "دروس", "درس") + ")") +
          ". مش هنقدّر مستوى من غير بيانات كفاية.",
        raise: "جاوبي " + (min - a.n) + " سؤال كمان على «" + subj.name + "» (المطلوب " + min + " على الأقل) عشان يبقى فيه تقييم.",
        numbers: numbers, components: [], needs: ["answers>=" + min]
      };
    }

    var parts = {
      accuracy: { quality: a.value, numbers: { n: a.n, ok: a.ok, accuracy: r2(a.value) } },
      coverage: coverage == null ? null : { quality: coverage, numbers: { lessonsSeen: lessonsSeen, lessonsTotal: subj.lessonsTotal, coverage: r2(coverage) } },
      retention: retention == null ? null : { quality: retention, numbers: { n: r.n, ok: r.ok, retention: r2(retention) } }
    };
    var agg = weighted(parts, w);
    var score = r1(5 * agg.quality);

    var reasonBits = ["نسبة الصح " + pctText(a.value) + " (" + a.ok + " من " + a.n + " إجابة)"];
    if (coverage != null) reasonBits.push("تغطية المنهج " + pctText(coverage) + " (" + lessonsSeen + " من " + subj.lessonsTotal + " " + arCount(subj.lessonsTotal, "درس", "دروس", "درس") + ")");
    else reasonBits.push("التغطية غير معروفة (عدد دروس المادة مش متحدد)");
    if (retention != null) reasonBits.push("احتفاظ بعد يوم أو أكتر " + pctText(retention) + " (" + r.ok + " من " + r.n + ")");
    var reason = reasonBits.join(" + ") + " → الدرجة " + score + "/5 بأوزان صح " +
      Math.round(w.accuracy * 100) + "٪ / تغطية " + Math.round(w.coverage * 100) + "٪ / احتفاظ " + Math.round(w.retention * 100) + "٪" +
      (agg.weightUsed < 1 ? " (اتوزّعت على " + Math.round(agg.weightUsed * 100) + "٪ من الأوزان المتاحة)" : "") + ".";

    /* إيه اللي يرفع الدرجة: أضعف مكوّن متاح، برقم هدف. */
    var weakest = null;
    agg.used.forEach(function (u) {
      if (!weakest || u.quality < weakest.quality) weakest = u;
    });
    var raise;
    if (weakest && weakest.key === "accuracy") {
      var needOk = Math.min(a.n, Math.ceil((a.value + 0.1) * a.n));
      raise = "ارفعي نسبة الصح 10 نقاط: من " + a.ok + " صح لـ " + needOk + " صح من نفس الـ " + a.n + " إجابة (يعني " + (needOk - a.ok) + " إجابة صح زيادة).";
    } else if (weakest && weakest.key === "coverage") {
      var needLessons = Math.min(subj.lessonsTotal, Math.ceil((coverage + 0.15) * subj.lessonsTotal));
      raise = "اوصلي التغطية لـ " + pctText((coverage + 0.15)) + ": " + needLessons + " درس من " + subj.lessonsTotal + " بدل " + lessonsSeen + " (" + (needLessons - lessonsSeen) + " درس كمان).";
    } else if (weakest && weakest.key === "retention") {
      raise = "راجعي الأسئلة اللي غلطتيها بعد يوم: " + (r.n - r.ok) + " من " + r.n + " رجعت غلط، والهدف ترجعي " + Math.ceil(r.n / 2) + " صح على الأقل.";
    } else {
      raise = "البيانات كفاية والمادة مستقرة؛ كمّلي أسئلة جديدة عشان التغطية تزيد عن " + pctText(coverage) + ".";
    }

    return {
      subjectId: subj.id, name: subj.name, available: true, score: score, word: wordFor(score),
      reason: reason, raise: raise, numbers: numbers, components: agg.used, needs: []
    };
  }

  /* ==================== 1) التقييم الشامل ==================== */
  function rateOverall(S, subjectRatings, ret) {
    var w = RULES.weights.overall;
    var total = S.answers.length;
    var min = RULES.min.overallAnswers;
    var a = acc(S.answers);
    var rated = subjectRatings.filter(function (r) { return r.available; });
    var lessonsSeen = groupBy(S.answers, function (x) { return x.subjectId + "|" + x.lessonId; }).keys.length;
    var lessonsPlanned = sum(S.subjects.map(function (s) { return s.lessonsTotal || 0; }));
    var coverage = lessonsPlanned ? clamp(lessonsSeen / lessonsPlanned, 0, 1) : null;
    var breadth = S.subjects.length ? rated.length / S.subjects.length : null;

    var numbers = {
      answers: total, correct: a.ok, accuracy: r2(a.value),
      subjectsRated: rated.length, subjectsTotal: S.subjects.length, breadth: r2(breadth),
      lessonsSeen: lessonsSeen, lessonsPlanned: lessonsPlanned || null, coverage: r2(coverage),
      activeDays: S.days.length, windowDays: S.windowDays
    };

    if (total < min) {
      return {
        available: false, score: null, word: RULES.wordInsufficient,
        reason: "السجل فيه " + total + " إجابة (الحد الأدنى للتقييم الشامل " + min + "). مفيش صورة عامة تتحسب من غيرها.",
        raise: "كمّلي " + (min - total) + " إجابة على الأقل، موزّعة على مادتين أو أكتر.",
        numbers: numbers, components: [], needs: ["answers>=" + min]
      };
    }

    var ratedScore = rated.length ? mean(rated.map(function (r) { return r.score / 5; })) : null;
    var parts = {
      subjects: ratedScore == null ? null : { quality: ratedScore, numbers: { rated: rated.length, meanScore: r1(mean(rated.map(function (r) { return r.score; }))) } },
      coverage: coverage == null ? null : { quality: coverage, numbers: { lessonsSeen: lessonsSeen, lessonsPlanned: lessonsPlanned } },
      breadth: breadth == null ? null : { quality: breadth, numbers: { rated: rated.length, total: S.subjects.length } }
    };
    var agg = weighted(parts, w);
    var score = r1(5 * agg.quality);

    var reason = "متوسط تقييم " + rated.length + " " + arCount(rated.length, "مادة", "مواد", "مادة") + " اتقيّمت = " + r1(mean(rated.map(function (r) { return r.score; }))) + "/5، ونسبة الصح الكلية " +
      pctText(a.value) + " (" + a.ok + " من " + total + " إجابة)" +
      (coverage != null ? "، والتغطية " + pctText(coverage) + " (" + lessonsSeen + " من " + lessonsPlanned + " " + arCount(lessonsPlanned, "درس", "دروس", "درس") + ")" : "") +
      "، و" + rated.length + " من " + S.subjects.length + " " + arCount(S.subjects.length, "مادة", "مواد", "مادة") + " عندها بيانات كفاية" +
      " → الدرجة " + score + "/5 بأوزان مواد " + Math.round(w.subjects * 100) + "٪ / تغطية " + Math.round(w.coverage * 100) + "٪ / اتساع " + Math.round(w.breadth * 100) + "٪.";

    var weakest = null;
    agg.used.forEach(function (u) { if (!weakest || u.quality < weakest.quality) weakest = u; });
    var raise;
    if (weakest && weakest.key === "breadth") {
      var missing = S.subjects.filter(function (s) { return !rated.some(function (r) { return r.subjectId === s.id; }); });
      raise = "قيّمي " + missing.length + " مادة لسه بلا بيانات: " + missing.slice(0, 3).map(function (s) { return s.name; }).join("، ") +
        " (كل واحدة محتاجة " + RULES.min.subjectAnswers + " إجابة) عشان الصورة تبقى على " + S.subjects.length + " مادة مش " + rated.length + ".";
    } else if (weakest && weakest.key === "coverage") {
      var need = Math.ceil((coverage + 0.1) * lessonsPlanned);
      raise = "زودي التغطية 10 نقاط: " + need + " درس من " + lessonsPlanned + " بدل " + lessonsSeen + " (" + (need - lessonsSeen) + " درس كمان).";
    } else {
      raise = "أقوى مادة عندك " + (rated.slice().sort(function (x, y) { return y.score - x.score; })[0] || {}).name + "؛ حافظي عليها وركّزي على اللي تحتها.";
    }

    return {
      available: true, score: score, word: wordFor(score), reason: reason, raise: raise,
      numbers: numbers, components: agg.used, needs: []
    };
  }

  /* ==================== 2) تقييم السلوك ==================== */
  function rateBehavior(S) {
    var w = RULES.weights.behavior;
    var min = RULES.min;
    var total = S.answers.length;
    var activeDays = S.days.length;
    var active14 = activeInLastDays(S, 14);
    var streak = currentStreak(S.days, S.todayStart);
    var bestStreak = longestStreak(S.days);
    var realSessions = S.sessions.filter(function (s) { return s.end != null && s.end > s.start; });
    var lens = realSessions.map(function (s) { return (s.end - s.start) / 60000; });
    var medLen = median(lens);
    var planned = 0, doneSlots = 0;
    if (S.plan && S.plan.days) {
      S.plan.days.forEach(function (d) {
        var t = parseDay(d.date);
        if (t == null || t > S.todayStart) return;
        (d.slots || []).forEach(function (sl) { planned++; if (sl && sl.done) doneSlots++; });
      });
    }
    var abandonedKnown = S.sessions.filter(function (s) { return s.abandoned != null; });
    var abandonedN = abandonedKnown.filter(function (s) { return s.abandoned; }).length;

    var numbers = {
      answers: total, activeDays: activeDays, activeDays14: active14,
      currentStreak: streak, longestStreak: bestStreak,
      sessions: S.sessions.length, sessionsWithLength: realSessions.length, medianSessionMinutes: r1(medLen),
      plannedSlots: planned, doneSlots: doneSlots, adherence: planned ? r2(doneSlots / planned) : null,
      sessionsWithFlag: abandonedKnown.length, abandoned: abandonedN, abandonRate: abandonedKnown.length ? r2(abandonedN / abandonedKnown.length) : null
    };

    var needs = [];
    if (total < min.behaviorAnswers) needs.push("answers>=" + min.behaviorAnswers + " (فيه " + total + ")");
    if (activeDays < min.behaviorActiveDays) needs.push("activeDays>=" + min.behaviorActiveDays + " (فيه " + activeDays + ")");
    if (S.sessions.length < min.behaviorSessions) needs.push("sessions>=" + min.behaviorSessions + " (فيه " + S.sessions.length + ")");

    if (needs.length) {
      return {
        available: false, score: null, word: RULES.wordInsufficient,
        reason: "السلوك محتاج سجل مذاكرة على أيام مختلفة: فيه " + total + " إجابة على " + activeDays + " يوم و" + S.sessions.length +
          " " + arCount(S.sessions.length, "جلسة", "جلسات", "جلسة") + ". الحد الأدنى " + min.behaviorAnswers + " إجابة و" + min.behaviorActiveDays + " أيام و" + min.behaviorSessions + " جلسة.",
        raise: "ذاكري " + Math.max(1, min.behaviorActiveDays - activeDays) + " " + arCount(Math.max(1, min.behaviorActiveDays - activeDays), "يوم", "أيام", "يوم") + " كمان بـ " + min.behaviorAnswers + " إجابة على الأقل عشان انتظامك يبقى مقروء.",
        numbers: numbers, components: [], needs: needs
      };
    }

    var parts = {
      regularity: { quality: clamp(active14 / 14, 0, 1), numbers: { activeDays14: active14, window: 14 } },
      streak: { quality: clamp(streak / RULES.cutoffs.streakTarget, 0, 1), numbers: { currentStreak: streak, target: RULES.cutoffs.streakTarget } }
    };
    if (medLen != null) {
      parts.sessionLength = {
        quality: medLen >= 20 ? 1 : (medLen >= 10 ? 0.7 : (medLen >= 5 ? 0.4 : 0.1)),
        numbers: { medianMinutes: r1(medLen), sessions: realSessions.length }
      };
    }
    if (planned > 0) parts.adherence = { quality: clamp(doneSlots / planned, 0, 1), numbers: { done: doneSlots, planned: planned } };
    if (abandonedKnown.length > 0) parts.abandonment = { quality: clamp(1 - abandonedN / abandonedKnown.length, 0, 1), numbers: { abandoned: abandonedN, sessions: abandonedKnown.length } };

    var agg = weighted(parts, w);
    var score = r1(5 * agg.quality);

    var bits = ["ذاكرتك " + active14 + " " + arCount(active14, "يوم", "أيام", "يوم") + " من آخر 14 يوم",
      "أطول سلسلة أيام متتالية " + bestStreak + " والحالية " + streak];
    if (medLen != null) bits.push("مدة الجلسة النموذجية " + r1(medLen) + " دقيقة على " + realSessions.length + " " + arCount(realSessions.length, "جلسة", "جلسات", "جلسة"));
    if (planned > 0) bits.push("التزام بالخطة " + doneSlots + " من " + planned + " بند");
    else bits.push("مفيش خطة محفوظة فبند الالتزام مش محسوب");
    if (abandonedKnown.length > 0) bits.push("جلسات مسيبة " + abandonedN + " من " + abandonedKnown.length);
    else bits.push("مفيش علامة «سيبت الجلسة» في السجل");

    var reason = bits.join(" + ") + " → الدرجة " + score + "/5 (الأوزان: انتظام " + Math.round(w.regularity * 100) +
      "٪، سلسلة " + Math.round(w.streak * 100) + "٪، طول جلسة " + Math.round(w.sessionLength * 100) +
      "٪، التزام " + Math.round(w.adherence * 100) + "٪، إكمال " + Math.round(w.abandonment * 100) + "٪" +
      (agg.weightUsed < 1 ? "؛ اتحسب " + Math.round(agg.weightUsed * 100) + "٪ منها بس" : "") + ").";

    var weakest = null;
    agg.used.forEach(function (u) { if (!weakest || u.quality < weakest.quality) weakest = u; });
    var raise;
    if (weakest && weakest.key === "regularity") {
      raise = "زودي أيام المذاكرة لـ " + (active14 + 3) + " يوم في آخر 14 يوم (دلوقتي " + active14 + ") — 3 أيام × " + RULES.min.subjectAnswers + " إجابة تكفي.";
    } else if (weakest && weakest.key === "streak") {
      raise = "اكملي " + (RULES.cutoffs.streakTarget - streak) + " يوم ورا بعض من غير انقطاع عشان السلسلة توصل " + RULES.cutoffs.streakTarget + " (دلوقتي " + streak + ").";
    } else if (weakest && weakest.key === "sessionLength") {
      raise = "طوّلي الجلسة لـ 20 دقيقة+: النموذجية دلوقتي " + r1(medLen) + " دقيقة.";
    } else if (weakest && weakest.key === "adherence") {
      raise = "خلّصي " + (planned - doneSlots) + " بند فاتوا من الخطة (" + doneSlots + " من " + planned + ").";
    } else {
      raise = "الجلسات بقت تتقفل أكتر؛ خلّي كل جلسة تخلص الأسئلة اللي بدأتيها (" + abandonedN + " مسيبة من " + abandonedKnown.length + ").";
    }

    return { available: true, score: score, word: wordFor(score), reason: reason, raise: raise, numbers: numbers, components: agg.used, needs: [] };
  }

  /* ==================== 3) تقييم الانتباه والتركيز ==================== */
  function rateAttention(S) {
    var w = RULES.weights.attention;
    var min = RULES.min;
    var timed = S.answers.filter(function (a) { return a.ms != null; });
    var fast = timed.filter(function (a) { return a.ms < RULES.cutoffs.fastSecs * 1000; });
    var fastAcc = acc(fast);
    var cvMs = cv(timed.map(function (a) { return a.ms; }));

    /* دقة أول الجلسة مقابل آخرها */
    var compared = [], headAccs = [], tailAccs = [];
    S.sessions.forEach(function (s) {
      var arr = (s.answers || []).slice();
      if (arr.length < min.attentionSessionAnswers) return;
      var cut = Math.floor(arr.length / 3);
      if (cut < 2) return;
      var head = acc(arr.slice(0, cut)), tail = acc(arr.slice(arr.length - cut));
      compared.push({ sessionId: s.id, n: arr.length, head: head.value, tail: tail.value });
      headAccs.push(head.value); tailAccs.push(tail.value);
    });
    var headAcc = headAccs.length ? mean(headAccs) : null;
    var tailAcc = tailAccs.length ? mean(tailAccs) : null;
    var drop = (headAcc != null && tailAcc != null) ? headAcc - tailAcc : null;

    /* أسئلة اتسابت: من عدد الأسئلة المخططة في الجلسة */
    var withPlanned = S.sessions.filter(function (s) { return s.planned > 0 && (s.answers || []).length > 0; });
    var plannedSum = 0, answeredSum = 0;
    withPlanned.forEach(function (s) { plannedSum += s.planned; answeredSum += Math.min(s.planned, (s.answers || []).length); });

    /* الإيقاع: تفاوت عدد الإجابات في اليوم */
    var last14 = S.days.filter(function (d) { var t = parseDay(d); return t != null && t >= S.todayStart - 13 * DAY; });
    var dayCounts = last14.map(function (d) { return S.byDay[d].length; });
    var cvDay = cv(dayCounts);

    var numbers = {
      answers: S.answers.length, timedAnswers: timed.length,
      fastAnswers: fast.length, fastShare: timed.length ? r2(fast.length / timed.length) : null,
      fastAccuracy: r2(fastAcc.value), cvMs: r2(cvMs),
      sessionsCompared: compared.length, headAccuracy: r2(headAcc), tailAccuracy: r2(tailAcc), drop: r2(drop),
      sessionsWithPlan: withPlanned.length, plannedQuestions: plannedSum, answeredOfPlanned: answeredSum,
      skipped: plannedSum ? plannedSum - answeredSum : null,
      activeDays14: last14.length, cvDailyCounts: r2(cvDay)
    };

    var needs = [];
    if (timed.length < min.attentionTimed) needs.push("timedAnswers>=" + min.attentionTimed + " (فيه " + timed.length + ")");
    if (compared.length < min.attentionSessions) needs.push("sessions>=6answers:" + min.attentionSessions + " (فيه " + compared.length + ")");
    if (last14.length < min.attentionDays) needs.push("activeDays14>=" + min.attentionDays + " (فيه " + last14.length + ")");

    if (needs.length) {
      return {
        available: false, score: null, word: RULES.wordInsufficient,
        reason: "الانتباه بيتقاس من الزمن وتقسيم الجلسة، والبيانات الحالية مش كفاية: " + timed.length + " إجابة بزمن، و" +
          compared.length + " " + arCount(compared.length, "جلسة", "جلسات", "جلسة") + " فيها 6 إجابات أو أكتر، و" + last14.length + " يوم نشاط في آخر 14 يوم. المطلوب " +
          min.attentionTimed + " إجابة بزمن و" + min.attentionSessions + " جلسات و" + min.attentionDays + " أيام.",
        raise: "حلّي " + Math.max(0, min.attentionTimed - timed.length) + " سؤال بزمن مسجّل في جلسات منفصلة (6 أسئلة على الأقل في الجلسة) على " + min.attentionDays + " أيام مختلفة.",
        numbers: numbers, components: [], needs: needs
      };
    }

    var parts = {
      endDrop: {
        quality: clamp(1 - clamp(drop, 0, 1), 0, 1),
        numbers: { headAccuracy: r2(headAcc), tailAccuracy: r2(tailAcc), drop: r2(drop), sessions: compared.length }
      },
      guessing: {
        quality: fastAcc.value != null && fastAcc.value >= RULES.cutoffs.guessAccuracy
          ? clamp(1 - 0.3 * (fast.length / timed.length), 0, 1)
          : clamp(1 - clamp((fast.length / timed.length) * 2, 0, 1), 0, 1),
        numbers: { fastAnswers: fast.length, timedAnswers: timed.length, fastAccuracy: r2(fastAcc.value) }
      },
      speedVariance: { quality: qualityByCv(cvMs), numbers: { cv: r2(cvMs), meanSecs: r1(mean(timed.map(function (a) { return a.ms; })) / 1000) } },
      rhythm: { quality: clamp(1 - clamp((cvDay == null ? 1 : cvDay) / RULES.cutoffs.cvBad, 0, 1), 0, 1), numbers: { cvDailyCounts: r2(cvDay), activeDays14: last14.length } }
    };
    if (plannedSum > 0) {
      parts.skipped = { quality: clamp(answeredSum / plannedSum, 0, 1), numbers: { answered: answeredSum, planned: plannedSum } };
    }

    var agg = weighted(parts, w);
    var score = r1(5 * agg.quality);

    var bits = ["الدقة في أول الجلسة " + pctText(headAcc) + " وآخرها " + pctText(tailAcc) + " على " + compared.length + " " + arCount(compared.length, "جلسة", "جلسات", "جلسة")];
    bits.push("إجابات أسرع من 3 ثواني: " + fast.length + " من " + timed.length + " ودقتها " + pctText(fastAcc.value));
    bits.push("تفاوت زمن الإجابة " + (cvMs == null ? "؟" : r2(cvMs)) + " (المعتبر منتظم لحد " + RULES.cutoffs.cvGood + ")");
    if (plannedSum > 0) bits.push("أسئلة مخططة اتسابت: " + (plannedSum - answeredSum) + " من " + plannedSum);
    else bits.push("مفيش عدد أسئلة مخطط للجلسة فبند التسويف مش محسوب");
    var reason = bits.join(" + ") + " → الدرجة " + score + "/5 (أوزان: آخر الجلسة " + Math.round(w.endDrop * 100) +
      "٪، التخمين " + Math.round(w.guessing * 100) + "٪، تفاوت الزمن " + Math.round(w.speedVariance * 100) +
      "٪، الإيقاع " + Math.round(w.rhythm * 100) + "٪، التسويف " + Math.round(w.skipped * 100) + "٪" +
      (agg.weightUsed < 1 ? "؛ اتحسب " + Math.round(agg.weightUsed * 100) + "٪ منها بس" : "") + ").";

    var weakest = null;
    agg.used.forEach(function (u) { if (!weakest || u.quality < weakest.quality) weakest = u; });
    var raise;
    if (weakest && weakest.key === "endDrop") {
      raise = "الجلسة بتنتهي أضعف: " + pctText(headAcc) + " في الأول مقابل " + pctText(tailAcc) + " في الآخر. خلّي الجلسة " +
        Math.max(4, Math.round(mean(compared.map(function (c) { return c.n; })) / 2)) + " أسئلة بس، وبعدها راحة 10 دقايق.";
    } else if (weakest && weakest.key === "guessing") {
      raise = "قلّلي الإجابات السريعة: " + fast.length + " إجابة تحت 3 ثواني ودقتها " + pctText(fastAcc.value) + "؛ اقرئي السؤال لآخره قبل الاختيار.";
    } else if (weakest && weakest.key === "speedVariance") {
      raise = "ثبّتي الإيقاع: تفاوت الزمن " + r2(cvMs) + " والهدف تحت " + RULES.cutoffs.cvGood + "؛ ابدأي الجلسة بـ 3 أسئلة سهلة للتسخين.";
    } else if (weakest && weakest.key === "skipped") {
      raise = "خلّصي الأسئلة المخططة: " + (plannedSum - answeredSum) + " سؤال من " + plannedSum + " اتسابوا.";
    } else {
      raise = "ثبّتي عدد الإجابات اليومي: تفاوت " + r2(cvDay) + " على " + last14.length + " يوم؛ يوم ثابت بـ " +
        Math.round(mean(dayCounts)) + " " + arCount(Math.round(mean(dayCounts)), "إجابة", "إجابات", "إجابة") + " أحسن من يوم 20 ويوم صفر.";
    }

    return { available: true, score: score, word: wordFor(score), reason: reason, raise: raise, numbers: numbers, components: agg.used, needs: [] };
  }

  /* ==================== 4) تقييم الاستيعاب ==================== */
  function rateComprehension(S, ret) {
    var w = RULES.weights.comprehension;
    var min = RULES.min;
    var first = S.answers.filter(function (a) { return a.firstAttempt && !a.afterExplanation && !a.essay; });
    var repeat = S.answers.filter(function (a) { return (a.afterExplanation || !a.firstAttempt) && !a.essay; });
    var fa = acc(first), ra = acc(repeat);
    var lessonsSeen = groupBy(S.answers, function (x) { return x.subjectId + "|" + x.lessonId; }).keys.length;
    var lessonsPlanned = sum(S.subjects.map(function (s) { return s.lessonsTotal || 0; }));
    var coverage = lessonsPlanned ? clamp(lessonsSeen / lessonsPlanned, 0, 1) : null;
    var retRate = ret.overall.n >= min.retentionRepeats ? ret.overall.ok / ret.overall.n : null;
    var essays = S.answers.filter(function (a) { return a.essay; });
    var essayRate = null;
    if (essays.length) {
      var withMark = essays.filter(function (a) { return a.total != null && a.total > 0 && a.mark != null; });
      essayRate = withMark.length ? mean(withMark.map(function (a) { return clamp(a.mark / a.total, 0, 1); })) : acc(essays).value;
    }
    var lift = (fa.n >= min.subjectAnswers && ra.n >= 5) ? ra.value - fa.value : null;

    var numbers = {
      answers: S.answers.length, firstN: fa.n, firstAccuracy: r2(fa.value),
      repeatN: ra.n, repeatAccuracy: r2(ra.value), lift: r2(lift),
      lessonsSeen: lessonsSeen, lessonsPlanned: lessonsPlanned || null, coverage: r2(coverage),
      retentionN: ret.overall.n, retentionOk: ret.overall.ok, retention: r2(retRate),
      essays: essays.length, essayScore: r2(essayRate)
    };

    var needs = [];
    if (S.answers.length < min.comprehensionAnswers) needs.push("answers>=" + min.comprehensionAnswers + " (فيه " + S.answers.length + ")");
    if (lessonsSeen < min.comprehensionLessons) needs.push("lessonsSeen>=" + min.comprehensionLessons + " (فيه " + lessonsSeen + ")");
    if (fa.n < min.subjectAnswers) needs.push("firstAttemptAnswers>=" + min.subjectAnswers + " (فيه " + fa.n + ")");

    if (needs.length) {
      return {
        available: false, score: null, word: RULES.wordInsufficient,
        reason: "الاستيعاب بيتقاس من أول محاولة والتكرار والتغطية، وفيه " + S.answers.length + " إجابة على " + lessonsSeen +
          " " + arCount(lessonsSeen, "درس", "دروس", "درس") + " (الحد الأدنى " + min.comprehensionAnswers + " إجابة و" + min.comprehensionLessons + " درس).",
        raise: "حلّي " + Math.max(0, min.comprehensionAnswers - S.answers.length) + " إجابة كمان على " +
          Math.max(0, min.comprehensionLessons - lessonsSeen) + " " + arCount(Math.max(0, min.comprehensionLessons - lessonsSeen), "درس", "دروس", "درس") + " جديد عشان نقدر نفرّق بين الفهم والحفظ.",
        numbers: numbers, components: [], needs: needs
      };
    }

    var parts = {
      firstVsRepeat: { quality: fa.value, numbers: { firstAccuracy: r2(fa.value), firstN: fa.n, repeatAccuracy: r2(ra.value), repeatN: ra.n } }
    };
    if (retRate != null) parts.retention = { quality: retRate, numbers: { n: ret.overall.n, ok: ret.overall.ok, retention: r2(retRate) } };
    if (lift != null) parts.lift = { quality: clamp(0.5 + lift, 0, 1), numbers: { lift: r2(lift), firstAccuracy: r2(fa.value), repeatAccuracy: r2(ra.value) } };
    if (coverage != null) parts.coverage = { quality: coverage, numbers: { lessonsSeen: lessonsSeen, lessonsPlanned: lessonsPlanned } };
    if (essayRate != null && essays.length >= 3) parts.essay = { quality: essayRate, numbers: { essays: essays.length, score: r2(essayRate) } };

    var agg = weighted(parts, w);
    var score = r1(5 * agg.quality);

    var bits = ["الدقة في أول محاولة " + pctText(fa.value) + " (" + fa.ok + " من " + fa.n + ")"];
    if (ra.n) bits.push("بعد الشرح/التكرار " + pctText(ra.value) + " (" + ra.ok + " من " + ra.n + ")");
    if (retRate != null) bits.push("ثبات بعد يوم أو أكتر " + pctText(retRate) + " (" + ret.overall.ok + " من " + ret.overall.n + ")");
    else bits.push("مفيش أسئلة اتكررت بعد يوم فالثبات مش محسوب");
    if (coverage != null) bits.push("تغطية المنهج " + pctText(coverage) + " (" + lessonsSeen + " من " + lessonsPlanned + " " + arCount(lessonsPlanned, "درس", "دروس", "درس") + ")");
    if (essays.length) bits.push("أسئلة مقالية " + essays.length + " بنتيجة " + pctText(essayRate));
    var reason = bits.join(" + ") + " → الدرجة " + score + "/5 (أوزان: أول محاولة " + Math.round(w.firstVsRepeat * 100) +
      "٪، الثبات " + Math.round(w.retention * 100) + "٪، التحسن بعد الإعادة " + Math.round(w.lift * 100) +
      "٪، التغطية " + Math.round(w.coverage * 100) + "٪، المقالي " + Math.round(w.essay * 100) + "٪" +
      (agg.weightUsed < 1 ? "؛ اتحسب " + Math.round(agg.weightUsed * 100) + "٪ منها بس" : "") + ").";

    var weakest = null;
    agg.used.forEach(function (u) { if (!weakest || u.quality < weakest.quality) weakest = u; });
    var raise;
    if (weakest && weakest.key === "firstVsRepeat") {
      raise = "الفهم من أول مرة " + pctText(fa.value) + "؛ اقرئي الدرس قبل الأسئلة، والهدف " + pctText(Math.min(1, fa.value + 0.1)) + " في أول محاولة على نفس الـ " + fa.n + " سؤال.";
    } else if (weakest && weakest.key === "retention") {
      raise = "ثبات المعلومة " + pctText(retRate) + ": " + (ret.overall.n - ret.overall.ok) + " سؤال رجع غلط بعد يوم؛ راجعيهم تاني والهدف " + Math.ceil(ret.overall.n / 2) + " صح.";
    } else if (weakest && weakest.key === "lift") {
      raise = "التحسن بعد الإعادة " + (lift >= 0 ? "+" : "") + r2(lift) + "؛ بعد الشرح المفروض توصل " + pctText(Math.min(1, fa.value + 0.2)) + ".";
    } else if (weakest && weakest.key === "coverage") {
      var need = Math.ceil((coverage + 0.1) * lessonsPlanned);
      raise = "غطّي " + (need - lessonsSeen) + " درس كمان (" + need + " من " + lessonsPlanned + ") عشان الاستيعاب يبان على المنهج كله.";
    } else {
      raise = "زوّدي تدريب مقالي: " + essays.length + " سؤال مقالي بنتيجة " + pctText(essayRate) + "؛ 3 أسئلة كمان برفع البند.";
    }

    return { available: true, score: score, word: wordFor(score), reason: reason, raise: raise, numbers: numbers, components: agg.used, needs: [] };
  }

  /* ==================== خطة المذاكرة ==================== */
  function buildPlan(S, subjectRatings) {
    var w = RULES.weights.plan;
    var hasExams = Object.keys(S.exams).length > 0;
    var rows = [];
    var note = null;

    if (!S.answers.length) {
      /* صفر إجابات: مفيش أساس لترتيب أولويات. بنقول كده صريح بدل ما نرتب على تاريخ الامتحان لوحده. */
      return {
        weights: { exam: w.exam, weakness: w.weakness, coverage: w.coverage, note: "الوزن ثابت لكل مادة؛ التغطية المجهولة بتتحسب صفر (مفيش دليل على فجوة)، والمادة بلا بيانات بتاخد ضعف " + RULES.noDataWeakness + "." },
        examBased: hasExams, items: [], excluded: [],
        note: "السجل فاضي (0 إجابة)، فمفيش أساس لترتيب أولويات. أول ما تحلّي " + RULES.min.subjectAnswers + " إجابة على مادة، الخطة تبدأ تترتب."
      };
    }

    S.subjects.forEach(function (subj) {
      var rating = subjectRatings.filter(function (r) { return r.subjectId === subj.id; })[0];
      var dte = daysToExam(S, subj.id);
      if (hasExams && dte == null) return; /* الخطة بتبني على الامتحانات لو الجدول موجود */
      var urg = urgencyFor(dte);
      var rated = rating && rating.available;
      var accuracy = rated ? rating.numbers.accuracy : null;
      var weakness = rated ? clamp(1 - accuracy, 0, 1) : RULES.noDataWeakness;
      var coverage = rating ? rating.numbers.coverage : null;
      var coverageGap = coverage == null ? 0 : clamp(1 - coverage, 0, 1);
      var priority = w.exam * urg + w.weakness * weakness + w.coverage * coverageGap;
      var why = [];
      if (dte != null) why.push("امتحانها بعد " + dte + " " + arCount(dte, "يوم", "أيام", "يوم"));
      if (rated) why.push("نسبة الصح " + pctText(accuracy) + " (" + rating.numbers.correct + " من " + rating.numbers.answers + ")");
      else why.push("مفيش إجابات كفاية (" + (rating ? rating.numbers.answers : 0) + " من " + RULES.min.subjectAnswers + ")");
      if (coverage != null) why.push("التغطية " + pctText(coverage) + " (" + rating.numbers.lessonsSeen + " من " + rating.numbers.lessonsTotal + " " + arCount(rating.numbers.lessonsTotal, "درس", "دروس", "درس") + ")");
      else why.push("التغطية غير معروفة");
      rows.push({
        subjectId: subj.id, name: subj.name,
        priority: r2(priority),
        parts: { exam: r2(w.exam * urg), weakness: r2(w.weakness * weakness), coverage: r2(w.coverage * coverageGap) },
        numbers: { daysToExam: dte, examDate: S.exams[subj.id] ? S.exams[subj.id].date : null, accuracy: r2(accuracy), coverage: r2(coverage), answers: rating ? rating.numbers.answers : 0 },
        reason: why.join(" + ")
      });
    });

    rows.sort(function (x, y) {
      if (y.priority !== x.priority) return y.priority - x.priority;
      var dx = x.numbers.daysToExam == null ? 9999 : x.numbers.daysToExam;
      var dy = y.numbers.daysToExam == null ? 9999 : y.numbers.daysToExam;
      if (dx !== dy) return dx - dy;
      return x.subjectId < y.subjectId ? -1 : 1;
    });

    var items = rows.slice(0, RULES.cutoffs.planItems).map(function (row, i) {
      return {
        rank: i + 1,
        when: i < RULES.cutoffs.planToday ? "النهاردة" : "بكرة",
        subjectId: row.subjectId,
        name: row.name,
        task: i < RULES.cutoffs.planToday ? "مراجعة + أسئلة على «" + row.name + "»" : "أسئلة جديدة على «" + row.name + "»",
        reason: row.reason,
        priority: row.priority,
        parts: row.parts,
        numbers: row.numbers
      };
    });

    return {
      weights: { exam: w.exam, weakness: w.weakness, coverage: w.coverage, note: "الوزن ثابت لكل مادة؛ التغطية المجهولة بتتحسب صفر (مفيش دليل على فجوة)، والمادة بلا بيانات بتاخد ضعف " + RULES.noDataWeakness + "." },
      examBased: hasExams,
      note: note,
      items: items,
      excluded: rows.slice(RULES.cutoffs.planItems).map(function (r) { return { subjectId: r.subjectId, name: r.name, priority: r.priority }; })
    };
  }

  /* ==================== التحذيرات ==================== */
  function buildWarnings(S, subjectRatings) {
    var out = [];
    S.subjects.forEach(function (subj) {
      var dte = daysToExam(S, subj.id);
      if (dte == null || dte < 0) return;
      var rating = subjectRatings.filter(function (r) { return r.subjectId === subj.id; })[0];
      var coverage = rating ? rating.numbers.coverage : null;
      var answered = rating ? rating.numbers.answers : 0;
      var lowCoverage = coverage != null ? coverage < RULES.cutoffs.warnCoverage : (answered === 0);
      if (dte > RULES.cutoffs.warnDays || !lowCoverage) return;
      var text = "امتحان «" + subj.name + "» بعد " + dte + " " + arCount(dte, "يوم", "أيام", "يوم") + " (" + S.exams[subj.id].date + ") و" +
        (coverage != null
          ? "تغطيتك " + pctText(coverage) + " بس (" + rating.numbers.lessonsSeen + " من " + rating.numbers.lessonsTotal + " " + arCount(rating.numbers.lessonsTotal, "درس", "دروس", "درس") + ")"
          : "مفيش تغطية مسجّلة خالص (0 من " + (subj.lessonsTotal || "؟") + " درس)") +
        (answered ? "، وفيه " + answered + " إجابة بس على المادة." : "، ومفيش أي إجابة على المادة.");
      out.push({
        kind: "exam_soon_low_coverage", subjectId: subj.id, name: subj.name, daysToExam: dte,
        examDate: S.exams[subj.id].date, coverage: r2(coverage), answers: answered, text: text
      });
    });
    out.sort(function (x, y) { return x.daysToExam - y.daysToExam || (x.subjectId < y.subjectId ? -1 : 1); });
    return out;
  }

  /* ==================== التجميع ==================== */
  function applyIndicators(S, input) {
    /* مؤشرات data-analytics.js اختيارية: بناخد منها عدد دروس المادة لو المدخل مش حاططه. */
    var rep = input && (input.indicators || input.analytics);
    var subs = rep && rep.metrics && rep.metrics.progress && rep.metrics.progress.subjects;
    if (!Array.isArray(subs)) return;
    S.subjects.forEach(function (subj) {
      if (subj.lessonsTotal != null) return;
      var hit = subs.filter(function (x) { return x.subjectId === subj.id; })[0];
      if (hit && hit.lessonsTotal != null) subj.lessonsTotal = num(hit.lessonsTotal);
    });
  }

  function advise(input, options) {
    var S = buildSignals(input || {}, options || {});
    applyIndicators(S, input || {});
    var ret = retentionStats(S.answers);

    var subjects = S.subjects.map(function (subj) { return rateSubject(S, subj, ret); });
    var overall = rateOverall(S, subjects, ret);
    var behavior = rateBehavior(S);
    var attention = rateAttention(S);
    var comprehension = rateComprehension(S, ret);
    var plan = buildPlan(S, subjects);
    var warnings = buildWarnings(S, subjects);

    return {
      version: VERSION,
      generatedAt: new Date(S.now).toISOString(),
      audit: {
        answers: S.answers.length,
        days: S.days.length,
        sessions: S.sessions.length,
        sessionsSynthetic: S.sessionsSynthetic,
        from: S.answers.length ? new Date(S.answers[0].at).toISOString() : null,
        to: S.answers.length ? new Date(S.answers[S.answers.length - 1].at).toISOString() : null,
        subjects: S.subjects.length,
        exams: Object.keys(S.exams).length
      },
      thresholds: {
        min: RULES.min, weights: RULES.weights, cutoffs: RULES.cutoffs,
        words: RULES.words, urgency: RULES.urgency
      },
      evaluations: {
        overall: overall, behavior: behavior, attention: attention, comprehension: comprehension
      },
      subjects: subjects,
      plan: plan,
      warnings: warnings,
      guarantee: "كل رقم مكتوب في reason/raise موجود في numbers؛ أي تقييم تحت الحد الأدنى بيرجع score=null و word=\"" + RULES.wordInsufficient + "\"."
    };
  }

  return { VERSION: VERSION, RULES: RULES, advise: advise };
});
