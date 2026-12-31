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
      eq: '2Mg + O₂ → 2MgO', type: 'اتحاد مباشر', page: 'ص٤', anim: 'mg-burn',
      obs: 'يشتعل شريط الماغنسيوم بلهب أبيض ساطع، ويتكون مسحوق أبيض هو أكسيد الماغنسيوم.',
      why: 'الماغنسيوم فلز نشط يتحد مباشرة مع أكسجين الهواء. اتحدت مادتان (ماغنسيوم + أكسجين) لتكوين مركب واحد جديد، فالتفاعل من نوع الاتحاد المباشر.',
      real: {
        before: 'شريط معدني رفيع فضي اللون، ويلمع فضيًّا بعد صنفرته لإزالة الطبقة الباهتة.',
        during: 'لهب أبيض ساطع جدًّا (ضوء يكاد يعمي العين)، ودخان أبيض، وتطقطقة، وحرارة كبيرة.',
        after: 'مسحوق أبيض ناعم هو أكسيد الماغنسيوم، يتساقط من الشريط.',
        safety: 'لا يُنظر إلى اللهب الأبيض مباشرة: ضوؤه يحتوي أشعة فوق بنفسجية تضر العين.',
        src: ['https://chem.libretexts.org/Ancillary_Materials/Demos_Techniques_and_Experiments/Lecture_Demonstrations/Burning_Magnesium',
              'https://www.siyavula.com/read/za/natural-sciences/grade-9/reactions-of-metals-with-oxygen/09-reactions-of-metals-with-oxygen',
              'https://www.youtube.com/watch?v=vGiQxHOgMh4']
      } },

    { id: 'fe-o2', a: 'حديد', b: 'أكسجين',
      eq: '3Fe + 2O₂ → Fe₃O₄', type: 'اتحاد مباشر', page: 'ص٤', anim: 'fe-burn',
      obs: 'يحترق الصوف الفولاذي بشرر متطاير، ويتكون أكسيد الحديد المغناطيسي الأسود.',
      why: 'الحديد يتحد مع الأكسجين مباشرة عند تسخينه. لاحظ أن الحديد احتاج تسخينًا بينما اشتعل الماغنسيوم وحده، وهذا يدل على أن الماغنسيوم أكثر نشاطًا من الحديد.',
      real: {
        before: 'صوف فولاذي: خيوط حديد رفيعة جدًّا، لامعة أو رمادية باهتة.',
        during: 'يتوهج الجزء الساخن برتقاليًّا ويقذف شررًا برتقاليًّا متطايرًا، مع دخان خفيف وطقطقة، وبلا لهب ملحوظ في الهواء.',
        after: 'أكسيد حديد مغناطيسي Fe₃O₄ أسود، هشّ، يتفتت ويسقط من الكتلة.',
        safety: 'الشرر يتطاير لمسافة، فيُسخَّن الصوف على صينية معدنية وبعيدًا عن الوجه.',
        src: ['https://edu.rsc.org/experiments/the-combustion-of-iron-wool/717.article',
              'https://www.siyavula.com/read/za/natural-sciences/grade-9/reactions-of-metals-with-oxygen/09-reactions-of-metals-with-oxygen',
              'https://en.wikipedia.org/wiki/Magnetite',
              'https://www.youtube.com/watch?v=18dJzIoKXl4']
      } },

    { id: 'cu-o2', a: 'نحاس', b: 'أكسجين',
      eq: '2Cu + O₂ → 2CuO', type: 'اتحاد مباشر', page: 'ص٤', anim: 'cu-burn',
      obs: 'لا يحترق النحاس بلهب مرئي، لكن تتكون على سطحه طبقة سوداء من أكسيد النحاس.',
      why: 'النحاس أقل نشاطًا من الحديد والماغنسيوم، لذلك لا يشتعل بلهب مرئي، ويكتفي سطحه بالاتحاد مع الأكسجين مكونًا طبقة سوداء. هذا هو ترتيب النشاط: ماغنسيوم > حديد > نحاس.',
      real: {
        before: 'شريحة نحاس برتقالية محمرّة لامعة.',
        during: 'لا لهب ولا دخان: سطح النحاس يسودّ تدريجيًّا من موضع التسخين، ويحتاج تسخينًا قويًّا لعدة دقائق.',
        after: 'طبقة سوداء من أكسيد النحاس على السطح، والنحاس الذي لم يصل إليه الأكسجين يبقى كما هو.',
        safety: 'النحاس يبقى ساخنًا بعد إبعاده عن اللهب، فيُترك ليبرد قبل لمسه.',
        src: ['https://edu.rsc.org/reactants-and-products/heating-copper-in-air/408.article',
              'https://en.wikipedia.org/wiki/Copper',
              'https://www.youtube.com/watch?v=3D11YDKVxrg']
      } },

    { id: 'hgo', a: 'أكسيد الزئبق', b: 'حرارة',
      eq: '2HgO → 2Hg + O₂', type: 'انحلال حراري', page: 'ص٥', anim: 'red-to-silver',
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
    { sym: 'H', z: 1, g: 1, p: 1, ar: 'هيدروجين', col: 'gas', app: 'غاز عديم اللون',
      use: 'يتصاعد عند إحلال فلز محل هيدروجين الحمض أو الماء.', page: 'ص٥–٧', src: 'https://en.wikipedia.org/wiki/Hydrogen' },
    { sym: 'Li', z: 3, g: 1, p: 2, ar: 'ليثيوم', col: '#e6e7e4', app: 'أبيض فضي',
      use: 'في متسلسلة النشاط الكيميائي.', page: 'ص٦', src: 'https://en.wikipedia.org/wiki/Lithium' },
    { sym: 'C', z: 6, g: 14, p: 2, ar: 'كربون', col: '#2b2b2b', app: 'الجرافيت أسود لامع، والماس شفاف',
      use: 'يحترق إلى ثاني أكسيد كربون، ونقص الأكسجين يعطي سخامًا.', page: 'ص١٨–١٩', src: 'https://en.wikipedia.org/wiki/Carbon' },
    { sym: 'O', z: 8, g: 16, p: 2, ar: 'أكسجين', col: 'gas', app: 'غاز عديم اللون',
      use: 'غاز يدخل في تفاعلات الاتحاد والاحتراق.', page: 'ص٣–٤', src: 'https://en.wikipedia.org/wiki/Oxygen' },
    { sym: 'Na', z: 11, g: 1, p: 3, ar: 'صوديوم', col: '#e2e4e2', app: 'أبيض فضي معدني',
      use: 'يحل محل هيدروجين الماء ويتصاعد الهيدروجين (2Na + 2H₂O).', page: 'ص٧', src: 'https://en.wikipedia.org/wiki/Sodium' },
    { sym: 'Mg', z: 12, g: 2, p: 3, ar: 'ماغنسيوم', col: '#cfd2d1', app: 'صلب رمادي لامع',
      use: 'يشتعل بلهب أبيض ساطع، ويحل محل هيدروجين الحمض.', page: 'ص٤–٥', src: 'https://en.wikipedia.org/wiki/Magnesium' },
    { sym: 'Al', z: 13, g: 13, p: 3, ar: 'ألومنيوم', col: '#d5d8da', app: 'رمادي فضي معدني',
      use: 'أنشط من الفضة، فيحل محلها في تنظيف الأدوات الفضية.', page: 'درس الاحتراق والتلوث', src: 'https://en.wikipedia.org/wiki/Aluminium' },
    { sym: 'S', z: 16, g: 16, p: 3, ar: 'كبريت', col: '#e8d84a', app: 'أصفر ليموني',
      use: 'يكوّن كبريتيد الفضة الأسود على الأدوات الفضية.', page: 'درس الاحتراق والتلوث', src: 'https://en.wikipedia.org/wiki/Sulfur' },
    { sym: 'Cl', z: 17, g: 17, p: 3, ar: 'كلور', col: '#cfe08a', app: 'غاز أصفر مخضر باهت',
      use: 'في حمض الهيدروكلوريك وكلوريد الصوديوم.', page: 'ص٥، ص١١', src: 'https://en.wikipedia.org/wiki/Chlorine' },
    { sym: 'K', z: 19, g: 1, p: 4, ar: 'بوتاسيوم', col: '#dde4e8', app: 'أبيض فضي، بمسحة بنفسجية مزرقّة في الهواء',
      use: 'في متسلسلة النشاط الكيميائي، وهو من أكثر الفلزات نشاطًا.', page: 'ص٦', src: 'https://en.wikipedia.org/wiki/Potassium' },
    { sym: 'Ca', z: 20, g: 2, p: 4, ar: 'كالسيوم', col: '#e0ddd0', app: 'أبيض فضي بمسحة صفراء باهتة، ورمادي باهت إذا تأكسد',
      use: 'كربونات الكالسيوم تنحل بالحرارة إلى أكسيد كالسيوم وثاني أكسيد كربون.', page: 'ص٥', src: 'https://en.wikipedia.org/wiki/Calcium' },
    { sym: 'Fe', z: 26, g: 8, p: 4, ar: 'حديد', col: '#b9bcc0', app: 'لامع معدني بمسحة رمادية',
      use: 'يحترق في الأكسجين مكونًا أكسيد الحديد المغناطيسي.', page: 'ص٤', src: 'https://en.wikipedia.org/wiki/Iron' },
    { sym: 'Cu', z: 29, g: 11, p: 4, ar: 'نحاس', col: '#b87333', app: 'برتقالي محمرّ لامع',
      use: 'يتكون على سطحه أكسيد نحاس أسود، ويحل الخارصين محله في محلوله.', page: 'ص٤، ص٨', src: 'https://en.wikipedia.org/wiki/Copper' },
    { sym: 'Zn', z: 30, g: 12, p: 4, ar: 'خارصين', col: '#c9cdd0', app: 'رمادي فضي',
      use: 'يحل محل النحاس في محلول كبريتات النحاس، ويتأكسد فيعمل عاملًا مختزلًا.', page: 'ص٨، ص١٢', src: 'https://en.wikipedia.org/wiki/Zinc' },
    { sym: 'Ag', z: 47, g: 11, p: 5, ar: 'فضة', col: '#e3e3e0', app: 'معدن أبيض لامع',
      use: 'يترسب كلوريد الفضة الأبيض، وتتكون عليها طبقة سوداء من كبريتيد الفضة.', page: 'ص١١', src: 'https://en.wikipedia.org/wiki/Silver' },
    { sym: 'Sn', z: 50, g: 14, p: 5, ar: 'قصدير', col: '#dfe1e0', app: 'أبيض فضي (القصدير الأبيض β)',
      use: 'في متسلسلة النشاط الكيميائي.', page: 'ص٦', src: 'https://en.wikipedia.org/wiki/Tin' },
    { sym: 'Ba', z: 56, g: 2, p: 6, ar: 'باريوم', col: '#d9d6c4', app: 'رمادي فضي بمسحة صفراء باهتة',
      use: 'في متسلسلة النشاط الكيميائي.', page: 'ص٦', src: 'https://en.wikipedia.org/wiki/Barium' },
    { sym: 'Pt', z: 78, g: 10, p: 6, ar: 'بلاتين', col: '#d8d8d3', app: 'أبيض فضي',
      use: 'في متسلسلة النشاط الكيميائي.', page: 'ص٦', src: 'https://en.wikipedia.org/wiki/Platinum' },
    { sym: 'Au', z: 79, g: 11, p: 6, ar: 'ذهب', col: '#d4af37', app: 'أصفر معدني',
      use: 'بعد الهيدروجين في المتسلسلة، فلا يتفاعل مع الأحماض المخففة.', page: 'ص٦', src: 'https://en.wikipedia.org/wiki/Gold' },
    { sym: 'Hg', z: 80, g: 12, p: 6, ar: 'زئبق', col: '#d7d9dc', app: 'سائل فضي لامع',
      use: 'أكسيد الزئبق الأحمر ينحل بالتسخين إلى زئبق وأكسجين.', page: 'ص٥', src: 'https://en.wikipedia.org/wiki/Mercury_(element)' },
    { sym: 'Pb', z: 82, g: 14, p: 6, ar: 'رصاص', col: '#9aa0a6', app: 'رمادي معدني',
      use: 'من العناصر المعدنية الثقيلة السامة في دخان التبغ.', page: 'ص٢٧', src: 'https://en.wikipedia.org/wiki/Lead' }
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
    '.azs-cap{position:absolute;bottom:6px;right:12px;left:12px;font-size:12px;color:#dcefe6;text-align:center;',
    'text-shadow:0 1px 3px rgba(0,0,0,.55);}',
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
    '.azs-tag{display:inline-block;font-size:11px;color:var(--em3);background:#eef4f0;border-radius:999px;padding:2px 9px;margin:0 0 0 6px;}',
    '.azs-ph{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0;}',
    '.azs-ph span{font-size:11px;padding:3px 10px;border-radius:999px;background:var(--cream);border:1px solid var(--line);color:var(--muted);}',
    '.azs-ph span.on{background:var(--em);border-color:var(--em);color:#fff;font-weight:700;}',
    '.azs-real{background:#f2f8f4;border:1px solid #d7e8de;border-radius:14px;padding:12px 14px;margin-top:12px;}',
    '.azs-real .azs-h{font-size:16px;margin-bottom:6px;}',
    '.azs-real .azs-line{margin:4px 0;}',
    '.azs-src{font-size:11px;color:var(--muted);line-height:1.9;margin-top:6px;word-break:break-word;}',
    '.azs-src a{color:var(--em3);text-decoration:none;font-weight:700;}',
    '.azs-pt2{display:grid;grid-template-columns:repeat(18,minmax(0,1fr));grid-auto-rows:auto;gap:3px;',
    'direction:ltr;margin:0 0 12px;}',
    '.azs-cell{border:1px solid var(--line);border-radius:7px;background:var(--cream);padding:2px 1px 3px;',
    'cursor:pointer;font-family:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:clamp(26px,5.4vw,38px);overflow:hidden;}',
    '.azs-cell:hover{border-color:var(--gold);background:#fdf8e9;}',
    '.azs-cell.on{background:var(--em);border-color:var(--em);}',
    '.azs-cell.on .azs-csym,.azs-cell.on .azs-z{color:#fff;}',
    '.azs-z{font-size:clamp(5.5px,1.15vw,7.5px);color:var(--muted);line-height:1;direction:ltr;}',
    '.azs-csym{font-size:clamp(8.5px,2.05vw,12.5px);font-weight:800;color:var(--em);line-height:1.15;direction:ltr;}',
    '.azs-sw{display:block;width:100%;height:5px;border-radius:2px;margin-top:2px;}',
    '.azs-ghost{border:1px dashed rgba(18,33,27,.10);border-radius:7px;min-height:clamp(26px,5.4vw,38px);}',
    '.azs-sw.gas{background:transparent;border:1px dashed #b9c4bf;height:5px;width:100%;}',
    '.azs-legend{font-size:11px;color:var(--muted);margin:0 0 10px;line-height:1.8;}',
    '.azs-eldet .azs-row2{font-size:12px;color:var(--muted);margin-top:2px;}',
    '.azs-eldet .azs-app{font-size:12.5px;color:var(--ink);margin-top:6px;line-height:1.7;}'
  ].join('');

  /* ------------------- محرك الرسم الواقعي (تفاعلات الاتحاد ص٤) ------------------- */
  /* كل شكل هنا مبني على ملاحظة من مصدر موثّق (انظر جدول المصادر في التقرير):
     الماغنسيوم: لهب أبيض ساطع + دخان أبيض + مسحوق أبيض.
     الحديد: توهج برتقالي وشرر متطاير بلا لهب + أكسيد أسود.
     النحاس: بلا لهب ولا دخان + طبقة سوداء تنتشر على السطح. */

  var REAL_MODES = { 'mg-burn': 1, 'fe-burn': 1, 'cu-burn': 1 };

  var TL = {
    'mg-burn': { heat: 1.5, burn: 4.5, end: 6.8 },
    'fe-burn': { heat: 1.4, burn: 5.0, end: 7.0 },
    'cu-burn': { heat: 1.4, burn: 4.4, end: 6.2 }
  };

  var PHASES = {
    'mg-burn': {
      labels: ['١ تسخين', '٢ اشتعال', '٣ ناتج أبيض'],
      caps: ['شريط ماغنسيوم فضي رفيع يُسخَّن في اللهب.',
             'لهب أبيض ساطع ودخان أبيض — لا تنظر إليه مباشرة.',
             'مسحوق أبيض ناعم: أكسيد الماغنسيوم.']
    },
    'fe-burn': {
      labels: ['١ تسخين', '٢ توهج وشرر', '٣ أكسيد أسود'],
      caps: ['صوف فولاذي رمادي يُسخَّن في اللهب.',
             'توهج برتقالي وشرر متطاير، بلا لهب ملحوظ.',
             'أكسيد حديد مغناطيسي أسود هشّ.']
    },
    'cu-burn': {
      labels: ['١ تسخين', '٢ سواد السطح', '٣ طبقة سوداء'],
      caps: ['شريحة نحاس برتقالية محمرّة في اللهب.',
             'طبقة سوداء تنتشر على السطح، بلا لهب ولا دخان.',
             'سطح أسود: أكسيد النحاس.']
    }
  };

  function cl01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function sm01(x) { x = cl01(x); return x * x * (3 - 2 * x); }
  function hex2rgb(h) {
    return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
  }
  function mixHex(a, b, k) {
    var x = hex2rgb(a), y = hex2rgb(b);
    return 'rgb(' + Math.round(x[0] + (y[0] - x[0]) * k) + ',' +
      Math.round(x[1] + (y[1] - x[1]) * k) + ',' +
      Math.round(x[2] + (y[2] - x[2]) * k) + ')';
  }
  function mulberry(seed) {
    return function () {
      seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* جزيئات محسوبة تحليليًّا من الزمن: نفس اللقطة تعطي نفس الصورة دائمًا */
  var PT = (function () {
    var R = mulberry(20261231), i, o = { mg: { smoke: [], sparks: [], ash: [] }, fe: { smoke: [], sparks: [] } };
    for (i = 0; i < 62; i++) {
      o.mg.smoke.push({ tb: 1.55 + R() * 2.9, vx: (R() - 0.5) * 30, vy: -(24 + R() * 30),
        r0: 1.6 + R() * 2.6, grow: 6 + R() * 9, life: 1.5 + R() * 1.3, a: 0.10 + R() * 0.16 });
    }
    for (i = 0; i < 30; i++) {
      o.mg.sparks.push({ tb: 1.6 + R() * 2.7, vx: (R() - 0.5) * 100, vy: -(45 + R() * 80),
        life: 0.5 + R() * 0.7, r: 0.8 + R() * 1.1 });
    }
    for (i = 0; i < 22; i++) {
      o.mg.ash.push({ tb: 4.05 + R() * 0.85, ox: (R() - 0.5) * 76, dur: 0.45 + R() * 0.4, r: 1 + R() * 1.6 });
    }
    for (i = 0; i < 170; i++) {
      o.fe.sparks.push({ tb: 1.45 + R() * 3.35, ax: (R() - 0.5), ay: (R() - 0.5), vx: (R() - 0.5) * 190,
        vy: -(60 + R() * 170), life: 0.7 + R() * 1.0, r: 0.9 + R() * 1.4 });
    }
    for (i = 0; i < 14; i++) {
      o.fe.smoke.push({ tb: 1.8 + R() * 2.6, vx: (R() - 0.5) * 18, vy: -(16 + R() * 20),
        r0: 2 + R() * 3, grow: 5 + R() * 7, life: 1.3 + R() * 1.2, a: 0.05 + R() * 0.09 });
    }
    return o;
  })();

  /* خيوط الصوف الفولاذي: نقاط داخل دائرة الوحدة + انحناء لكل خيط */
  var FE_STRANDS = (function () {
    var R = mulberry(77123), a = [], i, tones = ['#eef3f5', '#d3dbde', '#bcc5c9', '#a3acb0', '#8b9398', '#737b80'];
    for (i = 0; i < 430; i++) {
      var ang0 = R() * 6.2832, rad = Math.sqrt(R());
      if (R() < 0.26) rad = 0.86 + R() * 0.24;         /* خصلات طرفية بارزة */
      var shape = 1 + 0.055 * Math.sin(3 * ang0 + 0.7) + 0.032 * Math.sin(5 * ang0 + 2.1);
      var x = Math.cos(ang0) * rad * shape, y = Math.sin(ang0) * rad * shape;
      var dir = R() * 6.2832;
      a.push({
        x: x, y: y,
        len: 0.07 + R() * 0.14,
        ca: Math.cos(dir), sa: Math.sin(dir),
        bend: (R() - 0.5) * 0.5,
        w: 0.45 + R() * 0.75,
        tone: tones[Math.floor(R() * tones.length)]
      });
    }
    return a;
  })();

  function bench(ctx, W, H, y) {
    var g = ctx.createLinearGradient(0, y, 0, H);
    g.addColorStop(0, '#164a39'); g.addColorStop(1, '#07201a');
    ctx.fillStyle = g;
    ctx.fillRect(0, y, W, H - y);
    ctx.fillStyle = 'rgba(255,255,255,.10)';
    ctx.fillRect(0, y, W, 1.4);
    /* ظل ناعم أسفل الطاولة */
    var v = ctx.createLinearGradient(0, y + 2, 0, H);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.28)');
    ctx.fillStyle = v;
    ctx.fillRect(0, y + 2, W, H - y - 2);
  }

  /* ظل ناعم تحت الجسم */
  function softShadow(ctx, cx, cy, rx, ry, a) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(rx, ry);
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, 'rgba(0,0,0,' + a + ')');
    g.addColorStop(0.65, 'rgba(0,0,0,' + (a * 0.45) + ')');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 1, 0, 6.2832); ctx.fill();
    ctx.restore();
  }

  function burner(ctx, bx, benchY, t, strength) {
    /* قاعدة الموقد */
    ctx.fillStyle = '#3c4347';
    ctx.beginPath();
    ctx.moveTo(bx - 15, benchY); ctx.lineTo(bx + 15, benchY);
    ctx.lineTo(bx + 11, benchY - 4); ctx.lineTo(bx - 11, benchY - 4);
    ctx.closePath(); ctx.fill();
    /* الأنبوب المعدني */
    var tg = ctx.createLinearGradient(bx - 6, 0, bx + 6, 0);
    tg.addColorStop(0, '#5d656a'); tg.addColorStop(0.28, '#a9b1b6');
    tg.addColorStop(0.55, '#7f878c'); tg.addColorStop(1, '#464d51');
    ctx.fillStyle = tg;
    ctx.fillRect(bx - 6, benchY - 27, 12, 23);
    ctx.fillStyle = '#394045';
    ctx.fillRect(bx - 8, benchY - 27, 16, 3);
    /* حلقة الهواء */
    ctx.fillStyle = '#2f363a';
    ctx.fillRect(bx - 9, benchY - 12, 18, 3.4);
    if (strength <= 0.02) return;
    /* لهب أزرق: فتحة الهواء مفتوحة */
    var fl = 1 + Math.sin(t * 19) * 0.07 + Math.sin(t * 8.7) * 0.05;
    var fh = 30 * strength * fl, top = benchY - 27;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var g = ctx.createRadialGradient(bx, top - fh * 0.45, 1, bx, top - fh * 0.45, fh * 1.1);
    g.addColorStop(0, 'rgba(150,205,255,.45)');
    g.addColorStop(0.55, 'rgba(70,140,255,.22)');
    g.addColorStop(1, 'rgba(40,90,200,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(bx, top - fh * 0.45, fh * 1.1, 0, 6.2832); ctx.fill();
    ctx.fillStyle = 'rgba(56,124,255,.55)';
    ctx.beginPath();
    ctx.moveTo(bx, top - fh);
    ctx.quadraticCurveTo(bx + 8.5 * strength, top - fh * 0.35, bx + 4.4 * strength, top);
    ctx.quadraticCurveTo(bx, top + 2, bx - 4.4 * strength, top);
    ctx.quadraticCurveTo(bx - 8.5 * strength, top - fh * 0.35, bx, top - fh);
    ctx.fill();
    ctx.fillStyle = 'rgba(232,246,255,.9)';
    ctx.beginPath();
    ctx.moveTo(bx, top - fh * 0.6);
    ctx.quadraticCurveTo(bx + 4 * strength, top - fh * 0.2, bx + 2 * strength, top);
    ctx.quadraticCurveTo(bx, top + 1, bx - 2 * strength, top);
    ctx.quadraticCurveTo(bx - 4 * strength, top - fh * 0.2, bx, top - fh * 0.6);
    ctx.fill();
    ctx.restore();
  }

  function tongs(ctx, cx, y) {
    var g = ctx.createLinearGradient(cx + 48, 0, cx + 54, 0);
    g.addColorStop(0, '#7c848a'); g.addColorStop(0.35, '#e2e7ea');
    g.addColorStop(0.6, '#aab2b7'); g.addColorStop(1, '#6d757a');
    ctx.fillStyle = g;
    ctx.fillRect(cx + 48, -2, 5, y - 2);
    ctx.fillStyle = '#8d959a';
    ctx.fillRect(cx + 42, y - 7, 17, 5.4);
    ctx.fillStyle = 'rgba(255,255,255,.4)';
    ctx.fillRect(cx + 42, y - 7, 17, 1.2);
  }

  function smokeBlob(ctx, x, y, r, a) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,' + (a * 0.85) + ')');
    g.addColorStop(0.55, 'rgba(255,255,255,' + (a * 0.35) + ')');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
  }

  /* خصلات دخان بيضاء رقيقة ترتفع وتنحرف */
  function plume(ctx, x, y, t, k) {
    if (k <= 0.02) return;
    var sway = Math.sin(t * 1.7) * 9, sway2 = Math.sin(t * 1.1 + 1.2) * 13;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.085 * k) + ')';
    ctx.lineWidth = 15 * k;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + 7, y - 26, x - 9 + sway, y - 52, x + 15 + sway2, y - 88);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.12 * k) + ')';
    ctx.lineWidth = 7 * k;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.07 * k) + ')';
    ctx.lineWidth = 24 * k;
    ctx.stroke();
    ctx.restore();
  }

  /* لهب الماغنسيوم: وهج أبيض يعمي العين + أشعة + قلب ساطع */
  function mgFlame(ctx, fx, ry, t, k) {
    var puls = 1 + Math.sin(t * 27) * 0.07 + Math.sin(t * 12.3) * 0.05;
    var cy = ry - 6;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    /* هالة واسعة تلفّ الشريط كله */
    var R = 118 * puls * k;
    var halo = ctx.createRadialGradient(fx, cy, 2, fx, cy, R);
    halo.addColorStop(0, 'rgba(255,255,255,' + (0.98 * k) + ')');
    halo.addColorStop(0.12, 'rgba(255,255,253,' + (0.86 * k) + ')');
    halo.addColorStop(0.30, 'rgba(255,249,224,' + (0.38 * k) + ')');
    halo.addColorStop(0.56, 'rgba(255,228,164,' + (0.12 * k) + ')');
    halo.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(fx, cy, R, 0, 6.2832); ctx.fill();

    /* أشعة ضوء متحركة */
    var rays = 16;
    for (var r = 0; r < rays; r++) {
      var ang = r * 6.2832 / rays + Math.sin(t * 1.3 + r) * 0.12;
      var len = (66 + 40 * (0.5 + 0.5 * Math.sin(t * 2.6 + r * 1.9))) * k;
      var ex = fx + Math.cos(ang) * len, ey = cy + Math.sin(ang) * len;
      var rg = ctx.createLinearGradient(fx, cy, ex, ey);
      rg.addColorStop(0, 'rgba(255,255,255,' + (0.55 * k) + ')');
      rg.addColorStop(0.5, 'rgba(255,251,228,' + (0.20 * k) + ')');
      rg.addColorStop(1, 'rgba(255,242,196,0)');
      ctx.strokeStyle = rg;
      ctx.lineWidth = 2.8 * k;
      ctx.beginPath(); ctx.moveTo(fx, cy); ctx.lineTo(ex, ey); ctx.stroke();
    }

    /* وهج نجمي أفقي ورأسي */
    var fx1 = ctx.createLinearGradient(fx - 170 * k, cy, fx + 170 * k, cy);
    fx1.addColorStop(0, 'rgba(255,255,255,0)');
    fx1.addColorStop(0.5, 'rgba(255,255,255,' + (0.34 * k) + ')');
    fx1.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = fx1;
    ctx.fillRect(fx - 170 * k, cy - 1.3, 340 * k, 2.6);
    var fx2 = ctx.createLinearGradient(fx, cy - 160 * k, fx, cy + 46 * k);
    fx2.addColorStop(0, 'rgba(255,255,255,0)');
    fx2.addColorStop(0.76, 'rgba(255,255,255,' + (0.26 * k) + ')');
    fx2.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = fx2;
    ctx.fillRect(fx - 1.2, cy - 160 * k, 2.4, 206 * k);

    /* ألسنة قصيرة عند نقطة الاحتراق */
    for (var f = 0; f < 3; f++) {
      var fh = (22 - f * 6) * puls * k, fw = (9 - f * 2.4) * puls;
      ctx.globalAlpha = (0.8 - f * 0.2) * k;
      ctx.fillStyle = ['#fffdf4', '#fff6d6', '#ffe7a6'][f];
      ctx.beginPath();
      ctx.moveTo(fx + (f - 1) * 2.4, ry - 6 - fh);
      ctx.quadraticCurveTo(fx + fw, ry - 6 - fh * 0.35, fx + fw * 0.5, ry - 3);
      ctx.quadraticCurveTo(fx, ry + 1, fx - fw * 0.5, ry - 3);
      ctx.quadraticCurveTo(fx - fw, ry - 6 - fh * 0.35, fx + (f - 1) * 2.4, ry - 6 - fh);
      ctx.fill();
    }

    /* القلب: أبيض خالص */
    var core = ctx.createRadialGradient(fx, cy, 0, fx, cy, 30 * puls * k);
    core.addColorStop(0, 'rgba(255,255,255,' + k + ')');
    core.addColorStop(0.5, 'rgba(255,255,255,' + (0.92 * k) + ')');
    core.addColorStop(1, 'rgba(255,254,244,0)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(fx, cy, 30 * puls * k, 0, 6.2832); ctx.fill();
    ctx.restore();
  }

  function drawMg(ctx, W, H, t, benchY) {
    var tl = TL['mg-burn'], cx = W / 2, ry = 84;
    var L = Math.min(54, W * 0.17);
    var p = cl01((t - tl.heat) / (tl.burn - tl.heat));
    var lit = t > tl.heat;
    var front = -L + 2 * L * p;
    var done = cl01((t - tl.burn) / 1.0);
    softShadow(ctx, cx + 6, benchY + 1, 46, 6, 0.35);
    tongs(ctx, cx, ry - 4);

    /* الشريط: معدن فضي ساتان رفيع */
    function ribbon(x0, x1, alpha) {
      if (x1 - x0 < 1) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      var gr = ctx.createLinearGradient(0, ry - 4, 0, ry + 4);
      gr.addColorStop(0, '#b9c1c4'); gr.addColorStop(0.2, '#9aa2a5');
      gr.addColorStop(0.46, '#828a8d'); gr.addColorStop(0.74, '#6f777a');
      gr.addColorStop(1, '#8d9598');
      ctx.fillStyle = gr;
      ctx.fillRect(x0, ry - 4, x1 - x0, 8);
      ctx.fillStyle = 'rgba(40,50,52,.35)';
      ctx.fillRect(x0, ry - 4, x1 - x0, 0.8);
      ctx.fillRect(x0, ry + 3.2, x1 - x0, 0.8);
      ctx.fillStyle = 'rgba(255,255,255,.30)';
      ctx.fillRect(x0, ry - 1.8, x1 - x0, 1);
      ctx.restore();
    }

    var x0 = cx + front, x1 = cx + L;
    if (p < 1) {
      ribbon(x0, x1, 1);
      if (lit) {
        var hg = ctx.createLinearGradient(x0, 0, x0 + 18, 0);
        hg.addColorStop(0, 'rgba(255,255,246,.98)');
        hg.addColorStop(0.5, 'rgba(255,232,170,.55)');
        hg.addColorStop(1, 'rgba(255,214,120,0)');
        ctx.fillStyle = hg;
        ctx.fillRect(x0, ry - 4, 18, 8);
      }
    }

    /* دخان: خصلات رقيقة + حبيبات */
    ctx.save();
    for (var i = 0; i < PT.mg.smoke.length; i++) {
      var s = PT.mg.smoke[i], age = t - s.tb;
      if (age < 0 || age > s.life) continue;
      var sx = cx + (-L + 2 * L * cl01((s.tb - tl.heat) / (tl.burn - tl.heat))) + s.vx * age;
      var sy = ry - 14 + s.vy * age;
      smokeBlob(ctx, sx, sy, s.r0 + s.grow * age, s.a * (1 - age / s.life));
    }
    ctx.restore();
    if (lit) plume(ctx, cx + front + 2, ry - 12, t, Math.min(1, (t - tl.heat) * 2) * (1 - done * 0.55));

    /* اللهب */
    if (lit && p < 1) {
      var fx = cx + front;
      var k = cl01((t - tl.heat) / 0.25);
      mgFlame(ctx, fx, ry, t, k);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,255,250,' + (0.04 * k) + ')';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      /* الشريط فوق الوهج: يفضل ظاهرًا كسطح معدني */
      ribbon(x0 + 7, x1, 0.92);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var rim = ctx.createLinearGradient(x0, 0, x0 + 26, 0);
      rim.addColorStop(0, 'rgba(255,255,255,.95)');
      rim.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = rim;
      ctx.fillRect(x0, ry - 4, 26, 8);
      ctx.restore();
      /* شرر أبيض صغير */
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var j = 0; j < PT.mg.sparks.length; j++) {
        var sp = PT.mg.sparks[j], ag = t - sp.tb;
        if (ag < 0 || ag > sp.life) continue;
        var px = fx + sp.vx * ag, py = ry - 8 + sp.vy * ag + 80 * ag * ag;
        var al = 1 - ag / sp.life;
        ctx.globalAlpha = al;
        ctx.fillStyle = '#fff6cf';
        ctx.beginPath(); ctx.arc(px, py, sp.r, 0, 6.2832); ctx.fill();
      }
      ctx.restore();
    }

    /* وميض الاشتعال */
    if (t >= tl.heat && t < tl.heat + 0.45) {
      var kk = 1 - (t - tl.heat) / 0.45;
      ctx.fillStyle = 'rgba(255,255,246,' + (0.5 * kk * kk) + ')';
      ctx.fillRect(0, 0, W, H);
    }

    /* فتات أبيض يسقط على الطاولة أثناء الاحتراق */
    for (var c = 0; c < 10; c++) {
      var cxr = cx - L + (c / 9) * 2 * L;
      var seen = cl01((p * 2 * L - (cxr - (cx - L))) / 9);
      if (seen <= 0) continue;
      ctx.fillStyle = 'rgba(242,242,234,' + (0.8 * seen) + ')';
      ctx.beginPath();
      ctx.ellipse(cxr, benchY - 1.6, 2.6, 1.6, 0, 0, 6.2832);
      ctx.fill();
    }
    if (t > tl.burn) {
      var k2 = cl01((t - tl.burn) / 0.9);
      var w = 6 + 26 * k2, hh = 2 + 7 * k2;
      ctx.fillStyle = '#eeeeE4';
      ctx.beginPath();
      ctx.moveTo(cx - w, benchY);
      ctx.quadraticCurveTo(cx, benchY - hh * 2.3, cx + w, benchY);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath();
      ctx.ellipse(cx, benchY - hh * 0.5, w * 0.55, hh * 0.4, 0, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = 'rgba(190,190,175,.35)';
      ctx.beginPath();
      ctx.ellipse(cx + w * 0.3, benchY - hh * 0.15, w * 0.4, hh * 0.28, 0, 0, 6.2832);
      ctx.fill();
    }
  }

  function drawFe(ctx, W, H, t, benchY) {
    var tl = TL['fe-burn'], cx = W / 2, cy = 84, rx = 50, ry = 26;
    var p = cl01((t - tl.heat) / (tl.burn - tl.heat));
    var cool = cl01((t - tl.burn) / 1.4);
    var igX = cx, igY = cy + ry * 0.45;
    softShadow(ctx, cx + 6, benchY + 1, 56, 8, 0.42);
    tongs(ctx, cx, cy - ry - 2);

    /* جسم الكتلة: عمق داكن */
    var shrink = 1 - 0.07 * p;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(rx * shrink, ry * shrink);
    var base = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    base.addColorStop(0, 'rgba(24,30,33,' + (0.72 + 0.2 * p) + ')');
    base.addColorStop(0.72, 'rgba(24,30,33,' + (0.5 + 0.2 * p) + ')');
    base.addColorStop(1, 'rgba(24,30,33,0)');
    ctx.fillStyle = base;
    ctx.beginPath(); ctx.arc(0, 0, 1.04, 0, 6.2832); ctx.fill();
    ctx.restore();

    /* توهج داخلي */
    if (p > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var gg = ctx.createRadialGradient(igX, igY, 2, igX, igY, 86);
      gg.addColorStop(0, 'rgba(255,146,52,' + (0.42 * (1 - cool) * Math.min(1, p * 2.2)) + ')');
      gg.addColorStop(0.5, 'rgba(255,110,30,' + (0.18 * (1 - cool) * Math.min(1, p * 2.2)) + ')');
      gg.addColorStop(1, 'rgba(255,90,20,0)');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(igX, igY, 86, 0, 6.2832); ctx.fill();
      ctx.restore();
    }

    /* الخيوط */
    for (var i = 0; i < FE_STRANDS.length; i++) {
      var st = FE_STRANDS[i];
      var d = Math.sqrt(st.x * st.x + (st.y - 0.45) * (st.y - 0.45)) / 1.55;
      var hot = cl01((p * 1.45 - d) / 0.30);
      var px = cx + st.x * rx * shrink, py = cy + st.y * ry * shrink;
      var ex = px + st.ca * st.len * rx, ey = py + st.sa * st.len * ry;
      var mx = (px + ex) / 2 - st.sa * st.bend * 10, my = (py + ey) / 2 + st.ca * st.bend * 10;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.lineWidth = st.w;
      ctx.strokeStyle = mixHex(st.tone, '#161414', cl01(cool * 1.15 + p * 0.14));
      ctx.globalAlpha = 1 - hot * 0.25;
      ctx.stroke();
      if (hot > 0.04) {
        ctx.globalAlpha = (0.55 + 0.40 * hot) * (1 - cool * 0.92);
        ctx.strokeStyle = mixHex('#c2410c', '#ffcf7a', Math.min(1, hot * 1.15));
        ctx.stroke();
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = (0.12 + 0.35 * hot * hot) * (1 - cool * 0.92);
        ctx.strokeStyle = '#ffd08a';
        ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    /* بقع متوهجة داخل الكتلة */
    if (p > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var b = 0; b < 16; b++) {
        var bu = ((b * 37) % 17) / 17 * 2 - 1, bv = ((b * 53) % 13) / 13 * 1.4 - 0.7;
        var bd = Math.sqrt(bu * bu + (bv - 0.45) * (bv - 0.45)) / 1.55;
        var bh = cl01((p * 1.5 - bd) / 0.3);
        if (bh < 0.15) continue;
        var bxp = cx + bu * rx * shrink, byp = cy + bv * ry * shrink;
        var bg = ctx.createRadialGradient(bxp, byp, 0, bxp, byp, 7);
        bg.addColorStop(0, 'rgba(255,226,160,' + (0.55 * bh * (1 - cool)) + ')');
        bg.addColorStop(1, 'rgba(255,150,50,0)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(bxp, byp, 7, 0, 6.2832); ctx.fill();
      }
      ctx.restore();
    }

    /* شرر برتقالي متطاير */
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var k = 0; k < PT.fe.sparks.length; k++) {
      var sp = PT.fe.sparks[k], ag = t - sp.tb;
      if (ag < 0 || ag > sp.life) continue;
      var sx = igX + sp.ax * rx * 0.8 + sp.vx * ag;
      var sy = igY + sp.ay * ry * 0.6 + sp.vy * ag + 0.5 * 250 * ag * ag;
      var al = 1 - ag / sp.life;
      if (sy > benchY - 1) { sy = benchY - 1; al *= 0.45; }
      var vy = sp.vy + 250 * ag;
      ctx.strokeStyle = 'rgba(255,' + Math.round(135 + 90 * al) + ',52,' + (0.95 * al) + ')';
      ctx.lineWidth = sp.r;
      ctx.beginPath();
      ctx.moveTo(sx - sp.vx * 0.030, sy - vy * 0.030);
      ctx.lineTo(sx, sy);
      ctx.stroke();
      var sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, sp.r * 4.2);
      sg.addColorStop(0, 'rgba(255,236,180,' + (0.55 * al) + ')');
      sg.addColorStop(1, 'rgba(255,150,50,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sx, sy, sp.r * 4.2, 0, 6.2832); ctx.fill();
      ctx.fillStyle = 'rgba(255,248,220,' + (0.9 * al) + ')';
      ctx.beginPath(); ctx.arc(sx, sy, sp.r * 0.8, 0, 6.2832); ctx.fill();
    }
    ctx.restore();

    /* دخان خفيف */
    ctx.save();
    for (var q = 0; q < PT.fe.smoke.length; q++) {
      var sm = PT.fe.smoke[q], ag3 = t - sm.tb;
      if (ag3 < 0 || ag3 > sm.life) continue;
      smokeBlob(ctx, igX + sm.vx * ag3, igY - 10 + sm.vy * ag3, sm.r0 + sm.grow * ag3, sm.a * (1 - ag3 / sm.life));
    }
    ctx.restore();
  }

  /* بقع الأكسيد على النحاس — نفسها كل مرة */
  var CU_MOTTLE = (function () {
    var R = mulberry(4242), a = [], i, cols = ['#14171a', '#251a13', '#3b2517', '#4b2b1a', '#2a1f1a'];
    for (i = 0; i < 90; i++) {
      a.push({ u: R() * 2 - 1, v: R() * 2 - 1, r: 1.6 + R() * 4.2, c: cols[Math.floor(R() * cols.length)], a: 0.18 + R() * 0.34 });
    }
    return a;
  })();

  function drawCu(ctx, W, H, t, benchY) {
    var tl = TL['cu-burn'], cx = W / 2, ry = 86, h = 15;
    var L = Math.min(64, W * 0.20);
    var p = cl01((t - tl.heat + 0.45) / (tl.burn - tl.heat));
    softShadow(ctx, cx + 5, benchY + 1, 50, 6, 0.32);
    tongs(ctx, cx, ry - h / 2 - 2);

    /* شريحة النحاس: برتقالي محمرّ مع بريق */
    var gr = ctx.createLinearGradient(0, ry - h / 2, 0, ry + h / 2);
    gr.addColorStop(0, '#e09a5f'); gr.addColorStop(0.18, '#cf8047');
    gr.addColorStop(0.45, '#bc6c33'); gr.addColorStop(0.72, '#a25a29');
    gr.addColorStop(1, '#7c4520');
    ctx.fillStyle = gr;
    ctx.fillRect(cx - L, ry - h / 2, 2 * L, h);
    /* بريق أفقي ونسيج مسحوب */
    ctx.fillStyle = 'rgba(255,236,205,.28)';
    ctx.fillRect(cx - L, ry - h / 2 + 1.4, 2 * L, 1.4);
    ctx.fillStyle = 'rgba(255,255,255,.10)';
    ctx.fillRect(cx - L, ry - 0.6, 2 * L, 0.8);
    ctx.fillStyle = 'rgba(60,26,10,.35)';
    ctx.fillRect(cx - L, ry + h / 2 - 1.4, 2 * L, 1.4);
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    ctx.fillRect(cx - L, ry + h / 2 + 0.4, 2 * L, 1.6);

    /* طبقة الأكسيد السوداء تنتشر من المركز */
    var bw = 2 * L * sm01(p);
    if (bw > 0.6) {
      ctx.save();
      ctx.beginPath(); ctx.rect(cx - L, ry - h / 2, 2 * L, h); ctx.clip();
      ctx.fillStyle = 'rgba(10,11,13,.97)';
      ctx.fillRect(cx - bw / 2, ry - h / 2, bw, h);
      /* بقع بنية/نحاسية داخل الطبقة */
      ctx.beginPath();
      ctx.rect(cx - bw / 2, ry - h / 2, bw, h);
      ctx.clip();
      for (var m = 0; m < CU_MOTTLE.length; m++) {
        var o = CU_MOTTLE[m];
        ctx.globalAlpha = o.a * 0.72;
        ctx.fillStyle = o.c;
        ctx.beginPath();
        ctx.arc(cx + o.u * L, ry + o.v * h * 0.45, o.r, 0, 6.2832);
        ctx.fill();
      }
      /* لمعات نحاسية داخل الطبقة */
      for (var q2 = 0; q2 < 7; q2++) {
        ctx.globalAlpha = 0.12 + (q2 % 3) * 0.05;
        ctx.fillStyle = q2 % 2 ? '#a55f2c' : '#c8793f';
        ctx.beginPath();
        ctx.ellipse(cx + ((q2 * 41) % 19 - 9) / 9 * (bw / 2) * 0.8, ry + ((q2 * 29) % 11 - 5) / 11 * h * 0.4,
          4 + (q2 % 4) * 2.2, 1.6 + (q2 % 3), 0, 0, 6.2832);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      /* حافة انتقال رقيقة */
      var eg = ctx.createLinearGradient(cx - bw / 2, 0, cx - bw / 2 + 10, 0);
      eg.addColorStop(0, 'rgba(20,22,24,.9)'); eg.addColorStop(1, 'rgba(20,22,24,0)');
      ctx.fillStyle = eg;
      ctx.fillRect(cx - bw / 2, ry - h / 2, 10, h);
      var eg2 = ctx.createLinearGradient(cx + bw / 2, 0, cx + bw / 2 - 10, 0);
      eg2.addColorStop(0, 'rgba(20,22,24,.9)'); eg2.addColorStop(1, 'rgba(20,22,24,0)');
      ctx.fillStyle = eg2;
      ctx.fillRect(cx + bw / 2 - 10, ry - h / 2, 10, h);
      ctx.restore();
    }

    /* حرارة موضع التسخين (لا لهب على المعدن) */
    if (t < tl.burn + 0.8) {
      var k = 1 - cl01((t - tl.burn) / 0.8);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var g2 = ctx.createRadialGradient(cx, ry, 2, cx, ry, 48);
      g2.addColorStop(0, 'rgba(255,138,58,' + (0.15 * k) + ')');
      g2.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = g2;
      ctx.beginPath(); ctx.arc(cx, ry, 48, 0, 6.2832); ctx.fill();
      ctx.restore();
    }
  }

  function drawReal(ctx, W, H, mode, t) {
    var benchY = H - 32;
    ctx.clearRect(0, 0, W, H);
    bench(ctx, W, H, benchY);
    var tl = TL[mode], strength;
    if (mode === 'cu-burn') strength = t < tl.burn ? 1 : Math.max(0, 1 - (t - tl.burn) / 0.7);
    else strength = t < tl.heat ? 1 : Math.max(0, 1 - (t - tl.heat) / 0.55);
    var ba = mode === 'cu-burn' ? (1 - cl01((t - tl.burn) / 0.7)) : (1 - cl01((t - tl.heat - 0.35) / 0.8));
    if (ba > 0.01) {
      ctx.save();
      ctx.globalAlpha = ba;
      burner(ctx, W / 2, benchY, t, strength);
      ctx.restore();
    }
    if (mode === 'mg-burn') drawMg(ctx, W, H, t, benchY);
    else if (mode === 'fe-burn') drawFe(ctx, W, H, t, benchY);
    else drawCu(ctx, W, H, t, benchY);
    /* إضاءة محيطة خفيفة على الأطراف */
    var vg = ctx.createRadialGradient(W / 2, H * 0.42, Math.min(W, H) * 0.30, W / 2, H * 0.42, Math.max(W, H) * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,.30)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  /* ------------------------------ محرك الرسم ------------------------------ */
  function Stage(opts) {
    opts = opts || {};
    var wrap = h('div', 'azs-stage');
    var cv = document.createElement('canvas');
    var cap = h('div', 'azs-cap', 'اختر مادتين ثم اضغط «شغّل التفاعل».');
    wrap.appendChild(cv);
    wrap.appendChild(cap);
    var ctx = cv.getContext('2d');
    var parts = [], mode = 'none', t0 = 0, raf = null, W = 0, H = 170, lastPhase = -1, curPh = null, lastT = null;

    function fit() {
      var r = cv.getBoundingClientRect();
      var dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
      W = Math.max(200, r.width); H = 170;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      /* إعادة رسم آخر لقطة بعد أي تغيير في المقاس */
      if (REAL_MODES[mode] && lastT !== null) drawReal(ctx, W, H, mode, lastT);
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

    function setPhases(ph) {
      curPh = ph || null;
      if (!opts.chips) return;
      opts.chips.innerHTML = '';
      if (!ph) return;
      for (var i = 0; i < ph.labels.length; i++) {
        var s = document.createElement('span');
        s.textContent = ph.labels[i];
        opts.chips.appendChild(s);
      }
    }
    function applyPhase(i) {
      if (!opts.chips) return;
      var kids = opts.chips.children;
      for (var k = 0; k < kids.length; k++) kids[k].className = (k === i ? 'on' : '');
      if (curPh && curPh.caps[i]) cap.textContent = curPh.caps[i];
    }

    function drawStatic() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.font = '600 15px "Segoe UI",Tahoma,sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('لا محاكاة لهذا التفاعل — الكتاب يعرضه للتوضيح فقط', W / 2, H / 2);
    }

    function realFrame(kind, t) {
      lastT = t;
      drawReal(ctx, W, H, kind, t);
      var tl = TL[kind];
      var i = t < tl.heat ? 0 : (t < tl.burn ? 1 : 2);
      if (i !== lastPhase) { lastPhase = i; applyPhase(i); }
    }

    function start(kind, ph) {
      mode = kind; lastPhase = -1;
      setPhases(ph);
      fit();
      stop();
      if (kind === 'none') { drawStatic(); return; }
      if (REAL_MODES[kind]) {
        t0 = performance.now();
        (function loopReal() {
          raf = requestAnimationFrame(loopReal);
          var el = (performance.now() - t0) / 1000;
          realFrame(kind, Math.min(el, TL[kind].end));
          if (el >= TL[kind].end) { cancelAnimationFrame(raf); raf = null; }
        })();
        return;
      }
      var pal = PALETTE[kind] || PALETTE['bubbles'];
      var n = kind === 'precipitate' ? 60 : 46;
      parts = [];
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
      loop();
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
      setPhases: setPhases,
      /* لقطة ثابتة عند زمن محدد — تُستخدم في المعاينة والاختبار */
      renderAt: function (sec) {
        fit();
        if (REAL_MODES[mode]) realFrame(mode, sec);
      },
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

    var chips = h('div', 'azs-ph');
    var stage = Stage({ chips: chips });
    head.appendChild(stage.el);
    head.appendChild(chips);
    box.appendChild(head);

    /* النتيجة */
    var out = h('div', 'azs-card');
    box.appendChild(out);

    /* التمرين */
    var ex = h('div', 'azs-card');
    box.appendChild(ex);

    /* الجدول الدوري */
    var ptc = h('div', 'azs-card');
    ptc.appendChild(h('div', 'azs-h', 'الجدول الدوري — ٢١ عنصرًا من مقرر الترم الأول'));
    ptc.appendChild(h('p', 'azs-sub', 'كل عنصر في موضعه الحقيقي: المجموعة (عمود) والدورة (صف)، ورقمه الذري فوق رمزه. الشريط الملوّن تحت الرمز هو لون العنصر الحقيقي، والشريط المتقطّع معناه غاز عديم اللون. اضغط على أي عنصر.'));
    var grid = h('div', 'azs-pt2');
    for (var gp = 1; gp <= 6; gp++) {
      for (var gg = 1; gg <= 18; gg++) {
        var gh = h('div', 'azs-ghost');
        gh.style.gridColumn = String(gg);
        gh.style.gridRow = String(gp);
        grid.appendChild(gh);
      }
    }
    var det = h('div', 'azs-eldet', 'اضغط على عنصر.');
    ELEMENTS.forEach(function (el) {
      var b = h('button', 'azs-cell');
      b.style.gridColumn = String(el.g);
      b.style.gridRow = String(el.p);
      b.title = el.ar + ' (' + el.sym + ')';
      b.appendChild(h('span', 'azs-z', String(el.z)));
      b.appendChild(h('span', 'azs-csym', el.sym));
      var sw = h('span', 'azs-sw' + (el.col === 'gas' ? ' gas' : ''));
      if (el.col !== 'gas') sw.style.background = el.col;
      b.appendChild(sw);
      b.onclick = function () {
        Array.prototype.forEach.call(grid.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on');
        det.innerHTML = '';
        det.appendChild(h('div', null, el.ar + ' (' + el.sym + ') — العدد الذري ' + el.z));
        det.appendChild(h('div', 'azs-row2', 'المجموعة ' + el.g + ' — الدورة ' + el.p));
        det.appendChild(h('div', 'azs-app', 'شكله الحقيقي: ' + el.app + '.'));
        det.appendChild(h('div', 'azs-line', el.use));
        det.appendChild(h('span', 'azs-page', 'المصدر: الكتاب ' + el.page + ' — '));
        var a3 = document.createElement('a');
        a3.href = el.src; a3.target = '_blank'; a3.rel = 'noopener noreferrer';
        a3.className = 'azs-src';
        a3.textContent = 'مصدر الشكل';
        det.appendChild(a3);
      };
      grid.appendChild(b);
    });
    ptc.appendChild(grid);
    ptc.appendChild(h('p', 'azs-legend', 'الترتيب هنا هو ترتيب الجدول الدوري نفسه، لا ترتيب الكتاب. العناصر اللي في المقرر بس هي اللي ظاهرة.'));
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
        var ph = PHASES[r.anim] || null;
        stage.setCap(ph ? ph.caps[0] : r.obs);
        stage.start(r.anim, ph);
        out.appendChild(h('span', 'azs-type', r.type));
        out.appendChild(h('div', 'azs-eq', r.eq));
        out.appendChild(h('p', 'azs-line')).innerHTML = '<b>ما نلاحظه:</b> ' + r.obs;
        out.appendChild(h('p', 'azs-line')).innerHTML = '<b>لماذا يحدث:</b> ' + r.why;
        out.appendChild(h('span', 'azs-page', 'المصدر: الكتاب ' + r.page));
        if (r.real) {
          var rl = h('div', 'azs-real');
          rl.appendChild(h('div', 'azs-h', 'الشكل الحقيقي في المعمل'));
          [['قبل التسخين', r.real.before], ['أثناء التفاعل', r.real.during], ['بعد التفاعل', r.real.after]].forEach(function (row) {
            var ln = h('p', 'azs-line');
            var b = h('b', null, row[0] + ': ');
            ln.appendChild(b);
            ln.appendChild(document.createTextNode(row[1]));
            rl.appendChild(ln);
          });
          if (r.real.safety) {
            var sf = h('p', 'azs-line');
            sf.appendChild(h('b', null, 'سلامة: '));
            sf.appendChild(document.createTextNode(r.real.safety));
            rl.appendChild(sf);
          }
          var srcBox = h('div', 'azs-src');
          srcBox.appendChild(document.createTextNode('مصادر الشكل: '));
          r.real.src.forEach(function (u, i) {
            var a2 = document.createElement('a');
            a2.href = u; a2.target = '_blank'; a2.rel = 'noopener noreferrer';
            a2.textContent = '[' + (i + 1) + ']';
            srcBox.appendChild(a2);
            srcBox.appendChild(document.createTextNode(' '));
          });
          rl.appendChild(srcBox);
          out.appendChild(rl);
        }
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
    root.__azs = { run: run, stage: stage };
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
