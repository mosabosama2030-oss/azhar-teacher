/* analytics-insights.js — استنتاجات من سجل الإجابات، بجُمل عربية مفهومة.
 *
 * نقي، بدون أي اعتماديات، حتمي: نفس السجل يعطي نفس الجُمل بالترتيب.
 * لا يلمس الواجهة ولا التخزين ولا يعدّل أي مؤشر — بيقرأ ويطلّع كلام.
 *
 * المدخل: { log | answers: [...], subjects?: [...], sessions?: [...], now? }
 *         واختياري: report = مخرجات AzhariAnalytics.analyze (بيستخدم subjects و now لو موجودين)
 * المخرج: { items: [...], skipped: [...], emptyReason, answers }
 *         كل item: { id, type, ar, numbers, evidence, strength }
 *
 * قاعدة صارمة: مفيش جملة من غير عتبة صريحة وعدد أدنى. لو الشرط مش متحقق،
 * الجملة متطلعش خالص، والسبب بيتسجل في skipped.
 *
 * API:
 *   AzhariInsights.insights(input, options) -> result
 *   AzhariInsights.lines(result) -> ["جملة", ...]
 *   AzhariInsights.RULES, AzhariInsights.VERSION
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.AzhariInsights = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VERSION = "1.0.0";

  /* ---------- العتبات: كل قاعدة ليها حد أدنى للعدد وحد أدنى للفرق ---------- */
  var RULES = {
    minAnswers: 20,          /* أقل عدد إجابات: تحت كده مفيش أي استنتاج */
    subject: { minN: 10, minGap: 0.12, minZ: 1.96 },      /* مادة أقوى/أضعف من المتوسط */
    lesson: { minN: 8, minErr: 0.40, minGap: 0.20 },      /* درس نسبة الغلط فيه أعلى */
    repeatQuestion: { minAttempts: 3, minWrong: 2, minErr: 0.60 }, /* نفس السؤال بيتكرر غلطه */
    repeatType: { minN: 10, minGap: 0.20 },               /* نفس نوع السؤال */
    band: { minN: 12, minGap: 0.15, minZ: 1.96 },         /* وقتين مختلفين (صبح/ليل) */
    trend: { window: 20, half: 10, minGap: 0.20 },        /* تسارع/تباطؤ آخر N إجابة */
    fatigue: { minSessionAnswers: 8, minSessions: 3, minQuarterN: 12, minDrop: 0.15, minDrops: 3 },
    strength: { minN: 8, minGapAbove: 0.10, maxTimeRatio: 0.75, minTimed: 20 }
  };

  /* ---------- أدوات ---------- */
  function num(v) {
    if (v === null || v === undefined || v === "") return null;
    var n = typeof v === "number" ? v : parseFloat(String(v).replace(/[^\d.\-]/g, ""));
    return isFinite(n) ? n : null;
  }
  function msOf(v) {
    if (v == null) return null;
    if (typeof v === "number") return v > 1e11 ? v : (v > 1e9 ? v * 1000 : v);
    var t = Date.parse(v);
    return isNaN(t) ? null : t;
  }
  function r2(x) { return x == null ? null : Math.round(x * 100) / 100; }
  function pct(x) { return x == null ? null : Math.round(x * 100) + "٪"; }
  function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; }
  function mean(a) { return a.length ? sum(a) / a.length : null; }
  function median(a) {
    if (!a.length) return null;
    var b = a.slice().sort(function (x, y) { return x - y; }), m = b.length >> 1;
    return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
  }
  function accuracy(arr) {
    var n = arr.length, ok = 0;
    for (var i = 0; i < n; i++) if (arr[i].correct) ok++;
    return { n: n, ok: ok, p: n ? ok / n : null, err: n ? (n - ok) / n : null };
  }
  /* اختبار فرق نسبتين (z): هل الفرق ده أكبر من الصدفة؟ */
  function zTwoProp(ok1, n1, ok2, n2) {
    if (!n1 || !n2) return null;
    var p = (ok1 + ok2) / (n1 + n2);
    var se = Math.sqrt(p * (1 - p) * (1 / n1 + 1 / n2));
    if (!se) return null;
    return (ok1 / n1 - ok2 / n2) / se;
  }
  function groupBy(arr, keyFn) {
    var map = {}, keys = [];
    for (var i = 0; i < arr.length; i++) {
      var k = keyFn(arr[i]);
      if (k == null) continue;
      if (!map[k]) { map[k] = []; keys.push(k); }
      map[k].push(arr[i]);
    }
    return { map: map, keys: keys };
  }
  /* جمع عربي بسيط: ١ مرة، ٢ مرتين، ٣ مرات */
  function timesAr(n) { return n === 1 ? "مرة واحدة" : (n === 2 ? "مرتين" : n + " مرات"); }
  function triesAr(n) { return n === 1 ? "محاولة واحدة" : (n === 2 ? "محاولتين" : n + " محاولات"); }
  function answersAr(n) { return n === 1 ? "إجابة واحدة" : (n === 2 ? "إجابتين" : n + " إجابات"); }
  /* اسم درس مقروء: lessonId زي "arabic1:p:8" يبقى «صفحة 8» */
  function lessonLabel(id) {
    if (id == null) return "درس غير محدد";
    var m = String(id).match(/:p:(.+)$/);
    if (m) return "صفحة " + m[1];
    return String(id);
  }

  /* ---------- تطبيع السجل ---------- */
  var BANDS = { morning: "الصبح", afternoon: "بعد الضهر", evening: "بالليل بدري", night: "بالليل متأخر" };
  function bandOf(h) {
    if (h >= 5 && h < 12) return "morning";
    if (h >= 12 && h < 17) return "afternoon";
    if (h >= 17 && h < 21) return "evening";
    return "night";
  }
  function normAnswers(input) {
    var raw = (input && (input.log || input.answers)) || [];
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var a = raw[i];
      if (!a || typeof a !== "object") continue;
      var at = msOf(a.at != null ? a.at : (a.timestamp != null ? a.timestamp : a.ts));
      if (at == null) continue;
      var ms = num(a.ms);
      var secs = num(a.secs != null ? a.secs : a.seconds);
      if (ms == null && secs != null) ms = secs * 1000;
      if (ms != null && ms <= 0) ms = null;
      var subjectId = a.subjectId != null ? String(a.subjectId) : (a.subject != null ? String(a.subject) : null);
      var lessonId = a.lessonId != null ? String(a.lessonId)
        : (a.lesson != null ? String(a.lesson)
          : (a.quizId != null ? String(a.quizId) : (a.code ? String(a.code).split(":")[0] : null)));
      if (lessonId != null) lessonId = lessonId.replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); });
      var qid = a.questionId != null ? String(a.questionId) : (a.code != null ? String(a.code) : (a.id != null ? String(a.id) : "q" + i));
      var h = new Date(at).getHours();
      out.push({
        at: at, hour: h, band: bandOf(h),
        subjectId: subjectId, lessonId: lessonId, questionId: qid,
        correct: a.correct === true || a.correct === 1 || a.ok === true || a.right === true,
        ms: ms,
        sessionId: a.sessionId != null ? String(a.sessionId) : null,
        /* نوع السؤال: من السجل لو موجود، وإلا من نمط الجلسة */
        qtype: a.type != null ? String(a.type) : (a.mode === "essay" ? "essay" : (a.mode ? String(a.mode) : null)),
        mode: a.mode || null,
        index: num(a.index != null ? a.index : a.pos)
      });
    }
    out.sort(function (x, y) { return x.at - y.at; });
    return out;
  }
  function nameOf(input, sid) {
    var subs = (input && input.subjects) || [];
    for (var i = 0; i < subs.length; i++) {
      var id = subs[i] && (subs[i].id != null ? subs[i].id : subs[i].subjectId);
      if (String(id) === String(sid)) return subs[i].name || subs[i].title || String(sid);
    }
    if (input && input.report && input.report.metrics && input.report.metrics.progress) {
      var s = input.report.metrics.progress.subjects;
      for (var j = 0; j < s.length; j++) if (String(s[j].subjectId) === String(sid)) return s[j].name || String(sid);
    }
    return String(sid);
  }

  /* ---------- الجلسات: sessionId، وإلا فجوة أكبر من ٣٠ دقيقة ---------- */
  var SESSION_GAP_MS = 30 * 60000;
  function buildSessions(answers) {
    var sessions = [], current = null;
    var explicit = answers.filter(function (a) { return a.sessionId; });
    if (explicit.length === answers.length) {
      var g = groupBy(answers, function (a) { return a.sessionId; });
      return g.keys.map(function (k) { return { id: k, answers: g.map[k] }; });
    }
    for (var i = 0; i < answers.length; i++) {
      var a = answers[i];
      if (!current || (a.sessionId && current.id && a.sessionId !== current.id) ||
          (a.at - current.last) > SESSION_GAP_MS) {
        current = { id: a.sessionId || ("s" + a.at), answers: [], last: a.at };
        sessions.push(current);
      }
      current.answers.push(a);
      current.last = a.at;
    }
    return sessions;
  }

  /* ---------- ١) مادة أقوى/أضعف من المتوسط ---------- */
  function ruleSubjectVsAverage(answers, input, R) {
    var out = [];
    var overall = accuracy(answers);
    if (overall.n < R.minAnswers) return out;
    var g = groupBy(answers, function (a) { return a.subjectId; });
    var rows = g.keys.map(function (k) {
      var acc = accuracy(g.map[k]);
      return { subjectId: k, name: nameOf(input, k), n: acc.n, ok: acc.ok, p: acc.p };
    }).filter(function (r) { return r.n >= R.subject.minN; });
    if (rows.length < 2) return out;
    rows.sort(function (x, y) { return y.p - x.p; });
    var best = rows[0], worst = rows[rows.length - 1];
    [{ row: best, dir: "أقوى", sign: 1 }, { row: worst, dir: "أضعف", sign: -1 }]
      .forEach(function (c) {
        var restN = overall.n - c.row.n;
        if (restN <= 0) return;
        var restAcc = (overall.ok - c.row.ok) / restN;
        /* الفرق المعتبر: بين المادة وباقي المواد، مش بينها وبين المتوسط اللي هي نفسها جزء منه */
        var gap = c.row.p - restAcc;
        if (c.sign === 1 && gap < R.subject.minGap) return;
        if (c.sign === -1 && -gap < R.subject.minGap) return;
        var z = zTwoProp(c.row.ok, c.row.n, overall.ok - c.row.ok, restN);
        if (z == null || Math.abs(z) < R.subject.minZ) return;
        out.push({
          id: "subject-" + (c.sign === 1 ? "strong-" : "weak-") + c.row.subjectId,
          type: "subject-vs-average",
          ar: "مادة «" + c.row.name + "» " + c.dir + " من متوسطك: " + c.row.ok + " صح من " + c.row.n +
            " (" + pct(c.row.p) + ") مقابل " + pct(restAcc) + " في باقي المواد (" + restN + " سؤال)، " +
            "فرق " + Math.round(Math.abs(gap) * 100) + " نقطة (z=" + r2(Math.abs(z)) + ").",
          numbers: { subjectAccuracy: r2(c.row.p), restAccuracy: r2(restAcc), gap: r2(Math.abs(gap)), z: r2(Math.abs(z)), n: c.row.n, restN: restN },
          evidence: { subjectId: c.row.subjectId, ok: c.row.ok, n: c.row.n, overallOk: overall.ok, overallN: overall.n },
          strength: Math.min(1, Math.abs(gap) * 2)
        });
      });
    return out;
  }

  /* ---------- ٢) درس نسبة الغلط فيه أعلى بفارق واضح ---------- */
  function ruleLessonError(answers, input, R) {
    var out = [];
    if (answers.length < R.minAnswers) return out;
    var g = groupBy(answers, function (a) { return (a.subjectId || "") + "|" + (a.lessonId || ""); });
    var rows = g.keys.map(function (k) {
      var arr = g.map[k], acc = accuracy(arr);
      return { key: k, subjectId: arr[0].subjectId, lessonId: arr[0].lessonId, n: acc.n, ok: acc.ok, err: acc.err };
    }).filter(function (r) { return r.n >= R.lesson.minN; });
    if (rows.length < 2) return out;
    rows.sort(function (x, y) { return y.err - x.err; });
    var top = rows[0];
    if (top.err < R.lesson.minErr) return out;
    var others = rows.slice(1);
    var otherN = sum(others.map(function (r) { return r.n; }));
    var otherWrong = sum(others.map(function (r) { return r.n - r.ok; }));
    var otherErr = otherN ? otherWrong / otherN : null;
    if (otherErr == null) return out;
    var gap = top.err - otherErr;
    if (gap < R.lesson.minGap) return out;
    var z = zTwoProp(top.n - top.ok, top.n, otherWrong, otherN);
    if (z == null || z < R.band.minZ) return out;
    out.push({
      id: "lesson-error-" + top.key,
      type: "lesson-error",
      ar: "درس «" + lessonLabel(top.lessonId) + "» في " + nameOf(input, top.subjectId) + " نسبة الغلط فيه " + pct(top.err) +
        " (" + (top.n - top.ok) + " غلط من " + top.n + ")، وباقي الدروس " + pct(otherErr) + " (" + otherWrong + " من " + otherN +
        "). الفرق " + Math.round(gap * 100) + " نقطة (z=" + r2(z) + ").",
      numbers: { lessonErrorRate: r2(top.err), otherErrorRate: r2(otherErr), gap: r2(gap), z: r2(z), n: top.n, otherN: otherN },
      evidence: { subjectId: top.subjectId, lessonId: top.lessonId, ok: top.ok, n: top.n },
      strength: Math.min(1, gap * 2)
    });
    return out;
  }

  /* ---------- ٣) نمط سؤال بيتكرر فيه الغلط ---------- */
  function ruleRepeatPattern(answers, input, R) {
    var out = [];
    if (answers.length < R.minAnswers) return out;

    /* (أ) نفس السؤال: ٣ محاولات على الأقل، غلطتين على الأقل، ونسبة غلط ≥ ٦٠٪ */
    var gq = groupBy(answers, function (a) { return a.subjectId + "|" + a.questionId; });
    gq.keys.forEach(function (k) {
      var arr = gq.map[k], acc = accuracy(arr);
      if (acc.n < R.repeatQuestion.minAttempts) return;
      if ((arr.length - acc.ok) < R.repeatQuestion.minWrong) return;
      if (acc.err < R.repeatQuestion.minErr) return;
      out.push({
        id: "repeat-question-" + k,
        type: "repeat-question",
        ar: "سؤال «" + arr[0].questionId + "» في " + nameOf(input, arr[0].subjectId) + " غلطتيه " +
          timesAr(arr.length - acc.ok) + " من " + triesAr(arr.length) + " (" + pct(acc.err) + "). ده مش صدفة، ده سؤال محتاج إعادة شرح.",
        numbers: { attempts: arr.length, wrong: arr.length - acc.ok, errorRate: r2(acc.err) },
        evidence: { subjectId: arr[0].subjectId, questionId: arr[0].questionId },
        strength: Math.min(1, acc.err)
      });
    });

    /* (ب) نفس نوع السؤال: نوعين على الأقل، كل نوع ≥ ١٠ إجابات، وفرق الغلط ≥ ٢٠ نقطة */
    var gt = groupBy(answers, function (a) { return a.qtype; });
    var types = gt.keys.map(function (k) {
      var acc = accuracy(gt.map[k]);
      return { type: k, n: acc.n, ok: acc.ok, err: acc.err };
    }).filter(function (r) { return r.n >= R.repeatType.minN; });
    if (types.length >= 2) {
      types.sort(function (x, y) { return y.err - x.err; });
      var bad = types[0], good = types[1];
      var gap = bad.err - good.err;
      if (gap >= R.repeatType.minGap) {
        var label = { essay: "المقالي", mcq: "الاختيار من متعدد", practice: "التدريب", mock: "الامتحان التجريبي" };
        var bName = label[bad.type] || bad.type, gName = label[good.type] || good.type;
        out.push({
          id: "repeat-type-" + bad.type,
          type: "repeat-question",
          ar: "الغلط بيتكرر في أسئلة «" + bName + "»: " + pct(bad.err) + " غلط (" + (bad.n - bad.ok) + " من " + bad.n +
            ") مقابل " + pct(good.err) + " في «" + gName + "» (" + (good.n - good.ok) + " من " + good.n + "). الفرق " + Math.round(gap * 100) + " نقطة.",
          numbers: { badType: bad.type, badErrorRate: r2(bad.err), goodType: good.type, goodErrorRate: r2(good.err), gap: r2(gap), badN: bad.n, goodN: good.n },
          evidence: { types: types },
          strength: Math.min(1, gap * 2)
        });
      }
    }

    /* (ج) نفس الدرس: ٤ أخطاء على الأقل ونسبة غلط ≥ ٦٠٪، وبحد أقصى درسين */
    var gl = groupBy(answers, function (a) { return (a.subjectId || "") + "|" + (a.lessonId || ""); });
    var lessonRows = gl.keys.map(function (k) {
      var arr = gl.map[k], acc = accuracy(arr);
      return { key: k, arr: arr, acc: acc, wrong: arr.length - acc.ok };
    }).filter(function (r) {
      return r.arr.length >= R.lesson.minN && r.wrong >= 4 && r.acc.err >= 0.6;
    }).sort(function (x, y) { return y.acc.err - x.acc.err; }).slice(0, 2);
    lessonRows.forEach(function (r) {
      out.push({
        id: "repeat-lesson-" + r.key,
        type: "repeat-question",
        ar: "الغلط متكرر في درس «" + lessonLabel(r.arr[0].lessonId) + "» (" + nameOf(input, r.arr[0].subjectId) + "): " +
          r.wrong + " غلط من " + r.arr.length + " إجابة (" + pct(r.acc.err) + ").",
        numbers: { n: r.arr.length, wrong: r.wrong, errorRate: r2(r.acc.err) },
        evidence: { subjectId: r.arr[0].subjectId, lessonId: r.arr[0].lessonId },
        strength: Math.min(1, r.acc.err)
      });
    });
    return out;
  }

  /* ---------- ٤) فرق بين وقتين (صبح/ليل) ---------- */
  function ruleTimeBand(answers, input, R) {
    var out = [];
    if (answers.length < R.minAnswers) return out;
    var g = groupBy(answers, function (a) { return a.band; });
    var rows = g.keys.map(function (k) {
      var acc = accuracy(g.map[k]);
      return { band: k, label: BANDS[k] || k, n: acc.n, ok: acc.ok, p: acc.p };
    }).filter(function (r) { return r.n >= R.band.minN; });
    if (rows.length < 2) return out;
    rows.sort(function (x, y) { return y.p - x.p; });
    var best = rows[0], worst = rows[rows.length - 1];
    var gap = best.p - worst.p;
    if (gap < R.band.minGap) return out;
    var z = zTwoProp(best.ok, best.n, worst.ok, worst.n);
    if (z == null || z < R.band.minZ) return out;
    out.push({
      id: "time-band-" + best.band + "-vs-" + worst.band,
      type: "time-band",
      ar: "أداؤك " + best.label + " أحسن من " + worst.label + ": " + pct(best.p) + " (" + best.ok + " من " + best.n +
        ") مقابل " + pct(worst.p) + " (" + worst.ok + " من " + worst.n + "). الفرق " + Math.round(gap * 100) +
        " نقطة وواضح إحصائياً (z=" + r2(z) + ").",
      numbers: { bestBand: best.band, bestAccuracy: r2(best.p), bestN: best.n, worstBand: worst.band, worstAccuracy: r2(worst.p), worstN: worst.n, gap: r2(gap), z: r2(z) },
      evidence: { bands: rows },
      strength: Math.min(1, gap * 2)
    });
    return out;
  }

  /* ---------- ٥) تسارع أو تباطؤ في آخر N إجابة ---------- */
  function ruleTrend(answers, input, R) {
    var out = [];
    var W = R.trend.window;
    if (answers.length < W) return out;
    var tail = answers.slice(answers.length - W);
    var first = tail.slice(0, R.trend.half), second = tail.slice(R.trend.half);
    var a = accuracy(first), b = accuracy(second);
    if (a.n < R.trend.half || b.n < R.trend.half) return out;
    var gap = b.p - a.p;
    if (Math.abs(gap) < R.trend.minGap) return out;
    var z = zTwoProp(b.ok, b.n, a.ok, a.n);
    if (z == null || Math.abs(z) < R.band.minZ) return out;
    var up = gap > 0;
    out.push({
      id: "trend-" + (up ? "up" : "down"),
      type: "trend",
      ar: (up ? "مستواك بيتحسن" : "مستواك بينزل") + " في آخر " + W + " إجابة: أول " + answersAr(a.n) + " " + pct(a.p) +
        " (" + a.ok + " صح)، وآخر " + answersAr(b.n) + " " + pct(b.p) + " (" + b.ok + " صح). الفرق " +
        Math.round(Math.abs(gap) * 100) + " نقطة (z=" + r2(Math.abs(z)) + ").",
      numbers: { window: W, firstHalfAccuracy: r2(a.p), firstHalfN: a.n, secondHalfAccuracy: r2(b.p), secondHalfN: b.n, gap: r2(gap), z: r2(Math.abs(z)) },
      evidence: { up: up },
      strength: Math.min(1, Math.abs(gap) * 2)
    });
    return out;
  }

  /* ---------- ٦) تعب: آخر ربع الجلسة مقابل أولها ---------- */
  function ruleFatigue(answers, input, R) {
    var out = [];
    if (answers.length < R.minAnswers) return out;
    var sessions = buildSessions(answers).filter(function (s) { return s.answers.length >= R.fatigue.minSessionAnswers; });
    if (sessions.length < R.fatigue.minSessions) return out;
    var head = [], tail = [], perSession = [];
    sessions.forEach(function (s) {
      var n = s.answers.length;
      var q = Math.max(1, Math.floor(n / 4));
      var h = s.answers.slice(0, q), t = s.answers.slice(n - q);
      var ha = accuracy(h), ta = accuracy(t);
      head = head.concat(h); tail = tail.concat(t);
      perSession.push({ sessionId: s.id, head: ha.p, tail: ta.p, n: n });
    });
    if (head.length < R.fatigue.minQuarterN || tail.length < R.fatigue.minQuarterN) return out;
    var hAll = accuracy(head), tAll = accuracy(tail);
    var drop = hAll.p - tAll.p;
    if (drop < R.fatigue.minDrop) return out;
    /* لازم الهبوط يتكرر في جلسات كتير، وأكتر من الجلسات اللي اتحسنت */
    var dropped = 0, risen = 0;
    perSession.forEach(function (p) {
      if (p.tail <= p.head - 0.10) dropped++;
      else if (p.tail >= p.head + 0.10) risen++;
    });
    if (dropped < R.fatigue.minDrops) return out;
    if (dropped <= risen) return out;
    out.push({
      id: "fatigue-quarters",
      type: "fatigue",
      ar: "في آخر ربع الجلسة بتغلط أكتر: أول ربع " + pct(hAll.p) + " (" + hAll.ok + " من " + hAll.n + ")، وآخر ربع " +
        pct(tAll.p) + " (" + tAll.ok + " من " + tAll.n + "). الهبوط " + Math.round(drop * 100) + " نقطة، وحصل في " +
        dropped + " من " + perSession.length + " جلسة. يعني التعب بيبدأ جوه الجلسة نفسها.",
      numbers: { firstQuarterAccuracy: r2(hAll.p), firstQuarterN: hAll.n, lastQuarterAccuracy: r2(tAll.p), lastQuarterN: tAll.n, drop: r2(drop), sessions: perSession.length, sessionsDropped: dropped },
      evidence: { perSession: perSession },
      strength: Math.min(1, drop * 2)
    });
    return out;
  }

  /* ---------- ٧) نقطة قوة: دقة أعلى من المتوسط وسرعة أعلى ---------- */
  function ruleStrength(answers, input, R) {
    var out = [];
    if (answers.length < R.minAnswers) return out;
    var timed = answers.filter(function (a) { return a.ms != null; });
    if (timed.length < R.strength.minTimed) return out;
    var overallP = accuracy(answers).p;
    var globalMedian = median(timed.map(function (a) { return a.ms; }));
    if (!globalMedian) return out;

    function scan(keyFn, kind) {
      var g = groupBy(timed, keyFn);
      var best = null;
      g.keys.forEach(function (k) {
        var arr = g.map[k];
        if (arr.length < R.strength.minN) return;
        var acc = accuracy(arr);
        var med = median(arr.map(function (a) { return a.ms; }));
        var gap = acc.p - overallP;
        var ratio = med / globalMedian;
        if (gap < R.strength.minGapAbove) return;
        if (ratio > R.strength.maxTimeRatio) return;
        if (!best || gap - ratio > best.gap - best.ratio) {
          best = { key: k, n: arr.length, ok: acc.ok, p: acc.p, medianMs: med, gap: gap, ratio: ratio, subjectId: arr[0].subjectId, lessonId: arr[0].lessonId };
        }
      });
      if (!best) return;
      var secs = Math.round(best.medianMs / 1000);
      var gSecs = Math.round(globalMedian / 1000);
      out.push({
        id: "strength-" + kind + "-" + best.key,
        type: "strength",
        ar: "نقطة قوة في " + (kind === "lesson" ? "درس «" + lessonLabel(best.lessonId) + "» (" + nameOf(input, best.subjectId) + ")" : "مادة «" + nameOf(input, best.subjectId) + "»") +
          ": " + best.ok + " صح من " + best.n + " (" + pct(best.p) + "، أعلى من متوسطك " + pct(overallP) + ") وبزمن وسيط " +
          secs + " ثانية مقابل " + gSecs + " ثانية في العادي. المادة دي محتاجة مراجعة خفيفة بس.",
        numbers: { accuracy: r2(best.p), overallAccuracy: r2(overallP), gap: r2(best.gap), medianSecs: secs, overallMedianSecs: gSecs, timeRatio: r2(best.ratio), n: best.n },
        evidence: { kind: kind, subjectId: best.subjectId, lessonId: best.lessonId },
        strength: Math.min(1, best.gap * 2)
      });
    }
    scan(function (a) { return (a.subjectId || "") + "|" + (a.lessonId || ""); }, "lesson");
    scan(function (a) { return a.subjectId; }, "subject");
    return out;
  }

  /* ---------- التجميع ---------- */
  function insights(input, options) {
    var opt = options || {};
    var R = {};
    Object.keys(RULES).forEach(function (k) {
      R[k] = (typeof RULES[k] === "object" && RULES[k] !== null) ? Object.assign({}, RULES[k], (opt.rules && opt.rules[k]) || {}) : RULES[k];
    });
    var answers = normAnswers(input || {});
    var items = [];
    var skipped = [];

    if (answers.length < R.minAnswers) {
      skipped.push({ type: "all", reason: "عدد الإجابات أقل من الحد الأدنى", need: R.minAnswers, have: answers.length });
      return {
        version: VERSION, answers: answers.length, items: [],
        emptyReason: answers.length === 0
          ? "مفيش أي إجابة متسجلة، فمفيش حاجة تتحلل."
          : "السجل فيه " + answersAr(answers.length) + " بس، والحد الأدنى لأي استنتاج " + R.minAnswers + " إجابة. مفيش جمل هتطلع.",
        skipped: skipped
      };
    }

    var runs = [
      ["subject-vs-average", function () { return ruleSubjectVsAverage(answers, input, R); }],
      ["lesson-error", function () { return ruleLessonError(answers, input, R); }],
      ["repeat-question", function () { return ruleRepeatPattern(answers, input, R); }],
      ["time-band", function () { return ruleTimeBand(answers, input, R); }],
      ["trend", function () { return ruleTrend(answers, input, R); }],
      ["fatigue", function () { return ruleFatigue(answers, input, R); }],
      ["strength", function () { return ruleStrength(answers, input, R); }]
    ];
    runs.forEach(function (pair) {
      var found = pair[1]();
      if (!found.length) skipped.push({ type: pair[0], reason: "الشرط أو الحد الأدنى مش متحقق" });
      found.forEach(function (f) { items.push(f); });
    });

    /* متكررش نفس كلام الدرس: لو الدرس طلع في lesson-error، شيل نسخة repeat-lesson */
    var lessonErrorIds = {};
    items.forEach(function (i) { if (i.type === "lesson-error") lessonErrorIds[i.evidence.subjectId + "|" + i.evidence.lessonId] = 1; });
    items = items.filter(function (i) {
      return !(i.type === "repeat-question" && /^repeat-lesson-/.test(i.id) &&
        lessonErrorIds[i.evidence.subjectId + "|" + i.evidence.lessonId]);
    });

    /* ترتيب ثابت: أقوى دليل الأول، وبعدين نوع الاستنتاج */
    var order = ["lesson-error", "repeat-question", "subject-vs-average", "time-band", "fatigue", "trend", "strength"];
    items.sort(function (a, b) {
      if (b.strength !== a.strength) return b.strength - a.strength;
      return order.indexOf(a.type) - order.indexOf(b.type);
    });

    return {
      version: VERSION,
      answers: answers.length,
      items: items,
      skipped: skipped,
      emptyReason: items.length ? null : "البيانات كفاية عدداً (" + answers.length + " إجابة) بس مفيش نمط عدّى العتبات. مفيش جمل."
    };
  }

  function lines(result) {
    if (!result || !result.items) return [];
    return result.items.map(function (i) { return i.ar; });
  }

  return { VERSION: VERSION, RULES: RULES, insights: insights, lines: lines, _internals: { normAnswers: normAnswers, accuracy: accuracy, zTwoProp: zTwoProp, buildSessions: buildSessions, median: median } };
});
