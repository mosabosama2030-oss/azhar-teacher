/* أربعة أقسام للمراجعة جوه «الاختبارات»، كل واحد بمنطق مختلف:
   ١ مراجعة نهائية  — المنهج كله مرتّب بالأهمية + واقفة فين.
   ٢ امتحانات سابقة — أسئلة حقيقية من أوراق امتحانات، بمصدرها وصفحتها.
   ٣ ليلة الامتحان  — مجموعة قصيرة عالية العائد في جلسة واحدة.
   ٤ لمّ المنهج      — لفة على كل درس، مفيش درس يفضل من غير ما يتغطى.
   الملف بيضيف شاشاته بنفسه (زي app-screens.js) ومش بيلمس أي بيانات قايمة. */
(function () {
  "use strict";

  var AR = "٠١٢٣٤٥٦٧٨٩";
  var view = document.getElementById("view");

  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c];
    });
  }
  function arD(n) { return String(n).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }
  function toAscii(s) { return String(s == null ? "" : s).replace(/[٠-٩]/g, function (d) { return String(AR.indexOf(d)); }); }
  function app() { return window.APP || {}; }
  function S() { return (window.APP && window.APP.state) || {}; }
  function items() { return window.ITEMS || {}; }
  function quizzes() { return window.QUIZZES || {}; }
  function shortName(id) { return app().shortName ? app().shortName(id) : id; }

  /* «ص ٧» / «ص ٢٢–٢٣» / «ص ٥٨، ٦٠» → أرقام صفحات */
  function pagesOf(str) {
    var s = toAscii(str).replace(/[–—−]/g, "-"), out = {}, list = [], m;
    var re = /(\d+)\s*-\s*(\d+)|(\d+)/g;
    while ((m = re.exec(s))) {
      if (m[1] && m[2]) {
        var a = +m[1], b = +m[2], t;
        if (b < a) { t = a; a = b; b = t; }
        if (b - a <= 14) { for (var p = a; p <= b; p++) out[p] = 1; }
        else { out[a] = 1; out[b] = 1; }
      } else out[+m[3]] = 1;
    }
    Object.keys(out).forEach(function (k) { list.push(+k); });
    return list.sort(function (x, y) { return x - y; });
  }
  function overlaps(a, b) {
    for (var i = 0; i < a.length; i++) if (b.indexOf(a[i]) >= 0) return true;
    return false;
  }
  /* تطبيع نص للمقارنة (مش للعرض) */
  function norm(s) {
    return toAscii(s)
      .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
  }

  /* ---------- المنهج: دروس كل مادة بالترتيب ---------- */
  function lessonsOf(sid) {
    var L = window.LESSONS || {}, out = [];
    Object.keys(L).forEach(function (k) {
      var p = k.split(":");
      if (p[0] !== sid) return;
      var l = L[k];
      out.push({ key: k, part: +p[1], idx: +p[2], title: l.title, pages: l.pages || "",
        source: l.source || "", summary: l.summary || [], pg: pagesOf(l.pages || "") });
    });
    out.sort(function (a, b) { return a.part - b.part || a.idx - b.idx; });
    out.forEach(function (l, i) { l.n = i + 1; });
    return out;
  }
  function itemsOf(sid) {
    var I = items(), out = [];
    Object.keys(I).forEach(function (c) {
      var it = I[c];
      if (it.subjectId !== sid || it.dup) return;
      out.push({ code: c, it: it });
    });
    return out;
  }
  function lessonOfItem(it, lessons) {
    if (it.lessonId) {
      for (var i = 0; i < lessons.length; i++) if (lessons[i].key === it.lessonId) return lessons[i];
    }
    var pg = pagesOf(it.page || "");
    if (pg.length) {
      for (var j = 0; j < lessons.length; j++) if (overlaps(pg, lessons[j].pg)) return lessons[j];
    }
    /* مفيش تطابق صفحة: نطابق بالكلمات المفتاحية في نص السؤال وشرحه */
    var t = norm((it.text || "") + " " + (it.explain || ""));
    var hit = null, best = 0;
    for (var k = 0; k < lessons.length; k++) {
      var sc = 0, terms = keyTerms(lessons[k]);
      for (var z = 0; z < terms.length; z++) if (t.indexOf(terms[z]) >= 0) sc += terms[z].length;
      if (sc > best) { best = sc; hit = lessons[k]; }
    }
    return hit;
  }
  /* فهرس: كود السؤال → الدرس، وعدد أسئلة كل درس */
  function index(sid) {
    var lessons = lessonsOf(sid), list = itemsOf(sid);
    var byCode = {}, byLesson = {}, free = [];
    lessons.forEach(function (l) { byLesson[l.key] = []; });
    list.forEach(function (r) {
      var l = lessonOfItem(r.it, lessons);
      if (l) { byCode[r.code] = l.key; byLesson[l.key].push(r); }
      else { free.push(r); byCode[r.code] = null; }
    });
    return { sid: sid, lessons: lessons, list: list, byCode: byCode, byLesson: byLesson, free: free };
  }

  /* ---------- تاريخها: من سجل التطبيق نفسه ---------- */
  function hist() {
    var h = {};
    ((S().log) || []).forEach(function (r) {
      var o = h[r.code] || (h[r.code] = { n: 0, ok: 0, last: 0 });
      o.n++; if (r.correct) o.ok++;
      var t = r.at ? Date.parse(r.at) : 0; if (t > o.last) o.last = t;
    });
    return h;
  }
  function stateOfRows(rows, H) {
    var n = 0, ok = 0, touched = 0;
    rows.forEach(function (r) {
      var o = H[r.code];
      if (o && o.n) { n += o.n; ok += o.ok; touched++; }
    });
    return { n: n, ok: ok, touched: touched, total: rows.length, acc: n ? ok / n : null };
  }

  /* ---------- أوراق الامتحانات الحقيقية ---------- */
  function papers() { return (window.PAST_PAPERS || {}).papers || []; }
  function paperGrade() { return (window.PAST_PAPERS || {}).grade || ""; }
  function appGrade() {
    var g = String((window.CONFIG || {}).grade || "");
    if (/الثاني|تانية/.test(g)) return "prep2";
    if (/الثالث|تالتة/.test(g)) return "prep3";
    return "";
  }
  function gradeMismatch() { return !!(paperGrade() && appGrade() && paperGrade() !== appGrade()); }
  /* وزن الورق الحقيقي لكل درس: بالمطابقة النصية بين سؤال الورقة والدرس.
     المطابقة مش اختراع: الدرس اللي عنوانه أو ملخصه فيه كلمات السؤال بيتحسب،
     واللي مش بيتحسب بيتسجل «من غير درس» ومش بيتخفي. */
  /* الكلمات المفتاحية للدرس: عنوانه من غير كلمات عامة، وأطول كلمة فيه هي مفتاحه */
  var STOP = ["الدرس","الفصل","فصل","تعريفه","تعريفها","وانواعه","وأنواعه","وأركانه","وأحكامه","وشروطه","وما","على","من","في","إلى","عن","مع","بين","هو","هي","ذلك","التي","الذي"];
  function keyTerms(l) {
    var words = String(l.title || "").replace(/[—–\-\/()،:]/g, " ").split(/\s+/)
      .map(function (w) { return w.replace(/^ال/, ""); })
      .filter(function (w) { return w.length >= 4 && STOP.indexOf(w) < 0; });
    var out = [];
    if (words.length) {
      var longest = words.slice().sort(function (a, b) { return b.length - a.length; })[0];
      out.push(norm(longest));
    }
    if (words.length > 1) out.push(norm(words.slice(0, 2).join("")));
    return out.filter(function (x) { return x.length >= 4; });
  }
  /* وزن الورق الحقيقي لكل درس: كل سؤال ورقة بيتحسب للدرس اللي مفتاحه موجود في نصه.
     المطابقة على نص السؤال نفسه، واللي مش بيتطابق بيتسجل «من غير درس» ومش بيتخفي. */
  function paperWeight(sid, idxObj) {
    var w = {}, unmatched = 0, terms = {};
    idxObj.lessons.forEach(function (l) { terms[l.key] = keyTerms(l); });
    var qs = [];
    papers().forEach(function (p) {
      if (p.subjectId !== sid) return;
      (p.questions || []).forEach(function (q) { qs.push(norm(q.q || "")); });
    });
    qs.forEach(function (t) {
      if (t.length < 6) { unmatched++; return; }
      var hit = null, best = 0;
      idxObj.lessons.forEach(function (l) {
        var sc = 0;
        (terms[l.key] || []).forEach(function (term) { if (t.indexOf(term) >= 0) sc += term.length; });
        if (sc > best) { best = sc; hit = l; }
      });
      if (hit) w[hit.key] = (w[hit.key] || 0) + 1; else unmatched++;
    });
    return { w: w, unmatched: unmatched, total: qs.length };
  }

  /* ---------- تشغيل جلسة على مجموعة أكواد جاهزة ---------- */
  function startQueue(sid, codes, title, mode) {
    if (!codes.length) return false;
    var st = S();
    st.session = {
      sid: sid, mode: mode || "practice", title: title || "", queue: codes.slice(),
      idx: 0, answers: [], startedAt: Date.now(), qStart: Date.now(), times: [],
      sessionId: "s-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7),
      checkin: null, limitSec: null, noCheckin: true, navRoute: "tests"
    };
    st.progress.sessions = st.progress.sessions || [];
    st.progress.sessions.push({
      id: st.session.sessionId, subjectId: sid, mode: st.session.mode, start: new Date().toISOString(),
      end: null, abandoned: false, questionsPlanned: codes.length, answered: 0, checkin: null
    });
    st.route = "session";
    app().render();
    return true;
  }
  /* اختيار أسئلة درس: أضعفها أولًا، وبعدها اللي لسه ما اتلمستش */
  function pick(rows, n, H) {
    var scored = rows.map(function (r) {
      var o = H[r.code], err = o && o.n ? 1 - o.ok / o.n : 0.65, seen = o && o.n ? 0 : 0.5;
      return { r: r, s: err * 2 + seen + Math.random() * 0.4 };
    });
    scored.sort(function (a, b) { return b.s - a.s; });
    return scored.slice(0, n).map(function (x) { return x.r.code; });
  }

  /* ---------- عناوين ومسارات ---------- */
  function head(route, title) { if (app().header) app().header(route, title); }
  function go(route) { S().route = route; app().render(); }
  function back(route, label) {
    return '<button class="ghost-btn dark" data-t-go="' + route + '" style="margin-bottom:16px">← ' + esc(label) + '</button>';
  }
  function subjectList() {
    var out = [], subs = window.SUBJECTS || [];
    subs.forEach(function (s) {
      var n = itemsOf(s.id).length, l = lessonsOf(s.id).length;
      if (!n && !l) return;
      out.push({ id: s.id, name: s.name, icon: s.icon || "✎", items: n, lessons: l });
    });
    return out;
  }

  /* ---------- القسم: الاختبارات (المدخل الأربعة أقسام) ---------- */
  function viewHub() {
    head("tests", "الاختبارات");
    var H = hist(), subs = subjectList();
    var papersN = 0, papersQ = 0;
    papers().forEach(function (p) { papersN++; papersQ += (p.questions || []).length; });
    var lessonsAll = 0, lessonsTouched = 0;
    subs.forEach(function (s) {
      var idx = index(s.id), st = stateOfRows(idx.list, H);
      idx.lessons.forEach(function (l) {
        lessonsAll++;
        var rows = idx.byLesson[l.key] || [];
        if (stateOfRows(rows, H).touched > 0) lessonsTouched++;
      });
      s.idx = idx; s.st = st;
    });
    var h = '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">' +
      'أربع طرق مراجعة، كل واحدة ليها منطق مختلف. كل سؤال جوه التطبيق جاي من الكتاب أو من ورقة امتحان حقيقية، ومصدره مكتوب معاه.</p></div>';
    h += '<div class="grid auto">';
    h += card("final", "✧", "مراجعة نهائية",
      "المنهج كله مرتّب بالأهمية: الدرس اللي ظهر في أسئلة أكتر في الورق الحقيقي بييجي الأول، ومعاه واقفة فين.",
      lessonsAll ? arD(lessonsAll) + " درس" : "—");
    h += card("past", "▤", "مراجعة امتحانات سابقة",
      gradeMismatch()
        ? "أسئلة حقيقية من أوراق امتحانات. الورق اللي معانا مش بتاع صفك — التفصيل جوه."
        : "أسئلة حقيقية جت فعلًا في امتحانات سابقة، كل سؤال بمادته وسنته وورقته وصفحته.",
      papersQ ? arD(papersQ) + " سؤال" : "لسه");
    h += card("night", "☾", "أسئلة ليلة الامتحان",
      "مجموعة قصيرة عالية العائد: اللي بيتكرر واللي وزنه أكبر، تتذاكر في جلسة واحدة.",
      "١٢ سؤال لكل مادة");
    h += card("sweep", "▨", "أسئلة لمّ المنهج",
      "لفة كاملة على كل دروس المنهج، درس درس، عشان مفيش درس يفضل من غير ما يتغطى." +
        (lessonsAll ? " اتغطى منها " + arD(lessonsTouched) + " درس." : ""),
      lessonsAll ? arD(lessonsAll) + " درس" : "—");
    h += '</div>';
    h += '<h2 class="section">بنك الأسئلة</h2>' +
      '<div class="card tight"><p class="hint" style="margin:0 0 10px">' +
      'البنك الكامل: ' + arD(Object.keys(items()).length) + ' سؤال في ' + arD(Object.keys(quizzes()).length) + ' مادة، كل سؤال بصفحة الكتاب.</p>' +
      '<button class="primary-btn" data-t-go="quizzes">افتح بنك الأسئلة</button></div>';
    view.innerHTML = h;
    bind();
  }
  function card(route, icon, title, sub, stat) {
    return '<div class="subj-card" data-t-go="' + route + '">' +
      '<div class="subj-icon">' + icon + '</div>' +
      '<div class="subj-name">' + esc(title) + '</div>' +
      '<div class="subj-meta">' + esc(sub) + '</div>' +
      '<span class="badge muted" style="align-self:flex-start;white-space:nowrap">' + esc(stat) + '</span></div>';
  }

  /* ---------- ١ مراجعة نهائية ---------- */
  function viewFinal() {
    head("tests", "مراجعة نهائية");
    var H = hist(), subs = subjectList();
    var h = back("tests", "الاختبارات");
    h += '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">' +
      'ترتيب الدروس بالأهمية: الأولوية للدرس اللي ظهر في أسئلة أكتر في أوراق الامتحانات الحقيقية، وبعده اللي بنكه أكبر، ' +
      'وبعده اللي إنتي واقفة فيه. تحت كل مادة بتلاقي واقفة فين.</p></div>';
    h += '<div class="grid auto">';
    subs.forEach(function (s) {
      var idx = index(s.id), st = stateOfRows(idx.list, H);
      var pct = st.total ? Math.round(100 * st.touched / st.total) : 0;
      h += '<div class="subj-card" data-t-go="final:' + s.id + '"><div class="subj-icon">' + esc(s.icon) + '</div>' +
        '<div class="subj-name">' + esc(s.name) + '</div>' +
        '<div class="subj-meta">' + arD(idx.lessons.length) + ' درس · ' + arD(idx.list.length) + ' سؤال' +
        (st.n ? ' · دقة ' + arD(Math.round(100 * st.acc)) + '%' : '') + '</div>' +
        '<span class="badge ' + (pct >= 60 ? 'ok' : 'muted') + '">' + arD(pct) + '% من الأسئلة اتلمست</span></div>';
    });
    h += '</div>';
    view.innerHTML = h; bind();
  }

  function viewFinalSubject(sid) {
    var idx = index(sid), H = hist();
    head("tests", "مراجعة نهائية — " + shortName(sid));
    var pw = paperWeight(sid, idx);
    var rows = idx.lessons.map(function (l) {
      var lr = idx.byLesson[l.key] || [], st = stateOfRows(lr, H);
      var pn = pw.w[l.key] || 0;
      return { l: l, rows: lr, st: st, pw: pn, score: pn * 40 + Math.min(lr.length, 40) * 0.5 + (st.touched ? 0 : 8) + (st.acc != null ? (1 - st.acc) * 12 : 0) };
    });
    rows.sort(function (a, b) { return b.score - a.score; });
    var all = stateOfRows(idx.list, H);
    var untouched = rows.filter(function (r) { return !r.st.touched && r.rows.length; });
    var weakest = rows.filter(function (r) { return r.st.n > 0 && r.st.acc != null; })
      .sort(function (a, b) { return a.st.acc - b.st.acc; }).slice(0, 3);
    var h = back("final", "مراجعة نهائية");
    h += '<div class="card" style="margin-bottom:16px"><h2 style="margin:0 0 8px">هي واقفة فين — ' + esc(shortName(sid)) + '</h2>' +
      '<p class="hint" style="margin:0 0 6px">' + arD(idx.list.length) + ' سؤال في المادة، اتلمس منها ' + arD(all.touched) +
      ' (' + arD(all.total ? Math.round(100 * all.touched / all.total) : 0) + '%)' +
      (all.n ? '، ودقتها ' + arD(Math.round(100 * all.acc)) + '% على ' + arD(all.n) + ' إجابة' : '، ولسه ما جاوبتش') + '.</p>';
    if (untouched.length) {
      h += '<p class="hint" style="margin:0 0 6px">دروس لسه ما اتلمستش خالص: ' + arD(untouched.length) +
        ' — أولها «' + esc(untouched[0].l.title) + '».</p>';
    } else if (idx.lessons.length) {
      h += '<p class="hint" style="margin:0 0 6px">كل دروس المادة اتلمست.</p>';
    }
    if (weakest.length) {
      h += '<p class="hint" style="margin:0">أضعف نقطة: «' + esc(weakest[0].l.title) + '» بدقة ' +
        arD(Math.round(100 * weakest[0].st.acc)) + '% — وبعدها ' +
        weakest.slice(1).map(function (w) { return '«' + esc(w.l.title) + '» ' + arD(Math.round(100 * w.st.acc)) + '%'; }).join('، ') + '.</p>';
    }
    h += '</div>';
    if (!idx.lessons.length) {
      h += '<div class="card empty"><div class="big">▨</div><div>منهج المادة دي مش مفهرس دروس لسه، فمفيش ترتيب بالأهمية. البنك فيه ' +
        arD(idx.list.length) + ' سؤال تقدر تتدرب عليهم من «بنك الأسئلة».</div></div>';
      view.innerHTML = h; bind(); return;
    }
    h += '<h2 class="section">ترتيب المراجعة</h2><div class="card">';
    rows.forEach(function (r, i) {
      var badge = r.pw ? '<span class="badge ok">' + arD(r.pw) + ' في الورق</span>' : '';
      var her = r.st.n ? '<span class="badge ' + (r.st.acc >= 0.7 ? 'ok' : 'muted') + '">دقتك ' + arD(Math.round(100 * r.st.acc)) + '%</span>'
        : '<span class="badge muted">لسه</span>';
      h += '<div class="lesson" style="align-items:flex-start;gap:10px;padding:10px 0;border-bottom:1px solid rgba(0,0,0,.06)">' +
        '<span style="flex:1"><strong>' + arD(i + 1) + '. ' + esc(r.l.title) + '</strong>' +
        '<div class="hint" style="margin:4px 0 0">' + esc(r.l.pages) + ' · ' + arD(r.rows.length) + ' سؤال في البنك</div></span>' +
        '<span style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' + badge + her +
        (r.rows.length ? '<button class="ghost-btn dark" data-t-lesson="' + sid + '|' + r.l.key + '">راجع</button>' : '') +
        '</span></div>';
    });
    h += '</div>';
    h += '<div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap">' +
      '<button class="primary-btn" data-t-finalstart="' + sid + '">ابدأ المراجعة بالأهم</button>' +
      '<button class="ghost-btn dark" data-t-go="sweep:' + sid + '">لمّ المنهج درس درس</button></div>';
    view.innerHTML = h; bind();
  }

  /* ---------- ٢ مراجعة امتحانات سابقة ---------- */
  function viewPast() {
    head("tests", "مراجعة امتحانات سابقة");
    var h = back("tests", "الاختبارات");
    var ps = papers();
    if (gradeMismatch()) {
      h += '<div class="card" style="margin-bottom:16px;background:#fdf6e8"><h2 style="margin:0 0 8px">الورق اللي معانا مش بتاع صفك</h2>' +
        '<p class="hint" style="margin:0 0 6px">الملفات المتجمعة للصف ' + esc(paperGrade() === "prep2" ? "الثاني" : "الثالث") +
        ' الإعدادي، والتطبيق للصف ' + esc(appGrade() === "prep3" ? "الثالث" : "الثاني") + '. مفيش ولا سؤال من صف تاني هيتحط هنا.</p>' +
        '<p class="hint" style="margin:0">اللي متاح فعلًا لتالتة: ' +
        'النموذجان الاسترشاديان الرسميان جوه كتاب أصول الدين (ص ١٨٧–١٩١)، ونموذج ٢٠٢٠/٢٠٢١ المنشور على بوابة الأزهر.</p></div>';
      h += '<div class="card tight"><button class="primary-btn" data-t-go="papers">افتح النماذج الرسمية</button></div>';
      view.innerHTML = h; bind(); return;
    }
    if (!ps.length) {
      h += '<div class="card empty"><div class="big">▤</div><div>لسه مفيش ورق امتحانات حقيقي متسجل للتطبيق.</div></div>';
      view.innerHTML = h; bind(); return;
    }
    var cov = (window.PAST_PAPERS || {}).coverage || null;
    if (cov) {
      h += '<div class="card" style="margin-bottom:16px"><h2 style="margin:0 0 8px">اللي عندنا بصراحة</h2>' +
        '<p class="hint" style="margin:0 0 6px">' + arD(cov.papers) + ' ورقة حقيقية في ' + arD((cov.subjects || []).length) +
        ' مادة، مجموع أسئلتها ' + arD(cov.questions) + '. كل ورقة مكتوب معاها نوعها وسنتها ومنطقتها، ومين نشرها.</p>' +
        ((cov.missing || []).length ? '<p class="hint" style="margin:0">اللي مش موجود: ' + esc(cov.missing.join(" · ")) + '</p>' : '') +
        '</div>';
    }
    var bySub = {};
    ps.forEach(function (p) { (bySub[p.subjectId] = bySub[p.subjectId] || []).push(p); });
    Object.keys(bySub).forEach(function (sid) {
      h += '<h2 class="section">' + esc(shortName(sid)) + '</h2><div class="grid auto">';
      bySub[sid].forEach(function (p) {
        var n = (p.questions || []).length;
        h += '<div class="subj-card" data-t-go="past:' + p.id + '"><div class="subj-icon">▤</div>' +
          '<div class="subj-name">' + esc(p.kind || "ورقة امتحان") + ' — ' + esc(p.year || "") + '</div>' +
          '<div class="subj-meta">' + esc(p.classification || "") + '</div>' +
          '<span class="badge ' + (p.official ? 'ok' : 'muted') + '">' + (p.official ? 'رسمي' : 'غير رسمي') + ' · ' + arD(n) + ' سؤال</span></div>';
      });
      h += '</div>';
    });
    view.innerHTML = h; bind();
  }

  function paperById(id) {
    var ps = papers(), out = null;
    ps.forEach(function (p) { if (p.id === id) out = p; });
    return out;
  }

  function viewPastPaper(id) {
    var p = paperById(id);
    if (!p) return viewPast();
    head("tests", (p.kind || "ورقة") + " — " + (p.year || ""));
    var h = back("past", "امتحانات سابقة");
    h += '<div class="card" style="margin-bottom:16px"><h2 style="margin:0 0 8px">' + esc(p.title || p.kind) + '</h2>' +
      '<p class="hint" style="margin:0 0 4px">السنة: ' + esc(p.year || "—") + ' · التصنيف: ' + esc(p.classification || "—") + '</p>' +
      '<p class="hint" style="margin:0 0 4px">المصدر: ' + esc(p.source || "—") + (p.pages ? ' · صفحة الورقة في الملف: ' + esc(p.pages) : '') + '</p>' +
      (p.note ? '<p class="hint" style="margin:6px 0 0">' + esc(p.note) + '</p>' : '') +
      '</div>';
    h += '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0 0 10px">' +
      arD((p.questions || []).length) + ' سؤال. الورقة تتفتح كجلسة: تجاوبي وبعدين يظهر المفتاح. مفيش سؤال هنا من عندنا.</p>' +
      '<button class="primary-btn" data-t-runpaper="' + p.id + '">ابدأ الورقة</button></div>';
    h += '<h2 class="section">الأسئلة</h2><div class="card">';
    (p.questions || []).forEach(function (q, i) {
      h += '<div class="lesson" style="align-items:flex-start;padding:10px 0;border-bottom:1px solid rgba(0,0,0,.06)">' +
        '<span style="flex:1"><strong>' + arD(i + 1) + '.</strong> ' + esc(q.q) +
        (q.options ? '<div class="hint" style="margin:4px 0 0">' + q.options.map(function (o, k) {
          return (q.answer === k ? '✔ ' : '') + esc(o);
        }).join(' — ') + '</div>' : '') +
        (q.key ? '<div class="hint" style="margin:4px 0 0;opacity:.85">الإجابة: ' + esc(q.key) + '</div>' : '') +
        '</span><span class="pg">' + esc(q.page || "") + '</span></div>';
    });
    h += '</div>';
    view.innerHTML = h; bind();
  }

  /* جلسة الورقة: تصحيح بعد كل سؤال، والتسجيل في نفس سجل التطبيق */
  var run = null;
  function startPaper(id) {
    var p = paperById(id);
    if (!p) return;
    run = { pid: id, idx: 0, answers: [], startedAt: Date.now(), qStart: Date.now(), times: [] };
    go("pastrun:" + id);
  }
  function viewPastRun(id) {
    var p = paperById(id);
    if (!p || !run || run.pid !== id) return viewPastPaper(id);
    var qs = p.questions || [];
    head("tests", (p.kind || "ورقة") + " — " + (p.year || ""));
    if (run.idx >= qs.length) return viewPastRunSummary(p);
    var q = qs[run.idx], ans = run.answers[run.idx];
    var h = '<div class="card tight" style="margin-bottom:12px"><div class="hint" style="margin:0">' +
      'سؤال ' + arD(run.idx + 1) + ' من ' + arD(qs.length) + ' · ' + esc(p.kind || "") + ' ' + esc(p.year || "") + '</div></div>';
    h += '<div class="card"><h2 style="margin:0 0 8px;font-size:19px;line-height:1.8">' + esc(q.q) + '</h2>' +
      '<p class="hint" style="margin:0 0 14px">' + esc(q.page || "") + '</p>';
    if (q.options && q.options.length) {
      q.options.forEach(function (o, i) {
        var cls = "option";
        if (ans) {
          if (q.answer != null && i === q.answer) cls += " correct";
          else if (i === ans.chosen) cls += (q.answer == null ? "" : " wrong");
        }
        h += '<button class="' + cls + '" data-t-pick="' + i + '" ' + (ans ? "disabled" : "") + '>' + esc(o) + '</button>';
      });
      if (ans) {
        var box = q.answer == null ? "#fdf6e8" : (ans.correct ? "#eef7f2" : "#fdf0ea");
        h += '<div class="card tight" style="margin-top:14px;background:' + box + '">' +
          '<strong>' + (q.answer == null ? "الورقة مش معاها مفتاح لهذا السؤال"
            : (ans.correct ? "إجابة صحيحة" : "الإجابة: " + esc(q.options[q.answer]))) + '</strong>' +
          (q.answer == null ? '<p class="hint" style="margin:6px 0 0">اختاري إجابتك وكمّلي؛ التصحيح من المدرس أو من الكتاب.</p>' : '') +
          (q.key ? '<p class="hint" style="margin:6px 0 0">' + esc(q.key) + '</p>' : '') + '</div>';
      }
    } else {
      if (!ans) {
        h += '<div class="card tight" style="margin-bottom:12px"><p class="hint" style="margin:0">سؤال مقالي: اكتبي إجابتك في الورقة، وبعدين افتحي المفتاح وقارني.</p></div>' +
          '<button class="primary-btn" data-t-reveal="1">أظهر المفتاح</button>';
      } else {
        h += '<div class="card tight" style="background:#f7f9f7"><strong>المفتاح:</strong>' +
          '<p style="margin:8px 0 0;line-height:1.9">' + esc(q.key || "الورقة مش معاها مفتاح للسؤال ده.") + '</p></div>' +
          '<div style="margin-top:12px;display:flex;gap:10px"><button class="primary-btn" data-t-self="1">إجابتي صح</button>' +
          '<button class="ghost-btn dark" data-t-self="0">إجابتي غلط</button></div>';
      }
    }
    if (ans) {
      h += '<div style="margin-top:14px"><button class="primary-btn" data-t-pnext="1">' +
        (run.idx + 1 < qs.length ? "السؤال التالي" : "اعرض النتيجة") + '</button></div>';
    }
    h += '</div>';
    view.innerHTML = h; bind();
  }
  function viewPastRunSummary(p) {
    var qs = p.questions || [], right = 0;
    run.answers.forEach(function (a) { if (a && a.correct) right++; });
    var used = Math.round((Date.now() - run.startedAt) / 1000);
    var h = '<div class="card"><h2 style="margin:0 0 10px">نتيجة الورقة: ' + arD(right) + ' / ' + arD(qs.length) + '</h2>' +
      '<p class="hint" style="margin:0 0 4px">' + esc(p.kind || "") + ' ' + esc(p.year || "") + ' · الزمن ' + arD(Math.round(used / 60)) + ' دقيقة</p>' +
      '<p class="hint" style="margin:0">' + esc(p.source || "") + '</p></div>';
    h += '<h2 class="section">التفصيل</h2><div class="card">';
    qs.forEach(function (q, i) {
      var a = run.answers[i] || {};
      h += '<div class="lesson" style="align-items:flex-start"><span style="flex:1">' + (a.correct ? "✔" : "✘") + ' ' +
        esc(String(q.q).slice(0, 90)) + '</span><span class="pg">' + esc(q.page || "") + '</span></div>';
    });
    h += '</div><div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap">' +
      '<button class="primary-btn" data-t-runpaper="' + p.id + '">أعيد الورقة</button>' +
      '<button class="ghost-btn dark" data-t-go="past">ورق تاني</button></div>';
    view.innerHTML = h; bind();
  }

  /* ---------- ٣ أسئلة ليلة الامتحان ---------- */
  function nightSet(sid, n) {
    var idx = index(sid), H = hist(), pw = paperWeight(sid, idx);
    var stems = {};
    papers().forEach(function (p) {
      if (p.subjectId !== sid) return;
      (p.questions || []).forEach(function (q) { var k = norm(q.q || ""); if (k.length > 10) stems[k] = (stems[k] || 0) + 1; });
    });
    var scored = idx.list.map(function (r) {
      var l = idx.byCode[r.code], lk = l ? (pw.w[l] || 0) : 0;
      var o = H[r.code], seen = !!(o && o.n), err = seen ? 1 - o.ok / o.n : 0.6, fresh = seen ? 0 : 0.35;
      var rep = 0, k = norm(r.it.text || "");
      Object.keys(stems).forEach(function (s) { if (s.length > 12 && (k.indexOf(s.slice(0, 24)) >= 0 || s.indexOf(k.slice(0, 24)) >= 0)) rep += stems[s]; });
      return { r: r, rep: rep, lw: lk, err: err, seen: seen, score: rep * 4 + lk * 2 + err * 2 + fresh + Math.random() * 0.3 };
    });
    scored.sort(function (a, b) { return b.score - a.score; });
    return { rows: scored.slice(0, n), hasPapers: Object.keys(stems).length > 0 };
  }
  function viewNight() {
    head("tests", "أسئلة ليلة الامتحان");
    var h = back("tests", "الاختبارات");
    h += '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">' +
      'جلسة واحدة قصيرة قبل الامتحان: ١٢ سؤال لكل مادة، مختارين بالتكرار في الورق الحقيقي، وبوزن الدرس، وباللي إنتي غلطتي فيه. ' +
      'الهدف أعلى عائد في أقل وقت، مش تغطية المنهج كله.</p></div>';
    h += '<div class="grid auto">';
    subjectList().forEach(function (s) {
      if (!s.items) return;
      var set = nightSet(s.id, 12);
      h += '<div class="subj-card" data-t-go="night:' + s.id + '"><div class="subj-icon">☾</div>' +
        '<div class="subj-name">' + esc(s.name) + '</div>' +
        '<div class="subj-meta">' + arD(set.rows.length) + ' سؤال · نحو ' + arD(Math.max(8, Math.round(set.rows.length * 1.5))) + ' دقيقة</div>' +
        '<span class="badge muted">' + (set.hasPapers ? 'فيه ورق حقيقي للمادة' : 'من البنك') + '</span></div>';
    });
    h += '</div>';
    view.innerHTML = h; bind();
  }
  function viewNightSubject(sid) {
    head("tests", "ليلة الامتحان — " + shortName(sid));
    var set = nightSet(sid, 12);
    var h = back("night", "ليلة الامتحان");
    h += '<div class="card" style="margin-bottom:16px"><h2 style="margin:0 0 8px">' + esc(shortName(sid)) + ' — ' + arD(set.rows.length) + ' سؤال</h2>' +
      '<p class="hint" style="margin:0 0 6px">' + (set.hasPapers
        ? 'الاختيار: التكرار في الورق الحقيقي الأول، وبعده وزن الدرس، وبعده اللي غلطتي فيه.'
        : 'مفيش ورق امتحانات حقيقي مسجّل للمادة دي، فالاختيار على وزن الدرس واللي غلطتي فيه. مفيش أسئلة متألّفة.') + '</p>' +
      '<p class="hint" style="margin:0">الجلسة مش محفوظة كدرجة نهائية: كل إجابة بتتسجل في سجلك زي أي تدريب.</p></div>';
    h += '<div class="card tight" style="margin-bottom:16px"><button class="primary-btn" data-t-nightstart="' + sid + '">ابدأ الجلسة</button></div>';
    h += '<h2 class="section">الأسئلة المختارة</h2><div class="card">';
    set.rows.forEach(function (x, i) {
      var why = [];
      if (x.rep) why.push("جت في الورق " + arD(x.rep) + " مرة");
      if (x.lw) why.push("درسها وزنها " + arD(x.lw) + " في الورق");
      if (x.seen && x.err >= 0.5) why.push("غلطتيها قبل كده");
      if (!x.seen) why.push("لسه ما اتعملتش");
      h += '<div class="lesson" style="align-items:flex-start"><span style="flex:1"><strong>' + arD(i + 1) + '.</strong> ' +
        esc(x.r.it.text) + (why.length ? '<div class="hint" style="margin:4px 0 0">' + esc(why.join(" · ")) + '</div>' : '') +
        '</span><span class="pg">' + esc(x.r.it.page || "") + '</span></div>';
    });
    h += '</div>';
    view.innerHTML = h; bind();
  }

  /* ---------- ٤ أسئلة لمّ المنهج ---------- */
  function sweepPlan(sid, per) {
    var idx = index(sid), H = hist(), out = [], empty = [];
    idx.lessons.forEach(function (l) {
      var rows = idx.byLesson[l.key] || [];
      if (!rows.length) { empty.push(l); return; }
      pick(rows, per || 3, H).forEach(function (c) { out.push(c); });
    });
    return { codes: out, empty: empty, idx: idx };
  }
  function viewSweep() {
    head("tests", "أسئلة لمّ المنهج");
    var H = hist();
    var h = back("tests", "الاختبارات");
    h += '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">' +
      'لفة كاملة على كل دروس المنهج بالترتيب، درس درس. مفيش درس يفضل من غير ما يتغطى، وكل درس ليه ٣ أسئلة على الأقل من بنكه. ' +
      'اللي ملوش أسئلة في البنك بيظهر باسمه ومش بيتخفي.</p></div>';
    h += '<div class="grid auto">';
    subjectList().forEach(function (s) {
      if (!s.lessons) {
        h += '<div class="subj-card" data-t-go="sweep:' + s.id + '"><div class="subj-icon">' + esc(s.icon) + '</div>' +
          '<div class="subj-name">' + esc(s.name) + '</div>' +
          '<div class="subj-meta">منهج المادة مش مفهرس دروس · ' + arD(s.items) + ' سؤال</div>' +
          '<span class="badge muted">من غير لفّة</span></div>';
        return;
      }
      var idx = index(s.id), done = 0, noq = 0;
      idx.lessons.forEach(function (l) {
        var rows = idx.byLesson[l.key] || [];
        if (!rows.length) { noq++; return; }
        if (stateOfRows(rows, H).touched) done++;
      });
      var pct = idx.lessons.length ? Math.round(100 * done / idx.lessons.length) : 0;
      h += '<div class="subj-card" data-t-go="sweep:' + s.id + '"><div class="subj-icon">' + esc(s.icon) + '</div>' +
        '<div class="subj-name">' + esc(s.name) + '</div>' +
        '<div class="subj-meta">' + arD(idx.lessons.length) + ' درس · ' + arD(done) + ' اتغطى' + (noq ? ' · ' + arD(noq) + ' من غير أسئلة' : '') + '</div>' +
        '<span class="badge ' + (pct >= 60 ? 'ok' : 'muted') + '">' + arD(pct) + '%</span></div>';
    });
    h += '</div>';
    view.innerHTML = h; bind();
  }
  function viewSweepSubject(sid) {
    var idx = index(sid), H = hist();
    head("tests", "لمّ المنهج — " + shortName(sid));
    var h = back("sweep", "لمّ المنهج");
    if (!idx.lessons.length) {
      h += '<div class="card empty"><div class="big">▨</div><div>منهج المادة دي مش مفهرس دروس لسه، فمفيش لفّة درس درس. ' +
        'البنك فيه ' + arD(idx.list.length) + ' سؤال تقدر تتدرب عليهم.</div></div>';
      view.innerHTML = h; bind(); return;
    }
    var plan = sweepPlan(sid, 3);
    h += '<div class="card" style="margin-bottom:16px"><h2 style="margin:0 0 8px">اللفة الكاملة</h2>' +
      '<p class="hint" style="margin:0 0 10px">' + arD(idx.lessons.length) + ' درس، ' + arD(plan.codes.length) + ' سؤال، بالترتيب من أول درس لآخر درس.' +
      (plan.empty.length ? ' ' + arD(plan.empty.length) + ' درس من غير أسئلة في البنك، مسجلين تحت.' : '') + '</p>' +
      (plan.codes.length ? '<button class="primary-btn" data-t-sweepstart="' + sid + '">ابدأ اللفة</button>' : '') + '</div>';
    h += '<h2 class="section">دروس المنهج بالترتيب</h2><div class="card">';
    idx.lessons.forEach(function (l) {
      var rows = idx.byLesson[l.key] || [], st = stateOfRows(rows, H);
      var badge = !rows.length ? '<span class="badge muted">من غير أسئلة</span>'
        : (st.touched ? '<span class="badge ok">اتغطى ' + arD(st.touched) + '/' + arD(rows.length) + '</span>' : '<span class="badge muted">لسه</span>');
      h += '<div class="lesson" style="align-items:flex-start;gap:10px;padding:10px 0;border-bottom:1px solid rgba(0,0,0,.06)">' +
        '<span style="flex:1"><strong>' + arD(l.n) + '. ' + esc(l.title) + '</strong>' +
        '<div class="hint" style="margin:4px 0 0">' + esc(l.pages) + ' · ' + arD(rows.length) + ' سؤال</div></span>' +
        '<span style="display:flex;gap:6px;align-items:center">' + badge +
        (rows.length ? '<button class="ghost-btn dark" data-t-lesson="' + sid + '|' + l.key + '">جلسة</button>' : '') + '</span></div>';
    });
    h += '</div>';
    view.innerHTML = h; bind();
  }

  /* ---------- الربط ---------- */
  function handles(route) {
    return /^(tests|final|final:|past|past:|pastrun:|night|night:|sweep|sweep:)/.test(route || "");
  }
  function renderRoute(route) {
    if (route === "tests") return viewHub();
    if (route.indexOf("final:") === 0) return viewFinalSubject(route.split(":")[1]);
    if (route === "final") return viewFinal();
    if (route.indexOf("pastrun:") === 0) return viewPastRun(route.split(":")[1]);
    if (route.indexOf("past:") === 0) return viewPastPaper(route.split(":")[1]);
    if (route === "past") return viewPast();
    if (route.indexOf("night:") === 0) return viewNightSubject(route.split(":")[1]);
    if (route === "night") return viewNight();
    if (route.indexOf("sweep:") === 0) return viewSweepSubject(route.split(":")[1]);
    if (route === "sweep") return viewSweep();
    return viewHub();
  }
  function bind() {
    Array.prototype.forEach.call(view.querySelectorAll("[data-t-go]"), function (b) {
      b.addEventListener("click", function () { go(b.getAttribute("data-t-go")); });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-t-lesson]"), function (b) {
      b.addEventListener("click", function () {
        var p = b.getAttribute("data-t-lesson").split("|"), sid = p[0], key = p[1];
        var idx = index(sid), rows = idx.byLesson[key] || [];
        var codes = pick(rows, 10, hist());
        if (!codes.length) return;
        var l = idx.lessons.filter(function (x) { return x.key === key; })[0];
        startQueue(sid, codes, "درس: " + (l ? l.title : ""), "practice");
      });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-t-finalstart]"), function (b) {
      b.addEventListener("click", function () {
        var sid = b.getAttribute("data-t-finalstart"), idx = index(sid), H = hist();
        var pw = paperWeight(sid, idx);
        var order = idx.lessons.slice().sort(function (x, y) { return (pw.w[y.key] || 0) - (pw.w[x.key] || 0); });
        var codes = [];
        order.forEach(function (l) { pick(idx.byLesson[l.key] || [], 4, H).forEach(function (c) { codes.push(c); }); });
        startQueue(sid, codes, "مراجعة نهائية — " + shortName(sid), "practice");
      });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-t-nightstart]"), function (b) {
      b.addEventListener("click", function () {
        var sid = b.getAttribute("data-t-nightstart");
        var codes = nightSet(sid, 12).rows.map(function (x) { return x.r.code; });
        startQueue(sid, codes, "ليلة الامتحان — " + shortName(sid), "practice");
      });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-t-sweepstart]"), function (b) {
      b.addEventListener("click", function () {
        var sid = b.getAttribute("data-t-sweepstart");
        startQueue(sid, sweepPlan(sid, 3).codes, "لمّ المنهج — " + shortName(sid), "practice");
      });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-t-runpaper]"), function (b) {
      b.addEventListener("click", function () { startPaper(b.getAttribute("data-t-runpaper")); });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-t-pick]"), function (b) {
      b.addEventListener("click", function () {
        var p = paperById(run.pid), q = (p.questions || [])[run.idx];
        var i = +b.getAttribute("data-t-pick");
        if (run.answers[run.idx]) return;
        var secs = Math.round((Date.now() - run.qStart) / 1000);
        run.times[run.idx] = secs;
        var ok = q.answer == null ? null : (i === q.answer);
        run.answers[run.idx] = { chosen: i, correct: ok };
        try {
          app().recordAttempt({ code: "past:" + p.id + ":q" + (run.idx + 1), subjectId: p.subjectId,
            chosen: i, correct: ok, secs: secs, mode: "mock" });
        } catch (e) {}
        app().render();
      });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-t-reveal]"), function (b) {
      b.addEventListener("click", function () {
        run.answers[run.idx] = { chosen: null, correct: null, revealed: true };
        app().render();
      });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-t-self]"), function (b) {
      b.addEventListener("click", function () {
        var ok = b.getAttribute("data-t-self") === "1", p = paperById(run.pid);
        var secs = Math.round((Date.now() - run.qStart) / 1000);
        run.answers[run.idx] = { chosen: null, correct: ok };
        try {
          app().recordAttempt({ code: "past:" + p.id + ":q" + (run.idx + 1), subjectId: p.subjectId,
            chosen: null, correct: ok, secs: secs, mode: "essay" });
        } catch (e) {}
        app().render();
      });
    });
    Array.prototype.forEach.call(view.querySelectorAll("[data-t-pnext]"), function (b) {
      b.addEventListener("click", function () { run.idx++; run.qStart = Date.now(); app().render(); });
    });
  }

  window.AZHAR_TESTS = { handles: handles, go: renderRoute, hub: viewHub, bind: bind };
})();
