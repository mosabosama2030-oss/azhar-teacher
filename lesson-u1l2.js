/* =====================================================================
   lesson-u1l2.js — صفحة الدرس الثاني: تفاعلات الاحتراق والتلوث البيئي
   الوحدة الأولى — العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي الأزهري
   الترم الأول 2026/2027 — الكتاب ص١٥–٢٤ (صفحة الكتاب = صفحة PDF − ٧)

   ملف مستقل: لا مكتبات خارجية ولا شبكة، ولا يلمس أي ملف من ملفات المحرك.
   الاستخدام:
     <script src="lesson-u1l2.js"></script>
     <div data-science-widget="lesson-u1-l2"></div>
   أو: AzharScience.widgets['lesson-u1-l2'].mount(el)

   كل نص علمي هنا من الكتاب نفسه (ص١٦–٢٤). الشرح المبسّط والأمثلة بتتقرا من
   data-explain-science.js وdata-examples-science.js وقت العرض، مش مكتوبة هنا.
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  if (!NS.labs) NS.labs = {};
  var ID = 'lesson-u1-l2';
  var LS = 'azhar.u1l2.v2';          /* v2: مفتاح جديد، فتقدّم النسخة القديمة ما يتلخبطش */
  var FIG = 'assets/figures/science/';

  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function p(cls, txt) { return h('p', cls, txt); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function L(txt) { var s = h('span', 'azl2-ltr', txt); return s; }

  /* ---------------- التقدّم: مفاتيح ثابتة بالمعنى، مش بترتيب المصفوفة ---------------- */
  var KEYS = ['gases', 'triangle', 'ignition', 'cups', 'match', 'oxides', 'complete',
              'detect', 'pollutants', 'smog', 'silver', 'simple', 'life', 'lab', 'quiz'];
  function fresh() { var o = {}; for (var i = 0; i < KEYS.length; i++) o[KEYS[i]] = 0; return { v: 2, done: o }; }
  function load() {
    try {
      var o = JSON.parse(window.localStorage.getItem(LS) || 'null');
      if (!o || typeof o !== 'object' || o.v !== 2) return fresh();
      var f = fresh();
      for (var k in f.done) if (o.done && o.done[k]) f.done[k] = 1;   /* أي مفتاح مش معروف بيتجاهل */
      if (o.pos && KEYS.indexOf(o.pos) >= 0) f.pos = o.pos;            /* آخر مكان وقفت فيه */
      return f;
    } catch (e) { return fresh(); }
  }
  function save(s) { try { window.localStorage.setItem(LS, JSON.stringify(s)); } catch (e) { } }

  var CSS = [
    '.azl2{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;max-width:860px;margin:0 auto;}',
    '.azl2 *{box-sizing:border-box;}',
    '.azl2-hero{background:linear-gradient(160deg,#0c3a2d,#15523f);color:#f6f1e2;border-radius:22px;padding:20px 20px 18px;}',
    '.azl2-kick{display:flex;gap:8px;align-items:center;font-size:11.5px;color:#cfe6da;flex-wrap:wrap;}',
    '.azl2-kick .dot{width:7px;height:7px;border-radius:50%;background:#c8a53c;display:inline-block;}',
    '.azl2-hero h1{margin:8px 0 6px;font-size:24px;line-height:1.45;color:#fff;}',
    '.azl2-hero h1 em{color:#efdca6;font-style:normal;}',
    '.azl2-hero .sub{font-size:13px;line-height:1.95;color:#dcefe4;margin:0;}',
    '.azl2-meta{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;}',
    '.azl2-meta span{background:rgba(255,255,255,.1);border:1px solid rgba(239,220,166,.28);color:#efdca6;',
    'font-size:11px;padding:4px 9px;border-radius:999px;}',
    '.azl2-goals{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:12px;}',
    '.azl2-goal{background:rgba(255,255,255,.07);border:1px solid rgba(239,220,166,.18);border-radius:12px;padding:8px 10px;display:flex;gap:8px;font-size:12px;line-height:1.7;}',
    '.azl2-goal b{color:#efdca6;flex:0 0 auto;}',
    '.azl2-prog{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #e6e1d3;',
    'border-radius:14px;padding:9px 12px;margin:14px 0;font-size:12px;color:#0c3a2d;box-shadow:0 6px 18px rgba(12,58,45,.06);}',
    '.azl2-prog .bar{flex:1;height:8px;background:#eae4d6;border-radius:999px;overflow:hidden;}',
    '.azl2-prog .bar i{display:block;height:100%;background:linear-gradient(90deg,#2f7d5d,#7bc4a2);width:0;transition:width .35s;}',
    '.azl2-prog .num{font-weight:700;color:#15523f;min-width:38px;text-align:left;}',
    '.azl2-sec{background:#fff;border:1px solid #e6e1d3;border-radius:18px;padding:16px;margin-bottom:14px;}',
    '.azl2-h{display:flex;align-items:center;gap:9px;margin-bottom:6px;}',
    '.azl2-h .k{width:26px;height:26px;border-radius:9px;background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;',
    'display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex:0 0 auto;}',
    '.azl2-h h2{margin:0;font-size:16px;color:#0c3a2d;line-height:1.5;}',
    '.azl2-h .tag{margin-inline-start:auto;font-size:11px;color:#8a8574;background:#f7f4ec;border:1px solid #e6e1d3;',
    'border-radius:999px;padding:3px 8px;flex:0 0 auto;}',
    '.azl2-lead{font-size:13px;line-height:2;color:#3a4a42;margin:6px 0 12px;}',
    '.azl2-card{background:#fcfbf7;border:1px solid #e6e1d3;border-radius:14px;padding:12px;margin-bottom:10px;}',
    '.azl2-card h3{margin:0 0 6px;font-size:13.5px;color:#15523f;}',
    '.azl2-card p,.azl2-card li{font-size:12.5px;line-height:1.95;color:#2b3a33;}',
    '.azl2-card ul{margin:6px 0 0;padding-inline-start:20px;}',
    '.azl2-fig{margin:10px 0;border:1px solid #e6e1d3;border-radius:14px;overflow:hidden;background:#f2efe6;}',
    '.azl2-fig img{width:100%;max-height:260px;object-fit:contain;display:block;}',
    '.azl2-fig figcaption{font-size:11.5px;color:#5a4a1e;background:#fdf6e3;border-top:1px solid #e6d29a;padding:7px 10px;line-height:1.7;}',
    '.azl2-note{background:#fdf6e3;border:1px solid #e6d29a;border-radius:12px;padding:9px 11px;font-size:12px;line-height:1.9;color:#5a4a1e;margin-top:8px;}',
    '.azl2-ltr{direction:ltr;unicode-bidi:isolate;display:inline-block;}',
    '.azl2-done{display:inline-flex;align-items:center;gap:6px;font-size:12px;border:1px solid #0c3a2d;background:#fff;',
    'color:#0c3a2d;border-radius:999px;padding:6px 12px;cursor:pointer;font-family:inherit;margin-top:8px;}',
    '.azl2-done.on{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azl2-acts{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0;}',
    '.azl2-btn{font-family:inherit;font-size:13px;border-radius:12px;padding:10px 16px;cursor:pointer;border:1px solid #0c3a2d;',
    'background:#0c3a2d;color:#fff;}',
    '.azl2-btn.ghost{background:#fff;color:#0c3a2d;}',
    '.azl2-mount{margin-top:10px;}',
    '.azl2-src{font-size:11px;color:#8a8574;margin-top:8px;line-height:1.7;}'
  ].join('');

  /* ---------------- محتوى الأجزاء (من الكتاب) ---------------- */
  var SECS = [
    { key: 'gases', n: 1, title: 'إيه اللي بيحترق في بيتك؟', tag: 'ص١٩',
      lead: 'الغازات اللي بتشتعل في البيت اسمها هيدروكربونات: مركبات مكوّنة أساسًا من الهيدروجين والكربون. الغاز الطبيعي معظمه ميثان، وغاز البوتاجاز معظمه بروبان وبيوتان.',
      cards: [
        { h: 'الهيدروكربونات', li: ['الغاز الطبيعي: معظمه ميثان.', 'غاز البوتاجاز: معظمه بروبان وبيوتان.', 'كل غاز ليه تركيب مختلف، فاحتراقه ونواتجه مختلفة.'] }
      ], figs: [] },
    { key: 'triangle', n: 2, title: 'مثلث الاحتراق', tag: 'ص١٦',
      lead: 'عشان يحصل احتراق لازم تكتمل تلاتة مع بعض: مادة قابلة للاشتعال (وقود)، وأكسجين، وطاقة حرارية (مصدر اشتعال). نقص أي واحدة بيوقف الاحتراق.',
      cards: [{ h: 'جرّب تفكر', li: ['لو غطّينا الشمعة بكوب، الأكسجين بيقل، والاحتراق بيقف.', 'ولو بردنا المادة تحت درجة اشتعالها، اللهب بيموت.'] }],
      figs: [['science-0-1-01.jpg', 'شكل (١): مثلث الاشتعال — وقود وأكسجين وحرارة']] },
    { key: 'ignition', n: 3, title: 'درجة الاشتعال وقابلية الاشتعال', tag: 'ص١٦',
      lead: 'درجة الاشتعال: أقل درجة حرارة لازم المادة توصلها عشان تبدأ تشتعل وتفضل محترقة تلقائيًا. وقابلية الاشتعال: مدى سهولة وسرعة اشتعال المادة عند درجة حرارة الجو.',
      cards: [{ h: 'الفرق في سطر', p: ['درجة الاشتعال رقم حرارة، وقابلية الاشتعال سهولة وسرعة الاشتعال في الجو العادي.'] }],
      figs: [['science-0-1-02.jpg', 'شكل (٢): استكشاف درجة الاشتعال'], ['science-0-1-03.jpg', 'شكل (٣): العلامة التحذيرية للمواد المشتعلة']] },
    { key: 'cups', n: 4, title: 'تجربة الكوبين', tag: 'ص١٦',
      lead: 'كوب فيه ماء وكوب فاضي، واللهب تحت الاتنين. الكوب الفاضي بيبدأ يشتعّل الأول، لأن الماء بيمتص الحرارة فبيسيب درجة حرارة الكوب التاني توصل لدرجة اشتعاله.',
      cards: [{ h: 'الاستنتاج', p: ['الماء بيمتص الحرارة، فبيأخّر وصول الكوب لدرجة الاشتعال.'] }], figs: [] },
    { key: 'match', n: 5, title: 'عود الكبريت بيشتعل إزاي؟', tag: 'ص١٧',
      lead: 'الاحتكاك بيسخّن كمية صغيرة من الفوسفور الأحمر فيتحول لفوسفور أبيض بيشتعل تلقائيًا في الهوا، وبعدها كلورات البوتاسيوم بتنحل وتطلّع أكسجين يساعد على استمرار الاشتعال.',
      cards: [], figs: [['science-0-1-04.jpg', 'شكل (٤): إشعال عود الثقاب']] },
    { key: 'oxides', n: 6, title: 'أكاسيد الفلزات وأكاسيد اللافلزات', tag: 'ص١٧–١٨',
      lead: 'الفلزات لما بتحترق بتدي أكاسيد فلزية قاعدية، وبعضها بيذوب في الماء ويكوّن محلول قلوي بيلوّن دوار الشمس أزرق. أكاسيد اللافلزات حامضية، وبعضها بيذوب في الماء ويكوّن محلول حامضي بيلوّن دوار الشمس أحمر.',
      cards: [{ h: 'قاعدة سريعة', li: ['فلز + أكسجين ← أكسيد قاعدي.', 'لافلز + أكسجين ← أكسيد حامضي.'] }],
      figs: [['science-0-1-05.jpg', 'شكل (٥): احتراق الفلزات'], ['science-0-1-06.jpg', 'شكل (٦): احتراق الفحم']] },
    { key: 'complete', n: 7, title: 'الاحتراق التام وغير التام', tag: 'ص١٩–٢٠',
      lead: 'الاحتراق التام في وفرة أكسجين بيدي ثاني أكسيد كربون وبخار ماء وطاقة كبيرة، واللهب بيبقى أزرق. والاحتراق غير التام عند نقص الأكسجين بيدي أول أكسيد كربون أو سناج، والطاقة أقل.',
      cards: [{ h: 'بالمعادلة', p: ['تام: CH₄ + 2O₂ → CO₂ + 2H₂O', 'غير تام: 2CH₄ + 3O₂ → 2CO + 4H₂O', 'نقص شديد: CH₄ + O₂ → C + 2H₂O'] }],
      figs: [['science-0-1-07.jpg', 'شكل (١٠): الاحتراق التام وغير التام للبوتاجاز']] },
    { key: 'detect', n: 8, title: 'إزاي نكشف نواتج الاحتراق', tag: 'ص٢٠',
      lead: 'ماء الجير الرائق بيتعكّر لما يمر عليه ثاني أكسيد كربون. وورقة كلوريد الكوبالت اللامائية الزرقا الباهتة بتبقى وردي لما يكون فيه بخار ماء.',
      cards: [{ h: 'كاشف لكل ناتج', li: ['ثاني أكسيد كربون ← ماء الجير الرائق يتعكّر.', 'بخار ماء ← ورقة كلوريد الكوبالت تتلوّن وردي.'] }],
      figs: [['science-0-1-08.jpg', 'شكل (١١): الكشف عن نواتج الاحتراق']] },
    { key: 'pollutants', n: 9, title: 'الغازات الملوثة', tag: 'ص٢١',
      lead: 'ثاني أكسيد الكربون عديم اللون والرائحة، لا يشتعل ولا يساعد على الاشتعال، وأثقل من الهوا، وبيذوب مكوّن حمض الكربونيك. وأول أكسيد الكربون سام وعديم اللون والرائحة.',
      cards: [{ h: 'خد بالك', p: ['أول أكسيد الكربون خطر لأنك مش شايفه ولا شامّ ريحته.'] }],
      figs: [['science-0-1-09.jpg', 'شكل (١٢): غاز ثاني أكسيد النيتروجين'], ['science-0-1-11.jpg', 'شكل (١٤): عادم السيارة']] },
    { key: 'smog', n: 10, title: 'السحابة السوداء وحلول التلوث', tag: 'ص٢٢–٢٣',
      lead: 'السحابة السوداء بتحصل من احتراق غير تام لقش الأرز بسبب تكدس الكومات، فبيتصاعد أول أكسيد كربون وثاني أكسيد كربون وجسيمات كربون معلقة. والحلول: المحول الحفزي في السيارات، وصيانة المحركات، ووقود أنظف، وغسل الغازات في المصانع.',
      cards: [{ h: 'حلول عملية', li: ['محول حفزي في عادم السيارة.', 'صيانة المحرك بانتظام.', 'وقود أنظف: غاز طبيعي أو كهرباء.', 'غسل الغازات المحمضية داخل الأبراج.'] }],
      figs: [['science-0-1-12.jpg', 'شكل (١٥): المحوّل الحفزي'], ['science-0-1-13.jpg', 'شكل (١٦): التلوث الناتج عن الاحتراق في الصناعة'], ['science-0-1-15.jpg', 'حرق المخلفات وتلوث الهواء بالغازات الضارة'], ['science-0-1-16.jpg', 'غسل الغازات المحمضية داخل الأبراج']] },
    { key: 'silver', n: 11, title: 'تنظيف الفضة', tag: 'ص٢٣–٢٤',
      lead: 'الأدوات الفضية بتتكوّن عليها طبقة سودا مع الوقت، وبتتنظف في ماء مغلي فيه ملح بيكربونات الصوديوم مع ورق ألومنيوم. السبب إن الألومنيوم أنشط كيميائيًا من الفضة.',
      cards: [{ h: 'ليه بيشتغل', p: ['الألومنيوم الأنشط بيسحب الكبريت من الطبقة السودا، والفضة بترجع لامعة تاني.'] }], figs: [] }
  ];

  function buildExplain(app) {
    var E = (window.EXPLAIN || {})['science:0:1'];
    if (!E) return null;
    var s = h('section', 'azl2-sec');
    var head = h('div', 'azl2-h');
    head.appendChild(h('div', 'k', ar(12)));
    head.appendChild(h('h2', null, 'نفس الدرس بكلام أبسط'));
    head.appendChild(h('div', 'tag', 'من data-explain-science.js'));
    s.appendChild(head);
    var card = h('div', 'azl2-card');
    var easy = E.easy || [];
    var shown = 0;
    function addParas(n) {
      for (var i = shown; i < Math.min(easy.length, shown + n); i++) card.appendChild(p(null, easy[i]));
      shown = Math.min(easy.length, shown + n);
    }
    addParas(5);
    if (easy.length > 5) {
      var more = h('button', 'azl2-done', 'شوف الباقي (' + ar(easy.length - 5) + ' فقرة)');
      more.type = 'button';
      more.addEventListener('click', function () {
        addParas(easy.length);
        more.parentNode.removeChild(more);
      });
      card.appendChild(more);
    }
    s.appendChild(card);
    s.appendChild(doneBtn('simple'));
    return s;
  }
  function buildLife(app) {
    var X = (window.EXAMPLES || {})['science:0:1'] || [];
    if (!X.length) return null;
    var s = h('section', 'azl2-sec');
    var head = h('div', 'azl2-h');
    head.appendChild(h('div', 'k', ar(13)));
    head.appendChild(h('h2', null, 'من الحياة'));
    head.appendChild(h('div', 'tag', 'أمثلة من يوم الطالبة'));
    s.appendChild(head);
    var card = h('div', 'azl2-card');
    var ul = h('ul');
    X.forEach(function (t) { ul.appendChild(h('li', null, t)); });
    card.appendChild(ul);
    s.appendChild(card);
    s.appendChild(doneBtn('life'));
    return s;
  }
  function buildLab(app) {
    var s = h('section', 'azl2-sec');
    var head = h('div', 'azl2-h');
    head.appendChild(h('div', 'k', ar(14)));
    head.appendChild(h('h2', null, 'المعمل والتفاعل'));
    head.appendChild(h('div', 'tag', 'ص١٦–٢٢'));
    s.appendChild(head);
    s.appendChild(p('azl2-lead', 'معمل الدرس بيشتغل هنا مباشرة: محطات الاحتراق والتلوث، وتحته ودجت كمية الأكسجين.'));
    var wrap = h('div', 'azl2-mount');
    s.appendChild(wrap);
    var labWrap = h('div', 'azl2-mount');
    ['lab-matter', 'lab-decomposition'].forEach(function (lid) {
      var d = h('div');
      d.setAttribute('data-science-lab', lid);
      labWrap.appendChild(d);
    });
    var w = h('div');
    w.setAttribute('data-science-widget', 'widget-science-0-1');
    labWrap.appendChild(w);
    s.appendChild(labWrap);
    s.appendChild(doneBtn('lab'));
    return s;
  }

  var STATE = null;
  function paintProg() {
    var total = KEYS.length, n = 0;
    for (var i = 0; i < KEYS.length; i++) if (STATE.done[KEYS[i]]) n++;
    var pct = Math.round(n / total * 100);
    var fill = document.getElementById('azl2-fill'), num = document.getElementById('azl2-num');
    if (fill) fill.style.width = pct + '%';
    if (num) num.textContent = ar(pct) + '٪';
    var bs = document.querySelectorAll('[data-azl2-done]');
    for (var j = 0; j < bs.length; j++) {
      var k = bs[j].getAttribute('data-azl2-done');
      if (STATE.done[k]) { bs[j].className = 'azl2-done on'; bs[j].textContent = '✔ خلصته'; }
    }
  }
  function doneBtn(key) {
    var b = h('button', 'azl2-done', 'خلصت الجزء ده');
    b.type = 'button';
    b.setAttribute('data-azl2-done', key);
    b.addEventListener('click', function () {
      STATE.done[key] = 1; save(STATE); paintProg();
    });
    return b;
  }

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azl2-css')) {
      var st = document.createElement('style'); st.id = 'azl2-css'; st.textContent = CSS;
      document.head.appendChild(st);
    }
    STATE = load();
    root.innerHTML = '';
    var app = h('div', 'azl2');

    /* الغلاف */
    var hero = h('div', 'azl2-hero');
    var kick = h('div', 'azl2-kick');
    kick.appendChild(h('span', 'dot'));
    kick.appendChild(h('span', null, 'الوحدة الأولى — التفاعلات الكيميائية وآثارها البيئية'));
    kick.appendChild(h('span', null, '·'));
    kick.appendChild(h('span', null, 'الدرس الثاني'));
    hero.appendChild(kick);
    var h1 = h('h1');
    h1.appendChild(document.createTextNode('تفاعلات الاحتراق '));
    h1.appendChild(h('em', null, 'والتلوث البيئي'));
    hero.appendChild(h1);
    hero.appendChild(p('sub', 'الدرس بيشرح إيه اللي بيحترق في بيتك، وإيه اللي لازم يكتمل عشان النار تولّع، وإزاي الأكسجين بيغيّر النواتج، وإيه اللي بيطلع في الهوا لما الاحتراق ما يكتملش.'));
    var meta = h('div', 'azl2-meta');
    ['الكتاب ص١٥–٢٤', 'مثلث الاحتراق', 'تام وغير تام', 'كشف النواتج', 'التلوث وحلوله'].forEach(function (t) { meta.appendChild(h('span', null, t)); });
    hero.appendChild(meta);
    var goals = h('div', 'azl2-goals');
    [
      ['١', 'يحدّد شروط الاحتراق التلاتة.'],
      ['٢', 'يفرّق بين درجة الاشتعال وقابلية الاشتعال.'],
      ['٣', 'يقارن بين الاحتراق التام وغير التام ونواتج كل واحد.'],
      ['٤', 'يكشف عن نواتج الاحتراق بالأدلة العملية.'],
      ['٥', 'يفسّر التلوث الناتج عن الاحتراق ويقترح حلول.'],
      ['٦', 'يطبّق الفكرة على تنظيف الفضة.']
    ].forEach(function (g) {
      var d = h('div', 'azl2-goal');
      d.appendChild(h('b', null, g[0]));
      d.appendChild(h('span', null, g[1]));
      goals.appendChild(d);
    });
    hero.appendChild(goals);
    app.appendChild(hero);

    /* شريط التقدّم */
    var prog = h('div', 'azl2-prog');
    prog.appendChild(h('span', null, 'خطواتك'));
    var bar = h('div', 'bar'); var fill = h('i'); fill.id = 'azl2-fill'; bar.appendChild(fill);
    prog.appendChild(bar);
    var num = h('span', 'num', '٠٪'); num.id = 'azl2-num';
    prog.appendChild(num);
    app.appendChild(prog);

    /* الأجزاء */
    SECS.forEach(function (S) {
      var sec = h('section', 'azl2-sec');
      var head = h('div', 'azl2-h');
      head.appendChild(h('div', 'k', ar(S.n)));
      head.appendChild(h('h2', null, S.title));
      head.appendChild(h('div', 'tag', S.tag));
      sec.appendChild(head);
      sec.appendChild(p('azl2-lead', S.lead));
      (S.cards || []).forEach(function (c) {
        var card = h('div', 'azl2-card');
        if (c.h) card.appendChild(h('h3', null, c.h));
        if (c.p) c.p.forEach(function (t) { card.appendChild(p(null, t)); });
        if (c.li) { var ul = h('ul'); c.li.forEach(function (t) { ul.appendChild(h('li', null, t)); }); card.appendChild(ul); }
        sec.appendChild(card);
      });
      (S.figs || []).forEach(function (f) {
        var fig = h('figure', 'azl2-fig');
        var img = document.createElement('img');
        img.src = FIG + f[0]; img.alt = f[1]; img.loading = 'lazy';
        fig.appendChild(img);
        var capTxt = String(f[1]).replace(/^شكل\s*\([٠-٩0-9]+\)\s*:\s*/, '');
        fig.appendChild(h('figcaption', null, capTxt + ' — الكتاب ' + S.tag));
        sec.appendChild(fig);
      });
      sec.setAttribute('data-azl2-sec', S.key);
      sec.appendChild(doneBtn(S.key));
      app.appendChild(sec);
    });

    var ex = buildExplain(app); if (ex) app.appendChild(ex);
    var lf = buildLife(app); if (lf) app.appendChild(lf);
    var lb = buildLab(app); if (lb) app.appendChild(lb);

    /* أزرار: أسئلة الدرس + المعمل */
    var acts = h('div', 'azl2-acts');
    var qb = h('button', 'azl2-btn', 'أسئلة الدرس في البنك');
    qb.type = 'button';
    qb.addEventListener('click', function () {
      try {
        if (window.APP && typeof window.APP.startSession === 'function') { window.APP.startSession('science', 'practice'); return; }
      } catch (e) { }
      try { window.location.hash = 'practice:science'; } catch (e2) { }
    });
    acts.appendChild(qb);
    var lb2 = h('button', 'azl2-btn ghost', 'روح للمعمل');
    lb2.type = 'button';
    lb2.addEventListener('click', function () {
      var el = document.getElementById('azl2-lab-anchor');
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    acts.appendChild(lb2);
    app.appendChild(acts);
    app.appendChild(p('azl2-src', 'المصدر: كتاب العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي — الترم الأول 2026/2027 — وزارة التربية والتعليم، ص١٥–٢٤. صفحة الكتاب = صفحة PDF − ٧.'));

    root.appendChild(app);

    /* المعمل والودجت يتركّبوا بعد ما العناصر تبقى في الصفحة */
    var anchor = document.createElement('div');
    anchor.id = 'azl2-lab-anchor';
    app.insertBefore(anchor, acts);
    try {
      ['lab-matter', 'lab-decomposition'].forEach(function (lid) {
        var L2 = NS.labs && NS.labs[lid];
        if (!L2) return;
        var nodes = document.querySelectorAll('[data-science-lab="' + lid + '"]');
        for (var i = 0; i < nodes.length; i++) { try { L2.mount(nodes[i]); } catch (e) { } }
      });
      var wg = NS.widgets['widget-science-0-1'];
      if (wg) {
        var wn = document.querySelectorAll('[data-science-widget="widget-science-0-1"]');
        for (var j = 0; j < wn.length; j++) { try { wg.mount(wn[j]); } catch (e2) { } }
      }
    } catch (e3) { }

    paintProg();

    /* آخر مكان وقفت فيه: بيتسجل بالمعنى (مفتاح الجزء) مش بترتيب المصفوفة */
    try {
      if (window.IntersectionObserver) {
        var io = new window.IntersectionObserver(function (ents) {
          for (var i = 0; i < ents.length; i++) {
            if (!ents[i].isIntersecting) continue;
            var k = ents[i].target.getAttribute('data-azl2-sec');
            if (k && STATE.pos !== k) { STATE.pos = k; save(STATE); }
          }
        }, { rootMargin: '-30% 0px -60% 0px' });
        var all = document.querySelectorAll('[data-azl2-sec]');
        for (var m = 0; m < all.length; m++) io.observe(all[m]);
      }
    } catch (e4) { }
    if (STATE.pos) {
      var back = document.querySelector('[data-azl2-sec="' + STATE.pos + '"]');
      if (back && back.scrollIntoView) {
        try { back.scrollIntoView({ behavior: 'auto', block: 'start' }); } catch (e5) { }
      }
    }
  }

  NS.widgets[ID] = { id: ID, title: 'الدرس الثاني — تفاعلات الاحتراق والتلوث البيئي', mount: mount };
  NS.labs['lesson-u1l2'] = NS.widgets[ID];
  NS.lessons = NS.lessons || {};
  NS.lessons['science:0:1'] = { widget: ID, title: 'تفاعلات الاحتراق والتلوث البيئي', pages: 'ص١٥–٢٤' };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
