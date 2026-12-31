/* analytics-performance.js — مؤشرات أداء الطالبة (مواد + دروس + تغطية المنهج).
 * نقي: بدون DOM، بدون تخزين، بدون أي مكتبة خارجية، وحتمي: نفس المدخل يعطي نفس المخرج.
 * المدخل: سجل الإجابات اللي التطبيق بيحفظه + بيانات الأسئلة (ITEMS) و/أو قائمة الدروس.
 * المخرج: كائن JSON جاهز للعرض، وكل رقم فيه محسوب من السجل — مفيش تقديرات ولا أرقام ثابتة.
 *
 * شكل سجل الإجابة اللي التطبيق بيكتبه (app.js → recordAttempt):
 *   { code, subjectId, chosen, correct, secs, ms, mode, at, lessonId, sessionId,
 *     attemptNo, afterExplanation, type, mark, total, stars, checkin }
 * الحد الأدنى اللي الموديول بيحتاجه: correct + at + (code أو questionId) + subjectId.
 * الباقي اختياري وبيزود الدقة (lessonId للربط بالدرس، attemptNo للتمييز بين المحاولات).
 *
 * API:
 *   AzhariPerformance.build(input, options) -> report
 *   AzhariPerformance.VERSION, AzhariPerformance.RULES
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.AzhariPerformance = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VERSION = "1.0.0";

  /* ---------- القواعد الصريحة (كل عتبة هنا مكتوبة في التقرير نفسه) ---------- */
  var RULES = {
    /* نسبة صح مادة: ٣ محاولات على الأقل، أقل من كده بنقول «بيانات غير كافية» */
    minSubjectAnswers: 3,
    /* مستوى إتقان درس: ٤ محاولات على الأقل على سؤالين مختلفين على الأقل */
    minLessonAnswers: 4,
    minLessonQuestions: 2,
    /* «اتغلط فيها أكتر من مرة»: مرتين غلط أو أكتر */
    repeatedWrongCount: 2,
    /* درجة الإتقان = 0.75 × نسبة الصح + 0.25 × نسبة الصح من أول محاولة */
    mastery: {
      weightAccuracy: 0.75,
      weightFirstTry: 0.25,
      strong: 0.8,
      medium: 0.5
    },
    /* لو آخر محاولة في الدرس غلط، الدرس بينزل درجة واحدة (قوي → متوسط، متوسط → ضعيف) */
    downgradeOnLastWrong: true,
    /* الاتجاه: آخر ١٤ يوم مقابل الـ١٤ اللي قبلهم، بشرط ٤ محاولات في كل نافذة،
       والفرق أقل من ٥ نقاط مئوية يتقال عليه «ثابت» */
    trend: { windowDays: 14, minAnswers: 4, stableBand: 0.05 },
    /* الزمن: أي زمن مش موجود أو ≤ ٠ أو > ٣٦٠٠ ثانية (ساعة لسؤال = التاب كان مفتوح) بيتجاهل */
    maxSecs: 3600
  };

  var UNKNOWN_SUBJECT = "غير-محدد";
  var GENERAL_LESSON = "عام";

  /* ---------- أدوات صغيرة ---------- */
  function asciiDigits(v) {
    return String(v == null ? "" : v)
      .replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); })
      .replace(/[۰-۹]/g, function (d) { return String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)); });
  }
  function toMs(v) {
    if (v == null || v === "") return null;
    if (typeof v === "number") {
      if (!isFinite(v)) return null;
      if (v > 1e11) return v;          // مللي ثانية
      if (v > 1e9) return v * 1000;    // ثواني
      return null;
    }
    var t = Date.parse(String(v));
    return isNaN(t) ? null : t;
  }
  function iso(ms) { return ms == null ? null : new Date(ms).toISOString(); }
  function r3(x) { return x == null ? null : Math.round(x * 1000) / 1000; }
  function ratio(n, d) { return d > 0 ? n / d : null; }
  function mean(a) { var t = 0; for (var i = 0; i < a.length; i++) t += a[i]; return a.length ? t / a.length : null; }

  /* ---------- الاتجاه: آخر نافذة مقابل اللي قبلها ---------- */
  var DAY_MS = 86400000;
  function trendOf(arr, now) {
    var rule = RULES.trend;
    var recentFrom = now - rule.windowDays * DAY_MS;
    var prevFrom = now - 2 * rule.windowDays * DAY_MS;
    var recent = { n: 0, ok: 0 }, prev = { n: 0, ok: 0 };
    for (var i = 0; i < arr.length; i++) {
      var a = arr[i];
      if (a.at > recentFrom) { recent.n++; if (a.correct) recent.ok++; }
      else if (a.at > prevFrom) { prev.n++; if (a.correct) prev.ok++; }
    }
    var out = {
      windowDays: rule.windowDays,
      recent: { answers: recent.n, correct: recent.ok, accuracy: r3(ratio(recent.ok, recent.n)) },
      previous: { answers: prev.n, correct: prev.ok, accuracy: r3(ratio(prev.ok, prev.n)) },
      diffPoints: null,
      direction: null,
      directionAr: null,
      rule: "الاتجاه بيتقال لما كل نافذة (" + rule.windowDays + " يوم) يبقى فيها " + rule.minAnswers +
        " محاولات على الأقل. الفرق = نسبة صح آخر " + rule.windowDays + " يوم ناقص نسبة صح الـ" +
        rule.windowDays + " اللي قبلهم. أقل من " + (rule.stableBand * 100) + " نقاط مئوية = ثابت.",
      note: null
    };
    if (recent.n < rule.minAnswers || prev.n < rule.minAnswers) {
      out.note = "بيانات غير كافية للاتجاه: محاولات آخر " + rule.windowDays + " يوم = " + recent.n +
        "، ومحاولات الـ" + rule.windowDays + " اللي قبلهم = " + prev.n +
        " (المطلوب " + rule.minAnswers + " في كل نافذة)";
      return out;
    }
    var diff = recent.ok / recent.n - prev.ok / prev.n;
    out.diffPoints = Math.round(diff * 1000) / 10; // نقاط مئوية
    if (Math.abs(diff) < rule.stableBand) { out.direction = "stable"; out.directionAr = "ثابت"; }
    else if (diff > 0) { out.direction = "improving"; out.directionAr = "بيتحسن"; }
    else { out.direction = "declining"; out.directionAr = "بيتراجع"; }
    return out;
  }

  /* ---------- الزمن: متوسط ثواني السؤال ---------- */
  function timeOf(arr) {
    var vals = [];
    for (var i = 0; i < arr.length; i++) {
      var s = arr[i].secs;
      if (s == null || !isFinite(s) || s <= 0 || s > RULES.maxSecs) continue;
      vals.push(s);
    }
    return {
      avgSecs: vals.length ? r3(mean(vals)) : null,
      secsCount: vals.length,
      note: vals.length ? null : "مفيش أزمنة صالحة في السجل لهذا الجزء"
    };
  }

  /* ---------- تطبيع السجل ---------- */
  function itemOf(items, code) {
    if (!items || !code) return null;
    return items[code] || null;
  }

  function lessonIdOf(rec, item, subjectId) {
    var lid = rec.lessonId != null ? rec.lessonId : (item && item.lessonId != null ? item.lessonId : null);
    if (lid != null && lid !== "") return asciiDigits(String(lid));
    var page = item && item.page != null ? asciiDigits(String(item.page)).replace(/\s+/g, "") : "";
    return subjectId + ":p:" + (page || GENERAL_LESSON);
  }

  function normalizeLog(raw, items) {
    var out = [];
    var skipped = 0;
    var seen = {};
    if (!Array.isArray(raw)) return { answers: out, skipped: 0, duplicates: 0 };
    for (var i = 0; i < raw.length; i++) {
      var rec = raw[i];
      if (!rec || typeof rec !== "object") { skipped++; continue; }
      var at = toMs(rec.at != null ? rec.at : (rec.timestamp != null ? rec.timestamp : rec.ts));
      if (at == null) { skipped++; continue; }
      var code = rec.code != null ? String(rec.code)
        : (rec.questionId != null ? String(rec.questionId) : (rec.id != null ? String(rec.id) : null));
      var item = itemOf(items, code);
      var subjectId = rec.subjectId != null ? String(rec.subjectId)
        : (rec.subject != null ? String(rec.subject) : (item && item.subjectId != null ? String(item.subjectId) : UNKNOWN_SUBJECT));
      var correct = rec.correct === true || rec.correct === 1 || rec.correct === "true" ||
        rec.ok === true || rec.right === true;
      var secs = rec.secs != null ? Number(rec.secs) : null;
      if (secs != null && !isFinite(secs)) secs = null;
      var mode = rec.mode != null ? String(rec.mode) : null;
      /* نفس السجل ممكن يتكتب مرتين (حفظ مكرر) — منعدّهوش مرتين */
      var dkey = [code, at, mode, correct ? 1 : 0].join("|");
      if (seen[dkey]) { continue; }
      seen[dkey] = 1;
      out.push({
        at: at,
        code: code,
        subjectId: subjectId,
        lessonId: lessonIdOf(rec, item, subjectId),
        correct: correct,
        secs: secs,
        mode: mode,
        type: rec.type != null ? String(rec.type) : (item && item.type ? item.type : null),
        sessionId: rec.sessionId != null ? String(rec.sessionId) : null,
        declaredAttemptNo: rec.attemptNo != null && isFinite(Number(rec.attemptNo)) ? Number(rec.attemptNo) : null,
        afterExplanation: rec.afterExplanation === true
      });
    }
    out.sort(function (a, b) {
      return a.at - b.at || (String(a.code) < String(b.code) ? -1 : String(a.code) > String(b.code) ? 1 : 0);
    });
    return { answers: out, skipped: skipped, duplicates: raw.length - out.length - skipped };
  }

  /* ---------- تجميع ---------- */
  function groupBy(arr, keyFn) {
    var map = {}, order = [];
    for (var i = 0; i < arr.length; i++) {
      var k = keyFn(arr[i]);
      if (k == null) continue;
      if (!map[k]) { map[k] = []; order.push(k); }
      map[k].push(arr[i]);
    }
    return { map: map, keys: order };
  }

  function statsOf(arr, minAnswers, minQuestions) {
    var answered = arr.length, correct = 0;
    var codes = {}, first = { n: 0, ok: 0 }, firstSeen = {};
    for (var i = 0; i < arr.length; i++) {
      var a = arr[i];
      if (a.correct) correct++;
      if (a.code != null) codes[a.code] = 1;
      /* أول محاولة = أول ظهور للسؤال في السجل (أو attemptNo = 1 لو التطبيق كتبها) */
      var isFirst = a.declaredAttemptNo != null ? a.declaredAttemptNo === 1 : !firstSeen[a.code];
      if (a.code != null && !firstSeen[a.code]) firstSeen[a.code] = 1;
      if (isFirst) { first.n++; if (a.correct) first.ok++; }
    }
    var questions = Object.keys(codes).length;
    var accuracy = answered >= minAnswers ? ratio(correct, answered) : null;
    var sufficient = accuracy != null && questions >= (minQuestions || 1);
    return {
      answered: answered,
      questions: questions,
      correct: correct,
      wrong: answered - correct,
      accuracy: r3(accuracy),
      accuracyShown: sufficient,
      firstTry: { answered: first.n, correct: first.ok, accuracy: r3(first.n ? ratio(first.ok, first.n) : null) },
      lastAt: arr.length ? arr[arr.length - 1].at : null
    };
  }

  /* ---------- مستوى الإتقان ---------- */
  function masteryOf(stats, lastCorrect) {
    var rule = "الإتقان بيتحسب لما الدرس يبقى فيه " + RULES.minLessonAnswers +
      " محاولات على " + RULES.minLessonQuestions + " أسئلة مختلفة على الأقل. الدرجة = " +
      (RULES.mastery.weightAccuracy * 100) + "% نسبة الصح + " +
      (RULES.mastery.weightFirstTry * 100) + "% نسبة الصح من أول محاولة. " +
      "قوي ≥ " + (RULES.mastery.strong * 100) + "، متوسط ≥ " + (RULES.mastery.medium * 100) + "، أقل من كده ضعيف" +
      (RULES.downgradeOnLastWrong ? "، ولو آخر محاولة غلط بينزل درجة واحدة." : ".");
    if (stats.answered < RULES.minLessonAnswers || stats.questions < RULES.minLessonQuestions) {
      return {
        level: null,
        score: null,
        downgraded: false,
        rule: rule,
        insufficientReason: "بيانات غير كافية: " + stats.answered + " محاولة على " + stats.questions +
          " سؤال (المطلوب " + RULES.minLessonAnswers + " محاولة على " + RULES.minLessonQuestions + " سؤال)"
      };
    }
    var score = RULES.mastery.weightAccuracy * stats.accuracy +
      RULES.mastery.weightFirstTry * (stats.firstTry.accuracy == null ? stats.accuracy : stats.firstTry.accuracy);
    var level = score >= RULES.mastery.strong ? "قوي" : (score >= RULES.mastery.medium ? "متوسط" : "ضعيف");
    var downgraded = false;
    if (RULES.downgradeOnLastWrong && lastCorrect === false) {
      if (level === "قوي") { level = "متوسط"; downgraded = true; }
      else if (level === "متوسط") { level = "ضعيف"; downgraded = true; }
    }
    return { level: level, score: r3(score), downgraded: downgraded, rule: rule };
  }

  /* ---------- تغطية المنهج: كام سؤال من كل درس اتحل ---------- */
  function buildCoverage(answers, items, lessonsInput) {
    var itemsByLesson = {}, itemsBySubject = {}, lessonSubject = {};
    if (items) {
      Object.keys(items).forEach(function (code) {
        var it = items[code];
        if (!it) return;
        var sid = it.subjectId != null ? String(it.subjectId) : UNKNOWN_SUBJECT;
        var lid = lessonIdOf(it, it, sid);
        if (!itemsByLesson[lid]) itemsByLesson[lid] = {};
        itemsByLesson[lid][code] = 1;
        lessonSubject[lid] = sid;
        if (!itemsBySubject[sid]) itemsBySubject[sid] = {};
        itemsBySubject[sid][code] = 1;
      });
    }
    var solvedByLesson = {}, solvedBySubject = {};
    answers.forEach(function (a) {
      if (a.code == null) return;
      if (!solvedByLesson[a.lessonId]) solvedByLesson[a.lessonId] = {};
      solvedByLesson[a.lessonId][a.code] = 1;
      if (!solvedBySubject[a.subjectId]) solvedBySubject[a.subjectId] = {};
      solvedBySubject[a.subjectId][a.code] = 1;
    });

    var declared = {};
    (lessonsInput || []).forEach(function (l) {
      if (!l) return;
      var sid = String(l.subjectId != null ? l.subjectId : UNKNOWN_SUBJECT);
      var lid = asciiDigits(String(l.id != null ? l.id : (l.lessonId != null ? l.lessonId : l.key != null ? l.key : "")));
      if (!lid) return;
      declared[lid] = { subjectId: sid, name: l.name || l.title || null, questionCount: l.questionCount != null ? Number(l.questionCount) : null };
    });

    var lessonIds = {};
    Object.keys(itemsByLesson).forEach(function (k) { lessonIds[k] = 1; });
    Object.keys(solvedByLesson).forEach(function (k) { lessonIds[k] = 1; });
    Object.keys(declared).forEach(function (k) { lessonIds[k] = 1; });

    var byLesson = Object.keys(lessonIds).sort().map(function (lid) {
      var d = declared[lid] || null;
      var total = itemsByLesson[lid] ? Object.keys(itemsByLesson[lid]).length : (d && d.questionCount != null ? d.questionCount : null);
      var solved = solvedByLesson[lid] ? Object.keys(solvedByLesson[lid]).length : 0;
      var sid = d ? d.subjectId : lessonSubject[lid];
      if (!sid) {
        var found = answers.filter(function (a) { return a.lessonId === lid; })[0];
        sid = found ? found.subjectId : UNKNOWN_SUBJECT;
      }
      return {
        subjectId: sid,
        lessonId: lid,
        name: d && d.name ? d.name : null,
        solvedQuestions: solved,
        totalQuestions: total,
        coverage: total ? r3(Math.min(1, ratio(solved, total))) : null,
        note: total ? null : "إجمالي أسئلة الدرس مش معروف (مفيش بيانات أسئلة للدرس ده)"
      };
    });

    var subjectIds = {};
    Object.keys(itemsBySubject).forEach(function (k) { subjectIds[k] = 1; });
    Object.keys(solvedBySubject).forEach(function (k) { subjectIds[k] = 1; });
    byLesson.forEach(function (l) { subjectIds[l.subjectId] = 1; });

    var bySubject = Object.keys(subjectIds).sort().map(function (sid) {
      var total = itemsBySubject[sid] ? Object.keys(itemsBySubject[sid]).length : null;
      var solved = solvedBySubject[sid] ? Object.keys(solvedBySubject[sid]).length : 0;
      return {
        subjectId: sid,
        solvedQuestions: solved,
        totalQuestions: total,
        coverage: total ? r3(Math.min(1, ratio(solved, total))) : null
      };
    });

    var totalAll = items ? Object.keys(items).length : null;
    var solvedAll = {};
    answers.forEach(function (a) { if (a.code != null) solvedAll[a.code] = 1; });
    return {
      byLesson: byLesson,
      bySubject: bySubject,
      overall: {
        solvedQuestions: Object.keys(solvedAll).length,
        totalQuestions: totalAll,
        coverage: totalAll ? r3(Math.min(1, ratio(Object.keys(solvedAll).length, totalAll))) : null
      }
    };
  }

  /* ---------- التقرير ---------- */
  function insufficientReport(reason, message, extra) {
    var rep = {
      ok: true,
      sufficient: false,
      version: VERSION,
      reason: reason,
      message: message,
      rules: RULES,
      totals: { answers: 0, questions: 0, subjects: 0, lessons: 0 },
      subjects: [],
      lessons: [],
      repeatedWrong: [],
      coverage: null
    };
    if (extra) Object.keys(extra).forEach(function (k) { rep[k] = extra[k]; });
    return rep;
  }

  function build(input, options) {
    var opt = options || {};
    var src = input || {};
    var items = src.items || src.ITEMS || null;
    var normalized = normalizeLog(src.log || src.answers || [], items);
    var answers = normalized.answers;

    if (!answers.length) {
      return insufficientReport(
        "NO_DATA",
        "بيانات غير كافية: مفيش أي إجابة محفوظة لسه. ابدأي بحل أول تدريب، وبعدها الأرقام هتظهر هنا.",
        { skipped: normalized.skipped, duplicates: normalized.duplicates }
      );
    }

    var now = toMs(opt.now != null ? opt.now : src.now);
    if (now == null) now = answers[answers.length - 1].at;

    var subjectNames = {};
    (src.subjects || []).forEach(function (s) {
      if (!s) return;
      var id = String(s.id != null ? s.id : s.subjectId);
      subjectNames[id] = s.name || s.title || id;
    });
    (src.lessons || []).forEach(function (l) {
      if (l && l.subjectName && l.subjectId != null) subjectNames[String(l.subjectId)] = l.subjectName;
    });

    var bySubject = groupBy(answers, function (a) { return a.subjectId; });
    var byLesson = groupBy(answers, function (a) { return a.lessonId; });

    var subjects = bySubject.keys.sort().map(function (sid) {
      var arr = bySubject.map[sid];
      var st = statsOf(arr, RULES.minSubjectAnswers, 1);
      var tm = timeOf(arr);
      return {
        subjectId: sid,
        name: subjectNames[sid] || sid,
        answered: st.answered,
        questions: st.questions,
        correct: st.correct,
        wrong: st.wrong,
        accuracy: st.accuracy,
        accuracyShown: st.accuracyShown,
        firstTryAccuracy: st.firstTry.accuracy,
        avgSecs: tm.avgSecs,
        secsCount: tm.secsCount,
        trend: trendOf(arr, now),
        lastActivity: iso(st.lastAt),
        note: st.accuracyShown ? null : "نسبة الصح مش بتتعرض قبل " + RULES.minSubjectAnswers + " محاولات (عندها " + st.answered + ")"
      };
    });

    var lessonNames = {};
    (src.lessons || []).forEach(function (l) {
      if (!l) return;
      var lid = asciiDigits(String(l.id != null ? l.id : (l.lessonId != null ? l.lessonId : l.key != null ? l.key : "")));
      if (lid) lessonNames[lid] = l.name || l.title || null;
    });

    var lessons = byLesson.keys.sort().map(function (lid) {
      var arr = byLesson.map[lid];
      var st = statsOf(arr, RULES.minLessonAnswers, RULES.minLessonQuestions);
      var last = arr[arr.length - 1];
      var mastery = masteryOf(st, last.correct);
      var tm = timeOf(arr);
      return {
        subjectId: arr[0].subjectId,
        lessonId: lid,
        name: lessonNames[lid] || null,
        answered: st.answered,
        questions: st.questions,
        correct: st.correct,
        wrong: st.wrong,
        accuracy: st.accuracy,
        accuracyShown: st.accuracyShown,
        firstTryAccuracy: st.firstTry.accuracy,
        avgSecs: tm.avgSecs,
        secsCount: tm.secsCount,
        trend: trendOf(arr, now),
        masteryLevel: mastery.level,
        masteryScore: mastery.score,
        masteryDowngraded: mastery.downgraded,
        masteryRule: mastery.rule,
        masteryNote: mastery.insufficientReason || null,
        lastActivity: iso(st.lastAt)
      };
    }).sort(function (a, b) {
      /* الدروس الضعيفة الأول، وبعدها الأقل محاولات */
      var rank = { "ضعيف": 0, "متوسط": 1, "قوي": 2 };
      var ra = a.masteryLevel ? rank[a.masteryLevel] : 3;
      var rb = b.masteryLevel ? rank[b.masteryLevel] : 3;
      return ra - rb || b.answered - a.answered || (a.lessonId < b.lessonId ? -1 : 1);
    });

    /* الأسئلة اللي اتغلط فيها أكتر من مرة */
    var byQuestion = groupBy(answers, function (a) { return a.code; });
    var repeatedWrong = byQuestion.keys.map(function (code) {
      var arr = byQuestion.map[code];
      var wrongArr = arr.filter(function (a) { return !a.correct; });
      if (wrongArr.length < RULES.repeatedWrongCount) return null;
      var item = itemOf(items, code);
      return {
        code: code,
        text: item && item.text ? String(item.text) : null,
        subjectId: arr[0].subjectId,
        lessonId: arr[0].lessonId,
        type: item && item.type ? item.type : (arr[0].type || null),
        attempts: arr.length,
        wrongCount: wrongArr.length,
        correctCount: arr.length - wrongArr.length,
        wrongRatio: r3(ratio(wrongArr.length, arr.length)),
        firstWrongAt: iso(wrongArr[0].at),
        lastWrongAt: iso(wrongArr[wrongArr.length - 1].at),
        lastWasCorrect: arr[arr.length - 1].correct
      };
    }).filter(Boolean).sort(function (a, b) {
      return b.wrongCount - a.wrongCount ||
        Date.parse(b.lastWrongAt) - Date.parse(a.lastWrongAt) ||
        (a.code < b.code ? -1 : 1);
    });

    var coverage = buildCoverage(answers, items, src.lessons);

    var totals = {
      answers: answers.length,
      questions: byQuestion.keys.length,
      subjects: subjects.filter(function (s) { return s.answered > 0; }).length,
      lessons: lessons.length,
      correct: answers.filter(function (a) { return a.correct; }).length,
      wrong: answers.filter(function (a) { return !a.correct; }).length,
      firstActivity: iso(answers[0].at),
      lastActivity: iso(answers[answers.length - 1].at)
    };
    totals.accuracy = totals.answers >= RULES.minSubjectAnswers ? r3(ratio(totals.correct, totals.answers)) : null;
    var allTime = timeOf(answers);
    totals.avgSecs = allTime.avgSecs;
    totals.secsCount = allTime.secsCount;
    totals.trend = trendOf(answers, now);

    return {
      ok: true,
      sufficient: true,
      version: VERSION,
      generatedFor: iso(now),
      rules: RULES,
      totals: totals,
      subjects: subjects,
      lessons: lessons,
      repeatedWrong: repeatedWrong,
      coverage: coverage,
      inputHealth: {
        answersIn: Array.isArray(src.log || src.answers) ? (src.log || src.answers).length : 0,
        answersUsed: answers.length,
        skipped: normalized.skipped,
        duplicates: normalized.duplicates,
        itemsIndexed: items ? Object.keys(items).length : 0
      }
    };
  }

  return { build: build, VERSION: VERSION, RULES: RULES };
});
