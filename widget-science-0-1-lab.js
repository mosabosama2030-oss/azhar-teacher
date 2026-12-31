/* =====================================================================
   widget-science-0-1-lab — معمل أروي: الدرس الثاني «تفاعلات الاحتراق والتلوث البيئي»
   الدرس: science:0:1 (الوحدة الأولى — ص ١٥ – ٢٤)
   ست محطات، كل محطة بتتعمل بإيدها: تسحب، توصّل، تشغّل، تختار، تصلّح.
   كل معادلة وكل رمز لاتيني جوه عنصر لوحده بـdirection:ltr;unicode-bidi:isolate.
   المصادر: كتاب العلوم — الثالث الإعدادي — الترم الأول، ص ١٦–٢٣ (مكتوبة مع كل خطوة).
   ملف مستقل تمامًا: مفيش مكتبات خارجية، ومفيش أي تعديل على ملفات المحرك.
   الاستخدام: <div data-science-widget="widget-science-0-1-lab"></div>
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });

/* تحت ٧٢٠px مفيش سحب: ضغط على الكارت يختاره، وضغط على الركن يحطه.
السبب إن touch-action:none على كارت جوه صفحة طويلة بيمنع سكرول الصفحة. */
function isMobile() { try { return window.matchMedia('(max-width:720px)').matches; } catch (e) { return false; } }
  if (!NS.widgets) NS.widgets = {};

  var ID = 'widget-science-0-1-lab';
  var LESSON = 'science:0:1';

  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  /* رمز أو معادلة لاتينية: عنصر لوحده معزول الاتجاه */
  function ltr(txt) { return '<span class="ltr" dir="ltr">' + txt + '</span>'; }

  /* ------------------------------- CSS ------------------------------- */
  var CSS = [
    '.azl{--green:#0c3a2d;--green2:#15523f;--gold:#c8a53c;--cream:#f7f4ec;--ink:#12211b;--muted:#6c7c74;',
    '--line:#e6e1d3;--ok:#2f7d5d;--bad:#b4452f;--warn:#b7791f;font-family:"Cairo","Segoe UI",Tahoma,sans-serif;',
    'direction:rtl;background:#fff;border:1px solid var(--line);border-radius:22px;padding:16px 16px 14px;color:var(--ink);}',
    '.azl *{box-sizing:border-box;}',
    '.azl .ltr{direction:ltr;unicode-bidi:isolate;display:inline-block;font-family:"Segoe UI",Tahoma,sans-serif;font-weight:700;}',
    '.azl .hd{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:2px;}',
    '.azl .tag{background:var(--cream);border:1px solid var(--line);color:var(--green);font-size:11px;padding:3px 9px;border-radius:999px;}',
    '.azl .ttl{font-weight:700;font-size:15.5px;color:var(--green);}',
    '.azl .sb{font-size:12.5px;color:var(--muted);margin:4px 0 12px;line-height:1.8;}',
    '.azl .steps{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px;}',
    '.azl .dot{flex:1 1 40px;height:8px;border-radius:999px;background:#eee9db;position:relative;overflow:hidden;}',
    '.azl .dot i{position:absolute;inset:0;width:0;background:linear-gradient(90deg,var(--gold),#efdca6);transition:width .35s;}',
    '.azl .dot.done i{width:100%;}',
    '.azl .dot.now{outline:2px solid #efdca6;outline-offset:2px;}',
    '.azl .tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;}',
    '.azl .tab{display:inline-flex;align-items:center;justify-content:center;min-height:28px;font:inherit;font-size:11.5px;border:1px solid var(--line);background:#fbf9f3;color:var(--green);',
    'border-radius:999px;padding:4px 10px;cursor:pointer;line-height:1.4;}',
    '.azl .tab[disabled]{opacity:.42;cursor:not-allowed;}',
    '.azl .tab.on{background:var(--green);border-color:var(--green);color:#fff;}',
    '.azl .panel{background:#fbfaf6;border:1px solid var(--line);border-radius:16px;padding:12px;}',
    '.azl .pttl{font-size:13.5px;font-weight:700;color:var(--green);margin-bottom:4px;}',
    '.azl .phint{font-size:12px;color:var(--muted);line-height:1.75;margin-bottom:10px;}',
    '.azl .fb{font-size:12.5px;line-height:1.85;border-radius:12px;padding:10px 12px;margin-top:10px;display:none;}',
    '.azl .fb.show{display:block;}',
    '.azl .fb.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azl .fb.bad{background:#fdf1ee;border:1px solid #f2d3cb;color:#8e3a28;}',
    '.azl .fb.tip{background:#fdf6e3;border:1px solid #e6d29a;color:#5a4a1e;}',
    '.azl .src{font-size:11px;color:var(--muted);margin-top:8px;}',
    '.azl .next{font:inherit;margin-top:10px;background:var(--green);color:#fff;border:0;border-radius:12px;',
    'padding:9px 16px;font-size:13px;cursor:pointer;}',
    '.azl .next[disabled]{background:#cfd8d3;cursor:not-allowed;}',
    /* ---- محطة ١: مثلث الاشتعال ٢.٥D ---- */
    '.azl .pyramid-wrap{display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start;}',
    '.azl .pyramid{flex:1 1 240px;min-width:220px;perspective:800px;}',
    '.azl .pyramid svg{width:100%;height:auto;transform:rotateX(14deg);transform-style:preserve-3d;',
    'filter:drop-shadow(0 10px 14px rgba(12,58,45,.18));}',
    '.azl .sector{cursor:pointer;transition:opacity .25s,stroke .2s,stroke-width .2s;stroke:#fff;stroke-width:2;stroke-linejoin:round;}',
    '.azl .sector.off{opacity:.92;stroke:#f7fdfa;stroke-width:2;stroke-dasharray:7 6;}',
    '.azl .pyramid-wrap.dragging .sector.off{stroke:var(--gold);}',
    '.azl .sector.hot{stroke:var(--gold);stroke-width:4;stroke-dasharray:none;filter:drop-shadow(0 0 7px rgba(214,158,46,.95));}',
    '.azl .sector.filled{opacity:1;}',
    '.azl .chips{display:flex;flex-direction:column;gap:8px;min-width:150px;flex:1 1 150px;}',
    '.azl .chip{position:relative;display:flex;align-items:center;gap:9px;border:1px solid #d5e2dc;background:#fff;border-radius:14px;',
    'padding:10px 13px 10px 13px;font-size:12.5px;font-weight:700;color:var(--green);cursor:grab;touch-action:pan-y;user-select:none;',
    'box-shadow:0 2px 5px rgba(12,58,45,.10),0 10px 18px -12px rgba(12,58,45,.45);transition:transform .15s,box-shadow .15s;}',
    '.azl .chip:active{cursor:grabbing;transform:translateY(-1px);}',
    '.azl .chip.sel{box-shadow:0 0 0 2px var(--gold),0 10px 18px -12px rgba(12,58,45,.45);}',
    '.azl .chip.used{opacity:.35;cursor:default;box-shadow:none;}',
    '.azl .chip .grip{flex:0 0 9px;width:9px;height:22px;border-radius:3px;',
    'background-image:radial-gradient(circle,#9db3aa 1.3px,transparent 1.6px);background-size:5px 6px;background-position:0 1px;background-repeat:repeat;}',
    '.azl .chip .ic{width:auto;height:auto;background:none;border-radius:0;display:inline-block;font-size:15px;line-height:1;color:inherit;}',
    '.azl .ghost,.ghost{position:fixed;z-index:9999;pointer-events:none;opacity:.92;transform:translate(-50%,-50%);}',
    '.azl .flame-c{position:relative;}',
    '.azl .flame{position:absolute;left:50%;top:46%;width:26px;height:44px;transform:translate(-50%,-50%);',
    'border-radius:50% 50% 46% 46%/62% 62% 38% 38%;background:radial-gradient(circle at 50% 70%,#fff3c4,#ffb020 55%,#e2580c);',
    'opacity:0;transition:opacity .3s;animation:azlflick 1.1s infinite ease-in-out;}',
    '.azl .flame.on{opacity:1;}',
    '@keyframes azlflick{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-54%) scale(1.07,.94)}}',
    /* ---- محطة ٢: توصيل ---- */
    '.azl .connect{position:relative;display:flex;gap:64px;justify-content:space-between;}',
    '.azl .col{display:flex;flex-direction:column;gap:8px;flex:1 1 0;min-width:0;}',
    '.azl .cell{display:flex;align-items:center;justify-content:flex-start;min-height:40px;font:inherit;font-size:12px;border:1px solid var(--line);background:#fff;border-radius:11px;padding:7px 10px 13px;',
    'cursor:pointer;color:var(--ink);text-align:right;line-height:1.25;}',
    '.azl .cell.sel{outline:2px solid var(--gold);}',
    '.azl .cell.ok{background:#eef7f2;border-color:#a9d6c1;}',
    '.azl .cell.bad{background:#fdf1ee;border-color:#e3b9ae;}',
    '.azl .lines{position:absolute;inset:0;pointer-events:none;z-index:0;}',
    '.azl .col{position:relative;z-index:1;}',
    /* ---- محطة ٣: الموقد ---- */
    '.azl .burner{display:flex;gap:14px;flex-wrap:wrap;align-items:center;}',
    '.azl .scene{flex:1 1 210px;min-width:190px;max-width:260px;}',
    '.azl .scene svg{width:100%;height:auto;display:block;border-radius:14px;box-shadow:inset 0 0 0 1px var(--line);}',
                                '.azl .ctlbox{flex:1 1 200px;min-width:180px;}',
    '.azl .ctlbox label{display:flex;justify-content:space-between;font-size:12.5px;font-weight:700;color:var(--green2);margin-bottom:8px;}',
    '.azl .ctlbox output{color:var(--gold);font-variant-numeric:tabular-nums;}',
    '.azl input[type=range]{width:100%;accent-color:var(--green2);}',
    '.azl .btnrow{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;}',
    '.azl .btn{display:inline-flex;align-items:center;justify-content:center;min-height:34px;font:inherit;font-size:12.5px;border-radius:11px;padding:6px 14px;cursor:pointer;border:1px solid var(--green2);',
    'background:var(--green2);color:#fff;line-height:1.4;}',
    '.azl .btn.ghost{background:#fff;color:var(--green2);}',
    /* ---- محطة ٤/٦: اختيار ---- */
    '.azl .q{margin-bottom:12px;}',
    '.azl .qt{font-size:13px;font-weight:700;line-height:1.75;margin-bottom:8px;}',
    '.azl .opt{display:flex;align-items:center;justify-content:flex-start;width:100%;min-height:38px;text-align:right;border:1px solid #ded8c6;background:#fffdf7;border-radius:11px;',
    'padding:8px 12px 14px;margin-bottom:7px;font:inherit;font-size:12.5px;cursor:pointer;color:var(--ink);line-height:1.25;}',
    '.azl .opt:hover{background:#fdfcf8;}',
    '.azl .opt.ok{background:var(--ok);border-color:var(--ok);color:#fff;}',
    '.azl .opt.bad{background:#fdf1ee;border-color:var(--bad);color:var(--bad);}',
    /* ---- محطة ٥: تصلّح ---- */
    '.azl .fixgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px;}',
    '.azl .switches{display:flex;flex-direction:column;gap:8px;}',
    '.azl .sw{display:flex;align-items:center;gap:8px;border:1px solid var(--line);background:#fff;border-radius:11px;padding:8px 10px;',
    'font-size:12.5px;cursor:pointer;line-height:1.6;}',
    '.azl .sw input{accent-color:var(--green2);width:16px;height:16px;}',
    '.azl .sw.on{background:#eef7f2;border-color:#a9d6c1;}',
    '.azl .meters{background:linear-gradient(180deg,#0b2f25,#0c3a2d);border-radius:14px;padding:12px;color:#fff;}',
    '.azl .mtr{margin-bottom:9px;}',
    '.azl .mtr .nm{display:flex;justify-content:space-between;font-size:11.5px;color:#cfe6dc;margin-bottom:4px;}',
    '.azl .mtr .bar{height:9px;background:rgba(255,255,255,.15);border-radius:999px;overflow:hidden;}',
    '.azl .mtr .bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#b4452f,#e07a5f);transition:width .45s;}',
    '.azl .mtr .bar i.low{background:linear-gradient(90deg,#2f7d5d,#7bc4a2);}',
    '.azl .verdict{font-size:12px;margin-top:8px;color:#efdca6;line-height:1.7;}',
    '.azl .fin{background:linear-gradient(135deg,#0c3a2d,#15523f);color:#fff;border-radius:16px;padding:14px;margin-top:12px;display:none;}',
    '.azl .fin.show{display:block;}',
    '.azl .fin b{color:#efdca6;}',
    '.azl .fin ul{margin:8px 0 0;padding-inline-start:20px;line-height:1.9;font-size:12.5px;}',
    '@media (max-width:520px){.azl .fixgrid{grid-template-columns:1fr}.azl .connect{flex-direction:column;gap:8px}.azl .lines{display:none}}'
  ].join('');

  /* ---------------------------- البيانات ---------------------------- */
  var SECTORS = [
    { kind: 'fuel', label: 'وقود', sub: 'مادة قابلة للاشتعال', pts: '100,12 12,172 100,118', color: '#c8a53c' },
    { kind: 'heat', label: 'حرارة', sub: 'مصدر اشتعال', pts: '100,12 188,172 100,118', color: '#c0392b' },
    { kind: 'oxy', label: 'أكسجين', sub: 'من الهواء', pts: '12,172 188,172 100,118', color: '#2b6cb0' }
  ];

  var PAIRS = [
    { eq: '2Mg + O₂ → 2MgO', ans: 'أكسيد ماغنسيوم أبيض', page: 'ص ١٧', why: 'الماغنسيوم فلز يحترق بضوء أبيض ساطع وينتج أكسيد الماغنسيوم.' },
    { eq: 'C + O₂ → CO₂', ans: 'ثاني أكسيد كربون', page: 'ص ١٨', why: 'الفحم لافلز يتوهج في الهواء ويتصاعد ثاني أكسيد الكربون.' },
    { eq: 'CH₄ + 2O₂ (أكسجين وفير)', ans: 'CO₂ + 2H₂O', page: 'ص ١٩', why: 'احتراق تام: أكسجين كافٍ، فالنواتج ثاني أكسيد كربون وبخار ماء وطاقة كبيرة.' },
    { eq: 'CH₄ + O₂ (أكسجين قليل)', ans: 'C + 2H₂O', page: 'ص ١٩', why: 'احتراق غير تام: نقص الأكسجين يطلّع الكربون (سخام) مع بخار الماء، والطاقة أقل.' }
  ];

  var RUN_Q = {
    q: 'اللهب أصفر وعمل سخام أسود على قاعدة الأنبوبة. إيه اللي حصل؟',
    opts: ['احتراق تام لأن الأكسجين وفير', 'احتراق غير تام لأن الأكسجين أقل من اللازم', 'الوقود كان فيه ماء'],
    ans: 1,
    why: 'الكتاب ص ١٨: فتحة هواء ضيقة معناها أكسجين أقل، فيطلع لهب أصفر وسخام أسود من الكربون غير المحترق على قاعدة الأنبوبة.'
  };

  var IDENT = [
    {
      q: 'عايزة تتأكدي إن في بخار ماء بين نواتج الاحتراق. تستخدمي إيه؟',
      opts: ['ماء الجير الرائق', 'ورقة كلوريد الكوبلت اللامائي', 'صبغة دوار الشمس'],
      ans: 1,
      why: 'ص ٢٠: بخار الماء بيتكثف بمساعدة الثلج إلى ماء، والماء بيحوّل ورقة كلوريد الكوبلت اللامائي من الأزرق الباهت إلى الوردي.'
    },
    {
      q: 'وعايزة تتأكدي إن في ثاني أكسيد كربون؟',
      opts: ['ماء الجير الرائق يتعكر', 'السخام يزيد', 'اللهب يبقى أزرق'],
      ans: 0,
      why: 'ص ٢٠: ماء الجير الرائق بيتعكر لتفاعله مع ثاني أكسيد الكربون.'
    },
    {
      q: 'على موقد البوتاجاز: اللهب أصفر وبي سوّد الحلة. أول حاجة تعمليها؟',
      opts: ['تزوّدي الغاز للآخر', 'تنضفي فتحات اللهب وتضبطي دخول الهوا', 'تحطي مية على اللهب'],
      ans: 1,
      why: 'ص ٢٠: اللهب الأصفر دليل على نقص الأكسجين واحتراق غير تام ينتج أول أكسيد كربون سام وسخام، والحل تنظيف فتحات اللهب أو ضبط دخول الهواء.'
    }
  ];

  var FIXES = [
    { id: 'service', label: 'صيانة المحرك بانتظام', cuts: { co: 25, nox: 10, soot: 20 }, page: 'ص ٢٢' },
    { id: 'cat', label: 'المحول الحفزي (علبة البيئة)', cuts: { co: 45, nox: 55, soot: 10 }, page: 'ص ٢٢' },
    { id: 'fuel', label: 'وقود أنظف: غاز طبيعي أو كهرباء', cuts: { co: 20, nox: 25, soot: 50 }, page: 'ص ٢٢' }
  ];

  var FINAL_Q = [
    {
      q: '٤ جزيئات ميثان تُحرق احتراقًا تامًا. كم جزيء أكسجين لازم؟',
      opts: ['٤', '٦', '٨'],
      ans: 2,
      why: 'ص ٢٤ (سؤال ٢) ومعادلة ص ١٩: CH₄ + 2O₂ → CO₂ + 2H₂O، النسبة ١ : ٢، فأربع جزيئات محتاجة ٨ جزيئات أكسجين.'
    },
    {
      q: 'غاز بين اللون وذو رائحة نفاذة وينتج عن احتراق شوائب في الوقود الحفري؟',
      opts: ['أكسيد النيتريك', 'ثاني أكسيد الكبريت', 'ثاني أكسيد النيتروجين'],
      ans: 2,
      why: 'ص ٢١: ثاني أكسيد النيتروجين بني محمر ذو رائحة نفاذة خانقة، وينتج من أكسدة أكسيد النيتريك. أما ثاني أكسيد الكبريت فعديم اللون.'
    },
    {
      q: 'يحتوي رأس عود الثقاب على ...',
      opts: ['كلورات بوتاسيوم وفوسفور أحمر ومسحوق زجاج', 'أكسيد زئبق ومسحوق زجاج', 'كلوريد صوديوم وكبريت'],
      ans: 0,
      why: 'ص ١٧: رأس العود فيه كلورات البوتاسيوم (عامل مؤكسد سريع الاشتعال) مع مواد لاصقة ومسحوق زجاج أو رمل، والفوسفور الأحمر في جانب العلبة. الاختيار الصحيح في ص ٢٤ هو فوسفور أحمر ومسحوق زجاج.'
    }
  ];

  /* ---------------------------- الحالة ---------------------------- */
  var state = {
    step: 1,
    done: { 1: false, 2: false, 3: false, 4: false, 5: false, 6: false }
  };

  /* ---------------------------- البناء ---------------------------- */
  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azl-css')) {
      var st = document.createElement('style');
      st.id = 'azl-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    root.innerHTML = '';
    state = { step: 1, done: { 1: false, 2: false, 3: false, 4: false, 5: false, 6: false } };

    var box = h('div', 'azl');

    var hd = h('div', 'hd');
    hd.appendChild(h('span', 'tag', 'معمل أروي · ٦ محطات'));
    hd.appendChild(h('span', 'ttl', 'تفاعلات الاحتراق والتلوث البيئي'));
    box.appendChild(hd);
    box.appendChild(h('div', 'sb', 'كل محطة بتتعمل بإيدك: تسحبي، توصّلي، تشغّلي، تختاري، وتصلّحي. المحطة اللي بعدها بتفتح لما تخلّصي اللي قبلها.'));

    var dots = h('div', 'steps');
    var dotsEls = [];
    for (var i = 1; i <= 6; i++) {
      var d = h('div', 'dot');
      d.appendChild(h('i'));
      dots.appendChild(d);
      dotsEls.push(d);
    }
    box.appendChild(dots);

    var tabs = h('div', 'tabs');
    var tabEls = [];
    var names = ['١ مثلث الاشتعال', '٢ وصّلي النواتج', '٣ شغّلي الموقد', '٤ اكشفي النواتج', '٥ صلّحي العادم', '٦ اختبار سريع'];
    names.forEach(function (nm, k) {
      var t = h('button', 'tab', nm);
      t.type = 'button';
      t.setAttribute('data-step', String(k + 1));
      t.addEventListener('click', function () { go(k + 1); });
      tabs.appendChild(t);
      tabEls.push(t);
    });
    box.appendChild(tabs);

    var panel = h('div', 'panel');
    box.appendChild(panel);

    var fin = h('div', 'fin');
    box.appendChild(fin);

    function paint() {
      tabEls.forEach(function (t, k) {
        var n = k + 1;
        t.className = 'tab' + (n === state.step ? ' on' : '');
        t.disabled = !(n === 1 || state.done[n - 1] || state.done[n]);
      });
      dotsEls.forEach(function (d, k) {
        var n = k + 1;
        d.className = 'dot' + (state.done[n] ? ' done' : '') + (n === state.step ? ' now' : '');
        if (state.done[n]) d.firstChild.style.width = '100%';
      });
      var finished = Object.keys(state.done).every(function (k) { return state.done[k]; });
      fin.className = 'fin' + (finished ? ' show' : '');
      if (finished) {
        fin.innerHTML = '<b>خلّصتي الست محطات.</b> الفكرة اللي بتجمعهم كلهم: ' +
          'الاحتراق محتاج وقود وأكسجين وحرارة، وكمية الأكسجين بتحدد إذا كان الاحتراق تام ولا غير تام، ' +
          'والنواتج هي اللي بتحدد التلوث، وكل حل بيقلل ناتج معيّن:' +
          '<ul><li>أكسجين كافٍ = ' + ltr('CO₂') + ' + بخار ماء + طاقة كبيرة (ص ١٩).</li>' +
          '<li>أكسجين ناقص = ' + ltr('CO') + ' السام أو سخام الكربون + طاقة أقل (ص ١٩).</li>' +
          '<li>المحول الحفزي والفلاتر وغسل الغازات الحمضية بيقللوا اللي بيخرج للهوا (ص ٢٢ – ٢٣).</li></ul>';
      }
    }

    function markDone(n) { state.done[n] = true; paint(); }

    function go(n) {
      if (!(n === 1 || state.done[n - 1] || state.done[n])) return;
      state.step = n;
      panel.innerHTML = '';
      ({ 1: stationTriangle, 2: stationConnect, 3: stationBurner, 4: stationIdentify, 5: stationFix, 6: stationFinal }[n])(panel, markDone);
      paint();
    }

    box.appendChild(h('div', 'src', 'المصدر: كتاب العلوم — الصف الثالث الإعدادي — الترم الأول ٢٠٢٦/٢٠٢٧ — ص ١٦ – ٢٤.'));

    root.appendChild(box);
    go(1);
    paint();
  }

  /* --------------------- محطة ١: سحب مثلث الاشتعال --------------------- */
  function stationTriangle(panel, done) {
    panel.appendChild(h('div', 'pttl', isMobile() ? 'المحطة ١ — دوسي على العنصر وبعدين على ركنه في مثلث الاشتعال' : 'المحطة ١ — اسحبي كل عنصر على ركنه في مثلث الاشتعال'));
    panel.appendChild(h('div', 'phint', isMobile() ? 'دوسي على الوقود والأكسجين والحرارة، وبعدين دوسي على ركنه في المثلث. جرّبي كمان تشيلي واحد منهم وتشوفي النار بتحصل له إيه.' : 'اسحبي الوقود والأكسجين والحرارة لمكانهم. جرّبي كمان تشيلي واحد منهم وتشوفي النار بتحصل له إيه.'));

    var wrap = h('div', 'pyramid-wrap');
    var pyr = h('div', 'pyramid flame-c');

    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 200 190');
    var filled = { fuel: false, heat: false, oxy: false };

    SECTORS.forEach(function (s) {
      var p = document.createElementNS(svgNS, 'polygon');
      p.setAttribute('points', s.pts);
      p.setAttribute('fill', s.color);
      p.setAttribute('class', 'sector off');
      p.setAttribute('data-slot', s.kind);
      svg.appendChild(p);
      var t = document.createElementNS(svgNS, 'text');
      t.setAttribute('x', s.kind === 'oxy' ? '100' : (s.kind === 'fuel' ? '58' : '142'));
      t.setAttribute('y', s.kind === 'oxy' ? '158' : '126');
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('font-size', '12');
      t.setAttribute('font-weight', '700');
      t.setAttribute('fill', '#fff');
      t.setAttribute('direction', 'rtl');
      t.textContent = s.label;
      svg.appendChild(t);
    });

    pyr.appendChild(svg);
    var flame = h('div', 'flame');
    pyr.appendChild(flame);
    wrap.appendChild(pyr);

    var chips = h('div', 'chips');
    var chipEls = {};
    SECTORS.forEach(function (s) {
      var c = h('div', 'chip');
      var ic = h('span', 'ic', s.kind === 'fuel' ? '⛽' : (s.kind === 'heat' ? '🔥' : 'O₂'));
      c.appendChild(ic);
      var tx = h('span', null, s.label + ' — ' + s.sub);
      c.appendChild(tx);
      var grip = h('span', 'grip');
      grip.setAttribute('aria-hidden', 'true');
      c.appendChild(grip);
      c.setAttribute('data-chip', s.kind);
      c.setAttribute('role', 'button');
      c.setAttribute('tabindex', '0');
      c.setAttribute('title', isMobile() ? 'دوسي على الكارت وبعدين على ركنه في المثلث' : 'اسحبي الكارت على ركنه في المثلث');
      chips.appendChild(c);
      chipEls[s.kind] = c;
    });
    wrap.appendChild(chips);
    panel.appendChild(wrap);

    var fb = h('div', 'fb tip show');
    fb.textContent = 'ابدئي بسحب عنصر واحد على الركن بتاعه في المثلث.';
    panel.appendChild(fb);

    var selected = null, ghost = null;

    function slotAt(x, y) {
      var list = (document.elementsFromPoint ? document.elementsFromPoint(x, y) : [document.elementFromPoint(x, y)]);
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (!el || !el.closest) continue;
        var p = el.closest('[data-slot]');
        if (p) return p;
      }
      // fallback: nearest empty sector whose box contains the point (with slack)
      var best = null, bestD = 70;
      Array.prototype.forEach.call(svg.querySelectorAll('[data-slot]'), function (p) {
        var r = p.getBoundingClientRect();
        var dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom);
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < bestD) { bestD = d; best = p; }
      });
      return best;
    }

    function place(kind) {
      if (!kind || filled[kind]) return;
      filled[kind] = true;
      var poly = svg.querySelector('[data-slot="' + kind + '"]');
      if (poly) { poly.classList.remove('off'); poly.classList.add('filled'); }
      chipEls[kind].classList.add('used');
      chipEls[kind].classList.remove('sel');
      var all = filled.fuel && filled.heat && filled.oxy;
      flame.classList.toggle('on', all);
      if (all) {
        fb.className = 'fb ok show';
        fb.innerHTML = 'النار اشتعلت: التلات عناصر موجودين مع بعض (ص ١٦). ' +
          'دلوقتي دوسي على أي ركن عشان تشيليه، وشوفي الاشتعال بيموت ليه.';
        done(1);
      } else {
        var left = !filled.fuel ? 'الوقود' : (!filled.heat ? 'الحرارة' : 'الأكسجين');
        fb.className = 'fb tip show';
        fb.textContent = 'ناقص ' + left + ' — من غير التلاتة مع بعض مفيش احتراق.';
      }
    }

    function remove(kind) {
      if (!filled[kind]) return;
      filled[kind] = false;
      var poly = svg.querySelector('[data-slot="' + kind + '"]');
      if (poly) { poly.classList.add('off'); poly.classList.remove('filled'); }
      chipEls[kind].classList.remove('used');
      flame.classList.remove('on');
      fb.className = 'fb tip show';
      fb.textContent = 'شيلنا ' + (kind === 'fuel' ? 'الوقود' : kind === 'heat' ? 'الحرارة' : 'الأكسجين') +
        ' فالنار انطفت. ده معنى مثلث الاشتعال: غياب أي عنصر بيمنع الاحتراق (ص ١٦).';
    }

    svg.addEventListener('click', function (ev) {
      var poly = ev.target.closest ? ev.target.closest('[data-slot]') : null;
      if (!poly) return;
      var kind = poly.getAttribute('data-slot');
      if (filled[kind]) remove(kind);
      else if (selected) { place(selected === kind ? kind : kind); selected = null; }
      else place(kind);
    });

    Object.keys(chipEls).forEach(function (kind) {
      var el = chipEls[kind];
      el.addEventListener('pointerdown', function (ev) {
        if (filled[kind]) return;
        selected = kind;
        Object.keys(chipEls).forEach(function (k) { chipEls[k].classList.remove('sel'); });
        el.classList.add('sel');
if (isMobile()) return; /* موبايل: الاختيار بس، والتحطيم بالضغط على الركن */
        wrap.classList.add('dragging');
        ghost = el.cloneNode(true);
        ghost.classList.add('ghost');
        ghost.style.width = el.offsetWidth + 'px';
        ghost.style.left = ev.clientX + 'px';
        ghost.style.top = ev.clientY + 'px';
        document.body.appendChild(ghost);
        try { el.setPointerCapture(ev.pointerId); } catch (e) {}
      });
      el.addEventListener('pointermove', function (ev) {
        if (!ghost) return;
        ghost.style.left = ev.clientX + 'px';
        ghost.style.top = ev.clientY + 'px';
        var slot = slotAt(ev.clientX, ev.clientY);
        Array.prototype.forEach.call(svg.querySelectorAll('[data-slot]'), function (p) {
          var on = !!slot && slot === p && p.getAttribute('data-slot') === kind && !filled[p.getAttribute('data-slot')];
          p.classList.toggle('hot', on);
        });
      });
      el.addEventListener('pointerup', function (ev) {
        Array.prototype.forEach.call(document.querySelectorAll('.ghost'), function (g) { g.remove(); });
        ghost = null;
        wrap.classList.remove('dragging');
        Array.prototype.forEach.call(svg.querySelectorAll('.sector.hot'), function (p) { p.classList.remove('hot'); });
        var poly = slotAt(ev.clientX, ev.clientY);
        if (poly && poly.getAttribute('data-slot') === kind) { place(kind); selected = null; }
      });
      el.addEventListener('pointercancel', function () {
        Array.prototype.forEach.call(document.querySelectorAll('.ghost'), function (g) { g.remove(); });
        ghost = null;
        wrap.classList.remove('dragging');
        Array.prototype.forEach.call(svg.querySelectorAll('.sector.hot'), function (p) { p.classList.remove('hot'); });
      });
    });

    panel.appendChild(h('div', 'src', 'ص ١٦ — مثلث الاشتعال (شكل ١): مادة قابلة للاشتعال + أكسجين + طاقة حرارية.'));
  }

  /* --------------------- محطة ٢: توصيل المعادلة بالنواتج --------------------- */
  function stationConnect(panel, done) {
    panel.appendChild(h('div', 'pttl', 'المحطة ٢ — وصّلي كل معادلة بالنواتج بتاعتها'));
    panel.appendChild(h('div', 'phint', 'دوسي على المعادلة الأول، وبعدين على النواتج. خدي بالك: معادلتين للميثان، والفرق بينهم كمية الأكسجين.'));

    var wrap = h('div', 'connect');
    var left = h('div', 'col'), right = h('div', 'col');
    var lines = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    lines.setAttribute('class', 'lines');
    wrap.appendChild(lines); wrap.appendChild(left); wrap.appendChild(right);
    panel.appendChild(wrap);

    var order = [0, 2, 1, 3];
    var rights = PAIRS.map(function (p, i) { return { i: i, txt: p.ans }; }).sort(function () { return Math.random() - 0.5; });

    var selL = null, matched = 0, mistakes = 0;
    var leftEls = {}, rightEls = {};

    PAIRS.forEach(function (p, i) {
      var b = h('button', 'cell');
      b.type = 'button';
      b.innerHTML = ltr(p.eq);
      b.addEventListener('click', function () {
        if (b.classList.contains('ok')) return;
        Object.keys(leftEls).forEach(function (k) { leftEls[k].classList.remove('sel'); });
        selL = i;
        b.classList.add('sel');
      });
      left.appendChild(b);
      leftEls[i] = b;
    });

    rights.forEach(function (r) {
      var b = h('button', 'cell', r.txt);
      b.type = 'button';
      b.addEventListener('click', function () {
        if (selL == null || b.classList.contains('ok')) return;
        if (selL === r.i) {
          b.classList.add('ok');
          leftEls[selL].classList.remove('sel');
          leftEls[selL].classList.add('ok');
          matched++;
          drawLines();
          fb.className = 'fb ok show';
          fb.innerHTML = 'صح — ' + PAIRS[r.i].why + ' (' + PAIRS[r.i].page + ')';
          if (matched === PAIRS.length) done(2);
        } else {
          mistakes++;
          b.classList.add('bad');
          fb.className = 'fb bad show';
          fb.textContent = 'مش دي. راجعي كمية الأكسجين في المعادلة: الأكسجين الوفير بيدي ثاني أكسيد كربون، والقليل بيدي كربون أو أول أكسيد كربون (ص ١٩).';
          setTimeout(function () { b.classList.remove('bad'); }, 900);
        }
        selL = null;
      });
      right.appendChild(b);
      rightEls[r.i] = b;
    });

    function drawLines() {
      var box = wrap.getBoundingClientRect();
      lines.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
      lines.innerHTML = '';
      PAIRS.forEach(function (p, i) {
        var a = leftEls[i].getBoundingClientRect();
        var b = rightEls[i].getBoundingClientRect();
        if (!a.width || !b.width) return;
        var l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        var aLeftOfB = (a.left + a.width / 2) < (b.left + b.width / 2);
        l.setAttribute('x1', (aLeftOfB ? a.right : a.left) - box.left);
        l.setAttribute('y1', a.top - box.top + a.height / 2);
        l.setAttribute('x2', (aLeftOfB ? b.left : b.right) - box.left);
        l.setAttribute('y2', b.top - box.top + b.height / 2);
        l.setAttribute('stroke', '#2f7d5d');
        l.setAttribute('stroke-width', '2.5');
        l.setAttribute('stroke-linecap', 'round');
        lines.appendChild(l);
      });
    }
    window.addEventListener('resize', drawLines);

    var fb = h('div', 'fb tip show');
    fb.textContent = 'دوسي على معادلة من اليمين، وبعدين على الناتج المناسب من الشمال.';
    panel.appendChild(fb);
    panel.appendChild(h('div', 'src', 'ص ١٧ – ١٩ — احتراق الماغنسيوم والفحم، والاحتراق التام وغير التام للميثان.'));
  }

  /* --------------------- محطة ٣: تشغيل موقد بنزن --------------------- */
  function stationBurner(panel, done) {
    panel.appendChild(h('div', 'pttl', 'المحطة ٣ — شغّلي الموقد وتحكّمي في فتحة الهواء'));
    panel.appendChild(h('div', 'phint', 'حرّكي فتحة الهواء وبعدين دوسي «أشعلي». شوفي لون اللهب، والسخام اللي بيترسب على قاعدة الأنبوبة.'));

    var wrap = h('div', 'burner');
    var scene = h('div', 'scene');
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 220 220');
    svg.setAttribute('role', 'img');
    var sootDots = '';
    for (var i = 0; i < 16; i++) {
      var cx = 90 + (i % 8) * 6;
      var cy = 92 + Math.floor(i / 8) * 7;
      sootDots += '<circle cx="' + cx + '" cy="' + cy + '" r="2.1" fill="#1b1b1b"/>';
    }
    svg.innerHTML = [
      '<defs>',
      '<linearGradient id="azl-bench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f6f4"/><stop offset="1" stop-color="#dde8e3"/></linearGradient>',
      '<linearGradient id="azl-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8ecf8"/><stop offset="1" stop-color="#9fcde8"/></linearGradient>',
      '</defs>',
      '<rect x="4" y="4" width="212" height="212" rx="16" fill="url(#azl-bench)"/>',
      '<text x="110" y="20" font-size="9" fill="#6c7c74" text-anchor="middle" direction="rtl">أنبوبة الاختبار</text>',
      '<path d="M84 28 h52 v50 a26 26 0 0 1 -52 0 z" fill="#ffffff" stroke="#b9c9c2" stroke-width="2"/>',
      '<path d="M86 58 h48 v20 a24 24 0 0 1 -48 0 z" fill="url(#azl-water)"/>',
      '<g class="b-soot" opacity="0">' + sootDots + '</g>',
      '<g class="b-flameg" opacity="0" transform="translate(110,140)"><path class="b-flame" d="M0 0 C -13 -16 -16 -36 0 -52 C 16 -36 13 -16 0 0 Z" fill="#ffb020"/></g>',
      '<rect x="97" y="138" width="26" height="7" rx="3" fill="#8d9a95"/>',
      '<rect x="104" y="145" width="12" height="37" fill="#9aa8a2"/>',
      '<rect x="86" y="182" width="48" height="12" rx="4" fill="#6f7d78"/>',
      '<rect class="b-air" x="96" y="155" width="28" height="8" rx="4" fill="#ffffff" stroke="#8d9a95"/>',
      '<path d="M166 100 H152 L128 109" fill="none" stroke="#b9c9c2" stroke-width="1"/>',
      '<path d="M156 128 H146 L126 158" fill="none" stroke="#b9c9c2" stroke-width="1"/>',
      '<circle cx="128" cy="109" r="1.8" fill="#b7791f"/>',
      '<circle cx="126" cy="158" r="1.8" fill="#6c7c74"/>',
      '<text x="214" y="103" font-size="9.5" fill="#b7791f" text-anchor="start" direction="rtl">لون اللهب</text>',
      '<text x="214" y="131" font-size="9.5" fill="#6c7c74" text-anchor="start" direction="rtl">فتحة الهواء</text>'
    ].join('');
    scene.appendChild(svg);
    wrap.appendChild(scene);

    var flameG = svg.querySelector('.b-flameg');
    var flamePath = svg.querySelector('.b-flame');
    var sootG = svg.querySelector('.b-soot');
    var airRect = svg.querySelector('.b-air');

    var ctl = h('div', 'ctlbox');
    var lab = h('label');
    lab.appendChild(h('span', null, 'فتحة الهواء'));
    var out = h('output', null, 'ضيقة (أكسجين قليل)');
    lab.appendChild(out);
    ctl.appendChild(lab);
    var rng = document.createElement('input');
    rng.type = 'range'; rng.min = '0'; rng.max = '100'; rng.step = '5'; rng.value = '20';
    ctl.appendChild(rng);
    var row = h('div', 'btnrow');
    var ignite = h('button', 'btn', 'أشعلي');
    ignite.type = 'button';
    var again = h('button', 'btn ghost', 'أعيدي');
    again.type = 'button';
    row.appendChild(ignite); row.appendChild(again);
    ctl.appendChild(row);
    wrap.appendChild(ctl);
    panel.appendChild(wrap);

    var fb = h('div', 'fb tip show');
    fb.textContent = 'اضبطي الهوا الأول، وبعدين أشعلي. جرّبي فتحة ضيقة وبعدين افتحيها للآخر وقارني اللهب والسخام.';
    panel.appendChild(fb);

    var lit = false;
    function paintFlame() {
      var air = Number(rng.value);
      var blue = air >= 65;
      out.textContent = air >= 65 ? 'مفتوحة (أكسجين كافٍ)' : (air >= 40 ? 'نصف مفتوحة' : 'ضيقة (أكسجين قليل)');
      flamePath.setAttribute('fill', blue ? '#4aa8ff' : (air >= 40 ? '#ffc247' : '#ff8a1f'));
      flameG.setAttribute('transform', 'translate(110,140) scale(' + (0.9 + air / 500).toFixed(3) + ',' + (0.78 + air / 170).toFixed(3) + ')');
      var w = 8 + air * 0.26;
      airRect.setAttribute('width', w.toFixed(1));
      airRect.setAttribute('x', (110 - w / 2).toFixed(1));
      sootG.setAttribute('opacity', lit && !blue ? '1' : '0');
      return blue;
    }
    rng.addEventListener('input', function () { paintFlame(); });

    ignite.addEventListener('click', function () {
      lit = true;
      flameG.setAttribute('opacity', '1');
      var blue = paintFlame();
      fb.className = 'fb ' + (blue ? 'ok' : 'tip') + ' show';
      if (blue) {
        fb.innerHTML = 'لهب أزرق: احتراق تام عند توافر كمية كافية من الأكسجين، والنواتج ثاني أكسيد كربون وبخار ماء وطاقة كبيرة، ' +
          'وقاعدة الأنبوبة تفضل نظيفة (ص ١٨ وص ٢٠).';
        done(3);
      } else {
        fb.innerHTML = 'لهب أصفر وسخام أسود على قاعدة الأنبوبة: ده احتراق غير تام بسبب نقص الأكسجين (ص ١٨). ' +
          'وعلى البوتاجاز الحالة دي بتطلّع أول أكسيد كربون سام وسخام على الأواني وكفاءة تسخين أقل (ص ٢٠).';
      }
    });
    again.addEventListener('click', function () {
      lit = false;
      flameG.setAttribute('opacity', '0');
      rng.value = '20';
      paintFlame();
      fb.className = 'fb tip show';
      fb.textContent = 'ابدئي من جديد: حرّكي فتحة الهواء ودوسي «أشعلي».';
    });

    var qbox = h('div', 'q');
    qbox.appendChild(h('div', 'qt', RUN_Q.q));
    var qf = h('div', 'fb');
    var answered = false;
    RUN_Q.opts.forEach(function (o, k) {
      var b = h('button', 'opt', o);
      b.type = 'button';
      b.addEventListener('click', function () {
        if (answered) return;
        if (k === RUN_Q.ans) {
          answered = true;
          b.className = 'opt ok';
          qf.className = 'fb ok show';
          qf.textContent = RUN_Q.why;
          done(3);
        } else {
          b.className = 'opt bad';
          qf.className = 'fb bad show';
          qf.textContent = 'لأ — افتحي فتحة الهواء وشوفي الفرق في لون اللهب والسخام، وبعدها ارجعي للاختيار.';
          setTimeout(function () { b.className = 'opt'; }, 1200);
        }
      });
      qbox.appendChild(b);
    });
    qbox.appendChild(qf);
    panel.appendChild(qbox);
    panel.appendChild(h('div', 'src', 'ص ١٨ وص ٢٠ — شكل ٧ (لهب الموقد) وشكل ١٠ (لهب البوتاجاز).'));
  }

  /* --------------------- محطة ٤: الكشف عن النواتج --------------------- */
  function stationIdentify(panel, done) {
    panel.appendChild(h('div', 'pttl', 'المحطة ٤ — اختاري الكاشف الصح لكل ناتج'));
    panel.appendChild(h('div', 'phint', 'تلات حالات من نشاط الكشف عن نواتج الاحتراق (شكل ١١). اختاري الإجابة الصح في كل واحدة.'));

    var solved = 0;
    IDENT.forEach(function (item) {
      var qbox = h('div', 'q');
      qbox.appendChild(h('div', 'qt', item.q));
      var qf = h('div', 'fb');
      var answered = false;
      item.opts.forEach(function (o, k) {
        var b = h('button', 'opt', o);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (answered) return;
          if (k === item.ans) {
            answered = true;
            b.className = 'opt ok';
            qf.className = 'fb ok show';
            qf.textContent = item.why;
            solved++;
            if (solved === IDENT.length) done(4);
          } else {
            b.className = 'opt bad';
            qf.className = 'fb bad show';
            qf.textContent = 'مش دي. افتكري: كل ناتج له كاشف واحد بيدل عليه (ص ٢٠).';
            setTimeout(function () { b.className = 'opt'; }, 1200);
          }
        });
        qbox.appendChild(b);
      });
      qbox.appendChild(qf);
      panel.appendChild(qbox);
    });
    panel.appendChild(h('div', 'src', 'ص ٢٠ — نشاط ٤ وشكل ١١: ماء الجير الرائق وورقة كلوريد الكوبلت اللامائي.'));
  }

  /* --------------------- محطة ٥: تصلّح عادم السيارة --------------------- */
  function stationFix(panel, done) {
    panel.appendChild(h('div', 'pttl', 'المحطة ٥ — صلّحي عادم السيارة'));
    panel.appendChild(h('div', 'phint', 'شغّلي الإصلاحات واحد واحد، وشوفي كل واحد بيقلل أي ملوث. لازم التلاتة مع بعض عشان الهوا يبقى نضيف.'));

    var grid = h('div', 'fixgrid');
    var sw = h('div', 'switches');
    var meters = h('div', 'meters');

    var names = { co: 'أول أكسيد الكربون', nox: 'أكاسيد النيتروجين', soot: 'السخام (الكربون)' };
    var bars = {};
    Object.keys(names).forEach(function (k) {
      var m = h('div', 'mtr');
      var nm = h('div', 'nm');
      nm.appendChild(h('span', null, names[k]));
      var val = h('span', null, '100%');
      nm.appendChild(val);
      var bar = h('div', 'bar');
      var fill = h('i');
      bar.appendChild(fill);
      m.appendChild(nm); m.appendChild(bar);
      meters.appendChild(m);
      bars[k] = { fill: fill, val: val };
    });
    var verdict = h('div', 'verdict', 'الهوا لسه ملوث. شغّلي إصلاح.');
    meters.appendChild(verdict);

    var on = {};
    FIXES.forEach(function (f) {
      var lab = h('label', 'sw');
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      lab.appendChild(cb);
      lab.appendChild(h('span', null, f.label));
      cb.addEventListener('change', function () {
        on[f.id] = cb.checked;
        lab.classList.toggle('on', cb.checked);
        update();
      });
      sw.appendChild(lab);
    });

    function update() {
      var pct = { co: 100, nox: 100, soot: 100 };
      FIXES.forEach(function (f) {
        if (!on[f.id]) return;
        Object.keys(f.cuts).forEach(function (k) { pct[k] -= f.cuts[k]; });
      });
      var clean = true;
      Object.keys(pct).forEach(function (k) {
        var v = Math.max(0, pct[k]);
        bars[k].fill.style.width = v + '%';
        bars[k].fill.className = v <= 35 ? 'low' : '';
        bars[k].val.textContent = v + '%';
        if (v > 35) clean = false;
      });
      if (clean) {
        verdict.innerHTML = 'الهوا نضيف. الثلاثة مع بعض: صيانة المحرك، والمحول الحفزي اللي بيحوّل ' + ltr('CO') +
          ' وأكاسيد النيتروجين لمواد آمنة، ووقود أنظف (ص ٢٢).';
        done(5);
      } else {
        verdict.textContent = 'لسه فيه ملوث فوق ٣٥٪. جرّبي إصلاح تاني.';
      }
    }

    grid.appendChild(sw); grid.appendChild(meters);
    panel.appendChild(grid);
    panel.appendChild(h('div', 'src', 'ص ٢٢ — عادم السيارة، حلول تقليل التلوث، والمحول الحفزي (شكل ١٥).'));
    update();
  }

  /* --------------------- محطة ٦: اختبار سريع --------------------- */
  function stationFinal(panel, done) {
    panel.appendChild(h('div', 'pttl', 'المحطة ٦ — تلات أسئلة من أسئلة الكتاب نفسه'));
    panel.appendChild(h('div', 'phint', 'الأسئلة دي من أسئلة التقييم في آخر الدرس (ص ٢٤) ومن «قيم فهمك» (ص ١٩).'));

    var solved = 0;
    FINAL_Q.forEach(function (item) {
      var qbox = h('div', 'q');
      qbox.appendChild(h('div', 'qt', item.q));
      var qf = h('div', 'fb');
      var answered = false;
      item.opts.forEach(function (o, k) {
        var b = h('button', 'opt', o);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (answered) return;
          if (k === item.ans) {
            answered = true;
            b.className = 'opt ok';
            qf.className = 'fb ok show';
            qf.textContent = item.why;
            solved++;
            if (solved === FINAL_Q.length) done(6);
          } else {
            b.className = 'opt bad';
            qf.className = 'fb bad show';
            qf.textContent = 'مش الإجابة. ارجعي للمعادلة الموزونة وللنواتج وخصائصها في ص ١٩ وص ٢١.';
            setTimeout(function () { b.className = 'opt'; }, 1200);
          }
        });
        qbox.appendChild(b);
      });
      qbox.appendChild(qf);
      panel.appendChild(qbox);
    });
    panel.appendChild(h('div', 'src', 'ص ١٩ وص ٢٤ — أسئلة الكتاب على الدرس الثاني.'));
  }

  NS.widgets[ID] = {
    id: ID,
    lesson: LESSON,
    lessonTitle: 'تفاعلات الاحتراق والتلوث البيئي',
    title: 'معمل أروي — ٦ محطات',
    mount: mount
  };

  function auto() {
    var n = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < n.length; i++) mount(n[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
