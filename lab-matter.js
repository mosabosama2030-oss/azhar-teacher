/* =====================================================================
   معمل العلوم التفاعلي — وحدة التفاعلات الكيميائية
   ملف مستقل: لا يعتمد على أي مكتبة خارجية، ولا يلمس ملفات المحرك.
   الاستخدام عند الدمج:
     <script src="lab-matter.js"></script>
     <div data-science-lab="lab-matter"></div>
   أو بالنداء المباشر:  AzharScience.mount(el, 'lab-matter')
   المصدر: كتاب العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي — الترم الأول 2026/2027
   كل تفاعل وكل معادلة هنا من نص الكتاب، ومعه رقم الصفحة المطبوعة.
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });

  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  /* ---------------------------- بيانات التفاعلات ---------------------------- */
  /* type: نوع التفاعل كما في الكتاب (ص٣ شكل ١ وأنواعه) */
  var REACTIONS = [
    { id: 'mg-o2', a: 'ماغنسيوم', b: 'أكسجين',
      eq: '2Mg + O₂ → 2MgO', type: 'اتحاد مباشر', page: 'ص٤', anim: 'white-flame',
      obs: 'يشتعل شريط الماغنسيوم بلهب أبيض ساطع، ويتكون مسحوق أبيض هو أكسيد الماغنسيوم.',
      why: 'الماغنسيوم فلز نشط يتحد مباشرة مع أكسجين الهواء. اتحدت مادتان (ماغنسيوم + أكسجين) لتكوين مركب واحد جديد، فالتفاعل من نوع الاتحاد المباشر.' },

    { id: 'fe-o2', a: 'حديد', b: 'أكسجين',
      eq: '3Fe + 2O₂ → Fe₃O₄', type: 'اتحاد مباشر', page: 'ص٤', anim: 'sparks',
      obs: 'يحترق الصوف الفولاذي بشرر متطاير، ويتكون أكسيد الحديد المغناطيسي الأسود.',
      why: 'الحديد يتحد مع الأكسجين مباشرة عند تسخينه. لاحظ أن الحديد احتاج تسخينًا بينما اشتعل الماغنسيوم وحده، وهذا يدل على أن الماغنسيوم أكثر نشاطًا من الحديد.' },

    { id: 'cu-o2', a: 'نحاس', b: 'أكسجين',
      eq: '2Cu + O₂ → 2CuO', type: 'اتحاد مباشر', page: 'ص٤', anim: 'black-layer',
      obs: 'لا يحترق النحاس بلهب مرئي، لكن تتكون على سطحه طبقة سوداء من أكسيد النحاس.',
      why: 'النحاس أقل نشاطًا من الحديد والماغنسيوم، لذلك لا يشتعل بلهب مرئي، ويكتفي سطحه بالاتحاد مع الأكسجين مكونًا طبقة سوداء. هذا هو ترتيب النشاط: ماغنسيوم > حديد > نحاس.' },

    { id: 'hgo', a: 'أكسيد الزئبق', b: 'حرارة',
      eq: '2HgO → 2Hg + O₂', type: 'انحلال حراري', page: 'ص٤', anim: 'red-to-silver',
      obs: 'أكسيد الزئبق الأحمر يتفكك بالتسخين إلى زئبق فضي سائل وغاز أكسجين.',
      why: 'مركب واحد تتفكك روابطه بالطاقة الحرارية إلى مادتين أبسط، فالتفاعل انحلال حراري وليس اتحادًا. عكسه هو اتحاد الزئبق مع الأكسجين.' },

    { id: 'caco3', a: 'كربونات الكالسيوم', b: 'حرارة',
      eq: 'CaCO₃ → CaO + CO₂', type: 'انحلال حراري', page: 'ص٥', anim: 'gas-heat',
      obs: 'كربونات الكالسيوم (الحجر الجيري) تتفكك بالتسخين إلى أكسيد كالسيوم وغاز ثاني أكسيد الكربون.',
      why: 'الطاقة الحرارية كسرت روابط المركب الواحد فأنتجت مادتين مختلفتين. لهذا نصنّفه انحلالًا حراريًا، وهو ما يحدث في أفران الجير.' },

    { id: 'mg-hcl', a: 'ماغنسيوم', b: 'حمض الهيدروكلوريك المخفف',
      eq: 'Mg + 2HCl → MgCl₂ + H₂', type: 'إحلال بسيط', page: 'ص٥', anim: 'bubbles',
      obs: 'يتصاعد غاز الهيدروجين في صورة فقاعات، ويبقى محلول كلوريد الماغنسيوم.',
      why: 'الماغنسيوم عنصر حل محل هيدروجين الحمض في مركبه. لأن الماغنسيوم أعلى من الهيدروجين في متسلسلة النشاط الكيميائي، فهو قادر على إزاحته.' },

    { id: 'na-h2o', a: 'صوديوم', b: 'ماء',
      eq: '2Na + 2H₂O → 2NaOH + H₂', type: 'إحلال بسيط', page: 'ص٧', anim: 'none', unsafe: true,
      obs: 'الصوديوم يحل محل هيدروجين الماء ويتصاعد الهيدروجين، ويتكون هيدروكسيد الصوديوم.',
      why: 'الصوديوم في قمة متسلسلة النشاط، فيحل محل هيدروجين الماء. الكتاب يعرض هذا التفاعل كرسم توضيحي فقط: الصوديوم يحترق ويشتعل مع الماء، ولا يُنفَّذ في معمل المدرسة. لذلك لا نعرض له محاكاة، بل نعرض المعادلة والسبب.' },

    { id: 'zn-cuso4', a: 'خارصين', b: 'كبريتات النحاس',
      eq: 'Zn + CuSO₄ → ZnSO₄ + Cu', type: 'إحلال بسيط', page: 'ص٨', anim: 'blue-fade',
      obs: 'يبهت اللون الأزرق لمحلول كبريتات النحاس، ويترسب نحاس بني محمر على الخارصين.',
      why: 'الخارصين أعلى من النحاس في متسلسلة النشاط، فيحل محله في مركبه. وفي الوقت نفسه هذا التفاعل نفسه يُقرأ قراءة أكسدة واختزال: الخارصين يفقد إلكترونين فيتأكسد ويعمل عاملًا مختزلًا، وأيون النحاس يكتسبهما فيُختزل (ص١٢).' },

    { id: 'naoh-hcl', a: 'هيدروكسيد الصوديوم', b: 'حمض الهيدروكلوريك',
      eq: 'NaOH + HCl → NaCl + H₂O', type: 'إحلال مزدوج (تعادل)', page: 'ص١٠', anim: 'indicator',
      obs: 'يتغير لون دليل اليونيفرسال إلى الأخضر عند نقطة التعادل، ويتكون ملح الطعام والماء.',
      why: 'مركبان أيونيان تبادلا الأنيونات والكاتيونات مواضعهما: الصوديوم أخذ الكلور، والهيدروجين أخذ الهيدروكسيد فتكون الماء. هذا التفاعل بين حمض وقاعدة يسمى تعادلًا.' },

    { id: 'hcl-na2co3', a: 'حمض الهيدروكلوريك', b: 'كربونات الصوديوم',
      eq: '2HCl + Na₂CO₃ → 2NaCl + H₂O + CO₂', type: 'إحلال مزدوج', page: 'ص١٠', anim: 'bubbles',
      obs: 'يتصاعد غاز ثاني أكسيد الكربون بفقاعات قوية، ويتكون ملح الطعام والماء.',
      why: 'تبادل أيوني بين مركبين، لكن الناتج هنا غاز يتصاعد مع الماء والملح. تصاعد الغاز دليل ملاحظ على حدوث التفاعل.' },

    { id: 'agno3-nacl', a: 'نترات الفضة', b: 'كلوريد الصوديوم',
      eq: 'AgNO₃ + NaCl → NaNO₃ + AgCl ↓', type: 'إحلال مزدوج (ترسيب)', page: 'ص١١', anim: 'precipitate',
      obs: 'يتكون راسب أبيض من كلوريد الفضة، ويتحول إلى اللون البنفسجي عند تعرضه للضوء.',
      why: 'الفضة أخذت الكلور فكونت كلوريد الفضة، وهو مركب غير ذائب في الماء فيظهر راسبًا. الترسيب هو الحالة التي يخرج فيها الناتج من المحلول صلبًا.' },

    { id: 'c-o2', a: 'كربون', b: 'أكسجين',
      eq: 'C + O₂ → CO₂', type: 'احتراق تام', page: 'ص١٨', anim: 'ember',
      obs: 'يحترق الكربون في وفرة من الأكسجين فينتج ثاني أكسيد الكربون وطاقة.',
      why: 'احتراق الكربون في وفرة من الأكسجين احتراق تام: كل ذرة كربون وجدت ما يكفيها من الأكسجين، فلم يتبقَّ أول أكسيد كربون ولا سخام.' },

    { id: 'ch4-full', a: 'ميثان', b: 'أكسجين وفير',
      eq: 'CH₄ + 2O₂ → CO₂ + 2H₂O + طاقة', type: 'احتراق تام', page: 'ص١٩', anim: 'blue-flame',
      obs: 'لهب أزرق نظيف، وينتج بخار ماء وثاني أكسيد كربون وطاقة.',
      why: 'الميثان هيدروكربون: هيدروجين وكربون. مع وفرة الأكسجين يحترق احتراقًا تامًا فلا ينتج سوى الماء وثاني أكسيد الكربون، وهو أنظف صور الاحتراق.' },

    { id: 'ch4-co', a: 'ميثان', b: 'أكسجين ناقص',
      eq: '2CH₄ + 3O₂ → 2CO + 4H₂O', type: 'احتراق غير تام', page: 'ص١٩', anim: 'orange-flame',
      obs: 'لهب أصفر برتقالي، وينتج أول أكسيد الكربون وهو غاز سام.',
      why: 'الأكسجين لم يكفِ لتحويل كل الكربون إلى ثاني أكسيد كربون، فتوقف التفاعل عند أول أكسيد الكربون. هذا هو سبب التهوية السيئة في المواقد: الغاز السام عديم اللون والرائحة.' },

    { id: 'ch4-soot', a: 'ميثان', b: 'أكسجين ناقص جدًا',
      eq: 'CH₄ + O₂ → C + 2H₂O', type: 'احتراق غير تام', page: 'ص١٩', anim: 'soot',
      obs: 'لهب أصفر مدخّن، ويتكون سخام أسود على السطح البارد.',
      why: 'نقص الأكسجين الشديد لا يسمح بأكسدة الكربون أصلًا، فيخرج الكربون حرًّا في صورة سخام. هذا هو السواد الذي يعلو الأواني فوق الموقد سيئ الضبط.' }
  ];

  /* الحالات التي لا يحدث فيها تفاعل، والسبب من الكتاب */
  var NO_REACTION = [
    { a: 'نحاس', b: 'حمض الهيدروكلوريك المخفف',
      why: 'النحاس يقع بعد الهيدروجين في متسلسلة النشاط الكيميائي، والفلزات التي تلي الهيدروجين لا تتفاعل مع الأحماض المخففة ولا مع الماء.', page: 'ص٦–٨' },
    { a: 'فضة', b: 'حمض الهيدروكلوريك المخفف',
      why: 'الفضة بعد الهيدروجين في متسلسلة النشاط، فلا تزحزح هيدروجين الحمض المخفف.', page: 'ص٦' },
    { a: 'ذهب', b: 'حمض الهيدروكلوريك المخفف',
      why: 'الذهب من أقل الفلزات نشاطًا ويقع في آخر المتسلسلة بعد الهيدروجين، فلا يتفاعل مع الأحماض المخففة. ولهذا يُستخدم في الحلي: لا يصدأ ولا يتأثر.', page: 'ص٦' },
    { a: 'نحاس', b: 'أكسجين بارد',
      why: 'النحاس لا يحترق بلهب مرئي؛ يلزمه تسخين لتتكون طبقة الأكسيد السوداء على السطح فقط، فالتفاعل يحتاج طاقة بدء.', page: 'ص٤' }
  ];

  /* المواد المتاحة في القائمتين — كلها مواد وردت في الكتاب */
  var MATERIALS = [
    'ماغنسيوم', 'حديد', 'نحاس', 'خارصين', 'صوديوم', 'فضة', 'ذهب', 'كربون',
    'ميثان', 'أكسجين', 'أكسجين وفير', 'أكسجين ناقص', 'أكسجين ناقص جدًا', 'أكسجين بارد',
    'حرارة', 'ماء', 'حمض الهيدروكلوريك', 'حمض الهيدروكلوريك المخفف',
    'هيدروكسيد الصوديوم', 'كربونات الصوديوم', 'كلوريد الصوديوم', 'كبريتات النحاس',
    'نترات الفضة', 'أكسيد الزئبق', 'كربونات الكالسيوم'
  ];

  /* العناصر التي تظهر في مقرر الترم الأول فقط */
  var ELEMENTS = [
    { sym: 'K', ar: 'بوتاسيوم', use: 'في متسلسلة النشاط الكيميائي، وهو من أكثر الفلزات نشاطًا.', page: 'ص٦' },
    { sym: 'Na', ar: 'صوديوم', use: 'يحل محل هيدروجين الماء ويتصاعد الهيدروجين (2Na + 2H₂O).', page: 'ص٧' },
    { sym: 'Li', ar: 'ليثيوم', use: 'في متسلسلة النشاط الكيميائي.', page: 'ص٦' },
    { sym: 'Ba', ar: 'باريوم', use: 'في متسلسلة النشاط الكيميائي.', page: 'ص٦' },
    { sym: 'Ca', ar: 'كالسيوم', use: 'كربونات الكالسيوم تنحل بالحرارة إلى أكسيد كالسيوم وثاني أكسيد كربون.', page: 'ص٥' },
    { sym: 'Mg', ar: 'ماغنسيوم', use: 'يشتعل بلهب أبيض ساطع، ويحل محل هيدروجين الحمض.', page: 'ص٤–٥' },
    { sym: 'Al', ar: 'ألومنيوم', use: 'أنشط من الفضة، فيحل محلها في تنظيف الأدوات الفضية.', page: 'درس الاحتراق والتلوث' },
    { sym: 'Zn', ar: 'خارصين', use: 'يحل محل النحاس في محلول كبريتات النحاس، ويتأكسد فيعمل عاملًا مختزلًا.', page: 'ص٨، ص١٢' },
    { sym: 'Fe', ar: 'حديد', use: 'يحترق في الأكسجين مكونًا أكسيد الحديد المغناطيسي.', page: 'ص٤' },
    { sym: 'Sn', ar: 'قصدير', use: 'في متسلسلة النشاط الكيميائي.', page: 'ص٦' },
    { sym: 'Pb', ar: 'رصاص', use: 'من العناصر المعدنية الثقيلة السامة في دخان التبغ.', page: 'ص٢٧' },
    { sym: 'H', ar: 'هيدروجين', use: 'يتصاعد عند إحلال فلز محل هيدروجين الحمض أو الماء.', page: 'ص٥–٧' },
    { sym: 'Cu', ar: 'نحاس', use: 'يتكون على سطحه أكسيد نحاس أسود، ويحل الخارصين محله في محلوله.', page: 'ص٤، ص٨' },
    { sym: 'Hg', ar: 'زئبق', use: 'أكسيد الزئبق الأحمر ينحل بالتسخين إلى زئبق وأكسجين.', page: 'ص٥' },
    { sym: 'Ag', ar: 'فضة', use: 'يترسب كلوريد الفضة الأبيض، وتتكون عليها طبقة سوداء من كبريتيد الفضة.', page: 'ص١١' },
    { sym: 'Pt', ar: 'بلاتين', use: 'في متسلسلة النشاط الكيميائي.', page: 'ص٦' },
    { sym: 'Au', ar: 'ذهب', use: 'بعد الهيدروجين في المتسلسلة، فلا يتفاعل مع الأحماض المخففة.', page: 'ص٦' },
    { sym: 'O', ar: 'أكسجين', use: 'غاز يدخل في تفاعلات الاتحاد والاحتراق.', page: 'ص٣–٤' },
    { sym: 'C', ar: 'كربون', use: 'يحترق إلى ثاني أكسيد كربون، ونقص الأكسجين يعطي سخامًا.', page: 'ص١٨–١٩' },
    { sym: 'Cl', ar: 'كلور', use: 'في حمض الهيدروكلوريك وكلوريد الصوديوم.', page: 'ص٥، ص١١' },
    { sym: 'S', ar: 'كبريت', use: 'يكوّن كبريتيد الفضة الأسود على الأدوات الفضية.', page: 'درس الاحتراق والتلوث' }
  ];

  /* ------------------------------- الأنماط -------------------------------- */
  var CSS = [
    '.azs-matter{--em:#0c3a2d;--em2:#15523f;--em3:#1d6b52;--gold:#c8a53c;--gold2:#efdca6;',
    '--cream:#f7f4ec;--paper:#fff;--ink:#12211b;--muted:#6c7c74;--line:#e6e1d3;--danger:#b4452f;--ok:#2f7d5d;',
    'font-family:"Segoe UI",Tahoma,"Cairo","Noto Naskh Arabic",sans-serif;color:var(--ink);direction:rtl;text-align:right;}',
    '.azs-matter *{box-sizing:border-box;}',
    '.azs-card{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:18px;margin:0 0 16px;}',
    '.azs-h{font-size:20px;font-weight:800;margin:0 0 4px;color:var(--em);}',
    '.azs-sub{font-size:13px;color:var(--muted);margin:0 0 14px;line-height:1.7;}',
    '.azs-row{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;}',
    '.azs-field{flex:1 1 190px;min-width:150px;}',
    '.azs-field label{display:block;font-size:12px;font-weight:700;color:var(--em3);margin:0 0 6px;}',
    '.azs-matter select,.azs-matter button{font-family:inherit;}',
    '.azs-matter select{width:100%;padding:11px 12px;border:1px solid var(--line);border-radius:12px;background:var(--cream);',
    'font-size:14px;color:var(--ink);}',
    '.azs-btn{padding:11px 20px;border:0;border-radius:12px;background:var(--em);color:#fff;font-size:14px;font-weight:700;',
    'cursor:pointer;transition:.15s;}',
    '.azs-btn:hover{background:var(--em3);}',
    '.azs-btn.ghost{background:transparent;border:1px solid var(--line);color:var(--em);}',
    '.azs-stage{margin-top:14px;background:linear-gradient(180deg,#0b2f25,#0c3a2d);border-radius:16px;overflow:hidden;',
    'position:relative;min-height:170px;display:flex;align-items:center;justify-content:center;}',
    '.azs-stage canvas{display:block;width:100%;height:170px;}',
    '.azs-cap{position:absolute;bottom:8px;right:12px;left:12px;font-size:12px;color:#cfe6dc;text-align:center;}',
    '.azs-type{display:inline-block;padding:5px 12px;border-radius:999px;background:var(--gold2);color:#5a4408;',
    'font-size:12px;font-weight:800;}',
    '.azs-eq{direction:ltr;font-family:"Segoe UI",Tahoma,sans-serif;font-size:19px;font-weight:800;color:var(--em);',
    'background:var(--cream);border:1px dashed var(--line);border-radius:12px;padding:12px;margin:10px 0;text-align:center;',
    'letter-spacing:.4px;}',
    '.azs-line{font-size:14px;line-height:1.9;margin:6px 0;}',
    '.azs-line b{color:var(--em3);}',
    '.azs-page{font-size:11px;color:var(--muted);}',
    '.azs-nr{background:#fdf3ef;border:1px solid #f0d6cb;border-radius:14px;padding:14px;}',
    '.azs-nr .azs-h{color:var(--danger);font-size:17px;}',
    '.azs-q{font-size:15px;font-weight:700;margin:0 0 10px;}',
    '.azs-opt{display:block;width:100%;text-align:right;padding:10px 14px;margin:0 0 8px;border:1px solid var(--line);',
    'border-radius:12px;background:var(--cream);font-size:14px;cursor:pointer;font-family:inherit;color:var(--ink);}',
    '.azs-opt:hover{border-color:var(--em3);}',
    '.azs-opt.ok{background:#e8f4ee;border-color:var(--ok);color:#1d5a41;font-weight:700;}',
    '.azs-opt.bad{background:#fbeae5;border-color:var(--danger);color:#8f3323;}',
    '.azs-fb{font-size:13px;line-height:1.8;margin:8px 0 0;display:none;}',
    '.azs-fb.show{display:block;}',
    '.azs-pt{display:grid;grid-template-columns:repeat(auto-fill,minmax(58px,1fr));gap:7px;margin:0 0 14px;}',
    '.azs-el{border:1px solid var(--line);border-radius:12px;background:var(--cream);padding:8px 4px;text-align:center;',
    'cursor:pointer;font-family:inherit;}',
    '.azs-el:hover{border-color:var(--gold);background:#fdf8e9;}',
    '.azs-el.on{background:var(--em);border-color:var(--em);}',
    '.azs-el.on .azs-sym,.azs-el.on .azs-ar{color:#fff;}',
    '.azs-sym{display:block;font-size:16px;font-weight:800;color:var(--em);direction:ltr;}',
    '.azs-ar{display:block;font-size:10px;color:var(--muted);margin-top:2px;}',
    '.azs-eldet{background:var(--cream);border-radius:14px;padding:12px 14px;font-size:13px;line-height:1.8;min-height:56px;}',
    '.azs-tag{display:inline-block;font-size:11px;color:var(--em3);background:#eef4f0;border-radius:999px;padding:2px 9px;margin:0 0 0 6px;}'
  ].join('');

  /* ------------------------------ محرك الرسم ------------------------------ */
  function Stage() {
    var wrap = h('div', 'azs-stage');
    var cv = document.createElement('canvas');
    var cap = h('div', 'azs-cap', 'اختر مادتين ثم اضغط «شغّل التفاعل».');
    wrap.appendChild(cv);
    wrap.appendChild(cap);
    var ctx = cv.getContext('2d');
    var parts = [], mode = 'none', t0 = 0, raf = null, W = 0, H = 0;

    function fit() {
      var r = cv.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      W = Math.max(200, r.width); H = 170;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    var PALETTE = {
      'white-flame': ['#ffffff', '#fff6c9', '#ffe98a'],
      'sparks': ['#ffd166', '#ff9f43', '#fff3cd'],
      'black-layer': ['#2b2b2b', '#4a4a4a', '#111111'],
      'red-to-silver': ['#c0392b', '#d9d9d9', '#8e8e8e'],
      'gas-heat': ['#f2f2f2', '#ffb347', '#cfcfcf'],
      'bubbles': ['#9fe6c8', '#d9fff0', '#5fc9a0'],
      'blue-fade': ['#1e6fd9', '#8fbdf0', '#a0522d'],
      'indicator': ['#2f7d5d', '#8bd3b4', '#c8e6d6'],
      'precipitate': ['#ffffff', '#e8e8e8', '#c9c9c9'],
      'ember': ['#ff6b35', '#ffb703', '#ffd166'],
      'blue-flame': ['#4aa8ff', '#9fd0ff', '#2b6cb0'],
      'orange-flame': ['#ff9f43', '#ffd166', '#ff6b35'],
      'soot': ['#1a1a1a', '#333333', '#555555']
    };

    function start(kind) {
      mode = kind; t0 = performance.now(); parts = [];
      fit();
      if (kind === 'none') { stop(); drawStatic(); return; }
      var pal = PALETTE[kind] || PALETTE['bubbles'];
      var n = kind === 'precipitate' ? 60 : 46;
      for (var i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * W, y: Math.random() * H,
          r: 1.5 + Math.random() * 4,
          vx: (Math.random() - 0.5) * (kind === 'sparks' ? 2.4 : 0.7),
          vy: -0.4 - Math.random() * (kind === 'bubbles' ? 2.2 : 1.1),
          c: pal[i % pal.length], a: 0.35 + Math.random() * 0.6,
          life: 0.4 + Math.random()
        });
      }
      if (raf) cancelAnimationFrame(raf);
      loop();
    }

    function drawStatic() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.font = '600 15px "Segoe UI",Tahoma,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('لا محاكاة لهذا التفاعل — الكتاب يعرضه للتوضيح فقط', W / 2, H / 2);
    }

    function loop() {
      raf = requestAnimationFrame(loop);
      var el = (performance.now() - t0) / 1000;
      ctx.clearRect(0, 0, W, H);

      /* خلفية: دورق / كأس */
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W * 0.28, 26);
      ctx.lineTo(W * 0.28, H - 26);
      ctx.lineTo(W * 0.72, H - 26);
      ctx.lineTo(W * 0.72, 26);
      ctx.stroke();
      ctx.restore();

      /* سائل */
      if (mode === 'blue-fade') {
        var k = Math.min(1, el / 3.2);
        ctx.fillStyle = 'rgba(' + Math.round(30 + 150 * k) + ',' + Math.round(111 + 60 * k) + ',' + Math.round(217 - 60 * k) + ',.55)';
        ctx.fillRect(W * 0.28, H * 0.45, W * 0.44, H * 0.45);
      } else if (mode === 'indicator') {
        var g = Math.min(1, el / 2.5);
        ctx.fillStyle = 'rgba(200,165,60,' + (0.5 - 0.4 * g) + ')';
        ctx.fillRect(W * 0.28, H * 0.45, W * 0.44, H * 0.45);
        ctx.fillStyle = 'rgba(47,125,93,' + (0.15 + 0.45 * g) + ')';
        ctx.fillRect(W * 0.28, H * 0.45, W * 0.44, H * 0.45);
      } else if (mode === 'precipitate') {
        ctx.fillStyle = 'rgba(255,255,255,.10)';
        ctx.fillRect(W * 0.28, H * 0.45, W * 0.44, H * 0.45);
        var hgt = Math.min(H * 0.18, el * 12);
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        ctx.fillRect(W * 0.28, H - 26 - hgt, W * 0.44, hgt);
      }

      /* جزيئات */
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.y < -10) { p.y = H + 6; p.x = W * 0.28 + Math.random() * W * 0.44; }
        if (p.y > H + 10) p.y = -6;
        if (p.x < W * 0.26) p.vx = Math.abs(p.vx);
        if (p.x > W * 0.74) p.vx = -Math.abs(p.vx);
        ctx.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(el * 3 + p.life * 6));
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      /* لهب */
      if (mode === 'white-flame' || mode === 'blue-flame' || mode === 'orange-flame' || mode === 'ember') {
        var pal = PALETTE[mode];
        var baseY = H - 48, cx = W / 2;
        var gl = ctx.createRadialGradient(cx, baseY - 26, 4, cx, baseY - 26, 78);
        gl.addColorStop(0, pal[0]);
        gl.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.30;
        ctx.fillStyle = gl;
        ctx.beginPath();
        ctx.arc(cx, baseY - 26, 78, 0, 6.2832);
        ctx.fill();
        for (var f = 0; f < 3; f++) {
          var fw = (36 - f * 9) * (1 + Math.sin(el * 7 + f * 1.7) * 0.07);
          var fh = (66 - f * 17) * (1 + Math.sin(el * 5 + f) * 0.09);
          ctx.globalAlpha = 0.85 - f * 0.2;
          ctx.fillStyle = pal[f % pal.length];
          ctx.beginPath();
          ctx.moveTo(cx, baseY - fh);
          ctx.quadraticCurveTo(cx + fw, baseY - fh * 0.42, cx + fw * 0.55, baseY - 6);
          ctx.quadraticCurveTo(cx, baseY + 6, cx - fw * 0.55, baseY - 6);
          ctx.quadraticCurveTo(cx - fw, baseY - fh * 0.42, cx, baseY - fh);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      if (mode === 'soot') {
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        for (var s = 0; s < 8; s++) {
          var sy = (el * 40 + s * 24) % H;
          ctx.beginPath();
          ctx.arc(W * 0.5 + Math.sin(el + s) * 30, H - sy, 5 + s % 3, 0, 6.2832);
          ctx.fill();
        }
      }
    }

    function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }

    return {
      el: wrap, start: start, stop: stop, cap: cap,
      setCap: function (t) { cap.textContent = t; },
      resize: fit
    };
  }

  /* -------------------------------- الوحدة -------------------------------- */
  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azs-matter-css')) {
      var st = document.createElement('style');
      st.id = 'azs-matter-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    root.innerHTML = '';
    var box = h('div', 'azs-matter');

    /* العنوان */
    var head = h('div', 'azs-card');
    head.appendChild(h('div', 'azs-h', 'معمل التفاعلات الكيميائية'));
    head.appendChild(h('p', 'azs-sub', 'اختر مادتين من مواد الكتاب، وشاهد ما يحدث: المعادلة الموزونة، ونوع التفاعل، وتفسيرًا لما جرى. كل تفاعل هنا مأخوذ من كتاب العلوم — الصف الثالث الإعدادي، الترم الأول، ومعه رقم الصفحة.'));

    /* القائمتان */
    var row = h('div', 'azs-row');
    var f1 = h('div', 'azs-field');
    f1.appendChild(h('label', null, 'المادة الأولى'));
    var s1 = document.createElement('select');
    f1.appendChild(s1);
    var f2 = h('div', 'azs-field');
    f2.appendChild(h('label', null, 'المادة الثانية'));
    var s2 = document.createElement('select');
    f2.appendChild(s2);
    MATERIALS.forEach(function (m) {
      var o1 = document.createElement('option'); o1.value = m; o1.textContent = m; s1.appendChild(o1);
      var o2 = document.createElement('option'); o2.value = m; o2.textContent = m; s2.appendChild(o2);
    });
    s1.value = 'ماغنسيوم'; s2.value = 'أكسجين';

    var go = h('button', 'azs-btn', 'شغّل التفاعل');
    var clr = h('button', 'azs-btn ghost', 'إعادة');
    row.appendChild(f1); row.appendChild(f2); row.appendChild(go); row.appendChild(clr);
    head.appendChild(row);

    var stage = Stage();
    head.appendChild(stage.el);
    box.appendChild(head);

    /* النتيجة */
    var out = h('div', 'azs-card');
    box.appendChild(out);

    /* التمرين */
    var ex = h('div', 'azs-card');
    box.appendChild(ex);

    /* الجدول الدوري */
    var ptc = h('div', 'azs-card');
    ptc.appendChild(h('div', 'azs-h', 'الجدول الدوري المصغّر'));
    ptc.appendChild(h('p', 'azs-sub', 'العناصر التي تظهر في مقرر الترم الأول فقط. اضغط على أي عنصر لتعرف اسمه ورمزه وأين يظهر في كتابك.'));
    var grid = h('div', 'azs-pt');
    var det = h('div', 'azs-eldet', 'اضغط على عنصر.');
    ELEMENTS.forEach(function (el) {
      var b = h('button', 'azs-el');
      b.appendChild(h('span', 'azs-sym', el.sym));
      b.appendChild(h('span', 'azs-ar', el.ar));
      b.onclick = function () {
        Array.prototype.forEach.call(grid.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on');
        det.innerHTML = '';
        det.appendChild(h('div', null, el.ar + ' (' + el.sym + ')'));
        det.appendChild(h('div', null, el.use));
        det.appendChild(h('span', 'azs-page', 'المصدر: الكتاب ' + el.page));
      };
      grid.appendChild(b);
    });
    ptc.appendChild(grid);
    ptc.appendChild(det);
    box.appendChild(ptc);

    root.appendChild(box);

    /* منطق التشغيل */
    var lastExercise = null;

    function findReaction(a, b) {
      for (var i = 0; i < REACTIONS.length; i++) {
        var r = REACTIONS[i];
        if ((r.a === a && r.b === b) || (r.a === b && r.b === a)) return r;
      }
      return null;
    }
    function findNoReaction(a, b) {
      for (var i = 0; i < NO_REACTION.length; i++) {
        var r = NO_REACTION[i];
        if ((r.a === a && r.b === b) || (r.a === b && r.b === a)) return r;
      }
      return null;
    }

    function renderExercise(r) {
      ex.innerHTML = '';
      var q = h('div', 'azs-q', 'تدريب سريع: ' + r.exQ);
      ex.appendChild(q);
      var opts = h('div');
      var done = false;
      r.exOpts.forEach(function (o, idx) {
        var b = h('button', 'azs-opt', o);
        b.onclick = function () {
          if (done) return;
          done = true;
          Array.prototype.forEach.call(opts.children, function (c, i) {
            if (i === r.exAns) c.classList.add('ok');
            else if (i === idx) c.classList.add('bad');
          });
          fb.className = 'azs-fb show';
          fb.innerHTML = '';
          fb.appendChild(h('div', null, idx === r.exAns ? '✔ إجابة صحيحة.' : '✘ ليست الإجابة الصحيحة.'));
          fb.appendChild(h('div', null, r.exWhy));
          fb.appendChild(h('span', 'azs-page', 'المصدر: الكتاب ' + r.page));
        };
        opts.appendChild(b);
      });
      ex.appendChild(opts);
      var fb = h('div', 'azs-fb');
      ex.appendChild(fb);
    }

    function run() {
      var a = s1.value, b = s2.value;
      out.innerHTML = '';
      stage.stop();

      if (a === b) {
        stage.setCap('اختر مادتين مختلفتين.');
        out.appendChild(h('p', 'azs-line', 'اختر مادتين مختلفتين من القائمتين لتبدأ.'));
        ex.innerHTML = '';
        return;
      }

      var r = findReaction(a, b);
      if (r) {
        stage.setCap(r.obs);
        stage.start(r.anim);
        out.appendChild(h('span', 'azs-type', r.type));
        out.appendChild(h('div', 'azs-eq', r.eq));
        out.appendChild(h('p', 'azs-line')).innerHTML = '<b>ما نلاحظه:</b> ' + r.obs;
        out.appendChild(h('p', 'azs-line')).innerHTML = '<b>لماذا يحدث:</b> ' + r.why;
        out.appendChild(h('span', 'azs-page', 'المصدر: الكتاب ' + r.page));
        if (r.unsafe) {
          var w = h('div', 'azs-nr');
          w.style.marginTop = '12px';
          w.appendChild(h('div', 'azs-h', 'تنبيه سلامة'));
          w.appendChild(h('p', 'azs-line', 'هذا التفاعل من أمثلة الكتاب، لكنه لا يُنفَّذ في المعمل: الصوديوم يشتعل ويتناثر مع الماء. نعرض المعادلة والسبب فقط، دون محاكاة.'));
          out.appendChild(w);
        }
        renderExercise(r);
        return;
      }

      var nr = findNoReaction(a, b);
      if (nr) {
        stage.setCap('لا يحدث تفاعل بين هاتين المادتين.');
        stage.start('none');
        var card = h('div', 'azs-nr');
        card.appendChild(h('div', 'azs-h', 'لا يحدث تفاعل بين ' + a + ' و' + b));
        card.appendChild(h('p', 'azs-line', nr.why));
        card.appendChild(h('span', 'azs-page', 'المصدر: الكتاب ' + nr.page));
        out.appendChild(card);
        ex.innerHTML = '';
        ex.appendChild(h('div', 'azs-q', 'لماذا لا يتفاعلان؟'));
        ex.appendChild(h('p', 'azs-line', 'السبب دائمًا واحد: ترتيب العناصر في متسلسلة النشاط الكيميائي. العنصر الأعلى في المتسلسلة يحل محل العنصر الأدنى، ولا يحدث العكس.'));
        return;
      }

      stage.setCap('الكتاب لا يعرض تفاعلًا بين هاتين المادتين.');
      stage.start('none');
      var c2 = h('div', 'azs-nr');
      c2.appendChild(h('div', 'azs-h', 'هذان الاختياران ليسا من أمثلة الكتاب'));
      c2.appendChild(h('p', 'azs-line', 'معملنا لا يخترع تفاعلات. هذه الوحدة تعرض فقط التفاعلات التي وردت في كتاب العلوم للترم الأول. جرّب مثالي: ماغنسيوم + أكسجين، أو خارصين + كبريتات النحاس، أو نترات الفضة + كلوريد الصوديوم.'));
      out.appendChild(c2);
      ex.innerHTML = '';
    }

    go.onclick = run;
    clr.onclick = function () {
      stage.stop();
      out.innerHTML = '';
      ex.innerHTML = '';
      stage.setCap('اختر مادتين ثم اضغط «شغّل التفاعل».');
      var c = stage.el.querySelector('canvas').getContext('2d');
      c.clearRect(0, 0, 4000, 4000);
    };
    window.addEventListener('resize', function () { stage.resize(); });

    /* تمرين البداية */
    var first = REACTIONS[0];
    renderExercise(first);
    out.appendChild(h('p', 'azs-line', 'اضغط «شغّل التفاعل» لتبدأ، أو جرّب الجدول الدوري أسفل الصفحة.'));
    setTimeout(function () { stage.resize(); }, 60);
  }

  /* ------------------------- بيانات التمارين (٤ نماذج) ------------------------- */
  var EX = {
    'mg-o2': { q: 'لماذا نصنّف 2Mg + O₂ → 2MgO اتحادًا مباشرًا؟',
      opts: ['لأن مادتين اتحدتا لتكوين مركب واحد جديد', 'لأن المركب تفكك إلى عنصرين', 'لأن عنصرًا حل محل عنصر في مركب'],
      ans: 0, why: 'الاتحاد المباشر: مادتان أو أكثر تتحدان لتكوين مركب جديد. هنا اتحد الماغنسيوم مع الأكسجين فنتج أكسيد الماغنسيوم.' },
    'cu-o2': { q: 'لماذا لا يشتعل النحاس بلهب مرئي بينما يشتعل الماغنسيوم؟',
      opts: ['لأن النحاس لا يتحد مع الأكسجين أبدًا', 'لأن الماغنسيوم أكثر نشاطًا من النحاس', 'لأن النحاس يحتاج أكسجينًا أكثر'],
      ans: 1, why: 'من هذا التفاعل يُستنتج ترتيب النشاط: الماغنسيوم أكثر نشاطًا من الحديد، والحديد أكثر نشاطًا من النحاس.' },
    'zn-cuso4': { q: 'في Zn + CuSO₄ → ZnSO₄ + Cu، من العنصر الذي تأكسد؟',
      opts: ['النحاس، لأنه اكتسب إلكترونين', 'الخارصين، لأنه فقد إلكترونين', 'الكبريت، لأنه لم يتغير'],
      ans: 1, why: 'الأكسدة فقد إلكترونات. الخارصين Zn⁰ يفقد إلكترونين فيصير Zn²⁺ ويتأكسد، ويعمل عاملًا مختزلًا (ص١٢).' },
    'agno3-nacl': { q: 'كيف نعرف أن تفاعل نترات الفضة مع كلوريد الصوديوم حدث؟',
      opts: ['بتصاعد غاز', 'بتكوّن راسب أبيض', 'بتغير لون المحلول إلى الأخضر'],
      ans: 1, why: 'تكوّن الراسب دليل على حدوث التفاعل. كلوريد الفضة غير ذائب فيظهر راسبًا أبيض يتحول إلى البنفسجي بالضوء.' },
    'naoh-hcl': { q: 'ماذا ينتج من تفاعل حمض مع قاعدة (تعادل)؟',
      opts: ['ملح وماء', 'غاز هيدروجين فقط', 'فلز وملح'],
      ans: 0, why: 'التعادل: مركبان أيونيان يتبادلان الأنيونات والكاتيونات فينتج ملح وماء.' },
    'ch4-full': { q: 'ما الفرق بين الاحتراق التام وغير التام للميثان؟',
      opts: ['التام ينتج أول أكسيد كربون', 'التام ينتج ثاني أكسيد كربون وماء، وغير التام ينتج أول أكسيد كربون أو سخامًا', 'لا فرق، النواتج واحدة'],
      ans: 1, why: 'وفرة الأكسجين تعطي احتراقًا تامًا (CO₂ + H₂O)، ونقصه يعطي أول أكسيد كربون سامًا أو سخامًا (ص١٩).' },
    'hgo': { q: 'لماذا 2HgO → 2Hg + O₂ انحلال وليس اتحادًا؟',
      opts: ['لأن مركبًا واحدًا تفكك إلى مادتين أبسط', 'لأن مادتين اتحدتا', 'لأن عنصرًا حل محل عنصر'],
      ans: 0, why: 'الانحلال تفكك مركب واحد بالطاقة إلى مكونات أبسط، وهنا الحرارة فككت أكسيد الزئبق.' },
    'caco3': { q: 'ما الناتجان من تسخين كربونات الكالسيوم؟',
      opts: ['كالسيوم وأكسجين', 'أكسيد كالسيوم وثاني أكسيد كربون', 'هيدروكسيد كالسيوم وماء'],
      ans: 1, why: 'CaCO₃ → CaO + CO₂، وهذا انحلال حراري يحدث في أفران الجير.' }
  };
  REACTIONS.forEach(function (r) {
    var e = EX[r.id];
    if (e) { r.exQ = e.q; r.exOpts = e.opts; r.exAns = e.ans; r.exWhy = e.why; }
    else {
      r.exQ = 'ما نوع هذا التفاعل؟';
      r.exOpts = ['اتحاد مباشر', r.type, 'انحلال حراري'];
      r.exAns = 1;
      r.exWhy = 'النوع مذكور في الكتاب مع المعادلة (' + r.page + ').';
    }
  });

  NS.labs['lab-matter'] = {
    id: 'lab-matter',
    title: 'معمل التفاعلات الكيميائية',
    unit: 'الوحدة الأولى — التفاعلات الكيميائية وآثارها البيئية',
    mount: mount
  };

  /* التحميل التلقائي */
  function auto() {
    var nodes = document.querySelectorAll('[data-science-lab="lab-matter"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
