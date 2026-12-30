/* بحث عربي متسامح — يدور في كل محتوى التطبيق: الدروس، بنك الأسئلة، خلاصة الفيديوهات،
   والكتب الخارجية لما يكون ملفها موجودًا. كل حاجة محلية وأوفلاين.
   التطبيع: أ إ آ ٱ→ا، ى→ي، ة→ه، ؤ→و، ئ→ي، وحذف التشكيل والتطويل، وحذف «ال» عند المقارنة.
   التسامح: مسافة تحرير ١ للكلمات ٤+ و٢ للكلمات ٧+، مع مطابقة البادئة.
   الترتيب: مطابقة تامة ← بادئة ← تقريبية. */
(function () {
  var TASHKEEL = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;

  function norm(s) {
    s = String(s == null ? "" : s);
    s = s.replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627"); // أ إ آ ٱ → ا
    s = s.replace(/\u0649/g, "\u064A");                      // ى → ي
    s = s.replace(/\u0629/g, "\u0647");                      // ة → ه
    s = s.replace(/\u0624/g, "\u0648");                      // ؤ → و
    s = s.replace(/\u0626/g, "\u064A");                      // ئ → ي
    s = s.replace(TASHKEEL, "").replace(/\u0640/g, "");      // تشكيل + تطويل
    s = s.replace(/[^\u0600-\u06FF0-9A-Za-z\s]/g, " ");
    return s.replace(/\s+/g, " ").trim().toLowerCase();
  }
  function stripAl(w) { return w.length > 3 && w.indexOf("ال") === 0 ? w.slice(2) : w; }
  function tokens(s) { return norm(s).split(" ").filter(Boolean).map(stripAl); }

  /* مسافة تحرير محدودة: بترجع -1 لو تعدّت الحد */
  function edit(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return -1;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur[0] = i;
      var best = cur[0];
      for (j = 1; j <= b.length; j++) {
        var cost = a[i - 1] === b[j - 1] ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (cur[j] < best) best = cur[j];
      }
      if (best > max) return -1;
      prev = cur.slice();
    }
    return prev[b.length] <= max ? prev[b.length] : -1;
  }
  function allowed(w) { return w.length >= 7 ? 2 : (w.length >= 4 ? 1 : 0); }

  /* ---------- بناء الفهرس ---------- */
  var IDX = null;
  function buildIndex() {
    if (IDX) return IDX;
    var docs = [];
    function add(d) { if (d && d.text && d.text.trim()) docs.push(d); }

    var L = window.LESSONS || {};
    Object.keys(L).forEach(function (k) {
      var it = L[k] || {};
      var body = [it.title || ""].concat(it.summary || []).join(". ");
      add({ kind: "درس", subjectId: k.split(":")[0], ref: k, title: it.title || k,
            source: it.source || "", page: it.pages || "", text: body });
    });

    var Q = window.QUIZZES || {};
    Object.keys(Q).forEach(function (sid) {
      (Q[sid].questions || []).forEach(function (q, i) {
        add({ kind: "سؤال", subjectId: sid, ref: "q:" + sid + ":" + (i + 1),
              title: (q.q || "").slice(0, 90), source: q.source || (Q[sid].source || ""),
              page: q.page || "", text: [q.q || "", (q.options || []).join(" | "), q.explain || ""].join(". ") });
      });
    });

    var V = (window.VIDEOS && window.VIDEOS.items) || [];
    V.forEach(function (v) {
      add({ kind: "فيديو", subjectId: v.subjectId, ref: v.id, title: v.title || v.series || "",
            source: (v.teacher || "") + (v.channel ? " · " + v.channel : ""),
            page: v.minute ? ("الدقيقة " + v.minute) : "",
            text: [v.summary || "", (v.points || []).join(". "), (v.predicted || []).join(". ")].join(". "),
            url: v.url || "" });
    });

    var E = window.EXTERNAL && window.EXTERNAL.items;
    if (Array.isArray(E)) {
      E.forEach(function (e) {
        add({ kind: "كتاب خارجي", subjectId: e.subjectId, ref: e.id,
              title: e.book || "", source: e.publisher || "", page: e.pages || "",
              text: [e.book || "", e.publisher || "", e.note || ""].join(". "), url: e.sourceUrl || "" });
      });
    }
    var X = window.EXTERNAL_BOOKS && window.EXTERNAL_BOOKS.items; /* ملف المستخدم المحلي */
    if (Array.isArray(X)) {
      X.forEach(function (e, i) {
        add({ kind: "كتاب خارجي", subjectId: e.subjectId, ref: "x:" + (e.id || i),
              title: e.book || "", source: e.publisher || "", page: e.page || "",
              text: [e.question || "", (e.options || []).join(" | "), e.explain || ""].join(". ") });
      });
    }

    docs.forEach(function (d) {
      d.tokens = tokens(d.text + " " + d.title);
      d.tokenSet = {};
      d.tokens.forEach(function (t) { d.tokenSet[t] = 1; });
    });
    IDX = docs;
    return docs;
  }

  function sentencesOf(d) {
    return String(d.text).split(/(?<=[.؟!])\s+|\n+/).filter(function (s) { return s.trim().length > 8; });
  }

  function scoreDoc(d, qTokens) {
    var exact = 0, prefix = 0, fuzzy = 0, best = 0;
    qTokens.forEach(function (qt) {
      if (d.tokenSet[qt]) { exact++; best = Math.max(best, 3); return; }
      var hitP = false, hitF = false;
      for (var i = 0; i < d.tokens.length; i++) {
        var t = d.tokens[i];
        if (t.length >= 3 && t.indexOf(qt) === 0) hitP = true;
        else if (allowed(qt) && t.charAt(0) === qt.charAt(0) && edit(qt, t, allowed(qt)) >= 0) hitF = true;
        if (hitP && hitF) break;
      }
      if (hitP) { prefix++; best = Math.max(best, 2); }
      else if (hitF) { fuzzy++; best = Math.max(best, 1); }
    });
    if (!best) return null;
    var score = exact * 100 + prefix * 30 + fuzzy * 8 - Math.min(20, Math.floor(d.text.length / 400));
    return { score: score, tier: best, exact: exact, prefix: prefix, fuzzy: fuzzy };
  }

  function snippet(d, qTokens) {
    var parts = sentencesOf(d);
    var best = null, bestScore = -1;
    parts.forEach(function (s) {
      var st = tokens(s), sc = 0;
      qTokens.forEach(function (qt) {
        if (st.indexOf(qt) >= 0) sc += 3;
        else if (st.some(function (t) { return t.indexOf(qt) === 0; })) sc += 2;
        else if (allowed(qt) && st.some(function (t) { return t.charAt(0) === qt.charAt(0) && edit(qt, t, allowed(qt)) >= 0; })) sc += 1;
      });
      if (sc > bestScore) { bestScore = sc; best = s; }
    });
    var s = (best || String(d.text).slice(0, 220)).trim();
    if (s.length > 240) s = s.slice(0, 240) + "…";
    return s;
  }

  /* تمييز الكلمة بمقارنة الشكل المطبَّع، فالتمييز بيمسك «المنادى» لما تكتب «المنادي» */
  function highlight(text, qTokens) {
    return String(text).split(/(\s+)/).map(function (w) {
      if (!w.trim()) return w;
      var nw = stripAl(norm(w));
      var hit = qTokens.some(function (qt) {
        if (nw === qt || (nw.length >= 3 && nw.indexOf(qt) === 0)) return true;
        return allowed(qt) && nw.charAt(0) === qt.charAt(0) && edit(qt, nw, allowed(qt)) >= 0;
      });
      return hit ? "<mark>" + esc(w) + "</mark>" : esc(w);
    }).join("");
  }

  function search(query, opts) {
    opts = opts || {};
    var qTokens = tokens(query);
    if (!qTokens.length) return { query: query, hits: [], note: "اكتب كلمة." };
    var docs = buildIndex();
    var hits = [];
    docs.forEach(function (d) {
      if (opts.subjectId && d.subjectId !== opts.subjectId) return;
      if (opts.kind && d.kind !== opts.kind) return;
      var sc = scoreDoc(d, qTokens);
      if (!sc) return;
      hits.push({ doc: d, score: sc.score, tier: sc.tier, snippet: snippet(d, qTokens) });
    });
    hits.sort(function (a, b) {
      if (b.tier !== a.tier) return b.tier - a.tier;
      return b.score - a.score;
    });
    return { query: query, tokens: qTokens, hits: hits.slice(0, 60), total: hits.length, corpus: docs.length };
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function renderResults(res) {
    if (!res.hits.length) {
      return '<p class="hint" style="margin:0">مفيش نتيجة لـ«' + esc(res.query) + '». جرّبي كلمة أقصر أو اسم الدرس.</p>';
    }
    var h = '<p class="hint" style="margin:0 0 10px">' + res.hits.length + " نتيجة من " + res.corpus + " عنصر في المحتوى.</p>";
    res.hits.forEach(function (hit) {
      var d = hit.doc;
      h += '<div class="lesson" style="display:block;padding:10px 0;border-bottom:1px solid rgba(0,0,0,.06)">' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:4px">' +
        '<span class="badge muted">' + esc(d.kind) + "</span>" +
        (d.page ? '<span class="badge">' + esc(d.page) + "</span>" : "") +
        (hit.tier === 1 ? '<span class="badge warn">تقريبي</span>' : "") + "</div>" +
        '<strong style="font-size:15px">' + esc(d.title) + "</strong>" +
        '<div style="margin-top:4px;line-height:1.9">' + highlight(hit.snippet, res.tokens) + "</div>" +
        '<div class="hint" style="margin-top:4px">المصدر: ' + esc(d.source || "—") + "</div>" +
        "</div>";
    });
    return h;
  }

  /* ---------- واجهة البحث: مربع في الشريط + شاشة نتائج ---------- */
  function uiEsc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c];
    });
  }
  /* الشاشة مسار في التطبيق: أي إعادة رسم بتعيد رسمها بدل ما ترجع للرئيسية */
  function show() {
    var A = window.APP || {};
    var query = (A.state && A.state.searchQuery) || "";
    var res = search(query);
    var h = '<div class="card tight" style="margin-bottom:16px"><p class="hint" style="margin:0">بحث في كل المحتوى: الدروس، بنك الأسئلة، الفيديوهات، والكتب الخارجية. النتيجة بتوديك على مكان الحاجة.</p></div>';
    if (res.note) {
      h += '<div class="card"><p style="margin:0">' + uiEsc(res.note) + '</p></div>';
    } else if (!res.hits.length) {
      h += '<div class="card"><p style="margin:0">مفيش نتيجة لـ«' + uiEsc(query) + '». جرّبي كلمة أقصر أو اسم الدرس.</p></div>';
    } else {
      h += '<p class="hint" style="margin:0 0 10px">' + res.hits.length + ' نتيجة من ' + res.total + ' مطابقة، في ' + res.corpus + ' عنصر من المحتوى.</p>';
      res.hits.forEach(function (hit) {
        var d = hit.doc;
        var btn = "";
        if (d.kind === "درس") btn = '<button class="ghost-btn dark" data-lesson="' + uiEsc(d.ref) + '">افتح الدرس</button>';
        else if (d.kind === "سؤال") btn = '<button class="ghost-btn dark" data-quiz="' + uiEsc(d.subjectId) + '">افتح اختبار المادة</button>';
        else if (d.kind === "فيديو") btn = '<button class="ghost-btn dark" data-route-go="videos">شاشة الفيديوهات</button>';
        else btn = '<button class="ghost-btn dark" data-route-go="external">الكتب الخارجية</button>';
        h += '<div class="card" style="margin-bottom:10px">' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:6px">' +
          '<span class="badge muted">' + uiEsc(d.kind) + '</span>' +
          (d.page ? '<span class="badge">' + uiEsc(d.page) + '</span>' : '') +
          (hit.tier === 1 ? '<span class="badge warn">تقريبي</span>' : '') +
          '</div>' +
          '<strong style="font-size:15px;display:block;margin-bottom:6px">' + uiEsc(d.title) + '</strong>' +
          '<div style="line-height:1.9">' + highlight(hit.snippet, res.tokens) + '</div>' +
          (d.source ? '<div class="hint" style="margin:8px 0 0">' + uiEsc(d.source) + '</div>' : '') +
          '<div style="margin-top:10px">' + btn + '</div></div>';
      });
    }
    var title = document.getElementById("page-title");
    if (title) title.textContent = "البحث";
    var view = document.getElementById("view");
    if (view) { view.innerHTML = h; if (A.bind) A.bind(); }
  }
  function openResults(query) {
    var A = window.APP || {};
    if (!A.state) return show();
    A.state.searchQuery = query;
    A.state.route = "search";
    if (A.render) A.render(); else show();
  }
  function mountSearch() {
    var bar = document.querySelector(".topbar-actions");
    if (!bar || document.getElementById("search-box")) return;
    var wrap = document.createElement("div");
    wrap.style.cssText = "display:flex;align-items:center;gap:6px";
    wrap.innerHTML = '<input id="search-box" type="search" placeholder="ابحث في المحتوى…" aria-label="بحث" style="width:180px;padding:6px 12px;border-radius:999px;border:1px solid rgba(0,0,0,.18);font-family:inherit;font-size:13px;background:rgba(255,255,255,.9);color:inherit">' +
      '<button id="search-go" class="icon-btn" title="بحث" aria-label="بحث">🔍</button>';
    bar.insertBefore(wrap, bar.firstChild);
    var input = wrap.querySelector("#search-box");
    var run = function () {
      var q = (input.value || "").trim();
      if (!q) { input.focus(); return; }
      openResults(q);
    };
    wrap.querySelector("#search-go").addEventListener("click", run);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); run(); } });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountSearch);
  else mountSearch();
  window.AZHAR_SEARCH_UI = { open: openResults, show: show, mount: mountSearch };

  window.AZHAR_SEARCH = { search: search, render: renderResults, norm: norm, tokens: tokens, build: buildIndex };
})();
