/* مساعد المادة — بحث محلي بالكامل في مادة التطبيق: الدروس المكتوبة، فهارس المنهج، وبنك الأسئلة.
   لا إنترنت ولا نموذج لغوي: كل إجابة مربوطة بنص موجود ومصدره وصفحته، ولو السؤال خارج المادة يرفض صراحة.
   يُستخدم من التطبيق (window.ASSIST) ومن حزمة قياس الدقة (node) بنفس الكود. */
(function (root) {
  "use strict";

  /* ---------- تطبيع النص العربي كما يكتبه الطالب ---------- */
  var DIACRITICS = /[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g;

  function normalize(t) {
    return String(t == null ? "" : t)
      .replace(DIACRITICS, "")                 // تشكيل وتطويل
      .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627") // أ إ آ ٱ → ا
      .replace(/\u0624/g, "\u0648")            // ؤ → و
      .replace(/\u0626/g, "\u064A")            // ئ → ي
      .replace(/\u0649/g, "\u064A")            // ى → ي
      .replace(/\u0629/g, "\u0647")            // ة → ه
      .replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); }) // ٠-٩ → 0-9
      .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); })
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  /* كلمات وظيفية وأدوات سؤال: لا تحمل المضمون، فلا تُحسب في التغطية ولا في الترتيب. */
  var STOP = {};
  ("من في على عن الى إلى مع هذا هذه ذلك تلك التي الذي التى الذى هو هي هم ان أن إن كان كانت يكون تكون ما ماذا لماذا ليه ليش ازاي إزاي كيف متى اين أين فين يعني يعنى هل ثم او أو و ف ب ك ل يا ايها أيها "
   + "اشرح اشرحلي شرح فسر فسرلي وضح وضحلي ابسط أبسط بسط فهمني عرف عرفني تعريف ايه إيه معنى يعرف قول قولي اذكر اذكرلي بين بينلي "
   + "درس الدرس صفحه صفحة الكتاب كتاب الفصل الوحده الوحدة الجزء الباب ماده مادة منهج المنهج موجوده موجودة كام رقم "
   + "دي ده دا تاني تانيه تانية تانى الاختيار الخيار اجابه إجابة صح صحيحه صحيحة غلط غلطخ خطا خطأ "
   + "عايز عاوز اريد أريد ممكن لو عشان علشان بس كمان ايضا أيضا جدا "
   + "what who why how when where which does did do is was were are the a an of in to for about with and or that this these those it its he she they them his her their there here mean meaning means word words chapter story pass"
   ).split(/\s+/).forEach(function (w) {
    if (w) STOP[normalize(w)] = 1;
  });

  /* جوانب السؤال: الطالب يسأل «كام/معنى/شروط/أنواع» والكتاب يجيب بصيغة أخرى.
     نُبقيها كلمات مضمون (لا تُحذف) لكن نُعزّز الوثيقة التي تحمل نفس الجانب. */
  var ASPECTS = {
    "كم": ["عدد", "اربع", "ثلاث", "اثنتين", "خمس", "سته", "سبعه", "ثمان", "تسع", "عشر", "مائه", "الف", "كام"],
    "كام": ["عدد", "كام", "اربع", "ثلاث", "خمس", "سته", "عشر"],
    "معني": ["معني", "يعني", "اي", "المراد", "تعريف"],
    "تعريف": ["تعريف", "هو", "المراد", "معني"],
    "شروط": ["شرط", "شروط", "يشترط"],
    "شرط": ["شرط", "شروط", "يشترط"],
    "انواع": ["نوع", "انواع", "اقسام", "قسم"],
    "اركان": ["ركن", "اركان"],
    "حكم": ["حكم", "واجب", "حرام", "مباح", "مكروه", "فرض", "سنه", "جائز", "يجوز", "لا يجوز"],
    "دليل": ["قال تعالي", "قوله", "الايه", "حديث", "دليل"],
    "اسباب": ["سبب", "اسباب", "لان", "لذلك"],
    "فرق": ["فرق", "بين", "بخلاف", "اما"],
    "مده": ["مده", "اشهر", "ايام", "سنه", "حول"]
  };

  var PREFIX = ["وال", "بال", "كال", "فال", "لل", "ال", "و", "ف", "ب", "ك", "ل"];

  var SUFFIX = ["هما", "هم", "هن", "كما", "كم", "نا", "ها", "ات", "ون", "ين", "ان", "يه", "ه", "ي"];

  function stem(w) {
    for (var i = 0; i < PREFIX.length; i++) {
      var p = PREFIX[i];
      if (w.length - p.length >= 2 && w.indexOf(p) === 0) { w = w.slice(p.length); break; }
    }
    /* لاحقات شائعة: أنواعه/أنواعها/الهمزات… حتى يلتقي ما يكتبه الطالب بما في الكتاب */
    for (var j = 0; j < SUFFIX.length; j++) {
      var sfx = SUFFIX[j];
      if (w.length - sfx.length >= 3 && w.slice(-sfx.length) === sfx) { w = w.slice(0, -sfx.length); break; }
    }
    return w;
  }

  function tokens(t) {
    var out = [];
    normalize(t).split(" ").forEach(function (w) {
      if (!w) return;
      /* الأرقام مضمون حتى لو خانة واحدة: معادلات الرياضيات تُعرف بأرقامها */
      if (/^\d+$/.test(w)) { out.push(w); return; }
      if (w.length < 2) return;
      if (STOP[w]) return;
      var s = stem(w);
      if (STOP[s]) return;
      if (s.length < 2) return;
      out.push(s);
    });
    return out;
  }

  function contentTokens(t) { return tokens(t); }

  /* ---------- بناء الفهرس ---------- */
  var IDX = null, IDXF = null;

  function subjectName(sid) {
    var list = root.SUBJECTS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === sid) return list[i].name;
    return sid;
  }

  function lessonMeta(key) {
    var parts = String(key).split(":");
    var sid = parts[0], ui = +parts[1], li = +parts[2];
    var o = (root.OUTLINE || {})[sid];
    var unit = o && o.units && o.units[ui] ? o.units[ui] : null;
    var les = unit && unit.lessons && unit.lessons[li] ? unit.lessons[li] : null;
    return {
      sid: sid, subject: subjectName(sid),
      unit: unit ? unit.title : "", unitPage: unit && unit.page ? "ص " + unit.page : "",
      lesson: les ? les.title : "", lessonPage: les && les.page ? "ص " + les.page : ""
    };
  }

  function buildIndex(withOptions) {
    var docs = [];
    var LESSONS = root.LESSONS || {}, OUTLINE = root.OUTLINE || {}, QUIZZES = root.QUIZZES || {};

    Object.keys(LESSONS).forEach(function (k) {
      var L = LESSONS[k], sid = k.split(":")[0], meta = lessonMeta(k);
      (L.summary || []).forEach(function (par, i) {
        docs.push({
          kind: "lesson", key: k, sid: sid, title: L.title, page: L.pages || "", idx: i,
          text: par, source: L.source || "", meta: meta, simple: false
        });
      });
      (L.keyPoints || []).forEach(function (kp) {
        docs.push({
          kind: "lesson", key: k, sid: sid, title: L.title, page: L.pages || "", idx: 90,
          text: kp, source: L.source || "", meta: meta, simple: false
        });
      });
      (L.simple || []).forEach(function (sp, i) {
        docs.push({
          kind: "lesson", key: k, sid: sid, title: L.title, page: L.pages || "", idx: 200 + i,
          text: sp, source: L.source || "", meta: meta, simple: true
        });
      });
    });

    Object.keys(OUTLINE).forEach(function (sid) {
      var o = OUTLINE[sid] || {};
      (o.units || []).forEach(function (u, ui) {
        docs.push({
          kind: "outline", sid: sid, title: u.title, page: u.page ? "ص " + u.page : "",
          text: u.title, unit: ui, meta: lessonMeta(sid + ":" + ui + ":0")
        });
        (u.lessons || []).forEach(function (l, li) {
          docs.push({
            kind: "outline", sid: sid, title: l.title, page: l.page ? "ص " + l.page : "",
            text: l.title, unit: ui, lesson: li, key: sid + ":" + ui + ":" + li,
            meta: lessonMeta(sid + ":" + ui + ":" + li)
          });
        });
      });
    });

    Object.keys(QUIZZES).forEach(function (qid) {
      var bank = QUIZZES[qid];
      (bank.questions || []).forEach(function (q, i) {
        var code = qid + ":q" + (i + 1);
        var opts = q.options || [];
        docs.push({
          kind: "quiz", key: code, sid: bank.subjectId || qid, title: q.q,
          page: q.page || "", source: q.source || bank.source || "",
          text: withOptions ? [q.q].concat(opts).join(" ") + " " + (q.explain || "") : [q.q].join(" ") + " " + (q.explain || ""),
          qtext: q.q, qtype: q.type || "mcq", options: opts, answer: q.answer != null ? opts[q.answer] : null,
          explain: q.explain || "", meta: { sid: bank.subjectId || qid, subject: subjectName(bank.subjectId || qid) }
        });
      });
    });

    var df = {}, total = 0;
    docs.forEach(function (d) {
      var seen = {}, ts = tokens(d.text + " " + d.title);
      d.len = ts.length; total += d.len;
      d.tf = {};
      ts.forEach(function (t) {
        d.tf[t] = (d.tf[t] || 0) + 1;
        if (!seen[t]) { seen[t] = 1; df[t] = (df[t] || 0) + 1; }
      });
      d.ntext = normalize(d.text + " " + d.title);
    });

    return { docs: docs, df: df, n: docs.length, avg: total / Math.max(1, docs.length) };
  }

  function idx(full) {
    if (full) return IDXF || (IDXF = buildIndex(true));
    return IDX || buildIndex();
  }

  function tl0(d) { return d.__tl || (d.__tl = normalize(d.title)); }

  /* مسرد عبور بين العربي والإنجليزي لمادة القارئ الإنجليزي: الطالب يسأل بالعربي والكتاب بالإنجليزية.
     مسرد فقط (أسماء الأعلام وكلمات المتن)، وليس ترجمة آلية. */
  var CROSS = {
    "ماري": "mary", "مارثا": "martha", "ديكون": "dickon", "كرافن": "craven", "ميدلوك": "medlock",
    "جنينه": "garden", "حديقه": "garden", "مفتاح": "key", "كوليرا": "cholera", "عصفور": "robin",
    "عم": "uncle", "خادمه": "maid", "بيت": "manor", "قصر": "manor", "باب": "door", "بذور": "seeds",
    "شجره": "tree", "غرفه": "room", "انجلترا": "england", "الهند": "india", "يتيم": "orphan",
    "قصه": "story", "فصل": "chapter", "شخصيه": "character", "معني": "mean", "كلمه": "word",
    /* القارئ الإنجليزي: كلمات المتن التي يسأل بها الطالب بالعربي */
    "مينا": "port", "ميناء": "port", "وباء": "outbreak", "كوليرا": "cholera",
    "اثر": "effect", "تاثير": "effect", "بعت": "sent", "بعتت": "sent", "ارسل": "sent",
    "حسنت": "improved", "تحسن": "improved", "بتحس": "feel", "تحس": "feel", "شعور": "feel",
    "بتشتغل": "work", "تشتغل": "work", "اشتغل": "worked", "بتعمل": "do", "عمل": "did",
    "قابل": "met", "التقي": "met", "لقا": "found", "لقت": "found", "وجد": "found",
    "سافر": "travel", "رحل": "left", "وصل": "arrived", "رجع": "returned",
    "مرض": "ill", "مات": "died", "موت": "death", "ام": "mother", "اب": "father",
    /* مصطلحات الحاسب: الكتاب يذكر المصطلح العربي والإنجليزي معًا بين قوسين */
    "التجريد": "abstraction", "تجريد": "abstraction",
    "التحليل": "decomposition", "تحليل": "decomposition",
    "الانماط": "pattern", "نمط": "pattern", "التعرف": "recognition", "تعرف": "recognition",
    "الخوارزميه": "algorithm", "خوارزميه": "algorithm", "خوارزميات": "algorithms",
    "التدفق": "flowchart", "خريطه": "flowchart",
    "تسلسلي": "sequential", "تسلسليه": "sequential",
    "شرطي": "conditional", "شرطيه": "conditional"
  };

  /* ---------- بحث BM25 + تعزيز العبارة والعنوان ---------- */
  function search(q, opts) {
    opts = opts || {};
    var ix = idx(!!opts.__full);
    var qs = tokens(q);
    if (!qs.length) return [];
    var uniq = [];
    qs.forEach(function (t) { if (uniq.indexOf(t) < 0) uniq.push(t); });
    var phrase = normalize(q);
    var k1 = 1.2, b = 0.75;

    /* توسيع بالمسرد: كلمات إنجليزية مكافئة لكلمات عربية في السؤال */
    var extra = [];
    normalize(q).split(" ").forEach(function (w) {
      var e = CROSS[w] || CROSS[stem(w)];
      if (e && extra.indexOf(e) < 0) extra.push(e);
    });

    var scored = ix.docs.map(function (d) {
      var sc = 0, hits = 0;
      uniq.forEach(function (t) {
        var f = d.tf[t] || 0;
        if (!f) return;
        hits++;
        var idf = Math.log(1 + ix.n / (1 + (ix.df[t] || 0)));
        sc += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / Math.max(1, ix.avg)));
      });
      if (!hits) {
        /* لا مطابقة عربية: قد يكون السؤال عربيًّا والمادة إنجليزية */
        var exHits = 0;
        extra.forEach(function (t) { if (d.tf[t]) exHits++; });
        if (!exHits) return null;
        sc = 1.2 * exHits;
        extra.forEach(function (t) { if (tl0(d).indexOf(t) >= 0) sc += 0.9; });
        /* سؤال البنك: نص السؤال نفسه أهم من نص الخيارات */
      if (d.kind === "quiz" && d.qtext) {
        var qtl = normalize(d.qtext), qhits = 0;
        uniq.forEach(function (t) { if (qtl.indexOf(t) >= 0) qhits++; });
        if (qhits) sc += 0.5 * qhits;
        /* السؤال المقالي إجابة موسّعة: ما يُفضّل إلا لو الطالب طلب شرحًا أو تعدادًا */
        if (d.qtype === "essay" && !/اشرح|اذكر|بين|عدد|وضح|علل/.test(normalize(q))) sc *= 0.75;
      }
      if (d.kind === "lesson") sc *= 1.12;
        return { d: d, sc: sc, cover: 0.5, hits: 1, cross: true };
      }
      var exHitN = 0; extra.forEach(function (t) { if (d.tf[t]) exHitN++; });
      var cover = Math.max(hits / uniq.length, extra.length ? (hits + exHitN) / (uniq.length + extra.length) : 0);
      extra.forEach(function (t) { if (d.tf[t]) sc += 3.5; });
      var tl = normalize(d.title);
      var titleHits = 0;
      uniq.forEach(function (t) { if (tl.indexOf(t) >= 0) titleHits++; });
      if (titleHits) {
        /* مطابقة عنوان الدرس أهم من تكرار الكلمة داخل نصه */
        sc += 1.6 * titleHits * (d.kind === "lesson" ? 1 : 0.6);
        if (titleHits === uniq.length) sc += 3.5;
      }
      if (tl && phrase && tl.indexOf(phrase) >= 0) sc += 1.2;
      if (phrase.length > 8 && d.ntext.indexOf(phrase) >= 0) sc += 1.6;
      sc *= 0.55 + 0.45 * cover;                       // تغطية كلمات السؤال
      /* سؤال رقمي: الخيارات التي فيها أرقام هي المقصودة */
      if (/\b(كام|كم)\b/.test(normalize(q)) && d.options) {
        var nums = d.options.filter(function (o) { return /[0-9\u0660-\u0669]/.test(String(o)); }).length;
        if (nums) sc += 0.7 + 0.1 * nums;
      }
      /* تعزيز الجانب: «كام/شروط/معنى/حكم» */
      var qn = normalize(q);
      Object.keys(ASPECTS).forEach(function (k) {
        if (qn.indexOf(k) < 0) return;
        var words = ASPECTS[k], hitA = 0;
        words.forEach(function (w) { if (d.ntext.indexOf(normalize(w)) >= 0) hitA++; });
        if (hitA) sc += 0.5 + 0.12 * hitA;
      });
      /* عقوبة «الشمول»: مستند يضم كلمات نادرة كثيرة لا علاقة لها بالسؤال ليس هو المقصود */
      var rq = 0;
      Object.keys(d.tf).forEach(function (t) { if ((ix.df[t] || 0) <= Math.max(2, ix.n * 0.03) && uniq.indexOf(t) < 0) rq++; });
      if (rq) sc *= 1 / (1 + 0.03 * rq);
      if (d.qtype === "essay" && uniq.length <= 5 && !/اشرح|اذكر|بين|عدد|وضح|علل|قارن/.test(normalize(q))) sc *= 0.6;
      /* تطابق تام: كل كلمات سؤال البند موجودة في سؤال الطالب ⇒ البند هو المقصود */
      if (d.qtext) {
        var dt = tokens(d.qtext), un = 0, miss = 0;
        dt.forEach(function (tk) { if (tk.length < 2) return; un++; if (uniq.indexOf(tk) < 0) miss++; });
        if (un >= 2 && miss === 0) sc += 3.0;
      }
      /* أسئلة النفي: بند «ليس من …» لا يجيب سؤالًا عن المهام المطلوبة */
      if (d.qtext && /ليس من|غير أن|ما عدا/.test(normalize(d.qtext)) && !/ليس|غير|مش|ما عدا|لا /.test(normalize(q))) sc *= 0.6;
      /* سؤال «ليه»: البند الذي يذكر السبب أرجح من بند التاريخ أو العدد */
      if (d.qtext && /ليه|لماذا|ليش|بسبب ايه|عشان ايه/.test(normalize(q)) && /سبب|بسبب|لان|حتي|كي /.test(normalize(d.qtext))) sc += 1.5;
      /* عمليات متضادة في الصرف: «تحذف» لا يجيبها بند «تزاد» */
      if (d.qtext) {
        var nq2 = normalize(q), nqt = normalize(d.qtext);
        if (/تحذف|حذف/.test(nq2) && /تزاد|زياده|تزاد/.test(nqt) && !/تحذف|حذف/.test(nqt)) sc *= 0.55;
        if (/تزاد|زياده/.test(nq2) && /تحذف|حذف/.test(nqt) && !/تزاد|زياده/.test(nqt)) sc *= 0.55;
      }
      if (d.kind === "lesson") sc *= 1.12;
      if (opts.preferSimple && d.simple) sc *= 1.4;
      if (opts.kind && d.kind !== opts.kind) sc *= 0.35;
      return { d: d, sc: sc, cover: cover, hits: hits };
    }).filter(function (x) {
      if (!x || x.sc <= 0) return false;
      var need = uniq.length >= 3 ? 0.4 : (uniq.length === 2 ? 0.5 : 1);
      return x.cover >= need;
    });

    scored.sort(function (a, b2) { return b2.sc - a.sc; });
    if (!scored.length && !opts.__full) {
      /* لا نتيجة من نص السؤال وحده: نعيد البحث مع نص الخيارات (احتياطي فقط، لا يغيّر الترتيب الأساسي) */
      var fb = search(q, { limit: opts.limit, __full: true });
      if (fb.length) return fb;
    }
    return scored.slice(0, opts.limit || 8);
  }

  /* ---------- تحديد نوع السؤال ---------- */
  /* «اين/فين» تُقارن ككلمة كاملة، وإلا التقطت «الباين» و«زاين» */
  var LOCATE_WORDS = { "فين": 1, "فىن": 1, "اين": 1, "أين": 1, "وين": 1, "مكان": 1 };
  var RE_LOCATE = /(مكان الدرس|مكانه في المنهج|صفحه كام|صفحة كام|رقم الصفح|في اي درس|في أى درس|في انهي درس|في انهى درس|في أي وحده|في اي وحده|في أي فصل)/;
  var WHY_WORDS = { "ليه": 1, "لماذا": 1, "ليش": 1, "علشان": 1, "عشان": 1 };
  var RE_WHY = /(علشان ايه|عشان ايه|ازاي صح|إزاي صح|ازاى صح|صح ليه|غلط ليه|الخيار التاني|الاختيار التاني|الاجابه دي|الإجابة دي|تصحيح)/;
  var RE_SIMPLE = /(ابسط|أبسط|بسط|اشرح|اشرحلي|فسر|وضح|فهمني|مبسط|بسيط|بشرح بسيط|قوللي ببساطه|ببساطة)/;

  function intentOf(q) {
    var n = normalize(q);
    if (/اذكر|عدّد|عدد|بين |وضح/.test(n) && !/ابسط|أبسط|فهمني|بسط/.test(n)) return "lookup";
    var wt = normalize(q).split(" "), isLoc = false;
    for (var wi = 0; wi < wt.length; wi++) { if (LOCATE_WORDS[wt[wi]]) { isLoc = true; break; } }
    if (isLoc || RE_LOCATE.test(n)) return "locate";
    var isWhy = false;
    for (var wi2 = 0; wi2 < wt.length; wi2++) { if (WHY_WORDS[wt[wi2]]) { isWhy = true; break; } }
    if (isWhy || RE_WHY.test(n)) return "why";
    if (RE_SIMPLE.test(n)) return "simplify";
    return "lookup";
  }

  /* ---------- الإجابة ---------- */
  var REFUSAL = "السؤال ده مش في المادة اللي عندي، ومش هخمّن. اللي أقدر أجاوب منه: الدروس المكتوبة، فهارس المنهج بصفحاتها، وبنك الأسئلة بمصادره. جرّب تسأل عن درس أو قاعدة أو سؤال منهم.";

  function bestLessonDocs(res) {
    var byKey = {};
    res.forEach(function (r) {
      if (r.d.kind !== "lesson") return;
      if (!byKey[r.d.key]) byKey[r.d.key] = { key: r.d.key, docs: [], score: 0 };
      byKey[r.d.key].docs.push(r.d);
      byKey[r.d.key].score = Math.max(byKey[r.d.key].score, r.sc);
    });
    var list = Object.keys(byKey).map(function (k) { return byKey[k]; });
    list.sort(function (a, b) { return b.score - a.score; });
    return list;
  }

  function bestQuizDocs(res) {
    var byKey = {};
    res.forEach(function (r) {
      if (r.d.kind !== "quiz") return;
      if (!byKey[r.d.key] || byKey[r.d.key].score < r.sc) byKey[r.d.key] = { doc: r.d, score: r.sc };
    });
    return Object.keys(byKey).map(function (k) { return byKey[k]; })
      .sort(function (a, b) { return b.score - a.score; });
  }

  var METAW = { "ليه": 1, "لماذا": 1, "ليش": 1, "الاجابه": 1, "الإجابة": 1, "دي": 1, "ده": 1, "صح": 1, "غلط": 1,
    "الخيار": 1, "الاختيار": 1, "التاني": 1, "التانية": 1, "التانى": 1, "ايه": 1, "إيه": 1, "يعني": 1, "معني": 1,
    "اشرح": 1, "اشرحلي": 1, "وضح": 1, "فسر": 1, "سؤال": 1, "السؤال": 1, "في": 1, "فى": 1, "عن": 1, "هو": 1, "هي": 1 };

  var METAS = (function () {
    var s = {};
    Object.keys(METAW).forEach(function (w) { s[stem(normalize(w))] = 1; s[normalize(w)] = 1; });
    return s;
  })();

  function isMeta(t) { return !!(METAW[t] || METAS[t] || METAW[normalize(t)] || METAS[normalize(t)]); }

  function stripMeta(q) {
    return tokens(q).filter(function (t) { return !isMeta(t); }).join(" ");
  }

  /* أرقام الصفحات بالخط العربي داخل النصوص العربية: ص 57 ← ص ٥٧ */
  function arNum(s) {
    return String(s == null ? "" : s).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; });
  }

  function ask(q) {
    var intent = intentOf(q);
    /* سؤال بلا موضوع: «ليه الإجابة دي صح؟» وحدها — نسأل عن الدرس بدل التخمين */
    var hasSym = /[0-9]/.test(q) || /[A-Za-z]{2,}/.test(q);
    var content = tokens(q).filter(function (t) { return !isMeta(t); });
    if (!hasSym && !content.length) {
      return {
        intent: intent, refused: true,
        text: "أنهي درس أو سؤال بالظبط؟ اكتب الموضوع جنب السؤال وأنا أجاوب من المنهج بمصدره.\nمثال: «ليه الإجابة دي صح في درس الظهار؟»",
        refs: []
      };
    }
    var qq = q;
    if (intent === "why" || intent === "simplify") {
      var stripped = stripMeta(q);
      if (stripped && stripped !== tokens(q).join(" ")) qq = stripped;
    }
    var res = search(qq, { preferSimple: intent === "simplify", limit: 12 });
    if (!res.length || res[0].sc < 1.0) {
      return { intent: intent, refused: true, text: REFUSAL, refs: [] };
    }
    /* سؤال غامض: تغطية ضعيفة وسؤال قصير ⇒ رفض بدل أقرب شيء */
    if (!res[0].cross && res[0].cover < 0.6 && res[0].sc < 3.2 && res[0].d.kind === "quiz") {
      return { intent: intent, refused: true, text: REFUSAL, refs: [] };
    }

    if (intent === "locate") {
      var ol = res.filter(function (r) { return r.d.kind === "outline" || r.d.kind === "lesson"; });
      var pickLoc = ol[0] || res[0];
      var m = pickLoc.d.meta || lessonMeta(pickLoc.d.key || "");
      var title = pickLoc.d.kind === "outline" ? pickLoc.d.title : pickLoc.d.title;
      var text = "المادة: " + (m.subject || subjectName(pickLoc.d.sid)) +
        (m.unit ? " · " + m.unit : "") +
        " · الدرس: " + (m.lesson || title) +
        (pickLoc.d.page || m.lessonPage ? " · " + arNum(pickLoc.d.page || m.lessonPage) : "");
      return { intent: intent, refused: false, text: text, doc: pickLoc.d, refs: res.slice(1, 4).map(function (r) { return r.d; }) };
    }

    if (intent === "why") {
      var qs = bestQuizDocs(res);
      if (qs.length) {
        var it = qs[0].doc;
        var out = "الإجابة الصحيحة: " + (it.answer || "—") + ".\n" + it.explain;
        /* «ليه الخيار التاني غلط؟»: نسمّي الخيارات الأخرى ونبيّن أن الكتاب يثبت الصحيح وحده */
        if (/التاني|التانية|التانى|التانية|الاختيار|الخيارات/.test(normalize(q)) && it.options && it.options.length > 1) {
          var wrong = it.options.filter(function (o) { return String(o) !== String(it.answer); });
          if (wrong.length) {
            out += "\nالخيارات التانية مش هي إجابة الكتاب: " + wrong.join(" / ") + "." +
              "\nوالدليل: نص الكتاب اللي فوق هو اللي يثبت «" + it.answer + "».";
          }
        }
        out += "\nالمصدر: " + it.source + " — " + it.page;
        var ruleDoc = res.filter(function (r) { return r.d.kind === "lesson" && !r.d.simple; })[0];
        var ldocs = res.filter(function (r) { return r.d.kind === "lesson" && !r.d.simple; });
        if (ldocs.length > 1) {
          var itk = tokens(it.qtext || "");
          ruleDoc = ldocs.slice().sort(function (a, b) {
            var sa = 0, sb = 0;
            itk.forEach(function (tk) { if (tokens(a.d.text).indexOf(tk) >= 0) sa++; if (tokens(b.d.text).indexOf(tk) >= 0) sb++; });
            return sb - sa;
          })[0];
        }
        if (ruleDoc) {
          /* نعرض القاعدة فقط لو ليها صلة بالسؤال، وإلا نتركها خارج الإجابة */
          var itk2 = tokens(it.qtext || ""), rt = tokens(ruleDoc.d.text || ""), rel = 0;
          itk2.forEach(function (tk) { if (rt.indexOf(tk) >= 0) rel++; });
          if (rel > 0) out += "\nالقاعدة المنصوصة: " + ruleDoc.d.text + "\n(" + (ruleDoc.d.source || "") + " — " + arNum(ruleDoc.d.page || "") + ")";
        }
        return { intent: intent, refused: false, text: out, doc: it, refs: res.slice(1, 4).map(function (r) { return r.d; }) };
      }
      /* السؤال نفسه مش في البنك: نشرح القاعدة المنصوصة بدل الرفض */
      var onlyL = res.filter(function (r) { return r.d.kind === "lesson"; })[0];
      if (onlyL) {
        return {
          intent: intent, refused: false,
          text: "السؤال ده مش في بنك الأسئلة اللي عندي، فمش هخمّن إجابته. القاعدة اللي بيتبنى عليها في الدرس:\n" +
            onlyL.d.text + "\nالمصدر: " + (onlyL.d.source || "") + " — " + (onlyL.d.page || ""),
          doc: onlyL.d, refs: []
        };
      }
    }

    if (intent === "simplify") {
      var lessons = bestLessonDocs(res);
      if (lessons.length) {
        var L = root.LESSONS[lessons[0].key];
        var body;
        if (L && L.simple && L.simple.length) {
          body = L.simple.slice(0, 3).map(function (p, i) { return (i + 1) + ". " + p; }).join("\n");
        } else {
          /* مفيش نسخة مبسطة مكتوبة: نركّز إجابة الدرس على الجملة/الجملتين اللي بتجاوب السؤال
             بدل ما نرمي الدرس كله، ونقول إن ده مقتطف من نص الكتاب. */
          var qs2 = tokens(q);
          var sents = [];
          (L ? L.summary : []).forEach(function (par) {
            String(par).split(/(?<=[.؛!؟])\s+|\n/).forEach(function (sn) {
              sn = String(sn).trim();
              if (sn.length > 25) sents.push(sn);
            });
          });
          var ranked = sents.map(function (sn) {
            var ts = tokens(sn), hit = 0;
            qs2.forEach(function (t) { if (ts.indexOf(t) >= 0) hit++; });
            return { sn: sn, sc: hit + (sn.length < 220 ? 0.3 : 0) };
          }).sort(function (a, b) { return b.sc - a.sc; });
          var pick = ranked.filter(function (r) { return r.sc > 0; }).slice(0, 2);
          if (!pick.length) pick = ranked.slice(0, 2);
          body = pick.map(function (r, i) { return (i + 1) + ". " + r.sn; }).join("\n") +
            "\n(مقتطف من نص الدرس؛ افتح الدرس للشرح الكامل.)";
        }
        var meta = lessonMeta(lessons[0].key);
        return {
          intent: intent, refused: false,
          text: L.title + "\n" + body + "\nالمصدر: " + (L.source || "") + " — " + arNum(L.pages || ""),
          doc: lessons[0].docs[0], lessonKey: lessons[0].key,
          refs: res.slice(1, 4).map(function (r) { return r.d; })
        };
      }
    }

    /* lookup: تعريف/قاعدة/معلومة */
    var lessons2 = bestLessonDocs(res), quizzes = bestQuizDocs(res);
    var bestL = lessons2[0], bestQ = quizzes[0];
    if (bestL && (!bestQ || bestL.score >= bestQ.score * 0.72)) {
      var LD = root.LESSONS[bestL.key] || {};
      var mm = lessonMeta(bestL.key);
      var paras = bestL.docs.slice().sort(function (a, b) { return (b.sc || 0) - (a.sc || 0); })
        .slice(0, 3).map(function (d) { return d.text; });
      return {
        intent: intent, refused: false,
        text: (LD.title || "") + "\n" + paras.join("\n") +
          "\nالمصدر: " + (LD.source || "") + " — " + arNum(LD.pages || "") +
          (mm.unit ? "\n" + mm.subject + " · " + mm.unit : ""),
        doc: bestL.docs[0], lessonKey: bestL.key,
        refs: res.slice(1, 4).map(function (r) { return r.d; })
      };
    }
    if (bestQ) {
      var it2 = bestQ.doc;
      return {
        intent: intent, refused: false,
        text: it2.qtext + "\nالإجابة الصحيحة: " + (it2.answer || "—") + ".\n" + it2.explain +
          "\nالمصدر: " + it2.source + " — " + it2.page,
        doc: it2, refs: res.slice(1, 4).map(function (r) { return r.d; })
      };
    }
    return { intent: intent, refused: true, text: REFUSAL, refs: [] };
  }

  root.ASSIST = {
    normalize: normalize, tokens: tokens, stem: stem,
    search: search, ask: ask, buildIndex: buildIndex,
    intentOf: intentOf, lessonMeta: lessonMeta, subjectName: subjectName,
    size: function () { return idx().docs.length; }
  };
})(typeof window !== "undefined" ? window : globalThis);
