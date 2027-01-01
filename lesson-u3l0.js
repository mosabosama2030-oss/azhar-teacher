/* =====================================================================
   lesson-u3l0.js — صفحة الدرس الأول: الوراثة وتنوع الصفات
   الوحدة الثالثة — العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي الأزهري
   الترم الأول 2026/2027 — الكتاب ص٦٥–٧٤ (صفحة الكتاب = صفحة PDF − ٧)

   ملف مستقل: لا مكتبات خارجية ولا شبكة، ولا يلمس أي ملف من ملفات المحرك.
   الاستخدام:
     <script src="lesson-u3l0.js"></script>
     <div data-science-widget="lesson-u3-l0"></div>
   أو: AzharScience.widgets['lesson-u3-l0'].mount(el)

   كل نص علمي هنا من الكتاب نفسه (ص٦٥–٧٤). الشرح المبسّط والأمثلة بتتقرا من
   data-explain-science.js وdata-examples-science.js وقت العرض، مش مكتوبة هنا.
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  if (!NS.labs) NS.labs = {};
  var ID = 'lesson-u3-l0';
  var LS = 'azhar.u3l0.v2';          /* v2: مفتاح جديد، فتقدّم النسخة القديمة ما يتلخبطش */
  var FIG = 'assets/figures/science/';

  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function p(cls, txt) { return h('p', cls, txt); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function L(txt) { var s = h('span', 'azp20-ltr', txt); return s; }

  /* ---------------- التقدّم: مفاتيح ثابتة بالمعنى، مش بترتيب المصفوفة ---------------- */
  var KEYS = ['dna', 'gametes', 'activity1', 'alleles', 'phenotype', 'mendel', 'traits', 'law1', 'punnett', 'check1', 'law2', 'ratios', 'diversity', 'diseases', 'carrier', 'counseling', 'simple', 'life', 'lab', 'quiz'];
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
    '.azp20{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;max-width:860px;margin:0 auto;}',
    '.azp20 *{box-sizing:border-box;}',
    '.azp20-hero{background:linear-gradient(160deg,#0c3a2d,#15523f);color:#f6f1e2;border-radius:22px;padding:20px 20px 18px;}',
    '.azp20-kick{display:flex;gap:8px;align-items:center;font-size:11.5px;color:#cfe6da;flex-wrap:wrap;}',
    '.azp20-kick .dot{width:7px;height:7px;border-radius:50%;background:#c8a53c;display:inline-block;}',
    '.azp20-hero h1{margin:8px 0 6px;font-size:24px;line-height:1.45;color:#fff;}',
    '.azp20-hero h1 em{color:#efdca6;font-style:normal;}',
    '.azp20-hero .sub{font-size:13px;line-height:1.95;color:#dcefe4;margin:0;}',
    '.azp20-meta{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;}',
    '.azp20-meta span{background:rgba(255,255,255,.1);border:1px solid rgba(239,220,166,.28);color:#efdca6;',
    'font-size:11px;padding:4px 9px;border-radius:999px;}',
    '.azp20-goals{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:12px;}',
    '.azp20-goal{background:rgba(255,255,255,.07);border:1px solid rgba(239,220,166,.18);border-radius:12px;padding:8px 10px;display:flex;gap:8px;font-size:12px;line-height:1.7;}',
    '.azp20-goal b{color:#efdca6;flex:0 0 auto;}',
    '.azp20-prog{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #e6e1d3;',
    'border-radius:14px;padding:9px 12px;margin:14px 0;font-size:12px;color:#0c3a2d;box-shadow:0 6px 18px rgba(12,58,45,.06);}',
    '.azp20-prog .bar{flex:1;height:8px;background:#eae4d6;border-radius:999px;overflow:hidden;}',
    '.azp20-prog .bar i{display:block;height:100%;background:linear-gradient(90deg,#2f7d5d,#7bc4a2);width:0;transition:width .35s;}',
    '.azp20-prog .num{font-weight:700;color:#15523f;min-width:38px;text-align:left;}',
    '.azp20-sec{background:#fff;border:1px solid #e6e1d3;border-radius:18px;padding:16px;margin-bottom:14px;}',
    '.azp20-h{display:flex;align-items:center;gap:9px;margin-bottom:6px;}',
    '.azp20-h .k{width:26px;height:26px;border-radius:9px;background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;',
    'display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex:0 0 auto;}',
    '.azp20-h h2{margin:0;font-size:16px;color:#0c3a2d;line-height:1.5;}',
    '.azp20-h .tag{margin-inline-start:auto;font-size:11px;color:#8a8574;background:#f7f4ec;border:1px solid #e6e1d3;',
    'border-radius:999px;padding:3px 8px;flex:0 0 auto;}',
    '.azp20-lead{font-size:13px;line-height:2;color:#3a4a42;margin:6px 0 12px;}',
    '.azp20-card{background:#fcfbf7;border:1px solid #e6e1d3;border-radius:14px;padding:12px;margin-bottom:10px;}',
    '.azp20-card h3{margin:0 0 6px;font-size:13.5px;color:#15523f;}',
    '.azp20-card p,.azp20-card li{font-size:12.5px;line-height:1.95;color:#2b3a33;}',
    '.azp20-card ul{margin:6px 0 0;padding-inline-start:20px;}',
    '.azp20-fig{margin:10px 0;border:1px solid #e6e1d3;border-radius:14px;overflow:hidden;background:#f2efe6;}',
    '.azp20-fig img{width:100%;max-height:260px;object-fit:contain;display:block;}',
    '.azp20-fig figcaption{font-size:11.5px;color:#5a4a1e;background:#fdf6e3;border-top:1px solid #e6d29a;padding:7px 10px;line-height:1.7;}',
    '.azp20-note{background:#fdf6e3;border:1px solid #e6d29a;border-radius:12px;padding:9px 11px;font-size:12px;line-height:1.9;color:#5a4a1e;margin-top:8px;}',
    '.azp20-ltr{direction:ltr;unicode-bidi:isolate;display:inline-block;}',
    '.azp20-done{display:inline-flex;align-items:center;gap:6px;font-size:12px;border:1px solid #0c3a2d;background:#fff;',
    'color:#0c3a2d;border-radius:999px;padding:6px 12px;cursor:pointer;font-family:inherit;margin-top:8px;}',
    '.azp20-done.on{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azp20-acts{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0;}',
    '.azp20-btn{font-family:inherit;font-size:13px;border-radius:12px;padding:10px 16px;cursor:pointer;border:1px solid #0c3a2d;',
    'background:#0c3a2d;color:#fff;}',
    '.azp20-btn.ghost{background:#fff;color:#0c3a2d;}',
    '.azp20-mount{margin-top:10px;}',
    '.azp20-wbox{background:#fff;border:1px solid #d9d3c3;border-radius:16px;padding:10px;margin-top:10px;box-shadow:0 8px 22px rgba(12,58,45,.06);}',
    '.azp20-wbar{display:flex;align-items:center;gap:8px;margin:0 2px 10px;}',
    '.azp20-wbar .wt{font-size:12.5px;font-weight:700;color:#0c3a2d;}',
    '.azp20-wbar .ws{margin-inline-start:auto;font-size:11px;color:#8a8574;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:999px;padding:2px 8px;}',
    '.azp20-wbody2{background:#fcfbf7;border:1px solid #efeade;border-radius:12px;padding:10px;margin-top:8px;}',
    '.azp20-wbody{background:#fcfbf7;border:1px solid #efeade;border-radius:12px;padding:10px;}',
    '.azp20-src{font-size:11px;color:#8a8574;margin-top:8px;line-height:1.7;}'
  ].join('');

  /* ---------------- محتوى الأجزاء (من الكتاب) ---------------- */
  var SECS = [
    { key: 'dna', n: 1, title: 'المادة الوراثية: DNA', tag: 'ص٦٦',
      lead: 'قد يتشابه أفراد الأسرة الواحدة في بعض الصفات الوراثية ويختلفون في صفات أخرى، ويهدف علم الوراثة إلى تفسير هذا التشابه والاختلاف بدراسة كيفية انتقال المعلومات الوراثية من الآباء إلى الأبناء. تُحفظ المعلومات الوراثية في خلايا الإنسان على هيئة مادة كيميائية تُعرف بالمادة الوراثية، أو الحمض النووي الريبوزي منقوص الأكسجين (DNA) (ص٦٦).',
      cards: [{ h: 'من الخلية إلى الجين', li: ['جزيء DNA طويل جدًا، فيلتف حول جزيئات من البروتينات ليشكّل تراكيب خيطية تُعرف بالكروموسومات.', 'المادة الوراثية المكوّنة للكروموسوم تنقسم إلى أجزاء أو مقاطع محددة، يُسمى كل منها «الجين».', 'الجين جزء من المادة الوراثية يحمل المعلومات الوراثية المسؤولة عن ظهور صفة معينة، مثل لون العينين أو ملمس الشعر أو طول الجسم.'] }],
      figs: [['science-2-0-01.jpg', 'شكل (١): العلاقة بين الجين والكروموسوم والـ DNA — ص٦٦']] },
    { key: 'gametes', n: 2, title: 'انتقال الصفات الوراثية', tag: 'ص٦٦',
      lead: 'تنتقل الصفات الوراثية من الآباء إلى الأبناء عن طريق الجينات التي تحملها الأمشاج أو الجاميتات. ينتج الأبوان الأمشاج: الحيوان المنوي في الأب، والبويضة في الأم، وكلاهما يتكون بالانقسام الميوزي في المناسل (ص٦٦).',
      cards: [{ h: 'الخطوات', li: ['كل مشيج يحمل نصف المادة الوراثية، وبالتالي يحمل «نسخة واحدة» فقط من كل جين مسؤول عن ظهور الصفة الوراثية.', 'عند الإخصاب تندمج نواة المشيج المذكر (الحيوان المنوي) مع نواة المشيج المؤنث (البويضة).', 'ينتج فرد جديد يمتلك نسختين من كل جين، نسخة من كل أب، فتظهر الصفة الوراثية بحسب اجتماع الأليلين.'] }],
      figs: [['science-2-0-02.jpg', 'شكل (٢): انتقال المادة الوراثية من الآباء إلى الأبناء — ص٦٦']] },
    { key: 'activity1', n: 3, title: 'نشاط ١: لاحظ واستنتج', tag: 'ص٦٦',
      lead: 'الشكل التخطيطي في الصفحة يوضح خلية حية وما تحتويه من مادة وراثية. قف عند الأسئلة الثلاثة وحاول الإجابة قبل ما تقرأ الاستنتاج (ص٦٦).',
      cards: [{ h: 'أسئلة النشاط', li: ['أي أجزاء الخلية يحتوي داخل المادة الوراثية؟', 'ما العلاقة بين الكروموسوم والجين؟', 'ما الذي تتحكم فيه الجينات في الإنسان؟'] }, { h: 'الاستنتاج', p: ['المادة الوراثية موجودة داخل النواة في صورة كروموسومات، والجين مقطع محدد من هذه المادة، والجينات هي التي تحدد صفات الجسم مثل لون العينين وملمس الشعر وطول الجسم (ص٦٦).'] }],
      figs: [] },
    { key: 'alleles', n: 4, title: 'الأليلات', tag: 'ص٦٧',
      lead: 'نشاط ٢ (حلل البيانات وفسّر): جدول (١) يعرض وراثة صفة لون العينين في أربع حالات. لو كانت النسختان الموروثتان متماثلتين ظهرت صفتهما معًا، ولو كانتا مختلفتين ظهرت صفة إحداهما فقط (ص٦٧).',
      cards: [{ h: 'ما الأليل؟', p: ['وجود النسخ المتعددة للجين الواحد يؤدي إلى تنوع في ظهور الصفة الوراثية، وكل نسخة من الجين تُسمى أليلًا. ولكل صفة وراثية يورثها الفرد، فإنه يحصل عادةً على أليلين من الجين المسؤول عن هذه الصفة، أحدهما من الأب والآخر من الأم (ص٦٧).'] }, { h: 'قراءة جدول (١)', li: ['الفرد A: بني + بني ← عينة بنية.', 'الفرد B: بني + أزرق ← عينة بنية.', 'الفرد C: أزرق + بني ← عينة بنية.', 'الفرد D: أزرق + أزرق ← عينة زرقاء.'] }],
      figs: [['science-2-0-04.jpg', 'شكل (٣): الجين والأليلات المتنوعة لصفة لون العين ولون الشعر — ص٦٧']] },
    { key: 'phenotype', n: 5, title: 'الطراز المظهري والجيني', tag: 'ص٦٨',
      lead: 'يُقصد بالطراز المظهري الصفة الوراثية الظاهرة على الفرد التي يمكن ملاحظتها، بينما يُقصد بالطراز الجيني التركيب الوراثي للفرد، أي نوع الأليلات التي يحملها (ص٦٨).',
      cards: [{ h: 'سائد ومتنحي', li: ['إذا كان لدى الفرد أليلان مختلفان لصفة معينة، فإن الأليل الذي يظهر بوضوح في الصفة الظاهرة يُسمى الأليل السائد.', 'الأليل الآخر الذي يختفي تأثيره تمامًا يُسمى الأليل المتنحي.', 'ظهور صفة الأليل السائد على الفرد واختفاء الصفة المضادة لها يُعرف بمبدأ السيادة التامة.'] }, { h: 'جدول (٢) بلغة الأليلين', li: ['B سائد للعين البنية، b متنحي للعين الزرقاء.', 'BB: عيون بنية نقية.', 'Bb: عيون بنية هجينة (متنحٍ).', 'bb: عيون زرقاء نقية.'] }],
      figs: [] },
    { key: 'mendel', n: 6, title: 'مندل وتجاربه', tag: 'ص٦٨',
      lead: 'حاول العلماء وضع تفسير علمي واضح لكيفية انتقال الصفات الوراثية بين الأجيال، إلى أن أجرى العالم جريجور مندل (1822–1884) في القرن التاسع عشر سلسلة من التجارب المنظمة على نبات البازلاء (ص٦٨).',
      cards: [{ h: 'لماذا البازلاء؟', li: ['صفات متضادة واضحة تسهّل التمييز بينها، مثل: لون البذور (أصفر – أخضر)، وشكل البذور (مستدير – مجعد).', 'سهولة التحكم في عملية التلقيح بين نباتاته.'] }, { h: 'التهجين', p: ['أجرى مندل عمليات تهجين بين نباتات بازلاء تختلف في إحدى الصفات الوراثية التي تظهر في صورتين متضادتين، بعد أن تأكد من نقاء كل منهما، مثلًا في صفة طول النبات: نبات طويل نقي × نبات قصير نقي (ص٦٨).'] }],
      figs: [['science-2-0-05.jpg', 'شكل (٤): العالم جريجور مندل — ص٦٨'], ['science-2-0-06.jpg', 'شكل (٥): نبات البازلاء (البسلة) — ص٦٨']] },
    { key: 'traits', n: 7, title: 'الصفات المتضادة في البازلاء', tag: 'ص٦٩',
      lead: 'شكل (٦) يجمع سبع صفات في نبات البازلاء، لكل صفة صورتان متضادتان، وواحدة منهما سائدة والأخرى متنحية — وهي الصفات التي بنى عليها مندل تجاربه (ص٦٩).',
      cards: [{ h: 'الصفات السبع', li: ['طول الساق: طويل / قصير.', 'موقع الأزهار: جانبي / طرفي.', 'لون الزهرة: أرجواني / أبيض.', 'شكل القرن: منتفخ / محزز.', 'لون القرن: أخضر / أصفر.', 'شكل البذرة: مستدير / مجعد.', 'لون البذرة: أصفر / أخضر.'] }, { h: 'المفهوم المتقاطع: الأنماط', p: ['تظهر الصفات الوراثية أنماطًا منتظمة في انتقالها بين الأجيال، كما توضحها نتائج تجارب مندل، وهذه الأنماط تساعد في التنبؤ باحتمالات ظهور الصفات الوراثية لدى الأبناء (ص٦٩).'] }],
      figs: [['science-2-0-03.jpg', 'شكل (٦): الصفات المتضادة في نبات البازلاء — ص٦٩']] },
    { key: 'law1', n: 8, title: 'القانون الأول: انعزال العوامل', tag: 'ص٦٩',
      lead: 'القانون الأول لمندل: قانون انعزال العوامل. عند تزاوج فردين نقيين في زوج من الصفات الوراثية المتضادة (المتقابلة)، تظهر في أفراد الجيل الأول صفة أحد الأبوين فقط (الصفة السائدة) بنسبة ١٠٠٪، بينما عند تزاوج أفراد الجيل الأول فيما بينها، تظهر الصفتان في أفراد الجيل الثاني بنسبة ٣ (صفة سائدة) : ١ (صفة متنحية) (ص٦٩).',
      cards: [{ h: 'مثال البذور', li: ['البذور الصفراء صفة سائدة (Y)، والبذور الخضراء صفة متنحية (y).', 'الأبوان: YY نقي أصفر × yy نقي أخضر.', 'الجيل الأول F₁ كله Yy أصفر هجين.', 'الجيل الثاني F₂: ٣ أصفر : ١ أخضر.'] }, { h: 'الانعزال', p: ['ينعزل زوج الأليلات لدى كل من الأبوين عن بعضها أثناء تكوين الأمشاج أو الجاميتات، بحيث يحمل كل مشيج أليلًا واحدًا فقط من الزوج، وعند الإخصاب يتجمع أليل من أحد الأبوين مع أليل من الفرد الأبوي الآخر ليكوّنا زوجًا جديدًا من الأليلات (ص٦٩).'] }],
      figs: [['science-2-0-16.jpg', 'شكل (٧): مثال على القانون الأول لمندل — ص٦٩']] },
    { key: 'punnett', n: 9, title: 'رموز الوراثة ومربع بانيت', tag: 'ص٧٠',
      lead: 'يُعد مربع بانيت (Punnett) أداة علمية تُستخدم للتنبؤ بالطرز الجينية والطرز المظهرية المحتملة للأبناء الناتجين من تزاوج معين (ص٧٠).',
      cards: [{ h: 'خطوات تصميم مربع بانيت', li: ['حدد عدد الخلايا في مربع بانيت بناءً على عدد أنواع الأمشاج التي يمكن أن ينتجها الأبوان.', 'ارسم جدولًا مكوّنًا من صفوف وأعمدة لتمثيل جميع احتمالات اتحاد الأمشاج عند الإخصاب.', 'اكتب أمشاج أحد الأبوين أفقيًا في أعلى الجدول، وأمشاج الفرد الآخر رأسيًا على جانبه.', 'املأ كل خلية من خلايا الجدول بدمج أليل من أحد الأبوين مع أليل من الفرد الأبوي الآخر، وبذلك نحصل على الطرز الجينية المحتملة للنسل الناتج.'] }, { h: 'الرموز', li: ['P الآباء، G الأمشاج (الجاميتات)، F₁ الجيل الأول، F₂ الجيل الثاني.', 'جدول (٧): T طول الساق السائد / t قصير الساق المتنحي، G القرون الخضراء السائدة / g القرون الصفراء المتنحية (ص٧٢).'] }],
      figs: [['science-2-0-07.jpg', 'جدول (٤): مربع بانيت لصفة واحدة (Yy × Yy) — ص٧٠'], ['science-2-0-11.jpg', 'جدول (٧): رموز أليلات طول الساق ولون القرون — ص٧٢']] },
    { key: 'check1', n: 10, title: 'قيم فهمك: PP × pp', tag: 'ص٧٠',
      lead: 'في نبات البازلاء تكون صفة لون الأزهار الأرجوانية سائدة على صفة لون الأزهار البيضاء، ويُرمز للأليل السائد بالحرف (P) وللأليل المتنحي بالحرف (p). تم تهجين نبات بازلاء أرجواني (نقي) مع آخر أبيض (نقي) — استخدم مربع بانيت لاستنتاج الطرز الجينية والمظهرية المحتملة (شكل ٨، ص٧٠).',
      cards: [{ h: 'الحل خطوة بخطوة', li: ['الآباء: PP (أرجواني نقي) × pp (أبيض نقي).', 'أمشاج الأول: P فقط، وأمشاج الثاني: p فقط.', 'كل خلايا المربع Pp — أرجواني هجين بنسبة ١٠٠٪.', 'الطراز الجيني للأبناء: Pp، والطراز المظهري: أرجواني كله.'] }],
      figs: [['science-2-0-08.jpg', 'شكل (٨): أزهار البازلاء PP × pp — ص٧٠']] },
    { key: 'law2', n: 11, title: 'القانون الثاني: التوزيع الحر', tag: 'ص٧١',
      lead: 'القانون الثاني لمندل: قانون التوزيع الحر (المستقل) للعوامل. إذا تزاوج فردان نقيان مختلفان في زوجين (أو أكثر) من صفاتهما المتضادة (المتقابلة)، فإن صفتي كل زوج منهما توزّعت بصورة مستقلة، وتظهر كل صفة على حدة في أفراد الجيل الثاني بنسبة ٣ (صفة سائدة) : ١ (صفة متنحية) (ص٧١).',
      cards: [{ h: 'مثال: شكل البذور ولونها', li: ['RRYY بذور مستديرة صفراء × rryy بذور مجعدة خضراء.', 'الجيل الأول RrYy: بذور مستديرة صفراء بسبب مبدأ السيادة التامة.', 'الأليلات تنعزل وتتوزع بشكل حر، فالجيل الأول ينتج أربعة أنواع من الأمشاج: RY و Ry و rY و ry.', 'RrYy × RrYy ← ١٦ احتمالًا لدمج الأمشاج.'] }, { h: 'الاستنتاج', li: ['عند تزاوج فردين نقيين يختلفان في زوجين، تظهر الصفتان السائدتان بنسبة ١٠٠٪ في الجيل الأول.', 'عند تزاوج فردين من الجيل الأول، يكون لدينا ١٦ احتمالًا لدمج الأمشاج.', 'تكون نسبة الطرز المظهرية في الجيل الثاني ٩ : ٣ : ٣ : ١.'] }],
      figs: [['science-2-0-09.jpg', 'شكل (٩): تزاوج فردين هجينين RrYy × RrYy — الجيل الأول F₁ — ص٧١'], ['science-2-0-10.jpg', 'شكل (٩): مربع بانيت لتوارث صفتين معًا (RrYy × RrYy) — ص٧١']] },
    { key: 'ratios', n: 12, title: 'نسب ٩ : ٣ : ٣ : ١', tag: 'ص٧١',
      lead: 'من الـ١٦ احتمالًا في مربع بانيت يظهر توزيع الطرز المظهرية في الجيل الثاني بنسبة ٩ : ٣ : ٣ : ١ كما في جدول (٦) (ص٧١).',
      cards: [{ h: 'توزيع الطرز', li: ['٩ من ١٦: الصفتان السائدتان معًا (بذور مستديرة صفراء).', '٣ من ١٦: الصفة السائدة الأولى مع المتنحية الثانية (بذور مستديرة خضراء).', '٣ من ١٦: الصفة المتنحية الأولى مع السائدة الثانية (بذور مجعدة صفراء).', '١ من ١٦: الصفتان المتنحيتان معًا (بذور مجعدة خضراء).'] }, { h: 'كل صفة على حدة', p: ['شكل البذور: احتمالية المستديرة ١٢ والمجعدة ٤، أي بنسبة ٣ : ١. ولون البذور: احتمالية الصفراء ١٢ والخضراء ٤، أي بنسبة ٣ : ١ — يعني صفة شكل البذور ورثت بصورة مستقلة عن صفة لون البذور (ص٧١).'] }],
      figs: [] },
    { key: 'diversity', n: 13, title: 'التنوع الوراثي', tag: 'ص٧٢',
      lead: 'يمتلك كل فرد من البشر تركيبًا جينيًا خاصًا يحدد صفاته الوراثية، وهذا ما يفسر التنوع الوراثي الكبير في الصفات الوراثية التي تظهر لدى البشر (شكل ١٠، ص٧٢).',
      cards: [{ h: 'أهمية التنوع الوراثي', p: ['يساعد هذا التنوع على زيادة القدرة على التكيف مع الظروف البيئية المختلفة، ويضمن للإنسان البقاء عبر الزمن (ص٧٢).'] }],
      figs: [['science-2-0-12.jpg', 'شكل (١٠): تنوع الصفات الوراثية لدى البشر — ص٧٢']] },
    { key: 'diseases', n: 14, title: 'الأمراض الوراثية', tag: 'ص٧٢',
      lead: 'تنتقل الصفات الوراثية من الآباء إلى الأبناء عبر الجينات، وفي بعض الحالات قد تحمل هذه الجينات تغيرات أو خللًا وراثيًا يؤدي إلى ظهور مرض معين لدى الفرد، وتُسمى هذه الحالات الأمراض الوراثية، وقد تظهر هذه الأمراض لدى الأبناء منذ الولادة أو في مراحل لاحقة من العمر (ص٧٢).',
      cards: [{ h: 'نشاط ٣: لاحظ واستنتج', li: ['شكل (١١) يعرض حالة يكون فيها الأب والأم سليمين ظاهريًا، لكن كليهما حامل للمرض.', 'الأب Rr والأم Rr، وكلاهما يحمل أليل المرض المتنحي (r).', 'الأبناء المحتملون: RR سليم، Rr حامل سليم ظاهريًا، rr مصاب.'] }, { h: 'الاحتمالات', li: ['سليم غير حامل للمرض: ١ من ٤.', 'حامل للمرض دون ظهور أعراض: ٢ من ٤.', 'مصاب بالمرض: ١ من ٤.'] }],
      figs: [['science-2-0-15.jpg', 'شكل (١١): انتقال الأمراض الوراثية — ص٧٢']] },
    { key: 'carrier', n: 15, title: 'الحامل للمرض والمسح الجيني', tag: 'ص٧٣',
      lead: 'في كثير من الأمراض الوراثية يكون الأليل المسبب للمرض متنحيًا، فإذا كان الأب أو الأم لديه في طرازه الجيني نسخة واحدة من أليل المرض المتنحي بجانب أليل سليم، فإنه يبدو ظاهريًا سليمًا، ويُسمى في هذه الحالة حاملًا للمرض (ص٧٣).',
      cards: [{ h: 'أمثلة على أمراض وراثية', li: ['الثلاسيميا (أنيميا البحر المتوسط): مرض يؤثر على إنتاج الهيموجلوبين في الدم، مما يسبب فقر الدم بدرجات مختلفة.', 'الجالاكتوزيميا: مرض وراثي نادر ينتج عن خلل في القدرة على تكسير سكر الجالاكتوز، وقد يؤدي إلى مشكلات صحية عند الأطفال مثل القيء واصفرار الجلد والعينين.'] }, { h: 'تطبيق طبي: المسح الجيني الشامل', p: ['تُستخدم اليوم تقنيات طبية متطورة مثل تقنية «المسح الجيني الشامل» لفحص آلاف الجينات في وقت واحد بدلًا من فحص جين واحد فقط، ويساعد هذا الفحص في الكشف المبكر عن الأمراض الوراثية النادرة (شكل ١٢، ص٧٣).'] }],
      figs: [['science-2-0-13.jpg', 'شكل (١٢): المسح الجيني الشامل — ص٧٣']] },
    { key: 'counseling', n: 16, title: 'زواج الأقارب والإرشاد الوراثي', tag: 'ص٧٣',
      lead: 'يشترك الأقارب عادةً في جزء من الجينات الموروثة من أسلاف مشتركة، فإذا كان أحد هذه الجينات يسبب مرضًا وراثيًا، فإن احتمالية أن يحمل الزوجين القريبين نفس الأليل المسبب للمرض تكون أكبر مقارنةً بزوجين غير قريبين (ص٧٣).',
      cards: [{ h: 'لماذا؟', p: ['عندما يكون الزوجان حاملين للأليل المتنحي نفسه والمسبب للمرض، فإن احتمالية ولادة طفل مصاب بالمرض تصبح أعلى، ولهذا السبب توصي الجهات الصحية المقبلين على الزواج بإجراء الفحوص الطبية اللازمة للكشف عن بعض الأمراض الوراثية قبل الزواج (ص٧٣).'] }, { h: 'الإرشاد الوراثي', li: ['برامج متخصصة تساعد الأسر على تقييم احتمالات انتقال الأمراض الوراثية.', 'يعتمد على تحليل التاريخ الطبي للعائلة وإجراء فحوصات جينية دقيقة.', 'يقدّم استشارات علمية تساعد الأفراد على التخطيط الآمن للإنجاب (شكل ١٣، ص٧٣).'] }],
      figs: [['science-2-0-14.jpg', 'شكل (١٣): الإرشاد الوراثي — ص٧٣']] }
  ];

  function buildExplain(app) {
    var E = (window.EXPLAIN || {})['science:2:0'];
    if (!E) return null;
    var s = h('section', 'azp20-sec');
    var head = h('div', 'azp20-h');
    head.appendChild(h('div', 'k', ar(18)));
    head.appendChild(h('h2', null, 'نفس الدرس بكلام أبسط'));
    head.appendChild(h('div', 'tag', 'من data-explain-science.js'));
    s.appendChild(head);
    var card = h('div', 'azp20-card');
    var easy = E.easy || [];
    var shown = 0;
    function addParas(n) {
      for (var i = shown; i < Math.min(easy.length, shown + n); i++) card.appendChild(p(null, easy[i]));
      shown = Math.min(easy.length, shown + n);
    }
    addParas(5);
    if (easy.length > 5) {
      var more = h('button', 'azp20-done', 'شوف الباقي (' + ar(easy.length - 5) + ' فقرة)');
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
    var X = (window.EXAMPLES || {})['science:2:0'] || [];
    if (!X.length) return null;
    var s = h('section', 'azp20-sec');
    var head = h('div', 'azp20-h');
    head.appendChild(h('div', 'k', ar(19)));
    head.appendChild(h('h2', null, 'من الحياة'));
    head.appendChild(h('div', 'tag', 'أمثلة من يوم الطالبة'));
    s.appendChild(head);
    var card = h('div', 'azp20-card');
    var ul = h('ul');
    X.forEach(function (t) { ul.appendChild(h('li', null, t)); });
    card.appendChild(ul);
    s.appendChild(card);
    s.appendChild(doneBtn('life'));
    return s;
  }
  function buildLab(app) {
    var s = h('section', 'azp20-sec');
    var head = h('div', 'azp20-h');
    head.appendChild(h('div', 'k', ar(19)));
    head.appendChild(h('h2', null, 'التفاعل والخطوات'));
    head.appendChild(h('div', 'tag', 'ص٦٥–٧٤'));
    s.appendChild(head);
    s.appendChild(p('azp20-lead', 'معمل الوراثة شغال هنا مباشرة: أليلات سائدة ومتنحية ورموز BB / Bb / bb وتجارب مندل ونسبة ٣ : ١، ومعاه ودجت «اكشف صفات الأبناء».'));
    var labWrap = h('div', 'azp20-wbox');
    var wbar = h('div', 'azp20-wbar');
    wbar.appendChild(h('span', 'wt', 'المعمل والودجت'));
    wbar.appendChild(h('span', 'ws', 'معمل + ودجت'));
    labWrap.appendChild(wbar);
    var w = h('div', 'azp20-wbody');
    w.setAttribute('data-science-lab', 'lab-genetics');
    labWrap.appendChild(w);
    var w2 = h('div', 'azp20-wbody2');
    w2.setAttribute('data-science-widget', 'widget-science-2-0');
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
    var fill = document.getElementById('azp20-fill'), num = document.getElementById('azp20-num');
    if (fill) fill.style.width = pct + '%';
    if (num) num.textContent = ar(pct) + '٪';
    var bs = document.querySelectorAll('[data-azp20-done]');
    for (var j = 0; j < bs.length; j++) {
      var k = bs[j].getAttribute('data-azp20-done');
      if (STATE.done[k]) { bs[j].className = 'azp20-done on'; bs[j].textContent = '✔ خلصته'; }
    }
  }
  function doneBtn(key) {
    var b = h('button', 'azp20-done', 'خلصت الجزء ده');
    b.type = 'button';
    b.setAttribute('data-azp20-done', key);
    b.addEventListener('click', function () {
      STATE.done[key] = 1; save(STATE); paintProg();
    });
    return b;
  }

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azp20-css')) {
      var st = document.createElement('style'); st.id = 'azp20-css'; st.textContent = CSS;
      document.head.appendChild(st);
    }
    STATE = load();
    root.innerHTML = '';
    var app = h('div', 'azp20');

    /* الغلاف */
    var hero = h('div', 'azp20-hero');
    var kick = h('div', 'azp20-kick');
    kick.appendChild(h('span', 'dot'));
    kick.appendChild(h('span', null, 'الوحدة الثالثة — تنوع الصفات في الكائنات الحية'));
    kick.appendChild(h('span', null, '·'));
    kick.appendChild(h('span', null, 'الدرس الأول'));
    hero.appendChild(kick);
    var h1 = h('h1');
    h1.appendChild(document.createTextNode('الوراثة '));
    h1.appendChild(h('em', null, 'وتنوع الصفات'));
    hero.appendChild(h1);
    hero.appendChild(p('sub', 'من DNA والكروموسوم والجين، للأليلات والطراز الجيني والمظهري، لقوانين مندل ومربع بانيت، وللأمراض الوراثية والإرشاد الوراثي.'));
    var meta = h('div', 'azp20-meta');
    ['الكتاب ص٦٥–٧٤', 'DNA والكروموسومات', 'الأليلات', 'قوانين مندل', 'الأمراض الوراثية'].forEach(function (t) { meta.appendChild(h('span', null, t)); });
    hero.appendChild(meta);
    var goals = h('div', 'azp20-goals');
[
      ['١', 'يشرح دور الأليل السائد والمتنحي في انتقال الصفات الوراثية من الآباء إلى الأبناء.'],
      ['٢', 'يفسر دور اختلاف الأليلات وتوزيعها بين الأفراد في حدوث التنوع الوراثي داخل النوع الواحد.'],
      ['٣', 'يطبق مربع بانيت باحتمالات ظهور الصفات الوراثية في الأبناء.'],
      ['٤', 'يربط بين قوانين مندل في الوراثة وانتقال الصفات الوراثية بين الأجيال.'],
      ['٥', 'يفسر ظهور بعض الصفات الوراثية المختلفة في الإنسان على أساس اختلاف الأليلات.'],
      ['٦', 'يطبق المفاهيم الوراثية على أمثلة لأمراض وراثية.'],
      ['٧', 'يستنتج العلاقة بين زواج الأقارب وزيادة احتمال ظهور بعض الأمراض الوراثية.'],
      ['٨', 'يقدّر أهمية الوعي الصحي والفحص الوراثي للحد من انتشار الأمراض الوراثية.']
    ].forEach(function (g) {
      var d = h('div', 'azp20-goal');
      d.appendChild(h('b', null, g[0]));
      d.appendChild(h('span', null, g[1]));
      goals.appendChild(d);
    });
    hero.appendChild(goals);
    app.appendChild(hero);

    /* شريط التقدّم */
    var prog = h('div', 'azp20-prog');
    prog.appendChild(h('span', null, 'خطواتك'));
    var bar = h('div', 'bar'); var fill = h('i'); fill.id = 'azp20-fill'; bar.appendChild(fill);
    prog.appendChild(bar);
    var num = h('span', 'num', '٠٪'); num.id = 'azp20-num';
    prog.appendChild(num);
    app.appendChild(prog);

    /* الأجزاء */
    SECS.forEach(function (S) {
      var sec = h('section', 'azp20-sec');
      var head = h('div', 'azp20-h');
      head.appendChild(h('div', 'k', ar(S.n)));
      head.appendChild(h('h2', null, S.title));
      head.appendChild(h('div', 'tag', S.tag));
      sec.appendChild(head);
      sec.appendChild(p('azp20-lead', S.lead));
      (S.cards || []).forEach(function (c) {
        var card = h('div', 'azp20-card');
        if (c.h) card.appendChild(h('h3', null, c.h));
        if (c.p) c.p.forEach(function (t) { card.appendChild(p(null, t)); });
        if (c.li) { var ul = h('ul'); c.li.forEach(function (t) { ul.appendChild(h('li', null, t)); }); card.appendChild(ul); }
        sec.appendChild(card);
      });
      (S.figs || []).forEach(function (f) {
        var fig = h('figure', 'azp20-fig');
        var img = document.createElement('img');
        img.src = FIG + f[0]; img.alt = f[1]; img.loading = 'lazy';
        fig.appendChild(img);
        var capTxt = String(f[1]).replace(/^شكل\s*\([٠-٩0-9]+\)\s*:\s*/, '');
        fig.appendChild(h('figcaption', null, capTxt + ' — الكتاب ' + S.tag));
        sec.appendChild(fig);
      });
      sec.setAttribute('data-azp20-sec', S.key);
      sec.appendChild(doneBtn(S.key));
      app.appendChild(sec);
    });

    var ex = buildExplain(app); if (ex) app.appendChild(ex);
    var lf = buildLife(app); if (lf) app.appendChild(lf);
    var lb = buildLab(app); if (lb) app.appendChild(lb);

    /* أزرار: أسئلة الدرس + المعمل */
    var acts = h('div', 'azp20-acts');
    var qb = h('button', 'azp20-btn', 'أسئلة الدرس في البنك');
    qb.type = 'button';
    qb.addEventListener('click', function () {
      try {
        if (window.APP && typeof window.APP.startSession === 'function') { window.APP.startSession('science', 'practice'); return; }
      } catch (e) { }
      try { window.location.hash = 'practice:science'; } catch (e2) { }
    });
    acts.appendChild(qb);
    var lb2 = h('button', 'azp20-btn ghost', 'روح للمعمل');
    lb2.type = 'button';
    lb2.addEventListener('click', function () {
      var el = document.getElementById('azp20-lab-anchor');
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    acts.appendChild(lb2);
    app.appendChild(acts);
    app.appendChild(p('azp20-src', 'المصدر: كتاب العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي — الترم الأول 2026/2027 — وزارة التربية والتعليم، ص٦٥–٧٤. صفحة الكتاب = صفحة PDF − ٧.'));

    /* عزل المعادلات في نص الصفحة، وفي المعمل/الودجت بعد التركيب (وبعد أي تحديث) */
    try { isoMath(app); } catch (eI) { }
    root.appendChild(app);

    /* المعمل والودجت يتركّبوا بعد ما العناصر تبقى في الصفحة */
    var anchor = document.createElement('div');
    anchor.id = 'azp20-lab-anchor';
    app.insertBefore(anchor, acts);
    try {
      ['lab-genetics'].forEach(function (lid) {
        var L2 = NS.labs && NS.labs[lid];
        if (!L2) return;
        var nodes = document.querySelectorAll('[data-science-lab="' + lid + '"]');
        for (var i = 0; i < nodes.length; i++) { try { L2.mount(nodes[i]); } catch (e) { } }
      });
      var wg = NS.widgets['widget-science-2-0'];
      if (wg) {
        var wn = document.querySelectorAll('[data-science-widget="widget-science-2-0"]');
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
            var k = ents[i].target.getAttribute('data-azp20-sec');
            if (k && STATE.pos !== k) { STATE.pos = k; save(STATE); }
          }
        }, { rootMargin: '-30% 0px -60% 0px' });
        var all = document.querySelectorAll('[data-azp20-sec]');
        for (var m = 0; m < all.length; m++) io.observe(all[m]);
      }
    } catch (e4) { }
    if (STATE.pos) {
      var back = document.querySelector('[data-azp20-sec="' + STATE.pos + '"]');
      if (back && back.scrollIntoView) {
        try { back.scrollIntoView({ behavior: 'auto', block: 'start' }); } catch (e5) { }
      }
    }
  }

  NS.widgets[ID] = { id: ID, title: 'الدرس الأول — الوراثة وتنوع الصفات', mount: mount };
  NS.labs['lesson-u3-l0'] = NS.widgets[ID];
  NS.lessons = NS.lessons || {};
  NS.lessons['science:2:0'] = { widget: ID, title: 'الوراثة وتنوع الصفات', pages: 'ص٦٥–٧٤' };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
