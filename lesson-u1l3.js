/* =====================================================================
   lesson-u1l3.js — صفحة الدرس الثالث: التدخين ومخاطره
   الوحدة الأولى — العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي الأزهري
   الترم الأول 2026/2027 — الكتاب ص٢٥–٣٣ (صفحة الكتاب = صفحة PDF − ٧)

   ملف مستقل: لا مكتبات خارجية ولا شبكة، ولا يلمس أي ملف من ملفات المحرك.
   الاستخدام:
     <script src="lesson-u1l3.js"></script>
     <div data-science-widget="lesson-u1-l3"></div>
   أو: AzharScience.widgets['lesson-u1-l3'].mount(el)

   كل نص علمي هنا من الكتاب نفسه (ص١٦–٢٤). الشرح المبسّط والأمثلة بتتقرا من
   data-explain-science.js وdata-examples-science.js وقت العرض، مش مكتوبة هنا.
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  if (!NS.labs) NS.labs = {};
  var ID = 'lesson-u1-l3';
  var LS = 'azhar.u1l3.v2';          /* v2: مفتاح جديد، فتقدّم النسخة القديمة ما يتلخبطش */
  var FIG = 'assets/figures/science/';

  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function p(cls, txt) { return h('p', cls, txt); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function L(txt) { var s = h('span', 'azpg3-ltr', txt); return s; }

  /* ---------------- التقدّم: مفاتيح ثابتة بالمعنى، مش بترتيب المصفوفة ---------------- */
  var KEYS = ['tobacco', 'cigarette', 'cotton', 'smoke', 'heavy', 'alveoli', 'tar', 'co',
              'nicotine', 'environment', 'types', 'prevention', 'simple', 'life', 'lab', 'quiz'];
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
    '.azpg3{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;max-width:860px;margin:0 auto;}',
    '.azpg3 *{box-sizing:border-box;}',
    '.azpg3-hero{background:linear-gradient(160deg,#0c3a2d,#15523f);color:#f6f1e2;border-radius:22px;padding:20px 20px 18px;}',
    '.azpg3-kick{display:flex;gap:8px;align-items:center;font-size:11.5px;color:#cfe6da;flex-wrap:wrap;}',
    '.azpg3-kick .dot{width:7px;height:7px;border-radius:50%;background:#c8a53c;display:inline-block;}',
    '.azpg3-hero h1{margin:8px 0 6px;font-size:24px;line-height:1.45;color:#fff;}',
    '.azpg3-hero h1 em{color:#efdca6;font-style:normal;}',
    '.azpg3-hero .sub{font-size:13px;line-height:1.95;color:#dcefe4;margin:0;}',
    '.azpg3-meta{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;}',
    '.azpg3-meta span{background:rgba(255,255,255,.1);border:1px solid rgba(239,220,166,.28);color:#efdca6;',
    'font-size:11px;padding:4px 9px;border-radius:999px;}',
    '.azpg3-goals{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:12px;}',
    '.azpg3-goal{background:rgba(255,255,255,.07);border:1px solid rgba(239,220,166,.18);border-radius:12px;padding:8px 10px;display:flex;gap:8px;font-size:12px;line-height:1.7;}',
    '.azpg3-goal b{color:#efdca6;flex:0 0 auto;}',
    '.azpg3-prog{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #e6e1d3;',
    'border-radius:14px;padding:9px 12px;margin:14px 0;font-size:12px;color:#0c3a2d;box-shadow:0 6px 18px rgba(12,58,45,.06);}',
    '.azpg3-prog .bar{flex:1;height:8px;background:#eae4d6;border-radius:999px;overflow:hidden;}',
    '.azpg3-prog .bar i{display:block;height:100%;background:linear-gradient(90deg,#2f7d5d,#7bc4a2);width:0;transition:width .35s;}',
    '.azpg3-prog .num{font-weight:700;color:#15523f;min-width:38px;text-align:left;}',
    '.azpg3-sec{background:#fff;border:1px solid #e6e1d3;border-radius:18px;padding:16px;margin-bottom:14px;}',
    '.azpg3-h{display:flex;align-items:center;gap:9px;margin-bottom:6px;}',
    '.azpg3-h .k{width:26px;height:26px;border-radius:9px;background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;',
    'display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex:0 0 auto;}',
    '.azpg3-h h2{margin:0;font-size:16px;color:#0c3a2d;line-height:1.5;}',
    '.azpg3-h .tag{margin-inline-start:auto;font-size:11px;color:#8a8574;background:#f7f4ec;border:1px solid #e6e1d3;',
    'border-radius:999px;padding:3px 8px;flex:0 0 auto;}',
    '.azpg3-lead{font-size:13px;line-height:2;color:#3a4a42;margin:6px 0 12px;}',
    '.azpg3-card{background:#fcfbf7;border:1px solid #e6e1d3;border-radius:14px;padding:12px;margin-bottom:10px;}',
    '.azpg3-card h3{margin:0 0 6px;font-size:13.5px;color:#15523f;}',
    '.azpg3-card p,.azpg3-card li{font-size:12.5px;line-height:1.95;color:#2b3a33;}',
    '.azpg3-card ul{margin:6px 0 0;padding-inline-start:20px;}',
    '.azpg3-fig{margin:10px 0;border:1px solid #e6e1d3;border-radius:14px;overflow:hidden;background:#f2efe6;}',
    '.azpg3-fig img{width:100%;max-height:260px;object-fit:contain;display:block;}',
    '.azpg3-fig figcaption{font-size:11.5px;color:#5a4a1e;background:#fdf6e3;border-top:1px solid #e6d29a;padding:7px 10px;line-height:1.7;}',
    '.azpg3-note{background:#fdf6e3;border:1px solid #e6d29a;border-radius:12px;padding:9px 11px;font-size:12px;line-height:1.9;color:#5a4a1e;margin-top:8px;}',
    '.azpg3-ltr{direction:ltr;unicode-bidi:isolate;display:inline-block;}',
    '.azpg3-done{display:inline-flex;align-items:center;gap:6px;font-size:12px;border:1px solid #0c3a2d;background:#fff;',
    'color:#0c3a2d;border-radius:999px;padding:6px 12px;cursor:pointer;font-family:inherit;margin-top:8px;}',
    '.azpg3-done.on{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azpg3-acts{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0;}',
    '.azpg3-btn{font-family:inherit;font-size:13px;border-radius:12px;padding:10px 16px;cursor:pointer;border:1px solid #0c3a2d;',
    'background:#0c3a2d;color:#fff;}',
    '.azpg3-btn.ghost{background:#fff;color:#0c3a2d;}',
    '.azpg3-mount{margin-top:10px;}',
    '.azpg3-wbox{background:#fff;border:1px solid #d9d3c3;border-radius:16px;padding:10px;margin-top:10px;box-shadow:0 8px 22px rgba(12,58,45,.06);}',
    '.azpg3-wbar{display:flex;align-items:center;gap:8px;margin:0 2px 10px;}',
    '.azpg3-wbar .wt{font-size:12.5px;font-weight:700;color:#0c3a2d;}',
    '.azpg3-wbar .ws{margin-inline-start:auto;font-size:11px;color:#8a8574;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:999px;padding:2px 8px;}',
    '.azpg3-wbody{background:#fcfbf7;border:1px solid #efeade;border-radius:12px;padding:10px;}',
    '.azpg3-src{font-size:11px;color:#8a8574;margin-top:8px;line-height:1.7;}'
  ].join('');

  /* ---------------- محتوى الأجزاء (من الكتاب) ---------------- */
  var SECS = [
    { key: 'tobacco', n: 1, title: 'التبغ من النبات للسيجارة', tag: 'ص٢٥',
      lead: 'التبغ نبات بتتجمّع أوراقه وتتجفف، وبعدها بتتقطّع وبتتلف في ورق السيجارة. اللي بيحترق في السيجارة مش التبغ لوحده، فيه ورق ومواد مضافة.',
      cards: [{ h: 'خد بالك', li: ['السيجارة مش بتولّع، إحنا اللي بنولّعها.', 'الاحتراق جواها غير تام، وعشان كده نواتجه فيها أول أكسيد كربون وسخام.'] }],
      figs: [['science-0-2-01.jpg', 'شكل (١): نبات التبغ'], ['science-0-2-02.jpg', 'شكل (٤): أوراق التبغ الجافة']] },
    { key: 'cigarette', n: 2, title: 'مكونات السيجارة والاحتراق غير التام', tag: 'ص٢٥–٢٦',
      lead: 'السيجارة فيها تبغ وورق ومواد مضافة، ولما بتشتعل بيحصل احتراق غير تام لأن الأكسجين مش كافي، فبتطلع نواتج ضارة مع الدخان.',
      cards: [{ h: 'مكونات السيجارة', li: ['تبغ.', 'ورق السيجارة.', 'مواد مضافة.', 'الفلتر في بعض الأنواع.'] }],
      figs: [['science-0-2-03.jpg', 'شكل (٥): مكونات السيجارة'], ['science-0-2-04.jpg', 'شكل (٦): اشتعال السيجارة احتراق غير تام']] },
    { key: 'cotton', n: 3, title: 'تجربة القطن: إيه اللي بيدخل الرئة؟', tag: 'ص٢٦',
      lead: 'في تجربة الزجاجة البلاستيكية، الدخان بيمرّ على قطعة قطن. القطن بيتحول من الأبيض للون الداكن أو البني، لأن نواتج الاحتراق بتترسب بين أليافه.',
      cards: [{ h: 'الاستنتاج', p: ['القطن الأبيض في التجربة بيمثل الرئة، واللون الداكن هو اللي بيترسب فيها فعلًا.'] }], figs: [] },
    { key: 'smoke', n: 4, title: 'إيه اللي جوه دخان السيجارة؟', tag: 'ص٢٧',
      lead: 'دخان التبغ فيه نيكوتين وقطران وأول أكسيد كربون، ومعاهم غازات سامة زي سيانيد الهيدروجين، وغازات مهيجة زي أكاسيد النيتروجين والأمونيا، وعناصر ثقيلة سامة.',
      cards: [{ h: 'المكونات الأساسية', li: ['نيكوتين.', 'قطران.', 'أول أكسيد كربون.', 'غازات سامة ومهيجة.'] }],
      figs: [['science-0-2-05.jpg', 'شكل (٧): ملصق وزارة الصحة المصرية']] },
    { key: 'heavy', n: 5, title: 'العناصر الثقيلة والمشعة', tag: 'ص٢٧',
      lead: 'العناصر الثقيلة السامة في التبغ أهمها الكادميوم والرصاص والزرنيخ. والعنصر المشع هو البولونيوم ٢١٠، وموجود بكميات قليلة، وبيساهم في الضرر الإشعاعي لرئة المدخن.',
      cards: [{ h: 'افهم الفكرة', p: ['الكمية القليلة مش معناها أمان، لأن التكرار اليومي هو اللي بيجمع الضرر.'] }], figs: [] },
    { key: 'alveoli', n: 6, title: 'الحويصلات الهوائية', tag: 'ص٢٨',
      lead: 'الحويصلات تراكيب صغيرة الحجم ورقيقة الجدر وكثيرة العدد. الشكل ده هو اللي بيوفر مساحة سطح كبيرة تسمح بتبادل الغازات بين الرئتين والدم.',
      cards: [{ h: 'ليه شكلها كده', p: ['كثرة العدد + رقة الجدر = مساحة أكبر لتبادل الغازات.'] }],
      figs: [['science-0-2-06.jpg', 'شكل (٨): صورة أشعة لرئتي شخص مدخن'], ['science-0-2-07.jpg', 'شكل (٩): رئتا شخص مدخن مقارنة برئتين طبيعيتين']] },
    { key: 'tar', n: 7, title: 'القطران والنفاخ الرئوي', tag: 'ص٢٨–٢٩',
      lead: 'القطران بيتكثف ويترسب على الجدار الداخلي للحويصلات، فتفقد الأنسجة مرونتها. وبعدها تتمزق الجدران وتتحول لتجاويف كبيرة مترهلة، فتقل مساحة تبادل الغازات، وده النفاخ الرئوي.',
      cards: [{ h: 'بالترتيب', li: ['ترسّب القطران.', 'فقدان المرونة.', 'تمزّق الجدران.', 'تجاويف كبيرة ⇒ مساحة أقل للتبادل.'] }],
      figs: [['science-0-2-08.jpg', 'شكل (١٠): مقارنة الحويصلات الهوائية الطبيعية بالمتضررة']] },
    { key: 'co', n: 8, title: 'أول أكسيد الكربون والدم', tag: 'ص٢٩',
      lead: 'أول أكسيد الكربون بيرتبط بهيموجلوبين الدم بمعدل أسرع بكثير من الأكسجين، فالنتيجة إن نسبة الأكسجين المحمولة في الدم للأنسجة بتقل.',
      cards: [{ h: 'النتيجة', p: ['القلب والمخ والعضلات بيوصلهم أكسجين أقل، فالمجهود بيبقى أصعب.'] }],
      figs: [['science-0-2-09.jpg', 'شكل (١١): ضيق الأوعية الدموية الناتج عن التدخين']] },
    { key: 'nicotine', n: 9, title: 'النيكوتين والقلب والإدمان', tag: 'ص٢٩–٣٠',
      lead: 'النيكوتين بيزيد معدل ضربات القلب وضغط الدم وبيسبب ضيق الأوعية الدموية، فبيزيد خطر تصلب الشرايين وأمراض القلب. وبيوصل للمخ بسرعة وبيخلي الإقلاع صعب.',
      cards: [{ h: 'دورة الإدمان', p: ['وصول سريع للمخ ⇒ إحساس مؤقت بالراحة ⇒ الجسم بيطلبها تاني.'] }], figs: [] },
    { key: 'environment', n: 10, title: 'التدخين والبيئة', tag: 'ص٣٠',
      lead: 'أعقاب السجائر من أكتر النفايات انتشارًا، وفيها مواد كيميائية ضارة بتتسرب للتربة والمياه وبتأثر على الكائنات الحية. وثاني أكسيد الكربون المتصاعد بيزيد نسبته في الغلاف الجوي.',
      cards: [{ h: 'ضرر مش على المدخن بس', p: ['العقب بيفضل في البيئة سنين، والمواد بتتسرب للتربة والمياه.'] }],
      figs: [['science-0-2-10.jpg', 'شكل (١٢): أثر التدخين على صحة الإنسان']] },
    { key: 'types', n: 11, title: 'الإلكتروني والسلبي', tag: 'ص٣١–٣٢',
      lead: 'التدخين الإلكتروني جهاز بيسخّن سائل فيه نيكوتين، والبخار فيه جزيئات دقيقة ومواد سامة بتتصاعد من ملف التسخين. والتدخين السلبي هو استنشاق غير المدخن لدخان نفثه المدخن.',
      cards: [{ h: 'الأنواع التلاتة', li: ['مباشر: اللي بيدخن بنفسه.', 'سلبي: اللي بيستنشق دخان غيره.', 'إلكتروني: بخار فيه نيكوتين ومواد سامة.'] }], figs: [] },
    { key: 'prevention', n: 12, title: 'الوقاية', tag: 'ص٣٢',
      lead: 'الوقاية عند الكتاب: قرار بالرفض، واختيار أصدقاء إيجابيين، وشغل الوقت بأنشطة مفيدة، وتجنب أماكن التدخين، ومعاهم طلب المساعدة عند الحاجة، والتعرف على أضرار التدخين.',
      cards: [{ h: 'خطوات عملية', li: ['قرار الرفض.', 'أصدقاء إيجابيين.', 'أنشطة مفيدة تشغل الوقت.', 'تجنّب أماكن التدخين.', 'طلب المساعدة عند الحاجة.'] }], figs: [] }
  ];

  function buildExplain(app) {
    var E = (window.EXPLAIN || {})['science:0:2'];
    if (!E) return null;
    var s = h('section', 'azpg3-sec');
    var head = h('div', 'azpg3-h');
    head.appendChild(h('div', 'k', ar(12)));
    head.appendChild(h('h2', null, 'نفس الدرس بكلام أبسط'));
    head.appendChild(h('div', 'tag', 'من data-explain-science.js'));
    s.appendChild(head);
    var card = h('div', 'azpg3-card');
    var easy = E.easy || [];
    var shown = 0;
    function addParas(n) {
      for (var i = shown; i < Math.min(easy.length, shown + n); i++) card.appendChild(p(null, easy[i]));
      shown = Math.min(easy.length, shown + n);
    }
    addParas(5);
    if (easy.length > 5) {
      var more = h('button', 'azpg3-done', 'شوف الباقي (' + ar(easy.length - 5) + ' فقرة)');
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
    var X = (window.EXAMPLES || {})['science:0:2'] || [];
    if (!X.length) return null;
    var s = h('section', 'azpg3-sec');
    var head = h('div', 'azpg3-h');
    head.appendChild(h('div', 'k', ar(13)));
    head.appendChild(h('h2', null, 'من الحياة'));
    head.appendChild(h('div', 'tag', 'أمثلة من يوم الطالبة'));
    s.appendChild(head);
    var card = h('div', 'azpg3-card');
    var ul = h('ul');
    X.forEach(function (t) { ul.appendChild(h('li', null, t)); });
    card.appendChild(ul);
    s.appendChild(card);
    s.appendChild(doneBtn('life'));
    return s;
  }
  function buildLab(app) {
    var s = h('section', 'azpg3-sec');
    var head = h('div', 'azpg3-h');
    head.appendChild(h('div', 'k', ar(14)));
    head.appendChild(h('h2', null, 'التفاعل والخطوات'));
    head.appendChild(h('div', 'tag', 'ص٢٥–٣٣'));
    s.appendChild(head);
    s.appendChild(p('azpg3-lead', 'الودجت التفاعلي بتاع الدرس بيشتغل هنا مباشرة: ٨ خطوات من مكوّنات السيجارة لحد الوقاية.'));
    var labWrap = h('div', 'azpg3-wbox');
    var wbar = h('div', 'azpg3-wbar');
    wbar.appendChild(h('span', 'wt', 'الودجت التفاعلي'));
    wbar.appendChild(h('span', 'ws', '٨ خطوات'));
    labWrap.appendChild(wbar);
    var w = h('div', 'azpg3-wbody');
    w.setAttribute('data-science-widget', 'widget-science-0-2');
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
    var fill = document.getElementById('azpg3-fill'), num = document.getElementById('azpg3-num');
    if (fill) fill.style.width = pct + '%';
    if (num) num.textContent = ar(pct) + '٪';
    var bs = document.querySelectorAll('[data-azpg3-done]');
    for (var j = 0; j < bs.length; j++) {
      var k = bs[j].getAttribute('data-azpg3-done');
      if (STATE.done[k]) { bs[j].className = 'azpg3-done on'; bs[j].textContent = '✔ خلصته'; }
    }
  }
  function doneBtn(key) {
    var b = h('button', 'azpg3-done', 'خلصت الجزء ده');
    b.type = 'button';
    b.setAttribute('data-azpg3-done', key);
    b.addEventListener('click', function () {
      STATE.done[key] = 1; save(STATE); paintProg();
    });
    return b;
  }

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azpg3-css')) {
      var st = document.createElement('style'); st.id = 'azpg3-css'; st.textContent = CSS;
      document.head.appendChild(st);
    }
    STATE = load();
    root.innerHTML = '';
    var app = h('div', 'azpg3');

    /* الغلاف */
    var hero = h('div', 'azpg3-hero');
    var kick = h('div', 'azpg3-kick');
    kick.appendChild(h('span', 'dot'));
    kick.appendChild(h('span', null, 'الوحدة الأولى — التفاعلات الكيميائية وآثارها البيئية'));
    kick.appendChild(h('span', null, '·'));
    kick.appendChild(h('span', null, 'الدرس الثالث'));
    hero.appendChild(kick);
    var h1 = h('h1');
    h1.appendChild(document.createTextNode('التدخين '));
    h1.appendChild(h('em', null, 'ومخاطره'));
    hero.appendChild(h1);
    hero.appendChild(p('sub', 'الدرس بيتتبّع السيجارة من الورقة للنبات، ويفكّك اللي جوه الدخان، ويوريك إيه اللي بيحصل في الحويصلات والدم والقلب، وبعدها الضرر على البيئة وإزاي تحمي نفسك.'));
    var meta = h('div', 'azpg3-meta');
    ['الكتاب ص٢٥–٣٣', 'مكوّنات الدخان', 'الحويصلات والقطران', 'النيكوتين والإدمان', 'البيئة والوقاية'].forEach(function (t) { meta.appendChild(h('span', null, t)); });
    hero.appendChild(meta);
    var goals = h('div', 'azpg3-goals');
    [
      ['١', 'يعدّد المواد الكيميائية المكوّنة للتبغ.'],
      ['٢', 'يحدّد المواد الناتجة عن احتراق التبغ.'],
      ['٣', 'يفسّر أثر الدخان على الحويصلات والدم والقلب.'],
      ['٤', 'يفرّق بين التدخين المباشر والسلبي والإلكتروني.'],
      ['٥', 'يقيّم أضرار التدخين على البيئة.'],
      ['٦', 'يقترح خطوات وقاية عملية.']
    ].forEach(function (g) {
      var d = h('div', 'azpg3-goal');
      d.appendChild(h('b', null, g[0]));
      d.appendChild(h('span', null, g[1]));
      goals.appendChild(d);
    });
    hero.appendChild(goals);
    app.appendChild(hero);

    /* شريط التقدّم */
    var prog = h('div', 'azpg3-prog');
    prog.appendChild(h('span', null, 'خطواتك'));
    var bar = h('div', 'bar'); var fill = h('i'); fill.id = 'azpg3-fill'; bar.appendChild(fill);
    prog.appendChild(bar);
    var num = h('span', 'num', '٠٪'); num.id = 'azpg3-num';
    prog.appendChild(num);
    app.appendChild(prog);

    /* الأجزاء */
    SECS.forEach(function (S) {
      var sec = h('section', 'azpg3-sec');
      var head = h('div', 'azpg3-h');
      head.appendChild(h('div', 'k', ar(S.n)));
      head.appendChild(h('h2', null, S.title));
      head.appendChild(h('div', 'tag', S.tag));
      sec.appendChild(head);
      sec.appendChild(p('azpg3-lead', S.lead));
      (S.cards || []).forEach(function (c) {
        var card = h('div', 'azpg3-card');
        if (c.h) card.appendChild(h('h3', null, c.h));
        if (c.p) c.p.forEach(function (t) { card.appendChild(p(null, t)); });
        if (c.li) { var ul = h('ul'); c.li.forEach(function (t) { ul.appendChild(h('li', null, t)); }); card.appendChild(ul); }
        sec.appendChild(card);
      });
      (S.figs || []).forEach(function (f) {
        var fig = h('figure', 'azpg3-fig');
        var img = document.createElement('img');
        img.src = FIG + f[0]; img.alt = f[1]; img.loading = 'lazy';
        fig.appendChild(img);
        var capTxt = String(f[1]).replace(/^شكل\s*\([٠-٩0-9]+\)\s*:\s*/, '');
        fig.appendChild(h('figcaption', null, capTxt + ' — الكتاب ' + S.tag));
        sec.appendChild(fig);
      });
      sec.setAttribute('data-azpg3-sec', S.key);
      sec.appendChild(doneBtn(S.key));
      app.appendChild(sec);
    });

    var ex = buildExplain(app); if (ex) app.appendChild(ex);
    var lf = buildLife(app); if (lf) app.appendChild(lf);
    var lb = buildLab(app); if (lb) app.appendChild(lb);

    /* أزرار: أسئلة الدرس + المعمل */
    var acts = h('div', 'azpg3-acts');
    var qb = h('button', 'azpg3-btn', 'أسئلة الدرس في البنك');
    qb.type = 'button';
    qb.addEventListener('click', function () {
      try {
        if (window.APP && typeof window.APP.startSession === 'function') { window.APP.startSession('science', 'practice'); return; }
      } catch (e) { }
      try { window.location.hash = 'practice:science'; } catch (e2) { }
    });
    acts.appendChild(qb);
    var lb2 = h('button', 'azpg3-btn ghost', 'روح للمعمل');
    lb2.type = 'button';
    lb2.addEventListener('click', function () {
      var el = document.getElementById('azpg3-lab-anchor');
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    acts.appendChild(lb2);
    app.appendChild(acts);
    app.appendChild(p('azpg3-src', 'المصدر: كتاب العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي — الترم الأول 2026/2027 — وزارة التربية والتعليم، ص٢٥–٣٣. صفحة الكتاب = صفحة PDF − ٧.'));

    root.appendChild(app);

    /* المعمل والودجت يتركّبوا بعد ما العناصر تبقى في الصفحة */
    var anchor = document.createElement('div');
    anchor.id = 'azpg3-lab-anchor';
    app.insertBefore(anchor, acts);
    try {
      [].forEach(function (lid) {
        var L2 = NS.labs && NS.labs[lid];
        if (!L2) return;
        var nodes = document.querySelectorAll('[data-science-lab="' + lid + '"]');
        for (var i = 0; i < nodes.length; i++) { try { L2.mount(nodes[i]); } catch (e) { } }
      });
      var wg = NS.widgets['widget-science-0-2'];
      if (wg) {
        var wn = document.querySelectorAll('[data-science-widget="widget-science-0-2"]');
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
            var k = ents[i].target.getAttribute('data-azpg3-sec');
            if (k && STATE.pos !== k) { STATE.pos = k; save(STATE); }
          }
        }, { rootMargin: '-30% 0px -60% 0px' });
        var all = document.querySelectorAll('[data-azpg3-sec]');
        for (var m = 0; m < all.length; m++) io.observe(all[m]);
      }
    } catch (e4) { }
    if (STATE.pos) {
      var back = document.querySelector('[data-azpg3-sec="' + STATE.pos + '"]');
      if (back && back.scrollIntoView) {
        try { back.scrollIntoView({ behavior: 'auto', block: 'start' }); } catch (e5) { }
      }
    }
  }

  NS.widgets[ID] = { id: ID, title: 'الدرس الثالث — التدخين ومخاطره', mount: mount };
  NS.labs['lesson-u1l3'] = NS.widgets[ID];
  NS.lessons = NS.lessons || {};
  NS.lessons['science:0:2'] = { widget: ID, title: 'التدخين ومخاطره', pages: 'ص٢٥–٣٣' };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
