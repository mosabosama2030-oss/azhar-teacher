/* =====================================================================
   lesson-u4l1.js — صفحة الدرس الثاني: الأزمنة الجيولوجية
   الوحدة الرابعة — العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي الأزهري
   الترم الأول 2026/2027 — الكتاب ص٩٥–١٠٢ (صفحة الكتاب = صفحة PDF − ٧)

   ملف مستقل: لا مكتبات خارجية ولا شبكة، ولا يلمس أي ملف من ملفات المحرك.
   الاستخدام:
     <script src="lesson-u4l1.js"></script>
     <div data-science-widget="lesson-u4-l1"></div>
   أو: AzharScience.widgets['lesson-u4-l1'].mount(el)

   كل نص علمي هنا من الكتاب نفسه (ص٩٥–١٠٢). الشرح المبسّط والأمثلة بتتقرا من
   data-explain-science.js وdata-examples-science.js وقت العرض، مش مكتوبة هنا.
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  if (!NS.labs) NS.labs = {};
  var ID = 'lesson-u4-l1';
  var LS = 'azhar.u4l1.v2';          /* v2: مفتاح جديد، فتقدّم النسخة القديمة ما يتلخبطش */
  var FIG = 'assets/figures/science/';

  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function p(cls, txt) { return h('p', cls, txt); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function L(txt) { var s = h('span', 'azp31-ltr', txt); return s; }

  /* ---------------- التقدّم: مفاتيح ثابتة بالمعنى، مش بترتيب المصفوفة ---------------- */
  var KEYS = ['intro', 'record', 'rock', 'scale', 'chart', 'activity1', 'features', 'dating', 'superposition', 'index', 'activity3', 'absolute', 'halflife', 'check', 'zircon', 'review', 'simple', 'life', 'lab', 'quiz'];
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
    '.azp31{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;max-width:860px;margin:0 auto;}',
    '.azp31 *{box-sizing:border-box;}',
    '.azp31-hero{background:linear-gradient(160deg,#0c3a2d,#15523f);color:#f6f1e2;border-radius:22px;padding:20px 20px 18px;}',
    '.azp31-kick{display:flex;gap:8px;align-items:center;font-size:11.5px;color:#cfe6da;flex-wrap:wrap;}',
    '.azp31-kick .dot{width:7px;height:7px;border-radius:50%;background:#c8a53c;display:inline-block;}',
    '.azp31-hero h1{margin:8px 0 6px;font-size:24px;line-height:1.45;color:#fff;}',
    '.azp31-hero h1 em{color:#efdca6;font-style:normal;}',
    '.azp31-hero .sub{font-size:13px;line-height:1.95;color:#dcefe4;margin:0;}',
    '.azp31-meta{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;}',
    '.azp31-meta span{background:rgba(255,255,255,.1);border:1px solid rgba(239,220,166,.28);color:#efdca6;',
    'font-size:11px;padding:4px 9px;border-radius:999px;}',
    '.azp31-goals{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:12px;}',
    '.azp31-goal{background:rgba(255,255,255,.07);border:1px solid rgba(239,220,166,.18);border-radius:12px;padding:8px 10px;display:flex;gap:8px;font-size:12px;line-height:1.7;}',
    '.azp31-goal b{color:#efdca6;flex:0 0 auto;}',
    '.azp31-prog{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #e6e1d3;',
    'border-radius:14px;padding:9px 12px;margin:14px 0;font-size:12px;color:#0c3a2d;box-shadow:0 6px 18px rgba(12,58,45,.06);}',
    '.azp31-prog .bar{flex:1;height:8px;background:#eae4d6;border-radius:999px;overflow:hidden;}',
    '.azp31-prog .bar i{display:block;height:100%;background:linear-gradient(90deg,#2f7d5d,#7bc4a2);width:0;transition:width .35s;}',
    '.azp31-prog .num{font-weight:700;color:#15523f;min-width:38px;text-align:left;}',
    '.azp31-sec{background:#fff;border:1px solid #e6e1d3;border-radius:18px;padding:16px;margin-bottom:14px;}',
    '.azp31-h{display:flex;align-items:center;gap:9px;margin-bottom:6px;}',
    '.azp31-h .k{width:26px;height:26px;border-radius:9px;background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;',
    'display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex:0 0 auto;}',
    '.azp31-h h2{margin:0;font-size:16px;color:#0c3a2d;line-height:1.5;}',
    '.azp31-h .tag{margin-inline-start:auto;font-size:11px;color:#8a8574;background:#f7f4ec;border:1px solid #e6e1d3;',
    'border-radius:999px;padding:3px 8px;flex:0 0 auto;}',
    '.azp31-lead{font-size:13px;line-height:2;color:#3a4a42;margin:6px 0 12px;}',
    '.azp31-card{background:#fcfbf7;border:1px solid #e6e1d3;border-radius:14px;padding:12px;margin-bottom:10px;}',
    '.azp31-card h3{margin:0 0 6px;font-size:13.5px;color:#15523f;}',
    '.azp31-card p,.azp31-card li{font-size:12.5px;line-height:1.95;color:#2b3a33;}',
    '.azp31-card ul{margin:6px 0 0;padding-inline-start:20px;}',
    '.azp31-fig{margin:10px 0;border:1px solid #e6e1d3;border-radius:14px;overflow:hidden;background:#f2efe6;}',
    '.azp31-fig img{width:100%;max-height:260px;object-fit:contain;display:block;}',
    '.azp31-fig figcaption{font-size:11.5px;color:#5a4a1e;background:#fdf6e3;border-top:1px solid #e6d29a;padding:7px 10px;line-height:1.7;}',
    '.azp31-note{background:#fdf6e3;border:1px solid #e6d29a;border-radius:12px;padding:9px 11px;font-size:12px;line-height:1.9;color:#5a4a1e;margin-top:8px;}',
    '.azp31-ltr{direction:ltr;unicode-bidi:isolate;display:inline-block;}',
    '.azp31-done{display:inline-flex;align-items:center;gap:6px;font-size:12px;border:1px solid #0c3a2d;background:#fff;',
    'color:#0c3a2d;border-radius:999px;padding:6px 12px;cursor:pointer;font-family:inherit;margin-top:8px;}',
    '.azp31-done.on{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azp31-acts{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0;}',
    '.azp31-btn{font-family:inherit;font-size:13px;border-radius:12px;padding:10px 16px;cursor:pointer;border:1px solid #0c3a2d;',
    'background:#0c3a2d;color:#fff;}',
    '.azp31-btn.ghost{background:#fff;color:#0c3a2d;}',
    '.azp31-mount{margin-top:10px;}',
    '.azp31-wbox{background:#fff;border:1px solid #d9d3c3;border-radius:16px;padding:10px;margin-top:10px;box-shadow:0 8px 22px rgba(12,58,45,.06);}',
    '.azp31-wbar{display:flex;align-items:center;gap:8px;margin:0 2px 10px;}',
    '.azp31-wbar .wt{font-size:12.5px;font-weight:700;color:#0c3a2d;}',
    '.azp31-wbar .ws{margin-inline-start:auto;font-size:11px;color:#8a8574;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:999px;padding:2px 8px;}',
    '.azp31-wbody2{background:#fcfbf7;border:1px solid #efeade;border-radius:12px;padding:10px;margin-top:8px;}',
    '.azp31-wbody{background:#fcfbf7;border:1px solid #efeade;border-radius:12px;padding:10px;}',
    '.azp31-src{font-size:11px;color:#8a8574;margin-top:8px;line-height:1.7;}'
  ].join('');

  /* ---------------- محتوى الأجزاء (من الكتاب) ---------------- */
  var SECS = [
    { key: 'intro', n: 1, title: 'تهيئة الدرس: كيف عرف العلماء عمر الأرض؟', tag: 'ص٩٥',
      lead: 'أمامك شكل يوضح حفرية لحيوان عاش يومًا ما على كوكب الأرض. يبحث هذا الدرس عن الأفكار التي تساعد في الإجابة عن هذه التساؤلات: كيف يتمكن العلماء من تقدير عمر هذه الحفرية؟ وما دور العناصر المشعة في تحديد عمر الصخور والحفريات؟ (ص٩٥).',
      cards: [{ h: 'مصطلحات الدرس', li: ['السجل الصخري ⁦Rock Record⁩ — جميع طبقات الصخور وتكويناتها في القشرة الأرضية.', 'مقياس الزمن الجيولوجي ⁦Geological Time Scale⁩ — تقسيم تاريخ الأرض إلى وحدات زمنية.', 'التاريخ النسبي ⁦Relative Dating⁩ والتاريخ المطلق ⁦Absolute Dating⁩.', 'قانون التعاقب الطبقي ⁦Law Of Superposition⁩ — الأقدم في الأسفل والأحدث في الأعلى.', 'الحفريات المرشدة ⁦Index Fossils⁩ — حفريات ترشد لعمر الطبقة.', 'النشاط الإشعاعي ⁦Radioactivity⁩ وفترة عمر النصف ⁦Half-Life⁩ والنظائر المشعة ⁦Radioactive Isotopes⁩.'] }, { h: 'المفاهيم المتقاطعة', li: ['القياس.', 'الأنماط.'] }, { h: 'المهارات والقيم', li: ['المهارات: النمذجة – القياس – الرياضيات – تحليل بيانات – تفكير ناقد.', 'القيم: احترام الملكية الفكرية.', 'القضايا: استغلال الموارد البيئية وانقراض الأنواع.'] }],
      figs: [] },
    { key: 'record', n: 2, title: 'السجل الحفري', tag: 'ص٩٦',
      lead: 'لعلّك تساءلت يومًا: كيف يبلغ عمر الأرض؟ وكيف استطاع العلماء بالرغم من عدم وجودهم في الأزمنة القديمة معرفة الأحداث الكبرى على الأرض قبل ظهور الإنسان بوقت طويل؟ استطاع العلماء استنتاج الكثير من تاريخ الأرض من خلال دراسة السجل الحفري (ص٩٦).',
      cards: [{ h: 'التعريف', p: ['السجل الحفري: وهو عبارة عن جميع الحفريات التي كانت محفوظة طبيعيًا في طبقات الصخور (شكل ١)، أو في أوساط أخرى مثل الجليد أو الكهرمان وتم اكتشافها (ص٩٦).'] }],
      figs: [['science-3-1-02.jpg', 'شكل (١): حفريات في صخور — ص٩٦']] },
    { key: 'rock', n: 3, title: 'السجل الصخري', tag: 'ص٩٦',
      lead: 'النوع الثاني من السجلات التي استند إليها العلماء في استنتاج تاريخ الأرض هو السجل الصخري (ص٩٦).',
      cards: [{ h: 'التعريف', p: ['السجل الصخري: وهو عبارة عن جميع طبقات الصخور وتكويناتها في القشرة الأرضية (شكل ٢).'] }, { h: 'ما الذي يسجّله؟', p: ['يسهم السجل الصخري وما يحتويه من سجل حفري في استنتاج التغيرات البيئية والمناخية التي مرت بها الأرض، وتنظيم الأحداث الجيولوجية الكبرى (ص٩٦).'] }],
      figs: [['science-3-1-03.jpg', 'شكل (٢): تتابع صخري — ص٩٦']] },
    { key: 'scale', n: 4, title: 'مقياس الزمن الجيولوجي ووحداته', tag: 'ص٩٦',
      lead: 'كما يقسم الزمن إلى وحدات (سنوات ← شهور ← أيام ← ساعات)، قسم العلماء تاريخ الأرض إلى وحدات زمنية بناءً على الأدلة الصخرية والحفرية، ويُعرف هذا التقسيم بمقياس الزمن الجيولوجي الذي يساعد على فهم ترتيب الأحداث الكبرى التي مرت بها الأرض (ص٩٦).',
      cards: [{ h: 'ماذا يساعد على فهمه؟', li: ['التغيرات الجيولوجية التي حدثت عبر ملايين السنين.', 'ظهور الكائنات الحية المختلفة.', 'حدوث الانقراضات الكبرى.'] }, { h: 'الوحدات من الأكبر إلى الأصغر', li: ['دهور ⁦Eons⁩.', 'حقب ⁦Eras⁩.', 'عصور ⁦Periods⁩.', 'أزمنة ⁦Epochs⁩.'] }, { h: 'الدهر والحقبة', p: ['الدهر أكبر وحدة زمنية جيولوجية، ويقسم الدهر إلى عدة حقب. فعلى سبيل المثال، يقسم دهر الحياة الظاهرة إلى ثلاث حقب (شكل ٣): حقبة الحياة القديمة، وحقبة الحياة المتوسطة، وحقبة الحياة الحديثة (ص٩٦).'] }],
      figs: [] },
    { key: 'chart', n: 5, title: 'شكل (٣): مقياس الزمن الجيولوجي', tag: 'ص٩٧',
      lead: 'كما تقسم الحقبة إلى عدة عصور، لكل منها سمات مناخية تميزه، ويقسم العصر بدوره إلى عدة أزمنة. والشكل (٣) مقياس الزمن الجيولوجي (للاطلاع فقط) — بترتيبه من الأقدم إلى الأحدث (ص٩٧).',
      cards: [{ h: 'مراحل الحياة على الأرض', li: ['١ تكون الأرض ونشاط بركاني شديد، لا توجد حياة (من 4600 إلى 4000 مليون سنة).', '٢ تكوّن المحيطات وظهور أول حياة بسيطة (من 4000 إلى 2500 مليون سنة).', '٣ زيادة غاز الأكسجين وظهور الكائنات متعددة الخلايا (من 2500 إلى 541 مليون سنة).', '٤ تنوع الحياة وظهور النباتات والحيوانات المعقدة (من 541 مليون سنة إلى الآن).'] }, { h: 'حقب دهر الحياة الظاهرة', li: ['حقبة الحياة القديمة: من 541 إلى 252 مليون سنة.', 'حقبة الحياة المتوسطة: من 252 إلى 66 مليون سنة.', 'حقبة الحياة الحديثة: من 66 مليون سنة إلى الآن.'] }],
      figs: [['science-3-1-04.jpg', 'شكل (٣): مقياس الزمن الجيولوجي (للاطلاع فقط) — ص٩٧']] },
    { key: 'activity1', n: 6, title: 'نشاط ١: تصميم خط زمني لتاريخ الأرض', tag: 'ص٩٧',
      lead: 'نشاط ١ (بحث): تصميم خط زمني لتاريخ الأرض (شكل ٤، ص٩٧).',
      cards: [{ h: 'الخطوات', li: ['١ تعاون مع زملائك في تصميم خط زمني بطول مناسب (شكل ٤) ليمثل تاريخ الأرض (حوالي 4.6 مليار سنة). استخدم مقياس رسم يناسب طول الخط، مثلًا: كل 1 سم = 500 مليون سنة.', '٢ ابحث في المواقع الموثوقة على شبكة الإنترنت والمراجع العلمية عن الأحداث المهمة في تاريخ الأرض.', '٣ أضف كل حدث في الموضع المناسب له على الخط الزمني.', '٤ ناقش مع زملائك كيف حدد العلماء زمن هذا الحدث.'] }, { h: 'أمثلة للأحداث الكبرى', li: ['تشكّل الأرض.', 'ظهور أشكال الحياة الأولية.', 'انقراض الديناصورات.', 'تنوع الثدييات.'] }, { h: 'حساب بمقياس الكتاب', p: ['بمقياس الرسم اللي في الكتاب (1 سم = 500 مليون سنة) يمتد تاريخ الأرض كله (4.6 مليار سنة) على خط طوله 9.2 سم.'] }],
      figs: [['science-3-1-05.jpg', 'شكل (٤): تمثيل مقياس الزمن الجيولوجي — ص٩٧'], ['science-3-1-06.jpg', 'جدول أمثلة الأحداث الكبرى في تاريخ الأرض — ص٩٧']] },
    { key: 'features', n: 7, title: 'المظاهر الجيولوجية وتاريخ الأرض (نشاط ٢)', tag: 'ص٩٨',
      lead: 'يساهم تحليل التركيبات الجيولوجية، وتتابع الطبقات الصخرية، والحفريات في استنتاج بعض الأحداث الجيولوجية التي حدثت على سطح الأرض (ص٩٨).',
      cards: [{ h: 'نشاط ٢: حلل واستنتج', p: ['العمود (A) يصف بعض التكوينات الصخرية والحفريات، والعمود (B) يصف بعض الأحداث الجيولوجية المرتبطة بها (ص٩٨).'] }, { h: 'العمود (A)', li: ['١ تكوّن جبال البحر الأحمر وجبل العوينات من صخور نارية (جرانيت) وصخور متحولة.', '٢ وجود غطاء من البازلت يعلو الحجر الجيري في منطقة أبو رواش.', '٣ وجود حفريات بحرية في قمم جبال الهيمالايا.', '٤ وجود حفريات لكائنات منقرضة (مثل الديناصورات) في طبقات صخرية محددة على مستوى العالم.'] }, { h: 'العمود (B)', li: ['(أ) حدوث انقراض جماعي عالمي مفاجئ، غالبًا بسبب حدث ضخم مثل سقوط نيزك، أو تغيرات مناخية كبيرة.', '(ب) هذه الجبال كانت قاع بحر قديم، وارتفعت نتيجة تصادم الصفائح التكتونية، مكوّنة سلاسل من الجبال.', '(ج) هذه الجبال تُعد من أقدم أجزاء القشرة الأرضية، تكوّنت صخورها في أعماق الأرض.', '(د) المنطقة كانت أولًا بيئة بحرية، ثم حدث نشاط بركاني لاحقًا غطى هذه الصخور بالبازلت.'] }, { h: 'التفسير', li: ['١ في أعماق الأرض تتكون الصخور النارية مثل الجرانيت نتيجة تبرد الصهارة، والصخور المتحولة نتيجة حرارة وضغط شديدين، وبذلك نستنتج أن صخور جبال البحر الأحمر والعوينات من أقدم الصخور التي تشكلت على الأرض.', '٢ البازلت صخر ناري، يدل وجوده على نشاط بركاني، والحجر الجيري صخر رسوبي يتكون غالبًا عند قاع بيئة بحرية، ووجود غطاء من البازلت يعلو الحجر الجيري يدل على أن المنطقة كانت مغطاة بمياه البحر التي تراجعت، ثم حدث نشاط بركاني فيما بعد.', '٣ لا تتكون الحفريات البحرية إلا في قاع البحار والمحيطات، ووجودها في قمم جبال يدل على أن المنطقة قديمًا كانت قاعًا لبحر، ونتيجة اصطدام صفائح تكتونية بعضها، ارتفعت إلى أعلى لتشكل سلاسل جبلية محتفظة بحفريات القاع القديم.', '٤ وجود نوع من الحفريات في طبقة صخرية محددة على مستوى العالم، ثم اختفاء هذه الحفريات تمامًا في الطبقات التي تعلوها، يدل على انقراض هذه الكائنات.'] }],
      figs: [] },
    { key: 'dating', n: 8, title: 'تحديد عمر الصخور: نسبي ومطلق', tag: 'ص٩٩',
      lead: 'لا تتوقف علوم الأرض عند دراسة شكل الصخور أو مكوناتها، بل تمتد أيضًا إلى تحديد الزمن الذي تكونت فيه هذه الصخور. ويلجأ العلماء إلى طريقتين أساسيتين لهذا الغرض، هما: تقدير العمر النسبي، وتقدير العمر المطلق (ص٩٩).',
      cards: [{ h: 'الطريقتان', li: ['العمر النسبي: يعتمد على تحديد ما إذا كان الصخر أقدم أو أحدث من صخر آخر، دون تحديد عمره بالسنوات.', 'العمر المطلق: تحديد العمر الفعلي للصخر بالسنوات بواسطة النشاط الإشعاعي.'] }, { h: 'لماذا نحتاج الاثنين؟', p: ['العمر النسبي يرتب الأحداث، والعمر المطلق يعطي رقمًا بالسنوات — ومعًا يعطيان صورة أدق لتاريخ الأرض (ص١٠٠).'] }],
      figs: [] },
    { key: 'superposition', n: 9, title: 'العمر النسبي: قانون التعاقب الطبقي', tag: 'ص٩٩',
      lead: 'يعتمد العمر النسبي للصخر على تحديد ما إذا كان الصخر أقدم أو أحدث من صخر آخر، دون تحديد عمره بالسنوات. ويتركز هذا التقدير على قانون التعاقب الطبقي (ص٩٩).',
      cards: [{ h: 'القانون', p: ['عند وجود تتابع طبقي رسوبي لم يتعرض للتشوه، تقع الطبقات الصخرية الأقدم في الأسفل والأحدث في الأعلى (شكل ٥).'] }],
      figs: [['science-3-1-07.jpg', 'شكل (٥): قانون التعاقب الطبقي — ص٩٩']] },
    { key: 'index', n: 10, title: 'الحفريات المرشدة', tag: 'ص٩٩',
      lead: 'هي حفريات توجد في بعض طبقات الصخور الرسوبية، لكائنات عاشت لفترة زمنية قصيرة، وانتشرت جغرافيًا في مناطق واسعة، ثم انقرضت ولم تتواجد في عصور جيولوجية تالية، ومن أمثلتها: حفريات الحيوانات ثلاثيات الفصوص (شكل ٦)، وحفريات الأمونيتات (ص٩٩).',
      cards: [{ h: 'كيف تُستخدم؟', li: ['تستخدم الحفريات المرشدة لربط الطبقات الصخرية المتناظرة في مناطق متباعدة وتحديد أعمارها النسبية.', 'عندما توجد نفس الحفرية المرشدة في طبقتين صخريتين متباعدتين، نستنتج أن هاتين الطبقتين لهما نفس العمر النسبي، بغض النظر عن اختلاف نوع الصخور المجاورة لهما.', 'تستخدم الطبقة التي تحتوي الحفرية المرشدة «كمرجع» ضمن التتابع الصخري لتحديد عمر الطبقات الأخرى، فالطبقة الصخرية التي تقع أسفلها تكون أقدم منها، والطبقة التي تقع أعلاها تكون أحدث منها.'] }, { h: 'المفاهيم المتقاطعة: الأنماط', p: ['ملاحظة الأنماط المتكررة في الصخور والحفريات يساعد في فهم تاريخ الأرض، على سبيل المثال: تكرار ظهور الحفريات المرشدة في طبقات صخرية معينة يساعد في تحديد العمر النسبي لطبقات الصخور (ص٩٩).'] }],
      figs: [['science-3-1-08.jpg', 'شكل (٦): حفرية ثلاثية الفصوص — ص٩٩']] },
    { key: 'activity3', n: 11, title: 'نشاط ٣: تتابعان صخريان متباعدان', tag: 'ص١٠٠',
      lead: 'الشكل (٧) يوضح تتابعين صخريين في منطقتين متباعدتين عن بعضهما. من الشكل أجب (ص١٠٠).',
      cards: [{ h: 'الأسئلة', li: ['١ أي الكائنات كانت أسبق في الظهور على الأرض، كائنات الحفرية (X) أم كائنات الحفرية (Y)؟ ولماذا؟', '٢ ما ترتيب الطبقات الصخرية (A, B, C, D) من الأقدم إلى الأحدث؟ (استعن بمواضع الحفريات المرشدة (X) و (Y)).'] }, { h: 'طريقة الحل', li: ['ابحث عن الحفرية المرشدة المشتركة بين التتابعين — هي اللي تربط بين المنطقتين.', 'الطبقة التي تحتوي الحفرية نفسها في التتابعين لها نفس العمر النسبي.', 'ثم رتّب باقي الطبقات بقانون التعاقب الطبقي: الأسفل أقدم.'] }],
      figs: [['science-3-1-09.jpg', 'شكل (٧): تتابعان صخريان متباعدان — ص١٠٠']] },
    { key: 'absolute', n: 12, title: 'العمر المطلق: النشاط الإشعاعي', tag: 'ص١٠٠',
      lead: 'يستطيع العلماء تحديد العمر المطلق أو الفعلي لبعض الصخور أو الحفريات بواسطة النشاط الإشعاعي (ص١٠٠).',
      cards: [{ h: 'كيف؟', li: ['تحتوي بعض المعادن الموجودة في الصخور على عناصر مشعة غير مستقرة، مثل اليورانيوم-238، والكربون-14.', 'تطلق أنوية هذه العناصر إشعاعًا لتحوّل إلى عناصر أخرى أكثر استقرارًا.', 'تتحلل أنوية كل عنصر مشع تدريجيًا بمعدل زمني ثابت يعتمد على نوع العنصر المشع، ويمكن استخدام هذا المعدل كأداة يُستدل منها على الزمن.'] }, { h: 'المفاهيم المتقاطعة: القياس', p: ['تستخدم أنماط التحلل الإشعاعي وفترة عمر النصف للعناصر المشعة لتعيين العمر المطلق للصخور والحفريات (ص١٠٠).'] }],
      figs: [] },
    { key: 'halflife', n: 13, title: 'عمر النصف والنظائر المشعة', tag: 'ص١٠٠',
      lead: 'تسمى الفترة الزمنية التي تستغرقها كمية نصف العنصر المشع لتتحلل بفترة عمر النصف. ومن خلال قياس كمية العنصر المشع المتبقية في الصخر، وكمية العنصر الناتج عن التحلل، يمكن حساب الزمن الذي مر منذ تكون الصخر وحتى الآن (ص١٠٠).',
      cards: [{ h: 'القاعدة', li: ['كل فترة عمر نصف بتقلل كمية العنصر المشع المتبقي للنصف.', 'بعد فترة واحدة: 50٪ متبقٍّ.', 'بعد فترتين: 25٪.', 'بعد ثلاث فترات: 12.5٪.'] }, { h: 'فكّر ناقدًا', li: ['(١) في أي حالة تفضل استخدام طريقة تحديد العمر النسبي بدلًا من العمر المطلق؟', '(٢) كيف يساعد استخدام الطريقتين معًا في فهم تاريخ الأرض بشكل أدق؟'] }],
      figs: [] },
    { key: 'check', n: 14, title: 'قيم فهمك: جدول المقارنة', tag: 'ص١٠١',
      lead: 'أكمل الجدول التالي للمقارنة بين طريقتي تحديد العمر النسبي والعمر المطلق للصخر (ص١٠١).',
      cards: [{ h: 'تحديد العمر النسبي', li: ['المقصود: تحديد ما إذا كان الصخر أقدم أو أحدث من صخر آخر.', 'هل يتحدد عمر الصخر بالسنوات؟ لا.', 'المبدأ العلمي: قانون التعاقب الطبقي والحفريات المرشدة.', 'الغرض: معرفة تسلسل الأحداث الجيولوجية وتحديد الأقدم والأحدث زمنيًا.'] }, { h: 'تحديد العمر المطلق', li: ['المقصود: تحديد العمر الفعلي للصخر بالسنوات.', 'هل يتحدد عمر الصخر بالسنوات؟ نعم.', 'المبدأ العلمي: النشاط الإشعاعي وفترة عمر النصف.', 'الغرض: معرفة العمر المطلق للصخر.'] }],
      figs: [['science-3-1-11.jpg', 'جدول المقارنة بين تحديد العمر النسبي والعمر المطلق — ص١٠١']] },
    { key: 'zircon', n: 15, title: 'معلومة إثرائية: بلورة الزركون', tag: 'ص١٠١',
      lead: 'تخيّل أن حبة رمل صغيرة يمكن أن تحمل داخلها أحد أسرار كوكبنا. هذا ما تقدمه بلورات الزركون (شكل ٨) التي توجد في بعض أنواع الصخور في منطقة جاك هيلز بأستراليا (ص١٠١).',
      cards: [{ h: 'لماذا هي ساعة جيولوجية؟', p: ['صلابة بلورات الزركون، وما تحتويه من اليورانيوم الذي يتحلل بمرور الزمن إلى رصاص، جعلت منها «ساعة جيولوجية» دقيقة يمكن من خلالها تحديد عمرها. وقد أظهرت الدراسات أن عمر بعض هذه البلورات يصل 4.4 مليار سنة، وقد توصل العلماء من خلال الدراسات الحديثة إلى أن عمر الأرض يبلغ نحو 4.6 مليار سنة (ص١٠١).'] }],
      figs: [['science-3-1-10.jpg', 'شكل (٨): بلورة الزركون — ص١٠١']] },
    { key: 'review', n: 16, title: 'أسئلة تقييم الدرس الثاني', tag: 'ص١٠٢',
      lead: 'أسئلة تقييم الدرس الثاني من الكتاب (ص١٠٢). جرّب تحلها الأول، وبعدها قارن بالإجابة.',
      cards: [{ h: '١ اختر الإجابة الصحيحة', li: ['(١) ماذا يُقصد بمقياس الزمن الجيولوجي؟ ← تقسيم تاريخ الأرض إلى فترات زمنية.', '(٢) أي مما يلي يُعد من مميزات الحفريات المرشدة؟ ← انتشارها الواسع، واستمرار وجودها لفترة قصيرة.', '(٣) أي مما يلي يُعتبر طريقة دقيقة لتحديد عمر عينة من الصخور بالسنوات؟ ← التحلل الإشعاعي.', '(٤) إذا وجدت في تتابع طبقي صخري لم يتعرض للتشوه حفرية لديناصور في طبقة سفلية (X)، وحفرية لحيوان ثديي في طبقة تعلوها (Y)، فماذا تستنتج؟ ← طبقة الصخور (X) أقدم من طبقة الصخور (Y).', '(٥) إذا احتوت عينة صخرية على 50٪ فقط من الكمية الأصلية لعنصر مشع، فكم عدد فترات عمر النصف التي مرت على هذا الصخر؟ ← فترة واحدة.', '(٦) يُستدل من وجود حفريات لكائنات بحرية في منطقة صحراوية حاليًا على ... ← أن المنطقة كانت مغطاة بالماء قديمًا.'] }, { h: '٢ ما المقصود بكل من', li: ['فترة عمر النصف: الفترة الزمنية التي تستغرقها كمية نصف العنصر المشع لتتحلل.', 'قانون التعاقب الطبقي: في تتابع رسوبي لم يتعرض للتشوه، الطبقات الأقدم في الأسفل والأحدث في الأعلى.'] }, { h: '٣ رتب', li: ['وحدات مقياس الزمن الجيولوجي من الأكبر إلى الأصغر: دهور ← حقب ← عصور ← أزمنة.'] }, { h: '٤ علل لما يأتي', li: ['يستخدم العلماء الكربون-14 في تحديد أعمار بعض الحفريات: لأنه عنصر مشع يتحلل بمعدل زمني ثابت، فيمكن من كمية المتبقي منه حساب الزمن منذ تكون العينة.', 'تساعد الحفريات المرشدة في تحديد العمر النسبي للطبقات الصخرية: لأنها كائنات عاشت لفترة قصيرة وانتشرت جغرافيًا في مناطق واسعة، فوجودها في طبقتين متباعدتين يعني أنهما من العمر النسبي نفسه.'] }, { h: '٥ قارن بين', li: ['العمر النسبي والعمر المطلق (من حيث: طرق تحديده – نوع المعلومات التي يقدمها): النسبي يعتمد على التعاقب الطبقي والحفريات المرشدة ويعطي ترتيبًا لا رقمًا، والمطلق يعتمد على النشاط الإشعاعي ويعطي عمرًا بالسنوات.', 'الحفرية المرشدة والحفرية الانتقالية (من حيث: المقصود بكل منهما – الأهمية العلمية): المرشدة تحدد العمر النسبي للطبقة، والانتقالية تجمع صفات مجموعتين وتدعم التدرج التطوري.'] }, { h: '٦ تتابع صخري بحفريات مختلفة', li: ['(١) ترتيب الطبقات من الأقدم إلى الأحدث: N ثم M ثم L ثم K (الأسفل أقدم).', '(٢) الطبقة الأرجح لاحتوائها على حفريات لكائنات أكثر تطورًا: الطبقة العليا K.', '(٣) سبب اختلاف أنواع الحفريات من طبقة إلى أخرى: لأن كل طبقة تمثل زمنًا جيولوجيًا مختلفًا، وأنواع الكائنات تغيرت عبر الأزمنة.'] }, { h: '٧ أدلة جيولوجية وحفرية', li: ['(١) فائدتان لدراسة مقياس الزمن الجيولوجي: ترتيب الأحداث الكبرى التي مرت بها الأرض، ومعرفة توقيت ظهور الكائنات الحية والانقراضات الكبرى.', '(٢) مثال: وجود حفريات بحرية في قمم جبال الهيمالايا يدل على أن المنطقة كانت قاع بحر قديم ثم ارتفعت.'] }],
      figs: [] }
  ];

  function buildExplain(app) {
    var E = (window.EXPLAIN || {})['science:3:1'];
    if (!E) return null;
    var s = h('section', 'azp31-sec');
    var head = h('div', 'azp31-h');
    head.appendChild(h('div', 'k', ar(18)));
    head.appendChild(h('h2', null, 'نفس الدرس بكلام أبسط'));
    head.appendChild(h('div', 'tag', 'من ⁦data-explain-science.js⁩'));
    s.appendChild(head);
    var card = h('div', 'azp31-card');
    var easy = E.easy || [];
    var shown = 0;
    function addParas(n) {
      for (var i = shown; i < Math.min(easy.length, shown + n); i++) card.appendChild(p(null, easy[i]));
      shown = Math.min(easy.length, shown + n);
    }
    addParas(5);
    if (easy.length > 5) {
      var more = h('button', 'azp31-done', 'شوف الباقي (' + ar(easy.length - 5) + ' فقرة)');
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
    var X = (window.EXAMPLES || {})['science:3:1'] || [];
    if (!X.length) return null;
    var s = h('section', 'azp31-sec');
    var head = h('div', 'azp31-h');
    head.appendChild(h('div', 'k', ar(19)));
    head.appendChild(h('h2', null, 'من الحياة'));
    head.appendChild(h('div', 'tag', 'أمثلة من يوم الطالبة'));
    s.appendChild(head);
    var card = h('div', 'azp31-card');
    var ul = h('ul');
    X.forEach(function (t) { ul.appendChild(h('li', null, t)); });
    card.appendChild(ul);
    s.appendChild(card);
    s.appendChild(doneBtn('life'));
    return s;
  }
  function buildLab(app) {
    var s = h('section', 'azp31-sec');
    var head = h('div', 'azp31-h');
    head.appendChild(h('div', 'k', ar(19)));
    head.appendChild(h('h2', null, 'التفاعل والخطوات'));
    head.appendChild(h('div', 'tag', 'ص٩٥–١٠٢'));
    s.appendChild(head);
    s.appendChild(p('azp31-lead', 'معمل الزمن الجيولوجي شغال هنا مباشرة: الخط الزمني ومقياس الرسم وطبقات الصخور والعمر النسبي والمطلق، ومعاه ودجت الدرس.'));
    var labWrap = h('div', 'azp31-wbox');
    var wbar = h('div', 'azp31-wbar');
    wbar.appendChild(h('span', 'wt', 'المعمل والودجت'));
    wbar.appendChild(h('span', 'ws', 'معمل + ودجت'));
    labWrap.appendChild(wbar);
    var w = h('div', 'azp31-wbody');
    w.setAttribute('data-science-lab', 'lab-geotime');
    labWrap.appendChild(w);
    var w2 = h('div', 'azp31-wbody2');
    w2.setAttribute('data-science-widget', 'widget-science-3-1');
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
    var fill = document.getElementById('azp31-fill'), num = document.getElementById('azp31-num');
    if (fill) fill.style.width = pct + '%';
    if (num) num.textContent = ar(pct) + '٪';
    var bs = document.querySelectorAll('[data-azp31-done]');
    for (var j = 0; j < bs.length; j++) {
      var k = bs[j].getAttribute('data-azp31-done');
      if (STATE.done[k]) { bs[j].className = 'azp31-done on'; bs[j].textContent = '✔ خلصته'; }
    }
  }
  function doneBtn(key) {
    var b = h('button', 'azp31-done', 'خلصت الجزء ده');
    b.type = 'button';
    b.setAttribute('data-azp31-done', key);
    b.addEventListener('click', function () {
      STATE.done[key] = 1; save(STATE); paintProg();
    });
    return b;
  }

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azp31-css')) {
      var st = document.createElement('style'); st.id = 'azp31-css'; st.textContent = CSS;
      document.head.appendChild(st);
    }
    STATE = load();
    root.innerHTML = '';
    var app = h('div', 'azp31');

    /* الغلاف */
    var hero = h('div', 'azp31-hero');
    var kick = h('div', 'azp31-kick');
    kick.appendChild(h('span', 'dot'));
    kick.appendChild(h('span', null, 'الوحدة الرابعة — تاريخ كوكب الأرض'));
    kick.appendChild(h('span', null, '·'));
    kick.appendChild(h('span', null, 'الدرس الثاني'));
    hero.appendChild(kick);
    var h1 = h('h1');
    h1.appendChild(document.createTextNode('الأزمنة '));
    h1.appendChild(h('em', null, 'الجيولوجية'));
    hero.appendChild(h1);
    hero.appendChild(p('sub', 'من السجل الحفري والسجل الصخري ومقياس الزمن الجيولوجي، لتحديد العمر النسبي بالتعاقب الطبقي والحفريات المرشدة، والعمر المطلق بالنشاط الإشعاعي وفترة عمر النصف.'));
    var meta = h('div', 'azp31-meta');
    ['الكتاب ص٩٥–١٠٢', 'مقياس الزمن الجيولوجي', 'العمر النسبي', 'الحفريات المرشدة', 'العمر المطلق'].forEach(function (t) { meta.appendChild(h('span', null, t)); });
    hero.appendChild(meta);
    var goals = h('div', 'azp31-goals');
[
      ['١', 'يشرح مفهوم مقياس الزمن الجيولوجي والغرض من استخدامه.'],
      ['٢', 'يرتب وحدات الزمن الجيولوجي من الأكبر إلى الأصغر (دهور، حقب، عصور، أزمنة).'],
      ['٣', 'يصمم خطًا زمنيًا لاستعراض الأزمة الجيولوجية على الأرض.'],
      ['٤', 'يحلل بيانات من الطبقات الصخرية والحفريات لاستنتاج تسلسل الأحداث الجيولوجية.'],
      ['٥', 'يشرح الطرق التي يستخدمها العلماء لتحديد العمر النسبي للصخور والحفريات.'],
      ['٦', 'يشرح كيفية تحديد العلماء للعمر المطلق للصخور باستخدام النشاط الإشعاعي.'],
      ['٧', 'يقارن بين طرق تقدير العمر النسبي والعمر المطلق للصخور.']
    ].forEach(function (g) {
      var d = h('div', 'azp31-goal');
      d.appendChild(h('b', null, g[0]));
      d.appendChild(h('span', null, g[1]));
      goals.appendChild(d);
    });
    hero.appendChild(goals);
    app.appendChild(hero);

    /* شريط التقدّم */
    var prog = h('div', 'azp31-prog');
    prog.appendChild(h('span', null, 'خطواتك'));
    var bar = h('div', 'bar'); var fill = h('i'); fill.id = 'azp31-fill'; bar.appendChild(fill);
    prog.appendChild(bar);
    var num = h('span', 'num', '٠٪'); num.id = 'azp31-num';
    prog.appendChild(num);
    app.appendChild(prog);

    /* الأجزاء */
    SECS.forEach(function (S) {
      var sec = h('section', 'azp31-sec');
      var head = h('div', 'azp31-h');
      head.appendChild(h('div', 'k', ar(S.n)));
      head.appendChild(h('h2', null, S.title));
      head.appendChild(h('div', 'tag', S.tag));
      sec.appendChild(head);
      sec.appendChild(p('azp31-lead', S.lead));
      (S.cards || []).forEach(function (c) {
        var card = h('div', 'azp31-card');
        if (c.h) card.appendChild(h('h3', null, c.h));
        if (c.p) c.p.forEach(function (t) { card.appendChild(p(null, t)); });
        if (c.li) { var ul = h('ul'); c.li.forEach(function (t) { ul.appendChild(h('li', null, t)); }); card.appendChild(ul); }
        sec.appendChild(card);
      });
      (S.figs || []).forEach(function (f) {
        var fig = h('figure', 'azp31-fig');
        var img = document.createElement('img');
        img.src = FIG + f[0]; img.alt = f[1]; img.loading = 'lazy';
        fig.appendChild(img);
        var capTxt = String(f[1]).replace(/^شكل\s*\([٠-٩0-9]+\)\s*:\s*/, '');
        fig.appendChild(h('figcaption', null, capTxt + ' — الكتاب ' + S.tag));
        sec.appendChild(fig);
      });
      sec.setAttribute('data-azp31-sec', S.key);
      sec.appendChild(doneBtn(S.key));
      app.appendChild(sec);
    });

    var ex = buildExplain(app); if (ex) app.appendChild(ex);
    var lf = buildLife(app); if (lf) app.appendChild(lf);
    var lb = buildLab(app); if (lb) app.appendChild(lb);

    /* أزرار: أسئلة الدرس + المعمل */
    var acts = h('div', 'azp31-acts');
    var qb = h('button', 'azp31-btn', 'أسئلة الدرس في البنك');
    qb.type = 'button';
    qb.addEventListener('click', function () {
      try {
        if (window.APP && typeof window.APP.startSession === 'function') { window.APP.startSession('science', 'practice'); return; }
      } catch (e) { }
      try { window.location.hash = 'practice:science'; } catch (e2) { }
    });
    acts.appendChild(qb);
    var lb2 = h('button', 'azp31-btn ghost', 'روح للمعمل');
    lb2.type = 'button';
    lb2.addEventListener('click', function () {
      var el = document.getElementById('azp31-lab-anchor');
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    acts.appendChild(lb2);
    app.appendChild(acts);
    app.appendChild(p('azp31-src', 'المصدر: كتاب العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي — الترم الأول 2026/2027 — وزارة التربية والتعليم، ص٩٥–١٠٢. صفحة الكتاب = صفحة PDF − ٧.'));

    /* عزل المعادلات في نص الصفحة، وفي المعمل/الودجت بعد التركيب (وبعد أي تحديث) */
    try { isoMath(app); } catch (eI) { }
    root.appendChild(app);

    /* المعمل والودجت يتركّبوا بعد ما العناصر تبقى في الصفحة */
    var anchor = document.createElement('div');
    anchor.id = 'azp31-lab-anchor';
    app.insertBefore(anchor, acts);
    try {
      ['lab-geotime'].forEach(function (lid) {
        var L2 = NS.labs && NS.labs[lid];
        if (!L2) return;
        var nodes = document.querySelectorAll('[data-science-lab="' + lid + '"]');
        for (var i = 0; i < nodes.length; i++) { try { L2.mount(nodes[i]); } catch (e) { } }
      });
      var wg = NS.widgets['widget-science-3-1'];
      if (wg) {
        var wn = document.querySelectorAll('[data-science-widget="widget-science-3-1"]');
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
            var k = ents[i].target.getAttribute('data-azp31-sec');
            if (k && STATE.pos !== k) { STATE.pos = k; save(STATE); }
          }
        }, { rootMargin: '-30% 0px -60% 0px' });
        var all = document.querySelectorAll('[data-azp31-sec]');
        for (var m = 0; m < all.length; m++) io.observe(all[m]);
      }
    } catch (e4) { }
    if (STATE.pos) {
      var back = document.querySelector('[data-azp31-sec="' + STATE.pos + '"]');
      if (back && back.scrollIntoView) {
        try { back.scrollIntoView({ behavior: 'auto', block: 'start' }); } catch (e5) { }
      }
    }
  }

  NS.widgets[ID] = { id: ID, title: 'الدرس الثاني — الأزمنة الجيولوجية', mount: mount };
  NS.labs['lesson-u4-l1'] = NS.widgets[ID];
  NS.lessons = NS.lessons || {};
  NS.lessons['science:3:1'] = { widget: ID, title: 'الأزمنة الجيولوجية', pages: 'ص٩٥–١٠٢' };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
