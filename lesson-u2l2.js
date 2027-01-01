/* =====================================================================
   lesson-u2l2.js — صفحة الدرس الثاني: الدوائر الكهربية
   الوحدة الثانية — العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي الأزهري
   الترم الأول 2026/2027 — الكتاب ص٤٦–٥٣ (صفحة الكتاب = صفحة PDF − ٧)

   ملف مستقل: لا مكتبات خارجية ولا شبكة، ولا يلمس أي ملف من ملفات المحرك.
   الاستخدام:
     <script src="lesson-u2l2.js"></script>
     <div data-science-widget="lesson-u2-l2"></div>
   أو: AzharScience.widgets['lesson-u2-l2'].mount(el)

   كل نص علمي هنا من الكتاب نفسه (ص٤٦–٥٣). الشرح المبسّط والأمثلة بتتقرا من
   data-explain-science.js وdata-examples-science.js وقت العرض، مش مكتوبة هنا.
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  if (!NS.labs) NS.labs = {};
  var ID = 'lesson-u2-l2';
  var LS = 'azhar.u2l2.v2';          /* v2: مفتاح جديد، فتقدّم النسخة القديمة ما يتلخبطش */
  var FIG = 'assets/figures/science/';

  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function p(cls, txt) { return h('p', cls, txt); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function L(txt) { var s = h('span', 'azp11-ltr', txt); return s; }

  /* ---------------- التقدّم: مفاتيح ثابتة بالمعنى، مش بترتيب المصفوفة ---------------- */
  var KEYS = ['ohm', 'ohm-math', 'slope', 'series', 'parallel', 'equivalent', 'home', 'power', 'energy', 'appliances', 'safety', 'medical', 'simple', 'life', 'lab', 'quiz'];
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
    '.azp11{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;max-width:860px;margin:0 auto;}',
    '.azp11 *{box-sizing:border-box;}',
    '.azp11-hero{background:linear-gradient(160deg,#0c3a2d,#15523f);color:#f6f1e2;border-radius:22px;padding:20px 20px 18px;}',
    '.azp11-kick{display:flex;gap:8px;align-items:center;font-size:11.5px;color:#cfe6da;flex-wrap:wrap;}',
    '.azp11-kick .dot{width:7px;height:7px;border-radius:50%;background:#c8a53c;display:inline-block;}',
    '.azp11-hero h1{margin:8px 0 6px;font-size:24px;line-height:1.45;color:#fff;}',
    '.azp11-hero h1 em{color:#efdca6;font-style:normal;}',
    '.azp11-hero .sub{font-size:13px;line-height:1.95;color:#dcefe4;margin:0;}',
    '.azp11-meta{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;}',
    '.azp11-meta span{background:rgba(255,255,255,.1);border:1px solid rgba(239,220,166,.28);color:#efdca6;',
    'font-size:11px;padding:4px 9px;border-radius:999px;}',
    '.azp11-goals{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:12px;}',
    '.azp11-goal{background:rgba(255,255,255,.07);border:1px solid rgba(239,220,166,.18);border-radius:12px;padding:8px 10px;display:flex;gap:8px;font-size:12px;line-height:1.7;}',
    '.azp11-goal b{color:#efdca6;flex:0 0 auto;}',
    '.azp11-prog{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #e6e1d3;',
    'border-radius:14px;padding:9px 12px;margin:14px 0;font-size:12px;color:#0c3a2d;box-shadow:0 6px 18px rgba(12,58,45,.06);}',
    '.azp11-prog .bar{flex:1;height:8px;background:#eae4d6;border-radius:999px;overflow:hidden;}',
    '.azp11-prog .bar i{display:block;height:100%;background:linear-gradient(90deg,#2f7d5d,#7bc4a2);width:0;transition:width .35s;}',
    '.azp11-prog .num{font-weight:700;color:#15523f;min-width:38px;text-align:left;}',
    '.azp11-sec{background:#fff;border:1px solid #e6e1d3;border-radius:18px;padding:16px;margin-bottom:14px;}',
    '.azp11-h{display:flex;align-items:center;gap:9px;margin-bottom:6px;}',
    '.azp11-h .k{width:26px;height:26px;border-radius:9px;background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;',
    'display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex:0 0 auto;}',
    '.azp11-h h2{margin:0;font-size:16px;color:#0c3a2d;line-height:1.5;}',
    '.azp11-h .tag{margin-inline-start:auto;font-size:11px;color:#8a8574;background:#f7f4ec;border:1px solid #e6e1d3;',
    'border-radius:999px;padding:3px 8px;flex:0 0 auto;}',
    '.azp11-lead{font-size:13px;line-height:2;color:#3a4a42;margin:6px 0 12px;}',
    '.azp11-card{background:#fcfbf7;border:1px solid #e6e1d3;border-radius:14px;padding:12px;margin-bottom:10px;}',
    '.azp11-card h3{margin:0 0 6px;font-size:13.5px;color:#15523f;}',
    '.azp11-card p,.azp11-card li{font-size:12.5px;line-height:1.95;color:#2b3a33;}',
    '.azp11-card ul{margin:6px 0 0;padding-inline-start:20px;}',
    '.azp11-fig{margin:10px 0;border:1px solid #e6e1d3;border-radius:14px;overflow:hidden;background:#f2efe6;}',
    '.azp11-fig img{width:100%;max-height:260px;object-fit:contain;display:block;}',
    '.azp11-fig figcaption{font-size:11.5px;color:#5a4a1e;background:#fdf6e3;border-top:1px solid #e6d29a;padding:7px 10px;line-height:1.7;}',
    '.azp11-note{background:#fdf6e3;border:1px solid #e6d29a;border-radius:12px;padding:9px 11px;font-size:12px;line-height:1.9;color:#5a4a1e;margin-top:8px;}',
    '.azp11-ltr{direction:ltr;unicode-bidi:isolate;display:inline-block;}',
    '.azp11-done{display:inline-flex;align-items:center;gap:6px;font-size:12px;border:1px solid #0c3a2d;background:#fff;',
    'color:#0c3a2d;border-radius:999px;padding:6px 12px;cursor:pointer;font-family:inherit;margin-top:8px;}',
    '.azp11-done.on{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azp11-acts{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0;}',
    '.azp11-btn{font-family:inherit;font-size:13px;border-radius:12px;padding:10px 16px;cursor:pointer;border:1px solid #0c3a2d;',
    'background:#0c3a2d;color:#fff;}',
    '.azp11-btn.ghost{background:#fff;color:#0c3a2d;}',
    '.azp11-mount{margin-top:10px;}',
    '.azp11-wbox{background:#fff;border:1px solid #d9d3c3;border-radius:16px;padding:10px;margin-top:10px;box-shadow:0 8px 22px rgba(12,58,45,.06);}',
    '.azp11-wbar{display:flex;align-items:center;gap:8px;margin:0 2px 10px;}',
    '.azp11-wbar .wt{font-size:12.5px;font-weight:700;color:#0c3a2d;}',
    '.azp11-wbar .ws{margin-inline-start:auto;font-size:11px;color:#8a8574;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:999px;padding:2px 8px;}',
    '.azp11-wbody2{background:#fcfbf7;border:1px solid #efeade;border-radius:12px;padding:10px;margin-top:8px;}',
    '.azp11-wbody{background:#fcfbf7;border:1px solid #efeade;border-radius:12px;padding:10px;}',
    '.azp11-src{font-size:11px;color:#8a8574;margin-top:8px;line-height:1.7;}'
  ].join('');

  /* ---------------- محتوى الأجزاء (من الكتاب) ---------------- */
  var SECS = [
    { key: 'ohm', n: 1, title: 'قانون أوم', tag: 'ص٤٧',
      lead: 'قانون أوم بيقول إن شدة التيار في موصل مقاومته ثابتة بتتناسب تناسب طردي مع فرق الجهد بين طرفيه، عند ثبوت درجة الحرارة. يعني لو فرق الجهد زاد، التيار بيزيد، ولو المقاومة زادت، التيار بيقل.',
      cards: [{ h: 'القانون بالرموز', p: ['شدة التيار = فرق الجهد ÷ المقاومة، يعني I = V ÷ R.'] }],
      figs: [['science-1-1-01.jpg', 'شكل (١): دائرة قانون أوم'], ['science-1-1-02.jpg', 'شكل (٢): تمثيل قانون أوم بيانيًا']] },
    { key: 'ohm-math', n: 2, title: 'التطبيق الحسابي على القانون', tag: 'ص٤٨',
      lead: 'لو عرفنا اتنين من التلاتة (الجهد والمقاومة والتيار) نقدر نطلع التالت. والمقاومة الثابتة معناها إن الميل ما بيتغيرش مع تغير القراءة.',
      cards: [{ h: 'مثال من الكتاب', p: ['سلك مقاومته ٢ أوم وفرق الجهد بين طرفيه ٦ فولت ⇒ شدة التيار = ٦ ÷ ٢ = ٣ أمبير.'] }],
      figs: [] },
    { key: 'slope', n: 3, title: 'المقاومة من الرسم البياني', tag: 'ص٤٨',
      lead: 'من الرسم البياني بين فرق الجهد وشدة التيار، المقاومة = الميل = التغير في فرق الجهد ÷ التغير في شدة التيار. وطول ما الخط مستقيم، المقاومة ثابتة.',
      cards: [{ h: 'من الرسم', li: ['الميل = (V₂ − V₁) ÷ (I₂ − I₁).', 'الخط المستقيم ⇒ مقاومة ثابتة.'] }],
      figs: [['science-1-1-03.jpg', 'شكل (٥): العلاقة البيانية بين فرق الجهد وشدة التيار']] },
    { key: 'series', n: 4, title: 'التوصيل على التوالي', tag: 'ص٤٩',
      lead: 'في التوصيل على التوالي المقاومات بتبقى مسار واحد متصل، ونفس شدة التيار بتمر في كل المقاومات.',
      cards: [{ h: 'خصائص التوالي', li: ['مسار واحد متصل.', 'نفس شدة التيار في كل مقاومة.'] }],
      figs: [['science-1-1-05.jpg', 'جدول مقارنة بين التوصيل على التوالي والتوازي']] },
    { key: 'parallel', n: 5, title: 'التوصيل على التوازي', tag: 'ص٤٩',
      lead: 'في التوصيل على التوازي المقاومات بتبقى مسارات متفرعة، والتيار بيتوزع عليها، وفرق الجهد بيتساوى عبر كل مقاومة، والمقاومة المكافئة بتبقى أقل من قيمة المقاومة الواحدة.',
      cards: [{ h: 'خصائص التوازي', li: ['مسارات متفرعة.', 'فرق الجهد واحد عبر كل مقاومة.', 'المقاومة المكافئة أقل من أصغر مقاومة.'] }],
      figs: [['science-1-1-06.jpg', 'شكل (٧): ثلاثة مصابيح في دائرة']] },
    { key: 'equivalent', n: 6, title: 'المقاومة المكافئة وحساب التيار', tag: 'ص٤٩–٥٠',
      lead: 'لعدد N من المقاومات المتماثلة: على التوالي المقاومة المكافئة = N × R، وعلى التوازي = R ÷ N.',
      cards: [{ h: 'مثال من الكتاب', p: ['تلات مقاومات متماثلة كل واحدة ٢ أوم على التوالي مع مصدر ١٢ فولت ⇒ المقاومة المكافئة ٦ أوم، والتيار = ١٢ ÷ ٦ = ٢ أمبير.'] }],
      figs: [['science-1-1-13.jpg', 'دائرة كهربية بها ثلاثة مصابيح']] },
    { key: 'home', n: 7, title: 'ليه الأجهزة المنزلية على التوازي؟', tag: 'ص٤٩',
      lead: 'الأجهزة المنزلية بتتوصل على التوازي: كل جهاز ليه مسار مستقل مع المصدر، فلو جهاز اتفصل أو اتلف، الباقي بيفضل شغال.',
      cards: [{ h: 'الفايدة', p: ['كل جهاز بياخد فرق الجهد كامل، وفصل جهاز ما بيوقفش الباقي.'] }],
      figs: [] },
    { key: 'power', n: 8, title: 'القدرة الكهربية', tag: 'ص٥٠',
      lead: 'القدرة الكهربية هي معدل استهلاك الجهاز للطاقة الكهربية، يعني كمية الطاقة اللي بيستهلكها في الثانية، ووحدتها الوات = جول لكل ثانية.',
      cards: [{ h: 'مثال', p: ['مصباح ليد مكتوب عليه ٩ وات ⇒ بيستهلك ٩ جول في الثانية.'] }],
      figs: [['science-1-1-08.jpg', 'شكل (١٠): مصباح ليد']] },
    { key: 'energy', n: 9, title: 'الطاقة والتكلفة', tag: 'ص٥١',
      lead: 'الطاقة المستهلكة بتتقاس بالكيلووات.ساعة، والكيلووات.ساعة = ٣٫٦ × ١٠⁶ جول. والتكلفة = (القدرة بالوات ÷ ١٠٠٠) × عدد الساعات × سعر الكيلووات.ساعة.',
      cards: [{ h: 'مثال من الكتاب', p: ['فلورسنت مدمج ٢٠ وات وليد ١٢ وات، ١٢ ساعة يوميًا، وسعر الكيلووات.ساعة ١٫٥٥ جنيه ⇒ الليد ٦٫٧ جنيه شهريًا والفلورسنت ١١٫٢ جنيه.'] }],
      figs: [['science-1-1-09.jpg', 'شكل (١١): عداد منزلي يسجل استهلاك الطاقة الكهربية'], ['science-1-1-10.jpg', 'شكل (١٢): مصباح فلورست ومصباح ليد']] },
    { key: 'appliances', n: 10, title: 'الأجهزة الأعلى استهلاكًا وبطاقة الكفاءة', tag: 'ص٥٠–٥٢',
      lead: 'الأجهزة الحرارية والتكييف هي الأعلى استهلاكًا: المكواة والمدفأة من ١ لـ٢٫٥ كيلووات، والتلفاز والكمبيوتر المحمول والمروحة أقل بكتير. وبطاقة كفاءة الطاقة بسهمها الأخضر بتقول إن الجهاز أعلى كفاءة وأقل استهلاك.',
      cards: [{ h: 'اقرا البطاقة', p: ['السهم الأخضر ⇒ أعلى كفاءة وأقل استهلاك للطاقة الكهربية.'] }],
      figs: [['science-1-1-07.jpg', 'شكل (٩): بطاقة كفاءة الطاقة'], ['science-1-1-11.jpg', 'جدول القدرة الكهربية للأجهزة المنزلية']] },
    { key: 'safety', n: 11, title: 'السلامة والتحميل الزائد', tag: 'ص٥٢',
      lead: 'لازم نتأكد إن إيدينا والأسلاك جافة قبل غلق الدائرة، لأن ماء الصنبور موصل للكهربا وبيسبب الصعق. وتوصيل أجهزة كتير عالية القدرة في مقبس واحد بيعمل تحميل زائد، وبيزود شدة التيار لدرجة ممكن تعمل حرائق.',
      cards: [{ h: 'قاعدتين', li: ['إيد جافة وأسلاك جافة.', 'ما تحمّلش مقبس واحد بأجهزة قدرتها عالية.'] }],
      figs: [['science-1-1-12.jpg', 'شكل (١٣): التحميل الزائد']] },
    { key: 'medical', n: 12, title: 'تطبيق طبي: منظم ضربات القلب', tag: 'ص٥٠',
      lead: 'منظم ضربات القلب المزروع تحت الجلد مكوناته بطارية وشريحة ذكية (دوائر إلكترونية دقيقة) وأسلاك بتتصل مباشرة بعضلة القلب.',
      cards: [{ h: 'ليه مثال مهم؟', p: ['نفس قوانين الدوائر هي اللي بتخلي الجهاز يشتغل جوه الجسم.'] }],
      figs: [] }
  ];

  function buildExplain(app) {
    var E = (window.EXPLAIN || {})['science:1:1'];
    if (!E) return null;
    var s = h('section', 'azp11-sec');
    var head = h('div', 'azp11-h');
    head.appendChild(h('div', 'k', ar(15)));
    head.appendChild(h('h2', null, 'نفس الدرس بكلام أبسط'));
    head.appendChild(h('div', 'tag', 'من data-explain-science.js'));
    s.appendChild(head);
    var card = h('div', 'azp11-card');
    var easy = E.easy || [];
    var shown = 0;
    function addParas(n) {
      for (var i = shown; i < Math.min(easy.length, shown + n); i++) card.appendChild(p(null, easy[i]));
      shown = Math.min(easy.length, shown + n);
    }
    addParas(5);
    if (easy.length > 5) {
      var more = h('button', 'azp11-done', 'شوف الباقي (' + ar(easy.length - 5) + ' فقرة)');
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
    var X = (window.EXAMPLES || {})['science:1:1'] || [];
    if (!X.length) return null;
    var s = h('section', 'azp11-sec');
    var head = h('div', 'azp11-h');
    head.appendChild(h('div', 'k', ar(14)));
    head.appendChild(h('h2', null, 'من الحياة'));
    head.appendChild(h('div', 'tag', 'أمثلة من يوم الطالبة'));
    s.appendChild(head);
    var card = h('div', 'azp11-card');
    var ul = h('ul');
    X.forEach(function (t) { ul.appendChild(h('li', null, t)); });
    card.appendChild(ul);
    s.appendChild(card);
    s.appendChild(doneBtn('life'));
    return s;
  }
  function buildLab(app) {
    var s = h('section', 'azp11-sec');
    var head = h('div', 'azp11-h');
    head.appendChild(h('div', 'k', ar(15)));
    head.appendChild(h('h2', null, 'التفاعل والخطوات'));
    head.appendChild(h('div', 'tag', 'ص٤٦–٥٣'));
    s.appendChild(head);
    s.appendChild(p('azp11-lead', 'المعمل والودجت شغالين هنا مباشرة: توصّل الدائرة بإيدك، وتقلب بين التوالي والتوازي وتشوف التيار والمقاومة المكافئة والسطوع، وتحسب القدرة والتكلفة بطريقة الكتاب ص٥١.'));
    var labWrap = h('div', 'azp11-wbox');
    var wbar = h('div', 'azp11-wbar');
    wbar.appendChild(h('span', 'wt', 'المعمل والودجت'));
    wbar.appendChild(h('span', 'ws', 'معمل + ودجت'));
    labWrap.appendChild(wbar);
    var w = h('div', 'azp11-wbody');
    w.setAttribute('data-science-lab', 'lab-circuits');
    labWrap.appendChild(w);
    var w2 = h('div', 'azp11-wbody2');
    w2.setAttribute('data-science-widget', 'widget-science-1-1');
    labWrap.appendChild(w2);
    s.appendChild(labWrap);
    s.appendChild(doneBtn('lab'));
    return s;
  }

  /* عزل المعادلات اللاتينية: أي مقطع لاتيني/أرقام جوه نص عربي بيتلفّ في LRI/PDI
     عشان ما يتقلبش على الشاشة في سياق RTL (زي I = V ÷ R). */
  var ISO_RE = /([A-Za-z][A-Za-z0-9]*(?:[ \u00A0]*(?:[=÷×+\-\/<>≈≠])[ \u00A0]*[A-Za-z0-9٠-٩]+)+)/g;
  var ISO_NUM = /([٠-٩]+(?:[ \u00A0]*[×÷+\-=\/][ \u00A0]*[٠-٩]+)+)/g;
  function isoMath(root) {
    if (!root) return;
    var w = document.createTreeWalker(root, 4, null, false), nodes = [], n;
    while ((n = w.nextNode())) nodes.push(n);
    for (var i = 0; i < nodes.length; i++) {
      var t = nodes[i], v = t.nodeValue;
      if (!v || v.indexOf('\u2066') !== -1) continue;
      var nv = v.replace(ISO_NUM, '\u2066$1\u2069').replace(ISO_RE, '\u2066$1\u2069');
      if (nv !== v) t.nodeValue = nv;
    }
  }

  var STATE = null;
  function paintProg() {
    var total = KEYS.length, n = 0;
    for (var i = 0; i < KEYS.length; i++) if (STATE.done[KEYS[i]]) n++;
    var pct = Math.round(n / total * 100);
    var fill = document.getElementById('azp11-fill'), num = document.getElementById('azp11-num');
    if (fill) fill.style.width = pct + '%';
    if (num) num.textContent = ar(pct) + '٪';
    var bs = document.querySelectorAll('[data-azp11-done]');
    for (var j = 0; j < bs.length; j++) {
      var k = bs[j].getAttribute('data-azp11-done');
      if (STATE.done[k]) { bs[j].className = 'azp11-done on'; bs[j].textContent = '✔ خلصته'; }
    }
  }
  function doneBtn(key) {
    var b = h('button', 'azp11-done', 'خلصت الجزء ده');
    b.type = 'button';
    b.setAttribute('data-azp11-done', key);
    b.addEventListener('click', function () {
      STATE.done[key] = 1; save(STATE); paintProg();
    });
    return b;
  }

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azp11-css')) {
      var st = document.createElement('style'); st.id = 'azp11-css'; st.textContent = CSS;
      document.head.appendChild(st);
    }
    STATE = load();
    root.innerHTML = '';
    var app = h('div', 'azp11');

    /* الغلاف */
    var hero = h('div', 'azp11-hero');
    var kick = h('div', 'azp11-kick');
    kick.appendChild(h('span', 'dot'));
    kick.appendChild(h('span', null, 'الوحدة الثانية — الكهربية والمغناطيسية'));
    kick.appendChild(h('span', null, '·'));
    kick.appendChild(h('span', null, 'الدرس الثاني'));
    hero.appendChild(kick);
    var h1 = h('h1');
    h1.appendChild(document.createTextNode('الدوائر '));
    h1.appendChild(h('em', null, 'الكهربية'));
    hero.appendChild(h1);
    hero.appendChild(p('sub', 'الدرس بيديك قانون أوم وإزاي تطبقه حسابيًا وبيانيًا، وبعدها التوصيل على التوالي والتوازي والمقاومة المكافئة، وبعدها القدرة والطاقة والتكلفة والسلامة.'));
    var meta = h('div', 'azp11-meta');
    ['الكتاب ص٤٦–٥٣', 'قانون أوم', 'توالي وتوازي', 'القدرة والتكلفة', 'السلامة'].forEach(function (t) { meta.appendChild(h('span', null, t)); });
    hero.appendChild(meta);
    var goals = h('div', 'azp11-goals');
[
      ['١', 'يذكر نص قانون أوم ويطبقه بالرموز.'],
      ['٢', 'يستخرج المقاومة من ميل الخط البياني.'],
      ['٣', 'يفرّق بين التوصيل على التوالي والتوازي.'],
      ['٤', 'يحسب المقاومة المكافئة وشدة التيار.'],
      ['٥', 'يحسب القدرة والطاقة والتكلفة بالكيلووات.ساعة.'],
      ['٦', 'يحدد قواعد السلامة والتحميل الزائد.']
    ].forEach(function (g) {
      var d = h('div', 'azp11-goal');
      d.appendChild(h('b', null, g[0]));
      d.appendChild(h('span', null, g[1]));
      goals.appendChild(d);
    });
    hero.appendChild(goals);
    app.appendChild(hero);

    /* شريط التقدّم */
    var prog = h('div', 'azp11-prog');
    prog.appendChild(h('span', null, 'خطواتك'));
    var bar = h('div', 'bar'); var fill = h('i'); fill.id = 'azp11-fill'; bar.appendChild(fill);
    prog.appendChild(bar);
    var num = h('span', 'num', '٠٪'); num.id = 'azp11-num';
    prog.appendChild(num);
    app.appendChild(prog);

    /* الأجزاء */
    SECS.forEach(function (S) {
      var sec = h('section', 'azp11-sec');
      var head = h('div', 'azp11-h');
      head.appendChild(h('div', 'k', ar(S.n)));
      head.appendChild(h('h2', null, S.title));
      head.appendChild(h('div', 'tag', S.tag));
      sec.appendChild(head);
      sec.appendChild(p('azp11-lead', S.lead));
      (S.cards || []).forEach(function (c) {
        var card = h('div', 'azp11-card');
        if (c.h) card.appendChild(h('h3', null, c.h));
        if (c.p) c.p.forEach(function (t) { card.appendChild(p(null, t)); });
        if (c.li) { var ul = h('ul'); c.li.forEach(function (t) { ul.appendChild(h('li', null, t)); }); card.appendChild(ul); }
        sec.appendChild(card);
      });
      (S.figs || []).forEach(function (f) {
        var fig = h('figure', 'azp11-fig');
        var img = document.createElement('img');
        img.src = FIG + f[0]; img.alt = f[1]; img.loading = 'lazy';
        fig.appendChild(img);
        var capTxt = String(f[1]).replace(/^شكل\s*\([٠-٩0-9]+\)\s*:\s*/, '');
        fig.appendChild(h('figcaption', null, capTxt + ' — الكتاب ' + S.tag));
        sec.appendChild(fig);
      });
      sec.setAttribute('data-azp11-sec', S.key);
      sec.appendChild(doneBtn(S.key));
      app.appendChild(sec);
    });

    var ex = buildExplain(app); if (ex) app.appendChild(ex);
    var lf = buildLife(app); if (lf) app.appendChild(lf);
    var lb = buildLab(app); if (lb) app.appendChild(lb);

    /* أزرار: أسئلة الدرس + المعمل */
    var acts = h('div', 'azp11-acts');
    var qb = h('button', 'azp11-btn', 'أسئلة الدرس في البنك');
    qb.type = 'button';
    qb.addEventListener('click', function () {
      try {
        if (window.APP && typeof window.APP.startSession === 'function') { window.APP.startSession('science', 'practice'); return; }
      } catch (e) { }
      try { window.location.hash = 'practice:science'; } catch (e2) { }
    });
    acts.appendChild(qb);
    var lb2 = h('button', 'azp11-btn ghost', 'روح للمعمل');
    lb2.type = 'button';
    lb2.addEventListener('click', function () {
      var el = document.getElementById('azp11-lab-anchor');
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    acts.appendChild(lb2);
    app.appendChild(acts);
    app.appendChild(p('azp11-src', 'المصدر: كتاب العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي — الترم الأول 2026/2027 — وزارة التربية والتعليم، ص٤٦–٥٣. صفحة الكتاب = صفحة PDF − ٧.'));

    /* عزل المعادلات في نص الصفحة، وفي المعمل/الودجت بعد التركيب (وبعد أي تحديث) */
    try { isoMath(app); } catch (eI) { }
    root.appendChild(app);

    /* المعمل والودجت يتركّبوا بعد ما العناصر تبقى في الصفحة */
    var anchor = document.createElement('div');
    anchor.id = 'azp11-lab-anchor';
    app.insertBefore(anchor, acts);
    try {
      ['lab-circuits'].forEach(function (lid) {
        var L2 = NS.labs && NS.labs[lid];
        if (!L2) return;
        var nodes = document.querySelectorAll('[data-science-lab="' + lid + '"]');
        for (var i = 0; i < nodes.length; i++) { try { L2.mount(nodes[i]); } catch (e) { } }
      });
      var wg = NS.widgets['widget-science-1-1'];
      if (wg) {
        var wn = document.querySelectorAll('[data-science-widget="widget-science-1-1"]');
        for (var j = 0; j < wn.length; j++) { try { wg.mount(wn[j]); } catch (e2) { } }
      }
      var boxes = app.querySelectorAll('[data-science-lab],[data-science-widget]');
      for (var b = 0; b < boxes.length; b++) {
        (function (box) {
          try {
            isoMath(box);
            var mo = new MutationObserver(function () { isoMath(box); });
            mo.observe(box, { childList: true, subtree: true, characterData: true });
          } catch (eM) { }
        })(boxes[b]);
      }
    } catch (e3) { }

    paintProg();

    /* آخر مكان وقفت فيه: بيتسجل بالمعنى (مفتاح الجزء) مش بترتيب المصفوفة */
    try {
      if (window.IntersectionObserver) {
        var io = new window.IntersectionObserver(function (ents) {
          for (var i = 0; i < ents.length; i++) {
            if (!ents[i].isIntersecting) continue;
            var k = ents[i].target.getAttribute('data-azp11-sec');
            if (k && STATE.pos !== k) { STATE.pos = k; save(STATE); }
          }
        }, { rootMargin: '-30% 0px -60% 0px' });
        var all = document.querySelectorAll('[data-azp11-sec]');
        for (var m = 0; m < all.length; m++) io.observe(all[m]);
      }
    } catch (e4) { }
    if (STATE.pos) {
      var back = document.querySelector('[data-azp11-sec="' + STATE.pos + '"]');
      if (back && back.scrollIntoView) {
        try { back.scrollIntoView({ behavior: 'auto', block: 'start' }); } catch (e5) { }
      }
    }
  }

  NS.widgets[ID] = { id: ID, title: 'الدرس الثاني — الدوائر الكهربية', mount: mount };
  NS.labs['lesson-u2-l2'] = NS.widgets[ID];
  NS.lessons = NS.lessons || {};
  NS.lessons['science:1:1'] = { widget: ID, title: 'الدوائر الكهربية', pages: 'ص٤٦–٥٣' };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
