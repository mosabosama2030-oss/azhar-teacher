/* analytics-time.js — الزمن والعادات: جزء من صفحة التحليلات والتقارير.
 * نقي، بدون أي اعتماديات، حتمي: نفس السجل يعطي نفس الأرقام (مفيش Date.now جوه).
 * مدخل: سجل الإجابات زي ما app.js بيكتبه في state.log، ومعاه اختياري سجل الجلسات.
 * مخرج: JSON فيه أزمنة السؤال لكل مادة/درس، التوزيع على الساعات وأيام الأسبوع،
 *        أفضل ساعة وأفضل يوم بالنسبة المئوية، الجلسات وهل الأداء بيقل آخرها، والاستمرارية.
 *
 * API:
 *   AzhariTime.analyze(input, options) -> report
 *   AzhariTime.VERSION, AzhariTime.FLOORS, AzhariTime.CONTRACT, AzhariTime.GAP_MINUTES
 *
 * options:
 *   now               وقت «النهاردة» (ms أو ISO). الافتراضي: آخر إجابة في السجل.
 *   tzOffsetMinutes   فرق التوقيت بالدقايق عن UTC. من غيرها بنستخدم توقيت الجهاز.
 *   floors            تعديل الحدود الدنيا.
 *   sessionGapMinutes فجوة فصل الجلسات لما مفيش sessionId (افتراضي ٣٠ دقيقة).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.AzhariTime = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VERSION = "1.0.0";

  /* ---------- الحدود الدنيا: تحت كده الرقم مش بيتحسب، وبيرجع null ---------- */
  var FLOORS = {
    time: 3,            // متوسط زمن مادة: ٣ إجابات مؤقتة
    lessonTime: 3,      // متوسط زمن درس: ٣ إجابات مؤقتة
    hour: 5,            // نسبة صح لساعة: ٥ إجابات
    day: 5,             // نسبة صح ليوم أسبوع: ٥ إجابات
    fatigue: 4,         // جلسة تتحسب في حكم التعب: ٤ إجابات
    fatigueSessions: 3, // أقل عدد جلسات نقدر نحكم منها
    sessionMedian: 2    // متوسط مدة الجلسة: جلستين على الأقل
  };

  var FATIGUE_DROP = 0.15;      // الفرق اللي نعتبره هبوط حقيقي في الدقة
  var FATIGUE_RISE = 0.10;      // أقل من كده = ثابت
  var SLOWER_RATIO = 1.2;       // نص الجلسة التاني أبطأ بـ٢٠٪ = مؤشر تعب في الزمن
  var GAP_MINUTES = 30;         // فجوة تفصل جلستين لما مفيش sessionId
  var LONG_ANSWER_MS = 600000;  // ١٠ دقايق: إجابة شاذة، بنعدّها وبنعرض الوسيط معاها
  var DAY_MS = 86400000;

  /* ---------- العقد: شكل السجل اللي الموديول بيفترضه ---------- */
  var CONTRACT = {
    answer: {
      required: ["subjectId", "correct", "at"],
      optional: ["ms|secs", "lessonId", "sessionId", "code", "mode", "attemptNo", "afterExplanation", "checkin"],
      note: "ده اللي recordAttempt في app.js بيكتبه فعلاً: code, subjectId, chosen, correct, secs, mode, type, mark, total, at (ISO), ms, lessonId, sessionId, checkin, attemptNo, afterExplanation, stars. الإجابة اللي ms بتاعتها صفر أو مش موجودة بتتجاهل في الأزمنة، لأن التطبيق بيكتب صفر لما الزمن مش معروف."
    },
    session: {
      required: ["id", "start"],
      optional: ["end", "abandoned", "questionsPlanned", "subjectId"],
      note: "دي state.progress.sessions في app.js. من غيرها الجلسات بتتجمّع بـsessionId، وإلا بفجوة " + GAP_MINUTES + " دقيقة."
    }
  };

  /* أسبوع المدرسة في مصر: السبت أول يوم */
  var WEEK = [
    { key: "sat", ar: "السبت", js: 6 },
    { key: "sun", ar: "الأحد", js: 0 },
    { key: "mon", ar: "الاتنين", js: 1 },
    { key: "tue", ar: "التلات", js: 2 },
    { key: "wed", ar: "الأربع", js: 3 },
    { key: "thu", ar: "الخميس", js: 4 },
    { key: "fri", ar: "الجمعة", js: 5 }
  ];
  var WEEK_BY_JS = {};
  WEEK.forEach(function (w, i) { WEEK_BY_JS[w.js] = { index: i, key: w.key, ar: w.ar }; });

  /* ---------- أدوات حسابية ---------- */
  function num(v) {
    if (v === null || v === undefined || v === "") return null;
    var n = typeof v === "number" ? v : parseFloat(String(v).replace(/[^\d.\-]/g, ""));
    return isFinite(n) ? n : null;
  }
  function toMs(v) {
    if (v == null) return null;
    if (typeof v === "number") {
      if (!isFinite(v) || v <= 0) return null;
      return v > 1e11 ? v : (v > 1e9 ? v * 1000 : v);
    }
    var t = Date.parse(String(v));
    return isNaN(t) ? null : t;
  }
  function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; }
  function mean(a) { return a.length ? sum(a) / a.length : null; }
  function median(a) {
    if (!a.length) return null;
    var b = a.slice().sort(function (x, y) { return x - y; }), m = b.length >> 1;
    return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
  }
  function r1(x) { return x == null || !isFinite(x) ? null : Math.round(x * 10) / 10; }
  function r2(x) { return x == null || !isFinite(x) ? null : Math.round(x * 100) / 100; }
  function pctAr(v) { return v == null ? "—" : Math.round(v * 100) + "٪"; }
  function pad2(n) { return n < 10 ? "0" + n : String(n); }

  function partsOf(t, offMin) {
    var d = offMin == null ? new Date(t) : new Date(t + offMin * 60000);
    if (offMin == null) {
      return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), h: d.getHours(), dow: d.getDay() };
    }
    return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), dow: d.getUTCDay() };
  }
  function dayKeyOf(p) { return p.y + "-" + pad2(p.m) + "-" + pad2(p.d); }
  function dayIndexOf(p) { return Math.floor(Date.UTC(p.y, p.m - 1, p.d) / DAY_MS); }

  function accuracyOf(arr) {
    var ok = 0;
    for (var i = 0; i < arr.length; i++) if (arr[i].correct) ok++;
    return { n: arr.length, ok: ok, value: arr.length ? ok / arr.length : null };
  }

  /* ---------- تطبيع السجل ---------- */
  function normAnswer(a, i, offMin) {
    if (!a || typeof a !== "object") return null;
    var at = toMs(a.at != null ? a.at : (a.timestamp != null ? a.timestamp : a.ts));
    if (at == null) return null;
    var p = partsOf(at, offMin);
    var ms = num(a.ms);
    if (ms == null) {
      var secs = num(a.secs != null ? a.secs : a.seconds);
      if (secs != null) ms = secs * 1000;
    }
    if (ms != null && !(ms > 0)) ms = null;   // التطبيق بيكتب 0 لما الزمن مش معروف
    var subjectId = a.subjectId != null ? String(a.subjectId) : (a.subject != null ? String(a.subject) : null);
    var lessonId = a.lessonId != null ? String(a.lessonId)
      : (a.lesson != null ? String(a.lesson) : (a.quizId != null ? String(a.quizId) : null));
    if (lessonId != null) {
      lessonId = lessonId.replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); });
    }
    return {
      at: at, day: dayKeyOf(p), dayIndex: dayIndexOf(p), hour: p.h,
      week: WEEK_BY_JS[p.dow],
      subjectId: subjectId,
      lessonId: lessonId,
      questionId: a.code != null ? String(a.code) : (a.questionId != null ? String(a.questionId) : "q" + i),
      correct: a.correct === true || a.correct === 1 || a.ok === true || a.right === true,
      ms: ms,
      sessionId: a.sessionId != null ? String(a.sessionId) : null,
      mode: a.mode || null
    };
  }

  function normSessions(raw) {
    var out = [];
    if (!raw || !raw.length) return out;
    for (var i = 0; i < raw.length; i++) {
      var s = raw[i];
      if (!s || typeof s !== "object") continue;
      var start = toMs(s.start != null ? s.start : (s.startedAt != null ? s.startedAt : s.at));
      if (start == null) continue;
      var end = toMs(s.end != null ? s.end : (s.endedAt != null ? s.endedAt : s.finishedAt));
      if (end != null && end < start) end = null;
      out.push({
        id: s.id != null ? String(s.id) : "s" + i,
        start: start, end: end,
        abandoned: s.abandoned === true ? true : (s.abandoned === false ? false : null),
        planned: num(s.questionsPlanned),
        subjectId: s.subjectId != null ? String(s.subjectId) : null
      });
    }
    out.sort(function (x, y) { return x.start - y.start; });
    return out;
  }

  /* ---------- الجلسات ---------- */
  function gapGroup(answers, gapMinutes) {
    var groups = [], cur = null;
    var gapMs = gapMinutes * 60000;
    for (var i = 0; i < answers.length; i++) {
      var a = answers[i];
      if (!cur || a.at - cur[cur.length - 1].at > gapMs) { cur = []; groups.push(cur); }
      cur.push(a);
    }
    return groups;
  }

  function sessionAggregate(id, answers, start, end, meta) {
    var n = answers.length;
    var acc = accuracyOf(answers);
    var timed = [];
    for (var i = 0; i < n; i++) if (answers[i].ms != null) timed.push(answers[i].ms);
    var minutes = null;
    if (start != null) {
      var stop = end != null ? end : (n >= 2 ? answers[n - 1].at : null);
      if (stop != null) minutes = Math.max(0, (stop - start) / 60000);
    }
    var mid = Math.ceil(n / 2);
    var head = answers.slice(0, mid), tail = answers.slice(mid);
    var hAcc = accuracyOf(head), tAcc = accuracyOf(tail);
    var hTimed = head.filter(function (a) { return a.ms != null; }).map(function (a) { return a.ms; });
    var tTimed = tail.filter(function (a) { return a.ms != null; }).map(function (a) { return a.ms; });
    return {
      id: id,
      source: meta.source,
      start: start, end: end,
      minutes: minutes == null ? null : r1(minutes),
      planned: meta.planned != null ? meta.planned : null,
      abandoned: meta.abandoned != null ? meta.abandoned : null,
      subjectId: meta.subjectId != null ? meta.subjectId : null,
      questions: n,
      correct: acc.ok,
      accuracy: r2(acc.value),
      meanSec: timed.length ? r1(mean(timed) / 1000) : null,
      medianSec: timed.length ? r1(median(timed) / 1000) : null,
      halves: {
        first: { questions: head.length, accuracy: r2(hAcc.value), meanSec: hTimed.length ? r1(mean(hTimed) / 1000) : null },
        second: { questions: tail.length, accuracy: r2(tAcc.value), meanSec: tTimed.length ? r1(mean(tTimed) / 1000) : null }
      },
      drop: (hAcc.value != null && tAcc.value != null) ? r2(tAcc.value - hAcc.value) : null
    };
  }

  function buildSessions(answers, rawSessions, gapMinutes) {
    var declared = normSessions(rawSessions);
    var list = [], byId = {}, source;
    var orphans = [];

    if (declared.length) {
      source = "sessions";
      declared.forEach(function (s) {
        var v = { id: s.id, start: s.start, end: s.end, abandoned: s.abandoned, planned: s.planned,
          subjectId: s.subjectId, answers: [], fromGap: false };
        list.push(v); byId[s.id] = v;
      });
      answers.forEach(function (a) {
        if (a.sessionId && byId[a.sessionId]) { byId[a.sessionId].answers.push(a); return; }
        orphans.push(a);
      });
    } else {
      var anySid = answers.some(function (a) { return a.sessionId; });
      source = anySid ? "sessionId" : "gap";
      answers.forEach(function (a) {
        if (!anySid) { orphans.push(a); return; }
        if (!a.sessionId) { orphans.push(a); return; }
        if (!byId[a.sessionId]) {
          var v = { id: a.sessionId, start: a.at, end: a.at, abandoned: null, planned: null,
            subjectId: a.subjectId, answers: [], fromGap: false };
          list.push(v); byId[a.sessionId] = v;
        }
        byId[a.sessionId].answers.push(a);
      });
    }

    /* الباقي اللي مالوش جلسة معروفة: بيتجمّع بفجوة زمنية */
    if (orphans.length) {
      orphans.sort(function (x, y) { return x.at - y.at; });
      gapGroup(orphans, gapMinutes).forEach(function (g, gi) {
        list.push({
          id: "g" + (gi + 1) + "-" + g[0].day, start: g[0].at, end: g.length >= 2 ? g[g.length - 1].at : null,
          abandoned: null, planned: null, subjectId: g[0].subjectId, answers: g, fromGap: true
        });
      });
      if (source === "sessions") source = "sessions+gap";
      else if (source === "sessionId") source = "sessionId+gap";
    }

    var items = [];
    list.forEach(function (v) {
      v.answers.sort(function (x, y) { return x.at - y.at; });
      if (!v.answers.length) return;
      items.push(sessionAggregate(v.id, v.answers, v.start, v.end, {
        source: v.fromGap ? "gap" : "recorded",
        planned: v.planned, abandoned: v.abandoned, subjectId: v.subjectId
      }));
    });
    items.sort(function (x, y) { return x.start - y.start; });
    return { items: items, source: source };
  }

  function sessionsBlock(items, floor) {
    var withMinutes = items.filter(function (s) { return s.minutes != null; });
    var mins = withMinutes.map(function (s) { return s.minutes; });
    var qs = items.map(function (s) { return s.questions; });

    var compared = items.filter(function (s) { return s.questions >= floor.fatigue; });
    var drops = [], firstAcc = [], secondAcc = [];
    var declined = 0, improved = 0, flat = 0;
    compared.forEach(function (s) {
      firstAcc.push(s.halves.first.accuracy);
      secondAcc.push(s.halves.second.accuracy);
      drops.push(s.drop);
      if (s.drop <= -FATIGUE_DROP) declined++;
      else if (s.drop >= FATIGUE_RISE) improved++;
      else flat++;
    });
    var mFirst = firstAcc.length ? mean(firstAcc) : null;
    var mSecond = secondAcc.length ? mean(secondAcc) : null;
    var avgDrop = (mFirst != null && mSecond != null) ? mSecond - mFirst : null;

    /* الزمن كمان: النص التاني أبطأ؟ */
    var fasterPairs = compared.filter(function (s) { return s.halves.first.meanSec != null && s.halves.second.meanSec != null; });
    var secFirst = fasterPairs.length ? mean(fasterPairs.map(function (s) { return s.halves.first.meanSec; })) : null;
    var secSecond = fasterPairs.length ? mean(fasterPairs.map(function (s) { return s.halves.second.meanSec; })) : null;
    var slowerShare = fasterPairs.length
      ? fasterPairs.filter(function (s) { return s.halves.second.meanSec >= s.halves.first.meanSec * SLOWER_RATIO; }).length / fasterPairs.length
      : null;

    var verdict = null, verdictKey = null;
    if (compared.length >= floor.fatigueSessions && avgDrop != null) {
      if (avgDrop <= -FATIGUE_DROP) { verdictKey = "drops"; verdict = "الأداء بيقل آخر الجلسة: النص التاني أدق بنسبة أقل من الأول بـ" + Math.round(Math.abs(avgDrop) * 100) + " نقطة في " + compared.length + " جلسة، و" + declined + " جلسة منهم نزلت فعلاً."; }
      else if (avgDrop >= FATIGUE_RISE) { verdictKey = "rises"; verdict = "الأداء بيتحسن آخر الجلسة: النص التاني أعلى بـ" + Math.round(avgDrop * 100) + " نقطة في " + compared.length + " جلسة، فمفيش علامة تعب."; }
      else { verdictKey = "flat"; verdict = "الأداء ثابت آخر الجلسة: الفرق بين نص الجلسة الأول والتاني " + Math.round(Math.abs(avgDrop) * 100) + " نقطة بس في " + compared.length + " جلسة."; }
    }

    return {
      count: items.length,
      source: null,
      sessionsWithMinutes: withMinutes.length,
      medianMinutes: mins.length >= floor.sessionMedian ? r1(median(mins)) : null,
      meanMinutes: mins.length >= floor.sessionMedian ? r1(mean(mins)) : null,
      longestMinutes: mins.length ? r1(Math.max.apply(null, mins)) : null,
      medianQuestions: qs.length ? median(qs) : null,
      meanQuestions: qs.length ? r1(mean(qs)) : null,
      totalQuestions: sum(qs),
      fatigue: {
        sessionsCompared: compared.length,
        sessionsDeclined: declined,
        sessionsImproved: improved,
        sessionsFlat: flat,
        firstHalfAccuracy: r2(mFirst),
        secondHalfAccuracy: r2(mSecond),
        averageDrop: r2(avgDrop),
        firstHalfMeanSec: r1(secFirst),
        secondHalfMeanSec: r1(secSecond),
        slowerSecondHalfShare: r2(slowerShare),
        verdict: verdict,
        verdictKey: verdictKey
      },
      items: items
    };
  }

  /* ---------- الزمن لكل مادة وكل درس ---------- */
  function groupKeyed(answers, keyFn) {
    var map = {}, order = [];
    answers.forEach(function (a) {
      var k = keyFn(a);
      if (k == null) return;
      if (!map[k]) { map[k] = []; order.push(k); }
      map[k].push(a);
    });
    return { map: map, keys: order };
  }

  function timeBlock(answers, floor, subjectName) {
    var timed = answers.filter(function (a) { return a.ms != null; });
    var msList = timed.map(function (a) { return a.ms; });
    var longOnes = msList.filter(function (m) { return m > LONG_ANSWER_MS; }).length;
    var overall = {
      answers: answers.length,
      timedAnswers: timed.length,
      meanSec: timed.length >= floor.time ? r1(mean(msList) / 1000) : null,
      medianSec: timed.length ? r1(median(msList) / 1000) : null,
      meanSecCorrect: null,
      meanSecWrong: null,
      longAnswers: longOnes
    };
    var right = timed.filter(function (a) { return a.correct; }).map(function (a) { return a.ms; });
    var wrong = timed.filter(function (a) { return !a.correct; }).map(function (a) { return a.ms; });
    if (right.length >= floor.time) overall.meanSecCorrect = r1(mean(right) / 1000);
    if (wrong.length >= floor.time) overall.meanSecWrong = r1(mean(wrong) / 1000);

    var bySub = groupKeyed(answers, function (a) { return a.subjectId; });
    var bySubject = bySub.keys.map(function (sid) {
      var arr = bySub.map[sid];
      var t = arr.filter(function (a) { return a.ms != null; });
      var list = t.map(function (a) { return a.ms; });
      var acc = accuracyOf(arr);
      return {
        subjectId: sid,
        name: subjectName(sid),
        answers: arr.length,
        timedAnswers: t.length,
        meanSec: t.length >= floor.time ? r1(mean(list) / 1000) : null,
        medianSec: t.length ? r1(median(list) / 1000) : null,
        accuracy: arr.length ? r2(acc.value) : null,
        shown: t.length >= floor.time
      };
    });
    bySubject.sort(function (a, b) {
      var av = a.meanSec == null ? -1 : a.meanSec, bv = b.meanSec == null ? -1 : b.meanSec;
      if (bv !== av) return bv - av;                       // الأبطأ الأول
      return b.answers - a.answers;
    });

    var byLessonGrp = groupKeyed(answers, function (a) {
      return a.subjectId != null && a.lessonId != null ? a.subjectId + "|" + a.lessonId : null;
    });
    var lessons = byLessonGrp.keys.map(function (k) {
      var arr = byLessonGrp.map[k];
      var t = arr.filter(function (a) { return a.ms != null; });
      var list = t.map(function (a) { return a.ms; });
      var acc = accuracyOf(arr);
      return {
        subjectId: arr[0].subjectId,
        subjectName: subjectName(arr[0].subjectId),
        lessonId: arr[0].lessonId,
        answers: arr.length,
        timedAnswers: t.length,
        meanSec: t.length >= floor.lessonTime ? r1(mean(list) / 1000) : null,
        medianSec: t.length >= floor.lessonTime ? r1(median(list) / 1000) : null,
        accuracy: r2(acc.value),
        shown: t.length >= floor.lessonTime
      };
    });
    var enough = lessons.filter(function (l) { return l.shown; });
    var fastest = enough.slice().sort(function (a, b) {
      if (a.meanSec !== b.meanSec) return a.meanSec - b.meanSec;
      return b.timedAnswers - a.timedAnswers;
    }).slice(0, 3);
    var slowest = enough.slice().sort(function (a, b) {
      if (b.meanSec !== a.meanSec) return b.meanSec - a.meanSec;
      return b.timedAnswers - a.timedAnswers;
    }).slice(0, 3);

    return {
      overall: overall,
      bySubject: bySubject,
      byLesson: lessons.slice().sort(function (a, b) { return b.timedAnswers - a.timedAnswers; }),
      fastestLessons: fastest,
      slowestLessons: slowest,
      lessonsWithEnoughTime: enough.length,
      lessonsWithoutEnoughTime: lessons.length - enough.length
    };
  }

  /* ---------- التوزيع على الساعات والأيام ---------- */
  function distributionBlock(answers, floor) {
    var hours = [];
    for (var h = 0; h < 24; h++) hours.push({ hour: h, answers: 0, correct: 0, days: {}, accuracy: null, shown: false });
    var days = WEEK.map(function (w, i) { return { index: i, key: w.key, ar: w.ar, jsDay: w.js, answers: 0, correct: 0, days: {}, accuracy: null, shown: false }; });

    answers.forEach(function (a) {
      var hb = hours[a.hour];
      if (hb) { hb.answers++; if (a.correct) hb.correct++; hb.days[a.day] = 1; }
      if (a.week) {
        var db = days[a.week.index];
        db.answers++; if (a.correct) db.correct++; db.days[a.day] = 1;
      }
    });
    hours.forEach(function (b) {
      b.days = Object.keys(b.days).length;
      b.accuracyRaw = b.answers ? r2(b.correct / b.answers) : null;
      b.shown = b.answers >= floor.hour;
      b.accuracy = b.shown ? b.accuracyRaw : null;   /* تحت الحد: النسبة مش بتتعرض */
    });
    days.forEach(function (b) {
      b.days = Object.keys(b.days).length;
      b.accuracyRaw = b.answers ? r2(b.correct / b.answers) : null;
      b.shown = b.answers >= floor.day;
      b.accuracy = b.shown ? b.accuracyRaw : null;
    });

    function peakHour() {
      var best = null;
      hours.forEach(function (b) {
        if (!b.answers) return;
        if (!best || b.answers > best.answers || (b.answers === best.answers && b.hour < best.hour)) best = b;
      });
      return best ? { hour: best.hour, answers: best.answers, accuracy: best.accuracy } : null;
    }
    function peakWeekday() {
      var best = null;
      days.forEach(function (b) {
        if (!b.answers) return;
        if (!best || b.answers > best.answers || (b.answers === best.answers && b.index < best.index)) best = b;
      });
      return best ? { weekday: best.ar, weekdayIndex: best.index, answers: best.answers, accuracy: best.accuracy } : null;
    }

    return {
      hours: hours,
      weekdays: days,
      peakHour: peakHour(),
      peakWeekday: peakWeekday()
    };
  }

  function bestBlock(dist, floor) {
    function bestOf(list, labelKey) {
      var shown = list.filter(function (b) { return b.shown; });
      if (!shown.length) return { best: null, worst: null };
      var sorted = shown.slice().sort(function (a, b) {
        if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
        if (b.answers !== a.answers) return b.answers - a.answers;   // تعادل: الأكثر بيانات
        return a[labelKey] - b[labelKey];
      });
      return { best: sorted[0], worst: sorted[sorted.length - 1] };
    }
    var hb = bestOf(dist.hours, "hour");
    var db = bestOf(dist.weekdays, "index");

    function pack(b, isHour) {
      if (!b) return null;
      return {
        hour: isHour ? b.hour : null,
        weekday: isHour ? null : b.ar,
        weekdayIndex: isHour ? null : b.index,
        answers: b.answers,
        correct: b.correct,
        accuracy: b.accuracy,
        days: b.days
      };
    }
    var out = {
      hour: pack(hb.best, true),
      worstHour: pack(hb.worst, true),
      weekday: pack(db.best, false),
      worstWeekday: pack(db.worst, false),
      spreadHours: (hb.best && hb.worst) ? r2(hb.best.accuracy - hb.worst.accuracy) : null,
      spreadWeekdays: (db.best && db.worst) ? r2(db.best.accuracy - db.worst.accuracy) : null,
      notes: []
    };
    if (!hb.best) out.notes.push("أفضل ساعة: مفيش ساعة فيها " + floor.hour + " إجابات على الأقل.");
    if (!db.best) out.notes.push("أفضل يوم: مفيش يوم فيه " + floor.day + " إجابات على الأقل.");
    return out;
  }

  /* ---------- الاستمرارية ---------- */
  function streakBlock(answers, nowParts) {
    var set = {}, list = [];
    answers.forEach(function (a) { if (!set[a.day]) { set[a.day] = 1; list.push(a.day); } });
    list.sort();
    if (!list.length) {
      return { studyDays: 0, longest: null, current: null, lastStudyDay: null, daysSinceLastStudy: null, gaps: [] };
    }
    var idx = list.map(function (k) {
      var p = k.split("-");
      return Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / DAY_MS);
    });
    var bestLen = 1, bestEnd = 0, run = 1;
    var runs = [];
    for (var i = 1; i < idx.length; i++) {
      if (idx[i] === idx[i - 1] + 1) run++;
      else { runs.push({ len: run, end: i - 1 }); run = 1; }
    }
    runs.push({ len: run, end: idx.length - 1 });
    runs.forEach(function (r) { if (r.len > bestLen) { bestLen = r.len; bestEnd = r.end; } });

    var lastRun = runs[runs.length - 1];
    var lastIdx = idx[idx.length - 1];
    var nowIdx = nowParts ? dayIndexOf(nowParts) : null;
    var longest = {
      days: bestLen,
      from: list[bestEnd - bestLen + 1],
      to: list[bestEnd]
    };
    var current = {
      days: lastRun.len,
      from: list[lastRun.end - lastRun.len + 1],
      to: list[lastRun.end],
      includesToday: nowIdx == null ? null : (lastIdx === nowIdx),
      broken: nowIdx == null ? null : (nowIdx - lastIdx > 1)
    };
    var gaps = [];
    for (var j = 1; j < idx.length; j++) {
      var g = idx[j] - idx[j - 1] - 1;
      if (g > 0) gaps.push({ after: list[j - 1], before: list[j], days: g });
    }
    gaps.sort(function (a, b) { return b.days - a.days; });
    return {
      studyDays: list.length,
      longest: longest,
      current: current,
      lastStudyDay: list[list.length - 1],
      daysSinceLastStudy: nowIdx == null ? null : (nowIdx - lastIdx),
      gaps: gaps.slice(0, 3)
    };
  }

  /* ---------- التجميع ---------- */
  function emptyReport(reason, extra) {
    var floor = Object.assign({}, FLOORS, (extra && extra.floors) || {});
    return {
      version: VERSION,
      status: "insufficient",
      generatedAt: extra && extra.generatedAt ? extra.generatedAt : null,
      insufficient: { ar: reason.ar, code: reason.code, needs: reason.needs || null },
      input: { answers: extra && extra.answers != null ? extra.answers : 0, validAnswers: 0, timedAnswers: 0, sessions: 0, sessionSource: null },
      window: { from: null, to: null, days: 0 },
      floors: floor,
      time: {
        overall: { answers: 0, timedAnswers: 0, meanSec: null, medianSec: null, meanSecCorrect: null, meanSecWrong: null, longAnswers: 0 },
        bySubject: [], byLesson: [], fastestLessons: [], slowestLessons: [],
        lessonsWithEnoughTime: 0, lessonsWithoutEnoughTime: 0
      },
      distribution: { hours: [], weekdays: [], peakHour: null, peakWeekday: null },
      best: { hour: null, worstHour: null, weekday: null, worstWeekday: null, spreadHours: null, spreadWeekdays: null, notes: [] },
      sessions: {
        count: 0, source: null, sessionsWithMinutes: 0, medianMinutes: null, meanMinutes: null,
        longestMinutes: null, medianQuestions: null, meanQuestions: null, totalQuestions: 0,
        fatigue: {
          sessionsCompared: 0, sessionsDeclined: 0, sessionsImproved: 0, sessionsFlat: 0,
          firstHalfAccuracy: null, secondHalfAccuracy: null, averageDrop: null,
          firstHalfMeanSec: null, secondHalfMeanSec: null, slowerSecondHalfShare: null,
          verdict: null, verdictKey: null
        },
        items: []
      },
      streak: { studyDays: 0, longest: null, current: null, lastStudyDay: null, daysSinceLastStudy: null, gaps: [] },
      notes: []
    };
  }

  function analyze(input, options) {
    var opt = options || {};
    var floor = Object.assign({}, FLOORS, opt.floors || {});
    var offMin = opt.tzOffsetMinutes != null && isFinite(opt.tzOffsetMinutes) ? opt.tzOffsetMinutes : null;
    var rawAnswers = (input && (input.answers || input.log)) || [];
    var answers = [];
    for (var i = 0; i < rawAnswers.length; i++) {
      var a = normAnswer(rawAnswers[i], i, offMin);
      if (a) answers.push(a);
    }
    answers.sort(function (x, y) { return x.at - y.at || (x.questionId < y.questionId ? -1 : 1); });

    if (!rawAnswers.length) {
      return emptyReport({ code: "no-answers", ar: "بيانات غير كافية: مفيش أي إجابة في السجل.", needs: "answers[]" }, { floors: opt.floors });
    }
    if (!answers.length) {
      return emptyReport({ code: "no-timestamps", ar: "بيانات غير كافية: مفيش إجابة ليها توقيت صالح (at).", needs: "answers[].at" }, { floors: opt.floors, answers: rawAnswers.length });
    }

    var nowMs = toMs(opt.now != null ? opt.now : (input && input.now));
    if (nowMs == null) nowMs = answers[answers.length - 1].at;
    var nowParts = partsOf(nowMs, offMin);

    var nameMap = {};
    ((input && input.subjects) || []).forEach(function (s) {
      if (!s) return;
      var id = s.id != null ? String(s.id) : (s.subjectId != null ? String(s.subjectId) : null);
      if (id) nameMap[id] = s.name || s.title || id;
    });
    function subjectName(id) { return nameMap[id] || id; }

    var time = timeBlock(answers, floor, subjectName);
    var dist = distributionBlock(answers, floor);
    var best = bestBlock(dist, floor);
    var sess = buildSessions(answers, input && input.sessions, opt.sessionGapMinutes != null ? opt.sessionGapMinutes : GAP_MINUTES);
    var sessions = sessionsBlock(sess.items, floor);
    sessions.source = sess.source;
    var streak = streakBlock(answers, nowParts);

    var studyDays = {};
    answers.forEach(function (a) { studyDays[a.day] = 1; });

    var notes = [];
    if (sessions.source === "gap" || sessions.source === "sessionId" || /\+gap$/.test(sessions.source || "")) {
      notes.push("الجلسات محسوبة من السجل نفسه (فجوة " + (opt.sessionGapMinutes != null ? opt.sessionGapMinutes : GAP_MINUTES) + " دقيقة) لأن مفيش سجل جلسات محفوظ، فمدة الجلسة تقريبية.");
    }
    if (time.overall.longAnswers) {
      notes.push(time.overall.longAnswers + " إجابة أخدت أكتر من ١٠ دقايق. المتوسط بيتأثر بيها، والوسيط أدق.");
    }
    if (time.lessonsWithoutEnoughTime) {
      notes.push(time.lessonsWithoutEnoughTime + " درس مالوش " + floor.lessonTime + " إجابات مؤقتة، فمش داخل أسرع/أبطأ ٣.");
    }
    if (sessions.fatigue.sessionsCompared < floor.fatigueSessions) {
      notes.push("حكم التعب محتاج " + floor.fatigueSessions + " جلسات فيها " + floor.fatigue + " إجابات على الأقل؛ الموجود " + sessions.fatigue.sessionsCompared + ".");
    }
    if (dist.peakHour && best.hour && dist.peakHour.hour !== best.hour.hour) {
      notes.push("أكتر ساعة مذاكرة هي " + dist.peakHour.hour + ":00 (" + dist.peakHour.answers + " إجابة)، لكن أعلى نسبة صح في ساعة " + best.hour.hour + ":00 — العدد مش هو المقياس.");
    }
    if (!best.hour) notes.push("مفيش ساعة وصلت " + floor.hour + " إجابات، فأفضل ساعة مش محسوبة.");
    if (!best.weekday) notes.push("مفيش يوم وصل " + floor.day + " إجابات، فأفضل يوم مش محسوب.");

    return {
      version: VERSION,
      status: "ok",
      generatedAt: new Date(nowMs).toISOString(),
      insufficient: null,
      input: {
        answers: rawAnswers.length,
        validAnswers: answers.length,
        timedAnswers: time.overall.timedAnswers,
        sessions: sessions.count,
        sessionSource: sessions.source,
        tzOffsetMinutes: offMin,
        tzMode: offMin == null ? "device-local" : "explicit"
      },
      window: {
        from: new Date(answers[0].at).toISOString(),
        to: new Date(answers[answers.length - 1].at).toISOString(),
        days: Object.keys(studyDays).length
      },
      floors: floor,
      time: time,
      distribution: dist,
      best: best,
      sessions: sessions,
      streak: streak,
      notes: notes
    };
  }

  return {
    VERSION: VERSION,
    FLOORS: FLOORS,
    CONTRACT: CONTRACT,
    GAP_MINUTES: GAP_MINUTES,
    analyze: analyze,
    _internals: {
      normAnswer: normAnswer, partsOf: partsOf, dayKeyOf: dayKeyOf, dayIndexOf: dayIndexOf,
      accuracyOf: accuracyOf, buildSessions: buildSessions, streakBlock: streakBlock, mean: mean, median: median
    }
  };
});
