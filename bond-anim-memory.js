/* ==========================================================================
   bond-anim-memory.js  —  حفظ الرموز والصيغ الكيميائية (الوحدة الأولى)
   الصف الثالث الإعدادي — الأزهر — الترم الأول
   مستقل تمامًا: صفر مكتبات، صفر طلبات شبكة، لا يلمس أي ملف محرك.
   يسجّل نفسه في window.AzharChemMemory
   المصدر الوحيد للمحتوى: كتاب العلوم ص١–ص٢٤ (الوحدة الأولى).
   ========================================================================== */
(function () {
  'use strict';

  var VERSION = '1.0.0';

  /* ---------------------------------------------------------------- المحتوى */

  /* متسلسلة النشاط الكيميائي — شكل (١٢) ص٦. الترتيب من الأعلى نشاطًا للأسفل. */
  var SERIES = [
    { sym: 'K',  ar: 'البوتاسيوم' },
    { sym: 'Na', ar: 'الصوديوم' },
    { sym: 'Li', ar: 'الليثيوم' },
    { sym: 'Ba', ar: 'الباريوم' },
    { sym: 'Ca', ar: 'الكالسيوم' },
    { sym: 'Mg', ar: 'الماغنسيوم' },
    { sym: 'Al', ar: 'الألومنيوم' },
    { sym: 'Zn', ar: 'الخارصين' },
    { sym: 'Fe', ar: 'الحديد' },
    { sym: 'Sn', ar: 'القصدير' },
    { sym: 'Pb', ar: 'الرصاص' },
    { sym: 'H',  ar: 'الهيدروجين' },
    { sym: 'Cu', ar: 'النحاس' },
    { sym: 'Hg', ar: 'الزئبق' },
    { sym: 'Ag', ar: 'الفضة' },
    { sym: 'Pt', ar: 'البلاتين' },
    { sym: 'Au', ar: 'الذهب' }
  ];

  /* الأيونات اللي الكتاب بيكتبها بالرمز — ص٩ وص١٢. */
  var IONS = [
    { sym: 'Na⁺',    ar: 'أيون الصوديوم',  note: 'أيون موجب، شحنته ١+' },
    { sym: 'Cl⁻',    ar: 'أيون الكلوريد',  note: 'أيون سالب، شحنته ١−' },
    { sym: 'Zn²⁺',   ar: 'أيون الخارصين',  note: 'أيون موجب، شحنته ٢+' },
    { sym: 'Cu²⁺',   ar: 'أيون النحاس',    note: 'أيون موجب، شحنته ٢+' },
    { sym: 'SO₄²⁻',  ar: 'أيون الكبريتات', note: 'أيون سالب، شحنته ٢−' }
  ];

  /* المركبات اللي بتظهر في معادلات الوحدة الأولى. */
  var COMPOUNDS = [
    { sym: 'MgO',    ar: 'أكسيد الماغنسيوم',      page: 3,  note: 'ماغنسيوم + أكسجين، مسحوق أبيض' },
    { sym: 'CuO',    ar: 'أكسيد النحاس',          page: 3,  note: 'نحاس + أكسجين، مسحوق أسود' },
    { sym: 'Fe₃O₄',  ar: 'أكسيد الحديد المغناطيسي', page: 3, note: 'حديد + أكسجين' },
    { sym: 'HgO',    ar: 'أكسيد الزئبق الأحمر',   page: 4,  note: 'بالتسخين يتحلل إلى زئبق وأكسجين' },
    { sym: 'CaCO₃',  ar: 'كربونات الكالسيوم',     page: 4,  note: 'بالتسخين تتحلل إلى أكسيد كالسيوم وثاني أكسيد كربون' },
    { sym: 'CaO',    ar: 'أكسيد الكالسيوم',       page: 4,  note: 'ناتج تحلل كربونات الكالسيوم' },
    { sym: 'CO₂',    ar: 'ثاني أكسيد الكربون',    page: 4,  note: 'يعكر ماء الجير' },
    { sym: 'CO',     ar: 'أول أكسيد الكربون',     page: 21, note: 'غاز سام، من الاحتراق غير التام' },
    { sym: 'SO₂',    ar: 'ثاني أكسيد الكبريت',    page: 21, note: 'من احتراق الوقود اللي فيه كبريت' },
    { sym: 'NO',     ar: 'أكسيد النيتريك',        page: 21, note: 'يتأكسد بسرعة في الهواء' },
    { sym: 'NO₂',    ar: 'ثاني أكسيد النيتروجين', page: 21, note: 'غاز بني محمر، من أكسدة NO' },
    { sym: 'HCl',    ar: 'حمض الهيدروكلوريك',     page: 5,  note: 'مخفف، يتفاعل مع الفلزات النشطة' },
    { sym: 'MgCl₂',  ar: 'كلوريد الماغنسيوم',     page: 5,  note: 'ناتج تفاعل الماغنسيوم مع HCl' },
    { sym: 'NaOH',   ar: 'هيدروكسيد الصوديوم',    page: 10, note: 'قاعدي، يتعادل مع الحمض' },
    { sym: 'NaCl',   ar: 'كلوريد الصوديوم',       page: 9,  note: 'ملح الطعام' },
    { sym: 'H₂O',    ar: 'الماء',                 page: 10, note: 'ناتج التعادل' },
    { sym: 'Na₂CO₃', ar: 'كربونات الصوديوم',      page: 10, note: 'ملح حمض مع ملح قاعدة' },
    { sym: 'AgNO₃',  ar: 'نترات الفضة',           page: 11, note: 'محلول شفاف' },
    { sym: 'AgCl',   ar: 'كلوريد الفضة',          page: 11, note: 'راسب أبيض، يتحول للبنفسجي في الضوء' },
    { sym: 'NaNO₃',  ar: 'نترات الصوديوم',        page: 11, note: 'ناتج تفاعل الترسيب' },
    { sym: 'CuSO₄',  ar: 'كبريتات النحاس',        page: 8,  note: 'محلول أزرق' },
    { sym: 'ZnSO₄',  ar: 'كبريتات الخارصين',      page: 8,  note: 'محلول عديم اللون' }
  ];

  /* ---------------------------------------------------------------- أدوات */

  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function rng(seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function shuffle(a, r) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key) || 'null');
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
    return null;
  }
  function reducedMotion() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
    catch (e) { return false; }
  }

  /* ------------------------------------------------------------ بناء البطاقات */

  function buildItems() {
    var out = [];
    SERIES.forEach(function (e, i) {
      out.push({
        id: 'e:' + e.sym, kind: 'elem', sym: e.sym, ar: e.ar, order: i + 1,
        hint: 'رقم ' + ar(i + 1) + ' في متسلسلة النشاط الكيميائي'
      });
    });
    IONS.forEach(function (e) {
      out.push({ id: 'i:' + e.sym, kind: 'ion', sym: e.sym, ar: e.ar, hint: e.note });
    });
    COMPOUNDS.forEach(function (e) {
      out.push({ id: 'c:' + e.sym, kind: 'cmp', sym: e.sym, ar: e.ar, hint: e.note, page: e.page });
    });
    return out;
  }

  var ITEMS = buildItems();
  var BY_KIND = { elem: [], ion: [], cmp: [] };
  ITEMS.forEach(function (it) { BY_KIND[it.kind].push(it); });

  /* ---------------------------------------------------------------- CSS */

  var STYLE_ID = 'an-bond-mem-css';
  var CSS = [
    '.an-bond-mem{',
    '  --anB-em:var(--em,#0c3a2d);--anB-em2:var(--em2,#15523f);--anB-em3:var(--em3,#1d6b52);',
    '  --anB-gold:var(--gold,#c8a53c);--anB-gold2:var(--gold2,#efdca6);--anB-cream:var(--cream,#f7f4ec);',
    '  --anB-paper:var(--paper,#fff);--anB-ink:var(--ink,#12211b);--anB-muted:var(--muted,#6c7c74);',
    '  --anB-line:var(--line,#e6e1d3);--anB-ok:var(--ok,#2f7d5d);--anB-bad:var(--bad,#b4452f);',
    '  direction:rtl;font-family:"Segoe UI",Tahoma,"Cairo","Noto Naskh Arabic",sans-serif;',
    '  color:var(--anB-ink);background:var(--anB-cream);border-radius:22px;',
    '  padding:18px 16px 16px;box-sizing:border-box;position:relative;overflow:hidden;',
    '  -webkit-tap-highlight-color:transparent;user-select:none;',
    '}',
    '.an-bond-mem *{box-sizing:border-box;}',
    '.an-bond-mem-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;}',
    '.an-bond-mem-title{font-size:17px;font-weight:700;color:var(--anB-em);}',
    '.an-bond-mem-count{font-size:14px;color:var(--anB-em2);font-weight:600;}',
    '.an-bond-mem-count b{color:var(--anB-em);font-size:20px;font-weight:800;letter-spacing:.5px;}',
    '.an-bond-mem-bar{height:8px;background:var(--anB-line);border-radius:99px;overflow:hidden;margin-bottom:16px;}',
    '.an-bond-mem-bar > i{display:block;height:100%;width:100%;transform:scaleX(0);transform-origin:right center;',
    '  background:linear-gradient(90deg,var(--anB-em3),var(--anB-gold));',
    '  border-radius:99px;transition:transform .35s ease;}',
    '.an-bond-mem-card{background:var(--anB-paper);border:1px solid var(--anB-line);border-radius:18px;',
    '  padding:20px 16px;text-align:center;transition:border-color .18s ease,transform .18s ease;}',
    '.an-bond-mem-q{font-size:13px;color:var(--anB-muted);margin-bottom:10px;}',
    '.an-bond-mem-prompt{font-size:30px;font-weight:700;color:var(--anB-em);line-height:1.35;min-height:44px;}',
    '.an-bond-mem-prompt.is-sym{direction:ltr;unicode-bidi:isolate;font-size:34px;letter-spacing:.5px;}',
    '.an-bond-mem-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px;}',
    '.an-bond-mem-opt{appearance:none;border:1.5px solid var(--anB-line);background:var(--anB-cream);',
    '  color:var(--anB-ink);border-radius:14px;padding:14px 8px;font-size:17px;font-weight:600;',
    '  font-family:inherit;cursor:pointer;min-height:56px;line-height:1.3;',
    '  transition:transform .12s ease,border-color .15s ease,background .15s ease;',
    '  display:flex;align-items:center;justify-content:center;text-align:center;}',
    '.an-bond-mem-opt:active{transform:scale(.97);}',
    '.an-bond-mem-opt.is-sym{direction:ltr;unicode-bidi:isolate;font-size:20px;letter-spacing:.5px;}',
    '.an-bond-mem-opt.is-ok{border-color:var(--anB-ok);background:rgba(47,125,93,.12);color:var(--anB-ok);}',
    '.an-bond-mem-opt.is-bad{border-color:var(--anB-bad);background:rgba(180,69,47,.10);color:var(--anB-bad);}',
    '.an-bond-mem-opt[disabled]{cursor:default;opacity:1;}',
    '.an-bond-mem-fb{margin-top:14px;min-height:46px;font-size:15px;line-height:1.6;text-align:center;}',
    '.an-bond-mem-fb .ok{color:var(--anB-ok);font-weight:700;}',
    '.an-bond-mem-fb .bad{color:var(--anB-bad);font-weight:700;}',
    '.an-bond-mem-fb .an-bond-mem-ans{direction:ltr;unicode-bidi:isolate;font-weight:700;}',
    '.an-bond-mem-fb .an-bond-mem-hint{display:block;color:var(--anB-muted);font-size:13px;margin-top:4px;}',
    '.an-bond-mem-next{margin-top:12px;width:100%;border:0;border-radius:14px;padding:14px;',
    '  background:var(--anB-em);color:#fff;font-family:inherit;font-size:16px;font-weight:700;cursor:pointer;',
    '  display:none;}',
    '.an-bond-mem-next.on{display:block;}',
    '.an-bond-mem-foot{display:flex;justify-content:space-between;align-items:center;margin-top:14px;',
    '  font-size:12px;color:var(--anB-muted);}',
    '.an-bond-mem-reset{appearance:none;border:0;background:transparent;color:var(--anB-muted);',
    '  font-family:inherit;font-size:12px;text-decoration:underline;cursor:pointer;padding:6px;}',
    '.an-bond-mem-done{text-align:center;padding:26px 10px;}',
    '.an-bond-mem-done h3{font-size:22px;color:var(--anB-em);margin:0 0 8px;}',
    '.an-bond-mem-done p{font-size:15px;color:var(--anB-em2);margin:0 0 18px;line-height:1.7;}',
    '.an-bond-mem-done button{border:0;border-radius:14px;padding:14px 26px;background:var(--anB-gold);',
    '  color:var(--anB-em);font-family:inherit;font-size:16px;font-weight:700;cursor:pointer;}',
    '@media (max-width:340px){',
    '  .an-bond-mem-opts{grid-template-columns:1fr;}',
    '  .an-bond-mem-prompt{font-size:26px;}',
    '}',
    '@media (prefers-reduced-motion:reduce){',
    '  .an-bond-mem-bar > i,.an-bond-mem-card,.an-bond-mem-opt{transition:none !important;}',
    '  .an-bond-mem-opt:active{transform:none;}',
    '}'
  ].join('\n');

  function ensureCSS() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ---------------------------------------------------------------- الحالة */

  var PERSIST_KEY = 'an-bond-mem-v1';

  function newState() {
    var sess = { round: 1, seen: 0, right: 0, okRound: {}, streakRounds: {}, mastered: {}, pass: [], idx: 0, wrongThis: {} };
    ITEMS.forEach(function (it) {
      sess.okRound[it.id] = 0;
      sess.streakRounds[it.id] = 0;
      sess.mastered[it.id] = false;
    });
    return sess;
  }

  function loadState() {
    var sess = newState();
    var saved = store(PERSIST_KEY);
    if (saved && saved.mastered) {
      ITEMS.forEach(function (it) {
        sess.streakRounds[it.id] = +(((saved.streakRounds || {})[it.id]) || 0);
        sess.okRound[it.id] = +(((saved.okRound || {})[it.id]) || 0);
        sess.mastered[it.id] = !!saved.mastered[it.id];
      });
      sess.round = +saved.round || 1;
    }
    return sess;
  }

  function saveState(sess) { store(PERSIST_KEY, sess); }

  function masteredCount(sess) {
    var n = 0;
    ITEMS.forEach(function (it) { if (sess.mastered[it.id]) n++; });
    return n;
  }

  function itemById(id) {
    for (var i = 0; i < ITEMS.length; i++) { if (ITEMS[i].id === id) return ITEMS[i]; }
    return null;
  }

  /* الجولة = مرور واحد على كل البطاقات اللي لسه مش محفوظة.
     الحفظ = إجابة صح في جولتين مختلفتين، مش إجابتين في نفس الجولة.
     الغلط في جولة بيقدّم البطاقة لأول الجولة اللي بعدها. */
  function buildPass(sess) {
    var wrong = [], rest = [];
    ITEMS.forEach(function (it) {
      if (sess.mastered[it.id]) return;
      (sess.wrongThis[it.id] ? wrong : rest).push(it.id);
    });
    var seed = sess.round * 7919 + 13;
    sess.pass = shuffle(wrong, rng(seed)).concat(shuffle(rest, rng(seed + 101)));
    sess.idx = 0;
    sess.wrongThis = {};
    return sess.pass.length;
  }

  /* ------------------------------------------------------------- بطاقة واحدة */

  function questionFor(item, seed) {
    var r = rng(seed);
    var pool = BY_KIND[item.kind];
    var dirName = (item.kind === 'cmp') ? 'name2formula' : 'name2sym';
    var dirSym = (item.kind === 'cmp') ? 'formula2name' : 'sym2name';
    var dir = r() < 0.5 ? dirName : dirSym;

    var others = shuffle(pool.filter(function (x) { return x.id !== item.id; }), r).slice(0, 3);
    var correct = (dir === dirName) ? item.sym : item.ar;
    var opts = others.map(function (x) { return (dir === dirName) ? x.sym : x.ar; });
    opts.push(correct);
    shuffle(opts, r);

    var label;
    if (item.kind === 'cmp') {
      label = (dir === dirName) ? 'اسم المركب ← الصيغة' : 'الصيغة ← اسم المركب';
    } else if (item.kind === 'ion') {
      label = (dir === dirName) ? 'اسم الأيون ← الرمز' : 'الرمز ← اسم الأيون';
    } else {
      label = (dir === dirName) ? 'الاسم ← الرمز' : 'الرمز ← الاسم';
    }

    return {
      item: item, dir: dir, label: label, opts: opts, correct: correct,
      promptIsSym: (dir === dirSym),
      prompt: (dir === dirName) ? item.ar : item.sym
    };
  }

  /* ---------------------------------------------------------------- التركيب */

  function mount(host, opts) {
    if (!host) return null;
    ensureCSS();
    opts = opts || {};

    var root = document.createElement('div');
    root.className = 'an-bond-mem';
    root.setAttribute('dir', 'rtl');
    root.innerHTML =
      '<div class="an-bond-mem-head">' +
        '<div class="an-bond-mem-title">حفظ الرموز والصيغ</div>' +
        '<div class="an-bond-mem-count" aria-live="polite">حفظت <b>٠</b> من ' + ar(ITEMS.length) + '</div>' +
      '</div>' +
      '<div class="an-bond-mem-bar"><i></i></div>' +
      '<div class="an-bond-mem-body"></div>' +
      '<div class="an-bond-mem-extra" hidden></div>' +
      '<div class="an-bond-mem-foot">' +
        '<span class="an-bond-mem-round">الجولة ١</span>' +
        '<button type="button" class="an-bond-mem-reset">ابدأ من الأول</button>' +
      '</div>';
    host.appendChild(root);

    var body = root.querySelector('.an-bond-mem-body');
    var barI = root.querySelector('.an-bond-mem-bar > i');
    var cntB = root.querySelector('.an-bond-mem-count b');
    var roundEl = root.querySelector('.an-bond-mem-round');

    var sess = opts.fresh ? newState() : loadState();
    var cur = null;
    var locked = false;
    var timer = null;
    var seq = 0;
    var rm = reducedMotion();

    if (!sess.pass.length) buildPass(sess);

    function paintProgress() {
      var m = masteredCount(sess);
      cntB.textContent = ar(m);
      barI.style.transform = 'scaleX(' + (m / ITEMS.length).toFixed(4) + ')';
      roundEl.textContent = 'الجولة ' + ar(sess.round);
    }

    function showDone() {
      clearTimeout(timer);
      body.innerHTML =
        '<div class="an-bond-mem-done">' +
          '<h3>خلصت الحفظ</h3>' +
          '<p>حفظت ' + ar(ITEMS.length) + ' من ' + ar(ITEMS.length) + '.<br>' +
          'كل رمز وكل صيغة في الوحدة الأولى بقت معاك.</p>' +
          '<button type="button" data-act="again">راجع تاني من الأول</button>' +
        '</div>';
      var b = body.querySelector('[data-act="again"]');
      if (b) b.addEventListener('click', function () {
        sess = newState(); buildPass(sess); paintProgress(); next();
      });
    }

    function endPass() {
      if (masteredCount(sess) >= ITEMS.length) { showDone(); return; }
      sess.round++;
      buildPass(sess);
      paintProgress();
      next();
    }

    function next() {
      locked = false;
      clearTimeout(timer);
      var guard = 0;
      while (guard++ <= ITEMS.length + 16) {
        if (sess.idx >= sess.pass.length) { endPass(); return; }
        var id = sess.pass[sess.idx++];
        var item = itemById(id);
        if (item && !sess.mastered[item.id]) { renderCard(item); return; }
      }
      endPass();
    }

    function looksSym(s) { return /^[A-Za-z]/.test(s); }

    function renderCard(item) {
      seq++;
      cur = questionFor(item, (seq * 2654435761) >>> 0);

      var html =
        '<div class="an-bond-mem-card">' +
          '<div class="an-bond-mem-q">' + esc(cur.label) + '</div>' +
          '<div class="an-bond-mem-prompt' + (cur.promptIsSym ? ' is-sym' : '') + '">' + esc(cur.prompt) + '</div>' +
        '</div>' +
        '<div class="an-bond-mem-opts">' +
          cur.opts.map(function (o) {
            return '<button type="button" class="an-bond-mem-opt' +
              (looksSym(o) ? ' is-sym' : '') + '" data-i="' + o + '">' + esc(o) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="an-bond-mem-fb" aria-live="polite"></div>' +
        '<button type="button" class="an-bond-mem-next">كمّل</button>';

      body.innerHTML = html;

      var opts_ = body.querySelectorAll('.an-bond-mem-opt');
      for (var i = 0; i < opts_.length; i++) opts_[i].addEventListener('click', onPick);
      body.querySelector('.an-bond-mem-next').addEventListener('click', next);
      paintProgress();
    }

    function scheduleReview(id) {
      if (sess.mastered[id]) return;
      for (var k = sess.idx; k < sess.pass.length; k++) { if (sess.pass[k] === id) return; }
      var at = Math.min(sess.idx + 3, sess.pass.length);
      sess.pass.splice(at, 0, id);
    }

    function onPick(ev) {
      if (locked || !cur) return;
      locked = true;
      var btn = ev.currentTarget;
      var val = btn.textContent;
      var item = cur.item;
      var right = (val === cur.correct);

      var opts_ = body.querySelectorAll('.an-bond-mem-opt');
      for (var i = 0; i < opts_.length; i++) {
        opts_[i].disabled = true;
        if (opts_[i].textContent === cur.correct) opts_[i].classList.add('is-ok');
      }
      if (!right) btn.classList.add('is-bad');

      sess.seen++;
      var fb = body.querySelector('.an-bond-mem-fb');
      var symHtml = '<span class="an-bond-mem-ans">' + esc(item.sym) + '</span>';
      var hint = '<span class="an-bond-mem-hint">' + esc(item.ar) + ' — ' + esc(item.hint) + '</span>';

      if (right) {
        sess.right++;
        var firstInRound = (sess.okRound[item.id] !== sess.round);
        if (firstInRound) {
          sess.okRound[item.id] = sess.round;
          sess.streakRounds[item.id] = (sess.streakRounds[item.id] || 0) + 1;
        }
        var nowMastered = sess.streakRounds[item.id] >= 2;
        if (nowMastered && !sess.mastered[item.id]) {
          sess.mastered[item.id] = true;
          fb.innerHTML = '<span class="ok">صح. حفظتها ✔</span>' + hint;
        } else {
          fb.innerHTML = '<span class="ok">صح ✔</span>' + hint;
          if (!firstInRound) scheduleReview(item.id);
        }
      } else {
        sess.streakRounds[item.id] = 0;
        sess.okRound[item.id] = 0;
        sess.wrongThis[item.id] = true;
        fb.innerHTML = '<span class="bad">غلط. الصح ' + symHtml + '</span>' + hint;
        scheduleReview(item.id);
      }

      saveState(sess);
      paintProgress();

      var nb = body.querySelector('.an-bond-mem-next');
      if (rm) {
        nb.classList.add('on');
      } else {
        timer = setTimeout(function () {
          if (nb && nb.parentNode) next();
        }, right ? 750 : 1600);
      }
    }

    root.querySelector('.an-bond-mem-reset').addEventListener('click', function () {
      sess = newState();
      saveState(sess);
      buildPass(sess);
      paintProgress();
      next();
    });

    try {
      var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      var onMq = function () { rm = mq.matches; };
      if (mq.addEventListener) mq.addEventListener('change', onMq);
      else if (mq.addListener) mq.addListener(onMq);
    } catch (e) {}

    paintProgress();
    next();

    return {
      root: root,
      version: VERSION,
      state: function () {
        return { mastered: masteredCount(sess), total: ITEMS.length, round: sess.round, seen: sess.seen, right: sess.right };
      },
      reset: function () { sess = newState(); saveState(sess); buildPass(sess); paintProgress(); next(); },
      destroy: function () { clearTimeout(timer); if (root.parentNode) root.parentNode.removeChild(root); }
    };
  }

  /* ------------------------------------------------------------- التسجيل */

  /* مكان محجوز لطبقة الزيادة (اختيارية، خارج المنهج) — فاضي ومخفي دلوقتي.
     لما تتوافق: تتحط البطاقات الإضافية جوّه .an-bond-mem-extra وبتتفتح بـ hidden=false،
     ومش بتتضاف لعدّاد الحفظ ولا لـ ITEMS. */
  var EXTRA_SLOT = '.an-bond-mem-extra';

  var api = {
    version: VERSION,
    mount: mount,
    items: ITEMS,
    series: SERIES,
    ions: IONS,
    compounds: COMPOUNDS,
    total: ITEMS.length,
    extraSlot: EXTRA_SLOT,
    hasExtra: false
  };
  window.AzharChemMemory = api;

  /* تركيب تلقائي لأي حاوية عليها data-an-chem-memory */
  var mounted = typeof WeakSet === 'function' ? new WeakSet() : null;
  function scan() {
    var nodes = document.querySelectorAll('[data-an-chem-memory]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (mounted && mounted.has(el)) continue;
      if (el.getAttribute('data-an-chem-mem-ready') === '1') continue;
      el.setAttribute('data-an-chem-mem-ready', '1');
      if (mounted) mounted.add(el);
      try { mount(el); } catch (e) { el.setAttribute('data-an-chem-mem-err', String(e && e.message || e)); }
    }
  }
  function boot() {
    scan();
    if (typeof MutationObserver === 'function') {
      var mo = new MutationObserver(function () { scan(); });
      mo.observe(document.documentElement, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
