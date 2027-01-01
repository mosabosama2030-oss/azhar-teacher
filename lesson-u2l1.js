/* =====================================================================
   lesson-u2l1.js — صفحة الدرس الأول: التيار الكهربي
   الوحدة الثانية — العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي الأزهري
   الترم الأول 2026/2027 — الكتاب ص٣٥–٤٥ (صفحة الكتاب = صفحة PDF − ٧)

   ملف مستقل: لا مكتبات خارجية ولا شبكة، ولا يلمس أي ملف من ملفات المحرك.
   الاستخدام:
     <script src="lesson-u2l1.js"></script>
     <div data-science-widget="lesson-u2-l1"></div>
   أو: AzharScience.widgets['lesson-u2-l1'].mount(el)

   كل نص علمي هنا من الكتاب نفسه (ص٣٥–٤٥). الشرح المبسّط والأمثلة بتتقرا من
   data-explain-science.js وdata-examples-science.js وقت العرض، مش مكتوبة هنا.
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  if (!NS.labs) NS.labs = {};
  var ID = 'lesson-u2-l1';
  var LS = 'azhar.u2l1.v2';          /* v2: مفتاح جديد، فتقدّم النسخة القديمة ما يتلخبطش */
  var FIG = 'assets/figures/science/';

  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function p(cls, txt) { return h('p', cls, txt); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function L(txt) { var s = h('span', 'azp10-ltr', txt); return s; }

  /* ---------------- التقدّم: مفاتيح ثابتة بالمعنى، مش بترتيب المصفوفة ---------------- */
  var KEYS = ['current', 'free-electrons', 'intensity', 'ammeter', 'circuit', 'voltage', 'emf', 'sources', 'series-parallel', 'resistance', 'filament', 'symbols', 'simple', 'life', 'lab', 'quiz'];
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
    '.azp10{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;max-width:860px;margin:0 auto;}',
    '.azp10 *{box-sizing:border-box;}',
    '.azp10-hero{background:linear-gradient(160deg,#0c3a2d,#15523f);color:#f6f1e2;border-radius:22px;padding:20px 20px 18px;}',
    '.azp10-kick{display:flex;gap:8px;align-items:center;font-size:11.5px;color:#cfe6da;flex-wrap:wrap;}',
    '.azp10-kick .dot{width:7px;height:7px;border-radius:50%;background:#c8a53c;display:inline-block;}',
    '.azp10-hero h1{margin:8px 0 6px;font-size:24px;line-height:1.45;color:#fff;}',
    '.azp10-hero h1 em{color:#efdca6;font-style:normal;}',
    '.azp10-hero .sub{font-size:13px;line-height:1.95;color:#dcefe4;margin:0;}',
    '.azp10-meta{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;}',
    '.azp10-meta span{background:rgba(255,255,255,.1);border:1px solid rgba(239,220,166,.28);color:#efdca6;',
    'font-size:11px;padding:4px 9px;border-radius:999px;}',
    '.azp10-goals{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:12px;}',
    '.azp10-goal{background:rgba(255,255,255,.07);border:1px solid rgba(239,220,166,.18);border-radius:12px;padding:8px 10px;display:flex;gap:8px;font-size:12px;line-height:1.7;}',
    '.azp10-goal b{color:#efdca6;flex:0 0 auto;}',
    '.azp10-prog{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #e6e1d3;',
    'border-radius:14px;padding:9px 12px;margin:14px 0;font-size:12px;color:#0c3a2d;box-shadow:0 6px 18px rgba(12,58,45,.06);}',
    '.azp10-prog .bar{flex:1;height:8px;background:#eae4d6;border-radius:999px;overflow:hidden;}',
    '.azp10-prog .bar i{display:block;height:100%;background:linear-gradient(90deg,#2f7d5d,#7bc4a2);width:0;transition:width .35s;}',
    '.azp10-prog .num{font-weight:700;color:#15523f;min-width:38px;text-align:left;}',
    '.azp10-sec{background:#fff;border:1px solid #e6e1d3;border-radius:18px;padding:16px;margin-bottom:14px;}',
    '.azp10-h{display:flex;align-items:center;gap:9px;margin-bottom:6px;}',
    '.azp10-h .k{width:26px;height:26px;border-radius:9px;background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;',
    'display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex:0 0 auto;}',
    '.azp10-h h2{margin:0;font-size:16px;color:#0c3a2d;line-height:1.5;}',
    '.azp10-h .tag{margin-inline-start:auto;font-size:11px;color:#8a8574;background:#f7f4ec;border:1px solid #e6e1d3;',
    'border-radius:999px;padding:3px 8px;flex:0 0 auto;}',
    '.azp10-lead{font-size:13px;line-height:2;color:#3a4a42;margin:6px 0 12px;}',
    '.azp10-card{background:#fcfbf7;border:1px solid #e6e1d3;border-radius:14px;padding:12px;margin-bottom:10px;}',
    '.azp10-card h3{margin:0 0 6px;font-size:13.5px;color:#15523f;}',
    '.azp10-card p,.azp10-card li{font-size:12.5px;line-height:1.95;color:#2b3a33;}',
    '.azp10-card ul{margin:6px 0 0;padding-inline-start:20px;}',
    '.azp10-fig{margin:10px 0;border:1px solid #e6e1d3;border-radius:14px;overflow:hidden;background:#f2efe6;}',
    '.azp10-fig img{width:100%;max-height:260px;object-fit:contain;display:block;}',
    '.azp10-fig figcaption{font-size:11.5px;color:#5a4a1e;background:#fdf6e3;border-top:1px solid #e6d29a;padding:7px 10px;line-height:1.7;}',
    '.azp10-note{background:#fdf6e3;border:1px solid #e6d29a;border-radius:12px;padding:9px 11px;font-size:12px;line-height:1.9;color:#5a4a1e;margin-top:8px;}',
    '.azp10-ltr{direction:ltr;unicode-bidi:isolate;display:inline-block;}',
    '.azp10-done{display:inline-flex;align-items:center;gap:6px;font-size:12px;border:1px solid #0c3a2d;background:#fff;',
    'color:#0c3a2d;border-radius:999px;padding:6px 12px;cursor:pointer;font-family:inherit;margin-top:8px;}',
    '.azp10-done.on{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azp10-acts{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0;}',
    '.azp10-btn{font-family:inherit;font-size:13px;border-radius:12px;padding:10px 16px;cursor:pointer;border:1px solid #0c3a2d;',
    'background:#0c3a2d;color:#fff;}',
    '.azp10-btn.ghost{background:#fff;color:#0c3a2d;}',
    '.azp10-mount{margin-top:10px;}',
    '.azp10-wbox{background:#fff;border:1px solid #d9d3c3;border-radius:16px;padding:10px;margin-top:10px;box-shadow:0 8px 22px rgba(12,58,45,.06);}',
    '.azp10-wbar{display:flex;align-items:center;gap:8px;margin:0 2px 10px;}',
    '.azp10-wbar .wt{font-size:12.5px;font-weight:700;color:#0c3a2d;}',
    '.azp10-wbar .ws{margin-inline-start:auto;font-size:11px;color:#8a8574;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:999px;padding:2px 8px;}',
    '.azp10-wbody2{background:#fcfbf7;border:1px solid #efeade;border-radius:12px;padding:10px;margin-top:8px;}',
    '.azp10-wbody{background:#fcfbf7;border:1px solid #efeade;border-radius:12px;padding:10px;}',
    '.azp10-src{font-size:11px;color:#8a8574;margin-top:8px;line-height:1.7;}'
  ].join('');

  /* ---------------- محتوى الأجزاء (من الكتاب) ---------------- */
  var SECS = [
    { key: 'current', n: 1, title: 'التيار الكهربي: من الدينامو للدائرة', tag: 'ص٣٥',
      lead: 'الكهربا اللي بتمشي في السلك اسمها تيار كهربي. الشحنات الكهربية هي اللي بتتحرك، ولما تتحرك في موصل بيبقى فيه تيار. وفي الدورة الكاملة، المصدر بيدفع الشحنات في الدائرة.',
      cards: [{ h: 'الفكرة في سطر', p: ['تيار كهربي = شحنات كهربية بتتحرك في موصل.'] }],
      figs: [['science-1-0-01.jpg', 'شكل (١): دينامو الدراجة — مصدر التيار الكهربي'], ['science-1-0-02.jpg', 'شكل (٢): دائرة كهربية بسيطة']] },
    { key: 'free-electrons', n: 2, title: 'الموصلات والإلكترونات الحرة', tag: 'ص٣٦',
      lead: 'الفلزات زي النحاس والألومنيوم موصلات كويسة لأن ذراتها بتميل تفقد بعض إلكتروناتها، فتبقى إلكترونات حرة تقدر تتحرك. من غير فرق جهد حركتها عشوائية، ومع فرق الجهد بتبدأ تمشي في اتجاه واحد.',
      cards: [{ h: 'ليه النحاس موصل كويس؟', li: ['ذراته بتفقد إلكترونات.', 'تبقى إلكترونات حرة.', 'الإلكترون الحر بيمشي عشوائي لحد ما يبقى فيه فرق جهد.'] }],
      figs: [['science-1-0-03.jpg', 'شكل (٣): الحركة العشوائية لإلكترون حر'], ['science-1-0-04.jpg', 'شكل (٤): تدفق الإلكترونات الحرة في الموصل']] },
    { key: 'intensity', n: 3, title: 'شدة التيار الكهربي', tag: 'ص٣٧',
      lead: 'شدة التيار هي كمية الشحنة الكهربية اللي بتمر في مقطع الموصل في الثانية الواحدة، ووحدتها الأمبير. يعني شدة التيار = الشحنة ÷ الزمن.',
      cards: [{ h: 'مثال من الكتاب', p: ['شحنة ٢٠ كولوم عدّت في ٤ ثواني ⇒ شدة التيار = ٢٠ ÷ ٤ = ٥ أمبير.'] }, { h: 'خد بالك', li: ['الزمن لازم بالثانية.', 'الأمبير = كولوم لكل ثانية.'] }],
      figs: [['science-1-0-05.jpg', 'شكل (٥): السيارات في مضمار السباق — تشبيه لحركة الشحنات'], ['science-1-0-06.jpg', 'شكل (٦): مرور الشحنات الكهربية خلال مقطع الموصل']] },
    { key: 'ammeter', n: 4, title: 'قياس شدة التيار: الأميتر', tag: 'ص٣٧',
      lead: 'الأميتر بيقيس شدة التيار، وبيتوصل على التوالي مع الجزء اللي بنقيس تياره، عشان التيار كله يعدي من خلاله.',
      cards: [{ h: 'طريقة التوصيل', li: ['الأميتر على التوالي.', 'الفولتميتر على التوازي بين النقطتين.'] }],
      figs: [['science-1-0-07.jpg', 'شكل (٨): قياس شدة التيار بالأميتر']] },
    { key: 'circuit', n: 5, title: 'الدائرة المفتوحة والمغلقة', tag: 'ص٣٨',
      lead: 'التيار بيمشي في دائرة مقفولة. المفتاح بيفتح الدائرة فيقف التيار، وبيقفلها فيرجع التيار يمشي. والصمام في تشبيه الكتاب زي المفتاح: مغلق أو مفتوح.',
      cards: [{ h: 'قاعدة', p: ['مفتاح مفتوح ⇒ دائرة مفتوحة ⇒ مفيش تيار.'] }],
      figs: [['science-1-0-08.jpg', 'شكل (٩): الصمام مغلق — تشبيه للمفتاح'], ['science-1-0-09.jpg', 'شكل (١٠): الصمام مفتوح — تشبيه للمفتاح']] },
    { key: 'voltage', n: 6, title: 'فرق الجهد الكهربي', tag: 'ص٣٩',
      lead: 'فرق الجهد بين نقطتين هو الشغل اللازم لنقل شحنة مقدارها كولوم واحد بين النقطتين. وحدته الفولت، والفولت = جول لكل كولوم.',
      cards: [{ h: 'الفولت', li: ['١ فولت = ١ جول لكل كولوم.', 'التيار ما بيمشيش بين نقطتين لو مفيش فرق جهد بينهم.'] }],
      figs: [['science-1-0-10.jpg', 'شكل (١٤): قياس فرق الجهد بين طرفي المصباح']] },
    { key: 'emf', n: 7, title: 'القوة الدافعة والمقاومة الداخلية', tag: 'ص٣٩–٤١',
      lead: 'القوة الدافعة الكهربية للمصدر هي مقدار الشغل الكلي اللي المصدر بيبذله لنقل كولوم واحد خلال الدائرة كلها. والمصدر نفسه فيه مقاومة داخلية، وعشان كده القوة الدافعة أكبر من فرق الجهد بين القطبين.',
      cards: [{ h: 'الفرق بينهم', li: ['فرق الجهد: بين نقطتين في الموصل.', 'القوة الدافعة: المصدر والدائرة كلها.', 'المقاومة الداخلية بتاخد جزء ⇒ القوة الدافعة أكبر من فرق الجهد الخارجي.'] }],
      figs: [['science-1-0-11.jpg', 'شكل (١٦): عمود كهربي (بطارية)']] },
    { key: 'sources', n: 8, title: 'مصادر الكهرباء: مولد وعمود', tag: 'ص٣٩',
      lead: 'المولد الكهربي بيدي تيار متردد بتتغير شدته واتجاهه مع الزمن، أما العمود والبطارية فبيدّوا تيار مستمر في اتجاه واحد. واتفق العلماء إن اتجاه التيار من القطب الموجب (الأعلى جهدًا) للقطب السالب في الدائرة الخارجية.',
      cards: [{ h: 'اتجاه التيار', p: ['في الدائرة الخارجية: من الموجب للسالب.'] }],
      figs: [['science-1-0-12.jpg', 'شكل (١٨): قياس فرق الجهد بين قطبي عمود كهربي']] },
    { key: 'series-parallel', n: 9, title: 'الأعمدة على التوالي والتوازي', tag: 'ص٤١',
      lead: 'لما نوصل أعمدة كهربية متماثلة على التوالي، القوى الدافعة بتتجمع: تلات أعمدة كل واحد ٣ فولت بيدوا ٩ فولت. لكن على التوازي، القوة الدافعة للبطارية بتفضل زي العمود الواحد.',
      cards: [{ h: 'قاعدة سريعة', li: ['توالي: القوة الدافعة بتتجمع.', 'توازي: القوة الدافعة زي عمود واحد.'] }],
      figs: [['science-1-0-13.jpg', 'شكل (٢٣): دائرة كهربية ببطاريتين على التوالي']] },
    { key: 'resistance', n: 10, title: 'المقاومة الكهربية وعواملها', tag: 'ص٤٢–٤٣',
      lead: 'المقاومة الكهربية هي الممانعة اللي بتواجه الشحنات وهي بتتحرك في الموصل، ووحدتها الأوم. وبتزيد لما الطول يزيد، وبتقل لما مساحة المقطع تزيد، وبتعتمد على نوع المادة (المقاومة النوعية).',
      cards: [{ h: 'الريوستات', p: ['لما نزوّد طول السلك اللي التيار بيمر فيه، المقاومة بتزيد وشدة التيار بتقل — وعشان كده الريوستات بتنظّم التيار، زي مفتاح الصوت.'] }],
      figs: [['science-1-0-14.jpg', 'شكل (٢٤): مقاومة ثابتة'], ['science-1-0-15.jpg', 'شكل (٢٦): الريوستات المنزلق'], ['science-1-0-16.jpg', 'شكل (٢٧): مفتاح الصوت']] },
    { key: 'filament', n: 11, title: 'فتيلة المصباح والحرارة', tag: 'ص٤٣',
      lead: 'فتيلة المصباح المتوهج مقاومتها أكبر بكتير من سلك التوصيل: رفيعة وطويلة ومصنوعة من التنجستين، والسلك التاني أسمك وأقصر ومصنوع من النحاس. ولما التيار يمر، كمية الحرارة بتزيد لما المقاومة تبقى أعلى.',
      cards: [{ h: 'النتيجة', p: ['الفتيلة بتسخن وتضيء، وأسلاك التوصيل ما بتسخنش.'] }],
      figs: [] },
    { key: 'symbols', n: 12, title: 'رموز الدائرة الكهربية', tag: 'ص٤٤',
      lead: 'في المخططات كل مكوّن له رمز: المصباح، المفتاح، البطارية، المقاومة الثابتة، المقاومة المتغيرة (الريوستات)، والأميتر والفولتميتر.',
      cards: [{ h: 'ليه الرموز؟', p: ['عشان نرسم الدائرة بسرعة وبشكل موحّد يفهمه أي حد.'] }],
      figs: [['science-1-0-17.jpg', 'جدول رموز مكونات الدائرة الكهربية'], ['science-1-0-18.jpg', 'شكل (٣٢): رسم تخطيطي لدائرة كهربية']] }
  ];

  function buildExplain(app) {
    var E = (window.EXPLAIN || {})['science:1:0'];
    if (!E) return null;
    var s = h('section', 'azp10-sec');
    var head = h('div', 'azp10-h');
    head.appendChild(h('div', 'k', ar(15)));
    head.appendChild(h('h2', null, 'نفس الدرس بكلام أبسط'));
    head.appendChild(h('div', 'tag', 'من data-explain-science.js'));
    s.appendChild(head);
    var card = h('div', 'azp10-card');
    var easy = E.easy || [];
    var shown = 0;
    function addParas(n) {
      for (var i = shown; i < Math.min(easy.length, shown + n); i++) card.appendChild(p(null, easy[i]));
      shown = Math.min(easy.length, shown + n);
    }
    addParas(5);
    if (easy.length > 5) {
      var more = h('button', 'azp10-done', 'شوف الباقي (' + ar(easy.length - 5) + ' فقرة)');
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
    var X = (window.EXAMPLES || {})['science:1:0'] || [];
    if (!X.length) return null;
    var s = h('section', 'azp10-sec');
    var head = h('div', 'azp10-h');
    head.appendChild(h('div', 'k', ar(13)));
    head.appendChild(h('h2', null, 'من الحياة'));
    head.appendChild(h('div', 'tag', 'أمثلة من يوم الطالبة'));
    s.appendChild(head);
    var card = h('div', 'azp10-card');
    var ul = h('ul');
    X.forEach(function (t) { ul.appendChild(h('li', null, t)); });
    card.appendChild(ul);
    s.appendChild(card);
    s.appendChild(doneBtn('life'));
    return s;
  }
  function buildLab(app) {
    var s = h('section', 'azp10-sec');
    var head = h('div', 'azp10-h');
    head.appendChild(h('div', 'k', ar(15)));
    head.appendChild(h('h2', null, 'التفاعل والخطوات'));
    head.appendChild(h('div', 'tag', 'ص٣٥–٤٥'));
    s.appendChild(head);
    s.appendChild(p('azp10-lead', 'المعمل والودجت شغالين هنا مباشرة: المعمل بتركّب فيه دائرة وتقيس التيار والجهد، والودجت بيحسب شدة التيار من الشحنة والزمن.'));
    var labWrap = h('div', 'azp10-wbox');
    var wbar = h('div', 'azp10-wbar');
    wbar.appendChild(h('span', 'wt', 'المعمل والودجت'));
    wbar.appendChild(h('span', 'ws', 'معمل + ودجت'));
    labWrap.appendChild(wbar);
    var w = h('div', 'azp10-wbody');
    w.setAttribute('data-science-lab', 'lab-electricity');
    labWrap.appendChild(w);
    var w2 = h('div', 'azp10-wbody2');
    w2.setAttribute('data-science-widget', 'widget-science-1-0');
    labWrap.appendChild(w2);
    s.appendChild(labWrap);
    s.appendChild(doneBtn('lab'));
    return s;
  }

  var STATE = null;
  function paintProg() {
    var total = KEYS.length, n = 0;
    for (var i = 0; i < KEYS.length; i++) if (STATE.done[KEYS[i]]) n++;
    var pct = Math.round(n / total * 100);
    var fill = document.getElementById('azp10-fill'), num = document.getElementById('azp10-num');
    if (fill) fill.style.width = pct + '%';
    if (num) num.textContent = ar(pct) + '٪';
    var bs = document.querySelectorAll('[data-azp10-done]');
    for (var j = 0; j < bs.length; j++) {
      var k = bs[j].getAttribute('data-azp10-done');
      if (STATE.done[k]) { bs[j].className = 'azp10-done on'; bs[j].textContent = '✔ خلصته'; }
    }
  }
  function doneBtn(key) {
    var b = h('button', 'azp10-done', 'خلصت الجزء ده');
    b.type = 'button';
    b.setAttribute('data-azp10-done', key);
    b.addEventListener('click', function () {
      STATE.done[key] = 1; save(STATE); paintProg();
    });
    return b;
  }

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azp10-css')) {
      var st = document.createElement('style'); st.id = 'azp10-css'; st.textContent = CSS;
      document.head.appendChild(st);
    }
    STATE = load();
    root.innerHTML = '';
    var app = h('div', 'azp10');

    /* الغلاف */
    var hero = h('div', 'azp10-hero');
    var kick = h('div', 'azp10-kick');
    kick.appendChild(h('span', 'dot'));
    kick.appendChild(h('span', null, 'الوحدة الثانية — الكهربية والمغناطيسية'));
    kick.appendChild(h('span', null, '·'));
    kick.appendChild(h('span', null, 'الدرس الأول'));
    hero.appendChild(kick);
    var h1 = h('h1');
    h1.appendChild(document.createTextNode('التيار '));
    h1.appendChild(h('em', null, 'الكهربي'));
    hero.appendChild(h1);
    hero.appendChild(p('sub', 'الدرس بيفكّك التيار الكهربي من أول الشحنة والإلكترون الحر، ويشرح شدة التيار وفرق الجهد والقوة الدافعة، وبعدها المقاومة وعواملها وأجهزة القياس ورموز الدائرة.'));
    var meta = h('div', 'azp10-meta');
    ['الكتاب ص٣٥–٤٥', 'شدة التيار', 'فرق الجهد', 'المقاومة', 'رموز الدائرة'].forEach(function (t) { meta.appendChild(h('span', null, t)); });
    hero.appendChild(meta);
    var goals = h('div', 'azp10-goals');
[
      ['١', 'يشرح معنى التيار الكهربي وإزاي الشحنات بتتحرك في الموصل.'],
      ['٢', 'يحسب شدة التيار من الشحنة والزمن.'],
      ['٣', 'يفرّق بين فرق الجهد والقوة الدافعة الكهربية.'],
      ['٤', 'يوضّح أثر المقاومة الداخلية للمصدر.'],
      ['٥', 'يستنتج العوامل اللي بتعتمد عليها المقاومة.'],
      ['٦', 'يحدّد أجهزة القياس ورموز مكونات الدائرة.']
    ].forEach(function (g) {
      var d = h('div', 'azp10-goal');
      d.appendChild(h('b', null, g[0]));
      d.appendChild(h('span', null, g[1]));
      goals.appendChild(d);
    });
    hero.appendChild(goals);
    app.appendChild(hero);

    /* شريط التقدّم */
    var prog = h('div', 'azp10-prog');
    prog.appendChild(h('span', null, 'خطواتك'));
    var bar = h('div', 'bar'); var fill = h('i'); fill.id = 'azp10-fill'; bar.appendChild(fill);
    prog.appendChild(bar);
    var num = h('span', 'num', '٠٪'); num.id = 'azp10-num';
    prog.appendChild(num);
    app.appendChild(prog);

    /* الأجزاء */
    SECS.forEach(function (S) {
      var sec = h('section', 'azp10-sec');
      var head = h('div', 'azp10-h');
      head.appendChild(h('div', 'k', ar(S.n)));
      head.appendChild(h('h2', null, S.title));
      head.appendChild(h('div', 'tag', S.tag));
      sec.appendChild(head);
      sec.appendChild(p('azp10-lead', S.lead));
      (S.cards || []).forEach(function (c) {
        var card = h('div', 'azp10-card');
        if (c.h) card.appendChild(h('h3', null, c.h));
        if (c.p) c.p.forEach(function (t) { card.appendChild(p(null, t)); });
        if (c.li) { var ul = h('ul'); c.li.forEach(function (t) { ul.appendChild(h('li', null, t)); }); card.appendChild(ul); }
        sec.appendChild(card);
      });
      (S.figs || []).forEach(function (f) {
        var fig = h('figure', 'azp10-fig');
        var img = document.createElement('img');
        img.src = FIG + f[0]; img.alt = f[1]; img.loading = 'lazy';
        fig.appendChild(img);
        var capTxt = String(f[1]).replace(/^شكل\s*\([٠-٩0-9]+\)\s*:\s*/, '');
        fig.appendChild(h('figcaption', null, capTxt + ' — الكتاب ' + S.tag));
        sec.appendChild(fig);
      });
      sec.setAttribute('data-azp10-sec', S.key);
      sec.appendChild(doneBtn(S.key));
      app.appendChild(sec);
    });

    var ex = buildExplain(app); if (ex) app.appendChild(ex);
    var lf = buildLife(app); if (lf) app.appendChild(lf);
    var lb = buildLab(app); if (lb) app.appendChild(lb);

    /* أزرار: أسئلة الدرس + المعمل */
    var acts = h('div', 'azp10-acts');
    var qb = h('button', 'azp10-btn', 'أسئلة الدرس في البنك');
    qb.type = 'button';
    qb.addEventListener('click', function () {
      try {
        if (window.APP && typeof window.APP.startSession === 'function') { window.APP.startSession('science', 'practice'); return; }
      } catch (e) { }
      try { window.location.hash = 'practice:science'; } catch (e2) { }
    });
    acts.appendChild(qb);
    var lb2 = h('button', 'azp10-btn ghost', 'روح للمعمل');
    lb2.type = 'button';
    lb2.addEventListener('click', function () {
      var el = document.getElementById('azp10-lab-anchor');
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    acts.appendChild(lb2);
    app.appendChild(acts);
    app.appendChild(p('azp10-src', 'المصدر: كتاب العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي — الترم الأول 2026/2027 — وزارة التربية والتعليم، ص٣٥–٤٥. صفحة الكتاب = صفحة PDF − ٧.'));

    root.appendChild(app);

    /* المعمل والودجت يتركّبوا بعد ما العناصر تبقى في الصفحة */
    var anchor = document.createElement('div');
    anchor.id = 'azp10-lab-anchor';
    app.insertBefore(anchor, acts);
    try {
      ['lab-electricity'].forEach(function (lid) {
        var L2 = NS.labs && NS.labs[lid];
        if (!L2) return;
        var nodes = document.querySelectorAll('[data-science-lab="' + lid + '"]');
        for (var i = 0; i < nodes.length; i++) { try { L2.mount(nodes[i]); } catch (e) { } }
      });
      var wg = NS.widgets['widget-science-1-0'];
      if (wg) {
        var wn = document.querySelectorAll('[data-science-widget="widget-science-1-0"]');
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
            var k = ents[i].target.getAttribute('data-azp10-sec');
            if (k && STATE.pos !== k) { STATE.pos = k; save(STATE); }
          }
        }, { rootMargin: '-30% 0px -60% 0px' });
        var all = document.querySelectorAll('[data-azp10-sec]');
        for (var m = 0; m < all.length; m++) io.observe(all[m]);
      }
    } catch (e4) { }
    if (STATE.pos) {
      var back = document.querySelector('[data-azp10-sec="' + STATE.pos + '"]');
      if (back && back.scrollIntoView) {
        try { back.scrollIntoView({ behavior: 'auto', block: 'start' }); } catch (e5) { }
      }
    }
  }

  NS.widgets[ID] = { id: ID, title: 'الدرس الأول — التيار الكهربي', mount: mount };
  NS.labs['lesson-u2-l1'] = NS.widgets[ID];
  NS.lessons = NS.lessons || {};
  NS.lessons['science:1:0'] = { widget: ID, title: 'التيار الكهربي', pages: 'ص٣٥–٤٥' };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
