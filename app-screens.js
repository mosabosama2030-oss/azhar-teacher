/* شاشتان مستقلتان: نماذج الامتحانات الرسمية، وجدول تغطية المنهج.
   مش بتعدّل app.js: بترسموا جوه #view وبيمسكوا مساراتهم بنفسهم،
   والملف ده بيتحمّل بعد app.js فبياخد الأزرار بتاعته من غير ما حد يزاحمه.
   أوفلاين بالكامل: مفيش أي طلب شبكة، وكل الأرقام بتتحسب من البيانات المحمّلة. */
(function () {
  "use strict";

  var AR = "٠١٢٣٤٥٦٧٨٩";
  var KEY = "azhar-papers-v1";
  var view = document.getElementById("view");

  /* ---------- أدوات صغيرة ---------- */
  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c];
    });
  }
  function toAscii(s) { return String(s == null ? "" : s).replace(/[٠-٩]/g, function (d) { return String(AR.indexOf(d)); }); }
  function arD(n) { return String(n).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }
  function pad2(n) { return n < 10 ? "0" + n : "" + n; }
  var LETTERS = ["أ", "ب", "جـ", "د", "هـ"];

  /* «ص ٧» / «ص ٢٢–٢٣» / «ص ٥٨، ٦٠» / «نموذج الاختبار ص ٢١٠، الإجابة ص ٢١٢» → أرقام صفحات */
  function pagesOf(str) {
    var s = toAscii(str).replace(/[–—−]/g, "-");
    var out = {}, list = [], m;
    var re = /(\d+)\s*-\s*(\d+)|(\d+)/g;
    while ((m = re.exec(s))) {
      if (m[1] && m[2]) {
        var a = +m[1], b = +m[2], t;
        if (b < a) { t = a; a = b; b = t; }
        if (b - a <= 12) { for (var p = a; p <= b; p++) out[p] = 1; }
        else { out[a] = 1; out[b] = 1; }
      } else out[+m[3]] = 1;
    }
    Object.keys(out).forEach(function (k) { list.push(+k); });
    return list.sort(function (x, y) { return x - y; });
  }

  /* أرقام الصفحات لازم تتعزل LTR، وإلا المدى «١٠–١٧» بيتقلب في العرض العربي */
  /* أرقام الصفحات بتتعرض زي ما هي: في النص العربي بداية المدى بتقع على اليمين،
     وده اللي بيتوقعه القارئ (٥–١٢ معناها من ٥ لـ١٢). */
  function ltrNums(s) { return esc(s); }

  /* [99,100,101,167] → «٩٩–١٠١، ١٦٧» */
  function ranges(nums) {
    if (!nums.length) return "—";
    var out = [], start = nums[0], prev = nums[0];
    for (var i = 1; i < nums.length; i++) {
      if (nums[i] === prev + 1) { prev = nums[i]; continue; }
      out.push(start === prev ? arD(start) : arD(start) + "–" + arD(prev));
      start = prev = nums[i];
    }
    out.push(start === prev ? arD(start) : arD(start) + "–" + arD(prev));
    return out.join("، ");
  }

  function norm(s) {
    return toAscii(s)
      .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
      .replace(/[^\p{L}\p{N}]/gu, "")
      .toLowerCase();
  }
  function numsOf(s) {
    var m = toAscii(s).match(/\d+/g);
    return m ? m.map(function (x) { return String(+x); }) : [];
  }

  function app() { return window.APP || {}; }
  function shortName(id) { return app().shortName ? app().shortName(id) : id; }
  function trackModel() { return app().state && app().state.settings && app().state.settings.track === "model"; }

  /* ---------- التخزين: مسودات ونتايج ---------- */
  function loadStore() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var d = JSON.parse(raw);
        return { drafts: d.drafts || {}, attempts: d.attempts || {} };
      }
    } catch (e) {}
    return { drafts: {}, attempts: {} };
  }
  function saveStore(st) {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }
  var store = loadStore();

  /* ---------- قراءة النماذج ---------- */
  /* أوراق العلوم: data-science-papers.js بيجي بشكله هو (أقسام فيها بنود على طول،
     من غير items ← parts)، فبنحوّله لشكل MODEL_PAPERS هنا بدل ما نعدّل ملف البيانات.
     الاختيار والصح/خطأ الاتنين بيتعرضوا كاختيار من متعدد لأن بند الصح/خطأ في الملف
     أصلاً فيه options = [صواب، خطأ] وanswer بالفهرس، فمفيش أي تخمين في التحويل. */
  function sciencePapers() {
    var sp = window.SCIENCE_PAPERS;
    if (!sp || !sp.papers || !sp.papers.length) return [];
    return sp.papers.map(function (p) {
      var sections = (p.sections || []).map(function (s) {
        var items = (s.items || []).map(function (it, i) {
          var part;
          if (it.options && it.options.length) {
            part = { type: "mcq", items: [{ q: it.q, options: it.options, answer: it.answer, key: it.explain || "", keyPage: it.page || "" }] };
          } else {
            part = { type: "essay", q: it.q, key: it.model || "", keyPage: it.page || "" };
          }
          return { n: i + 1, page: it.page || "", parts: [part] };
        });
        return { title: s.title || "", items: items };
      });
      return {
        id: p.id,
        label: p.label || p.id,
        paperTitleAsPrinted: p.title || "",
        stamp: "ورقة تدريب",
        pages: "",
        minutes: p.minutes || 90,
        source: p.source || sp.source || "",
        note: sp.note || "",
        sections: sections
      };
    });
  }
  function papers() {
    var p = window.MODEL_PAPERS;
    var all = (p && p.length) ? p.slice() : [];
    return all.concat(sciencePapers());
  }
  function paperById(id) {
    var all = papers();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }
  /* وحدة التصحيح: كل جزء مقالي وحدة، وكل عبارة صح/خطأ وحدة، وكل اختيار وحدة، وكل فراغ وحدة */
  function unitsOf(part) {
    if (!part) return [];
    if (part.type === "truefalse") return (part.statements || []).map(function (s, i) { return { k: "b" + i, kind: "tf", ref: s }; });
    if (part.type === "mcq") return (part.items || []).map(function (s, i) { return { k: "b" + i, kind: "mcq", ref: s }; });
    if (part.type === "fill") return (part.items || []).map(function (s, i) { return { k: "b" + i, kind: "fill", ref: s }; });
    return [{ k: "b0", kind: "essay", ref: part }];
  }
  function paperShape(p) {
    var items = 0, parts = 0, auto = 0, essay = 0;
    (p.sections || []).forEach(function (s) {
      (s.items || []).forEach(function (it) {
        items++;
        (it.parts || []).forEach(function (pt) {
          parts++;
          var u = unitsOf(pt);
          if (pt.type === "essay") essay += u.length; else auto += u.length;
        });
      });
    });
    return { items: items, parts: parts, auto: auto, essay: essay, units: auto + essay };
  }
  /* زمن الورقة: من النموذج نفسه لو مكتوب، وإلا ٩٠ دقيقة (زمن أصول الدين في الجدول المعتمد) */
  function paperMinutes(p) {
    if (p && typeof p.minutes === "number") return p.minutes;
    return 90;
  }
  function fmtClock(sec) {
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return pad2(m) + ":" + pad2(s);
  }
  function stamp(iso) {
    try {
      var d = new Date(iso);
      return d.getDate() + "/" + (d.getMonth() + 1) + " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
    } catch (e) { return ""; }
  }

  /* ---------- نماذج الامتحانات: قايمة ---------- */
  function viewPapers() {
    setChrome("papers", "نماذج الامتحانات");
    var all = papers();
    var h = '<div class="hero"><div>' +
      '<h1>نماذج الامتحانات الرسمية</h1>' +
      '<p>الورقة هنا بتتحل كلها مرة واحدة، والنتيجة بتظهر في الآخر — مش سؤال بسؤال. ' +
      'ده الفرق بين المراجعة والتدريب: في التدريب بتعرف غلطك فورًا، وفي الورقة بتعرف مستواك الحقيقي.</p>' +
      '</div><div class="hero-side"><span class="num">' + arD(all.length) + '</span><span class="lbl">نموذج رسمي</span></div></div>';

    if (!all.length) {
      h += '<div class="card empty" style="margin-top:18px"><div class="big">▥</div><div>ملف النماذج مش محمّل.</div>' +
        '<p class="hint" style="margin-top:8px">لازم <code>data-model-papers.js</code> يكون متحمّل قبل الشاشة دي.</p></div>';
      view.innerHTML = h;
      return;
    }

    h += '<div class="xp-grid">';
    all.forEach(function (p) {
      var sh = paperShape(p), at = store.attempts[p.id];
      var draft = store.drafts[p.id];
      h += '<div class="card xp-paper">' +
        '<div class="xp-paper-top"><span class="badge gold">' + esc(p.stamp || "نموذج") + '</span>' +
        '<span class="xp-pages">' + esc(p.pages || "") + '</span></div>' +
        '<h3 class="xp-title">' + esc(p.label || p.id) + '</h3>' +
        '<div class="xp-sub">' + esc(p.paperTitleAsPrinted || "") + '</div>' +
        '<div class="xp-meta">' + arD(sh.items) + ' أسئلة · ' + arD(sh.units) + ' وحدة تصحيح · ' + arD(paperMinutes(p)) + ' دقيقة</div>' +
        (at ? '<div class="xp-last">آخر نتيجة: <strong>' + arD(at.last.score) + ' من ' + arD(at.last.total) + '</strong>' +
          '<span class="xp-dim"> · ' + esc(stamp(at.last.at)) + '</span></div>' : '<div class="xp-last xp-dim">لسه ما اتحلّتش</div>') +
        '<div class="xp-actions">' +
        (draft ? '<button class="primary-btn" data-xgo="paper:' + p.id + '">كمّلي الورقة</button>' : '<button class="primary-btn" data-xgo="paper:' + p.id + '">افتحي الورقة</button>') +
        (at ? '<button class="ghost-btn dark" data-xgo="paperres:' + p.id + '">شوفي النتيجة</button>' : '') +
        '</div></div>';
    });
    h += '</div>';

    var first = all[0];
    h += '<h2 class="section">الورقة دي إيه بالظبط</h2>' +
      '<div class="card"><p class="hint" style="margin:0 0 10px">' + esc(first.source || "") + '</p>' +
      (first.note ? '<p class="hint" style="margin:0">' + esc(first.note) + '</p>' : '') +
      '<p class="source-note">الأسئلة منقولة عن النموذج المطبوع في الكتاب نفسه، وكل سؤال معاه صفحته في الكتاب. ' +
      'الإجابات النموذجية مكتوبة من نص الكتاب، والآيات مش منقولة نصًا لأنها بتتقرأ من صفحة الكتاب.</p></div>';

    view.innerHTML = h;
  }

  /* ---------- نماذج الامتحانات: الورقة نفسها ---------- */
  function blankRun(p) {
    return { paperId: p.id, startedAt: Date.now(), answers: {}, submitted: false, marks: {} };
  }
  function getRun(p) {
    var d = store.drafts[p.id];
    if (d && d.answers) return d;
    return blankRun(p);
  }
  function saveDraft(run) {
    store.drafts[run.paperId] = run;
    saveStore(store);
  }
  function answeredCount(p, run) {
    var n = 0, total = 0;
    (p.sections || []).forEach(function (s, si) {
      (s.items || []).forEach(function (it, ii) {
        (it.parts || []).forEach(function (pt, pi) {
          unitsOf(pt).forEach(function (u) {
            total++;
            var v = run.answers[keyOf(si, ii, pi, u.k)];
            if (u.kind === "tf" && typeof v === "boolean") n++;
            else if (u.kind === "mcq" && typeof v === "number") n++;
            else if (typeof v === "string" && v.trim()) n++;
          });
        });
      });
    });
    return { done: n, total: total };
  }
  function keyOf(si, ii, pi, b) { return "s" + si + ".i" + ii + ".p" + pi + "." + b; }

  function viewPaper(id) {
    var p = paperById(id);
    if (!p) return viewPapers();
    var run = getRun(p);
    cur.paper = p; cur.run = run;
    setChrome("papers", p.label || "ورقة");
    var cnt = answeredCount(p, run), mins = paperMinutes(p);

    var h = '<button class="ghost-btn dark" data-xgo="papers" style="margin-bottom:16px">← رجوع للنماذج</button>';
    h += '<div class="card xp-head"><div class="xp-paper-top"><span class="badge gold">' + esc(p.stamp || "نموذج") + '</span>' +
      '<span class="xp-pages">' + esc(p.pages || "") + '</span></div>' +
      '<h2 class="xp-h2">' + esc(p.label || "") + '</h2>' +
      '<div class="xp-sub">' + esc(p.paperTitleAsPrinted || "") + ' · ' + esc(p.printedFor || "") + '</div>' +
      '<div class="xp-timerrow"><span id="xp-clock" class="clock">—</span>' +
      '<span class="xp-dim">زمن الورقة الرسمي ' + arD(mins) + ' دقيقة · اتجاوب ' + arD(cnt.done) + ' من ' + arD(cnt.total) + '</span></div>' +
      '<div class="bar" style="margin-top:10px"><span id="xp-prog" style="width:' + (cnt.total ? Math.round(cnt.done / cnt.total * 100) : 0) + '%"></span></div>' +
      '</div>';

    h += '<div class="card tight" style="margin:14px 0 0"><p class="hint" style="margin:0">' + esc(p.source || "") + '</p>' +
      (p.note ? '<p class="hint" style="margin:8px 0 0">' + esc(p.note) + '</p>' : '') + '</div>';

    (p.sections || []).forEach(function (s, si) {
      h += '<h2 class="section">' + esc(s.title) + '</h2>';
      (s.items || []).forEach(function (it, ii) {
        h += '<div class="xp-q"><div class="xp-qhead"><div class="xp-n">' + arD(it.n || (ii + 1)) + '</div><div style="flex:1">' +
          (it.ref ? '<div class="xp-ref">' + esc(it.ref) + '</div>' : '') +
          (it.verseNote ? '<div class="xp-ref xp-dim">' + esc(it.verseNote) + '</div>' : '') +
          '</div>' + (it.page ? '<span class="xp-pages">' + ltrNums(it.page) + '</span>' : '') + '</div>';
        (it.parts || []).forEach(function (pt, pi) {
          h += '<div class="xp-part">';
          h += '<div class="xp-qtext">' + (pt.label ? '<span class="xp-lbl">' + esc(pt.label) + ')</span> ' : '') + esc(pt.q) + '</div>';
          h += partInput(pt, si, ii, pi, run);
          h += '</div>';
        });
        h += '</div>';
      });
    });

    var left = cnt.total - cnt.done;
    h += '<div class="xp-sticky">' +
      (pendingSubmit === p.id
        ? '<div class="xp-confirm"><strong>لسه ' + arD(left) + ' وحدة من غير إجابة.</strong> <span class="xp-dim">تسلّمي الورقة كده؟ اللي مش متجاوب بيتحسب غلط.</span></div>'
        : '<div class="xp-dim" id="xp-count">اتجاوب ' + arD(cnt.done) + ' من ' + arD(cnt.total) + '</div>') +
      '<div class="xp-actions"><button class="ghost-btn dark" data-xsave="1">احفظي وخارج</button>' +
      (pendingSubmit === p.id
        ? '<button class="primary-btn" data-xsubmit="' + p.id + '">أيوة، سلّمي</button>'
        : '<button class="primary-btn" data-xsubmit="' + p.id + '">سلّمي الورقة</button>') +
      '</div></div>';

    view.innerHTML = h;
    startClock(p, run);
  }

  function partInput(pt, si, ii, pi, run) {
    var h = "";
    if (pt.type === "essay") {
      var k = keyOf(si, ii, pi, "b0");
      h += '<textarea class="xp-ta" data-xans="' + k + '" placeholder="اكتبي إجابتك هنا…">' + esc(run.answers[k] || "") + '</textarea>';
      return h;
    }
    if (pt.type === "truefalse") {
      (pt.statements || []).forEach(function (st, bi) {
        var k2 = keyOf(si, ii, pi, "b" + bi), v = run.answers[k2];
        h += '<div class="xp-tfrow"><span class="xp-tftext">' + esc(st.text) + '</span>' +
          '<span class="xp-tfbtns">' +
          '<button class="xp-tfb' + (v === true ? " on" : "") + '" data-xtf="' + k2 + '" data-xval="1" aria-label="صح">√</button>' +
          '<button class="xp-tfb' + (v === false ? " on bad" : "") + '" data-xtf="' + k2 + '" data-xval="0" aria-label="خطأ">×</button>' +
          '</span></div>';
      });
      return h;
    }
    if (pt.type === "mcq") {
      (pt.items || []).forEach(function (q, bi) {
        var k3 = keyOf(si, ii, pi, "b" + bi), v = run.answers[k3];
        h += '<div class="xp-sub-q">' + arD(bi + 1) + ') ' + esc(q.q) + '</div>';
        (q.options || []).forEach(function (o, oi) {
          h += '<button class="xp-opt' + (v === oi ? " sel" : "") + '" data-xmcq="' + k3 + '" data-xval="' + oi + '">' +
            '<span class="xp-ol">' + (LETTERS[oi] || (oi + 1)) + '</span>' + esc(o) + '</button>';
        });
      });
      return h;
    }
    if (pt.type === "fill") {
      (pt.items || []).forEach(function (q, bi) {
        var k4 = keyOf(si, ii, pi, "b" + bi);
        h += '<div class="xp-fill"><span class="xp-fill-q">' + arD(bi + 1) + ') ' + esc(q.q) + '</span>' +
          '<input class="xp-in" data-xans="' + k4 + '" value="' + esc(run.answers[k4] || "") + '" placeholder="الفراغ" />' +
          (q.keyPage ? '<span class="xp-dim">' + ltrNums(q.keyPage) + '</span>' : '') + '</div>';
      });
      return h;
    }
    return h;
  }

  function startClock(p, run) {
    if (window.__xpc) { clearInterval(window.__xpc); window.__xpc = null; }
    var mins = paperMinutes(p);
    window.__xpc = setInterval(function () {
      var el = document.getElementById("xp-clock");
      if (!el) { clearInterval(window.__xpc); window.__xpc = null; return; }
      var used = (Date.now() - (run.startedAt || Date.now())) / 1000;
      var left = mins * 60 - used;
      el.className = "clock " + (left < 0 ? "over" : (left < 300 ? "warn" : ""));
      el.textContent = left < 0 ? "خلص الوقت بزيادة " + fmtClock(-left) : "الباقي " + fmtClock(left);
    }, 1000);
  }

  /* ---------- تصحيح الورقة ---------- */
  function fillMatch(ans, key) {
    var a = norm(ans), k = norm(key);
    if (!a) return false;
    if (a === k) return true;
    if (k && a.indexOf(k) >= 0) return true;
    var kn = numsOf(key), an = numsOf(ans);
    if (kn.length && kn.every(function (n) { return an.indexOf(n) >= 0; })) return true;
    return false;
  }

  /* كل وحدة: {k, kind, ok, judged:'auto'|'self'|'pending', ...} */
  function gradeRun(p, run) {
    var out = [];
    (p.sections || []).forEach(function (s, si) {
      (s.items || []).forEach(function (it, ii) {
        (it.parts || []).forEach(function (pt, pi) {
          unitsOf(pt).forEach(function (u) {
            var k = keyOf(si, ii, pi, u.k), v = run.answers[k], rec = { k: k, kind: u.kind, si: si, ii: ii, pi: pi, part: pt, unit: u };
            if (u.kind === "tf") {
              rec.judged = "auto";
              rec.ok = v === u.ref.answer;
              rec.picked = v;
              rec.correct = u.ref.answer;
              rec.key = u.ref.key;
              rec.keyPage = u.ref.keyPage;
              rec.text = u.ref.text;
            } else if (u.kind === "mcq") {
              rec.judged = "auto";
              rec.ok = v === u.ref.answer;
              rec.picked = v;
              rec.correct = u.ref.answer;
              rec.key = u.ref.key;
              rec.keyPage = u.ref.keyPage;
              rec.text = u.ref.q;
            } else if (u.kind === "fill") {
              rec.text = u.ref.q;
              rec.key = u.ref.answer;
              rec.keyPage = u.ref.keyPage;
              rec.answer = v;
              if (typeof v === "string" && v.trim() && fillMatch(v, u.ref.answer)) { rec.judged = "auto"; rec.ok = true; }
              else if (typeof v === "string" && v.trim()) { rec.judged = "self"; rec.why = "الجواب مكتوب بصيغة تانية — قارنيه بالنموذج"; }
              else { rec.judged = "auto"; rec.ok = false; }
            } else {
              rec.judged = "self";
              rec.text = pt.q;
              rec.key = pt.key;
              rec.keyPage = pt.keyPage;
              rec.answer = v;
            }
            if (rec.judged === "self") {
              var m = run.marks[k];
              rec.mark = (m === 1 || m === 0.5 || m === 0) ? m : null;
            }
            out.push(rec);
          });
        });
      });
    });
    return out;
  }

  function scoreOf(rows) {
    var auto = 0, autoTotal = 0, selfSum = 0, selfTotal = 0, pending = 0, wrong = 0;
    rows.forEach(function (r) {
      if (r.judged === "auto") { autoTotal++; if (r.ok) auto++; else wrong++; }
      else { selfTotal++; if (r.mark == null) pending++; else selfSum += r.mark; }
    });
    return {
      auto: auto, autoTotal: autoTotal, self: selfSum, selfTotal: selfTotal, pending: pending,
      wrong: wrong, score: auto + selfSum, total: autoTotal + selfTotal
    };
  }
  function niceScore(x) { return Number.isInteger(x) ? arD(x) : arD(String(x).replace(".", "٫")); }

  function viewPaperResult(id) {
    var p = paperById(id);
    if (!p) return viewPapers();
    var run = store.drafts[id] || blankRun(p);
    cur.paper = p; cur.run = run;
    setChrome("papers", "نتيجة — " + (p.label || ""));
    var rows = gradeRun(p, run), sc = scoreOf(rows);
    var pct = sc.total ? Math.round(sc.score / sc.total * 100) : 0;

    var h = '<button class="ghost-btn dark" data-xgo="papers" style="margin-bottom:16px">← رجوع للنماذج</button>';
    h += '<div class="hero"><div>' +
      '<h1>' + esc(p.label || "") + '</h1>' +
      '<p>' + esc(p.paperTitleAsPrinted || "") + ' · ' + ltrNums(p.pages || "") + '</p>' +
      '<p style="margin-top:8px" id="xp-hero-line">' + heroLine(sc) + '</p>' +
      '</div><div class="hero-side"><span class="num" id="xp-score">' + niceScore(sc.score) + '</span>' +
      '<span class="lbl" id="xp-score-lbl">من ' + arD(sc.total) + ' (' + arD(pct) + '%)</span></div></div>';

    if (sc.pending) {
      h += '<div class="card tight" style="margin-top:14px;background:#fdf6e8" id="xp-pending"><span class="hint">' +
        'فيه ' + arD(sc.pending) + ' وحدة مقالية محتاجة تصحيحك بنفسك: الإجابة النموذجية تحت كل سؤال، ' +
        'واختاري صح / نصف / خطأ عشان الدرجة تتظبط. مفيش تصحيح آلي للمقالي، ومش هنزوّرلك درجة.</span></div>';
    }

    (p.sections || []).forEach(function (s, si) {
      h += '<h2 class="section">' + esc(s.title) + '</h2>';
      (s.items || []).forEach(function (it, ii) {
        h += '<div class="xp-q"><div class="xp-qhead"><div class="xp-n">' + arD(it.n || (ii + 1)) + '</div><div style="flex:1">' +
          (it.ref ? '<div class="xp-ref">' + esc(it.ref) + '</div>' : '') + '</div>' +
          (it.page ? '<span class="xp-pages">' + ltrNums(it.page) + '</span>' : '') + '</div>';
        (it.parts || []).forEach(function (pt, pi) {
          h += '<div class="xp-part">';
          h += '<div class="xp-qtext">' + (pt.label ? '<span class="xp-lbl">' + esc(pt.label) + ')</span> ' : '') + esc(pt.q) + '</div>';
          unitsOf(pt).forEach(function (u) {
            var r = null;
            for (var i = 0; i < rows.length; i++) if (rows[i].k === keyOf(si, ii, pi, u.k)) { r = rows[i]; break; }
            if (!r) return;
            h += resultUnit(r);
          });
          h += '</div>';
        });
        h += '</div>';
      });
    });

    h += '<div class="xp-sticky"><div class="xp-dim">النتيجة بتتحفظ على الجهاز</div>' +
      '<div class="xp-actions"><button class="ghost-btn dark" data-xreset="' + p.id + '">أعيدي الورقة من الأول</button>' +
      '<button class="primary-btn" data-xgo="papers">خلصت</button></div></div>';

    view.innerHTML = h;
  }

  function heroLine(sc) {
    var out = 'الموضوعي: <strong>' + arD(sc.auto) + ' من ' + arD(sc.autoTotal) + '</strong>';
    if (sc.selfTotal) {
      out += ' · المقالي: ' + (sc.pending
        ? '<strong>' + arD(sc.pending) + '</strong> وحدة لسه محتاجة تصحيحك'
        : '<strong>' + niceScore(sc.self) + ' من ' + arD(sc.selfTotal) + '</strong>');
    }
    return out;
  }

  /* تحديث نتيجة الوحدة في مكانها — من غير ما الصفحة ترجع لأولها مع كل ضغطة */
  function refreshResultDom(rows, sc) {
    var num = document.getElementById("xp-score");
    if (num) num.textContent = niceScore(sc.score);
    var lbl = document.getElementById("xp-score-lbl");
    if (lbl) lbl.textContent = "من " + arD(sc.total) + " (" + arD(sc.total ? Math.round(sc.score / sc.total * 100) : 0) + "%)";
    var line = document.getElementById("xp-hero-line");
    if (line) line.innerHTML = heroLine(sc);
    var pend = document.getElementById("xp-pending");
    if (pend) pend.style.display = sc.pending ? "" : "none";
    rows.forEach(function (r) {
      if (r.judged !== "self") return;
      var el = document.querySelector('[data-xunit="' + r.k + '"]');
      if (!el) return;
      el.className = "xp-unit " + (r.mark == null ? "wait" : (r.mark > 0 ? "ok" : "bad"));
      Array.prototype.forEach.call(el.querySelectorAll("[data-xmark]"), function (b) {
        b.classList.toggle("on", r.mark != null && +b.getAttribute("data-xval") === r.mark);
      });
    });
  }

  function resultUnit(r) {
    var h = '<div class="xp-unit ' + (r.judged === "auto" ? (r.ok ? "ok" : "bad") : (r.mark == null ? "wait" : (r.mark > 0 ? "ok" : "bad"))) + '" data-xunit="' + r.k + '">';
    if (r.kind === "tf") {
      h += '<div class="xp-answer-line"><span class="xp-tag">' + (r.picked === true ? "√" : r.picked === false ? "×" : "—") + '</span>' +
        '<span class="xp-mine">' + esc(r.text || "") + '</span></div>';
      h += '<div class="xp-key">الصواب: <strong>' + (r.correct ? "√" : "×") + '</strong>' + (r.key ? ' — ' + esc(r.key) : '') +
        (r.keyPage ? ' <span class="xp-dim">(' + ltrNums(r.keyPage) + ')</span>' : '') + '</div>';
    } else if (r.kind === "mcq") {
      h += '<div class="xp-answer-line"><span class="xp-tag">إجابتك</span>' +
        '<span class="xp-mine">' + (r.picked == null ? '<span class="xp-dim">لم تُجب</span>' : '(' + (LETTERS[r.picked] || (r.picked + 1)) + ') ' + esc((r.unit.ref.options || [])[r.picked] || "")) + '</span></div>';
      h += '<div class="xp-key">الصواب: <strong>(' + (LETTERS[r.correct] || (r.correct + 1)) + ') ' + esc((r.unit.ref.options || [])[r.correct] || "") + '</strong>' +
        (r.key ? ' — ' + esc(r.key) : '') + (r.keyPage ? ' <span class="xp-dim">(' + ltrNums(r.keyPage) + ')</span>' : '') + '</div>';
    } else if (r.kind === "fill") {
      h += '<div class="xp-answer-line"><span class="xp-tag">إجابتك</span><span class="xp-mine">' +
        (r.answer && r.answer.trim() ? esc(r.answer) : '<span class="xp-dim">لم تُجب</span>') + '</span></div>' +
        '<div class="xp-dim" style="margin-top:6px">' + esc(r.text || "") + '</div>';
      h += '<div class="xp-key">الصواب: <strong>' + esc(r.key) + '</strong>' + (r.keyPage ? ' <span class="xp-dim">(' + ltrNums(r.keyPage) + ')</span>' : '') + '</div>';
    } else {
      h += '<div class="xp-answer-line"><span class="xp-mine">' + (r.answer && r.answer.trim() ? esc(r.answer) : '<span class="xp-dim">لم تُجب</span>') + '</span></div>';
      h += '<div class="xp-key"><strong>الإجابة النموذجية:</strong> ' + esc(r.key || "") +
        (r.keyPage ? ' <span class="xp-dim">(' + ltrNums(r.keyPage) + ')</span>' : '') + '</div>';
    }
    if (r.judged === "self") {
      h += '<div class="xp-mark"><span class="xp-dim">صحّحي بنفسك:</span>' +
        markBtn(r.k, 1, "صح", r.mark) + markBtn(r.k, 0.5, "نصف", r.mark) + markBtn(r.k, 0, "خطأ", r.mark) + '</div>';
      if (r.why) h += '<div class="xp-dim" style="margin-top:6px">' + esc(r.why) + '</div>';
    } else {
      h += '<div class="xp-verdict">' + (r.ok ? "✔ صح" : "✘ غلط") + '</div>';
    }
    return h + '</div>';
  }
  function markBtn(k, val, label, cur) {
    return '<button class="xp-mbtn' + (cur === val ? " on" : "") + '" data-xmark="' + k + '" data-xval="' + val + '">' + label + '</button>';
  }

  /* ---------- تغطية المنهج ---------- */
  function median(arr) {
    if (!arr.length) return 0;
    var a = arr.slice().sort(function (x, y) { return x - y; });
    var m = Math.floor(a.length / 2);
    return a.length % 2 ? a[m] : Math.round((a[m - 1] + a[m]) / 2);
  }

  /* لكل مادة: الأسئلة، الصفحات، والدروس.
     السؤال بيتنسب لأقرب درس بيبدأ قبله، وآخر درس بياخد مدى بطول متوسط المسافة بين الدروس.
     الأسئلة اللي بره المدى بتتعدّ لوحدها — ده بالظبط اللي بيبيّن إن الفهرس ناقص. */
  function coverageOf(sid) {
    var IT = window.ITEMS || {}, items = [];
    Object.keys(IT).forEach(function (c) {
      var it = IT[c];
      if (it.subjectId === sid && !it.dup) items.push(it);
    });
    var pageCount = {}, noPage = 0;
    var direct = {};
    items.forEach(function (it) {
      if (it.lessonId) direct[it.lessonId] = (direct[it.lessonId] || 0) + 1;
    });
    items.forEach(function (it) {
      if (it.lessonId && direct[it.lessonId]) return; /* مربوط بدرسه صراحةً (زي دروس القرآن) */
      var ps = pagesOf(it.page);
      if (!ps.length) { noPage++; return; }
      ps.forEach(function (p) { pageCount[p] = (pageCount[p] || 0) + 1; });
    });
    var pages = Object.keys(pageCount).map(Number).sort(function (a, b) { return a - b; });
    var thinPages = pages.filter(function (p) { return pageCount[p] === 1; });

    var o = (window.OUTLINE || {})[sid];
    var lessons = [];
    if (o) (o.units || []).forEach(function (u, ui) {
      (u.lessons || []).forEach(function (l, li) {
        lessons.push({ key: sid + ":" + ui + ":" + li, ui: ui, unit: u.title, title: l.title, page: (typeof l.page === "number" ? l.page : null), n: 0 });
      });
    });
    var byKey = {};
    lessons.forEach(function (l) { byKey[l.key] = l; });
    Object.keys(direct).forEach(function (k) {
      if (byKey[k]) { byKey[k].n += direct[k]; return; }
      /* معرّف درس مش موجود في الفهرس: السؤال يترجع لعدّ الصفحات بدل ما يختفي */
      items.forEach(function (it) {
        if (it.lessonId !== k) return;
        var ps = pagesOf(it.page);
        if (!ps.length) { noPage++; return; }
        ps.forEach(function (p) { pageCount[p] = (pageCount[p] || 0) + 1; });
      });
    });
    var numeric = lessons.filter(function (l) { return l.page != null; }).sort(function (a, b) { return a.page - b.page; });
    var gaps = [];
    for (var i = 1; i < numeric.length; i++) gaps.push(numeric[i].page - numeric[i - 1].page);
    var step = median(gaps) || 5;
    var outside = { before: 0, after: 0, beforePages: [], afterPages: [] };

    pages.forEach(function (p) {
      var n = pageCount[p];
      if (!numeric.length) { outside.before += n; outside.beforePages.push(p); return; }
      if (p < numeric[0].page) { outside.before += n; outside.beforePages.push(p); return; }
      var lastEnd = numeric[numeric.length - 1].page + step;
      if (p > lastEnd) { outside.after += n; outside.afterPages.push(p); return; }
      var idx = 0;
      for (var j = 0; j < numeric.length; j++) if (numeric[j].page <= p) idx = j;
      numeric[idx].n += n;
    });

    var empty = numeric.filter(function (l) { return l.n === 0; });
    var thin = numeric.filter(function (l) { return l.n > 0 && l.n < 5; });
    return {
      sid: sid, questions: items.length, noPage: noPage,
      pages: pages, pageCount: pageCount, thinPages: thinPages,
      outline: o || null, lessons: lessons, numeric: numeric, step: step,
      empty: empty, thin: thin, outside: outside
    };
  }

  function coverageAll() {
    var S = window.SUBJECTS || [], out = [];
    S.forEach(function (s) {
      if (s.optional && !trackModel()) return;
      out.push(coverageOf(s.id));
    });
    return out;
  }
  function statusOf(c) {
    if (!c.questions) return { t: "مفيش أسئلة", cls: "muted" };
    if (!c.outline) return { t: "مفيش فهرس", cls: "warn" };
    if (!c.numeric.length) return { t: "بلا صفحات", cls: "warn" };
    if (c.empty.length) return { t: arD(c.empty.length) + " درس فاضي", cls: "warn" };
    return { t: "مغطى", cls: "ok" };
  }

  function outsideCell(c) {
    var n = c.outside.before + c.outside.after;
    if (!n) return '٠';
    var pct = c.questions ? Math.round(n / c.questions * 100) : 0;
    var loud = pct >= 25 ? ' style="color:#9a5a13;font-weight:700"' : '';
    return '<span' + loud + '>' + arD(n) + '</span> <span class="xp-dim">(' + arD(pct) + '٪)</span>';
  }

  function viewCoverage() {
    setChrome("coverage", "تغطية المنهج");
    var all = coverageAll(), totalQ = 0, totalEmpty = 0, gaps = 0, withBank = 0;
    all.forEach(function (c) {
      totalQ += c.questions;
      totalEmpty += c.empty.length;
      if (c.questions) withBank++;
      if (c.questions && (!c.numeric.length || c.empty.length || c.outside.before || c.outside.after)) gaps++;
    });

    var h = '<div class="hero"><div>' +
      '<h1>المنهج اتغطى؟</h1>' +
      '<p>كل رقم هنا محسوب من بنك الأسئلة نفسه: عدد الأسئلة، الصفحات اللي فيها أسئلة، والدروس اللي لسه من غير ولا سؤال. ' +
      'دي الإجابة الصريحة على «خلصنا الكتاب ولا لأ» بدل ما تكون مكتوبة في ملف ومحدش شافها.</p>' +
      '</div><div class="hero-side"><span class="num">' + arD(totalQ) + '</span><span class="lbl">سؤال موثق</span></div></div>';

    h += '<div class="grid three" style="margin-top:16px">' +
      '<div class="card"><div class="stat"><span class="v">' + arD(withBank) + ' / ' + arD(all.length) + '</span><span class="k">مادة فيها أسئلة</span></div></div>' +
      '<div class="card"><div class="stat"><span class="v">' + arD(totalEmpty) + '</span><span class="k">درس من غير ولا سؤال</span></div></div>' +
      '<div class="card"><div class="stat"><span class="v">' + arD(gaps) + '</span><span class="k">مادة فيها فجوة (دروس فاضية أو أسئلة بره الفهرس)</span></div></div>' +
      '</div>';

    h += '<h2 class="section">مادة مادة</h2><div class="card" style="padding:8px 6px"><div class="xp-tblwrap"><table class="tbl">' +
      '<thead><tr><th>المادة</th><th>أسئلة</th><th>دروس فيها أسئلة</th><th>دروس فاضية</th><th>دروس ضعيفة</th><th>أسئلة بره الفهرس</th><th>صفحات فيها أسئلة</th><th>التغطية</th><th>الحالة</th></tr></thead><tbody>';
    all.forEach(function (c) {
      var st = statusOf(c), covered = c.numeric.filter(function (l) { return l.n > 0; }).length;
      var pct = c.numeric.length ? Math.round(covered / c.numeric.length * 100) : 0;
      h += '<tr class="xp-row" data-xgo="coverage:' + c.sid + '">' +
        '<td><strong>' + esc(shortName(c.sid)) + '</strong></td>' +
        '<td>' + arD(c.questions) + '</td>' +
        '<td>' + (c.numeric.length ? arD(covered) + ' / ' + arD(c.numeric.length) : '<span class="xp-dim">—</span>') + '</td>' +
        '<td>' + (c.numeric.length ? (c.empty.length ? '<strong style="color:#9a5a13">' + arD(c.empty.length) + '</strong>' : '٠') : '<span class="xp-dim">—</span>') + '</td>' +
        '<td>' + (c.numeric.length ? (c.thin.length ? arD(c.thin.length) : '٠') : '<span class="xp-dim">—</span>') + '</td>' +
        '<td>' + outsideCell(c) + '</td>' +
        '<td>' + arD(c.pages.length) + '</td>' +
        '<td style="min-width:120px">' + (c.numeric.length ? '<div class="bar"><span style="width:' + pct + '%"></span></div>' : '<span class="xp-dim">—</span>') + '</td>' +
        '<td><span class="badge ' + st.cls + '">' + esc(st.t) + '</span></td></tr>';
    });
    h += '</tbody></table></div></div>';

    h += '<div class="card" style="margin-top:16px"><p class="hint" style="margin:0 0 8px"><strong>إزاي بنحسب:</strong> ' +
      'السؤال بيتنسب لأقرب درس بيبدأ قبل صفحته في فهرس الكتاب. الأسئلة اللي في صفحات بره الدروس المستخرجة بتتعدّ لوحدها ' +
      'وبتظهر في عمود «أسئلة بره الفهرس» وفي تفاصيل المادة — عشان الفرق بين «الدرس مغطى» و«الدرس مش موجود في الفهرس» يبان. ' +
      'عمود الحالة بيتكلم عن الدروس المستخرجة بس؛ لو فيه أسئلة بره الفهرس، النسبة جنبها بتقول حجمها.</p>' +
      '<p class="hint" style="margin:0">المواد اللي فهرسها بالوحدات بس من غير أرقام صفحات (زي الإنجليزي) مبنحسبلهاش دروس، ' +
      'وبنقول كده صريح بدل ما نطلع رقم غلط. «الدرس الضعيف» هو اللي فيه أقل من ٥ أسئلة.</p></div>';

    view.innerHTML = h;
  }

  function viewCoverageSubject(sid) {
    var c = coverageOf(sid), s = (app().subj ? app().subj(sid) : null) || { name: shortName(sid) };
    setChrome("coverage", "تغطية — " + s.name);
    var st = statusOf(c);
    var maxN = 1;
    c.numeric.forEach(function (l) { if (l.n > maxN) maxN = l.n; });

    var h = '<button class="ghost-btn dark" data-xgo="coverage" style="margin-bottom:16px">← رجوع للجدول</button>';
    h += '<div class="card"><h2 style="margin:0 0 6px;font-size:20px">' + esc(s.name) + ' <span class="badge ' + st.cls + '">' + esc(st.t) + '</span></h2>' +
      '<p class="hint" style="margin:0">' + arD(c.questions) + ' سؤالًا · ' + arD(c.pages.length) + ' صفحة فيها أسئلة' +
      (c.numeric.length ? ' · ' + arD(c.numeric.length) + ' درس في الفهرس' + (c.empty.length ? '، منهم ' + arD(c.empty.length) + ' من غير ولا سؤال' : '، وكلهم فيهم أسئلة') : '') +
      (c.noPage ? ' · ' + arD(c.noPage) + ' سؤال من غير رقم صفحة' : '') + '</p>';

    if (s.books && s.books.length) {
      h += '<div class="hint" style="margin-top:10px">المرجع: ';
      s.books.forEach(function (b, i) { h += (i ? ' · ' : '') + '<a href="' + esc(b.url) + '" target="_blank" rel="noopener">' + esc(b.title) + '</a>'; });
      h += '</div>';
    }
    if (sid === "osoul1" || sid === "osoul2") {
      h += '<button class="ghost-btn dark" data-xgo="papers" style="margin-top:12px">نماذج الامتحانات الرسمية — أصول الدين</button>';
    }
    h += '</div>';

    if (!c.numeric.length) {
      h += '<div class="card tight" style="margin-top:14px;background:#fdf6e8" id="xp-pending"><span class="hint">' +
        'فهرس المادة دي مش بأرقام صفحات (وحدات بس)، فمش ممكن ننسب سؤال لدرس. الصفحات اللي فيها أسئلة معروضة تحت، ' +
        'والتغطية على مستوى الدرس مش مقاسة هنا — وده مكتوب صريح بدل ما يطلع رقم وهمي.</span></div>';
    }

    if (c.outside.before || c.outside.after) {
      h += '<div class="card tight" style="margin-top:14px"><strong>أسئلة بره نطاق الدروس المستخرجة</strong>' +
        (c.outside.before ? '<div class="hint" style="margin:6px 0 0">قبل أول درس (' + arD(c.outside.before) + ' سؤالًا): صفحات ' + ranges(c.outside.beforePages) + '</div>' : '') +
        (c.outside.after ? '<div class="hint" style="margin:6px 0 0">بعد آخر درس (' + arD(c.outside.after) + ' سؤالًا): صفحات ' + ranges(c.outside.afterPages) + '</div>' : '') +
        '<div class="hint" style="margin:8px 0 0">معناها إن فيه جزء من الكتاب ليه أسئلة بس مش داخل في الفهرس المستخرج — إما وحدة فهرسها لسه ما اتستخرجش، أو صفحات مراجعة ونماذج في آخر الكتاب.</div></div>';
    }

    if (c.pages.length) {
      h += '<div class="card tight" style="margin-top:14px"><strong>الصفحات اللي فيها أسئلة</strong>' +
        '<div class="hint" style="margin:6px 0 0">' + ranges(c.pages) + '</div>' +
        (c.thinPages.length ? '<div class="hint" style="margin:6px 0 0">صفحات فيها سؤال واحد بس (' + arD(c.thinPages.length) + '): ' + ranges(c.thinPages) + '</div>' : '') +
        '</div>';
    }

    if (c.numeric.length) {
      var byUnit = {};
      c.numeric.forEach(function (l) { byUnit[l.ui] = byUnit[l.ui] || { title: l.unit, lessons: [] }; byUnit[l.ui].lessons.push(l); });
      h += '<h2 class="section">درس درس</h2>';
      Object.keys(byUnit).forEach(function (ui) {
        var u = byUnit[ui], un = u.lessons.reduce(function (n, l) { return n + l.n; }, 0);
        h += '<div class="unit open"><div class="unit-head"><strong>' + esc(u.title) + '</strong>' +
          '<span class="badge muted">' + arD(un) + ' سؤالًا</span></div><div class="unit-body">';
        u.lessons.forEach(function (l) {
          var pct = Math.round(l.n / maxN * 100);
          var b = l.n === 0 ? '<span class="badge muted">مفيش أسئلة</span>'
            : (l.n < 5 ? '<span class="badge warn">ضعيف</span>' : '<span class="badge ok">كويس</span>');
          h += '<div class="xp-lesson"><div class="xp-lesson-main"><span>' + esc(l.title) + '</span>' +
            '<span class="xp-dim">ص ' + arD(l.page) + ' · ' + arD(l.n) + ' سؤال</span></div>' +
            '<div class="xp-lesson-bar"><div class="bar"><span style="width:' + pct + '%"></span></div>' + b + '</div></div>';
        });
        h += '</div></div>';
      });
    }

    view.innerHTML = h;
  }

  /* ---------- المسارات والحالة ---------- */
  var cur = { paper: null, run: null };
  var pendingSubmit = null;

  function setChrome(navKey, title) {
    var t = document.getElementById("page-title");
    if (t) t.textContent = title;
    Array.prototype.forEach.call(document.querySelectorAll(".nav-item"), function (b) {
      var r = b.getAttribute("data-ext-route") || b.getAttribute("data-route");
      b.classList.toggle("is-active", r === navKey);
    });
  }
  function go(route) {
    if (window.__xpc) { clearInterval(window.__xpc); window.__xpc = null; }
    pendingSubmit = null;
    try { history.replaceState(null, "", "#" + route); } catch (e) {}
    /* المسار بيُكتب في حالة التطبيق كمان: أي render بعد كده لازم يعرف إن الشاشة دي بتاعتنا */
    try { if (window.APP && window.APP.state) window.APP.state.route = route; } catch (e) {}
    renderRoute(route);
  }
  function renderRoute(route) {
    route = route || "papers";
    if (route === "papers") return viewPapers();
    if (route.indexOf("paperres:") === 0) return viewPaperResult(route.slice(9));
    if (route.indexOf("paper:") === 0) return viewPaper(route.slice(6));
    if (route === "coverage") return viewCoverage();
    if (route.indexOf("coverage:") === 0) return viewCoverageSubject(route.slice(9));
    return viewPapers();
  }
  function isOurs(route) {
    return route === "papers" || route === "coverage" ||
      route.indexOf("paper:") === 0 || route.indexOf("paperres:") === 0 || route.indexOf("coverage:") === 0;
  }

  function refreshCounters() {
    if (!cur.paper || !cur.run) return;
    var c = answeredCount(cur.paper, cur.run);
    var el = document.getElementById("xp-count");
    if (el) el.textContent = "اتجاوب " + arD(c.done) + " من " + arD(c.total);
    var pr = document.getElementById("xp-prog");
    if (pr) pr.style.width = (c.total ? Math.round(c.done / c.total * 100) : 0) + "%";
    var dr = document.querySelector(".xp-timerrow .xp-dim");
    if (dr) dr.textContent = "زمن الورقة الرسمي " + arD(paperMinutes(cur.paper)) + " دقيقة · اتجاوب " + arD(c.done) + " من " + arD(c.total);
  }
  function setAnswer(k, v) {
    if (!cur.run) return;
    cur.run.answers[k] = v;
    saveDraft(cur.run);
    refreshCounters();
  }

  function submitPaper(id) {
    var p = paperById(id);
    if (!p) return go("papers");
    var run = getRun(p);
    cur.paper = p; cur.run = run;
    var c = answeredCount(p, run);
    if (c.done < c.total && pendingSubmit !== id) {
      pendingSubmit = id;
      return viewPaper(id);
    }
    run.submitted = true;
    run.endedAt = Date.now();
    saveDraft(run);
    var rows = gradeRun(p, run), sc = scoreOf(rows);
    var a = store.attempts[p.id] || { runs: 0 };
    a.runs = (a.runs || 0) + 1;
    a.last = { score: sc.score, total: sc.total, auto: sc.auto, autoTotal: sc.autoTotal, pending: sc.pending, at: new Date().toISOString(), secs: Math.round((run.endedAt - run.startedAt) / 1000) };
    if (!a.best || sc.score > a.best.score) a.best = a.last;
    store.attempts[p.id] = a;
    saveStore(store);
    go("paperres:" + id);
  }

  function setMark(k, v) {
    var p = cur.paper;
    if (!p) return;
    var run = store.drafts[p.id];
    if (!run) return;
    run.marks = run.marks || {};
    run.marks[k] = (run.marks[k] === v) ? null : v;
    saveDraft(run);
    var rows = gradeRun(p, run), sc = scoreOf(rows);
    var a = store.attempts[p.id];
    if (a && a.last) { a.last.score = sc.score; a.last.pending = sc.pending; a.last.auto = sc.auto; saveStore(store); }
    refreshResultDom(rows, sc);
  }

  /* ---------- الأحداث ---------- */
  function onClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var nav = t.closest("[data-ext-route]");
    if (nav) { e.preventDefault(); e.stopPropagation(); return go(nav.getAttribute("data-ext-route")); }
    var g = t.closest("[data-xgo]");
    if (g) { e.preventDefault(); return go(g.getAttribute("data-xgo")); }
    var tf = t.closest("[data-xtf]");
    if (tf) {
      e.preventDefault();
      var k = tf.getAttribute("data-xtf"), v = tf.getAttribute("data-xval") === "1";
      setAnswer(k, v);
      var row = tf.parentNode;
      Array.prototype.forEach.call(row.querySelectorAll("[data-xtf]"), function (b) {
        var on = (b.getAttribute("data-xval") === "1") === v;
        b.classList.toggle("on", on);
        b.classList.toggle("bad", on && !v);
      });
      return;
    }
    var mc = t.closest("[data-xmcq]");
    if (mc) {
      e.preventDefault();
      var k2 = mc.getAttribute("data-xmcq"), v2 = +mc.getAttribute("data-xval");
      setAnswer(k2, v2);
      Array.prototype.forEach.call(mc.parentNode.querySelectorAll("[data-xmcq]"), function (b) {
        b.classList.toggle("sel", b === mc);
      });
      return;
    }
    var mk = t.closest("[data-xmark]");
    if (mk) { e.preventDefault(); return setMark(mk.getAttribute("data-xmark"), +mk.getAttribute("data-xval")); }
    var sb = t.closest("[data-xsubmit]");
    if (sb) { e.preventDefault(); return submitPaper(sb.getAttribute("data-xsubmit")); }
    var sv = t.closest("[data-xsave]");
    if (sv) { e.preventDefault(); if (cur.run) saveDraft(cur.run); return go("papers"); }
    var rs = t.closest("[data-xreset]");
    if (rs) {
      e.preventDefault();
      var id = rs.getAttribute("data-xreset");
      delete store.drafts[id];
      saveStore(store);
      return go("paper:" + id);
    }
  }
  function onInput(e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    var k = t.getAttribute("data-xans");
    if (k == null) return;
    setAnswer(k, t.value);
  }

  /* ---------- الشريط الجانبي ---------- */
  function ensureNav() {
    var nav = document.getElementById("nav");
    if (!nav) return;
    if (!nav.querySelector('[data-ext-route="papers"]')) {
      var a = document.createElement("button");
      a.className = "nav-item";
      a.setAttribute("data-ext-route", "papers");
      a.innerHTML = '<span class="ic">▥</span> نماذج الامتحانات';
      var b = document.createElement("button");
      b.className = "nav-item";
      b.setAttribute("data-ext-route", "coverage");
      b.innerHTML = '<span class="ic">▨</span> تغطية المنهج';
      var quizBtn = nav.querySelector('[data-route="quizzes"]');
      var after = quizBtn ? quizBtn.nextSibling : null;
      nav.insertBefore(a, after);
      nav.insertBefore(b, a.nextSibling);
    }
    /* أزرار القايمة دي بتتولد قبل ما app.js يربط مستمعاته أو بعده — نشيل مستمع التطبيق بأي حال */
    Array.prototype.forEach.call(nav.querySelectorAll("[data-ext-route]"), function (el) {
      var c = el.cloneNode(true);
      el.parentNode.replaceChild(c, el);
    });
  }

  function hashRoute() {
    var h = "";
    try { h = decodeURIComponent((location.hash || "").slice(1)); } catch (e) { h = (location.hash || "").slice(1); }
    return h;
  }
  function boot() {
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

  window.AZHAR_SCREENS = { go: go, coverage: coverageOf, papers: papers };
})();

/* ستايل الشاشتين — بنفس هوية التطبيق (أخضر/ذهبي/ورقي)، وبيتبع الثيم الحالي عبر المتغيرات. */
(function () {
  var css = [
    ".xp-grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));margin-top:18px}",
    ".xp-paper{display:flex;flex-direction:column;gap:5px;border-inline-start:4px solid var(--gold)}",
    ".xp-paper-top{display:flex;justify-content:space-between;align-items:center;gap:8px}",
    ".xp-pages{font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums;white-space:nowrap}",
    ".xp-title{margin:2px 0 0;font-size:17px;line-height:1.4}",
    ".xp-sub{font-size:13px;color:var(--muted)}",
    ".xp-meta{font-size:12.5px;color:var(--muted);margin-top:6px}",
    ".xp-last{font-size:13px;margin-top:8px}",
    ".xp-dim{color:var(--muted);font-size:12.5px}",
    ".xp-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}",
    ".xp-head{background:linear-gradient(135deg,#ffffff,#fbf8f1)}",
    ".xp-h2{margin:6px 0 4px;font-size:21px}",
    ".xp-timerrow{display:flex;gap:16px;align-items:baseline;flex-wrap:wrap;margin-top:12px}",
    ".xp-q{border:1px solid var(--line);border-radius:16px;padding:16px 18px;margin-bottom:12px;background:var(--paper)}",
    ".xp-qhead{display:flex;gap:10px;align-items:flex-start;justify-content:space-between;margin-bottom:4px}",
    ".xp-n{width:28px;height:28px;flex:0 0 auto;border-radius:9px;background:rgba(200,165,60,.16);color:#8a6d12;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px}",
    ".xp-ref{font-size:12.5px;color:var(--muted);line-height:1.7}",
    ".xp-part{margin:14px 0 4px;padding-inline-start:38px}",
    ".xp-lbl{font-weight:700;color:var(--emerald);margin-inline-end:4px}",
    ".xp-qtext{font-size:15px;line-height:1.85;margin-bottom:10px}",
    ".xp-ta{width:100%;min-height:80px;border:1px solid var(--line);border-radius:12px;padding:12px 14px;font-family:inherit;font-size:14.5px;background:#fcfbf7;resize:vertical;line-height:1.8;color:var(--ink)}",
    ".xp-ta:focus{outline:none;border-color:var(--gold);box-shadow:0 0 0 3px rgba(200,165,60,.15)}",
    ".xp-tfrow{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px dashed var(--line)}",
    ".xp-tfrow:last-child{border-bottom:0}",
    ".xp-tftext{font-size:14.5px;line-height:1.75}",
    ".xp-tfbtns{display:flex;gap:6px;flex:0 0 auto}",
    ".xp-tfb{width:40px;height:36px;border-radius:10px;border:1px solid var(--line);background:#fcfbf7;font-family:inherit;font-size:16px;cursor:pointer;color:var(--muted);transition:.15s}",
    ".xp-tfb:hover{border-color:var(--gold)}",
    ".xp-tfb.on{background:#eef7f2;border-color:var(--ok);color:var(--ok);font-weight:700}",
    ".xp-tfb.on.bad{background:#fdf0ea;border-color:var(--danger);color:var(--danger)}",
    ".xp-sub-q{font-size:14.5px;line-height:1.8;margin:12px 0 8px}",
    ".xp-opt{display:block;width:100%;text-align:right;background:#fcfbf7;border:1px solid var(--line);border-radius:11px;padding:11px 14px;margin-bottom:7px;font-family:inherit;font-size:14px;color:var(--ink);cursor:pointer;transition:.15s}",
    ".xp-opt:hover{border-color:var(--gold);background:#fdf9ee}",
    ".xp-ol{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:7px;background:#f0ece0;color:#7a6a3c;font-size:12px;margin-inline-end:9px;font-weight:700}",
    ".xp-opt.sel .xp-ol{background:var(--emerald-3);color:#fff}",
    ".xp-opt.sel{border-color:var(--emerald-3);background:#eef7f2;box-shadow:inset 3px 0 0 var(--emerald-3)}",
    ".xp-fill{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 0;border-bottom:1px dashed var(--line)}",
    ".xp-fill:last-child{border-bottom:0}",
    ".xp-fill-q{flex:1 1 320px;font-size:14.5px;line-height:1.8}",
    ".xp-in{width:150px;border:1px solid var(--line);border-radius:10px;padding:9px 12px;font-family:inherit;font-size:14px;background:#fcfbf7;color:var(--ink)}",
    ".xp-in:focus{outline:none;border-color:var(--gold);box-shadow:0 0 0 3px rgba(200,165,60,.15)}",
    ".xp-confirm{font-size:13.5px;line-height:1.7}",
    ".xp-sticky{position:sticky;bottom:0;z-index:6;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin-top:22px;padding:14px 18px;background:#ffffff;border:1px solid var(--line);border-radius:16px;box-shadow:0 -10px 30px rgba(12,58,45,.10),var(--shadow-sm)}",
    ".xp-unit{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:8px 0;background:#fcfbf7}",
    ".xp-unit.ok{border-color:#cfe7db;background:#f6fbf8}",
    ".xp-unit.bad{border-color:#f0d6cc;background:#fdf6f2}",
    ".xp-unit.wait{border-color:#f0e3c2;background:#fdfaf0}",
    ".xp-answer-line{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.8}",
    ".xp-tag{flex:0 0 auto;min-width:34px;text-align:center;background:#fff;border:1px solid var(--line);border-radius:8px;padding:1px 8px;font-size:12.5px;color:var(--muted)}",
    ".xp-mine{white-space:pre-wrap}",
    ".xp-key{margin-top:8px;font-size:13.5px;line-height:1.85;color:#2c4a3d;background:rgba(12,58,45,.045);border-radius:10px;padding:10px 12px}",
    ".xp-mark{display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap}",
    ".xp-mbtn{border:1px solid var(--line);background:#fff;border-radius:9px;padding:7px 14px;font-family:inherit;font-size:13px;cursor:pointer;color:var(--muted)}",
    ".xp-mbtn:hover{border-color:var(--gold)}",
    ".xp-mbtn.on{background:var(--emerald);border-color:var(--emerald);color:#fff}",
    ".xp-verdict{font-size:13px;margin-top:8px;color:var(--muted)}",
    ".xp-tblwrap{overflow-x:auto}",
    ".tbl .xp-row{cursor:pointer}",
    ".tbl .xp-row:hover td{background:#fbf8f1}",
    ".xp-lesson{padding:10px 0;border-bottom:1px dashed var(--line)}",
    ".xp-lesson:last-child{border-bottom:0}",
    ".xp-lesson-main{display:flex;justify-content:space-between;gap:12px;align-items:baseline;font-size:13.5px}",
    ".xp-lesson-bar{display:flex;align-items:center;gap:10px;margin-top:7px}",
    ".xp-lesson-bar .bar{flex:1}"
  ].join("\n");
  function inject() {
    if (document.getElementById("xp-css")) return;
    var s = document.createElement("style");
    s.id = "xp-css";
    s.textContent = css;
    document.head.appendChild(s);
  }
  if (document.head) inject();
  else document.addEventListener("DOMContentLoaded", inject);
})();
