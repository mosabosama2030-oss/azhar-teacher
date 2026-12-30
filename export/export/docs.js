/* export/docs.js — يبني "مستندات" على شكل قوائم بلوكات (h1/h2/p/bullets/table/kv/...)
   نفس البلوكات تُرسم بعدين في DOCX وفي HTML/PDF، فالنتيجة متطابقة في المعنى. */
"use strict";

var M = require("./model.js");
var arNum = M.arNum;

var STATUS = {
  verified: "المنهج مستخرج من الكتاب الرسمي",
  partial: "استُخرج جزء من المنهج",
  pending: "المنهج لم يُستخرج بعد — قيد التحقق"
};

/* اسم الكتاب من نص المصدر: «الكتاب، ص ٧–٨» ← «الكتاب» (الصفحة لها عمودها) */
function bookOf(source) {
  var s = M.clean(source);
  if (!s) return "";
  var cut = s.split(/[،,]\s*(?:ص|صص|pp?\.?|page)\s/i);
  return M.clean(cut[0] || s);
}

function kv(rows) {
  return { type: "kv", rows: rows.filter(function (r) { return r[0] != null; }) };
}

function signature(meta, subject, docTitle) {
  var prov = [];
  if (subject) {
    subject.books.forEach(function (b) { prov.push("كتاب/مرجع: " + b); });
    subject.quizSources.forEach(function (s) { prov.push("بنك أسئلة من: " + s); });
    subject.externals.forEach(function (e) {
      prov.push("كتاب خارجي: " + e.book + (e.publisher ? " — " + e.publisher : "") + (e.pages ? " — " + e.pages : ""));
    });
    subject.channels.forEach(function (c) { prov.push("قناة فيديو: " + c); });
  }
  var rows = [
    ["المستند", docTitle],
    ["وقّعه", meta.agentName || "وكيل التخزين"],
    ["المادة", subject ? subject.name : "—"],
    ["الصف والترم", meta.grade + " — " + meta.term + " — " + meta.year],
    ["عدد المصادر المذكورة", arNum(prov.length) + " مصدرًا"]
  ];
  var provRows = prov.map(function (p, i) { return [arNum(i + 1), p]; });
  var tail = [
    ["تاريخ التوليد", meta.generatedAt.replace("T", " — ")],
    ["وُلِّد بواسطة", (meta.agentName || "وكيل التخزين") + " — " + meta.generator + " (إصدار التطبيق " + (meta.appVersion || "—") + ")"],
    ["وُلِّد من (ملفات بيانات التطبيق)", { text: meta.dataFiles.join(", ") || "—", ltr: true, small: true }],
    ["ملفات مصدر خارجية", meta.sourceDocs.length ? { text: meta.sourceDocs.join(", "), ltr: true } : "لا يوجد"],
    ["بصمة المحتوى", meta.fingerprint || "—"]
  ];
  return {
    type: "signature",
    title: "بصمة المستند — من أين جاء",
    intro: "هذا القسم جزء من المستند نفسه: من يفتحه بعد سنة يقدر يعرف مصدر كل سطر فيه من غير ما يسأل حد.",
    rows: rows,
    provTitle: "المصادر التي بُني عليها هذا المستند (مفصّلة)",
    provRows: provRows,
    tail: tail,
    mixed: !!subject && (subject.counts.questions > 0) && (subject.counts.videos > 0 || subject.counts.externals > 0),
    mixedNote: "المستند يخلط ثلاث أجناس من المصادر (كتاب وزارة، كتب خارجية، خلاصات فيديو)، وكل جنس مذكور في قسمه المستقل، ومصدر كل سطر مكتوب في صفّه."
  };
}

function cover(meta, subject, extra) {
  var lines = [
    meta.grade,
    meta.term + " — " + meta.year
  ];
  if (subject) {
    lines.push("الأسئلة: " + arNum(subject.counts.questions) +
      " ، الدروس: " + arNum(subject.counts.lessons) +
      " ، الفيديوهات: " + arNum(subject.counts.videos) +
      " ، الكتب الخارجية: " + arNum(subject.counts.externals));
  }
  if (extra) lines.push(extra);
  return { type: "cover", title: subject ? subject.name : meta.appName, lines: lines, stamp: meta.generatedDay };
}

/* ---------------- مستند المادة ---------------- */
function subjectDoc(model, subject) {
  var meta = model.meta;
  var b = [];
  b.push(cover(meta, subject, null));
  b.push({ type: "pagebreak" });
  b.push({ type: "toc", title: "فهرس هذا المستند" });

  b.push({ type: "h1", text: "بطاقة المادة" });
  var card = [
    ["المادة", subject.name],
    ["الصف", meta.grade],
    ["الترم", meta.term + " — " + meta.year],
    ["حالة المنهج", STATUS[subject.status] || subject.status || "—"]
  ];
  if (subject.exam) {
    card.push(["امتحان المادة", subject.exam.title + " — " + subject.exam.weekday + " " + subject.exam.date +
      " — من " + subject.exam.start + " إلى " + subject.exam.end]);
  }
  card.push(["الأسئلة", arNum(subject.counts.questions) + " سؤالًا (اختيار متعدد: " + arNum(subject.counts.mcq) + " — مقالي: " + arNum(subject.counts.essay) + ")"]);
  card.push(["الدروس الملخَّصة", arNum(subject.counts.lessons)]);
  card.push(["خلاصات الفيديو", arNum(subject.counts.videos)]);
  card.push(["كتب خارجية", arNum(subject.counts.externals) + (subject.counts.externals ? " (" + arNum(subject.counts.externalQuestions) + " سؤالًا منقولًا منها)" : "")]);
  if (subject.books.length) card.push(["الكتاب المقرر", subject.books.join(" · ")]);
  b.push(kv(card));
  if (!subject.counts.questions && !subject.counts.lessons && !subject.counts.videos && !subject.counts.externals) {
    b.push({ type: "callout", text: "لا يوجد محتوى موثّق لهذه المادة في التطبيق حتى الآن. المستند موجود بمصادره وتعريفه فقط، ولم يُملأ بأي محتوى تقديري." });
  }

  if (subject.outline && subject.outline.units.length) {
    b.push({ type: "h1", text: "فهرس الكتاب المقرر" });
    var o = subject.outline;
    b.push({ type: "p", text: "الكتاب: " + o.book + (o.termScope === "term1" ? " — الكتاب خاص بالترم الأول، فالفهرس هو مقرر الترم كامل." : " — الكتاب للعام كله، والجزء الخاص بالترم الأول لم يُثبت بعد، فالفهرس معروض كامل."), muted: true });
    if (o.note) b.push({ type: "p", text: o.note, muted: true });
    var rows = [];
    o.units.forEach(function (u, ui) {
      rows.push([
        arNum(ui + 1),
        { text: u.title, bold: true },
        u.page == null ? "" : arNum(u.page)
      ]);
      u.lessons.forEach(function (l) {
        rows.push(["", "    " + l.title, l.page == null ? "" : arNum(l.page)]);
      });
    });
    b.push({
      type: "table",
      columns: [{ label: "#", width: 8, align: "center" }, { label: "الوحدة / الدرس", width: 78 }, { label: "صفحة الكتاب", width: 14, align: "center" }],
      rows: rows
    });
  }

  if (subject.lessons.length) {
    b.push({ type: "pagebreak" });
    b.push({ type: "h1", text: "الدروس والملخصات" });
    subject.lessons.forEach(function (l) {
      b.push({ type: "h2", text: l.title });
      b.push(kv([["الصفحات", l.pages || "—"], ["المصدر", l.source || "—"]]));
      if (l.summary.length) {
        b.push({ type: "p", text: "الملخص من نص الكتاب:", bold: true });
        b.push({ type: "bullets", items: l.summary });
      }
      if (l.simple.length) {
        b.push({ type: "p", text: "شرح مبسّط بنفس المرجع:", bold: true });
        b.push({ type: "bullets", items: l.simple });
      }
    });
  }

  if (subject.questions.length) {
    b.push({ type: "pagebreak" });
    b.push({ type: "h1", text: "بنك الأسئلة — كتاب الوزارة" });
    b.push({
      type: "callout",
      text: "كل صف في الجداول اللي جاية إجابته مع مصدره وصفحته في نفس الصف: الكتاب في عمود «المصدر» والصفحة المطبوعة في عمود «الصفحة». مفيش إجابة من غير مصدرها، ومفيش مصدر متجمّع في آخر المستند."
    });
    var byQuiz = {};
    var quizOrder = [];
    subject.questions.forEach(function (q) {
      if (!byQuiz[q.quizId]) { byQuiz[q.quizId] = []; quizOrder.push(q.quizId); }
      byQuiz[q.quizId].push(q);
    });
    quizOrder.forEach(function (qid) {
      var list = byQuiz[qid];
      var q0 = list[0];
      b.push({ type: "h2", text: q0.quizTitle || qid });
      b.push(kv([
        ["المصدر الكامل", q0.quizSource || "—"],
        ["عدد الأسئلة", arNum(list.length)],
        ["أرقام الأسئلة في هذا المستند", arNum(list[0].n) + " – " + arNum(list[list.length - 1].n)]
      ]));
      var rows = list.map(function (q) {
        var answerCell = [];
        if (q.answer && q.answerKind === "model") answerCell.push({ text: "إجابة نموذجية: " + q.answer });
        else if (q.answer) answerCell.push({ text: q.answer, bold: q.answerKind === "mcq" });
        if (!q.answer) answerCell.push({ text: "لم تُسجَّل إجابة لهذا السؤال في التطبيق", muted: true });
        if (q.rubric.length) {
          answerCell.push({ text: "توزيع الدرجات: " + q.rubric.map(function (r) {
            return r.point + (r.mark == null ? "" : " (" + arNum(r.mark) + ")");
          }).join(" · "), muted: true, small: true });
        }
        if (q.explain) answerCell.push({ text: "التعليل: " + q.explain, muted: true, small: true });
        return [
          arNum(q.n),
          q.text + (q.dup ? "  (مكرر)" : ""),
          q.options.length ? { lines: q.options } : (q.type === "essay" ? "سؤال مقالي" : ""),
          { lines: answerCell },
          bookOf(q.source) || "غير مذكور",
          q.page ? arNum(q.page) : "غير مذكور"
        ];
      });
      b.push({
        type: "table",
        columns: [
          { label: "رقم", width: 7, align: "center" },
          { label: "السؤال", width: 29 },
          { label: "الاختيارات", width: 24 },
          { label: "الإجابة الصحيحة", width: 18 },
          { label: "المصدر", width: 13 },
          { label: "الصفحة", width: 9, align: "center" }
        ],
        rows: rows
      });
    });
  }

  if (subject.externals.length) {
    b.push({ type: "pagebreak" });
    b.push({ type: "h1", text: "مراجعات الكتب الخارجية" });
    b.push({
      type: "callout",
      text: "جنس مصدر مستقل عن كتاب الوزارة: كتاب خارجي أو مراجعة منشورة، بمعه صفحاته وعدد الأسئلة المأخوذة منه فعليًا. ما ينفعش يُخلط مع بنك الوزارة في نفس الجدول."
    });
    b.push({
      type: "table",
      columns: [
        { label: "#", width: 6, align: "center" },
        { label: "الكتاب", width: 34 },
        { label: "الناشر / المؤلف", width: 20 },
        { label: "الصفحات التي غُطيت", width: 16 },
        { label: "عدد الأسئلة", width: 10, align: "center" },
        { label: "ملاحظة", width: 14 }
      ],
      rows: subject.externals.map(function (e) {
        return [arNum(e.n), e.book, e.publisher || "—", e.pages || "—",
          e.questionsCount == null ? "—" : arNum(e.questionsCount), e.note || ""];
      })
    });
  }

  if (subject.videos.length) {
    b.push({ type: "pagebreak" });
    b.push({ type: "h1", text: "خلاصات الفيديو" });
    b.push({
      type: "callout",
      text: "جنس مصدر ثالث: شرح مسجَّل لمدرس على قناة. كل عنصر مكتوب من كلام المدرس نفسه، ومعه الدقيقة اللي تبدأ عندها كل نقطة. ده مش كتاب ومش سؤال بنك."
    });
    b.push({ type: "h2", text: "جدول الفيديوهات" });
    b.push({ type: "p", text: "الرابط الكامل لكل فيديو مكتوب في بطاقته تحت الجدول.", muted: true });
    b.push({
      type: "table",
      columns: [
        { label: "#", width: 5, align: "center" },
        { label: "المدرس", width: 22 },
        { label: "المنهج", width: 9, align: "center" },
        { label: "السلسلة", width: 20 },
        { label: "الحلقة", width: 10, align: "center" },
        { label: "العنوان", width: 24 },
        { label: "المدة", width: 10, align: "center" }
      ],
      rows: subject.videos.map(function (v) {
        return [
          arNum(v.n), v.teacher, v.track, v.series || "—",
          v.episode == null ? "—" : arNum(v.episode) + (v.totalEpisodes ? " من " + arNum(v.totalEpisodes) : ""),
          v.title, v.duration || "—"
        ];
      })
    });
    subject.videos.forEach(function (v) {
      b.push({ type: "h2", text: "خلاصة " + arNum(v.n) + ": " + v.title });
      var rows = [
        ["المدرس", v.teacher], ["القناة", v.channel], ["المنهج", v.track],
        ["السلسلة", v.series || "—"],
        ["موضع الحلقة", v.episode == null ? "—" : arNum(v.episode) + (v.totalEpisodes ? " من " + arNum(v.totalEpisodes) : "")],
        ["المدة", v.duration || "—"],
        ["الرابط", { text: v.url, ltr: true }]
      ];
      b.push({ type: "kv", rows: rows });
      if (v.summary) { b.push({ type: "p", text: "الملخص:", bold: true }); b.push({ type: "p", text: v.summary }); }
      if (v.stressed.length) { b.push({ type: "p", text: "أهم ما شدَّد عليه (بالتوقيت):", bold: true }); b.push({ type: "bullets", items: v.stressed }); }
      if (v.points.length && JSON.stringify(v.points) !== JSON.stringify(v.stressed)) {
        b.push({ type: "p", text: "النقاط بتوقيتها:", bold: true }); b.push({ type: "bullets", items: v.points });
      }
      if (v.predicted.length) { b.push({ type: "p", text: "أسئلة متوقعة (بالتوقيت):", bold: true }); b.push({ type: "bullets", items: v.predicted }); }
      if (v.note) b.push({ type: "p", text: "ملاحظة: " + v.note, muted: true });
    });
  }

  b.push({ type: "pagebreak" });
  b.push(signature(meta, subject, subject.name + " — " + meta.term));
  return {
    slug: subject.id,
    kind: "subject",
    title: subject.name,
    heading: subject.name,
    headerText: subject.name + " — " + meta.term,
    blocks: b,
    counts: subject.counts
  };
}

/* ---------------- مستند الفهرس ---------------- */
function indexDoc(model) {
  var meta = model.meta, b = [];
  b.push(cover(meta, null, "فهرس المستندات المصدرة كلها"));
  b.push({ type: "pagebreak" });
  b.push({ type: "toc", title: "فهرس هذا المستند" });
  b.push({ type: "h1", text: "ما الذي في هذا المجلد" });
  b.push({ type: "p", text: "كل مادة لها مجلد باسمها، وجواه مستند Word ومستند PDF لنفس المحتوى، وملف «محتوى-المجلد.txt» بيقول اللي جوّه بالأرقام من غير ما تفتح حاجة. والمجلد ده فهرسه." });
  var rows = model.subjects.map(function (s) {
    return [
      arNum(s.index + 2),
      s.name,
      arNum(s.counts.questions),
      arNum(s.counts.lessons),
      arNum(s.counts.videos),
      arNum(s.counts.externals),
      STATUS[s.status] || "—"
    ];
  });
  b.push({
    type: "table",
    columns: [
      { label: "مجلد", width: 8, align: "center" },
      { label: "المادة", width: 34 },
      { label: "أسئلة", width: 9, align: "center" },
      { label: "دروس", width: 9, align: "center" },
      { label: "فيديو", width: 9, align: "center" },
      { label: "كتب خارجية", width: 11, align: "center" },
      { label: "حالة المنهج", width: 20 }
    ],
    rows: rows
  });
  b.push(kv([
    ["إجمالي الأسئلة", arNum(model.totals.questions)],
    ["إجمالي الدروس", arNum(model.totals.lessons)],
    ["إجمالي خلاصات الفيديو", arNum(model.totals.videos)],
    ["إجمالي الكتب الخارجية", arNum(model.totals.externals) + " (" + arNum(model.totals.externalQuestions) + " سؤالًا منها)"],
    ["مواد بلا محتوى موثّق", model.subjects.filter(function (s) { return s.counts.questions + s.counts.lessons + s.counts.videos + s.counts.externals === 0; }).map(function (s) { return s.name; }).join("، ") || "لا يوجد"]
  ]));

  b.push({ type: "h1", text: "قاعدة المصادر" });
  b.push({ type: "bullets", items: [
    "سؤال بنك الوزارة: مصدره كتاب الوزارة أو الملزمة الرسمية، ومعه الصفحة المطبوعة، والصف الواحد بيحمل الكتاب والصفحة مع الإجابة.",
    "الكتاب الخارجي: مصدره كتاب تجاري أو مراجعة منشورة، ومعه الناشر والصفحات وعدد الأسئلة المأخوذة منه.",
    "خلاصة الفيديو: مصدرها شرح مسجَّل لمدرس على قناة، ومكتوبة من كلام المدرس، ومعه التوقيت لكل نقطة.",
    "الأجناس الثلاثة لا تُخلط في جدول واحد، ولا يُنقل سؤال من جنس لجنس.",
    "الحقل الناقص يُترك فاضي أو مكتوب جنبه «غير مذكور»، ومفيش حقل بيتخمّن."
  ] });

  b.push({ type: "h1", text: "الكتب والمراجع المستخدمة في كل المواد" });
  var allBooks = [], allPubs = [], allCh = [];
  model.subjects.forEach(function (s) {
    s.books.forEach(function (x) { if (allBooks.indexOf(x) < 0) allBooks.push(x); });
    s.publishers.forEach(function (x) { if (allPubs.indexOf(x) < 0) allPubs.push(x); });
    s.channels.forEach(function (x) { if (allCh.indexOf(x) < 0) allCh.push(x); });
  });
  b.push({ type: "h3", text: "كتب ومراجع (" + arNum(allBooks.length) + ")" });
  b.push({ type: "bullets", items: allBooks.length ? allBooks : ["—"] });
  b.push({ type: "h3", text: "ناشرون (" + arNum(allPubs.length) + ")" });
  b.push({ type: "bullets", items: allPubs.length ? allPubs : ["—"] });
  b.push({ type: "h3", text: "قنوات فيديو (" + arNum(allCh.length) + ")" });
  b.push({ type: "bullets", items: allCh.length ? allCh : ["—"] });

  b.push({ type: "pagebreak" });
  b.push({ type: "h1", text: "الجنس الرابع: بيانات التطبيق نفسها" });
  b.push({ type: "p", text: "المجلد فيه كمان مستند الجدول الرسمي للامتحانات ومصادره. الاختبارات والخطة والسجل محفوظة جوّه التطبيق، وبتتصدّر من قسم «تصدير» في التطبيق نفسه." });
  b.push(signature(meta, null, "فهرس المستندات — " + meta.term));
  return {
    slug: "index",
    kind: "index",
    title: "فهرس المستندات",
    heading: "فهرس المستندات",
    headerText: "فهرس المستندات — " + meta.term,
    blocks: b
  };
}

/* ---------------- مستند الجدول ---------------- */
function scheduleDoc(model) {
  var meta = model.meta, b = [];
  b.push(cover(meta, null, "الجدول الرسمي لامتحانات الترم الأول"));
  b.push({ type: "pagebreak" });
  b.push({ type: "toc", title: "فهرس هذا المستند" });
  b.push({ type: "h1", text: "جدول الامتحانات" });
  var bySub = {};
  model.subjects.forEach(function (s) { bySub[s.id] = s; });
  b.push({
    type: "table",
    columns: [
      { label: "التاريخ", width: 14, align: "center" },
      { label: "اليوم", width: 12, align: "center" },
      { label: "المادة", width: 40 },
      { label: "من", width: 10, align: "center" },
      { label: "إلى", width: 10, align: "center" },
      { label: "حالة التحقق", width: 14, align: "center" }
    ],
    rows: model.exams.map(function (e) {
      return [e.date, e.weekday, e.title, e.start, e.end,
        e.verified ? "متحقق" : "غير متحقق"];
    })
  });
  b.push({ type: "h1", text: "ملاحظات الجدول" });
  b.push({ type: "bullets", items: meta.notes.length ? meta.notes : ["—"] });
  b.push({ type: "h1", text: "مصادر الجدول" });
  b.push({
    type: "table",
    columns: [{ label: "#", width: 6, align: "center" }, { label: "الجهة", width: 44 }, { label: "الرابط", width: 50 }],
    rows: meta.sources.map(function (s, i) { return [arNum(i + 1), s.label, { text: s.url, ltr: true, small: true }]; })
  });
  b.push({ type: "p", text: "تاريخ التحقق من الجدول: " + meta.verifiedOn, muted: true });
  b.push({ type: "pagebreak" });
  b.push(signature(meta, null, "جدول الامتحانات — " + meta.term));
  return {
    slug: "schedule",
    kind: "schedule",
    title: "الجدول الرسمي للامتحانات",
    heading: "الجدول الرسمي للامتحانات",
    headerText: "جدول الامتحانات — " + meta.term,
    blocks: b
  };
}

function buildDocs(model) {
  var docs = [indexDoc(model), scheduleDoc(model)];
  model.subjects.forEach(function (s) { docs.push(subjectDoc(model, s)); });
  return docs;
}

module.exports = { buildDocs: buildDocs, bookOf: bookOf, STATUS: STATUS };
