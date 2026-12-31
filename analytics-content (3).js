/* analytics-content.js — محرك تحليل جودة المحتوى: الأسئلة (البنوك) وأوراق الامتحانات.
 * ---------------------------------------------------------------------------------
 * نقي، بدون أي اعتماديات، حتمي (نفس المدخل يعطي نفس المخرجات بالحرف)، مش بيلمس
 * الواجهة ولا التخزين ولا بيعدّل أي بيانات: بيقرا ويرجّع أرقام + أسباب مكتوبة.
 *
 * القاعدة الحاكمة: كل رقم هنا محسوب من الملفات، ومفيش رأي من غير دليل.
 * كل حكم جودة بيرجّع معاه `reasons` فيها الأرقام اللي بنى عليها الحكم.
 *
 * الاستخدام:
 *   AzhariContent.analyzeContent({ quizzes, outline, lessons, subjects, exams, pastPapers, modelPapers })
 *   -> تقرير JSON كامل (أسئلة + امتحانات + أهم العيوب)
 *
 * ملاحظة مهمة عن التحميل: خُد البيانات قبل AZHAR_NORMALIZE لو ينفع، لأن normalize
 * بيخلط الخيارات (فيتلخبط تحليل موضع الإجابة الصح) وبيمسح الأسئلة المكررة.
 * لو البيانات اتطبّعت قبله، المحرك بيكتشف ده من __AZHAR_SHUFFLED ويقولها صريح
 * في `limitations` بدل ما يطلع رقم غلط.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.AzhariContent = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VERSION = "1.0.0";

  /* ---------- القواعد الصريحة اللي كل رقم مبني عليها ---------- */
  var RULES = {
    lessonMapping: "الدرس = آخر درس في فهرس الكتاب (OUTLINE) بدايته ≤ صفحة السؤال. نفس قاعدة mock-exam.js. السؤال اللي صفحته قبل أول درس، أو مادته مش في الفهرس، = «بلا درس».",
    marks: { mcq: 1, tf: 1, essay: 5 },
    marksSource: "نفس قاعدة MARKS في mock-exam.js: اختيار ١، صح/خطأ ١، مقالي ٥. الورقة نفسها مش مكتوب عليها درجة لكل سؤال.",
    defaultPaperMinutes: 90,
    minutesSource: "زمن الورقة = p.minutes لو موجود، وإلا مدة الامتحان في جدول EXAMS لنفس المادة (من start لـ end)، وإلا ٩٠ دقيقة.",
    nearDuplicate: 0.85,
    nearDuplicateMetric: "تشابه حرفي (١ − مسافة Levenshtein ÷ طول الأطول) على النص بعد التطبيع الصارم. اختياره بدل كلمات بس لأن «x = −4» و«x = 4» بيتشابهوا كلمات ومش نفس الخيار.",
    duplicateRule: "مكرر حرفيًا = نفس النص بعد التطبيع الصارم. مكرر مؤكَّد كمان = نفس الكلمات بالظبط بترتيب مختلف (Jaccard = ١). «مرشح للمراجعة» = تشابه حرفي ≥ 0.95 بكلمات مختلفة، وده مش عيب لأنه غالبًا أسئلة متوازية.",
    answerBiasShare: 0.6,
    answerBiasMinN: 20,
    biasRule: "انحياز = خيار واحد شايل ≥ ٦٠٪ من الإجابات الصح، وعدد الأسئلة اللي عليها إجابة ≥ ٢٠، وكاي² بره الحد الحرِج عند p<0.001.",
    qualityScale: "من ٥: نبدأ بـ ٥ ونخصم بنود مكتوبة في qualityRule.deductions. النتيجة مدوّرة لأقرب نصف درجة وبحد أدنى ١.",
    unitsRule: "الوحدة = unit في OUTLINE بيبدأ عند أول درس فيه. سؤال الورقة بيتنسب لوحدة عن طريق درس السؤال: keyPage في النموذج، أو صفحة كتاب في السؤال، أو مطابقة سؤال الورقة بسؤال في البنك (تشابه ≥ 0.6) وبعدها صفحة البنك → الدرس.",
    paperBankMatch: 0.6,
    paperBankMatchRule: "مطابقة سؤال ورقة بسؤال بنك بتشابه Jaccard ≥ 0.6. ده تقريب مكتوب، والورقة بتقول كام سؤال اتطابق من كام.",
    paperSubjectHint: "الورقة اللي مالهاش subjectId بتتنسب من عنوان القسم: «التفسير» و«التوحيد» → osoul2، و«الحديث» و«السيرة» → osoul1 (الأسماء من SUBJECTS نفسها)."
  };

  var QUALITY_DEDUCTIONS = [
    { id: "no-questions", points: 4, when: "المادة ليها فهرس في OUTLINE ومالهاش ولا سؤال في البنك" },
    { id: "uncovered-lessons", points: 1, when: "أكتر من ٤٠٪ من دروس المادة بلا أي سؤال" },
    { id: "answer-bias", points: 1, when: "أكتر من ٦٠٪ من الإجابات الصح على خيار واحد (n ≥ ٢٠)" },
    { id: "defect-rate", points: 1, when: "أكتر من ٥٪ من أسئلة المادة فيها عيب بيانات" },
    { id: "duplicate-rate", points: 0.5, when: "أكتر من ٢٪ من أسئلة المادة نسخ مكررة" },
    { id: "no-page", points: 0.5, when: "أكتر من ١٠٪ من الأسئلة بلا صفحة (المصدر مش متتبَّع)" },
    { id: "no-explain", points: 0.5, when: "أكتر من ٢٥٪ من الأسئلة بلا شرح" },
    { id: "essay-heavy", points: 0.5, when: "أكتر من ٦٠٪ من الأسئلة مقالي (مش بتتصحح آلي)" }
  ];

  var PAPER_DEDUCTIONS = [
    { id: "no-key", points: 1, when: "الورقة منشورة بلا مفتاح إجابة: كل أسئلتها بلا إجابة في البيانات" },
    { id: "marks-impossible", points: 1, when: "الدرجة المطبوعة أقل من عدد الأسئلة (يعني فيه سؤال بصفر درجة)" },
    { id: "no-unit-evidence", points: 0.5, when: "مفيش صفحة كتاب لأي سؤال ⇒ تغطية الوحدات مش محسوبة من دليل" },
    { id: "answer-bias", points: 1, when: "أكتر من ٦٠٪ من الإجابات الصح على أول خيار" },
    { id: "repeats", points: 0.5, when: "أكتر من ٣٠٪ من أسئلة الورقة موجودة في ورقة تانية" },
    { id: "thin", points: 0.5, when: "أقل من ٥ أسئلة في الورقة" },
    { id: "time", points: 0.5, when: "الزمن لكل سؤال بره المدى ١–١٢ دقيقة (بيتحسب للأوراق الكاملة ١٠ أسئلة أو أكتر بس)" }
  ];

  /* ---------- أدوات نص ---------- */
  var AR_D = "٠١٢٣٤٥٦٧٨٩";
  function asciiDigits(v) {
    return String(v == null ? "" : v)
      .replace(/[٠-٩]/g, function (d) { return String(AR_D.indexOf(d)); })
      .replace(/[۰-۹]/g, function (d) { return String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)); });
  }
  var DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  function normText(s) {
    return asciiDigits(s)
      .toLowerCase()
      .replace(DIACRITICS, "")
      .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
      .replace(/\u0649/g, "\u064A")
      .replace(/\u0629/g, "\u0647")
      .replace(/[^\u0621-\u064Aa-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  /* تطبيع صارم: بيشيل التشكيل والهمزات والمسافات بس — بيسيب الرموز (− ^ / = .) عشان
     خيارات الرياضيات متبقاش متطابقة بالغلط («x = −4» مش «x = 4»). */
  function normStrict(s) {
    return asciiDigits(s)
      .toLowerCase()
      .replace(DIACRITICS, "")
      .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
      .replace(/\u0649/g, "\u064A")
      .replace(/\u0629/g, "\u0647")
      .replace(/\s+/g, " ")
      .trim();
  }
  var STOP = {};
  ("في من على عن الى الي التي الذي هو هي هم ما لا ان او ثم كل بين بعد قبل عند حتي قد كان كانت هذا هذه ذلك تلك مع فيه فيها كما ولا الا اي يا نعم صح".split(" "))
    .forEach(function (w) { STOP[w] = 1; });
  function tokensOf(s) {
    var n = normText(s);
    if (!n) return [];
    var out = [];
    /* حرف/رقم واحد بيتحفظ لو لاتيني أو رقم — «x» و«y» و«h» هي الفرق بين سؤالين في الرياضيات والكمبيوتر */
    n.split(" ").forEach(function (t) {
      if (STOP[t]) return;
      if (t.length > 1 || /^[a-z0-9]$/.test(t)) out.push(t);
    });
    return out;
  }
  /* كل الكلمات بلا حذف كلمات وظيفية: «(من) تفيد» و«(عن) تفيد» لازم يختلفوا */
  var SENTENCE_PUNCT = /[،؛؟!.:;"«»()\[\]{}…,]/g;
  function tokensAll(s) {
    var n = normStrict(s).replace(SENTENCE_PUNCT, " ").replace(/\s+/g, " ").trim();
    if (!n) return [];
    return n.split(" ").filter(function (t) { return t.length > 0; });
  }
  function jaccard(a, b) {
    if (!a.length || !b.length) return 0;
    var sa = {}, sb = {}, i, inter = 0, uni = 0;
    for (i = 0; i < a.length; i++) sa[a[i]] = 1;
    for (i = 0; i < b.length; i++) sb[b[i]] = 1;
    for (var k in sa) { uni++; if (sb[k]) inter++; }
    for (var k2 in sb) if (!sa[k2]) uni++;
    return uni ? inter / uni : 0;
  }
  /* تشابه حرفي: 1 − مسافة Levenshtein ÷ طول الأطول. أدق من الكلمات في الرياضيات
     وفي الأسئلة القصيرة، لأن رقم واحد مختلف بيفرق. */
  function levRatio(a, b) {
    if (a === b) return 1;
    var la = a.length, lb = b.length;
    if (!la || !lb) return 0;
    if (Math.abs(la - lb) / Math.max(la, lb) > 0.25) return 0;
    if (la > 240 || lb > 240) { a = a.slice(0, 240); b = b.slice(0, 240); la = a.length; lb = b.length; }
    var prev = new Array(lb + 1), cur = new Array(lb + 1), i, j, t;
    for (j = 0; j <= lb; j++) prev[j] = j;
    for (i = 1; i <= la; i++) {
      cur[0] = i;
      var ca = a.charAt(i - 1);
      for (j = 1; j <= lb; j++) {
        var cost = ca === b.charAt(j - 1) ? 0 : 1;
        var v = prev[j] + 1;
        if (cur[j - 1] + 1 < v) v = cur[j - 1] + 1;
        if (prev[j - 1] + cost < v) v = prev[j - 1] + cost;
        cur[j] = v;
      }
      t = prev; prev = cur; cur = t;
    }
    return 1 - prev[lb] / Math.max(la, lb);
  }

  /* «ص ٨» / «ص ٧ – ١٣» / «ص ٥٨، ٦٠» → [8] / [7,13] / [58,60] */
  function pageNumbers(v) {
    var s = asciiDigits(v).replace(/[–—−]/g, "-"), out = [], m, re = /(\d+)\s*-\s*(\d+)|(\d+)/g;
    while ((m = re.exec(s))) {
      if (m[1] && m[2]) { out.push(+m[1]); out.push(+m[2]); }
      else if (m[3]) out.push(+m[3]);
    }
    return out;
  }
  function firstPage(v) { var n = pageNumbers(v); return n.length ? n[0] : null; }
  /* صفحة كتاب = بتبدأ بـ «ص». صفحة سؤال في ورقة امتحان («س١/أ») مش صفحة كتاب. */
  function isBookPage(v) {
    var t = asciiDigits(v).trim();
    return /^ص\s*\d/.test(t);
  }
  function round1(x) { return Math.round(x * 10) / 10; }
  function round2(x) { return Math.round(x * 100) / 100; }
  function pct(a, b) { return b ? round1(a / b * 100) : 0; }
  function clamp(x, lo, hi) { return x < lo ? lo : (x > hi ? hi : x); }

  /* ---------- تصنيف بند ---------- */
  var PAIR = /^(صواب|خطأ|صح|صحيحة|خاطئة|√|×|true|false|نعم|لا)$/;
  function isTrueFalse(options) {
    return options.length === 2 && PAIR.test(String(options[0]).trim()) && PAIR.test(String(options[1]).trim());
  }
  /* kind: mcq | tf | essay | broken (خيارات موجودة وإجابة مش رقم) */
  function kindOf(q) {
    var o = (q && q.options) || [];
    if (!o.length || o.length < 2) return "essay";
    if (typeof q.answer !== "number") return "broken";
    return isTrueFalse(o) ? "tf" : "mcq";
  }
  function marksOf(kind) { return RULES.marks[kind] || 0; }

  /* ---------- فهرس الدروس ---------- */
  function lessonIndex(outline) {
    var out = {};
    Object.keys(outline || {}).sort().forEach(function (sid) {
      var o = outline[sid], list = [];
      if (o && o.units) {
        o.units.forEach(function (u, ui) {
          (u.lessons || []).forEach(function (l, li) {
            if (typeof l.page !== "number") return;
            list.push({ key: sid + ":" + ui + ":" + li, title: l.title, page: l.page, unit: u.title, unitIndex: ui });
          });
        });
      }
      list.sort(function (a, b) { return a.page - b.page; });
      out[sid] = list;
    });
    return out;
  }
  function lessonForPage(list, pageStr) {
    var p = firstPage(pageStr);
    if (p == null || !list || !list.length) return null;
    var best = null;
    for (var i = 0; i < list.length; i++) if (list[i].page <= p) best = list[i];
    return best;
  }

  /* ---------- كشف التكرار ---------- */
  function duplicatesOf(rows, threshold) {
    var byNorm = {}, exactGroups = [], nearPairs = [];
    rows.forEach(function (r, ri) {
      r._i = ri;
      if (!r.norm) return;
      (byNorm[r.norm] || (byNorm[r.norm] = [])).push(r);
    });
    Object.keys(byNorm).forEach(function (k) {
      var g = byNorm[k];
      if (g.length < 2) return;
      exactGroups.push({
        text: g[0].text.slice(0, 160),
        codes: g.map(function (r) { return r.code; }),
        subjects: uniq(g.map(function (r) { return r.subjectId; })),
        count: g.length
      });
    });
    /* شبه مكرر: كل سؤال بيتحط في دلو أنذر ٣ كلمات فيه (اللي متكررة ≤ ٤٠ مرة)،
       والمقارنة جوه الدلوق بس، وبعدها تشابه حرفي ≥ الحد. */
    var df = {}, i, t;
    rows.forEach(function (r) { r.tokens.forEach(function (tk) { df[tk] = (df[tk] || 0) + 1; }); });
    var buckets = {}, skipped = 0;
    rows.forEach(function (r) {
      if (!r.tokens.length || !r.norm) return;
      var rare = [];
      for (i = 0; i < r.tokens.length; i++) {
        t = r.tokens[i];
        if (df[t] > 1 && df[t] <= 40) rare.push({ t: t, d: df[t] });
      }
      rare.sort(function (x, y) { return x.d - y.d; });
      var keys = rare.slice(0, 3).map(function (x) { return x.t; });
      if (!keys.length) keys = ["__"];
      keys.forEach(function (k) { (buckets[k] || (buckets[k] = [])).push(r); });
    });
    var seenPair = {}, candidates = [];
    Object.keys(buckets).forEach(function (k) {
      var list = buckets[k];
      if (list.length < 2) return;
      if (list.length > 400) { skipped += list.length; return; }
      for (var a = 0; a < list.length; a++) {
        for (var b = a + 1; b < list.length; b++) {
          var A = list[a], B = list[b];
          if (A.norm === B.norm) continue;
          var pk = A._i < B._i ? A._i + "|" + B._i : B._i + "|" + A._i;
          if (seenPair[pk]) continue;
          seenPair[pk] = 1;
          var sim = levRatio(A.norm, B.norm);
          if (sim < 0.9) continue;
          var jac = jaccard(A.all, B.all);
          var row = {
            a: A.code, b: B.code,
            aSubject: A.subjectId, bSubject: B.subjectId,
            similarity: round2(sim), tokenJaccard: round2(jac),
            textA: A.text.slice(0, 120), textB: B.text.slice(0, 120)
          };
          /* مكرر مؤكَّد: نفس الكلمات بالظبط (الفرق ترتيب/ترقيم بس) */
          if (jac >= 1) nearPairs.push(row);
          else if (sim >= 0.95) candidates.push(row);
        }
      }
    });
    nearPairs.sort(function (x, y) { return y.similarity - x.similarity; });
    candidates.sort(function (x, y) { return y.similarity - x.similarity; });
    return { exact: exactGroups, near: nearPairs, candidates: candidates, skippedRows: skipped };
  }
  function uniq(a) {
    var seen = {}, out = [];
    a.forEach(function (x) { if (!seen[x]) { seen[x] = 1; out.push(x); } });
    return out;
  }

  /* ---------- تحليل الأسئلة ---------- */
  function flattenQuestions(quizzes) {
    var rows = [];
    Object.keys(quizzes || {}).sort().forEach(function (bankId) {
      var bank = quizzes[bankId] || {};
      var sid = bank.subjectId || bankId;
      var list = (bank.questions || []).concat([]);
      list.forEach(function (q, i) {
        var kind = kindOf(q);
        rows.push({
          code: bankId + ":q" + (i + 1),
          bankId: bankId,
          subjectId: sid,
          bankSubjectId: bank.subjectId || null,
          idx: i,
          kind: kind,
          q: q,
          text: String(q && q.q != null ? q.q : ""),
          page: q && q.page != null ? String(q.page) : "",
          options: (q && q.options) || [],
          answer: q && typeof q.answer === "number" ? q.answer : null,
          explain: q && q.explain ? String(q.explain) : "",
          norm: normStrict(q && q.q),
          tokens: tokensOf(q && q.q),
          all: tokensAll(q && q.q)
        });
      });
      /* المقالي في مصفوفة essays بند من البنك برضه (ITEMS بيخزنه بكود <quiz>:e<رقم>) */
      (bank.essays || []).forEach(function (e, i) {
        var ok = e || {};
        rows.push({
          code: bankId + ":e" + (i + 1),
          bankId: bankId,
          subjectId: sid,
          bankSubjectId: bank.subjectId || null,
          idx: i,
          kind: "essay",
          fromEssays: true,
          q: ok,
          text: String(ok.q != null ? ok.q : ""),
          page: ok.page != null ? String(ok.page) : "",
          options: [],
          answer: null,
          explain: ok.explain ? String(ok.explain) : "",
          model: ok.model ? String(ok.model) : "",
          rubric: ok.rubric || null,
          norm: normStrict(ok.q),
          tokens: tokensOf(ok.q),
          all: tokensAll(ok.q)
        });
      });
    });
    return rows;
  }

  function answerPosition(counts) {
    var n = 0, i;
    for (i = 0; i < counts.length; i++) n += counts[i];
    var maxI = 0;
    for (i = 1; i < counts.length; i++) if (counts[i] > counts[maxI]) maxI = i;
    var exp = n / (counts.length || 1), chi2 = 0;
    for (i = 0; i < counts.length; i++) { var d = counts[i] - exp; chi2 += exp ? d * d / exp : 0; }
    var share = n ? counts[maxI] / n : 0;
    return {
      counts: counts, n: n, topIndex: maxI, topShare: round1(share * 100),
      expectedShare: round1(100 / (counts.length || 1)),
      chi2: round2(chi2),
      critical: counts.length <= 2 ? 10.83 : 16.27,
      biased: n >= RULES.answerBiasMinN && share >= RULES.answerBiasShare && chi2 > (counts.length <= 2 ? 10.83 : 16.27)
    };
  }

  function scoreFrom(deductions, floor) {
    var total = 0;
    deductions.forEach(function (d) { total += d.points; });
    var raw = clamp(5 - total, floor == null ? 1 : floor, 5);
    return Math.round(raw * 2) / 2;
  }
  function bandOf(score) {
    if (score >= 4.5) return "ممتاز";
    if (score >= 3.5) return "جيد";
    if (score >= 2.5) return "مقبول";
    if (score >= 1.5) return "ضعيف";
    return "خطر";
  }

  function analyzeQuestions(input, deps) {
    var quizzes = input.quizzes || {};
    var outline = input.outline || {};
    var lessons = input.lessons || {};
    var subjects = input.subjects || [];
    var idx = deps.lessonIndex;
    var rows = flattenQuestions(quizzes);
    var dups = duplicatesOf(rows, RULES.nearDuplicate);
    var declaredSubjects = {};

    var exactDupCodes = {}, nearDupCodes = {};
    dups.exact.forEach(function (g) { g.codes.forEach(function (c) { exactDupCodes[c] = 1; }); });
    dups.near.forEach(function (p) { nearDupCodes[p.a] = 1; nearDupCodes[p.b] = 1; });

    var subjMeta = {};
    (subjects || []).forEach(function (s) { subjMeta[s.id] = s; });

    var per = {};
    function bucket(sid) {
      if (!per[sid]) {
        per[sid] = {
          subjectId: sid,
          name: (subjMeta[sid] && subjMeta[sid].name) || (sid ? "مادة مش معرَّفة في SUBJECTS (" + sid + ")" : "بنك بلا subjectId"),
          inSubjects: !!subjMeta[sid],
          inOutline: !!outline[sid],
          banks: [],
          questions: 0, kinds: { mcq: 0, tf: 0, essay: 0, broken: 0 },
          marks: 0,
          withPage: 0, withoutPage: 0, withExplain: 0, withoutExplain: 0,
          defects: {
            noPage: 0, noLesson: 0, noOutline: 0, emptyOption: 0, duplicateOptions: 0,
            answerMissing: 0, answerOutOfRange: 0, duplicateExact: 0, duplicateNear: 0,
            bankSubjectMismatch: 0
          },
          defectCodes: {},
          answerCounts: [0, 0, 0, 0],
          tfCounts: [0, 0],
          lessonRows: {}
        };
      }
      return per[sid];
    }

    /* كل مادة معلنة (في OUTLINE أو SUBJECTS) لازم تظهر حتى لو مالهاش ولا سؤال */
    Object.keys(outline || {}).forEach(function (sid) { bucket(sid); });
    (subjects || []).forEach(function (x) { if (x && x.id) bucket(x.id); });

    rows.forEach(function (r) {
      var s = bucket(r.subjectId);
      if (s.banks.indexOf(r.bankId) < 0) {
        s.banks.push(r.bankId);
        if (r.bankSubjectId && r.bankSubjectId !== r.bankId) s.defects.bankSubjectMismatch++;
        if (!r.bankSubjectId) s.defects.bankWithoutSubjectId = (s.defects.bankWithoutSubjectId || 0) + 1;
      }
      s.questions++;
      s.kinds[r.kind] = (s.kinds[r.kind] || 0) + 1;
      s.marks += marksOf(r.kind);
      var bad = [];
      if (!r.page || !r.page.trim()) { s.withoutPage++; bad.push("noPage"); }
      else s.withPage++;
      if (!r.explain.trim()) { s.withoutExplain++; bad.push("noExplain"); }
      else s.withExplain++;
      if (r.options.length) {
        var seenOpt = {}, dupOpt = false;
        r.options.forEach(function (o) {
          var t = normStrict(o);
          if (!t) bad.push("emptyOption");
          if (t && seenOpt[t]) dupOpt = true;
          seenOpt[t] = 1;
        });
        if (dupOpt) bad.push("duplicateOptions");
      }
      if (r.options.length >= 2 && r.answer == null) bad.push("answerMissing");
      if (r.answer != null && r.answer >= r.options.length) bad.push("answerOutOfRange");
      if (exactDupCodes[r.code]) bad.push("duplicateExact");
      if (nearDupCodes[r.code]) bad.push("duplicateNear");
      /* اختلاف subjectId عن اسم البنك عيب على مستوى البنك، مش على مستوى السؤال */


      /* الدرس */
      var L = null;
      if (idx[r.subjectId] && idx[r.subjectId].length) {
        L = lessonForPage(idx[r.subjectId], r.page);
        if (!L) bad.push("noLesson");
      }
      if (L) {
        var lr = s.lessonRows[L.key] || (s.lessonRows[L.key] = { questions: 0, marks: 0, kinds: { mcq: 0, tf: 0, essay: 0, broken: 0 } });
        lr.questions++;
        lr.marks += marksOf(r.kind);
        lr.kinds[r.kind] = (lr.kinds[r.kind] || 0) + 1;
      }
      /* موضع الإجابة الصح */
      if (r.kind === "mcq" && r.answer != null && r.answer < 4) s.answerCounts[r.answer]++;
      if (r.kind === "tf" && r.answer != null && r.answer < 2) s.tfCounts[r.answer]++;

      uniq(bad).forEach(function (b) {
        s.defects[b] = (s.defects[b] || 0) + 1;
        s.defectCodes[r.code] = 1;
      });
      r._lesson = L;
    });

    var overall = {
      questions: rows.length, kinds: { mcq: 0, tf: 0, essay: 0, broken: 0 },
      answerCounts: [0, 0, 0, 0], tfCounts: [0, 0], defectCodes: {}
    };
    rows.forEach(function (r) {
      overall.kinds[r.kind]++;
      if (r.kind === "mcq" && r.answer != null && r.answer < 4) overall.answerCounts[r.answer]++;
      if (r.kind === "tf" && r.answer != null && r.answer < 2) overall.tfCounts[r.answer]++;
    });

    var bankRows = {};
    rows.forEach(function (r) {
      var b = bankRows[r.bankId] || (bankRows[r.bankId] = {
        bankId: r.bankId, subjectId: r.subjectId, bankSubjectId: r.bankSubjectId,
        title: String((quizzes[r.bankId] && quizzes[r.bankId].title) || ""),
        mismatch: !!(r.bankSubjectId && r.bankSubjectId !== r.bankId),
        missingSubjectId: !r.bankSubjectId,
        questions: 0, essays: 0
      });
      if (r.fromEssays) b.essays++; else b.questions++;
    });
    var banks = Object.keys(bankRows).sort().map(function (k) { return bankRows[k]; });

    var perSubject = Object.keys(per).sort().map(function (sid) {
      var s = per[sid];
      s.banks.sort();
      s.defectTotal = Object.keys(s.defectCodes).length;
      s.defectRate = pct(s.defectTotal, s.questions);
      s.essayShare = pct(s.kinds.essay + s.kinds.broken, s.questions);
      s.answerPosition = answerPosition(s.answerCounts);
      s.tfPosition = answerPosition(s.tfCounts);
      s.lessonCoverage = lessonCoverageOf(s, outline, lessons, idx);
      s.questionsWithoutOutline = s.inOutline ? 0 : s.questions;
      var d = [];
      if (s.questions === 0) {
        d.push({ id: "no-questions", points: 4, reason: s.inOutline
          ? "المادة في فهرس الكتاب (OUTLINE) ومالهاش ولا سؤال في البنك."
          : "المادة معلنة في التطبيق ومالهاش ولا سؤال في أي بنك." });
      }
      if (s.lessonCoverage && s.lessonCoverage.lessons > 0 && s.lessonCoverage.uncoveredShare > 40) {
        d.push({ id: "uncovered-lessons", points: 1, reason: "«" + s.lessonCoverage.uncovered + "» درس من «" + s.lessonCoverage.lessons + "» بلا سؤال (" + s.lessonCoverage.uncoveredShare + "٪)." });
      }
      if (s.answerPosition.biased) {
        d.push({ id: "answer-bias", points: 1, reason: "الخيار رقم " + (s.answerPosition.topIndex + 1) + " شايل " + s.answerPosition.topShare + "٪ من الإجابات الصح (n=" + s.answerPosition.n + "، كاي²=" + s.answerPosition.chi2 + ")." });
      }
      if (s.defectRate > 5) d.push({ id: "defect-rate", points: 1, reason: "«" + s.defectTotal + "» سؤال من «" + s.questions + "» فيه عيب بيانات (" + s.defectRate + "٪)." });
      var dupN = s.defects.duplicateExact + s.defects.duplicateNear;
      if (pct(dupN, s.questions) > 2) d.push({ id: "duplicate-rate", points: 0.5, reason: "«" + dupN + "» سؤال مكرر أو شبه مكرر (" + pct(dupN, s.questions) + "٪)." });
      if (pct(s.withoutPage, s.questions) > 10) d.push({ id: "no-page", points: 0.5, reason: "«" + s.withoutPage + "» سؤال بلا صفحة (" + pct(s.withoutPage, s.questions) + "٪)." });
      if (pct(s.withoutExplain, s.questions) > 25) d.push({ id: "no-explain", points: 0.5, reason: "«" + s.withoutExplain + "» سؤال بلا شرح (" + pct(s.withoutExplain, s.questions) + "٪)." });
      if (s.essayShare > 60) d.push({ id: "essay-heavy", points: 0.5, reason: "«" + (s.kinds.essay + s.kinds.broken) + "» من «" + s.questions + "» مقالي (" + s.essayShare + "٪)، ومش بتتصحح آلي." });
      var score = scoreFrom(d);
      s.quality = { score: score, band: bandOf(score), deductions: d, rule: "qualityRule" };
      return s;
    });

    return {
      totals: {
        banks: Object.keys(quizzes).length,
        questions: rows.length,
        kinds: overall.kinds,
        essayShare: pct(overall.kinds.essay + overall.kinds.broken, rows.length),
        marks: rows.reduce(function (a, r) { return a + marksOf(r.kind); }, 0)
      },
      answerPosition: answerPosition(overall.answerCounts),
      tfPosition: answerPosition(overall.tfCounts),
      duplicates: {
        exactGroups: dups.exact.length,
        exactCopies: dups.exact.reduce(function (a, g) { return a + g.count - 1; }, 0),
        nearPairs: dups.near.length,
        similarCandidates: dups.candidates.length,
        candidateRule: "مرشحة للمراجعة: تشابه حرفي ≥ 0.95 وكلمات مختلفة — غالبًا أسئلة متوازية (زي θ = 0° و θ = 30°) مش مكررة، فمش بتتحسب عيب.",
        threshold: RULES.nearDuplicate,
        skippedRows: dups.skippedRows,
        exact: dups.exact.slice(0, 40),
        near: dups.near.slice(0, 40),
        candidates: dups.candidates.slice(0, 40)
      },
      difficulty: difficultyFieldOf(rows),
      banks: banks,
      perSubject: perSubject,
      subjectsWithoutOutline: Object.keys(per).filter(function (k) { return !outline[k]; }).sort(),
      lessonsWithoutQuestions: lessonsWithoutQuestions(per, outline, idx)
    };
  }

  function difficultyFieldOf(rows) {
    var names = ["difficulty", "difficultyLevel", "level", "hardness", "صعوبة", "المستوى"];
    var found = {};
    rows.forEach(function (r) {
      names.forEach(function (n) { if (r.q && r.q[n] != null) found[n] = (found[n] || 0) + 1; });
    });
    var keys = Object.keys(found);
    return {
      available: keys.length > 0,
      fields: found,
      note: keys.length ? "فيه حقل صعوبة في البيانات." : "مفيش حقل صعوبة على أي سؤال في أي بنك (دوّرت على: " + names.join("، ") + ")، فمفيش توزيع صعوبة يتحسب — الرقم مش موجود ومش هنخترعه."
    };
  }

  function lessonCoverageOf(s, outline, lessons, idx) {
    if (!outline[s.subjectId]) return null;
    var list = idx[s.subjectId] || [];
    var rows = list.map(function (l) {
      var got = s.lessonRows[l.key] || { questions: 0, marks: 0, kinds: { mcq: 0, tf: 0, essay: 0, broken: 0 } };
      var les = lessons[l.key] || null;
      var keyPoints = (les && les.keyPoints && les.keyPoints.length) || 0;
      return {
        key: l.key, title: l.title, unit: l.unit, page: l.page,
        questions: got.questions, marks: got.marks, kinds: got.kinds,
        keyPoints: keyPoints,
        pointsCoverageMax: keyPoints ? Math.min(1, got.questions / keyPoints) : null,
        covered: got.questions > 0
      };
    });
    var covered = rows.filter(function (r) { return r.covered; }).length;
    return {
      lessons: rows.length,
      covered: covered,
      uncovered: rows.length - covered,
      uncoveredShare: pct(rows.length - covered, rows.length),
      questionsWithLesson: rows.reduce(function (a, r) { return a + r.questions; }, 0),
      rule: RULES.lessonMapping,
      pointsRule: "نقاط الدرس = عدد النقاط (keyPoints) المسجلة للدرس في LESSONS. غطاء النقاط = أقل من (عدد الأسئلة ÷ عدد النقاط) لأن مفيش ربط بين سؤال ونقطة بعينها في البيانات.",
      rows: rows
    };
  }

  function lessonsWithoutQuestions(per, outline, idx) {
    var out = [];
    Object.keys(outline || {}).sort().forEach(function (sid) {
      var list = idx[sid] || [];
      var s = per[sid];
      list.forEach(function (l) {
        var got = s && s.lessonRows[l.key];
        if (!got || !got.questions) out.push({ subjectId: sid, key: l.key, title: l.title, unit: l.unit, page: l.page });
      });
    });
    return out;
  }

  /* ---------- أوراق الامتحانات ---------- */
  var MARKS_ALL = { mcq: 1, tf: 1, essay: 5, fill: 1 };

  function parseStatedMarks(p) {
    var fields = ["pages", "note", "title", "paperTitleAsPrinted", "kind"];
    var hits = [];
    fields.forEach(function (f) {
      var t = asciiDigits(p[f] == null ? "" : p[f]);
      if (!t) return;
      var re1 = /(\d+)\s*marks?/gi, m;
      while ((m = re1.exec(t))) hits.push({ value: +m[1], field: f, unit: "marks" });
      var re2 = /(\d+)\s*(?:درجة|درجات)/g;
      var hadWord = false;
      while ((m = re2.exec(t))) { hits.push({ value: +m[1], field: f, unit: "درجة" }); hadWord = true; }
      if (hadWord || /درج/.test(t) || /marks?/i.test(t)) {
        /* «٢٥ للتوحيد و٢٥ للسيرة»: أجزاء الدرجة اللي بعدها حرف لام من غير كلمة «درجة» */
        var re3 = /(\d+)\s+ل[\u0621-\u064A]{2,}/g;
        while ((m = re3.exec(t))) hits.push({ value: +m[1], field: f, unit: "جزء (ل...)" });
      }
    });
    if (!hits.length) return { stated: null, parts: [], source: null };
    var total = hits.reduce(function (a, h) { return a + h.value; }, 0);
    return {
      stated: total,
      parts: hits.map(function (h) { return h.value; }),
      source: uniq(hits.map(function (h) { return h.field; })).join("+"),
      rule: hits.length > 1 ? "الورقة بتقسّم الدرجة على أجزاء، فالمجموع = مجموع الأرقام المذكورة في الملف." : "رقم واحد مذكور في الملف."
    };
  }

  function minutesFromSchedule(schedule, subjectId) {
    var row = null;
    (schedule || []).forEach(function (e) { if (e && e.subjectId === subjectId) row = e; });
    if (!row || !row.start || !row.end) return null;
    var a = row.start.split(":"), b = row.end.split(":");
    if (a.length < 2 || b.length < 2) return null;
    var mins = (+b[0] * 60 + +b[1]) - (+a[0] * 60 + +a[1]);
    return mins > 0 ? mins : null;
  }

  /* توحيد الورقة لشكل واحد: كل سؤال {ref, type, text, options, answer, page, keyPage} */
  function questionsOfPast(p) {
    return (p.questions || []).map(function (q, i) {
      var type = q.type || (q.options && q.options.length ? "mcq" : "essay");
      if (type === "truefalse") type = "tf";
      return {
        ref: (q.n != null ? q.n : i + 1) + (q.part ? "/" + q.part : ""),
        type: type,
        text: String(q.q || ""),
        options: q.options || [],
        answer: typeof q.answer === "number" ? q.answer : null,
        page: isBookPage(q.page) ? String(q.page) : "",
        pageOnPaper: q.page || "",
        keyPage: null
      };
    });
  }
  function questionsOfModel(p) {
    var out = [];
    (p.sections || []).forEach(function (s, si) {
      (s.items || []).forEach(function (it) {
        (it.parts || []).forEach(function (pt, pi) {
          var ref = (it.n != null ? it.n : si + 1) + (pt.label ? "/" + pt.label : "");
          var base = { section: s.title, ref: ref, keyPage: pt.keyPage || null, page: "", pageOnPaper: it.page || "" };
          if (pt.type === "truefalse") {
            (pt.statements || []).forEach(function (st, k) {
              out.push({ ref: ref + "." + (k + 1), type: "tf", text: String(st.text || ""), options: ["صواب", "خطأ"],
                answer: st.answer === true ? 0 : (st.answer === false ? 1 : null), page: "", pageOnPaper: it.page || "", keyPage: st.keyPage || pt.keyPage || null, section: s.title });
            });
          } else if (pt.type === "mcq") {
            (pt.items || []).forEach(function (mi, k) {
              out.push({ ref: ref + "." + (k + 1), type: "mcq", text: String(mi.q || ""), options: mi.options || [],
                answer: typeof mi.answer === "number" ? mi.answer : null, page: "", pageOnPaper: it.page || "", keyPage: mi.keyPage || pt.keyPage || null, section: s.title });
            });
          } else if (pt.type === "fill") {
            (pt.items || []).forEach(function (fi, k) {
              out.push({ ref: ref + "." + (k + 1), type: "fill", text: String(fi.q || fi.text || ""), options: [], answer: null,
                page: "", pageOnPaper: it.page || "", keyPage: fi.keyPage || pt.keyPage || null, section: s.title });
            });
          } else {
            out.push({ ref: ref, type: "essay", text: String(pt.q || ""), options: [], answer: null,
              page: "", pageOnPaper: it.page || "", keyPage: pt.keyPage || null, section: s.title });
          }
        });
      });
    });
    return out;
  }

  var SECTION_HINTS = [
    { match: "التفسير", subjectId: "osoul2" },
    { match: "التوحيد", subjectId: "osoul2" },
    { match: "الحديث", subjectId: "osoul1" },
    { match: "السيرة", subjectId: "osoul1" }
  ];
  function inferSubjectId(p, q) {
    if (p && p.subjectId) return p.subjectId;
    var sec = String((q && q.section) || "");
    for (var i = 0; i < SECTION_HINTS.length; i++) {
      if (sec.indexOf(SECTION_HINTS[i].match) >= 0) return SECTION_HINTS[i].subjectId;
    }
    return "";
  }

  function analyzeExams(input, deps) {
    var outline = input.outline || {};
    var idx = deps.lessonIndex;
    var schedule = input.exams || [];
    var bankBySubject = deps.bankBySubject;
    var past = input.pastPapers || {};
    var pastList = Array.isArray(past) ? past : (past.papers || []);
    var model = input.modelPapers || [];

    var papers = [];
    pastList.forEach(function (p) { papers.push({ p: p, kind: "past", qs: questionsOfPast(p) }); });
    model.forEach(function (p) { papers.push({ p: p, kind: "model", qs: questionsOfModel(p) }); });

    var allRows = [];
    papers.forEach(function (w) {
      w.qs.forEach(function (q) {
        q.norm = normStrict(q.text);
        q.tokens = tokensOf(q.text);
        q.set = toSet(q.tokens);
        q.subjectId = inferSubjectId(w.p, q);
        q.subjectInferred = !w.p.subjectId && !!q.subjectId;
        q.paperId = w.p.id;
        allRows.push(q);
      });
    });

    /* تكرار بين الأوراق: حرفي + شبه حرفي، جوه نفس المادة */
    var bySubject = {};
    allRows.forEach(function (q) { (bySubject[q.subjectId] || (bySubject[q.subjectId] = [])).push(q); });
    var crossRepeats = [];
    Object.keys(bySubject).sort().forEach(function (sid) {
      var list = bySubject[sid];
      for (var a = 0; a < list.length; a++) {
        for (var b = a + 1; b < list.length; b++) {
          if (list[a].paperId === list[b].paperId) continue;
          var exact = list[a].norm && list[a].norm === list[b].norm;
          var sim = exact ? 1 : jaccard(list[a].tokens, list[b].tokens);
          if (exact || sim >= RULES.nearDuplicate) {
            crossRepeats.push({
              subjectId: sid, kind: exact ? "exact" : "near", similarity: round2(sim),
              paperA: list[a].paperId, refA: list[a].ref, paperB: list[b].paperId, refB: list[b].ref,
              text: list[a].text.slice(0, 120)
            });
          }
        }
      }
    });
    crossRepeats.sort(function (x, y) { return y.similarity - x.similarity; });

    var repeatsByPaper = {};
    crossRepeats.forEach(function (r) {
      (repeatsByPaper[r.paperA] || (repeatsByPaper[r.paperA] = [])).push(r);
      (repeatsByPaper[r.paperB] || (repeatsByPaper[r.paperB] = [])).push(r);
    });

    var report = papers.map(function (w) {
      var p = w.p, qs = w.qs;
      var paperSid = p.subjectId || (qs.length ? qs[0].subjectId : "");
      var byType = { mcq: 0, tf: 0, essay: 0, fill: 0 };
      var answerCounts = [0, 0, 0, 0], tfCounts = [0, 0], answered = 0;
      var unitRows = {}, unitOrder = [];
      var withBookPage = 0, matchedBank = 0, bestSims = [], withinDup = {};
      qs.forEach(function (q) {
        byType[q.type] = (byType[q.type] || 0) + 1;
        if (q.norm) {
          if (withinDup[q.norm]) withinDup[q.norm]++;
          else withinDup[q.norm] = 1;
        }
        if (typeof q.answer === "number") {
          answered++;
          if (q.type === "mcq" && q.answer < 4) answerCounts[q.answer]++;
          if (q.type === "tf" && q.answer < 2) tfCounts[q.answer]++;
        }
        /* الدرس/الوحدة */
        var lesson = null;
        if (q.keyPage) lesson = lessonForPage(idx[q.subjectId] || [], q.keyPage);
        if (!lesson && q.page) { lesson = lessonForPage(idx[q.subjectId] || [], q.page); if (lesson) withBookPage++; }
        if (!lesson && bankBySubject[q.subjectId]) {
          var best = null, bestSim = 0;
          bankBySubject[q.subjectId].forEach(function (b) {
            var s = (b.norm && b.norm === q.norm) ? 1 : jaccardSet(b.set, q.set);
            if (s > bestSim) { bestSim = s; best = b; }
          });
          bestSims.push(round2(bestSim));
          if (best && bestSim >= RULES.paperBankMatch) {
            matchedBank++;
            lesson = lessonForPage(idx[q.subjectId] || [], best.page);
          }
        }
        if (lesson) {
          if (!unitRows[lesson.unit]) { unitRows[lesson.unit] = { unit: lesson.unit, questions: 0, marks: 0 }; unitOrder.push(lesson.unit); }
          unitRows[lesson.unit].questions++;
          unitRows[lesson.unit].marks += MARKS_ALL[q.type] || 0;
        }
      });
      var computed = 0;
      Object.keys(byType).forEach(function (t) { computed += byType[t] * (MARKS_ALL[t] || 0); });
      var stated = parseStatedMarks(p);
      var minutes = (typeof p.minutes === "number" ? p.minutes : null) || minutesFromSchedule(schedule, p.subjectId) || RULES.defaultPaperMinutes;
      var minutesSource = (typeof p.minutes === "number") ? "حقل minutes في الورقة" : (minutesFromSchedule(schedule, p.subjectId) ? "جدول الامتحانات (EXAMS)" : "الافتراضي ٩٠");
      var units = unitOrder.map(function (u) { return unitRows[u]; });
      var unitTotal = units.reduce(function (a, u) { return a + u.questions; }, 0);
      units.forEach(function (u) { u.share = pct(u.questions, unitTotal); });
      var maxShare = units.length ? Math.max.apply(null, units.map(function (u) { return u.share; })) : null;
      var hhi = units.length ? round2(units.reduce(function (a, u) { return a + Math.pow(u.questions / unitTotal, 2); }, 0)) : null;
      var ap = answerPosition(answerCounts);
      var tfp = answerPosition(tfCounts);
      var repeats = repeatsByPaper[p.id] || [];
      var repeatShare = pct(repeats.length, qs.length);

      /* الحكم */
      var d = [];
      if (answered === 0 && qs.length) d.push({ id: "no-key", points: 1, reason: "كل أسئلة الورقة (" + qs.length + ") بلا إجابة في البيانات، فمفيش تصحيح آلي ولا تحليل لموضع الإجابة الصح." });
      if (stated.stated != null && stated.stated < qs.length) d.push({ id: "marks-impossible", points: 1, reason: "الدرجة المطبوعة «" + stated.stated + "» أقل من عدد الأسئلة «" + qs.length + "»، يعني فيه سؤال بصفر درجة." });
      if (!units.length) d.push({ id: "no-unit-evidence", points: 0.5, reason: "مفيش صفحة كتاب ولا مطابقة في البنك لأي سؤال، فتغطية الوحدات مش محسوبة من دليل." });
      if (ap.biased || (ap.n >= 3 && ap.topIndex === 0 && ap.topShare >= 80)) d.push({ id: "answer-bias", points: 1, reason: "«" + ap.topShare + "٪» من الإجابات الصح على أول خيار (n=" + ap.n + ")." });
      if (repeatShare > 30) d.push({ id: "repeats", points: 0.5, reason: "«" + repeats.length + "» سؤال من «" + qs.length + "» موجود في ورقة تانية (" + repeatShare + "٪)." });
      if (qs.length && qs.length < 5) d.push({ id: "thin", points: 0.5, reason: "الورقة فيها " + qs.length + " أسئلة بس." });
      var mpq = qs.length ? round1(minutes / qs.length) : null;
      if (mpq != null && qs.length >= 10 && (mpq < 1 || mpq > 12)) d.push({ id: "time", points: 0.5, reason: "«" + mpq + "» دقيقة لكل سؤال (الزمن " + minutes + " دقيقة لـ " + qs.length + " سؤال)." });
      var score = scoreFrom(d);
      return {
        id: p.id,
        source: w.kind === "past" ? "PAST_PAPERS" : "MODEL_PAPERS",
        title: p.title || p.label || "",
        subjectId: paperSid,
        subjectIdInferred: !p.subjectId,
        official: !!p.official,
        year: p.year || "",
        region: p.region || "",
        classification: p.classification || "",
        note: p.note || "",
        questions: qs.length,
        byType: byType,
        marksFromRule: computed,
        marksRule: RULES.marksSource,
        marksStated: stated.stated,
        marksStatedParts: stated.parts,
        marksStatedSource: stated.source,
        marksPerQuestionStated: stated.stated == null || !qs.length ? null : round1(stated.stated / qs.length),
        marksDelta: stated.stated == null ? null : computed - stated.stated,
        relatedBankAnswerBias: (deps.bankAnswerPosition && deps.bankAnswerPosition[paperSid]) || null,
        minutes: minutes,
        minutesSource: minutesSource,
        minutesPerQuestion: mpq,
        answeredQuestions: answered,
        answerKey: answered === 0 ? "none" : (answered === qs.length ? "complete" : "partial"),
        answerPosition: ap,
        tfPosition: tfp,
        alwaysFirstOption: ap.n >= 3 && ap.counts[0] === ap.n,
        unitCoverage: {
          computable: units.length > 0,
          confidence: !units.length ? "none" : (unitTotal >= Math.ceil(qs.length * 0.3) ? "partial" : "weak"),
          confidenceLabel: !units.length ? "مش محسوبة" : (unitTotal >= Math.ceil(qs.length * 0.3) ? "جزئي" : "ضعيف"),
          basis: !units.length ? "none" : (withBookPage ? "صفحة كتاب/مفتاح إجابة في السؤال" : "مطابقة سؤال الورقة بسؤال في البنك ثم صفحة البنك → الدرس"),
          units: units.length,
          questionsMapped: unitTotal,
          questionsWithBookPage: withBookPage,
          questionsMatchedInBank: matchedBank,
          unitsDetail: units,
          balance: units.length ? {
            maxShare: maxShare, hhi: hhi,
            verdict: maxShare <= 50 ? "متوازن" : (maxShare <= 70 ? "منحاز" : "مركّز على وحدة واحدة"),
            rule: "التوازن من نصيب أكبر وحدة: ≤ ٥٠٪ متوازن، ≤ ٧٠٪ منحاز، أعلى من كده مركّز."
          } : null
        },
        duplicatesWithinPaper: Object.keys(withinDup).filter(function (k) { return withinDup[k] > 1; }).length,
        matchDiagnostics: {
          bestMatchMedian: bestSims.length ? bestSims.slice().sort(function (x, y) { return x - y; })[Math.floor(bestSims.length / 2)] : null,
          bestMatchMax: bestSims.length ? Math.max.apply(null, bestSims) : null,
          threshold: RULES.paperBankMatch
        },
        repeatsWithOtherPapers: repeats.length,
        repeatShare: repeatShare,
        repeatsSample: repeats.slice(0, 10),
        quality: { score: score, band: bandOf(score), deductions: d, rule: "paperQualityRule" }
      };
    });

    report.sort(function (a, b) { return a.id < b.id ? -1 : 1; });
    var worst = report.slice().sort(function (a, b) {
      if (a.quality.score !== b.quality.score) return a.quality.score - b.quality.score;
      var ga = a.quality.deductions.filter(function (x) { return x.id === "marks-impossible"; }).length;
      var gb = b.quality.deductions.filter(function (x) { return x.id === "marks-impossible"; }).length;
      if (gb !== ga) return gb - ga;
      return a.id < b.id ? -1 : 1;
    }).slice(0, 10).map(function (p, i) {
      return {
        rank: i + 1, id: p.id, title: p.title, subjectId: p.subjectId,
        questions: p.questions, answeredQuestions: p.answeredQuestions,
        marksStated: p.marksStated, marksFromRule: p.marksFromRule,
        unitsComputed: p.unitCoverage.units,
        score: p.quality.score, reasons: p.quality.deductions.map(function (d) { return d.reason; })
      };
    });

    return {
      papers: report,
      counts: {
        papers: report.length,
        past: report.filter(function (p) { return p.source === "PAST_PAPERS"; }).length,
        model: report.filter(function (p) { return p.source === "MODEL_PAPERS"; }).length,
        withAnswerKey: report.filter(function (p) { return p.answerKey !== "none"; }).length,
        noAnswerKey: report.filter(function (p) { return p.answerKey === "none"; }).length
      },
      crossPaperRepeats: {
        count: crossRepeats.length,
        exact: crossRepeats.filter(function (r) { return r.kind === "exact"; }).length,
        near: crossRepeats.filter(function (r) { return r.kind === "near"; }).length,
        threshold: RULES.nearDuplicate,
        sample: crossRepeats.slice(0, 40)
      },
      alwaysFirstOption: report.filter(function (p) { return p.alwaysFirstOption; }).map(function (p) { return { id: p.id, answered: p.answerPosition.n, topShare: p.answerPosition.topShare }; }),
      worst10: worst,
      averageQuality: report.length ? round2(report.reduce(function (a, p) { return a + p.quality.score; }, 0) / report.length) : null
    };
  }

  /* ---------- فهرس البنك لمطابقة أسئلة الأوراق ---------- */
  function toSet(tokens) {
    var s = {};
    for (var i = 0; i < tokens.length; i++) s[tokens[i]] = 1;
    return s;
  }
  function jaccardSet(a, b) {
    var ka = Object.keys(a), kb = Object.keys(b), i, inter = 0;
    if (!ka.length || !kb.length) return 0;
    for (i = 0; i < ka.length; i++) if (b[ka[i]]) inter++;
    return inter / (ka.length + kb.length - inter);
  }
  function bankIndexForPapers(quizzes) {
    var out = {};
    Object.keys(quizzes || {}).sort().forEach(function (bankId) {
      var bank = quizzes[bankId] || {};
      var sid = bank.subjectId || bankId;
      var list = out[sid] || (out[sid] = []);
      (bank.questions || []).forEach(function (q) {
        var tk = tokensOf(q && q.q);
        if (!tk.length) return;
        list.push({ norm: normStrict(q.q), set: toSet(tk), page: q.page || "", bankId: bankId });
      });
    });
    return out;
  }

  /* ---------- المقالي: هل معاه نموذج إجابة؟ ---------- */
  function essayStats(quizzes) {
    var total = 0, withModel = 0, withRubric = 0, bySubject = {};
    Object.keys(quizzes || {}).sort().forEach(function (bankId) {
      var bank = quizzes[bankId] || {};
      var sid = bank.subjectId || bankId;
      (bank.essays || []).forEach(function (e) {
        total++;
        var m = e && e.model && String(e.model).trim().length > 20;
        var r = e && e.rubric && e.rubric.length;
        if (m) withModel++;
        if (r) withRubric++;
        var s = bySubject[sid] || (bySubject[sid] = { essays: 0, withModel: 0, withRubric: 0 });
        s.essays++; if (m) s.withModel++; if (r) s.withRubric++;
      });
    });
    return {
      total: total, withModel: withModel, withRubric: withRubric,
      withoutModel: total - withModel,
      rule: "سؤال مقالي بلا نموذج إجابة (model) أو بلا روبريك مش بيتحط في ورقة محاكاة ومش بيتصحح — mock-exam.js بيستبعده.",
      bySubject: bySubject
    };
  }

  /* ---------- أهم العيوب ---------- */
  function buildFindings(rep) {
    var q = rep.questions, e = rep.exams, out = [];
    function add(id, severity, title, evidence, sample) {
      out.push({ id: id, severity: severity, title: title, evidence: evidence, sample: sample || [] });
    }
    var ap = q.answerPosition;
    if (ap.biased) {
      add("answer-bias-overall", "عالية",
        "الإجابة الصح في البنوك محطوطة في أول خيار في أغلب الأسئلة",
        ["«" + ap.counts[0] + "» من «" + ap.n + "» سؤال إجابته الصح أول خيار (" + ap.topShare + "٪) بدل ٢٥٪ المتوقعة.",
          "كاي² = " + ap.chi2 + " (الحد الحرِج ١٦٫٢٧ عند p<0.001).",
          "التطبيق بيخلط الخيارات عند التحميل (data-normalize.js)، فالطالبة مش بتشوف الانحياز — لكن أي تصدير/طباعة قبل الخلط بيورّثه."],
        ["arabic1:q1", "fiqh:q1"]);
    }
    var kinds = q.totals.kinds;
    var essays = q.essays || { total: 0 };
    if (q.totals.essayShare >= 10) {
      add("essay-share", q.totals.essayShare >= 25 ? "عالية" : "متوسطة",
        "نسبة كبيرة من الأسئلة مقالي ومش بتتصحح آلي",
        ["«" + (kinds.essay + kinds.broken) + "» من «" + q.totals.questions + "» بند مقالي أو بلا خيارات (" + q.totals.essayShare + "٪).",
          "منهم «" + essays.withoutModel + "» مقالي بلا نموذج إجابة مكتوب (من " + essays.total + " في مصفوفات essays)."],
        []);
    }
    var noExplain = 0, noExplainSample = [];
    q.perSubject.forEach(function (s) { noExplain += s.withoutExplain; });
    if (noExplain > 0) {
      add("no-explain", noExplain >= 100 ? "متوسطة" : "منخفضة",
        "أسئلة بلا شرح للإجابة",
        ["«" + noExplain + "» سؤال في البنوك من غير حقل explain، فالطالبة بتشوف الإجابة الصح بلا سبب."], []);
    }
    var mism = (q.banks || []).filter(function (b) { return b.mismatch; });
    if (mism.length) {
      add("bank-subject-mismatch", "متوسطة",
        "بنوك اسم الملف مختلف عن المادة المسجلة فيها",
        mism.map(function (b) {
          return "بنك «" + b.bankId + "»" + (b.title ? " (عنوانه: «" + b.title + "»)" : "") +
            " فيه " + (b.questions + b.essays) + " سؤال مسجَّل بمادة «" + b.bankSubjectId + "»، والمادة اللي اسمها زي اسم الملف («" + b.bankId + "») بتاخد أسئلة غيره.";
        }),
        mism.map(function (b) { return b.bankId; }));
    }
    var noSubj = (q.banks || []).filter(function (b) { return b.missingSubjectId; });
    if (noSubj.length) {
      add("bank-without-subject", "متوسطة",
        "بنوك بلا subjectId",
        noSubj.map(function (b) {
          return "بنك «" + b.bankId + "» فيه " + (b.questions + b.essays) + " سؤال بلا subjectId، فالمادة بتتاخد من اسم الملف بس.";
        }), noSubj.map(function (b) { return b.bankId; }));
    }
    var noOutline = q.subjectsWithoutOutline;
    if (noOutline.length) {
      add("no-outline", "متوسطة",
        "بنوك مالهاش فهرس كتاب، فأسئلتها مش بتتصل بدرس",
        noOutline.map(function (sid) {
          var s = q.perSubject.filter(function (x) { return x.subjectId === sid; })[0];
          return "«" + sid + "»: " + s.questions + " سؤال، ومفيش لها OUTLINE ولا دروس، فمش بتدخل خطة ولا تحليل تغطية.";
        }), noOutline.slice(0, 4));
    }
    var noLesson = q.perSubject.reduce(function (a, s) { return a + s.defects.noLesson; }, 0);
    if (noLesson > 0) {
      add("questions-without-lesson", "متوسطة",
        "أسئلة في مواد ليها فهرس وبرضه مش بتقع على أي درس",
        ["«" + noLesson + "» سؤال صفحته قبل أول درس في الفهرس أو مش مطابقة لمدى أي درس."], []);
    }
    if (q.duplicates.exactGroups > 0 || q.duplicates.nearPairs > 0) {
      add("duplicates", q.duplicates.exactCopies >= 20 ? "متوسطة" : "منخفضة",
        "أسئلة مكررة وشبه مكررة داخل البنوك",
        ["«" + q.duplicates.exactCopies + "» نسخة حرفية مكررة في «" + q.duplicates.exactGroups + "» مجموعة.",
          "«" + q.duplicates.nearPairs + "» زوج بنفس الكلمات بترتيب مختلف (مكرر مؤكَّد).",
          "«" + q.duplicates.similarCandidates + "» زوج متشابه جدًا ومحتاج مراجعة بشرية (مش بيتحسب عيب).",
          "data-normalize.js بيمسح المكرر الحرفي وقت التحميل، فالتكرار مش بيوصل للطالبة، لكنه بيفضل في الملفات."],
        q.duplicates.exact.slice(0, 2).map(function (g) { return g.codes.join(" = "); }));
    }
    var lessonsNoQ = q.lessonsWithoutQuestions.length;
    if (lessonsNoQ > 0) {
      add("lessons-without-questions", lessonsNoQ >= 20 ? "عالية" : "متوسطة",
        "دروس في فهرس الكتاب بلا أي سؤال في البنك",
        ["«" + lessonsNoQ + "» درس من إجمالي دروس الفهرس مفيش عليه ولا سؤال.",
          "الدرس بلا سؤال = الدرجة بتاعته في الامتحان مش متدرَّبة خالص."],
        q.lessonsWithoutQuestions.slice(0, 3).map(function (l) { return l.key + " — " + l.title; }));
    }
    if (e.counts.noAnswerKey > 0) {
      add("papers-without-key", "عالية",
        "أوراق امتحانات منشورة بلا مفتاح إجابة",
        ["«" + e.counts.noAnswerKey + "» ورقة من «" + e.counts.papers + "» كل أسئلتها بلا إجابة في البيانات.",
          "معناها: مفيش تصحيح آلي ولا تحليل لموضع الإجابة الصح على الأوراق الحقيقية."],
        e.papers.filter(function (p) { return p.answerKey === "none"; }).slice(0, 4).map(function (p) { return p.id; }));
    }
    var impossible = e.papers.filter(function (p) {
      return p.quality.deductions.some(function (d) { return d.id === "marks-impossible"; });
    });
    if (impossible.length) {
      add("papers-marks-impossible", "عالية",
        "درجة مطبوعة على الورقة أقل من عدد أسئلتها",
        impossible.map(function (p) {
          return "«" + p.id + "»: مطبوع " + p.marksStated + " درجة لـ " + p.questions + " سؤال.";
        }), []);
    }
    var statedOnly = e.papers.filter(function (p) { return p.marksStated != null; });
    if (statedOnly.length) {
      add("papers-marks-source", "منخفضة",
        "الدرجة المطبوعة مأخوذة من نص الورقة، ومجموع الأسئلة بقاعدة التطبيق — الرقمين مش من نفس المصدر",
        statedOnly.slice(0, 6).map(function (p) {
          return "«" + p.id + "»: مطبوع " + p.marksStated + " (" + p.marksStatedParts.join("+") + ")، وقاعدة التطبيق " + p.marksFromRule + "، والمطبوع بيدي " + p.marksPerQuestionStated + " درجة للسؤال.";
        }), []);
    }
    var noUnit = e.papers.filter(function (p) { return !p.unitCoverage.units; });
    if (noUnit.length) {
      add("papers-no-unit-evidence", "متوسطة",
        "أوراق مفيش دليل يربط أسئلتها بوحدات المنهج",
        ["«" + noUnit.length + "» ورقة من «" + e.counts.papers + "» مفيش ولا سؤال فيها اتوصل بوحدة، فالتغطية والتوازن مش محسوبين."], []);
    }
    if (e.crossPaperRepeats.count > 0) {
      add("papers-repeats", "متوسطة",
        "أسئلة متكررة بين الأوراق",
        ["«" + e.crossPaperRepeats.count + "» زوج سؤال مكرر بين ورقات مختلفة (" + e.crossPaperRepeats.exact + " حرفي، " + e.crossPaperRepeats.near + " شبه حرفي)."], []);
    }
    var order = { "عالية": 0, "متوسطة": 1, "منخفضة": 2 };
    out.sort(function (a, b) { return order[a.severity] - order[b.severity]; });
    return out;
  }

  function buildLimitations(rep, input) {
    var lim = [];
    if (input.normalized || (typeof window !== "undefined" && window && window.__AZHAR_SHUFFLED)) {
      lim.push("البيانات وصلت بعد AZHAR_NORMALIZE: الخيارات متخلطة والمكرر الحرفي ممسوح، فتحليل موضع الإجابة الصح والتكرار الحرفي مش دقيق. الصح إن المحرك يتشغّل على البيانات قبل normalize.");
    }
    if (!rep.questions.difficulty.available) lim.push("مفيش حقل صعوبة على الأسئلة في أي ملف، فمفيش توزيع صعوبة.");
    lim.push("مفيش درجة لكل سؤال في أي ملف (بنوك أو أوراق)؛ الدرجات محسوبة بقاعدة mock-exam.js المكتوبة في rules.marks.");
    lim.push("تغطية الوحدات في الأوراق الحقيقية مبنية على مطابقة نص السؤال بسؤال في البنك لما مفيش صفحة كتاب، وده تقريب مش نص صريح.");
    return lim;
  }

  /* تنضيف: الأرقام جوه «» بتبان غلط في التقرير («4» سؤال) — بنشيل الأقواس من حوالين الأرقام بس */
  function cleanStrings(v) {
    if (typeof v === "string") return v.replace(/«([0-9][0-9.,٪]*)»/g, "$1");
    if (Array.isArray(v)) return v.map(cleanStrings);
    if (v && typeof v === "object") {
      var out = {};
      Object.keys(v).forEach(function (k) { out[k] = cleanStrings(v[k]); });
      return out;
    }
    return v;
  }

  /* ---------- المدخل الرئيسي ---------- */
  function analyzeContent(input, options) {
    input = input || {};
    options = options || {};
    var quizzes = input.quizzes || input.QUIZZES || {};
    var outline = input.outline || input.OUTLINE || {};
    var lessons = input.lessons || input.LESSONS || {};
    var subjects = input.subjects || input.SUBJECTS || [];
    var schedule = input.exams || input.EXAMS || [];
    var pastPapers = input.pastPapers || input.PAST_PAPERS || {};
    var modelPapers = input.modelPapers || input.MODEL_PAPERS || [];

    var deps = { lessonIndex: lessonIndex(outline), bankBySubject: bankIndexForPapers(quizzes) };
    var q = analyzeQuestions({ quizzes: quizzes, outline: outline, lessons: lessons, subjects: subjects }, deps);
    q.essays = essayStats(quizzes);
    var bankAP = {};
    q.perSubject.forEach(function (s) { bankAP[s.subjectId] = s.answerPosition; });
    deps.bankAnswerPosition = bankAP;
    var e = analyzeExams({
      outline: outline, exams: schedule, pastPapers: pastPapers, modelPapers: modelPapers
    }, deps);

    var rep = {
      module: "analytics-content",
      version: VERSION,
      generatedAt: options.generatedAt || null,
      sources: {
        banks: Object.keys(quizzes).length,
        questions: q.totals.questions,
        essays: q.essays.total,
        outlineSubjects: Object.keys(outline).length,
        outlineLessons: Object.keys(deps.lessonIndex).reduce(function (a, k) { return a + deps.lessonIndex[k].length; }, 0),
        lessonEntries: Object.keys(lessons).length,
        subjects: (subjects || []).length,
        scheduleRows: (schedule || []).length,
        papers: e.counts.papers
      },
      rules: RULES,
      qualityRule: { scale: RULES.qualityScale, deductions: QUALITY_DEDUCTIONS },
      paperQualityRule: { scale: RULES.qualityScale, deductions: PAPER_DEDUCTIONS },
      questions: q,
      exams: e
    };
    rep.findings = buildFindings(rep);
    rep.limitations = buildLimitations(rep, input);
    return cleanStrings(rep);
  }

  return {
    VERSION: VERSION,
    RULES: RULES,
    analyzeContent: analyzeContent,
    analyzeQuestions: function (input) { return analyzeQuestions(input, { lessonIndex: lessonIndex(input.outline || {}) }); },
    analyzeExams: function (input) {
      var li = lessonIndex(input.outline || {});
      return analyzeExams(input, { lessonIndex: li, bankBySubject: bankIndexForPapers(input.quizzes || {}) });
    },
    helpers: {
      asciiDigits: asciiDigits, normText: normText, normStrict: normStrict, tokensOf: tokensOf, tokensAll: tokensAll, jaccard: jaccard,
      pageNumbers: pageNumbers, firstPage: firstPage, kindOf: kindOf, isTrueFalse: isTrueFalse,
      levRatio: levRatio, lessonIndex: lessonIndex, lessonForPage: lessonForPage, answerPosition: answerPosition,
      parseStatedMarks: parseStatedMarks, scoreFrom: scoreFrom, bandOf: bandOf,
      duplicatesOf: duplicatesOf, minutesFromSchedule: minutesFromSchedule, MARKS_ALL: MARKS_ALL
    }
  };
});
