/* export/model.js — يحوّل بيانات التطبيق (window.*) إلى نموذج تصدير واحد.
   لا يقرأ ملفات ولا يكتبها: مدخلات = كائنات البيانات، مخرجات = كائن ثابت الشكل.
   يعمل في Node 16 (Electron 22) وفي الاختبار من سطر الأوامر. */
"use strict";

var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
var OPT_LETTERS = ["أ", "ب", "ج", "د", "هـ", "و"];

function arNum(v) {
  return String(v).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
}

/* تنظيف نص للطباعة: إزالة محارف التحكم وتوحيد المسافات فقط، بلا أي تحويل للمحتوى */
function clean(s) {
  if (s == null) return "";
  return String(s)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .replace(/\u00A0/g, " ")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function cleanLines(arr) {
  if (!arr) return [];
  if (typeof arr === "string") return [clean(arr)];
  return arr.map(clean).filter(function (x) { return x !== ""; });
}

function slug(s) {
  return clean(s)
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/[\s]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function pad2(n) { return (n < 10 ? "0" : "") + n; }

function isoDay(d) {
  return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
}

function uniquePush(list, v) {
  v = clean(v);
  if (!v) return;
  for (var i = 0; i < list.length; i++) if (list[i] === v) return;
  list.push(v);
}

/* ---------- الأسئلة ---------- */
function answerOf(q) {
  /* السؤال المقالي إجابته في model، مش في answer */
  if (q.answer == null) {
    var mv = clean(q.model);
    if (mv) return { kind: "model", text: mv };
    return { kind: "none", text: "" };
  }
  if (typeof q.answer === "number") {
    var opt = (q.options || [])[q.answer];
    if (opt == null) return { kind: "none", text: "" };
    return { kind: "mcq", text: OPT_LETTERS[q.answer] + ") " + clean(opt) };
  }
  if (typeof q.answer === "string") {
    var t = clean(q.answer);
    if (!t) return { kind: "none", text: "" };
    return { kind: "text", text: t };
  }
  return { kind: "none", text: "" };
}

function questionRows(W) {
  var Q = W.QUIZZES || {};
  var order = Object.keys(Q);
  var perSubject = {};
  order.forEach(function (qid) {
    var quiz = Q[qid] || {};
    var sid = quiz.subjectId;
    if (!sid) return;
    var qs = quiz.questions || [];
    var rows = perSubject[sid] || (perSubject[sid] = []);
    qs.forEach(function (q, i) {
      var ans = answerOf(q);
      var opts = (q.options || []).map(function (o, oi) {
        return OPT_LETTERS[oi] + ") " + clean(o);
      }).filter(function (x) { return x.length > 2; });
      rows.push({
        code: qid + ":q" + (i + 1),
        quizId: qid,
        quizTitle: clean(quiz.title),
        quizSource: clean(quiz.source),
        type: q.type || "mcq",
        format: clean(q.format),
        text: clean(q.q),
        options: opts,
        answer: ans.text,
        answerKind: ans.kind,
        model: clean(q.model),
        rubric: (q.rubric || []).map(function (r) {
          return { point: clean(r.point), mark: r.mark == null ? null : r.mark };
        }).filter(function (r) { return r.point !== ""; }),
        explain: clean(q.explain),
        source: clean(q.source || quiz.source),
        page: clean(q.page),
        dup: !!q.dup,
        ev: clean(q.ev)
      });
    });
  });
  /* ترقيم متصل داخل المادة الواحدة، بترتيب البنك */
  Object.keys(perSubject).forEach(function (sid) {
    perSubject[sid].forEach(function (r, i) { r.n = i + 1; });
  });
  return perSubject;
}

/* ---------- الدروس ---------- */
function lessonsOf(W, sid) {
  var L = W.LESSONS || {};
  var S = W.SIMPLE_EXPLAIN || W.SIMPLE || {};
  var out = [];
  Object.keys(L).forEach(function (key) {
    if (key.split(":")[0] !== sid) return;
    var l = L[key] || {};
    var simple = S[key];
    out.push({
      key: key,
      title: clean(l.title),
      pages: clean(l.pages),
      source: clean(l.source),
      summary: cleanLines(l.summary),
      simple: cleanLines(simple)
    });
  });
  return out;
}

/* ---------- الفيديو ---------- */
function videosOf(W, sid) {
  var v = (W.VIDEOS && W.VIDEOS.items) || [];
  return v.filter(function (it) { return it && it.subjectId === sid; }).map(function (it, i) {
    return {
      id: clean(it.id),
      n: i + 1,
      teacher: clean(it.teacher),
      channel: clean(it.channel),
      track: it.track === "azhar" ? "أزهري" : (it.track === "عام" || it.track === "aam" ? "عام" : clean(it.track)),
      subjectLabel: clean(it.subjectLabel),
      series: clean(it.series),
      episode: it.episode == null ? null : Number(it.episode),
      totalEpisodes: it.totalEpisodes == null ? null : Number(it.totalEpisodes),
      title: clean(it.title),
      url: clean(it.url),
      duration: clean(it.duration),
      minute: clean(it.minute),
      summary: clean(it.summary),
      points: cleanLines(it.points),
      stressed: cleanLines(it.stressed),
      predicted: cleanLines(it.predicted),
      note: clean(it.note),
      sourceFile: clean(it.sourceFile)
    };
  });
}

/* ---------- الكتب الخارجية ---------- */
function externalsOf(W, sid) {
  var e = (W.EXTERNAL && W.EXTERNAL.items) || [];
  return e.filter(function (it) { return it && it.subjectId === sid; }).map(function (it, i) {
    return {
      id: clean(it.id),
      n: i + 1,
      book: clean(it.book),
      publisher: clean(it.publisher),
      pages: clean(it.pages),
      questionsCount: it.questionsCount == null ? null : Number(it.questionsCount),
      note: clean(it.note),
      licence: clean(it.licence),
      sourceUrl: clean(it.sourceUrl),
      sourceFile: clean(it.sourceFile)
    };
  });
}

/* ---------- النموذج ---------- */
function buildModel(W, opts) {
  opts = opts || {};
  var CONFIG = W.CONFIG || {};
  var SUBJECTS = W.SUBJECTS || [];
  var EXAMS = W.EXAMS || [];
  var OUTLINE = W.OUTLINE || {};
  var qBySubject = questionRows(W);
  var now = opts.now instanceof Date ? opts.now : new Date(opts.now || Date.now());

  var subjects = SUBJECTS.map(function (s, si) {
    var outline = OUTLINE[s.id] || null;
    var lessons = lessonsOf(W, s.id);
    var questions = qBySubject[s.id] || [];
    var videos = videosOf(W, s.id);
    var externals = externalsOf(W, s.id);
    var exam = EXAMS.filter(function (e) { return e.subjectId === s.id; })[0] || null;

    /* قائمة المصادر: كتب المادة + فهرس الكتاب + مصادر بنوك الأسئلة + الكتب الخارجية + قنوات الفيديو */
    var books = [], publishers = [], channels = [], quizSources = [];
    (s.books || []).forEach(function (b) {
      uniquePush(books, b.title + (b.madhhab ? " (مذهب " + ({ shafii: "شافعي", hanafi: "حنفي", maliki: "مالكي" }[b.madhhab] || b.madhhab) + ")" : ""));
    });
    if (outline && outline.book) uniquePush(books, outline.book);
    questions.forEach(function (q) { uniquePush(quizSources, q.quizSource); });
    externals.forEach(function (e) {
      uniquePush(books, e.book);
      uniquePush(publishers, e.publisher);
    });
    videos.forEach(function (v) {
      uniquePush(channels, v.channel + (v.teacher ? " — " + v.teacher : ""));
    });

    var missing = { source: 0, page: 0, answer: 0, options: 0 };
    questions.forEach(function (q) {
      if (!q.source) missing.source++;
      if (!q.page) missing.page++;
      if (!q.answer) missing.answer++;
      if (q.type === "mcq" && !q.options.length) missing.options++;
    });

    return {
      index: si,
      id: s.id,
      name: clean(s.name),
      icon: clean(s.icon),
      status: clean(s.status),
      weight: s.weight,
      weak: !!s.weak,
      optional: !!s.optional,
      exam: exam ? {
        date: clean(exam.date), weekday: clean(exam.weekday), title: clean(exam.title),
        start: clean(exam.start), end: clean(exam.end), verified: !!exam.verified
      } : null,
      outline: outline ? {
        book: clean(outline.book),
        termScope: clean(outline.termScope),
        verified: !!outline.verified,
        note: clean(outline.note),
        units: (outline.units || []).map(function (u) {
          return {
            title: clean(u.title),
            page: u.page == null ? null : u.page,
            lessons: (u.lessons || []).map(function (l) {
              return { title: clean(l.title), page: l.page == null ? null : l.page };
            })
          };
        })
      } : null,
      books: books,
      publishers: publishers,
      channels: channels,
      quizSources: quizSources,
      lessons: lessons,
      questions: questions,
      videos: videos,
      externals: externals,
      missing: missing,
      counts: {
        questions: questions.length,
        mcq: questions.filter(function (q) { return q.type !== "essay"; }).length,
        essay: questions.filter(function (q) { return q.type === "essay"; }).length,
        dup: questions.filter(function (q) { return q.dup; }).length,
        lessons: lessons.length,
        units: outline ? (outline.units || []).length : 0,
        videos: videos.length,
        externals: externals.length,
        externalQuestions: externals.reduce(function (n, e) { return n + (e.questionsCount || 0); }, 0)
      }
    };
  });

  var totals = subjects.reduce(function (t, s) {
    t.questions += s.counts.questions; t.lessons += s.counts.lessons;
    t.videos += s.counts.videos; t.externals += s.counts.externals;
    t.externalQuestions += s.counts.externalQuestions;
    return t;
  }, { questions: 0, lessons: 0, videos: 0, externals: 0, externalQuestions: 0 });

  return {
    meta: {
      appName: clean(CONFIG.appName) || "معلمة الأزهر",
      appVersion: clean(CONFIG.appVersion),
      grade: clean(CONFIG.grade),
      term: clean(CONFIG.term),
      year: clean(CONFIG.year),
      verifiedOn: clean(CONFIG.verifiedOn),
      timezone: clean(CONFIG.timezone) || "Africa/Cairo",
      notes: cleanLines(CONFIG.notes),
      sources: (CONFIG.sources || []).map(function (s) { return { label: clean(s.label), url: clean(s.url) }; }),
      generatedAt: isoDay(now) + "T" + pad2(now.getHours()) + ":" + pad2(now.getMinutes()),
      generatedDay: isoDay(now),
      generator: clean(opts.generator) || "export/build.js",
      agentName: clean(opts.agentName) || "وكيل التخزين",
      dataFiles: (opts.dataFiles || []).slice(),
      sourceDocs: (opts.sourceDocs || []).slice(),
      termSlug: "الترم-الأول"
    },
    exams: EXAMS.map(function (e) {
      return {
        date: clean(e.date), weekday: clean(e.weekday), subjectId: clean(e.subjectId),
        title: clean(e.title), start: clean(e.start), end: clean(e.end),
        verified: !!e.verified, optional: !!e.optional
      };
    }),
    subjects: subjects,
    totals: totals
  };
}

module.exports = {
  buildModel: buildModel,
  arNum: arNum,
  clean: clean,
  cleanLines: cleanLines,
  slug: slug,
  OPT_LETTERS: OPT_LETTERS
};
