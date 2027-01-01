/* =====================================================================
   lesson-u3l1.js — صفحة الدرس الثاني: الانتخاب الطبيعي والصناعي
   الوحدة الثالثة — العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي الأزهري
   الترم الأول 2026/2027 — الكتاب ص٧٥–٨٣ (صفحة الكتاب = صفحة PDF − ٧)

   ملف مستقل: لا مكتبات خارجية ولا شبكة، ولا يلمس أي ملف من ملفات المحرك.
   الاستخدام:
     <script src="lesson-u3l1.js"></script>
     <div data-science-widget="lesson-u3-l1"></div>
   أو: AzharScience.widgets['lesson-u3-l1'].mount(el)

   كل نص علمي هنا من الكتاب نفسه (ص٧٥–٨٣). الشرح المبسّط والأمثلة بتتقرا من
   data-explain-science.js وdata-examples-science.js وقت العرض، مش مكتوبة هنا.
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  if (!NS.labs) NS.labs = {};
  var ID = 'lesson-u3-l1';
  var LS = 'azhar.u3l1.v2';          /* v2: مفتاح جديد، فتقدّم النسخة القديمة ما يتلخبطش */
  var FIG = 'assets/figures/science/';

  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function p(cls, txt) { return h('p', cls, txt); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function L(txt) { var s = h('span', 'azp21-ltr', txt); return s; }

  /* ---------------- التقدّم: مفاتيح ثابتة بالمعنى، مش بترتيب المصفوفة ---------------- */
  var KEYS = ['pop', 'growth', 'curve', 'expo', 'resist', 'factors', 'env', 'gen', 'natural', 'moths', 'math', 'artificial', 'tech', 'simple', 'life', 'lab', 'quiz'];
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
    '.azp21{font-family:"Segoe UI",Tahoma,"Noto Naskh Arabic",serif;direction:rtl;color:#12211b;max-width:860px;margin:0 auto;}',
    '.azp21 *{box-sizing:border-box;}',
    '.azp21-hero{background:linear-gradient(160deg,#0c3a2d,#15523f);color:#f6f1e2;border-radius:22px;padding:20px 20px 18px;}',
    '.azp21-kick{display:flex;gap:8px;align-items:center;font-size:11.5px;color:#cfe6da;flex-wrap:wrap;}',
    '.azp21-kick .dot{width:7px;height:7px;border-radius:50%;background:#c8a53c;display:inline-block;}',
    '.azp21-hero h1{margin:8px 0 6px;font-size:24px;line-height:1.45;color:#fff;}',
    '.azp21-hero h1 em{color:#efdca6;font-style:normal;}',
    '.azp21-hero .sub{font-size:13px;line-height:1.95;color:#dcefe4;margin:0;}',
    '.azp21-meta{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;}',
    '.azp21-meta span{background:rgba(255,255,255,.1);border:1px solid rgba(239,220,166,.28);color:#efdca6;',
    'font-size:11px;padding:4px 9px;border-radius:999px;}',
    '.azp21-goals{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:12px;}',
    '.azp21-goal{background:rgba(255,255,255,.07);border:1px solid rgba(239,220,166,.18);border-radius:12px;padding:8px 10px;display:flex;gap:8px;font-size:12px;line-height:1.7;}',
    '.azp21-goal b{color:#efdca6;flex:0 0 auto;}',
    '.azp21-prog{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #e6e1d3;',
    'border-radius:14px;padding:9px 12px;margin:14px 0;font-size:12px;color:#0c3a2d;box-shadow:0 6px 18px rgba(12,58,45,.06);}',
    '.azp21-prog .bar{flex:1;height:8px;background:#eae4d6;border-radius:999px;overflow:hidden;}',
    '.azp21-prog .bar i{display:block;height:100%;background:linear-gradient(90deg,#2f7d5d,#7bc4a2);width:0;transition:width .35s;}',
    '.azp21-prog .num{font-weight:700;color:#15523f;min-width:38px;text-align:left;}',
    '.azp21-sec{background:#fff;border:1px solid #e6e1d3;border-radius:18px;padding:16px;margin-bottom:14px;}',
    '.azp21-h{display:flex;align-items:center;gap:9px;margin-bottom:6px;}',
    '.azp21-h .k{width:26px;height:26px;border-radius:9px;background:#f7f4ec;border:1px solid #e6e1d3;color:#0c3a2d;',
    'display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex:0 0 auto;}',
    '.azp21-h h2{margin:0;font-size:16px;color:#0c3a2d;line-height:1.5;}',
    '.azp21-h .tag{margin-inline-start:auto;font-size:11px;color:#8a8574;background:#f7f4ec;border:1px solid #e6e1d3;',
    'border-radius:999px;padding:3px 8px;flex:0 0 auto;}',
    '.azp21-lead{font-size:13px;line-height:2;color:#3a4a42;margin:6px 0 12px;}',
    '.azp21-card{background:#fcfbf7;border:1px solid #e6e1d3;border-radius:14px;padding:12px;margin-bottom:10px;}',
    '.azp21-card h3{margin:0 0 6px;font-size:13.5px;color:#15523f;}',
    '.azp21-card p,.azp21-card li{font-size:12.5px;line-height:1.95;color:#2b3a33;}',
    '.azp21-card ul{margin:6px 0 0;padding-inline-start:20px;}',
    '.azp21-fig{margin:10px 0;border:1px solid #e6e1d3;border-radius:14px;overflow:hidden;background:#f2efe6;}',
    '.azp21-fig img{width:100%;max-height:260px;object-fit:contain;display:block;}',
    '.azp21-fig figcaption{font-size:11.5px;color:#5a4a1e;background:#fdf6e3;border-top:1px solid #e6d29a;padding:7px 10px;line-height:1.7;}',
    '.azp21-note{background:#fdf6e3;border:1px solid #e6d29a;border-radius:12px;padding:9px 11px;font-size:12px;line-height:1.9;color:#5a4a1e;margin-top:8px;}',
    '.azp21-ltr{direction:ltr;unicode-bidi:isolate;display:inline-block;}',
    '.azp21-done{display:inline-flex;align-items:center;gap:6px;font-size:12px;border:1px solid #0c3a2d;background:#fff;',
    'color:#0c3a2d;border-radius:999px;padding:6px 12px;cursor:pointer;font-family:inherit;margin-top:8px;}',
    '.azp21-done.on{background:#2f7d5d;border-color:#2f7d5d;color:#fff;}',
    '.azp21-acts{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0;}',
    '.azp21-btn{font-family:inherit;font-size:13px;border-radius:12px;padding:10px 16px;cursor:pointer;border:1px solid #0c3a2d;',
    'background:#0c3a2d;color:#fff;}',
    '.azp21-btn.ghost{background:#fff;color:#0c3a2d;}',
    '.azp21-mount{margin-top:10px;}',
    '.azp21-wbox{background:#fff;border:1px solid #d9d3c3;border-radius:16px;padding:10px;margin-top:10px;box-shadow:0 8px 22px rgba(12,58,45,.06);}',
    '.azp21-wbar{display:flex;align-items:center;gap:8px;margin:0 2px 10px;}',
    '.azp21-wbar .wt{font-size:12.5px;font-weight:700;color:#0c3a2d;}',
    '.azp21-wbar .ws{margin-inline-start:auto;font-size:11px;color:#8a8574;background:#f7f4ec;border:1px solid #e6e1d3;border-radius:999px;padding:2px 8px;}',
    '.azp21-wbody2{background:#fcfbf7;border:1px solid #efeade;border-radius:12px;padding:10px;margin-top:8px;}',
    '.azp21-wbody{background:#fcfbf7;border:1px solid #efeade;border-radius:12px;padding:10px;}',
    '.azp21-src{font-size:11px;color:#8a8574;margin-top:8px;line-height:1.7;}'
  ].join('');

  /* ---------------- محتوى الأجزاء (من الكتاب) ---------------- */
  var SECS = [
    { key: 'pop', n: 1, title: 'الجماعة الحيوية', tag: 'ص٧٦',
      lead: 'دراسة الكائن الحي لوحده مش كفاية لفهم سلوكه ونشاطه داخل النظام البيئي. الجماعة الحيوية هي مجموعة من الأفراد اللي بتنتمي لنفس النوع، وعندها القدرة على التكاثر، وبتعيش في نفس المكان والزمان (ص٧٦).',
      cards: [{ h: 'اللي بيميّز الجماعة الحيوية', li: ['أفراد من نفس النوع.', 'قدرة على التكاثر فيما بينها.', 'نفس المكان ونفس الزمان.'] }],
      figs: [] },
    { key: 'growth', n: 2, title: 'نمو الجماعات الحيوية', tag: 'ص٧٦',
      lead: 'مش كل الجماعات بتزيد بنفس الطريقة: فيه أنواع أعدادها بتفضل مستقرة لفترات طويلة، وأنواع تزيد بسرعة في فترات قصيرة، وأحيانًا بيحصل انهيار مفاجئ. وده لأن أعداد الكائنات بتتغير باستمرار نتيجة تفاعلها مع العوامل البيئية (ص٧٦).',
      cards: [{ h: 'مثال الأرانب في ست مراحل (شكل ١)', li: ['تبدأ الأرانب في التكاثر بعد ما تتكيف مع البيئة.', 'مع توفر الغذاء يزداد العدد بسرعة كبيرة.', 'مع زيادة الأفراد يبدأ الغذاء في التناقص.', 'تزداد المنافسة فيتباطأ معدل الزيادة في العدد.', 'يصل حجم الجماعة لحالة استقرار نسبي مع البيئة.'] }],
      figs: [['science-2-1-03.jpg', 'شكل (١): نمو جماعة الأرانب في ست مراحل']] },
    { key: 'curve', n: 3, title: 'منحنى النمو ومراحله', tag: 'ص٧٧',
      lead: 'نشاط ١ (فسّر البيانات): شكل (٢) منحنى النمو، واللي بيمثل تغير عدد الأفراد مع مرور الزمن، وبيتميّز فيه ٤ مراحل (ص٧٧).',
      cards: [{ h: 'المراحل الأربعة', li: ['مرحلة التبات: الأعداد بتزيد بسرعة كبيرة.', 'مرحلة النمو الأسى: أسرع زيادة في الأعداد.', 'مرحلة تباطؤ النمو: معدل الزيادة بيقل.', 'مرحلة التكيف: الأعداد بتستقر عند قدرة البيئة.'] }],
      figs: [['science-2-1-02.jpg', 'شكل (٢): منحنى النمو']] },
    { key: 'expo', n: 4, title: 'النمو الأسى', tag: 'ص٧٧',
      lead: 'في الظروف المثالية ممكن عدد الأفراد يتضاعف بسرعة كبيرة، والنمط ده اسمه النمو الأسى: ٢ ثم ٤ ثم ٨ ثم ١٦ … ويمكن التعبير عنه رياضيًا: ٢ أس ١ ثم ٢ أس ٢ ثم ٢ أس ٣ ثم ٢ أس ٤ (شكل ٣، ص٧٧).',
      cards: [{ h: 'ليه مش بيستمر في الطبيعة؟', p: ['لأن الموارد محدودة: الغذاء والماء والمساحة، فبتظهر عوامل بيئية بتحد من النمو اسمها المقاومة البيئية (ص٧٧).'] }],
      figs: [['science-2-1-04.jpg', 'شكل (٣): النمو الأسى']] },
    { key: 'resist', n: 5, title: 'المقاومة البيئية والسعة التحملية', tag: 'ص٧٧',
      lead: 'المقاومة البيئية هي العوامل اللي بتحد من نمو الجماعة: نقص الموارد، وزيادة حدة التنافس بين الأفراد، وانتشار الأمراض والطفيليات بشكل أسرع. وبسببها يتوقف النمو عند حد معين اسمه السعة التحملية، وهو أقصى عدد من الأفراد تقدر البيئة تدعمه بشكل مستمر من غير ما مواردها تدهور (ص٧٧).',
      cards: [{ h: 'تطبيق: المحميات الطبيعية', p: ['تحديد السعة التحملية مهم لعلما البيئة والأحياء: بيراقبوا أعداد الكائنات ويمنعوا الزيادة المفرطة أو النقص الحاد داخل المحمية، عشان يتحافظ توازن النظام البيئي (ص٧٧).'] }],
      figs: [] },
    { key: 'factors', n: 6, title: 'العوامل المؤثرة: بيئية ووراثية', tag: 'ص٧٨',
      lead: 'نشاط ٢ (لاحظ وصف): نمو الجماعات الحيوية بيتأثر بنوعين من العوامل — عوامل بيئية وعوامل وراثية — وشكل (٤) بيوضح أربع حالات بيختلف فيها حجم الجماعة بسبب أحد النوعين (ص٧٨).',
      cards: [{ h: 'الحالات الأربع', li: ['وفرة نمو نبات القمح بعد موسم أمطار غزيرة: عامل بيئي.', 'انخفاض عدد نوع من الحيوانات بسبب انتشار مرض وراثي بينها: عامل وراثي.', 'بقاء بعض الطيور وتكاثرها لأن منقارها قوي بيساعدها على كسر البذور الصلبة: عامل وراثي.', 'تناقص أعداد الأسماك في بحيرة بسبب تلوث المياه: عامل بيئي.'] }],
      figs: [['science-2-1-09.jpg', 'شكل (٤): أربع حالات لتغير حجم الجماعة الحيوية']] },
    { key: 'env', n: 7, title: 'العوامل البيئية', tag: 'ص٧٩',
      lead: 'العوامل البيئية هي كل الظروف والمكونات الحية وغير الحية المحيطة بالكائن الحي، ومن أهمها الغذاء والماء ودرجة الحرارة والأمراض والمفترسات والمساحة المتاحة. وتعتبر من أكثر المؤثرات المباشرة في حجم الجماعة لأنها مرتبطة بما تحتاج إليه الكائنات للبقاء (ص٧٩).',
      cards: [{ h: 'البيئة بين الازدهار والتدهور', li: ['عند ازدهار البيئة: فرص بقاء الأفراد وتكاثرهم بتزيد، فينمو حجم الجماعة.', 'عند تدهور البيئة: الموارد بتقل والأخطار بتكثر، فتنخفض الأعداد بسبب قلة التكاثر أو زيادة الوفيات.'] }],
      figs: [] },
    { key: 'gen', n: 8, title: 'العوامل الوراثية والتباين', tag: 'ص٧٩',
      lead: 'العوامل الوراثية هي الصفات الموروثة اللي بتنتقل من الآباء للأبناء، وبتأثر في قدرة الكائن الحي على التكيف مع بيئته وعلى البقاء والتكاثر. وأفراد الجماعة مش متماثلين تمامًا، والاختلاف بينهم اسمه التباين الوراثي (ص٧٩).',
      cards: [{ h: 'أمثلة على التباين الوراثي', li: ['مقاومة الأمراض.', 'القدرة على تحمل درجة الحرارة المرتفعة أو البرودة القارسة.', 'قوة البصر أو حاسة الشم.'] }],
      figs: [] },
    { key: 'natural', n: 9, title: 'الانتخاب الطبيعي', tag: 'ص٧٩',
      lead: 'الانتخاب الطبيعي عملية بتفسر تطور الجماعات الحيوية عبر الزمن: الأفراد اللي عندهم صفات وراثية ملائمة لبيئتهم بتبقى أطول ويتكاثروا أكثر، فبتنتقل صفاتهم لأبنائهم وتزداد نسبتها جيل بعد جيل (ص٧٩).',
      cards: [{ h: 'نقطة مهمة', p: ['الانتخاب الطبيعي مش بيمنح الكائن صفات جديدة؛ البيئة بتنتقي من صفات موجودة أصلًا عند الأفراد وبتساعدهم على البقاء (ص٧٩).'] }, { h: 'مين بيكسب ومين بيخسر', li: ['الأفراد اللي عندهم صفات مفيدة بيعيشوا أطول ويكون عندهم فرصة أكبر للتكاثر.', 'الأفراد الأقل تكيفًا فرص بقائهم أقل، وممكن يموتوا قبل ما يتكاثروا.', 'مع تكرار العملية عبر الأجيال، نسبة الصفات المفيدة بتزيد ونسبة الأقل فائدة بتقل.'] }],
      figs: [['science-2-1-01.jpg', 'مثال على الانتخاب الطبيعي']] },
    { key: 'moths', n: 10, title: 'مثال الفراشات والأشنات', tag: 'ص٨٠',
      lead: 'نشاط ٣ (لاحظ وفسّر) مع تطبيق «حياتي والأشنة»: قبل الثورة الصناعية في أوروبا كانت جذوع الأشجار فاتحة ومغطاة بالأشنات، فالفراشات الفاتحة كانت أقل وضوحًا للمفترسات. وبعد التلوث اسودّت الجذوع واختفت الأشنات، فزادت أعداد الفراشات الداكنة وقلّت الفاتحة (شكل ٥، ص٨٠).',
      cards: [{ h: 'الأشنة مؤشر حيوي', p: ['الأشنات كائنات حية بتنتج من تعايش بين فطر وطحلب أو بكتيريا خضراء مزرقة، وبتُستخدم كمؤشر حيوي على سلامة البيئة لأن وجودها أو اختفاءها بيدل على جودة الهواء ومستوى التلوث (ص٨٠).'] }],
      figs: [['science-2-1-05.jpg', 'شكل (٥): الفراشات والأشنات قبل الثورة الصناعية وبعدها']] },
    { key: 'math', n: 11, title: 'فهم رياضياتي: من ٦٠٪ لـ ٨٣٪', tag: 'ص٨٠',
      lead: 'افترض جماعة حيوية فيها ١٠٠ أرنب: ٦٠ أرنبًا سريع الحركة و٤٠ بطيئة. تعرضت الجماعة للافتراس، فتبقى ٥٠ أرنبًا سريعًا و١٠ بطيئة (شكل ٦، ص٨٠).',
      cards: [{ h: 'اقرأ النتيجة', li: ['نسبة السريع بعد الافتراس = ٥٠ من ٦٠ = نحو ٨٣٪.', 'نسبة البطيء بعد الافتراس = ١٠ من ٦٠ = نحو ١٧٪.', 'يعني الصفة اللي ساعدت على البقاء زادت نسبتها في الجماعة.'] }, { h: 'الاستنتاج', p: ['كل ما زادت نسبة بقاء الأفراد الحاملة لصفة معينة، زادت فرصة انتقالها للأجيال التالية، ومع التكرار عبر الزمن بتصبح الصفة أكثر انتشارًا — وده اللي بيوضح إن الانتخاب الطبيعي عملية تراكمية (ص٨١).'] }],
      figs: [['science-2-1-06.jpg', 'شكل (٦): نسبة الأرانب السريعة والبطيئة قبل الافتراس وبعده']] },
    { key: 'artificial', n: 12, title: 'الانتخاب الصناعي والفرق', tag: 'ص٨١',
      lead: 'الانتخاب الصناعي عملية يقوم فيها الإنسان باختيار أفراد النباتات أو الحيوانات اللي عندها صفات مرغوبة، ثم يعمل على تزويجها أو إكثارها للحصول على نسل يحمل الصفات بدرجة أكبر (ص٨١).',
      cards: [{ h: 'أمثلة', li: ['اختيار النباتات اللي بتعطي ثمارًا أكبر.', 'اختيار ذكور الأبقار الأعلى إنتاجًا للحوم.', 'اختيار الدجاج الأكثر إنتاجًا للبيض.', 'اختيار الكلاب اللي تحمل صفات شكلية أو سلوكية معينة.'] }, { h: 'الفرق بين الطبيعي والصناعي', li: ['في الطبيعي: البيئة هي اللي بتختار، والتغير تدريجي عبر أزمنة طويلة، والمرتبط بالبقاء والتكيف.', 'في الصناعي: الإنسان هو اللي بيختار، وممكن يحدث في وقت أقصر نسبيًا، ومرتبط بحاجات الإنسان ومصالحه.'] }],
      figs: [['science-2-1-07.jpg', 'شكل (٧): تربية الأبقار الأعلى إنتاجًا للبن'], ['science-2-1-08.jpg', 'جدول المقارنة بين الانتخاب الطبيعي والصناعي (نشاط الطالب) — ص٨١']] },
    { key: 'tech', n: 13, title: 'تقنيات الانتخاب الصناعي', tag: 'ص٨٢',
      lead: 'الإنسان بيسعى للحفاظ على الصفات الوراثية المفيدة في النباتات والحيوانات، لأنها بتسهم في تحسين الإنتاج أو المحافظة على السلالات الجيدة أو دعم الأمن الغذائي. والوسائل بتنقسم لنوعين: تقنيات تقليدية زي تهجين السلالات الجيدة واختيار أفضل النباتات للزراعة، وتقنيات حديثة زي حفظ الأمشاج وزراعة الأنسجة (ص٨٢).',
      cards: [{ h: 'تطبيق: تكنولوجيا', p: ['زراعة الأنسجة بتسهم في إنتاج نباتات خالية من الأمراض وفي بعض التطبيقات العلاجية والبحثية، والبنوك الوراثية بتساعد في حفظ الأمشاج والخلايا والسلالات المهمة لدعم العلاج العلمي وحماية التنوع الحيوي (ص٨٢).'] }, { h: 'قضية للمناقشة', p: ['أثر الانتخاب الصناعي في تحسين السلالات وزيادة الإنتاج، واحتمالية إنه يقلل التنوع الوراثي (ص٨٢).'] }],
      figs: [] }
  ];

  function buildExplain(app) {
    var E = (window.EXPLAIN || {})['science:2:1'];
    if (!E) return null;
    var s = h('section', 'azp21-sec');
    var head = h('div', 'azp21-h');
    head.appendChild(h('div', 'k', ar(15)));
    head.appendChild(h('h2', null, 'نفس الدرس بكلام أبسط'));
    head.appendChild(h('div', 'tag', 'من data-explain-science.js'));
    s.appendChild(head);
    var card = h('div', 'azp21-card');
    var easy = E.easy || [];
    var shown = 0;
    function addParas(n) {
      for (var i = shown; i < Math.min(easy.length, shown + n); i++) card.appendChild(p(null, easy[i]));
      shown = Math.min(easy.length, shown + n);
    }
    addParas(5);
    if (easy.length > 5) {
      var more = h('button', 'azp21-done', 'شوف الباقي (' + ar(easy.length - 5) + ' فقرة)');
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
    var X = (window.EXAMPLES || {})['science:2:1'] || [];
    if (!X.length) return null;
    var s = h('section', 'azp21-sec');
    var head = h('div', 'azp21-h');
    head.appendChild(h('div', 'k', ar(16)));
    head.appendChild(h('h2', null, 'من الحياة'));
    head.appendChild(h('div', 'tag', 'أمثلة من يوم الطالبة'));
    s.appendChild(head);
    var card = h('div', 'azp21-card');
    var ul = h('ul');
    X.forEach(function (t) { ul.appendChild(h('li', null, t)); });
    card.appendChild(ul);
    s.appendChild(card);
    s.appendChild(doneBtn('life'));
    return s;
  }
  function buildLab(app) {
    var s = h('section', 'azp21-sec');
    var head = h('div', 'azp21-h');
    head.appendChild(h('div', 'k', ar(16)));
    head.appendChild(h('h2', null, 'التفاعل والخطوات'));
    head.appendChild(h('div', 'tag', 'ص٧٥–٨٣'));
    s.appendChild(head);
    s.appendChild(p('azp21-lead', 'المعمل والودجت شغالين هنا مباشرة: محاكاة الأرانب السريعة والبطيئة مع شدة الافتراس، وفراشات على جذوع فاتحة وداكنة، وانتخاب صناعي في اللبن والبيض والثمار.'));
    var labWrap = h('div', 'azp21-wbox');
    var wbar = h('div', 'azp21-wbar');
    wbar.appendChild(h('span', 'wt', 'المعمل والودجت'));
    wbar.appendChild(h('span', 'ws', 'معمل + ودجت'));
    labWrap.appendChild(wbar);
    var w = h('div', 'azp21-wbody');
    w.setAttribute('data-science-lab', 'lab-selection');
    labWrap.appendChild(w);
    var w2 = h('div', 'azp21-wbody2');
    w2.setAttribute('data-science-widget', 'widget-science-2-1');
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
    var fill = document.getElementById('azp21-fill'), num = document.getElementById('azp21-num');
    if (fill) fill.style.width = pct + '%';
    if (num) num.textContent = ar(pct) + '٪';
    var bs = document.querySelectorAll('[data-azp21-done]');
    for (var j = 0; j < bs.length; j++) {
      var k = bs[j].getAttribute('data-azp21-done');
      if (STATE.done[k]) { bs[j].className = 'azp21-done on'; bs[j].textContent = '✔ خلصته'; }
    }
  }
  function doneBtn(key) {
    var b = h('button', 'azp21-done', 'خلصت الجزء ده');
    b.type = 'button';
    b.setAttribute('data-azp21-done', key);
    b.addEventListener('click', function () {
      STATE.done[key] = 1; save(STATE); paintProg();
    });
    return b;
  }

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azp21-css')) {
      var st = document.createElement('style'); st.id = 'azp21-css'; st.textContent = CSS;
      document.head.appendChild(st);
    }
    STATE = load();
    root.innerHTML = '';
    var app = h('div', 'azp21');

    /* الغلاف */
    var hero = h('div', 'azp21-hero');
    var kick = h('div', 'azp21-kick');
    kick.appendChild(h('span', 'dot'));
    kick.appendChild(h('span', null, 'الوحدة الثالثة — تنوع الصفات في الكائنات الحية'));
    kick.appendChild(h('span', null, '·'));
    kick.appendChild(h('span', null, 'الدرس الثاني'));
    hero.appendChild(kick);
    var h1 = h('h1');
    h1.appendChild(document.createTextNode('الانتخاب '));
    h1.appendChild(h('em', null, 'الطبيعي والصناعي'));
    hero.appendChild(h1);
    hero.appendChild(p('sub', 'من حجم الجماعة الحيوية وعوامله، لمنحنى النمو والسعة التحملية، للانتخاب الطبيعي اللي بتعمله البيئة والانتخاب الصناعي اللي بيعمله الإنسان.'));
    var meta = h('div', 'azp21-meta');
    ['الكتاب ص٧٥–٨٣', 'الجماعة الحيوية', 'السعة التحملية', 'الانتخاب الطبيعي', 'الانتخاب الصناعي'].forEach(function (t) { meta.appendChild(h('span', null, t)); });
    hero.appendChild(meta);
    var goals = h('div', 'azp21-goals');
[
      ['١', 'يفسر تأثير العوامل البيئية والوراثية على نمو الجماعات الحيوية.'],
      ['٢', 'يستخدم تمثيلات رياضية بسيطة لتفسير زيادة أو نقص صفات معينة داخل الجماعة.'],
      ['٣', 'يوضح كيف يؤدي الانتخاب الطبيعي إلى زيادة فرص انتقال الجينات للصفات النافعة.'],
      ['٤', 'يقارن بين الانتخاب الطبيعي والصناعي.'],
      ['٥', 'يقارن بين التقنيات التقليدية والحديثة للحفاظ على الصفات الوراثية المرغوبة.']
    ].forEach(function (g) {
      var d = h('div', 'azp21-goal');
      d.appendChild(h('b', null, g[0]));
      d.appendChild(h('span', null, g[1]));
      goals.appendChild(d);
    });
    hero.appendChild(goals);
    app.appendChild(hero);

    /* شريط التقدّم */
    var prog = h('div', 'azp21-prog');
    prog.appendChild(h('span', null, 'خطواتك'));
    var bar = h('div', 'bar'); var fill = h('i'); fill.id = 'azp21-fill'; bar.appendChild(fill);
    prog.appendChild(bar);
    var num = h('span', 'num', '٠٪'); num.id = 'azp21-num';
    prog.appendChild(num);
    app.appendChild(prog);

    /* الأجزاء */
    SECS.forEach(function (S) {
      var sec = h('section', 'azp21-sec');
      var head = h('div', 'azp21-h');
      head.appendChild(h('div', 'k', ar(S.n)));
      head.appendChild(h('h2', null, S.title));
      head.appendChild(h('div', 'tag', S.tag));
      sec.appendChild(head);
      sec.appendChild(p('azp21-lead', S.lead));
      (S.cards || []).forEach(function (c) {
        var card = h('div', 'azp21-card');
        if (c.h) card.appendChild(h('h3', null, c.h));
        if (c.p) c.p.forEach(function (t) { card.appendChild(p(null, t)); });
        if (c.li) { var ul = h('ul'); c.li.forEach(function (t) { ul.appendChild(h('li', null, t)); }); card.appendChild(ul); }
        sec.appendChild(card);
      });
      (S.figs || []).forEach(function (f) {
        var fig = h('figure', 'azp21-fig');
        var img = document.createElement('img');
        img.src = FIG + f[0]; img.alt = f[1]; img.loading = 'lazy';
        fig.appendChild(img);
        var capTxt = String(f[1]).replace(/^شكل\s*\([٠-٩0-9]+\)\s*:\s*/, '');
        fig.appendChild(h('figcaption', null, capTxt + ' — الكتاب ' + S.tag));
        sec.appendChild(fig);
      });
      sec.setAttribute('data-azp21-sec', S.key);
      sec.appendChild(doneBtn(S.key));
      app.appendChild(sec);
    });

    var ex = buildExplain(app); if (ex) app.appendChild(ex);
    var lf = buildLife(app); if (lf) app.appendChild(lf);
    var lb = buildLab(app); if (lb) app.appendChild(lb);

    /* أزرار: أسئلة الدرس + المعمل */
    var acts = h('div', 'azp21-acts');
    var qb = h('button', 'azp21-btn', 'أسئلة الدرس في البنك');
    qb.type = 'button';
    qb.addEventListener('click', function () {
      try {
        if (window.APP && typeof window.APP.startSession === 'function') { window.APP.startSession('science', 'practice'); return; }
      } catch (e) { }
      try { window.location.hash = 'practice:science'; } catch (e2) { }
    });
    acts.appendChild(qb);
    var lb2 = h('button', 'azp21-btn ghost', 'روح للمعمل');
    lb2.type = 'button';
    lb2.addEventListener('click', function () {
      var el = document.getElementById('azp21-lab-anchor');
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    acts.appendChild(lb2);
    app.appendChild(acts);
    app.appendChild(p('azp21-src', 'المصدر: كتاب العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي — الترم الأول 2026/2027 — وزارة التربية والتعليم، ص٧٥–٨٣. صفحة الكتاب = صفحة PDF − ٧.'));

    /* عزل المعادلات في نص الصفحة، وفي المعمل/الودجت بعد التركيب (وبعد أي تحديث) */
    try { isoMath(app); } catch (eI) { }
    root.appendChild(app);

    /* المعمل والودجت يتركّبوا بعد ما العناصر تبقى في الصفحة */
    var anchor = document.createElement('div');
    anchor.id = 'azp21-lab-anchor';
    app.insertBefore(anchor, acts);
    try {
      ['lab-selection'].forEach(function (lid) {
        var L2 = NS.labs && NS.labs[lid];
        if (!L2) return;
        var nodes = document.querySelectorAll('[data-science-lab="' + lid + '"]');
        for (var i = 0; i < nodes.length; i++) { try { L2.mount(nodes[i]); } catch (e) { } }
      });
      var wg = NS.widgets['widget-science-2-1'];
      if (wg) {
        var wn = document.querySelectorAll('[data-science-widget="widget-science-2-1"]');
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
            var k = ents[i].target.getAttribute('data-azp21-sec');
            if (k && STATE.pos !== k) { STATE.pos = k; save(STATE); }
          }
        }, { rootMargin: '-30% 0px -60% 0px' });
        var all = document.querySelectorAll('[data-azp21-sec]');
        for (var m = 0; m < all.length; m++) io.observe(all[m]);
      }
    } catch (e4) { }
    if (STATE.pos) {
      var back = document.querySelector('[data-azp21-sec="' + STATE.pos + '"]');
      if (back && back.scrollIntoView) {
        try { back.scrollIntoView({ behavior: 'auto', block: 'start' }); } catch (e5) { }
      }
    }
  }

  NS.widgets[ID] = { id: ID, title: 'الدرس الثاني — الانتخاب الطبيعي والصناعي', mount: mount };
  NS.labs['lesson-u3-l1'] = NS.widgets[ID];
  NS.lessons = NS.lessons || {};
  NS.lessons['science:2:1'] = { widget: ID, title: 'الانتخاب الطبيعي والصناعي', pages: 'ص٧٥–٨٣' };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
