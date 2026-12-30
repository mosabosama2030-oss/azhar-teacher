/* امتحان المحاكاة الكامل — ورقة واحدة بدرجة من ٢٥، وقت حقيقي بيقف لوحده، وتصحيح كامل.
   ---------------------------------------------------------------------------------
   القاعدة الحاكمة: مفيش سؤال جديد ومفيش تغيير في البنك. كل بند في الورقة هو بند موجود
   فعلًا في البنك، بنفس نصه وبنفس إجابته. اللي بيعمله الملف ده إنه يختار ويوزّع ويصحّح.

   توزيع الورقة (زي ورقة الوزارة: اختيار، وصح/خطأ، ومقالي) بيتحدد من اللي البنك فيه فعلًا:
     - اختيار من متعدد: كل سؤال بدرجة.
     - صح/خطأ: كل سؤال بدرجة، ويتحسب من بنود البنك اللي خياراتها (صواب/خطأ) بس.
     - مقالي: كل سؤال بـ٥ درجات، ويتحسب من البنود اللي ليها إجابة نموذجية مكتوبة.
   لو مادة ملهاش صح/خطأ أو ملهاش مقالي بنموذج، القسم بيتشال والدرجة بتتحول للاختيار،
   والشاشة بتقول ده صريح بدل ما تلفّق قسم أو تألّف سؤال.

   التصحيح: الاختيار وصح/خطأ آلي، والمقالي بعرض النموذج وتقييم ذاتي بالروبرك.
   النتيجة: الدرجة من ٢٥، ونسبة كل درس، وأضعف ٣ دروس. وكل ده بيتسجل في السجل نفسه. */
(function () {
  "use strict";

  var view = document.getElementById("view");
  var KEY = "azhar-mock-v1";
  var TARGET = 25;                                  /* مجموع الورقة */
  var MARKS = { mcq: 1, tf: 1, essay: 5 };          /* درجة كل بند */
  var WARN_SEC = 300;                               /* التنبيه قبل آخر ٥ دقايق */
  var AR = "٠١٢٣٤٥٦٧٨٩";
  var ORD = ["أولًا", "ثانيًا", "ثالثًا", "رابعًا"];
  var PAIR = /^(صواب|خطأ|صح|صحيحة|خاطئة|√|×|true|false|نعم|لا)$/;
  var TRUE_LABEL = /^(صواب|صح|صحيحة|√|true|نعم)$/i;

  /* ---------- أدوات ---------- */
  function arD(n) { return String(n).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }
  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c];
    });
  }
  function toAscii(s) { return String(s == null ? "" : s).replace(/[٠-٩]/g, function (d) { return String(AR.indexOf(d)); }); }
  function pad2(n) { return n < 10 ? "0" + n : "" + n; }
  function fmtClock(sec) { sec = Math.max(0, Math.round(sec)); return pad2(Math.floor(sec / 60)) + ":" + pad2(sec % 60); }
  function num(x) { return Number.isInteger(x) ? arD(x) : arD(String(x).replace(".", "٫")); }
  /* «ص ٧ – ١٣» / «ص ٥٨، ٦٠» → [7,13] — أول رقم هو اللي بيدل على بداية الدرس */
  function pagesOf(str) {
    var s = toAscii(str).replace(/[–—−]/g, "-"), out = [], m, re = /(\d+)\s*-\s*(\d+)|(\d+)/g;
    while ((m = re.exec(s))) {
      if (m[1] && m[2]) out.push(+m[1]);
      else if (m[3]) out.push(+m[3]);
    }
    return out;
  }
  function app() { return window.APP || {}; }
  function st() { return (window.APP && window.APP.state) || {}; }
  function shortName(id) { return app().shortName ? app().shortName(id) : id; }
  function quizOf(sid) { return (window.QUIZZES || {})[sid] || {}; }
  function essayOf(sid, i) { return (quizOf(sid).essays || [])[i] || null; }
  /* نص السؤال: بنود البنك بتحفظه في text، والمقالي في q — الاتنين يتقروا من هنا */
  function stemOf(it) { return String((it && (it.text || it.q)) || ""); }
  function itemOf(sid, code) {
    if (code.charAt(0) === "e") return essayOf(sid, +code.slice(1));
    return (window.ITEMS || {})[code] || null;
  }
  function minutesOf(sid) {
    var m = app().paperMinutes ? app().paperMinutes(sid) : null;
    return m || 90;
  }

  /* ---------- التخزين: مسودات ونتايج على الجهاز ---------- */
  var store = { drafts: {}, attempts: {} };
  function loadStore() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return;
      var d = JSON.parse(raw);
      store.drafts = d.drafts || {};
      store.attempts = d.attempts || {};
    } catch (e) { store = { drafts: {}, attempts: {} }; }
  }
  function saveStore() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {}
  }

  /* ---------- بنود البنك: اختيار / صح-خطأ / مقالي ---------- */
  function isTF(it) {
    var o = (it && it.options) || [];
    return o.length === 2 && PAIR.test(String(o[0]).trim()) && PAIR.test(String(o[1]).trim());
  }
  /* فهرس الخيار اللي معناه «صواب» في بند صح/خطأ — الإجابة بتخزين فهرس الخيار، مش بوليان */
  function trueIndex(it) {
    var o = (it && it.options) || [];
    for (var i = 0; i < o.length; i++) if (TRUE_LABEL.test(String(o[i]).trim())) return i;
    return 0;
  }
  function falseIndex(it) { return trueIndex(it) === 0 ? 1 : 0; }

  /* البنك كله بيتقرا مرة واحدة: المفتاح مادة، والقيمة ثلاث مجمعات من أكواد البنود */
  var POOL_CACHE = null;
  function allPools() {
    if (POOL_CACHE) return POOL_CACHE;
    var out = {}, items = window.ITEMS || {};
    Object.keys(items).forEach(function (code) {
      var it = items[code];
      if (!it || !it.subjectId || it.dup) return;
      if (!(it.options || []).length || typeof it.answer !== "number") return;
      var p = out[it.subjectId] || (out[it.subjectId] = { mcq: [], tf: [], essays: [] });
      (isTF(it) ? p.tf : p.mcq).push(code);
    });
    Object.keys(window.QUIZZES || {}).forEach(function (sid) {
      var p = out[sid] || (out[sid] = { mcq: [], tf: [], essays: [] });
      (quizOf(sid).essays || []).forEach(function (e, i) {
        /* سؤال مقالي بلا نموذج إجابة مش بيتحط في ورقة: مالوش تصحيح ولا مرجع */
        if (e && e.model && String(e.model).trim().length > 20) p.essays.push("e" + i);
      });
    });
    POOL_CACHE = out;
    return out;
  }
  function pools(sid) { return allPools()[sid] || { mcq: [], tf: [], essays: [] }; }

  /* ---------- خطة الورقة ---------- */
  function planFor(sid) {
    var p = pools(sid);
    var essayN = Math.min(2, p.essays.length);
    var tfN = p.tf.length >= 5 ? 5 : (p.tf.length >= 3 ? p.tf.length : 0);
    var mcqN = Math.min(TARGET - essayN * MARKS.essay - tfN * MARKS.tf, p.mcq.length);
    if (mcqN < 0) mcqN = 0;
    var sections = [];
    if (mcqN > 0) sections.push({ kind: "mcq", n: mcqN, marks: MARKS.mcq });
    if (tfN > 0) sections.push({ kind: "tf", n: tfN, marks: MARKS.tf });
    if (essayN > 0) sections.push({ kind: "essay", n: essayN, marks: MARKS.essay });
    var total = 0;
    sections.forEach(function (s) { total += s.n * s.marks; });
    return { sid: sid, sections: sections, total: total, pools: p, full: total === TARGET, minutes: minutesOf(sid) };
  }
  function kindName(k) { return k === "mcq" ? "اختيار من متعدد" : (k === "tf" ? "صح أو خطأ" : "مقالي"); }

  /* ---------- الدروس: من فهرس الكتاب الرسمي ---------- */
  var LESSON_CACHE = {};
  function lessonsOf(sid) {
    if (LESSON_CACHE[sid]) return LESSON_CACHE[sid];
    var o = (window.OUTLINE || {})[sid], out = [];
    if (o && o.units) {
      o.units.forEach(function (u, ui) {
        (u.lessons || []).forEach(function (l, li) {
          if (typeof l.page !== "number") return;
          out.push({ key: sid + ":" + ui + ":" + li, title: l.title, page: l.page, unit: u.title });
        });
      });
    }
    out.sort(function (a, b) { return a.page - b.page; });
    LESSON_CACHE[sid] = out;
    return out;
  }
  /* الدرس = آخر درس بدايته قبل صفحة السؤال. صفحة مش لاقية درس → بند «عام». */
  function lessonForPage(list, pageStr) {
    var nums = pagesOf(pageStr);
    if (!nums.length || !list.length) return null;
    var p = nums[0], best = null;
    for (var i = 0; i < list.length; i++) if (list[i].page <= p) best = list[i];
    return best;
  }
  function lessonTitle(sid, key) {
    if (!key) return "عام — مش تابع لدرس في فهرس الكتاب";
    var list = lessonsOf(sid);
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i].title;
    return "عام — مش تابع لدرس في فهرس الكتاب";
  }
  function pageOf(sid, code) {
    var it = itemOf(sid, code);
    return it ? it.page : "";
  }
  function lessonOfCode(sid, code) {
    var L = lessonForPage(lessonsOf(sid), pageOf(sid, code));
    return L ? L.key : null;
  }

  /* ---------- الاختيار: توزيع على الدروس، مش كوم من درس واحد ---------- */
  function seenMap() {
    var m = {};
    ((st().log) || []).forEach(function (r) { if (r && r.code) m[r.code] = (m[r.code] || 0) + 1; });
    return m;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* لفة واحدة لكل درس في كل مرة: الورقة بتلمس أكبر عدد دروس، مش بتاخد ٥ من درس واحد */
  function spread(sid, codes, n, seen) {
    var list = lessonsOf(sid), groups = {}, order = [];
    codes.forEach(function (code) {
      var L = lessonForPage(list, pageOf(sid, code));
      var k = L ? L.key : "__";
      if (!groups[k]) { groups[k] = []; order.push(k); }
      groups[k].push(code);
    });
    order.forEach(function (k) {
      /* جوه الدرس: الأقل ظهورًا في السجل الأول، عشان الورقة متكررش نفس الأسئلة */
      groups[k].sort(function (a, b) { return (seen[a] || 0) - (seen[b] || 0); });
      groups[k] = shuffle(groups[k].slice(0, 8));
    });
    var picked = [], guard = 0;
    while (picked.length < n && guard++ < 400) {
      var added = false;
      for (var i = 0; i < order.length && picked.length < n; i++) {
        var g = groups[order[i]];
        if (!g || !g.length) continue;
        picked.push(g.shift());
        added = true;
      }
      if (!added) break;
    }
    return picked;
  }

  function newRun(sid) {
    var plan = planFor(sid), seen = seenMap(), queue = [];
    plan.sections.forEach(function (sec) {
      var codes = sec.kind === "essay" ? plan.pools.essays : plan.pools[sec.kind];
      spread(sid, codes, sec.n, seen).forEach(function (code) { queue.push({ kind: sec.kind, code: code }); });
    });
    return {
      id: "m-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
      sid: sid,
      sections: plan.sections,
      total: plan.total,
      queue: queue,
      answers: {},
      marks: {},
      rub: {},
      startedAt: Date.now(),
      limitSec: plan.minutes * 60,
      minutes: plan.minutes,
      submitted: false,
      endedAt: null,
      auto: false,
      logged: {}
    };
  }

  /* ---------- التصحيح ---------- */
  function grade(run) {
    var rows = [], per = {};
    run.queue.forEach(function (q) {
      var it = itemOf(run.sid, q.code);
      if (!it) return;
      var lid = lessonOfCode(run.sid, q.code);
      var L = per[lid] || (per[lid] = { key: lid, n: 0, ok: 0, marks: 0, total: 0 });
      var row = { kind: q.kind, code: q.code, it: it, lesson: lid, total: MARKS[q.kind] };
      L.n++; L.total += MARKS[q.kind];
      if (q.kind === "essay") {
        var m = run.marks[q.code];
        row.mark = typeof m === "number" ? m : null;
        row.judged = "self";
        if (row.mark != null) { L.marks += row.mark; if (row.mark >= MARKS.essay / 2) L.ok++; }
      } else {
        var picked = run.answers[q.code];
        row.picked = typeof picked === "number" ? picked : null;
        row.ok = row.picked === it.answer;
        row.judged = "auto";
        row.mark = row.ok ? MARKS[q.kind] : 0;
        L.marks += row.mark;
        if (row.ok) L.ok++;
      }
      rows.push(row);
    });
    var autoOk = 0, autoTotal = 0, autoMarks = 0, selfMarks = 0, selfTotal = 0, pending = 0;
    rows.forEach(function (r) {
      if (r.judged === "auto") { autoTotal++; if (r.ok) autoOk++; autoMarks += r.mark; }
      else { selfTotal++; if (r.mark == null) pending++; else selfMarks += r.mark; }
    });
    var lessons = Object.keys(per).map(function (k) {
      var L = per[k];
      return { key: L.key, title: lessonTitle(run.sid, L.key), n: L.n, ok: L.ok, marks: L.marks, total: L.total,
        pct: L.total ? Math.round(L.marks / L.total * 100) : 0 };
    });
    lessons.sort(function (a, b) { return a.pct - b.pct || a.ok - b.ok; });
    return {
      rows: rows, lessons: lessons,
      autoOk: autoOk, autoTotal: autoTotal, autoMarks: autoMarks,
      selfMarks: selfMarks, selfTotal: selfTotal, pending: pending,
      score: autoMarks + selfMarks, total: run.total,
      pct: run.total ? Math.round((autoMarks + selfMarks) / run.total * 100) : 0
    };
  }

  /* ---------- التسجيل في السجل زي أي اختبار ---------- */
  function sessionRecord(run, sc) {
    var prog = st().progress;
    if (!prog) return;
    var sessions = prog.sessions || (prog.sessions = []);
    var rec = sessions.filter(function (x) { return x && x.id === run.id; })[0];
    if (!rec) {
      rec = { id: run.id, subjectId: run.sid, mode: "mockexam" };
      sessions.push(rec);
      if (sessions.length > 400) { sessions.splice(0, sessions.length - 400); }
    }
    rec.start = new Date(run.startedAt).toISOString();
    rec.end = new Date(run.endedAt || Date.now()).toISOString();
    rec.abandoned = false;
    rec.questionsPlanned = run.queue.length;
    rec.answered = run.queue.filter(function (q) {
      return q.kind === "essay" ? !!String(run.answers[q.code] || "").trim() : typeof run.answers[q.code] === "number";
    }).length;
    rec.score = sc.score;
    rec.total = sc.total;
    rec.auto = run.auto === true;
    if (window.APP && window.APP.save) window.APP.save();
  }
  /* بيسجل البنود اللي اتسجلت قبل كده في نفس الورقة مش بيتكرر: كل بند مرة واحدة */
  function logRun(run) {
    var A = app();
    if (!A.recordAttempt) return;
    var sc = grade(run);
    var perQ = Math.max(1, Math.round((run.endedAt - run.startedAt) / 1000 / Math.max(1, run.queue.length)));
    run.queue.forEach(function (q) {
      if (run.logged[q.code]) return;
      var it = itemOf(run.sid, q.code);
      if (!it) return;
      if (q.kind === "essay") {
        var m = run.marks[q.code];
        if (typeof m !== "number") return;              /* مقالي لسه ما اقيّمش: مش بيتسجل بدرجة مزيفة */
        A.recordAttempt({
          code: q.code, subjectId: run.sid, chosen: null, correct: m >= MARKS.essay / 2,
          secs: perQ, mode: "mockexam", type: "essay", mark: m, total: MARKS.essay,
          text: stemOf(it).slice(0, 120), page: it.page || "",
          source: it.source || quizOf(run.sid).source || "", mockRun: run.id
        });
      } else {
        var picked = run.answers[q.code];
        A.recordAttempt({
          code: q.code, subjectId: run.sid, chosen: typeof picked === "number" ? picked : null,
          correct: picked === it.answer, secs: perQ, mode: "mockexam", type: q.kind, mockRun: run.id
        });
      }
      run.logged[q.code] = true;
    });
    sessionRecord(run, sc);
  }

  /* ---------- المؤقّت: ساعة حقيقية، بتقف لوحدها ---------- */
  var timer = null;
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function tick() {
    var run = cur.run;
    if (!run || run.submitted) { stopTimer(); return; }
    var el = document.getElementById("mock-clock");
    if (!el) { stopTimer(); return; }
    var left = run.limitSec - (Date.now() - run.startedAt) / 1000;
    el.textContent = left <= 0 ? "خلص الوقت" : "الباقي " + fmtClock(left);
    el.className = "clock" + (left <= 0 ? " over" : (left <= WARN_SEC ? " warn" : ""));
    var warn = document.getElementById("mock-warn");
    if (warn) warn.hidden = !(left <= WARN_SEC && left > 0);
    if (left <= 0) submitRun(run, true);
  }
  function startTimer() { stopTimer(); tick(); timer = setInterval(tick, 1000); }

  /* ---------- الشاشات ---------- */
  var cur = { run: null };
  var confirmSubmit = false;

  function setChrome(navKey, title) {
    var t = document.getElementById("page-title");
    if (t) t.textContent = title;
    Array.prototype.forEach.call(document.querySelectorAll(".nav-item"), function (b) {
      var r = b.getAttribute("data-ext-route") || b.getAttribute("data-route");
      b.classList.toggle("is-active", r === navKey);
    });
  }
  function stamp(iso) {
    try {
      var d = new Date(iso);
      return d.getDate() + "/" + (d.getMonth() + 1) + " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
    } catch (e) { return ""; }
  }

  function viewList() {
    setChrome("mockexam", "امتحان المحاكاة");
    var subs = (window.SUBJECTS || []).filter(function (s) {
      if (app().srcAllowed && !app().srcAllowed(s.id)) return false;
      return planFor(s.id).sections.length > 0;
    });
    var h = '<div class="hero"><div><h1>امتحان المحاكاة الكامل</h1>' +
      '<p>ورقة واحدة بدرجة من ٢٥ على طريقة ورقة الوزارة: اختيار، وصح/خطأ، ومقالي. ' +
      'الوقت حقيقي وبيقف لوحده، ومفيش تصحيح قبل التسليم. الأسئلة كلها من بنك المادة نفسه، موزّعة على الدروس.</p>' +
      '</div><div class="hero-side"><span class="num">' + arD(subs.length) + '</span><span class="lbl">مادة فيها ورقة</span></div></div>';

    h += '<div class="card tight" style="margin-top:16px"><p class="hint" style="margin:0">' +
      'مفيش سؤال جديد هنا ومفيش تعديل في البنك: الورقة بتسحب بنودًا موجودة، وبتوزّعها على الدروس بلفة واحدة لكل درس ' +
      'عشان متبقاش كلها من درس واحد. اللي مش موجود في البنك بيتقال صريح على كارت المادة بدل ما يتلفّق.</p></div>';

    if (!subs.length) {
      h += '<div class="card empty" style="margin-top:16px"><div class="big">◎</div><div>مفيش مادة فيها بنك أسئلة يتبني منه امتحان.</div></div>';
      view.innerHTML = h;
      return;
    }

    h += '<div class="grid auto" style="margin-top:16px">';
    subs.forEach(function (s) {
      var plan = planFor(s.id), at = store.attempts[s.id];
      var secLine = plan.sections.map(function (sec) {
        return arD(sec.n) + " " + kindName(sec.kind) + (sec.kind === "essay" ? " × " + arD(sec.marks) : "");
      }).join(" · ");
      var gaps = [];
      if (!plan.pools.tf.length) gaps.push("البنك مافيهوش صح/خطأ");
      if (!plan.pools.essays.length) gaps.push("مافيش مقالي بنموذج إجابة");
      h += '<div class="card subj-card" data-mockcard="' + s.id + '">' +
        '<div class="subj-icon">' + (s.icon || "◎") + '</div>' +
        '<div class="subj-name">' + esc(s.name) + '</div>' +
        '<div class="subj-meta">' + esc(secLine) + '</div>' +
        '<div class="subj-meta">' + (plan.full
          ? '<span class="badge ok">' + arD(plan.total) + ' درجة · ' + arD(plan.minutes) + ' دقيقة</span>'
          : '<span class="badge warn">' + arD(plan.total) + ' درجة — البنك مكفّاش ٢٥</span>') +
        (gaps.length ? ' <span class="badge muted">' + esc(gaps.join(" · ")) + '</span>' : '') +
        '</div>' +
        (at ? '<div class="subj-meta">آخر مرة: <strong>' + num(at.last.score) + ' من ' + arD(at.last.total) + '</strong>' +
          ' · ' + esc(stamp(at.last.at)) + '</div>' : '<div class="subj-meta hint">لسه ما اتعملش</div>') +
        '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">' +
        '<button class="primary-btn" data-mockstart="' + s.id + '">ابدأ الامتحان</button>' +
        (at ? '<button class="ghost-btn dark" data-mockres="' + s.id + '">شوف النتيجة</button>' : '') +
        '</div></div>';
    });
    h += '</div>';
    view.innerHTML = h;
  }

  function answeredOf(run) {
    var n = 0;
    run.queue.forEach(function (q) {
      if (q.kind === "essay") { if (String(run.answers[q.code] || "").trim()) n++; }
      else if (typeof run.answers[q.code] === "number") n++;
    });
    return n;
  }

  function viewRun(sid) {
    var run = cur.run;
    if (!run || run.sid !== sid || run.submitted) {
      run = store.drafts[sid];
      if (!run || run.submitted) run = newRun(sid);
      cur.run = run;
    }
    if (!run.queue.length) { view.innerHTML = '<div class="card empty">المادة دي مفيهاش أسئلة تبني منها ورقة.</div>'; return; }
    setChrome("mockexam", "امتحان — " + shortName(sid));
    var left = run.limitSec - (Date.now() - run.startedAt) / 1000;
    if (left <= 0 && !run.submitted) { submitRun(run, true); return; }

    var h = '<button class="ghost-btn dark" data-mockgo="mockexam" style="margin-bottom:14px">← رجوع للامتحانات</button>';
    h += '<div class="card mk-head"><div class="mk-headtop"><span class="badge gold">ورقة امتحان</span>' +
      '<span class="hint">' + esc(shortName(sid)) + '</span></div>' +
      '<h2 class="mk-title">امتحان محاكاة كامل — ' + esc(shortName(sid)) + '</h2>' +
      '<div class="hint">الدرجة الكلية ' + arD(run.total) + ' · الزمن ' + arD(run.minutes) + ' دقيقة · ' +
      'أجب عن جميع الأسئلة · مفيش تصحيح قبل التسليم</div>' +
      '<div class="mk-timerrow"><span id="mock-clock" class="clock">—</span>' +
      '<span class="hint" id="mock-count">اتجاوب ' + arD(answeredOf(run)) + ' من ' + arD(run.queue.length) + '</span></div>' +
      '<div class="bar" style="margin-top:8px"><span id="mock-prog" style="width:' +
      Math.round(answeredOf(run) / Math.max(1, run.queue.length) * 100) + '%"></span></div></div>';

    h += '<div class="card tight mk-warn" id="mock-warn" hidden><strong>باقي ٥ دقايق على انتهاء وقت الورقة.</strong> ' +
      '<span class="hint">راجع اللي فاضل، والورقة هتتسلّم لوحدها لما الوقت يخلص.</span></div>';

    var idx = 0;
    run.sections.forEach(function (sec, si) {
      h += '<h2 class="section">' + ORD[si] + ' — ' + kindName(sec.kind) +
        ' <span class="hint" style="font-weight:400">(' + arD(sec.n) + ' أسئلة × ' + arD(sec.marks) + ' = ' +
        arD(sec.n * sec.marks) + ' درجة)</span></h2>';
      h += '<div class="card mk-section">';
      for (var i = 0; i < sec.n; i++) {
        var q = run.queue[idx++];
        if (!q) break;
        var it = itemOf(sid, q.code);
        if (!it) continue;
        h += '<div class="mk-q"><div class="mk-qhead"><span class="mk-n">' + arD(i + 1) + '</span>' +
          '<div class="mk-qtext">' + esc(stemOf(it)) + '</div>' +
          '<span class="mk-page">' + esc(it.page || "") + '</span></div>';
        if (q.kind === "essay") {
          h += '<textarea class="mk-ta" data-mockessay="' + q.code + '" rows="5" placeholder="اكتب إجابتك هنا…">' +
            esc(run.answers[q.code] || "") + '</textarea>';
        } else if (q.kind === "tf") {
          var picked = run.answers[q.code], ti = trueIndex(it), fi = falseIndex(it);
          h += '<div class="mk-tfrow">' +
            '<button class="ghost-btn dark mk-tfb' + (picked === ti ? ' on-ok' : '') + '" data-mocktf="' + q.code + '" data-val="' + ti + '">√ صح</button>' +
            '<button class="ghost-btn dark mk-tfb' + (picked === fi ? ' on-bad' : '') + '" data-mocktf="' + q.code + '" data-val="' + fi + '">× خطأ</button>' +
            '</div>';
        } else {
          (it.options || []).forEach(function (o, oi) {
            h += '<button class="option mk-opt' + (picked === oi ? ' sel' : '') + '" data-mockpick="' + q.code + '" data-val="' + oi + '">' +
              esc(o) + '</button>';
          });
        }
        h += '</div>';
      }
      h += '</div>';
    });

    h += '<div class="mk-sticky">' +
      (confirmSubmit
        ? '<div class="mk-confirm"><strong>لسه ' + arD(run.queue.length - answeredOf(run)) + ' سؤال من غير إجابة.</strong> ' +
          '<span class="hint">تسلّم الورقة كده؟ اللي مش متجاوب بيتحسب غلط.</span></div>'
        : '<div class="hint">اتجاوب ' + arD(answeredOf(run)) + ' من ' + arD(run.queue.length) + '</div>') +
      '<div class="mk-actions"><button class="ghost-btn dark" data-mocksave="1">احفظ واخرج</button>' +
      (confirmSubmit
        ? '<button class="primary-btn" data-mocksubmit="' + sid + '">أيوه، سلّم</button>'
        : '<button class="primary-btn" data-mocksubmit="' + sid + '">سلّم الورقة</button>') +
      '</div></div>';

    view.innerHTML = h;
    startTimer();
  }

  function refreshCount() {
    var run = cur.run; if (!run) return;
    var n = answeredOf(run);
    var el = document.getElementById("mock-count");
    if (el) el.textContent = "اتجاوب " + arD(n) + " من " + arD(run.queue.length);
    var pr = document.getElementById("mock-prog");
    if (pr) pr.style.width = Math.round(n / Math.max(1, run.queue.length) * 100) + "%";
  }

  function saveDraft(run) {
    run.updatedAt = Date.now();
    store.drafts[run.sid] = run;
    saveStore();
  }

  function submitRun(run, auto) {
    if (!run || run.submitted) return;
    stopTimer();
    run.submitted = true;
    run.endedAt = Date.now();
    run.auto = !!auto;
    var sc = grade(run);
    var a = store.attempts[run.sid] || { runs: 0 };
    a.runs = (a.runs || 0) + 1;
    a.last = { score: sc.score, total: sc.total, pending: sc.pending, auto: !!auto,
      at: new Date().toISOString(), secs: Math.round((run.endedAt - run.startedAt) / 1000) };
    if (!a.best || sc.score > a.best.score) a.best = a.last;
    store.attempts[run.sid] = a;
    saveDraft(run);
    logRun(run);
    confirmSubmit = false;
    cur.run = run;
    go("mockexamres:" + run.sid);
  }

  function viewResult(sid) {
    var run = cur.run && cur.run.sid === sid ? cur.run : store.drafts[sid];
    setChrome("mockexam", "نتيجة — " + shortName(sid));
    if (!run || !run.submitted) {
      view.innerHTML = '<div class="card empty">مفيش ورقة مسلّمة للمادة دي. ' +
        '<button class="primary-btn" data-mockstart="' + sid + '" style="margin-top:10px">ابدأ امتحان</button></div>';
      return;
    }
    var sc = grade(run);
    var used = Math.round(((run.endedAt || Date.now()) - run.startedAt) / 1000);

    var h = '<button class="ghost-btn dark" data-mockgo="mockexam" style="margin-bottom:14px">← رجوع للامتحانات</button>';
    h += '<div class="hero"><div><h1>نتيجة امتحان ' + esc(shortName(sid)) + '</h1>' +
      '<p>' + (run.auto ? "الوقت خلص والورقة اتسلّمت لوحدها." : "الورقة اتسلّمت.") +
      ' الزمن المستغرق ' + fmtClock(used) + ' من ' + arD(run.minutes) + ' دقيقة.</p>' +
      (sc.pending ? '<p style="margin-top:8px">المقالي محتاج تقييمك: النموذج تحت كل سؤال، وقيّم نفسك بالروبرك — الدرجة بتتحدّث فورًا.</p>' : '') +
      '</div><div class="hero-side"><span class="num" id="mock-score">' + num(sc.score) + '</span>' +
      '<span class="lbl" id="mock-score-lbl">من ' + arD(sc.total) + ' (' + arD(sc.pct) + '%)</span></div></div>';

    h += '<div class="grid three" style="margin-top:14px">' +
      '<div class="card"><div class="stat"><span class="v">' + arD(sc.autoOk) + ' من ' + arD(sc.autoTotal) + '</span><span class="k">آلي: اختيار وصح/خطأ</span></div></div>' +
      (sc.selfTotal ? '<div class="card"><div class="stat"><span class="v">' + num(sc.selfMarks) + ' من ' + arD(sc.selfTotal * MARKS.essay) + '</span><span class="k">مقالي (تقييمك)</span></div></div>' : '') +
      '<div class="card"><div class="stat"><span class="v">' + arD(sc.lessons.length) + '</span><span class="k">درس في الورقة</span></div></div></div>';

    var weak = sc.lessons.slice(0, 3);
    h += '<h2 class="section">أضعف ٣ دروس</h2><div class="card">';
    if (!weak.length) h += '<div class="hint">مفيش دروس متطابقة مع فهرس الكتاب في الورقة دي.</div>';
    weak.forEach(function (w, i) {
      h += '<div class="lesson"><span>' + arD(i + 1) + '. ' + esc(w.title) + '</span>' +
        '<span class="pg">' + arD(w.pct) + '٪ · ' + num(w.marks) + ' من ' + arD(w.total) + '</span></div>';
    });
    h += '</div>';

    h += '<h2 class="section">نسبة كل درس</h2><div class="card"><table class="tbl">' +
      '<thead><tr><th>الدرس</th><th>أسئلة</th><th>صح</th><th>درجة</th><th>نسبة</th></tr></thead><tbody>';
    sc.lessons.forEach(function (l) {
      h += '<tr><td>' + esc(l.title) + '</td><td>' + arD(l.n) + '</td><td>' + arD(l.ok) + '</td>' +
        '<td>' + num(l.marks) + ' من ' + arD(l.total) + '</td><td>' + arD(l.pct) + '٪</td></tr>';
    });
    h += '</tbody></table></div>';

    var essays = sc.rows.filter(function (r) { return r.kind === "essay"; });
    if (essays.length) {
      h += '<h2 class="section">المقالي — النموذج والتقييم</h2>';
      essays.forEach(function (r) {
        var it = r.it, code = r.code, mark = run.marks[code], rub = it.rubric || [];
        h += '<div class="card mk-essay"><div class="mk-qhead"><span class="mk-n">✎</span>' +
          '<div class="mk-qtext">' + esc(stemOf(it)) + '</div>' +
          '<span class="mk-page">' + esc(it.page || "") + '</span></div>';
        h += '<div class="card tight mk-ans"><div class="hint" style="margin:0 0 6px">إجابتك</div>' +
          '<div class="mk-pre">' + (String(run.answers[code] || "").trim() ? esc(run.answers[code]) : '<span class="hint">فاضية</span>') + '</div></div>';
        h += '<div class="card tight mk-model"><div class="hint" style="margin:0 0 6px">الإجابة النموذجية</div>' +
          '<div class="mk-pre">' + esc(it.model || "") + '</div>' +
          '<p class="hint" style="margin:8px 0 0">' + esc((it.source || quizOf(sid).source || "") + (it.page ? " — " + it.page : "")) + '</p></div>';
        h += '<div class="card tight" style="margin-top:8px"><strong>قيّم نفسك:</strong>';
        if (rub.length) {
          rub.forEach(function (p, ri) {
            var on = run.rub[code] && run.rub[code][ri];
            h += '<label class="mk-rubrow"><input type="checkbox" data-mockrub="' + code + ':' + ri + '"' + (on ? " checked" : "") + '>' +
              '<span style="flex:1">' + esc(p.point) + '</span><span class="badge muted">' + arD(p.mark) + '</span></label>';
          });
          h += '<p class="hint" style="margin:10px 0 0">درجة السؤال من ' + arD(MARKS.essay) + '، والروبرك بيوزّعها بنسبة نقاطه.</p>';
        } else {
          h += '<div class="mk-selfrow">';
          for (var m = 0; m <= MARKS.essay; m++) {
            h += '<button class="ghost-btn dark' + (mark === m ? ' sel' : '') + '" data-mockself="' + code + '" data-val="' + m + '">' + arD(m) + '</button>';
          }
          h += '</div><p class="hint" style="margin:8px 0 0">مفيش روبرك منشور للسؤال ده، فالتقدير منك مباشرة.</p>';
        }
        h += '<p style="margin:10px 0 0"><strong>درجة السؤال: ' + (mark == null ? "لسه" : num(mark)) + ' من ' + arD(MARKS.essay) + '</strong></p></div>';
        h += '</div>';
      });
    }

    h += '<h2 class="section">التفصيل</h2><div class="card">';
    sc.rows.forEach(function (r) {
      var okTxt = r.kind === "essay" ? (r.mark == null ? "•" : (r.mark >= MARKS.essay / 2 ? "✔" : "✘")) : (r.ok ? "✔" : "✘");
      h += '<div class="lesson"><span>' + okTxt + ' ' + esc(stemOf(r.it).slice(0, 80)) + '</span>' +
        '<span class="pg">' + esc(r.it.page || "") + ' · ' + num(r.mark) + ' من ' + arD(r.total) + '</span></div>';
    });
    h += '</div>';

    h += '<div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap">' +
      '<button class="primary-btn" data-mockstart="' + sid + '">امتحان تاني</button>' +
      '<button class="ghost-btn dark" data-mockgo="log">افتح السجل</button>' +
      '<button class="ghost-btn dark" data-mockgo="mockexam">كل الامتحانات</button></div>';

    view.innerHTML = h;
  }

  /* ---------- التقييم الذاتي ---------- */
  function setSelfMark(code, val) {
    var run = cur.run; if (!run) return;
    run.marks[code] = val;
    saveDraft(run);
    syncAttempt(run);
    logRunIfNeeded(run);
    viewResult(run.sid);
  }
  function toggleRub(code, ri) {
    var run = cur.run; if (!run) return;
    var it = itemOf(run.sid, code), rub = (it && it.rubric) || [];
    run.rub[code] = run.rub[code] || {};
    run.rub[code][ri] = !run.rub[code][ri];
    var got = 0, all = 0;
    rub.forEach(function (p, i) { all += p.mark; if (run.rub[code][i]) got += p.mark; });
    run.marks[code] = all ? Math.round(MARKS.essay * (got / all) * 2) / 2 : 0;
    saveDraft(run);
    syncAttempt(run);
    logRunIfNeeded(run);
    viewResult(run.sid);
  }
  function syncAttempt(run) {
    var a = store.attempts[run.sid];
    if (!a || !a.last) return;
    var sc = grade(run);
    a.last.score = sc.score;
    a.last.pending = sc.pending;
    saveStore();
  }
  function logRunIfNeeded(run) {
    var pendingLeft = run.queue.some(function (q) { return q.kind === "essay" && typeof run.marks[q.code] !== "number"; });
    logRun(run);
    if (pendingLeft) return;
  }

  /* ---------- المسارات ---------- */
  function go(route) {
    stopTimer();
    try { history.replaceState(null, "", "#" + route); } catch (e) {}
    try { if (window.APP && window.APP.state) window.APP.state.route = route; } catch (e) {}
    /* «افتح السجل» وأي مسار برّه الامتحان بيترسم في app.js/app-ext.js */
    if (!isOurs(route) && window.APP && window.APP.render) return window.APP.render();
    renderRoute(route);
  }
  function renderRoute(route) {
    route = route || "mockexam";
    if (route === "mockexam") return viewList();
    if (route.indexOf("mockexamres:") === 0) return viewResult(route.slice(12));
    if (route.indexOf("mockexam:") === 0) return viewRun(route.slice(9));
    return viewList();
  }
  function isOurs(route) {
    return route === "mockexam" || route.indexOf("mockexam:") === 0 || route.indexOf("mockexamres:") === 0;
  }

  function startExam(sid) {
    /* جلسة تدريب مفتوحة في app.js مش هتستقبل إجابات الامتحان: نقفلها الأول زي ما الشاشة بتقفلها */
    try {
      var A = app();
      if (A.state && A.state.session && !A.state.session.done) {
        var sess = (A.state.progress.sessions || []).filter(function (x) { return x.id === A.state.session.sessionId; })[0];
        if (sess) { sess.end = new Date().toISOString(); sess.abandoned = true; }
        A.state.session = null;
      }
    } catch (e) {}
    var run = newRun(sid);
    cur.run = run;
    confirmSubmit = false;
    saveDraft(run);
    go("mockexam:" + sid);
  }

  /* ---------- الأحداث ---------- */
  function markPick(code, val) {
    Array.prototype.forEach.call(view.querySelectorAll('[data-mockpick="' + code + '"]'), function (b) {
      b.classList.toggle("sel", +b.getAttribute("data-val") === val);
    });
  }
  function markTF(code, it, val) {
    var ti = trueIndex(it), fi = falseIndex(it);
    Array.prototype.forEach.call(view.querySelectorAll('[data-mocktf="' + code + '"]'), function (b) {
      var v = +b.getAttribute("data-val");
      b.classList.toggle("on-ok", v === val && v === ti);
      b.classList.toggle("on-bad", v === val && v === fi);
    });
  }
  function onClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var nav = t.closest("[data-ext-route]");
    if (nav && nav.getAttribute("data-ext-route") === "mockexam") {
      e.preventDefault(); e.stopPropagation();
      return go("mockexam");
    }
    var s = t.closest("[data-mockstart]");
    if (s) { e.preventDefault(); return startExam(s.getAttribute("data-mockstart")); }
    var r = t.closest("[data-mockres]");
    if (r) { e.preventDefault(); return go("mockexamres:" + r.getAttribute("data-mockres")); }
    var g = t.closest("[data-mockgo]");
    if (g) { e.preventDefault(); return go(g.getAttribute("data-mockgo")); }
    var p = t.closest("[data-mockpick]");
    if (p) {
      e.preventDefault();
      var run = cur.run; if (!run || run.submitted) return;
      var code = p.getAttribute("data-mockpick"), val = +p.getAttribute("data-val");
      run.answers[code] = val;
      saveDraft(run);
      markPick(code, val);
      refreshCount();
      return;
    }
    var tf = t.closest("[data-mocktf]");
    if (tf) {
      e.preventDefault();
      var r2 = cur.run; if (!r2 || r2.submitted) return;
      var c2 = tf.getAttribute("data-mocktf"), v2 = +tf.getAttribute("data-val");
      r2.answers[c2] = v2;
      saveDraft(r2);
      markTF(c2, itemOf(r2.sid, c2), v2);
      refreshCount();
      return;
    }
    var sb = t.closest("[data-mocksubmit]");
    if (sb) {
      e.preventDefault();
      var r3 = cur.run; if (!r3) return;
      if (answeredOf(r3) < r3.queue.length && !confirmSubmit) { confirmSubmit = true; return viewRun(r3.sid); }
      return submitRun(r3, false);
    }
    var sv = t.closest("[data-mocksave]");
    if (sv) { e.preventDefault(); if (cur.run) saveDraft(cur.run); return go("mockexam"); }
    var rb = t.closest("[data-mockrub]");
    if (rb) {
      e.preventDefault();
      var parts = rb.getAttribute("data-mockrub").split(":");
      return toggleRub(parts[0], +parts[1]);
    }
    var sf = t.closest("[data-mockself]");
    if (sf) { e.preventDefault(); return setSelfMark(sf.getAttribute("data-mockself"), +sf.getAttribute("data-val")); }
  }
  function onInput(e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    var code = t.getAttribute("data-mockessay");
    if (code == null) return;
    var run = cur.run; if (!run || run.submitted) return;
    run.answers[code] = t.value;
    saveDraft(run);
    refreshCount();
  }

  /* ---------- الشريط الجانبي ---------- */
  function ensureNav() {
    var nav = document.getElementById("nav");
    if (!nav || nav.querySelector('[data-ext-route="mockexam"]')) return;
    var b = document.createElement("button");
    b.className = "nav-item";
    b.setAttribute("data-ext-route", "mockexam");
    b.innerHTML = '<span class="ic">◎</span> امتحان المحاكاة';
    var papers = nav.querySelector('[data-ext-route="papers"]');
    var quizBtn = nav.querySelector('[data-route="quizzes"]');
    var after = papers || quizBtn;
    if (after && after.nextSibling) nav.insertBefore(b, after.nextSibling);
    else if (after) nav.appendChild(b);
    else nav.insertBefore(b, nav.firstChild);
    /* الزر بيتولد بعد ربط app.js، فبنشيل أي مستمع قديم بنسخة نضيفة */
    var c = b.cloneNode(true);
    b.parentNode.replaceChild(c, b);
  }

  function hashRoute() {
    var h = "";
    try { h = decodeURIComponent((location.hash || "").slice(1)); } catch (e) { h = (location.hash || "").slice(1); }
    return h;
  }
  function boot() {
    loadStore();
    ensureNav();
    document.addEventListener("click", onClick, false);
    document.addEventListener("input", onInput, false);
    window.addEventListener("hashchange", function () {
      var h = hashRoute();
      if (isOurs(h)) renderRoute(h);
    });
    var h = hashRoute();
    if (isOurs(h)) renderRoute(h);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  /* الواجهة العامة: الشاشات، والمسارات، ومفتاح اختبار المؤقّت */
  window.AZHAR_MOCK = {
    go: go, plan: planFor, pools: pools, lessons: lessonsOf, grade: grade,
    lessonOf: lessonOfCode,
    state: function () { return cur.run; },
    /* اختبار المؤقّت الحقيقي من غير انتظار ٩٠ دقيقة: بيقصّر الورقة الجارية بس */
    _testSetLimit: function (sec) {
      if (!cur.run || cur.run.submitted) return null;
      cur.run.limitSec = sec;
      cur.run.startedAt = Date.now();
      viewRun(cur.run.sid);
      return cur.run.limitSec;
    }
  };
})();
