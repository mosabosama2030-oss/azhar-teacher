/* =============================================================================
   معلمة الأزهر — سجل الثيمات، شاشة الترحيب، لمسات الحركة
   ملف مستقل تمامًا: لا يقرأ ولا يغيّر منطق التطبيق ولا بياناته.
   العقد مع التطبيق:
     • التطبيق يكتب  document.documentElement.dataset.theme = <id>
       ويحفظ الاختيار في state.settings.theme (نفس مفتاح التخزين الحالي).
     • أي id غير معروف = «الكلاسيكي»، فالواجهة لا تُرسم بلا ثيم أبدًا.
     • الصوت: playSound("greeting") إن وُجد؛ وإلا يشغّل الملف بنفسه مرة واحدة.
     • الاسم: CONFIG.studentName فقط. لا اسم مكتوب هنا.
   ============================================================================= */
(function () {
  "use strict";

  var STORE_KEY = "azhar-teacher-v1";
  var FALLBACK = "classic";
  /* مفيش ملف assets/greeting.mp3 في الحزمة: الترحيب هو مقاطع g1..g4 المدمجة. */
  var GREETING_SRC = "";

  /* ---------- سجل الثيمات ---------- */
  var THEMES = [
    { id: "classic",  label: "الكلاسيكي", hint: "أخضر غامق وذهبي — الهوية الأصلية",
      dots: ["#0c3a2d", "#c8a53c", "#f7f4ec"], illus: "classic" },
    { id: "rose",     label: "الوردي",    hint: "ورد مشرق ودافئ",
      dots: ["#C2185B", "#E8A33D", "#FDF2F6"], illus: "rose" },
    { id: "blush",    label: "الخدّي",    hint: "مرجاني مشرق وحيوي",
      dots: ["#CF3A26", "#E9A13B", "#FFF3F0"], illus: "blush" },
    { id: "lavender", label: "اللافندر",  hint: "بنفسجي مشرق وهادئ",
      dots: ["#7C4DFF", "#C08B57", "#F7F4FF"], illus: "lavender" },
    { id: "mint",     label: "النعناعي",  hint: "فيروزي منعش",
      dots: ["#008E7C", "#E8A33D", "#F0FCF9"], illus: "mint" },
    { id: "peach",    label: "الخوخي",    hint: "مشمشي دافئ",
      dots: ["#C25509", "#D9756F", "#FFF6EE"], illus: "peach" },
    { id: "sky",      label: "السماوي",   hint: "سما وغيوم فاتحة",
      dots: ["#0369A1", "#E9A13B", "#F3F9FE"], illus: "classic" },
    { id: "win10",    label: "ويندوز ١٠", hint: "شكل برنامج ويندوز الأصلي",
      dots: ["#0078D7", "#767676", "#F3F3F3"], illus: "win10" },
    { id: "night",    label: "الليلي",    hint: "غامق مريح للعين",
      dots: ["#7FB2FF", "#F0B45A", "#161A22"], illus: "classic" },
    { id: "contrast", label: "تباين عالٍ", hint: "أسود على أبيض لأقصى وضوح",
      dots: ["#0033A0", "#000000", "#FFFFFF"], illus: "classic" },
    { id: "win7",     label: "ويندوز ٧",  hint: "زجاج Aero ولمعة الكلاسيك",
      dots: ["#1F5C99", "#8FC4EA", "#F4FAFE"], illus: "win10" }
  ];

  function byId(id) { for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i]; return null; }
  function valid(id) { return !!byId(id); }

  function storedTheme() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return null;
      var d = JSON.parse(raw);
      var t = d && d.settings && d.settings.theme;
      return valid(t) ? t : null;
    } catch (e) { return null; }
  }
  function current() {
    var t = document.documentElement.getAttribute("data-theme");
    return valid(t) ? t : (storedTheme() || FALLBACK);
  }
  function apply(id) {
    var t = valid(id) ? id : FALLBACK;
    document.documentElement.setAttribute("data-theme", t);
    return t;
  }
  apply(storedTheme() || document.documentElement.getAttribute("data-theme") || FALLBACK);

  function studentName() {
    var n = window.CONFIG && window.CONFIG.studentName;
    return typeof n === "string" && n.trim() ? n.trim() : "";
  }
  function reduceMotion() {
    try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
  }

  /* ---------- منتقي الثيمات (يُركَّب من جدول الإعدادات) ---------- */
  function pickerHtml() {
    var cur = current(), h = '<div class="azh-picker" data-theme-picker>';
    THEMES.forEach(function (t) {
      h += '<button type="button" class="azh-sw" data-theme-pick="' + t.id + '" aria-pressed="' + (t.id === cur ? "true" : "false") + '">' +
        '<span class="azh-dots">' +
          '<span class="azh-dot wide" style="background:' + t.dots[0] + '"></span>' +
          '<span class="azh-dot" style="background:' + t.dots[1] + '"></span>' +
          '<span class="azh-dot" style="background:' + t.dots[2] + '"></span>' +
        '</span>' +
        '<span class="azh-sw-name">' + t.label + '</span>' +
        '<span class="azh-sw-hint">' + t.hint + '</span>' +
      '</button>';
    });
    return h + '</div>';
  }
  function pickerBind(root, onChange) {
    if (!root) return;
    var sws = root.querySelectorAll("[data-theme-pick]");
    Array.prototype.forEach.call(sws, function (el) {
      el.addEventListener("click", function () {
        var id = el.getAttribute("data-theme-pick");
        apply(id);
        Array.prototype.forEach.call(sws, function (o) { o.setAttribute("aria-pressed", o === el ? "true" : "false"); });
        if (typeof onChange === "function") onChange(id);
      });
    });
  }

  /* ---------- الصوت ---------- */
  function playGreeting() {
    try {
      if (typeof window.playSound === "function") {
        if (window.playSound("greeting") !== false) return;
      }
    } catch (e) {}
    /* احتياطي: مقطع الترحيب المدمج حسب الوقت، وبس لو ملف خارجي متحدد فعلًا */
    if (!GREETING_SRC) return;
    try {
      var a = new Audio(GREETING_SRC);
      a.volume = audioLevel("greeting") * 0.85;
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  /* ---------- شاشة الترحيب ---------- */
  var ORNAMENT =
    '<svg class="azh-orn" viewBox="0 0 460 54" aria-hidden="true">' +
      '<path class="azh-orn-line" pathLength="1" d="M6 34 C 92 14, 170 12, 230 27 C 290 42, 368 40, 454 22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path class="azh-orn-leaf" d="M14 31 C 24 22, 36 22, 44 30 C 34 39, 22 39, 14 31 Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<path class="azh-orn-leaf" d="M446 25 C 436 16, 424 16, 416 24 C 426 33, 438 33, 446 25 Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<g class="azh-orn-bloom" fill="none" stroke="currentColor" stroke-width="1.4">' +
        '<circle cx="230" cy="19" r="3.2"/><circle cx="230" cy="35" r="3.2"/>' +
        '<circle cx="222" cy="27" r="3.2"/><circle cx="238" cy="27" r="3.2"/>' +
        '<circle cx="230" cy="27" r="1.5"/>' +
      '</g>' +
      '<circle class="azh-orn-dot" cx="150" cy="19" r="1.7" fill="currentColor"/>' +
      '<circle class="azh-orn-dot" cx="112" cy="22" r="1.4" fill="currentColor"/>' +
      '<circle class="azh-orn-dot" cx="310" cy="37" r="1.7" fill="currentColor"/>' +
      '<circle class="azh-orn-dot" cx="348" cy="36" r="1.4" fill="currentColor"/>' +
    '</svg>';

  function showSplash() {
    if (document.querySelector(".azh-splash")) return;
    var name = studentName();
    var reduce = reduceMotion();
    var el = document.createElement("div");
    el.className = "azh-splash" + (reduce ? " is-reduced" : "");
    el.setAttribute("role", "presentation");
    var scene = "";
    try { if (window.AZHAR_ART && window.AZHAR_ART.splash) scene = window.AZHAR_ART.splash(); } catch (e) {}
    el.innerHTML =
      '<div class="azh-splash-glow"></div>' +
      scene +
      '<div class="azh-splash-inner">' +
        '<div class="azh-splash-eyebrow">معلمة الأزهر</div>' +
        '<h1 class="azh-splash-name">' + greet() + '</h1>' +
        '<p class="azh-splash-sub">' + ((window.CONFIG && CONFIG.grade) || "الصف الثالث الإعدادي") +
          ' · ' + ((window.CONFIG && CONFIG.term) || "الفصل الدراسي الأول") + '</p>' +
        '<div class="azh-splash-orn">' + ORNAMENT + '</div>' +
        '<p class="azh-splash-note">يلا نبدأ</p>' +
      '</div>';
    document.body.appendChild(el);

    /* أقصر من ٣ ثواني: المشهد المتحرك يوصل قبل ما الشاشة تخرج */
    var hold = reduce ? 900 : 2350, fade = reduce ? 0 : 380;
    setTimeout(function () {
      var h = new Date().getHours();
      var gid = (h >= 5 && h < 11) ? "g1" : (h >= 11 && h < 16) ? "g2" : (h >= 16 && h < 21) ? "g3" : "g4";
      var nm = document.querySelector(".azh-splash-name");
      if (!sayWith(gid, nm, "azh-mo-title", { force: true })) playGreeting();
    }, 260);
    function out() {
      if (el.dataset.out) return;
      el.dataset.out = "1";
      el.classList.add("is-out");
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, fade + 60);
    }
    setTimeout(out, hold);
    el.addEventListener("click", out);
    document.addEventListener("keydown", function once(e) {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") { out(); document.removeEventListener("keydown", once); }
    });
  }

  /* ---------- عدّاد الأرقام: الأرقام تطلع لآخرها بدل ما تنطّ ---------- */
  function countUp(el) {
    var raw = (el.textContent || "").trim();
    if (!/^\d+$/.test(raw)) return;
    var target = parseInt(raw, 10);
    if (!target || target > 999) return;
    el.setAttribute("data-azh-counted", "1");
    var dur = 720, t0 = 0;
    function frame(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * e));
      if (p < 1) requestAnimationFrame(frame); else el.textContent = raw;
    }
    requestAnimationFrame(frame);
  }
  function runCountUps(root) {
    if (reduceMotion()) return;
    Array.prototype.forEach.call(root.querySelectorAll(".hero-side .num, .stat .v"), function (el) {
      if (el.getAttribute("data-azh-counted")) return;
      countUp(el);
    });
  }

  /* ---------- لحظة الاحتفال عند نتيجة عالية ---------- */
  function celebrate(score, total) {
    if (document.querySelector("[data-azh-celebrate]")) return;
    var name = studentName();
    var el = document.createElement("div");
    el.className = "azh-celebrate";
    el.setAttribute("data-azh-celebrate", "1");
    var petals = "";
    for (var i = 0; i < 14; i++) {
      var a = (360 / 14) * i + (i % 3) * 7;
      petals += '<span class="azh-petal" style="--a:' + a + 'deg;--d:' + (0.06 * (i % 5)) + 's"></span>';
    }
    el.innerHTML =
      '<div class="azh-celebrate-petals">' + petals + '</div>' +
      '<div class="azh-celebrate-card">' +
        '<div class="azh-celebrate-orn"></div>' +
        '<div class="azh-celebrate-title">' + (name ? "أحسنتِ يا " + name : "أحسنتِ") + '</div>' +
        '<div class="azh-celebrate-score">' + score + ' <span>من</span> ' + total + '</div>' +
        '<div class="azh-celebrate-sub">شغل يستاهل. كمّلي كده.</div>' +
      '</div>';
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add("is-out"); }, 2600);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 3200);
    el.addEventListener("click", function () {
      el.classList.add("is-out");
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 420);
    });
  }


  /* ---------- لوحة البلاطات (شاشة الرئيسية) ---------- */
  var TILE_COLORS = ["#0B5CAD","#00695F","#0B6A0B","#6B4BA1","#A33B0A","#9C2A8F","#3A6B04","#7A5606",
                     "#004C86","#026B6E","#075207","#513A7E","#8A3A08","#8C2E31"];

  function isoToday() {
    var c = (window.CONFIG || {});
    var d = new Date();
    var p = function (n) { return (n < 10 ? "0" : "") + n; };
    var t = d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
    if (c.termStart && t < c.termStart) return c.termStart;
    if (c.lastExam && t > c.lastExam) return c.lastExam;
    return t;
  }
  function daysBetween(a, b) {
    var A = a.split("-").map(Number), B = b.split("-").map(Number);
    return Math.round((Date.UTC(B[0], B[1] - 1, B[2]) - Date.UTC(A[0], A[1] - 1, A[2])) / 86400000);
  }
  var AR_D = ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
  var AR_M = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  function fmtDay(iso) {
    var x = iso.split("-").map(Number), d = new Date(x[0], x[1] - 1, x[2]);
    return AR_D[d.getDay()] + " " + d.getDate() + " " + AR_M[d.getMonth()];
  }
  function readProgress() {
    try { var d = JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); return d || {}; } catch (e) { return {}; }
  }
  function subjectStats(id, log) {
    var n = 0, ok = 0;
    for (var i = 0; i < log.length; i++) if (log[i] && log[i].subjectId === id) { n++; if (log[i].correct) ok++; }
    return { n: n, acc: n ? Math.round(ok / n * 100) : null };
  }

  function tilesHtml() {
    var subs = window.SUBJECTS || [], exams = window.EXAMS || [];
    if (!subs.length) return "";
    var prog = readProgress(), log = prog.log || [];
    var today = isoToday();
    var nextBySub = {};
    exams.forEach(function (e) {
      if (!e || !e.subjectId) return;
      if (e.date < today) return;
      if (!nextBySub[e.subjectId] || e.date < nextBySub[e.subjectId].date) nextBySub[e.subjectId] = e;
    });
    var rows = subs.map(function (s) {
      var st = subjectStats(s.id, log);
      var ex = nextBySub[s.id];
      var days = ex ? daysBetween(today, ex.date) : null;
      return { s: s, st: st, ex: ex, days: days };
    });
    /* البلاطة الكبيرة: أقرب امتحان، وبعدها الأقل تدريبًا */
    var behind = rows.slice().sort(function (a, b) {
      var da = a.days == null ? 999 : a.days, db = b.days == null ? 999 : b.days;
      if (da !== db) return da - db;
      return a.st.n - b.st.n;
    })[0];

    var totalQ = log.length, rightQ = log.filter(function (r) { return r && r.correct; }).length;
    var firstEx = exams.filter(function (e) { return e.date >= today; })[0];
    var h = '<section class="azh-board-head">' +
      '<div class="azh-board-title">المواد</div>' +
      '<div class="azh-board-stats">' +
        (firstEx ? '<span class="azh-chipstat">باقي <strong>' + daysBetween(today, firstEx.date) + '</strong> يوم على أول امتحان</span>' : '') +
        '<span class="azh-chipstat">أسئلة محلولة <strong>' + totalQ + '</strong></span>' +
        '<span class="azh-chipstat">دقة <strong>' + (totalQ ? Math.round(rightQ / totalQ * 100) : 0) + '%</strong></span>' +
      '</div></section>';

    h += '<div class="azh-tiles">';
    rows.forEach(function (r, i) {
      var big = behind && r.s.id === behind.s.id;
      var col = (window.AZHAR_ART && window.AZHAR_ART.tileColor)
        ? window.AZHAR_ART.tileColor(i) : TILE_COLORS[i % TILE_COLORS.length];
      var art = "";
      try { if (window.AZHAR_ART && window.AZHAR_ART.tile) art = '<span class="azart-tile-art azart" aria-hidden="true">' + window.AZHAR_ART.tile(r.s.id) + '</span>'; } catch (e) {}
      var daysTxt = r.days == null ? "بعد الامتحانات" : (r.days === 0 ? "النهارده" : "باقي " + r.days + " يوم");
      var accTxt = r.st.acc == null ? "لسه ما بدأتش" : r.st.acc + "%";
      var label = r.s.name + " — " + daysTxt + (r.st.n ? " — " + r.st.n + " سؤال" : "");
      h += '<button type="button" class="azh-tile' + (big ? " is-big" : "") + '" data-tile="' + r.s.id + '"' +
           ' style="--tile:' + col + ';--i:' + (i % 7) + '" aria-label="' + label + '">' +
        '<span class="azh-tile-face azh-tile-a">' +
          art +
          '<span class="azh-tile-ic">' + (r.s.icon || "◆") + '</span>' +
          (big
            ? '<span class="azh-tile-bignum">' + (r.days == null ? "—" : r.days) + '</span>' +
              '<span class="azh-tile-biglabel">' + (r.days == null ? "بعد الامتحانات" : "يوم على الامتحان") + '</span>'
            : '') +
          '<span class="azh-tile-name">' + r.s.name + '</span>' +
          '<span class="azh-tile-meta">' + (big ? (r.st.n ? r.st.n + " سؤال" : "لسه ما بدأتش") : daysTxt + (r.st.n ? " · " + r.st.n + " سؤال" : "")) + '</span>' +
          (r.st.n ? '<span class="azh-tile-meter"><i style="width:' + (r.st.acc || 0) + '%"></i></span>' : '') +
        '</span>' +
        '<span class="azh-tile-face azh-tile-b">' +
          '<span class="azh-tile-big">' + accTxt + '</span>' +
          '<span class="azh-tile-sub">' + (r.st.n ? r.st.n + " سؤال محلول" : "ابدأ أول تدريب") + '</span>' +
          (r.ex ? '<span class="azh-tile-sub">' + fmtDay(r.ex.date) + ' · ' + (r.ex.start || "") + '</span>' : '') +
        '</span>' +
      '</button>';
    });
    h += '</div>';
    h += '<p class="azh-board-note">دوس على أى مادة تفتح دروسها وبنك أسئلتها. البلاطة الكبيرة = المادة اللى محتاجة وقت أكتر.</p>';
    return h;
  }

  function tilesBind(root) {
    if (!root) return;
    Array.prototype.forEach.call(root.querySelectorAll("[data-tile]"), function (el) {
      el.addEventListener("click", function () { gotoSubject(el.getAttribute("data-tile")); });
    });
  }

  function gotoSubject(id) {
    if (typeof window.AZHAR_GOTO === "function") { window.AZHAR_GOTO("subject:" + id); return; }
    /* احتياطي: نفس مسار التطبيق — قائمة المواد ثم كارت المادة */
    var nav = document.querySelector('.nav-item[data-route="subjects"]');
    if (nav) nav.click();
    var card = document.querySelector('#view [data-subject="' + id + '"]');
    if (card) card.click();
  }

  function mountTiles() {
    if (window.AZHAR_TILES_AUTOMOUNT === false) return;
    var view = document.getElementById("view");
    if (!view) return;
    var route = (location.hash || "#home").slice(1);
    if (route !== "home" && route !== "") return;
    if (view.querySelector(".azh-tiles")) return;
    var html = tilesHtml();
    if (!html) return;
    view.innerHTML = html;
    tilesBind(view);
  }

  window.AZHAR_TILES = { html: tilesHtml, bind: tilesBind, mount: mountTiles, goto: gotoSubject };

  /* ---------- مراقبة الشاشات: عدّادات + احتفال + حركة الدخول ---------- */
  var lastRoute = "";
  /* ===== طبقة ويندوز ١٠: شريط أوامر، كليك يمين، تنبيهات، إعدادات بعمودين ===== */
  function isTheme(id) { return document.documentElement.getAttribute("data-theme") === id; }

  function navClick(route) {
    var n = document.querySelector('.nav-item[data-route="' + route + '"]');
    if (n) { n.click(); return true; }
    return false;
  }

  function mountPicker(view) {
    if ((location.hash || "").slice(1) !== "settings") return;
    if (view.querySelector(".azh-theme-card,[data-azh-theme-card],.azh-picker,[data-theme-picker]")) return;
    if ((view.textContent || "").indexOf("\u062B\u064A\u0645 \u0627\u0644\u062A\u0637\u0628\u064A\u0642") >= 0) return;
    var wrap = document.createElement("div");
    wrap.className = "azh-theme-card";
    wrap.setAttribute("data-azh-theme-card", "1");
    wrap.innerHTML = '<h2 class="section">\u0627\u0644\u0645\u0638\u0647\u0631</h2>' +
      '<div class="card"><strong>\u062B\u064A\u0645 \u0627\u0644\u062A\u0637\u0628\u064A\u0642</strong>' +
      '<div class="hint" style="margin:4px 0 12px">\u0627\u0644\u0644\u0648\u0646 \u0648\u0627\u0644\u0634\u0643\u0644 \u0627\u0644\u0644\u064A \u0628\u062A\u062D\u0628\u064A\u0647 \u0644\u0644\u062A\u0637\u0628\u064A\u0642 \u0643\u0644\u0647. \u0628\u064A\u062A\u062D\u0641\u0638 \u0645\u0639 \u062A\u0642\u062F\u0645\u0643.</div>' +
      pickerHtml() + '</div>';
    view.insertBefore(wrap, view.firstChild);
    pickerBind(wrap);
  }

  function mountCmdbar(view) {
    if (!isTheme("win10") || view.querySelector(".azh-cmdbar")) return;
    var items = [["home", "\u25C6", "\u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629"],
                 ["subjects", "\u25A6", "\u0627\u0644\u0645\u0648\u0627\u062F"],
                 ["quizzes", "\u25A4", "\u0627\u0644\u0627\u062E\u062A\u0628\u0627\u0631\u0627\u062A"],
                 ["log", "\u2630", "\u0627\u0644\u0633\u062C\u0644"],
                 ["settings", "\u2699", "\u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A"]];
    var bar = document.createElement("div");
    bar.className = "azh-cmdbar";
    items.forEach(function (it) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "azh-cmd";
      b.innerHTML = '<span class="ic" aria-hidden="true">' + it[1] + "</span><span>" + it[2] + "</span>";
      b.onclick = function () { navClick(it[0]); };
      bar.appendChild(b);
    });
    view.insertBefore(bar, view.firstChild);
  }

  function mountSettingsApp(view) {
    if (!isTheme("win10") || view.querySelector(".azh-set-app")) return;
    var heads = [].slice.call(view.querySelectorAll("h2.section"));
    if (heads.length < 2) return;
    var pane = document.createElement("div");
    pane.className = "azh-set-pane";
    while (view.firstChild) pane.appendChild(view.firstChild);
    var rail = document.createElement("div");
    rail.className = "azh-set-rail";
    heads.forEach(function (h, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = (h.textContent || "").trim();
      b.onclick = function () {
        [].forEach.call(rail.children, function (c) { c.classList.remove("is-on"); });
        b.classList.add("is-on");
        try { h.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { h.scrollIntoView(); }
      };
      if (i === 0) b.classList.add("is-on");
      rail.appendChild(b);
    });
    var app = document.createElement("div");
    app.className = "azh-set-app";
    app.appendChild(rail); app.appendChild(pane);
    view.appendChild(app);
  }

  function closeCtx() { var m = document.querySelector(".azh-ctx"); if (m) m.remove(); }

  function openCtx(x, y, tile) {
    closeCtx();
    var m = document.createElement("div");
    m.className = "azh-ctx";
    var acts = [
      ["\u0627\u0641\u062A\u062D \u0627\u0644\u0645\u0627\u062F\u0629", function () { tile.click(); }],
      ["\u062C\u062F\u0648\u0644 \u0627\u0644\u0627\u0645\u062A\u062D\u0627\u0646\u0627\u062A", function () { navClick("schedule"); }],
      ["\u0643\u0644 \u0627\u0644\u0645\u0648\u0627\u062F", function () { navClick("subjects"); }]
    ];
    acts.forEach(function (a) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = a[0];
      b.onclick = function () { closeCtx(); a[1](); };
      m.appendChild(b);
    });
    document.body.appendChild(m);
    var r = m.getBoundingClientRect();
    m.style.left = Math.max(8, Math.min(x, window.innerWidth - r.width - 8)) + "px";
    m.style.top = Math.max(8, Math.min(y, window.innerHeight - r.height - 8)) + "px";
  }

  function toast(title, body) {
    var t = document.createElement("div");
    t.className = "azh-toast";
    t.innerHTML = '<button class="x" type="button" aria-label="\u0625\u063A\u0644\u0627\u0642">\u2715</button><strong></strong><p></p>';
    t.querySelector("strong").textContent = title;
    t.querySelector("p").textContent = body;
    t.querySelector(".x").onclick = function () { t.remove(); };
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.remove(); }, 8000);
    return t;
  }
  window.AZHAR_TOAST = toast;

  var ctxBound = false;
  function bindCtx() {
    if (ctxBound) return;
    ctxBound = true;
    document.addEventListener("contextmenu", function (e) {
      var tile = e.target && e.target.closest ? e.target.closest(".azh-tile") : null;
      if (!tile) return;
      e.preventDefault();
      openCtx(e.clientX, e.clientY, tile);
    });
    document.addEventListener("click", function (e) {
      if (!e.target || !e.target.closest || !e.target.closest(".azh-ctx")) closeCtx();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeCtx(); });
  }

  var reminded = false;
  function examReminder() {
    if (reminded || !isTheme("win10")) return;
    try {
      var ex = (window.CONFIG && window.CONFIG.firstExam) ? new Date(window.CONFIG.firstExam) : null;
      if (!ex || isNaN(ex)) return;
      var d = Math.ceil((ex - new Date()) / 86400000);
      if (d < 0) return;
      reminded = true;
      toast("\u0645\u0639\u0644\u0645\u0629 \u0627\u0644\u0623\u0632\u0647\u0631",
            d === 0 ? "\u0627\u0644\u0627\u0645\u062A\u062D\u0627\u0646 \u0627\u0644\u0646\u0647\u0627\u0631\u062F\u0647. \u0628\u0627\u0644\u062A\u0648\u0641\u064A\u0642!"
                    : "\u0628\u0627\u0642\u064A " + d + " \u064A\u0648\u0645 \u0639\u0644\u0649 \u0623\u0648\u0644 \u0627\u0645\u062A\u062D\u0627\u0646.");
    } catch (e) {}
  }

  /* ===== لمسات شخصية لأروي: تحية بالساعة، عنوان، إهداء، رسالة من بابا ===== */
  /* رسالة الأب: اكتب النص هنا فقط، ولو فاضى مش بيظهر أى حاجة. */
  window.AZHAR_PERSONAL_NOTE = "";

  function firstName() {
    try { if (window.CONFIG && CONFIG.studentName) return String(CONFIG.studentName).trim(); } catch (e) {}
    return "أروي";
  }

  function greetingPool(h) {
    if (h >= 5 && h < 11) return ["صباح الخير يا ", "صباح الفل يا ", "صباح الورد يا "];
    if (h >= 11 && h < 16) return ["إزيك يا ", "عاملة إيه يا ", "نهارك حلو يا "];
    if (h >= 16 && h < 21) return ["مساء الخير يا ", "مساء الفل يا ", "وحشتينا النهارده يا "];
    return ["سهرانة يا ", "بالليل كده خدي الأمور بهدوء يا ", "لسه صاحية يا "];
  }

  function greet() {
    var h = new Date().getHours();
    var pool = greetingPool(h);
    var last = "";
    try { last = localStorage.getItem("azhar-greet-last") || ""; } catch (e) {}
    var pick = pool[0];
    for (var i = 0; i < pool.length; i++) {
      var cand = pool[(Math.floor(Math.random() * pool.length) + i) % pool.length];
      if (cand !== last) { pick = cand; break; }
    }
    try { localStorage.setItem("azhar-greet-last", pick); } catch (e) {}
    return pick + firstName();
  }
  window.AZHAR_GREETING = greet;

  function setTitle() {
    var t = "معلمة الأزهر — " + firstName();
    if (document.title !== t) document.title = t;
  }

  /* ===== شخصية المستشارة: صوت واحد، شكل واحد، ونصيحة محددة ===== */
  var ADV_ICON =
    '<svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true" fill="none" stroke="currentColor" ' +
    'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M24 14c-3-2.6-7.4-3.4-11-2.2v20c3.6-1.2 8-.4 11 2.2 3-2.6 7.4-3.4 11-2.2v-20c-3.6-1.2-8-.4-11 2.2Z"/>' +
    '<path d="M24 14v20"/><path d="M30 8.5l1.2 2.6 2.6 1.2-2.6 1.2L30 16l-1.2-2.5-2.6-1.2 2.6-1.2Z"/></svg>';

  function pickFocus() {
    var subs = window.SUBJECTS || [], exams = window.EXAMS || [];
    if (!subs.length) return null;
    var prog = readProgress(), log = prog.log || [];
    var today = isoToday();
    var rows = [];
    for (var i = 0; i < subs.length; i++) {
      var s = subs[i], ex = null;
      for (var k = 0; k < exams.length; k++) if (exams[k].subjectId === s.id) { ex = exams[k]; break; }
      var days = ex ? daysBetween(today, ex.date) : null;
      if (days != null && days < 0) continue;
      var st = subjectStats(s.id, log);
      rows.push({ id: s.id, name: s.name, days: days, n: st.n, acc: st.acc, exam: ex });
    }
    if (!rows.length) return null;
    rows.sort(function (a, b) {
      var da = a.days == null ? 999 : a.days, db = b.days == null ? 999 : b.days;
      if (da !== db) return da - db;
      return (a.acc == null ? -1 : a.acc) - (b.acc == null ? -1 : b.acc);
    });
    var r = rows[0];
    var count = r.acc == null ? 10 : (r.acc < 60 ? 15 : 10);
    var reason = r.days == null ? "لسه قدامك وقت، والبداية بدري أحسن."
      : (r.days === 0 ? "امتحانها النهارده."
        : "امتحانها بعد " + r.days + " يوم" + (r.acc == null ? "، ولسه ما حلّتيش فيها." : "، ودقتك فيها " + r.acc + "%."));
    return { id: r.id, name: r.name, count: count, qty: count + (count <= 10 ? " أسئلة" : " سؤالًا"), reason: reason };
  }

  function adviceHtml() {
    var f = pickFocus();
    if (!f) return "";
    return '<div class="azh-advice" data-advice="1">' +
      '<div class="azh-adv-ava">' + ADV_ICON + '</div>' +
      '<div class="azh-adv-body">' +
        '<div class="azh-adv-who">معلمة الأزهر <span>· مستشارتك</span></div>' +
        '<p class="azh-adv-now">النهاردة: ' + f.name + '، ' + f.qty + '</p>' +
        '<p class="azh-adv-why">' + f.reason + '</p>' +
      '</div>' +
      '<button type="button" class="primary-btn azh-adv-go" data-adv-go="' + f.id + '">افتحي ' + f.qty + '</button>' +
    '</div>';
  }

  function mountAdvice(view) {
    var route = (location.hash || "").slice(1);
    if (route !== "assistant") return;
    if (view.querySelector(".azh-advice")) return;
    var html = adviceHtml();
    if (!html) return;
    var wrap = document.createElement("div");
    wrap.innerHTML = html;
    var card = wrap.firstChild;
    view.insertBefore(card, view.firstChild);
    var btn = card.querySelector("[data-adv-go]");
    if (btn) btn.onclick = function () { gotoSubject(btn.getAttribute("data-adv-go")); };
  }

  /* ===== التعليقات الصوتية: صوت واحد، بلا تداخل، ويحترم كتم الصوت ===== */
  /* كل ملف صوتى اسمه assets/voice/<id>.mp3 — القائمة بتتملى لما التسجيلات تبقى جاهزة */
  var VOICE_FILES = {
    g1: "g1.mp3", g2: "g2.mp3", g3: "g3.mp3", g4: "g4.mp3",
    c1: "c1.mp3", c2: "c2.mp3", c3: "c3.mp3",
    w1: "w1.mp3", w2: "w1.mp3",
    f1: "f1.mp3", s1: "s1.mp3", e1: "e1.mp3", e2: "e2.mp3",
    "a-arabic2": "a1.mp3", "a-arabic1": "a2.mp3", "a-osoul2": "a3.mp3", "a-osoul1": "a4.mp3",
    "a-fiqh": "a5.mp3", "a-science": "a6.mp3", "a-social": "a7.mp3", "a-math": "a8.mp3",
    "a-english": "a9.mp3", "a-culture": "a10.mp3", "a-quran": "a11.mp3", "a-computer": "a12.mp3",
    "a-art": "a13.mp3", "a-advanced": "a14.mp3",
    "sfx-applause-long": "applause-long.mp3", "sfx-applause-short": "applause-short.mp3"
  };
  var voiceAudio = null, voiceBusy = false, voiceQueue = null, voiceLast = "";
  var VOICE_BOOT_AT = Date.now();

  /* «أصوات التصحيح» في الإعدادات: بيقفل مقاطع التصحيح المسجّلة (c1..c3 و w1..w2). */
  function effectsOn() {
    var d = readProgress() || {};
    var st = d.settings || {};
    return st.effects !== false;
  }

  /* ---------- تحكم الصوت: مستوى عام + مفتاح ومستوى لكل نوع لوحده ----------
     الإعدادات بتحفظ: mute (كتم عام) و volume (المستوى العام ٠–١٠٠)،
     و audio.<kind>.on / audio.<kind>.vol لكل نوع من الخمسة.
     المستوى الفعلي = المستوى العام × مستوى النوع. النوع بيتحدد من اسم المقطع. */
  var AUDIO_KINDS = ["q", "a", "sfx", "greeting", "clips"];
  function clamp01(n) { return n < 0 ? 0 : (n > 1 ? 1 : n); }
  function audioCfg() {
    var st = (readProgress() || {}).settings || {};
    /* الإعدادات بتحفظ من ٠ لـ١٠٠، والمحرك بيشتغل من ٠ لـ١. أي قيمة فوق ١ كانت
       بتتقص لـ١ قبل كده — يعني المستوى ما كانش بيتغير غير عند الصفر. */
    var master = typeof st.volume === "number" ? (st.volume > 1 ? st.volume / 100 : st.volume) : 0.8;
    return {
      muted: st.mute === true || st.sound === false || st.muted === true || st.voice === false,
      master: clamp01(master),
      per: st.audio || {},
      legacyEffects: st.effects
    };
  }
  function audioOn(kind) {
    var c = audioCfg();
    if (c.muted) return false;
    if (kind === "sfx" && c.legacyEffects === false) return false;   /* المفتاح القديم لسه بيحترم */
    var e = c.per[kind] || {};
    return e.on !== false;
  }
  function audioLevel(kind) {
    if (!audioOn(kind)) return 0;
    var c = audioCfg();
    var e = c.per[kind] || {};
    var v = typeof e.vol === "number" ? e.vol : 100;
    return clamp01(c.master * clamp01(v / 100));
  }
  function kindOfVoice(id) {
    if (/^g[1-4]$/.test(id)) return "greeting";
    if (/^[cws][1-9]$/.test(id) || /^sfx-/.test(id)) return "sfx";
    return "clips";                                   /* a-* و f1 و e1/e2 */
  }
  window.AZHAR_AUDIO = { kinds: AUDIO_KINDS, on: audioOn, level: audioLevel, cfg: audioCfg, kindOf: kindOfVoice };
  function voiceSettings() {
    return { muted: !audioOn("clips"), volume: audioLevel("clips") };
  }

  function voiceDay() {
    var d = new Date(), k = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    var store = {};
    try { store = JSON.parse(localStorage.getItem("azhar-voice-day") || "{}"); } catch (e) {}
    if (store.k !== k) store = { k: k, fired: {} };
    return store;
  }
  function voiceFiredOnce(id) {
    var st = voiceDay();
    if (st.fired[id]) return true;
    st.fired[id] = 1;
    try { localStorage.setItem("azhar-voice-day", JSON.stringify(st)); } catch (e) {}
    return false;
  }

  function voiceSpeed() {
    var st = (readProgress() || {}).settings || {};
    var v = parseFloat(st.clipRate);
    if (!(v >= 0.5 && v <= 2)) {
      v = 1.1;                                        /* الافتراضي أسرع شوية من الطبيعي */
      try {
        var legacy = parseFloat(localStorage.getItem("azhar-voice-speed"));
        if (legacy >= 0.5 && legacy <= 2) v = legacy; /* الإعداد القديم لسه بيحترم */
      } catch (e) {}
    }
    return v;
  }
  function voiceSrc(id) {
    var packed = window.AZHAR_VOICE_DATA;
    if (packed && packed[id]) return packed[id];      /* النسخة المدمجة: data URI */
    return "assets/voice/" + VOICE_FILES[id];
  }

  function voiceSay(id, opts) {
    if (!id || !VOICE_FILES[id]) return false;
    /* الكتم العام + مفتاح النوع + مستوى النوع × المستوى العام */
    var level = audioLevel(kindOfVoice(id));
    if (level <= 0) return false;
    var file = voiceSrc(id);
    var booting = (Date.now() - VOICE_BOOT_AT) < 5000 && !(opts && opts.force);
    if (voiceBusy || booting) {
      if (opts && opts.queue) { voiceQueue = { id: id, opts: opts }; return "queued"; }
      return false;                                  /* لا تداخل: السطر الجديد يستنى أو يتلغى */
    }
    voiceBusy = true;
    voiceLast = id;
    try {
      if (!voiceAudio) voiceAudio = new Audio();
      voiceAudio.src = file;
      voiceAudio.volume = level;
      try { voiceAudio.preservesPitch = true; voiceAudio.mozPreservesPitch = true; voiceAudio.webkitPreservesPitch = true; } catch (e) {}
      try { voiceAudio.playbackRate = voiceSpeed(); } catch (e) {}
      var after = (opts && opts.after) || null;
      voiceAudio.onended = voiceAudio.onerror = function () {
        voiceBusy = false;
        if (after) { try { after(); } catch (e) {} }
        if (voiceQueue) { var q = voiceQueue; voiceQueue = null; voiceSay(q.id, q.opts); }
      };
      var pr = voiceAudio.play();
      if (pr && pr.catch) pr.catch(function () { voiceBusy = false; });
    } catch (e) { voiceBusy = false; return false; }
    return true;
  }

  /* تصفيق: يبدأ بعد ما الكلام يخلص بشوية، وبنفس الكتم والصوت */
  function applause(kind) {
    var level = audioLevel("sfx");
    if (level <= 0) return false;
    var id = kind === "short" ? "sfx-applause-short" : "sfx-applause-long";
    if (!VOICE_FILES[id]) return false;
    setTimeout(function () {
      try {
        var a = new Audio(voiceSrc(id));
        a.volume = Math.min(1, level) * 0.75;
        var pr = a.play();
        if (pr && pr.catch) pr.catch(function () {});
      } catch (e) {}
    }, 300);
    return true;
  }
  window.AZHAR_APPLAUSE = applause;

  window.AZHAR_VOICE = {
    say: voiceSay,
    stop: function () { try { if (voiceAudio) { voiceAudio.pause(); voiceAudio.currentTime = 0; } } catch (e) {} voiceBusy = false; voiceQueue = null; },
    has: function (id) { return !!VOICE_FILES[id]; },
    files: function () { return VOICE_FILES; },
    register: function (map) { for (var k in map) if (Object.prototype.hasOwnProperty.call(map, k)) VOICE_FILES[k] = map[k]; }
  };

  /* ===== الحركة مع الصوت: نفس اللحظة، ولو الحركة ممنوعة الصوت بيكمل ===== */
  function reduceMotion() {
    try { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
  }
  function mo(el, cls, ms) {
    if (!el || reduceMotion()) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(function () { if (el) el.classList.remove(cls); }, ms || 900);
  }
  function sayWith(id, el, cls, opts) {
    var played = voiceSay(id, opts);
    if (played && el && cls) mo(el, cls, 950);
    return played;
  }

  function voicePass(view) {
    var route = (location.hash || "").slice(1);
    var txt = view.textContent || "";

    /* إجابة صحيحة / غلط — مرة واحدة لكل سؤال */
    var card = view.querySelector(".card");
    if (!effectsOn()) { /* «أصوات التصحيح» موقوفة من الإعدادات */ }
    else if (/إجابة صحيحة/.test(txt)) sayWith("c" + (1 + Math.floor(Math.random() * 3)), card, "azh-mo-ok");
    else if (/الإجابة الصحيحة:/.test(txt)) sayWith("w" + (1 + Math.floor(Math.random() * 2)), card, "azh-mo-soft");

    /* نهاية الجلسة */
    if (/النتيجة:\s*\d/.test(txt)) {
      if (!voiceFiredOnce("result-" + (view.querySelector(".card h2") || {}).textContent)) {
        sayWith("s1", view.querySelector(".card"), "azh-mo-rise", { queue: true, after: function () { applause("long"); } });
      }
    } else if (/أحسن نتيجة ليكي|أفضل نتيجة/.test(txt) && /\b(8|9|10)\s*\//.test(txt)) {
      if (!voiceFiredOnce("highscore")) { applause("short"); }
    }

    /* أول مرة */
    if (route === "home" && /لسه ما بدأتش|0\s*أسئلة|0\s*%/.test(txt) && !voiceFiredOnce("f1")) {
      var r = voiceSay("f1", { queue: true });
      if (r !== "queued" && !r) voiceSay("f1", { queue: true });
    }

    /* العدّاد لما يقرب */
    if (route === "home") {
      try {
        var ex = new Date((window.CONFIG && CONFIG.firstExam) || "");
        if (!isNaN(ex)) {
          var d = Math.ceil((ex - new Date()) / 86400000);
          var badge = document.querySelector("#side-countdown, .chip");
          if (d === 7 && !voiceFiredOnce("e1")) sayWith("e1", badge, "azh-mo-badge");
          if (d === 2 && !voiceFiredOnce("e2")) sayWith("e2", badge, "azh-mo-badge");
        }
      } catch (e) {}
    }

    /* نصيحة المستشارة، مرة واحدة فى اليوم */
    if (route === "assistant" && !voiceFiredOnce("advice")) {
      var f = pickFocus();
      if (f) sayWith("a-" + f.id, view.querySelector(".azh-advice"), "azh-mo-rise");
    }
  }

  function personalPass(view) {
    setTitle();
    var route = (location.hash || "").slice(1);

    /* إهداء ثابت + رسالة الأب (لو موجودة) فى «كيف يعمل» */
    if (route === "how" && !view.querySelector(".azh-dedication")) {
      var note = (window.AZHAR_PERSONAL_NOTE || (window.CONFIG && CONFIG.personalNote) || "").trim();
      var d = document.createElement("div");
      d.className = "azh-dedication";
      d.innerHTML =
        (note ? '<div class="azh-note-from"><span>من بابا</span><p></p></div>' : '') +
        '<p class="azh-ded-line">اتعملت مخصوص لأروي · ديسمبر ٢٠٢٦</p>';
      if (note) d.querySelector(".azh-note-from p").textContent = note;
      view.appendChild(d);
    }

    /* لسه مبدأتيش: أول مرة، والعدادات كلها صفر */
    if (route === "home" && !view.querySelector(".azh-firstrun")) {
      var zero = false;
      var all = view.textContent || "";
      if (/لسه ما بدأتش|0\s*أسئلة|0\s*%/.test(all)) zero = true;
      if (zero) {
        var f = document.createElement("p");
        f.className = "azh-firstrun";
        f.textContent = "لسه مبدأتيش يا " + firstName() + " — أول سؤال هو أصعب خطوة، وبعده بتبقى سهلة.";
        var board = view.querySelector(".azh-tiles");
        if (board && board.parentNode) board.parentNode.insertBefore(f, board.nextSibling);
      }
    }

    /* أرقامها باسمها: «أفضل نتيجة» تبقى «أحسن نتيجة ليكي» */
    var nodes = view.querySelectorAll(".badge, .hint, .stat span, .stat-label, td, th");
    [].forEach.call(nodes, function (el) {
      var t = (el.textContent || "").trim();
      if (t.indexOf("أفضل نتيجة") === 0) {
        el.textContent = t.replace("أفضل نتيجة", "أحسن نتيجة ليكي");
      }
    });
  }

  function onViewChange() {
    var view = document.getElementById("view");
    if (!view) return;
    runCountUps(view);
    mountTiles();
    personalPass(view);
    voicePass(view);
    mountAdvice(view);
    mountPicker(view);
    mountCmdbar(view);
    mountSettingsApp(view);
    bindCtx();
    var rt = (location.hash || "").slice(1);
    view.classList.toggle("azh-center", /^(practice|mock|essay|session|quiz)/.test(rt));
    var route = location.hash || "#home";
    if (route !== lastRoute) { lastRoute = route; }
    var h2 = view.querySelector(".card h2");
    var m = h2 && (h2.textContent || "").match(/^النتيجة:\s*(\d+)\s*\/\s*(\d+)/);
    if (m) {
      var score = +m[1], total = +m[2];
      if (total > 0 && score / total >= 0.8) celebrate(score, total);
    }
  }

  function startObserving() {
    var view = document.getElementById("view");
    if (!view) return;
    var pending = null;
    var obs = new MutationObserver(function () {
      if (pending) clearTimeout(pending);
      pending = setTimeout(onViewChange, 60);
    });
    obs.observe(view, { childList: true });
    onViewChange();
  }

  window.AZHAR_THEMES = THEMES;
  window.AZHAR_THEME_OPTIONS = THEMES.map(function (t) { return [t.id, t.label]; });
  window.AZHAR_THEME_PICKER_HTML = pickerHtml;
  window.AZHAR_THEME_PICKER_BIND = pickerBind;
  window.AZHAR_THEME_SET = apply;
  window.AZHAR_THEME_GET = current;
  window.AZHAR_GREETING_SRC = GREETING_SRC;
  window.AZHAR_SPLASH = showSplash;

  /* الزجاج الحيّ: يُفعّل فقط لو الجهاز أثبت أنه يتحمّله. الافتراضى زجاج ثابت. */
  function perfProbe() {
    if (!window.requestAnimationFrame) return;
    var root = document.documentElement;
    if ((navigator.hardwareConcurrency || 1) < 4) return;      /* أجهزة ضعيفة: الزجاج الثابت فقط */
    root.classList.add("azh-blur");                             /* نقيس التكلفة الحقيقية للبلور */
    var t = [], last = 0, n = 0;
    function step(ts) {
      if (last) t.push(ts - last);
      last = ts;
      if (++n < 26) { requestAnimationFrame(step); return; }
      t.sort(function (a, b) { return a - b; });
      var med = t[t.length >> 1] || 99;
      if (med > 20) root.classList.remove("azh-blur");          /* بطيء: نرجع للزجاج الثابت */
    }
    requestAnimationFrame(step);
  }

  function boot() {
    showSplash();
    startObserving();
    setTimeout(perfProbe, 900);
    setTimeout(examReminder, 2600);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
