/* =====================================================================
   lesson-u1l1.js — صفحة الدرس الأول: أنواع التفاعلات الكيميائية
   الوحدة الأولى — العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي الأزهري
   الترم الأول 2026/2027 — الكتاب ص٢–١٤

   ملف مستقل: لا مكتبات خارجية، لا شبكة، ولا يلمس أي ملف من ملفات المحرك.
   الاستخدام عند الدمج:
     <script src="lesson-u1l1.js"></script>
     <div data-science-widget="lesson-u1-l1"></div>
   أو: AzharScience.widgets['lesson-u1-l1'].mount(el)

   المصدر الوحيد لكل معادلة ورقم صفحة هنا: كتاب العلوم «اكتشف وتعلم» —
   الصف الثالث الإعدادي — الترم الأول 2026/2027 — وزارة التربية والتعليم،
   نسخة الوزارة الرسمية:
   https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/
   Prepratory/Prepratory3/Term1/StudentBook/Science_AR_Prp3_Tr1.pdf
   (صفحة الكتاب المطبوعة = صفحة PDF − ٧)

   قاعدة العرض: كل رمز أو معادلة لاتينية داخل عنصر .azl-ltr
   (direction:ltr; unicode-bidi:isolate) حتى لا ينقلب ترتيبها في سياق RTL.
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.widgets) NS.widgets = {};
  if (!NS.labs) NS.labs = {};

  var ID = 'lesson-u1-l1';
  var LS = 'azhar.u1l1.v1';

  /* ------------------------------ أدوات ------------------------------ */
  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function clr(n) { while (n && n.firstChild) n.removeChild(n.firstChild); return n; }
  /* كل نص لاتيني (معادلة، رمز، صيغة) يمر من هنا */
  function L(txt, cls) {
    var s = document.createElement('span');
    s.className = 'azl-ltr' + (cls ? ' ' + cls : '');
    s.textContent = txt;
    return s;
  }
  function p(cls, txt) { return h('p', cls, txt); }
  function btn(cls, txt, fn) {
    var b = h('button', cls, txt);
    b.type = 'button';
    if (fn) b.addEventListener('click', fn);
    return b;
  }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function sm(x) { x = clamp01(x); return x * x * (3 - 2 * x); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function mix(a, b, k) {
    var pa = hex(a), pb = hex(b);
    return 'rgb(' + Math.round(lerp(pa[0], pb[0], k)) + ',' + Math.round(lerp(pa[1], pb[1], k)) + ',' + Math.round(lerp(pa[2], pb[2], k)) + ')';
  }
  function hex(c) {
    c = c.replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)];
  }
  function rnd(seed) { /* عشوائي ثابت: نفس البذرة = نفس الصورة */
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  /* ------------------------------ الألوان ------------------------------ */
  var C = {
    em: '#0c3a2d', em2: '#15523f', em3: '#1d6b52', gold: '#c8a53c', gold2: '#efdca6',
    cream: '#f7f4ec', paper: '#fff', ink: '#12211b', muted: '#6c7c74', line: '#e6e1d3',
    ok: '#2f7d5d', bad: '#b4452f'
  };

  /* ============================== البيانات ============================== */
  /* أنواع التفاعلات الأربعة — التعريف والصفحة من الكتاب ص٣ (شكل ١) */
  var TYPES = [
    { id: 'combine', ar: 'الاتحاد المباشر', en: 'Direct Combination', page: 'ص٣',
      def: 'تتفاعل فيها مادتان أو أكثر لتكوين مركب جديد.',
      pat: 'A + B → AB', fig: 'شكل ٢', tone: '#2f7d5d',
      ex: 'ماغنسيوم + أكسجين → أكسيد ماغنسيوم' },
    { id: 'decomp', ar: 'الانحلال', en: 'Decomposition', page: 'ص٤–٥',
      def: 'تتفكك فيها بعض المركبات باستخدام نوع من الطاقة كالحرارة أو الضوء إلى مكونات أبسط.',
      pat: 'AB → A + B', fig: 'شكل ٧', tone: '#b4452f',
      ex: 'أكسيد زئبق أحمر + حرارة → زئبق + أكسجين' },
    { id: 'single', ar: 'الإحلال البسيط', en: 'Single Replacement', page: 'ص٥',
      def: 'يحل فيها عنصر محل عنصر آخر في أحد مركباته.',
      pat: 'A + BC → AC + B', fig: 'شكل ٩', tone: '#c8a53c',
      ex: 'خارصين + كبريتات نحاس → كبريتات خارصين + نحاس' },
    { id: 'double', ar: 'الإحلال المزدوج', en: 'Double Replacement', page: 'ص٩',
      def: 'تفاعل بين مركبين أيونيين، غالبًا في محلول مائي، حيث تتبادل الأنيونات والكاتيونات مواضعها فيتكون مركبان جديدان.',
      pat: 'AB + CD → AD + CB', fig: 'شكل ١٨', tone: '#3f6ea8',
      ex: 'هيدروكسيد صوديوم + حمض هيدروكلوريك → ملح + ماء' }
  ];

  /* معمل التفاعلات الستة — كل معادلة وملاحظة ورقم صفحة من الكتاب */
  var LABS = [
    { id: 'mg', type: 'combine', name: 'احتراق شريط ماغنسيوم', page: 'ص٤', fig: 'شكل ٤',
      eq: '2Mg(s) + O₂(g) → 2MgO(s)', cond: 'Δ',
      obs: 'يشتعل الماغنسيوم بسرعة ولهب أبيض ساطع، وتنتج مادة بيضاء من أكسيد الماغنسيوم.',
      why: 'مادتان (ماغنسيوم وأكسجين) اتحدتا لتكوين مركب واحد جديد، فالتفاعل اتحاد مباشر. والضوء الأبيض الساطع دليل على حدوث التفاعل.',
      safety: 'تجنب إطالة النظر للهب: الاحتراق ينتج ضوءًا شديدًا مصحوبًا بأشعة فوق بنفسجية قد تؤذي شبكية العين، لذلك يجب ارتداء نظارات واقية.',
      tone: '#e9e6df', liquid: null },
    { id: 'fe', type: 'combine', name: 'احتراق الصوف الفولاذي', page: 'ص٤', fig: 'شكل ٥',
      eq: '3Fe(s) + 2O₂(g) → Fe₃O₄(s)', cond: 'Δ',
      obs: 'يحترق الصوف الفولاذي (Fe) عند وضعه في لهب بنزن مكونًا شررًا واضحًا، وينتج أكسيد الحديد المغناطيسي (Fe₃O₄) بصفة أساسية.',
      why: 'الحديد اتحد مع الأكسجين مباشرة عند التسخين، والناتج مركب واحد جديد، فهو اتحاد مباشر. لاحظ أن الحديد احتاج لهبًا بينما الماغنسيوم اشتعل بسرعة: الماغنسيوم أكثر نشاطًا.',
      safety: 'الشرر يتطاير لمسافة، فتُسخَّن العينة على صينية معدنية بعيدًا عن الوجه.',
      tone: '#c9ccd0', liquid: null },
    { id: 'cu', type: 'combine', name: 'تسخين سلك نحاس', page: 'ص٤', fig: 'شكل ٦',
      eq: '2Cu(s) + O₂(g) → 2CuO(s)', cond: 'Δ',
      obs: 'لا يحترق النحاس (Cu) بلهب مرئي، بل تتكون على سطحه طبقة سوداء من أكسيد النحاس (CuO).',
      why: 'معظم الفلزات تتحد مع الأكسجين عند تسخينها في الهواء، لكنها تختلف في نشاطها: الماغنسيوم أكثر نشاطًا من الحديد، والحديد أكثر نشاطًا من النحاس.',
      safety: 'السلك يبقى ساخنًا بعد إبعاده عن اللهب، يُترك ليبرد قبل لمسه.',
      tone: '#b87333', liquid: null },
    { id: 'hgo', type: 'decomp', name: 'انحلال أكسيد الزئبق الأحمر', page: 'ص٤–٥', fig: 'شكل ٨',
      eq: '2HgO(s) → 2Hg(l) + O₂(g)↑', cond: 'Δ',
      obs: 'أكسيد الزئبق الأحمر (HgO) يتفكك بالتسخين إلى زئبق (Hg) فضي اللون، وغاز أكسجين (O₂).',
      why: 'مركب واحد تفككت روابطه بالطاقة الحرارية إلى مكونات أبسط، فالتفاعل انحلال حراري، وليس اتحادًا. لاحظ أن الحرارة هنا شرط لبدء التفاعل.',
      safety: 'بخار الزئبق سام، والتجربة تُجرى في مكان جيد التهوية ولا تُكرر في المنزل.',
      tone: '#b8352a', liquid: '#b8352a' },
    { id: 'caco3', type: 'decomp', name: 'انحلال كربونات الكالسيوم', page: 'ص٥', fig: 'شكل ٨ (نفس النوع)',
      eq: 'CaCO₃(s) → CaO(s) + CO₂(g)↑', cond: 'Δ',
      obs: 'كربونات الكالسيوم (CaCO₃) بالتسخين تنحل إلى أكسيد الكالسيوم (CaO) وغاز ثاني أكسيد الكربون (CO₂).',
      why: 'مركب واحد أعطى مادتين مختلفتين بالحرارة، فالنوع انحلال. هذا هو ما يحدث في أفران الجير.',
      safety: 'أكسيد الكالسيوم الناتج مادة كاوية، لا تُلمس باليد.',
      tone: '#eceae4', liquid: '#eceae4' },
    { id: 'zncuso4', type: 'single', name: 'خارصين في كبريتات النحاس', page: 'ص٨', fig: 'شكل ١٦',
      eq: 'Zn(s) + CuSO₄(aq) → ZnSO₄(aq) + Cu(s)↓', cond: '',
      obs: 'يزول لون المحلول الأزرق تدريجيًا، ويترسب النحاس الأحمر (Cu) على ساق الخارصين.',
      why: 'الخارصين أكثر نشاطًا من النحاس، فيحل محل النحاس في محلول كبريتات النحاس (الفلز المتقدم في المتسلسلة يحل محل الفلز اللاحق في محاليل أملاحه). وفي الوقت نفسه: الخارصين يفقد إلكترونين فيتأكسد ويعمل عاملًا مختزلًا، وأيون النحاس يكتسبهما فيُختزل (ص١٢).',
      safety: 'المحلول ملوّن ويلطخ الملابس، والأملاح الناتجة تُجمع ولا تُصب في الحوض.',
      tone: '#8f9ea6', liquid: '#2f7fd0' }
  ];

  /* متسلسلة النشاط الكيميائي — شكل ١٢ ص٦ بالترتيب نفسه */
  var SERIES = [
    { sym: 'K', ar: 'البوتاسيوم', band: 0 },
    { sym: 'Na', ar: 'الصوديوم', band: 0 },
    { sym: 'Li', ar: 'الليثيوم', band: 0 },
    { sym: 'Ba', ar: 'الباريوم', band: 0 },
    { sym: 'Ca', ar: 'الكالسيوم', band: 0 },
    { sym: 'Mg', ar: 'الماغنسيوم', band: 1 },
    { sym: 'Al', ar: 'الألومنيوم', band: 1 },
    { sym: 'Zn', ar: 'الخارصين', band: 1 },
    { sym: 'Fe', ar: 'الحديد', band: 1 },
    { sym: 'Sn', ar: 'القصدير', band: 1 },
    { sym: 'Pb', ar: 'الرصاص', band: 1 },
    { sym: 'H', ar: 'الهيدروجين', band: 2 },
    { sym: 'Cu', ar: 'النحاس', band: 3 },
    { sym: 'Hg', ar: 'الزئبق', band: 3 },
    { sym: 'Ag', ar: 'الفضة', band: 3 },
    { sym: 'Pt', ar: 'البلاتين', band: 4 },
    { sym: 'Au', ar: 'الذهب', band: 4 }
  ];
  var BANDS = [
    { ar: 'الأكثر نشاطًا', c: '#b4452f' },
    { ar: 'متوسطة النشاط', c: '#d6a92c' },
    { ar: 'مرجع للمقارنة', c: '#2f7d5d' },
    { ar: 'الأقل نشاطًا', c: '#3f6ea8' },
    { ar: 'عناصر غير نشطة', c: '#5b5f66' }
  ];
  function rank(sym) {
    for (var i = 0; i < SERIES.length; i++) if (SERIES[i].sym === sym) return i;
    return -1;
  }

  /* الجدول الدوري: ٢١ عنصرًا تظهر في مقرر الترم الأول.
     الموضع (المجموعة/الدورة) والعدد الذري من الجدول الدوري القياسي،
     وليس من الكتاب: الكتاب لا يعرض جدولًا دوريًا في هذا الدرس. */
  var ELEMENTS = [
    { sym: 'H', z: 1, g: 1, p: 1, ar: 'هيدروجين', c: 'gas', app: 'غاز عديم اللون', note: 'غاز يتصاعد عند إحلال فلز محل هيدروجين الحمض أو الماء (ص٥، ص٧)' },
    { sym: 'Li', z: 3, g: 1, p: 2, ar: 'ليثيوم', c: '#e6e7e4', app: 'أبيض فضي', note: 'في متسلسلة النشاط (ص٦)' },
    { sym: 'C', z: 6, g: 14, p: 2, ar: 'كربون', c: '#2b2b2b', app: 'الجرافيت أسود لامع، والماس شفاف', note: 'يظهر في الوحدة في درس الاحتراق والتلوث' },
    { sym: 'O', z: 8, g: 16, p: 2, ar: 'أكسجين', c: 'gas', app: 'غاز عديم اللون', note: 'يتحد مع الفلزات عند التسخين (ص٤)' },
    { sym: 'Na', z: 11, g: 1, p: 3, ar: 'صوديوم', c: '#e2e4e2', app: 'أبيض فضي معدني', note: 'يحل محل هيدروجين الماء (ص٧)' },
    { sym: 'Mg', z: 12, g: 2, p: 3, ar: 'ماغنسيوم', c: '#cfd2d1', app: 'صلب رمادي لامع', note: 'يشتعل بلهب أبيض ساطع، ويحل محل هيدروجين الحمض (ص٤–٥)' },
    { sym: 'Al', z: 13, g: 13, p: 3, ar: 'ألومنيوم', c: '#d5d8da', app: 'رمادي فضي معدني', note: 'طبقة أكسيد عازلة تُبطئ تفاعله مع الحمض (ص٧)، ويحل محل الفضة في تنظيفها (ص٩)' },
    { sym: 'S', z: 16, g: 16, p: 3, ar: 'كبريت', c: '#e8d84a', app: 'أصفر ليموني', note: 'في كبريتات النحاس (ص٨) وكبريتيد الفضة الأسود (ص٩)' },
    { sym: 'Cl', z: 17, g: 17, p: 3, ar: 'كلور', c: '#cfe08a', app: 'غاز أصفر مخضر باهت', note: 'في حمض الهيدروكلوريك وكلوريد الصوديوم (ص٥، ص١١)' },
    { sym: 'K', z: 19, g: 1, p: 4, ar: 'بوتاسيوم', c: '#dde4e8', app: 'أبيض فضي', note: 'في متسلسلة النشاط (ص٦)' },
    { sym: 'Ca', z: 20, g: 2, p: 4, ar: 'كالسيوم', c: '#e0ddd0', app: 'أبيض فضي بمسحة صفراء باهتة', note: 'كربونات الكالسيوم تنحل بالحرارة (ص٥)' },
    { sym: 'Fe', z: 26, g: 8, p: 4, ar: 'حديد', c: '#b9bcc0', app: 'لامع معدني بمسحة رمادية', note: 'يحترق مكونًا أكسيد الحديد المغناطيسي (ص٤)، ويظهر في النشاط ٣ (ص٦)' },
    { sym: 'Cu', z: 29, g: 11, p: 4, ar: 'نحاس', c: '#b87333', app: 'برتقالي محمرّ لامع', note: 'يتكون على سطحه أكسيد أسود (ص٤)، ويحل الخارصين محله (ص٨)' },
    { sym: 'Zn', z: 30, g: 12, p: 4, ar: 'خارصين', c: '#c9cdd0', app: 'رمادي فضي', note: 'يحل محل النحاس في محلول كبريتات النحاس (ص٨)، ويتأكسد فيعمل عاملًا مختزلًا (ص١٢)' },
    { sym: 'Ag', z: 47, g: 11, p: 5, ar: 'فضة', c: '#e3e3e0', app: 'معدن أبيض لامع', note: 'يترسب كلوريد الفضة الأبيض (ص١١)' },
    { sym: 'Sn', z: 50, g: 14, p: 5, ar: 'قصدير', c: '#dfe1e0', app: 'أبيض فضي', note: 'في متسلسلة النشاط (ص٦)' },
    { sym: 'Ba', z: 56, g: 2, p: 6, ar: 'باريوم', c: '#d9d6c4', app: 'رمادي فضي', note: 'في متسلسلة النشاط (ص٦)' },
    { sym: 'Pt', z: 78, g: 10, p: 6, ar: 'بلاتين', c: '#d8d8d3', app: 'أبيض فضي', note: 'من العناصر غير النشطة (ص٦)' },
    { sym: 'Au', z: 79, g: 11, p: 6, ar: 'ذهب', c: '#d4af37', app: 'أصفر معدني', note: 'من العناصر غير النشطة (ص٦)' },
    { sym: 'Hg', z: 80, g: 12, p: 6, ar: 'زئبق', c: '#d7d9dc', app: 'سائل فضي لامع', note: 'أكسيده الأحمر ينحل بالتسخين (ص٤–٥)' },
    { sym: 'Pb', z: 82, g: 14, p: 6, ar: 'رصاص', c: '#9aa0a6', app: 'رمادي معدني', note: 'في متسلسلة النشاط (ص٦) وفي أسئلة الدرس (ص١٤)' }
  ];

  /* الإحلال المزدوج: ثلاث خلطات من الكتاب */
  var MIXES = [
    { id: 'naoh-hcl', a: 'هيدروكسيد صوديوم', b: 'حمض هيدروكلوريك', page: 'ص١٠', fig: 'شكل ١٩',
      eq: 'NaOH(aq) + HCl(aq) → NaCl(aq) + H₂O(l)', cond: 'dil',
      kind: 'تعادل', label: 'حمض + قلوي',
      obs: 'يتحول لون دليل اليونيفرسال إلى الأخضر عند نقطة التعادل، وينتج ملح الطعام والماء.',
      why: 'مركب أيوني (قاعدة) ومركب أيوني (حمض) تبادلا الأيونات: الصوديوم أخذ الكلور، والهيدروجين أخذ الهيدروكسيد فكوّن الماء. التفاعل بين حمض وقلوي يسمى تعادلًا.' },
    { id: 'na2co3-hcl', a: 'كربونات صوديوم', b: 'حمض هيدروكلوريك', page: 'ص١٠', fig: 'شكل ٢١',
      eq: 'Na₂CO₃(s) + 2HCl(aq) → 2NaCl(aq) + H₂O(l) + CO₂(g)↑', cond: 'dil',
      kind: 'إحلال مزدوج', label: 'حمض + ملح',
      obs: 'يتصاعد غاز ثاني أكسيد الكربون (CO₂) بفقاعات، وينتج كلوريد الصوديوم والماء.',
      why: 'تبادلت الأيونات مواضعها، فتكوّن حمض الكربونيك (H₂CO₃) الذي ينحل إلى ماء وثاني أكسيد كربون. تصاعد الغاز دليل ملاحظ على حدوث التفاعل.' },
    { id: 'agno3-nacl', a: 'نترات فضة', b: 'كلوريد صوديوم', page: 'ص١١', fig: 'شكل ٢٢',
      eq: 'AgNO₃(aq) + NaCl(aq) → NaNO₃(aq) + AgCl(s)↓', cond: '',
      kind: 'ترسيب', label: 'ملح + ملح',
      obs: 'يتكون راسب أبيض من كلوريد الفضة (AgCl) لا يذوب في الماء، ويتحول إلى اللون البنفسجي بعد فترة من تعرضه للضوء.',
      why: 'الفضة أخذت الكلور فكوّنت كلوريد الفضة، وهو مركب غير ذائب في الماء فيظهر راسبًا. هذا هو تفاعل الترسيب، ويُستخدم في معالجة الماء العسر.' }
  ];

  /* مصطلحات الدرس — كما هي مطبوعة في ص٢ (عربي + إنجليزي) */
  var TERMS = [
    ['التفاعل الكيميائي', 'Chemical Reaction'],
    ['متسلسلة النشاط الكيميائي', 'Chemical Reactivity Series'],
    ['تفاعلات الاتحاد المباشر', 'Direct Combination Reactions'],
    ['تفاعلات الانحلال', 'Decomposition Reactions'],
    ['تفاعلات الإحلال البسيط', 'Single Replacement Reactions'],
    ['تفاعلات الإحلال المزدوج', 'Double Replacement Reactions'],
    ['تفاعلات التعادل', 'Neutralization Reactions'],
    ['تفاعلات الاحتراق', 'Combustion Reactions'],
    ['دليل اليونيفرسال', 'Universal Indicator'],
    ['تفاعلات الأكسدة والاختزال', 'Redox Reactions'],
    ['عامل مؤكسد', 'Oxidizing Agent'],
    ['عامل مختزل', 'Reducing Agent']
  ];

  /* أسئلة سريعة — من أسئلة تقييم الدرس ص١٤ */
  var QUIZ = [
    { q: 'احتراق سلك تنظيف الأواني المصنوع من الحديد في الهواء يُعد أحد تفاعلات…', page: 'ص١٤',
      opts: ['الاتحاد المباشر', 'الانحلال الحراري', 'الإحلال البسيط', 'الإحلال المزدوج'], ans: 0,
      why: 'الحديد اتحد مع أكسجين الهواء فكوّن مركبًا واحدًا جديدًا هو أكسيد الحديد، فهو اتحاد مباشر.' },
    { q: 'التفاعلان: 2Na + 2H₂O → 2NaOH + H₂↑ ، و NaOH + HCl → NaCl + H₂O. أي العبارات صحيح؟', page: 'ص١٤',
      opts: ['التفاعلان من تفاعلات الإحلال البسيط', 'التفاعلان من تفاعلات الإحلال المزدوج',
        'التفاعل الأول إحلال بسيط، والتفاعل الثاني إحلال مزدوج', 'التفاعل الأول إحلال مزدوج، والتفاعل الثاني إحلال بسيط'], ans: 2,
      why: 'الصوديوم عنصر حل محل هيدروجين الماء، فهو إحلال بسيط. وفي الثاني تبادل مركبان أيونيان مواضعهما، فهو إحلال مزدوج.' },
    { q: 'ما الغاز المتصاعد عند تسخين أكسيد الزئبق الأحمر؟', page: 'ص١٤',
      opts: ['الأكسجين', 'الهيدروجين', 'النيتروجين', 'ثاني أكسيد الكربون'], ans: 0,
      why: 'انحلال أكسيد الزئبق يعطي زئبقًا وأكسجين: 2HgO → 2Hg + O₂.' },
    { q: 'عند غمر ساق من الخارصين في محلول كبريتات النحاس، فإن الخارصين…', page: 'ص١٤',
      opts: ['يتأكسد', 'يُختزل', 'يصبح أزرق اللون', 'يترسب في المحلول'], ans: 0,
      why: 'ذرة الخارصين تفقد إلكترونين وتتحول إلى أيون خارصين موجب، وفقد الإلكترونات هو التأكسد، ويكون الخارصين العامل المختزل.' },
    { q: 'إذا وضعت قطعًا صغيرة من النحاس والخارصين والفضة في حمض الهيدروكلوريك المخفف، فأيها يتصاعد منه الهيدروجين؟', page: 'ص٧، ص١٤',
      opts: ['الخارصين وحده', 'النحاس وحده', 'الفضة وحدها', 'الثلاثة معًا'], ans: 0,
      why: 'الخارصين يسبق الهيدروجين في متسلسلة النشاط فيحل محله، أما النحاس والفضة فيقعان بعد الهيدروجين فلا يتفاعلان مع الأحماض المخففة.' }
  ];
  /* ================================ التنسيق ================================ */
  var CSS = [
    /* الحاوية */
    '.azl{--em:#0c3a2d;--em2:#15523f;--em3:#1d6b52;--gold:#c8a53c;--gold2:#efdca6;',
    '--cream:#f7f4ec;--paper:#fff;--ink:#12211b;--muted:#6c7c74;--line:#e6e1d3;--ok:#2f7d5d;--bad:#b4452f;',
    '--deep:#08251c;font-family:"Cairo","Segoe UI",Tahoma,"Noto Naskh Arabic",sans-serif;',
    'color:var(--ink);direction:rtl;text-align:right;background:var(--cream);border-radius:22px;',
    'padding:0 0 26px;box-shadow:0 24px 60px -30px rgba(8,37,28,.45);overflow:hidden;overflow:clip;position:relative;}',
    '.azl *,.azl *::before,.azl *::after{box-sizing:border-box;}',
    '.azl button{font-family:inherit;}',
    '.azl-ltr{direction:ltr;unicode-bidi:isolate;display:inline-block;font-family:"Segoe UI",Tahoma,sans-serif;',
    'font-weight:700;letter-spacing:.2px;}',

    /* الغلاف */
    '.azl-hero{position:relative;padding:26px 26px 22px;color:#f2f7f4;',
    'background:radial-gradient(120% 140% at 100% 0%,#1d6b52 0%,#0c3a2d 45%,#08251c 100%);overflow:hidden;}',
    '.azl-hero::after{content:"";position:absolute;inset:auto -60px -120px auto;width:340px;height:340px;border-radius:50%;',
    'background:radial-gradient(circle,rgba(200,165,60,.22),transparent 62%);}',
    '.azl-hero::before{content:"";position:absolute;inset:0;background-image:',
    'linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);',
    'background-size:26px 26px;mask-image:linear-gradient(180deg,rgba(0,0,0,.7),transparent 78%);}',
    '.azl-hero>*{position:relative;}',
    '.azl-kicker{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;color:var(--gold2);}',
    '.azl-kicker .dot{width:7px;height:7px;border-radius:50%;background:var(--gold);box-shadow:0 0 0 4px rgba(200,165,60,.18);}',
    '.azl-hero h1{margin:10px 0 6px;font-size:clamp(22px,3.4vw,34px);line-height:1.35;font-weight:800;letter-spacing:-.2px;}',
    '.azl-hero h1 em{font-style:normal;color:var(--gold2);}',
    '.azl-hero .sub{margin:0;font-size:13.5px;line-height:1.9;color:#cfe2d9;max-width:62ch;}',
    '.azl-meta{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;}',
    '.azl-meta span{background:rgba(255,255,255,.09);border:1px solid rgba(239,220,166,.28);color:#eaf3ee;',
    'font-size:11.5px;padding:5px 10px;border-radius:999px;}',
    '.azl-goals{display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:8px;margin-top:16px;}',
    '.azl-goal{display:flex;gap:9px;align-items:flex-start;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);',
    'border-radius:13px;padding:9px 11px;font-size:12px;line-height:1.75;color:#e4efe9;}',
    '.azl-goal b{color:var(--gold2);font-weight:800;flex:0 0 auto;}',

    /* شريط التقدم */
    '.azl-prog{display:flex;align-items:center;gap:10px;padding:12px 26px;background:#0b3226;color:#cfe2d9;',
    'border-top:1px solid rgba(255,255,255,.07);font-size:12px;}',
    '.azl-prog .bar{flex:1;height:7px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden;}',
    '.azl-prog .bar i{display:block;height:100%;width:0;border-radius:99px;',
    'background:linear-gradient(90deg,#c8a53c,#efdca6);transition:width .5s ease;}',
    '.azl-prog .num{font-variant-numeric:tabular-nums;font-weight:800;color:var(--gold2);}',

    /* شريط الأقسام */
    '.azl-nav{position:sticky;top:0;z-index:20;display:flex;gap:6px;overflow-x:auto;padding:10px 16px;',
    'background:var(--cream);border-bottom:1px solid var(--line);box-shadow:0 6px 12px -10px rgba(12,58,45,.45);',
    'scrollbar-width:thin;}',
    '.azl-nav button{flex:0 0 auto;border:1px solid var(--line);background:var(--paper);color:var(--em2);',
    'font-size:12px;font-weight:700;padding:7px 12px;border-radius:999px;cursor:pointer;transition:.18s;white-space:nowrap;}',
    '.azl-nav button:hover{border-color:var(--gold);background:#fdf8e9;}',
    '.azl-nav button.on{background:var(--em);color:#fff;border-color:var(--em);}',
    '.azl-nav button .n{color:var(--gold);margin-inline-end:4px;font-variant-numeric:tabular-nums;}',
    '.azl-nav button.on .n{color:var(--gold2);}',

    /* الأقسام */
    '.azl-sec{padding:26px 26px 4px;scroll-margin-top:80px;}',
    '.azl-sec+.azl-sec{border-top:1px dashed var(--line);margin-top:18px;}',
    '.azl-h{display:flex;align-items:center;gap:10px;margin:0 0 4px;}',
    '.azl-h .k{flex:0 0 auto;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;',
    'background:linear-gradient(150deg,#15523f,#0c3a2d);color:var(--gold2);font-size:13px;font-weight:800;}',
    '.azl-h h2{margin:0;font-size:clamp(17px,2.2vw,21px);color:var(--em);font-weight:800;line-height:1.5;}',
    '.azl-h .tag{margin-inline-start:auto;font-size:11px;color:var(--muted);border:1px solid var(--line);',
    'background:var(--paper);padding:4px 9px;border-radius:999px;white-space:nowrap;}',
    '.azl-lead{margin:8px 0 14px;font-size:13.5px;line-height:1.95;color:#3c4a43;}',
    '.azl-lead b{color:var(--em2);}',

    /* لوحات */
    '.azl-card{background:var(--paper);border:1px solid var(--line);border-radius:18px;padding:16px;',
    'box-shadow:0 10px 26px -22px rgba(8,37,28,.5);}',
    '.azl-grid{display:grid;gap:12px;}',
    '.azl-g2{grid-template-columns:repeat(auto-fit,minmax(230px,1fr));}',
    '.azl-g3{grid-template-columns:repeat(auto-fit,minmax(165px,1fr));}',
    '.azl-muted{color:var(--muted);font-size:12px;line-height:1.85;}',

    /* شجرة الأنواع */
    '.azl-types{display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:10px;}',
    '.azl-type{position:relative;border:1px solid var(--line);border-radius:16px;padding:13px 13px 11px;background:var(--paper);',
    'cursor:pointer;transition:.2s;overflow:hidden;}',
    '.azl-type::before{content:"";position:absolute;inset:0 auto 0 0;width:4px;background:var(--tone);opacity:.85;}',
    '.azl-type:hover{transform:translateY(-2px);box-shadow:0 14px 26px -20px rgba(8,37,28,.6);}',
    '.azl-type.on{border-color:var(--tone);box-shadow:0 0 0 3px color-mix(in srgb,var(--tone) 18%,transparent);}',
    '.azl-type .tt{font-size:14.5px;font-weight:800;color:var(--em);display:flex;align-items:center;gap:6px;}',
    '.azl-type .en{font-size:10.5px;color:var(--muted);direction:ltr;unicode-bidi:isolate;display:block;margin-top:2px;}',
    '.azl-type .pat{margin-top:9px;background:var(--cream);border:1px solid var(--line);border-radius:11px;padding:7px;text-align:center;}',
    '.azl-type .pat .azl-ltr{font-size:15px;color:var(--em2);}',
    '.azl-type .pg{display:inline-block;margin-top:8px;font-size:10.5px;color:var(--muted);border:1px solid var(--line);',
    'background:var(--cream);border-radius:999px;padding:2px 8px;}',
    '.azl-type .def{font-size:12px;line-height:1.8;color:#42504a;margin:8px 0 0;}',

    /* المسرح */
    '.azl-stage{position:relative;border-radius:18px;overflow:hidden;background:#071e17;',
    'box-shadow:inset 0 0 0 1px rgba(255,255,255,.06);}',
    '.azl-stage canvas{display:block;width:100%;height:auto;aspect-ratio:16/9;}',
    '@media(max-width:620px){.azl-stage canvas{aspect-ratio:4/3;}}',
    '.azl-cap{position:absolute;inset-inline:0;bottom:0;padding:12px 14px;font-size:12.5px;line-height:1.8;',
    'color:#eaf3ee;background:linear-gradient(0deg,rgba(4,18,14,.92),rgba(4,18,14,.55) 60%,transparent);}',
    '.azl-cap b{color:var(--gold2);}',
    '.azl-badge{position:absolute;top:10px;inset-inline-start:10px;display:flex;gap:6px;flex-wrap:wrap;}',
    '.azl-badge span{background:rgba(4,18,14,.62);border:1px solid rgba(239,220,166,.3);color:#f0f6f2;',
    'font-size:10.5px;padding:4px 8px;border-radius:999px;backdrop-filter:blur(4px);}',

    /* الرف */
    '.azl-rail{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 0;}',
    '.azl-chip{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--line);background:var(--paper);',
    'border-radius:13px;padding:8px 11px;font-size:12.5px;font-weight:700;color:var(--em2);cursor:grab;',
    'user-select:none;-webkit-user-select:none;touch-action:none;transition:.15s;position:relative;}',
    '.azl-chip:hover{border-color:var(--gold);background:#fdf8e9;}',
    '.azl-chip.sel{border-color:var(--em);box-shadow:0 0 0 3px rgba(21,82,63,.16);background:#eef5f1;}',
    '.azl-chip .sw{width:11px;height:11px;border-radius:4px;flex:0 0 auto;box-shadow:inset 0 0 0 1px rgba(0,0,0,.16);}',
    '.azl-chip[disabled]{opacity:.42;cursor:not-allowed;}',
    '.azl-ghost{position:fixed;z-index:9999;pointer-events:none;transform-origin:center;',
    'box-shadow:0 18px 34px -14px rgba(0,0,0,.5);opacity:.96;}',
    '.azl-drop{outline:2px dashed transparent;outline-offset:4px;transition:.15s;}',
    '.azl-drop.hot{outline-color:var(--gold);background:#fdf8e9;}',

    /* المعمل */
    '.azl-lab{display:grid;grid-template-columns:1fr;gap:12px;}',
    '@media(min-width:900px){.azl-lab{grid-template-columns:1.55fr .95fr;}}',
    '.azl-side{display:flex;flex-direction:column;gap:10px;}',
    '.azl-pick{display:flex;flex-wrap:wrap;gap:7px;}',
    '.azl-btn{border:0;border-radius:12px;background:var(--em);color:#fff;font-size:13px;font-weight:800;',
    'padding:10px 16px;cursor:pointer;transition:.18s;}',
    '.azl-btn:hover{background:var(--em3);}',
    '.azl-btn.ghost{background:transparent;border:1px solid var(--line);color:var(--em2);}',
    '.azl-btn.gold{background:var(--gold);color:#3a2c05;}',
    '.azl-btn:disabled{opacity:.45;cursor:not-allowed;}',
    '.azl-eq{direction:ltr;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 5px;background:#f2f6f3;',
    'border:1px solid #d9e6df;border-radius:13px;padding:11px 8px;font-size:clamp(13px,2.3vw,18px);font-weight:800;',
    'color:var(--em);letter-spacing:.3px;line-height:1.9;}',
    '.azl-arrw{display:inline-flex;flex-direction:column;align-items:center;line-height:1;margin:0 2px;}',
    '.azl-arrw .c{font-size:.6em;color:var(--bad);font-weight:800;letter-spacing:0;}',
    '.azl-arrw .a{font-size:1em;color:var(--em);}',
    '.azl-eq .cond{color:var(--bad);font-size:.7em;vertical-align:.35em;margin:0 3px;}',
    '.azl-obs{font-size:12.5px;line-height:1.9;color:#33413a;}',
    '.azl-obs b{color:var(--em2);}',
    '.azl-src{display:inline-block;margin-top:6px;font-size:10.5px;color:var(--muted);border:1px solid var(--line);',
    'border-radius:999px;padding:3px 8px;background:var(--cream);}',
    '.azl-warn{display:flex;gap:8px;align-items:flex-start;background:#fdf3ef;border:1px solid #f0d6cb;border-radius:12px;',
    'padding:9px 11px;font-size:12px;line-height:1.8;color:#8a3a27;}',
    '.azl-warn b{flex:0 0 auto;}',

    /* خطوات */
    '.azl-steps{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 0;}',
    '.azl-step{flex:1 1 90px;border:1px solid var(--line);border-radius:11px;padding:6px 8px;font-size:11px;',
    'color:var(--muted);background:var(--paper);transition:.2s;text-align:center;}',
    '.azl-step.on{border-color:var(--em);color:var(--em);font-weight:800;background:#eef5f1;}',
    '.azl-step.done{border-color:#cbe7d9;color:var(--ok);background:#eef7f2;}',

    /* متسلسلة النشاط */
    '.azl-series{display:grid;grid-template-columns:1fr;gap:10px;}',
    '@media(min-width:820px){.azl-series{grid-template-columns:1fr 260px;}}',
    '.azl-ladder{display:flex;flex-direction:column;gap:2px;}',
    '.azl-rung{display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:10px;',
    'background:var(--paper);padding:3px 8px;font-size:11.5px;transition:.18s;position:relative;}',
    '.azl-rung .band{width:4px;height:16px;border-radius:99px;flex:0 0 auto;}',
    '.azl-rung .sym{font-size:12.5px;color:var(--em);width:26px;}',
    '.azl-rung .nm{flex:1;color:#3c4a43;}',
    '.azl-rung .pos{font-size:10px;color:var(--muted);font-variant-numeric:tabular-nums;}',
    '.azl-rung.hi{background:#fdf8e9;border-color:var(--gold);box-shadow:0 0 0 3px rgba(200,165,60,.14);}',
    '.azl-rung.ref{border-style:dashed;border-color:#9dc3b3;background:#f2f8f5;}',
    '.azl-rung.lose{opacity:.45;}',
    '.azl-legend{display:flex;flex-direction:column;gap:5px;font-size:11px;color:#4a5851;}',
    '.azl-legend i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-inline-end:6px;}',

    /* جدول العناصر */
    '.azl-ptwrap{overflow-x:auto;padding-bottom:6px;direction:ltr;}',
    '.azl-pt{display:grid;grid-template-columns:repeat(18,minmax(34px,1fr));gap:3px;direction:ltr;min-width:640px;}',
    '.azl-pt{display:grid;grid-template-columns:repeat(18,minmax(30px,1fr));grid-template-rows:14px repeat(6,minmax(30px,1fr));gap:3px;direction:ltr;min-width:660px;}',
    '.azl-gnum{font-size:9px;color:#9aa79f;text-align:center;line-height:1;font-variant-numeric:tabular-nums;}',
    '.azl-slotc{border:1px dashed #ece7da;border-radius:7px;background:rgba(255,255,255,.55);}',
    '.azl-cell{border:1px solid var(--line);background:var(--paper);border-radius:8px;padding:4px 2px 3px;',
    'display:flex;flex-direction:column;align-items:center;gap:1px;cursor:pointer;transition:.15s;position:relative;}',
    '.azl-cell:hover{transform:translateY(-2px);border-color:var(--gold);}',
    '.azl-cell .z{font-size:8.5px;color:var(--muted);line-height:1;font-variant-numeric:tabular-nums;}',
    '.azl-cell .s{font-size:12px;font-weight:800;color:var(--em);line-height:1.1;direction:ltr;}',
    '.azl-cell .sw{width:100%;height:3px;border-radius:99px;margin-top:1px;}',
    '.azl-cell.on{border-color:var(--em);background:#eef5f1;box-shadow:0 0 0 3px rgba(21,82,63,.14);}',
    '.azl-cell.gas .sw{background:repeating-linear-gradient(90deg,#b9c6c0 0 2px,transparent 2px 4px);}',
    /* موبايل: نسخة مضغوطة تعرض الـ٢١ كلهم من غير سكرول أفقي */
    '.azl-pt-mnote{display:none;}',
    '@media (max-width:620px){.azl-pt-empty{display:none;}}',
    '@media (max-width:620px){',
    '.azl-ptwrap{overflow:visible;padding-bottom:0;}',
    '.azl-pt{grid-template-columns:repeat(7,minmax(0,1fr));grid-template-rows:none;min-width:0;gap:5px;}',
    '.azl-pt .azl-gnum,.azl-pt .azl-slotc{display:none;}',
    '.azl-pt .azl-cell{grid-column:auto!important;grid-row:auto!important;padding:7px 3px 6px;border-radius:9px;min-height:52px;justify-content:center;}',
    '.azl-pt .azl-cell .s{font-size:13px;}',
    '.azl-pt .azl-cell .z{font-size:8.5px;}',
    '.azl-pt-mnote{display:block;margin:0 0 8px;}',
    '}',
    '.azl-eldet{margin-top:10px;border:1px solid var(--line);border-radius:14px;padding:12px;background:var(--cream);',
    'font-size:12.5px;line-height:1.85;color:#33413a;min-height:74px;}',
    '.azl-eldet .nm{font-size:16px;font-weight:800;color:var(--em);}',

    /* المعادلات */
    '.azl-tiles{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;direction:ltr;margin:8px 0;}',
    '.azl-tile{border:1px solid var(--line);background:var(--paper);border-radius:12px;padding:6px 4px 4px;text-align:center;min-width:62px;}',
    '.azl-tile .f{display:block;font-size:16px;font-weight:800;color:var(--em);margin-bottom:5px;}',
    '.azl-tile .row{display:flex;align-items:center;justify-content:center;gap:3px;}',
    '.azl-tile button{width:20px;height:20px;border-radius:6px;border:1px solid var(--line);background:var(--cream);',
    'color:var(--em);font-size:14px;font-weight:800;line-height:1;cursor:pointer;padding:0;}',
    '.azl-tile button:hover{background:var(--gold2);border-color:var(--gold);}',
    '.azl-tile .v{min-width:18px;font-size:15px;font-weight:800;color:var(--gold);font-variant-numeric:tabular-nums;}',
    '.azl-tile.plus{border:0;background:transparent;min-width:26px;font-size:16px;color:var(--muted);}',
    '.azl-tally{width:100%;border-collapse:collapse;font-size:12px;margin:6px 0 0;}',
    '.azl-tally th,.azl-tally td{border:1px solid var(--line);padding:5px 6px;text-align:center;}',
    '.azl-tally th{background:var(--cream);color:var(--em2);font-size:11px;font-weight:800;}',
    '.azl-tally td.el{direction:ltr;font-weight:800;color:var(--em);}',
    '.azl-tally tr.eq td.num{color:var(--ok);font-weight:800;}',
    '.azl-tally tr.neq td.num{color:var(--bad);font-weight:800;}',

    /* ألعاب/اختيار */
    '.azl-opts{display:grid;gap:7px;margin-top:8px;}',
    '.azl-opt{text-align:right;border:1px solid var(--line);background:var(--cream);border-radius:12px;padding:10px 12px;',
    'font-size:12.5px;line-height:1.7;cursor:pointer;color:var(--ink);transition:.15s;}',
    '.azl-opt:hover{background:#fff;border-color:var(--em3);}',
    '.azl-opt.ok{background:#e8f4ee;border-color:var(--ok);color:#1d5a41;font-weight:700;}',
    '.azl-opt.bad{background:#fbeae5;border-color:var(--bad);color:#8f3323;}',
    '.azl-opt[disabled]{cursor:default;}',
    '.azl-fb{margin-top:9px;border-radius:12px;padding:10px 12px;font-size:12.5px;line-height:1.85;display:none;}',
    '.azl-fb.show{display:block;}',
    '.azl-fb.ok{background:#eef7f2;border:1px solid #cbe7d9;color:#1d5b43;}',
    '.azl-fb.bad{background:#fdf3ef;border:1px solid #f0d6cb;color:#8a3a27;}',

    /* الأكسدة والاختزال */
    '.azl-redox{display:grid;grid-template-columns:1fr;gap:10px;}',
    '@media(min-width:820px){.azl-redox{grid-template-columns:1.3fr 1fr;}}',
    '.azl-half{direction:ltr;unicode-bidi:isolate;background:var(--cream);border:1px solid var(--line);border-radius:12px;',
    'padding:8px 10px;font-size:13px;font-weight:800;color:var(--em);text-align:center;}',
    '.azl-half small{display:block;font-size:10.5px;color:var(--muted);font-weight:600;margin-top:2px;direction:rtl;}',

    /* المصطلحات */
    '.azl-terms{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:6px;}',
    '.azl-term{display:flex;align-items:baseline;gap:6px;border:1px solid var(--line);border-radius:10px;padding:6px 9px;',
    'font-size:11.5px;background:var(--paper);}',
    '.azl-term b{color:var(--em);font-weight:800;}',
    '.azl-term span{color:var(--muted);font-size:10.5px;}',

    /* الختام */
    '.azl-foot{padding:22px 26px 6px;border-top:1px solid var(--line);margin-top:18px;font-size:11.5px;color:var(--muted);line-height:1.9;}',
    '.azl-foot a{color:var(--em2);word-break:break-all;}',
    '.azl-stamp{display:inline-flex;align-items:center;gap:6px;border:1px dashed var(--gold);color:#8a6f1f;',
    'background:#fdf8e9;border-radius:999px;padding:5px 10px;font-size:11px;margin-bottom:8px;}',
    '.azl-toast{position:fixed;inset-inline:50%;bottom:22px;transform:translate(50%,20px);background:#0c3a2d;color:#fff;',
    'padding:10px 16px;border-radius:999px;font-size:12.5px;font-weight:700;opacity:0;transition:.25s;z-index:9998;pointer-events:none;}',
    '.azl-toast.on{opacity:1;transform:translate(50%,0);}',
    '@media(max-width:620px){.azl-hero{padding:20px 16px 16px;}.azl-sec{padding:20px 16px 2px;}.azl-prog{padding:10px 16px;}}'
  ].join('');
  /* ============================ محرك الرسم ٢.٥D ============================ */
  /* كل مشهد مرسوم تحليليًّا من الزمن: نفس اللحظة = نفس الصورة، مفيش صور خارجية. */
  function prand(i, salt) {
    var s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
    return s - Math.floor(s);
  }
  function rr(ctx, x, y, w, hh, r) {
    r = Math.min(r, w / 2, hh / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + hh, r);
    ctx.arcTo(x + w, y + hh, x, y + hh, r);
    ctx.arcTo(x, y + hh, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function sphere(ctx, x, y, r, col, glow) {
    if (glow) {
      var g0 = ctx.createRadialGradient(x, y, r * .2, x, y, r * 2.1);
      g0.addColorStop(0, glow); g0.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(x, y, r * 2.1, 0, 7); ctx.fill();
    }
    var g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.05);
    g.addColorStop(0, 'rgba(255,255,255,.85)');
    g.addColorStop(.25, col);
    g.addColorStop(1, 'rgba(0,0,0,.55)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, r * .96, -2.4, -.6); ctx.stroke();
  }
  function shadow(ctx, cx, cy, rx, ry, a) {
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry));
    g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore();
  }
  /* خلفية المعمل: حيطة + ترابيزة + إضاءة */
  function benchBG(ctx, w, hh) {
    var g = ctx.createLinearGradient(0, 0, 0, hh);
    g.addColorStop(0, '#0d2b23'); g.addColorStop(.55, '#0a231c'); g.addColorStop(1, '#061713');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, hh);
    /* حيطة */
    var wallY = hh * .66;
    var gw = ctx.createLinearGradient(0, 0, 0, wallY);
    gw.addColorStop(0, 'rgba(255,255,255,.05)'); gw.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gw; ctx.fillRect(0, 0, w, wallY);
    /* أرفف بعيدة */
    ctx.fillStyle = 'rgba(255,255,255,.045)';
    for (var i = 0; i < 3; i++) {
      var yy = hh * (.16 + i * .15);
      ctx.fillRect(w * .06, yy, w * .24, 2);
      ctx.fillRect(w * .70, yy, w * .24, 2);
    }
    /* الترابيزة */
    var gt = ctx.createLinearGradient(0, wallY, 0, hh);
    gt.addColorStop(0, '#123a2e'); gt.addColorStop(1, '#08211a');
    ctx.fillStyle = gt; ctx.fillRect(0, wallY, w, hh - wallY);
    ctx.strokeStyle = 'rgba(239,220,166,.16)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, wallY); ctx.lineTo(w, wallY); ctx.stroke();
    /* انعكاس ضوء */
    var gl = ctx.createRadialGradient(w * .5, wallY + 8, 4, w * .5, wallY + 8, w * .5);
    gl.addColorStop(0, 'rgba(239,220,166,.10)'); gl.addColorStop(1, 'rgba(239,220,166,0)');
    ctx.fillStyle = gl; ctx.fillRect(0, wallY, w, hh - wallY);
    /* فينيت */
    var v = ctx.createRadialGradient(w * .5, hh * .5, hh * .2, w * .5, hh * .5, hh * 1.1);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, w, hh);
    return wallY;
  }
  /* زجاج: أنبوبة/كأس */
  function glassTube(ctx, x, y, w, hh, opts) {
    opts = opts || {};
    ctx.save();
    var g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, 'rgba(255,255,255,.26)');
    g.addColorStop(.18, 'rgba(255,255,255,.06)');
    g.addColorStop(.55, 'rgba(255,255,255,.02)');
    g.addColorStop(.85, 'rgba(255,255,255,.10)');
    g.addColorStop(1, 'rgba(255,255,255,.30)');
    ctx.fillStyle = g;
    rr(ctx, x, y, w, hh, opts.r || w * .42);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.34)'; ctx.lineWidth = 1.2; ctx.stroke();
    /* لمعة */
    ctx.fillStyle = 'rgba(255,255,255,.32)';
    rr(ctx, x + w * .17, y + hh * .06, w * .07, hh * .7, w * .04); ctx.fill();
    ctx.restore();
  }
  function liquid(ctx, x, y, w, hh, col, alpha) {
    ctx.save();
    var g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, 'rgba(255,255,255,.22)');
    g.addColorStop(.3, col);
    g.addColorStop(.7, col);
    g.addColorStop(1, 'rgba(0,0,0,.30)');
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = g;
    rr(ctx, x, y, w, hh, Math.min(w * .38, hh * .2));
    ctx.fill();
    /* منسكوس */
    ctx.globalAlpha = .55;
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + 1.5, w * .42, Math.max(1.6, w * .06), 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  /* موقد بنزن + لهب */
  function burner(ctx, cx, baseY, t, k) {
    ctx.save();
    /* قاعدة */
    ctx.fillStyle = '#1b2a25';
    rr(ctx, cx - 34, baseY - 8, 68, 12, 5); ctx.fill();
    ctx.fillStyle = '#25352f';
    rr(ctx, cx - 7, baseY - 52, 14, 46, 4); ctx.fill();
    ctx.fillStyle = '#31443c';
    rr(ctx, cx - 11, baseY - 58, 22, 9, 4); ctx.fill();
    if (k > .01) {
      /* لهب أزرق */
      var fh = 46 + 54 * k;
      var wob = Math.sin(t * 7) * 2.4;
      var g = ctx.createLinearGradient(cx, baseY - 58, cx, baseY - 58 - fh);
      g.addColorStop(0, 'rgba(120,200,255,.95)');
      g.addColorStop(.35, 'rgba(80,160,255,.75)');
      g.addColorStop(.75, 'rgba(180,120,255,.28)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx - 9, baseY - 56);
      ctx.quadraticCurveTo(cx - 13 + wob, baseY - 58 - fh * .55, cx + wob * .6, baseY - 58 - fh);
      ctx.quadraticCurveTo(cx + 13 + wob, baseY - 58 - fh * .55, cx + 9, baseY - 56);
      ctx.closePath(); ctx.fill();
      /* قلب اللهب */
      ctx.fillStyle = 'rgba(190,235,255,' + (.5 * k) + ')';
      ctx.beginPath();
      ctx.ellipse(cx, baseY - 58 - fh * .28, 4.4, fh * .26, 0, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  /* ماسك معدني */
  function tongs(ctx, x0, y0, x1, y1) {
    ctx.save();
    ctx.strokeStyle = '#9aa5a0'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.strokeStyle = '#6f7a75'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, y0 - 3); ctx.lineTo(x1, y1 - 3); ctx.stroke();
    ctx.restore();
  }
  /* ------------------------------ المشاهد ------------------------------ */
  /* ١) الاحتراق / التسخين في الهواء */
  function sceneBurn(ctx, w, hh, t, kind) {
    var wallY = benchBG(ctx, w, hh);
    var S = hh / 500;
    var cx = w * .5, baseY = wallY + 6;
    burner(ctx, cx, baseY, t, kind === 'cu' ? .55 : .8);
    var y = baseY - 58 - (kind === 'cu' ? 34 : 46) * S - 14 * S;
    /* العينة */
    var pw = 96 * S, ph = 9 * S;
    var heat = sm(t * 1.25);
    shadow(ctx, cx, wallY + 14 * S, pw * .55, 5 * S, .4);
    if (kind === 'mg') {
      /* شريط ماغنسيوم */
      var g = ctx.createLinearGradient(cx - pw / 2, 0, cx + pw / 2, 0);
      g.addColorStop(0, '#7d8489'); g.addColorStop(.4, '#e6e9ea'); g.addColorStop(.65, '#b9bfc2'); g.addColorStop(1, '#6d7478');
      ctx.fillStyle = heat > .5 ? mix('#e6e9ea', '#ffffff', (heat - .5) * 2) : g;
      rr(ctx, cx - pw / 2, y, pw, ph, ph / 2); ctx.fill();
      /* لهب أبيض ساطع */
      var f = sm((t - .15) * 1.4);
      if (f > .02) {
        var glow = ctx.createRadialGradient(cx, y, 2, cx, y, 120 * S * f);
        glow.addColorStop(0, 'rgba(255,255,255,' + (.85 * f) + ')');
        glow.addColorStop(.35, 'rgba(255,250,220,' + (.45 * f) + ')');
        glow.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, y, 120 * S * f, 0, 7); ctx.fill();
        for (var i = 0; i < 14; i++) {
          var a = prand(i, 1) * 6.28, len = (26 + 40 * prand(i, 2)) * S * f;
          ctx.strokeStyle = 'rgba(255,255,255,' + (.5 * f * (.4 + prand(i, 3) * .6)) + ')';
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 10 * S, y + Math.sin(a) * 4 * S);
          ctx.lineTo(cx + Math.cos(a) * len, y + Math.sin(a) * len * .75 - 6 * S * f); ctx.stroke();
        }
      }
      /* مسحوق أبيض يتساقط */
      if (t > .55) {
        var k2 = clamp01((t - .55) / .45);
        for (var j = 0; j < 22; j++) {
          var px = cx - pw * .45 + prand(j, 4) * pw * .9;
          var py = y + (20 + prand(j, 5) * 90) * S * k2;
          ctx.fillStyle = 'rgba(255,255,255,' + (.75 * k2 * (.5 + prand(j, 6) * .5)) + ')';
          ctx.beginPath(); ctx.arc(px, py, (1 + prand(j, 7) * 1.8) * S, 0, 7); ctx.fill();
        }
      }
      /* دخان */
      for (var s2 = 0; s2 < 10; s2++) {
        var ph2 = ((t * .6 + prand(s2, 8)) % 1);
        ctx.fillStyle = 'rgba(255,255,255,' + (.10 * (1 - ph2)) + ')';
        ctx.beginPath();
        ctx.arc(cx + Math.sin(ph2 * 6 + s2) * 16 * S, y - ph2 * 90 * S, (7 + ph2 * 18) * S, 0, 7);
        ctx.fill();
      }
    } else if (kind === 'fe') {
      /* صوف فولاذي */
      ctx.save();
      for (var c = 0; c < 26; c++) {
        var ang = prand(c, 9) * 6.28, rad = prand(c, 10) * 26 * S;
        ctx.strokeStyle = mix('#8d959a', '#ffb055', heat);
        ctx.lineWidth = (1 + prand(c, 11) * 1.4) * S;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(ang) * rad, y + 6 * S + Math.sin(ang) * rad * .55, (7 + prand(c, 12) * 9) * S, (5 + prand(c, 13) * 7) * S, ang, 0, 7);
        ctx.stroke();
      }
      ctx.restore();
      /* توهج وشرر */
      if (heat > .2) {
        var gl2 = ctx.createRadialGradient(cx, y + 4 * S, 2, cx, y + 4 * S, 70 * S * heat);
        gl2.addColorStop(0, 'rgba(255,190,90,' + (.6 * heat) + ')');
        gl2.addColorStop(1, 'rgba(255,120,40,0)');
        ctx.fillStyle = gl2; ctx.beginPath(); ctx.arc(cx, y + 4 * S, 70 * S * heat, 0, 7); ctx.fill();
        for (var sp = 0; sp < 26; sp++) {
          var life = ((t * 1.5 + prand(sp, 14)) % 1);
          var ex = cx + (prand(sp, 15) - .5) * 150 * S * life;
          var ey = y + 4 * S - (30 + prand(sp, 16) * 70) * S * life + 60 * S * life * life;
          ctx.fillStyle = 'rgba(255,' + Math.round(150 + 90 * (1 - life)) + ',60,' + (.9 * (1 - life) * heat) + ')';
          ctx.beginPath(); ctx.arc(ex, ey, (1.2 + 1.8 * (1 - life)) * S, 0, 7); ctx.fill();
        }
        /* يتساقط أسود */
        if (t > .6) {
          for (var q = 0; q < 12; q++) {
            var kk = clamp01((t - .6) / .4);
            ctx.fillStyle = 'rgba(30,30,32,' + (.7 * kk) + ')';
            ctx.beginPath();
            ctx.arc(cx - 40 * S + prand(q, 17) * 80 * S, y + (14 + prand(q, 18) * 60) * S * kk, (1.4 + prand(q, 19) * 1.6) * S, 0, 7);
            ctx.fill();
          }
        }
      }
    } else {
      /* سلك نحاس: يسودّ تدريجيًا */
      var cw = pw * .8, chh = ph * 1.4;
      var dark = sm(clamp01((t - .25) / .6));
      var gr = ctx.createLinearGradient(cx - cw / 2, 0, cx + cw / 2, 0);
      gr.addColorStop(0, mix('#b87333', '#1d1d1f', dark));
      gr.addColorStop(.45, mix('#e0a05e', '#2a2a2c', dark));
      gr.addColorStop(1, mix('#9c5f28', '#161618', dark));
      ctx.fillStyle = gr;
      rr(ctx, cx - cw / 2, y, cw, chh, chh / 2); ctx.fill();
      if (dark > .1) {
        ctx.fillStyle = 'rgba(20,20,22,' + (.55 * dark) + ')';
        rr(ctx, cx - cw / 2, y, cw * (.35 + .65 * dark), chh, chh / 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,.18)';
      rr(ctx, cx - cw / 2 + 3, y + 1.5, cw * .3, 2.2, 2); ctx.fill();
    }
    tongs(ctx, w * .06, y - 46 * S, cx - pw * .45, y + 3);
  }

  /* ٢) الانحلال بالحرارة */
  function sceneDecomp(ctx, w, hh, t, kind) {
    var wallY = benchBG(ctx, w, hh);
    var S = hh / 500;
    var cx = w * .5, baseY = wallY + 6;
    burner(ctx, cx, baseY, t, .85);
    /* حامل */
    ctx.fillStyle = '#2b3a34';
    rr(ctx, cx + 62 * S, wallY - 150 * S, 7 * S, 156 * S, 3); ctx.fill();
    ctx.fillStyle = '#33453d';
    rr(ctx, cx + 40 * S, wallY - 152 * S, 34 * S, 7 * S, 3); ctx.fill();
    /* أنبوبة اختبار مائلة */
    var tw = 40 * S, th = 150 * S;
    var tx = cx - 8 * S, ty = wallY - 150 * S;
    ctx.save();
    ctx.translate(tx + tw / 2, ty + th / 2);
    ctx.rotate(-.16);
    ctx.translate(-tw / 2, -th / 2);
    glassTube(ctx, 0, 0, tw, th, { r: tw * .48 });
    var heat = sm(t * 1.15);
    /* المادة داخل الأنبوبة */
    var mh = 34 * S;
    if (kind === 'hgo') {
      var remain = 1 - .72 * heat;
      ctx.save();
      ctx.beginPath(); rr(ctx, 3, th - 6 - mh * remain, tw - 6, mh * remain, tw * .4); ctx.clip();
      var gr = ctx.createLinearGradient(0, th - mh, 0, th);
      gr.addColorStop(0, '#c8402f'); gr.addColorStop(1, '#8f2418');
      ctx.fillStyle = gr; ctx.fillRect(0, th - mh, tw, mh); ctx.restore();
      /* زئبق فضي */
      if (heat > .3) {
        var kk = clamp01((heat - .3) / .7);
        for (var i = 0; i < 6; i++) {
          var dx = 6 + prand(i, 21) * (tw - 12);
          var dy = th - 8 - prand(i, 22) * 6;
          sphere(ctx, dx, dy, (2.2 + prand(i, 23) * 2.4) * S * (.6 + kk), '#d7d9dc');
        }
      }
      /* غاز يتصاعد */
      if (heat > .25) {
        for (var b = 0; b < 12; b++) {
          var life = ((t * .9 + prand(b, 24)) % 1);
          ctx.fillStyle = 'rgba(220,240,255,' + (.5 * (1 - life)) + ')';
          ctx.beginPath();
          ctx.arc(tw * .5 + Math.sin(life * 8 + b) * 5 * S, th - 20 - life * (th - 40), (1.4 + prand(b, 25) * 1.6) * S, 0, 7);
          ctx.fill();
        }
      }
    } else {
      ctx.save();
      ctx.beginPath(); rr(ctx, 3, th - 6 - mh, tw - 6, mh, tw * .4); ctx.clip();
      var gr2 = ctx.createLinearGradient(0, th - mh, 0, th);
      gr2.addColorStop(0, mix('#f2f0ea', '#e2ded2', heat)); gr2.addColorStop(1, '#cfc9b8');
      ctx.fillStyle = gr2; ctx.fillRect(0, th - mh, tw, mh);
      ctx.restore();
      for (var b2 = 0; b2 < 14; b2++) {
        var lf = ((t * 1.1 + prand(b2, 26)) % 1);
        ctx.fillStyle = 'rgba(235,245,255,' + (.45 * (1 - lf) * heat) + ')';
        ctx.beginPath();
        ctx.arc(tw * .5 + Math.sin(lf * 9 + b2) * 6 * S, th - 18 - lf * (th - 40), (1.3 + prand(b2, 27) * 1.7) * S, 0, 7);
        ctx.fill();
      }
    }
    ctx.restore();
    /* وهج الحرارة على الزجاج */
    if (heat > .05) {
      ctx.fillStyle = 'rgba(255,150,60,' + (.16 * heat) + ')';
      ctx.beginPath(); ctx.ellipse(cx + 4 * S, ty + th - 18 * S, 22 * S, 12 * S, 0, 0, 7); ctx.fill();
    }
  }

  /* ٣) فلز + حمض: معدل الفقاعات */
  function sceneMetalAcid(ctx, w, hh, t, rate) {
    var wallY = benchBG(ctx, w, hh);
    var S = hh / 500;
    var cx = w * .5, baseY = wallY + 8 * S;
    var tw = 104 * S, th = 250 * S;
    var tx = cx - tw / 2, ty = baseY - th;
    /* حامل أنابيب خشبي */
    ctx.fillStyle = '#3a2b1e';
    rr(ctx, cx - 78 * S, baseY - 14 * S, 156 * S, 16 * S, 5 * S); ctx.fill();
    ctx.fillStyle = '#4a3826';
    rr(ctx, cx - 78 * S, baseY - 14 * S, 156 * S, 5 * S, 3 * S); ctx.fill();
    ctx.fillStyle = '#2c2117';
    rr(ctx, cx + 74 * S, baseY - 190 * S, 9 * S, 180 * S, 4 * S); ctx.fill();
    /* ماسك */
    ctx.strokeStyle = '#9aa5a0'; ctx.lineWidth = 3.2 * S;
    ctx.beginPath(); ctx.moveTo(cx + 76 * S, ty + th * .22); ctx.lineTo(tx + tw + 1 * S, ty + th * .22); ctx.stroke();
    shadow(ctx, cx, baseY + 4 * S, tw * .95, 9 * S, .5);
    glassTube(ctx, tx, ty, tw, th, { r: 20 * S });
    liquid(ctx, tx + 5, ty + th * .30, tw - 10, th * .64, '#bcdff2', .72);
    /* ساق الفلز */
    var sw2 = 14 * S;
    ctx.fillStyle = '#c9cdd0';
    rr(ctx, cx - sw2 / 2, ty + th * .18, sw2, th * .66, sw2 * .4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    rr(ctx, cx - sw2 / 2 + 2, ty + th * .25, 2.4 * S, th * .5, 2); ctx.fill();
    /* فقاعات */
    var n = Math.round(rate * 26);
    for (var i = 0; i < n; i++) {
      var life = ((t * (0.7 + rate * .9) + prand(i, 31)) % 1);
      var bx = cx - tw * .34 + prand(i, 32) * tw * .68;
      var by = ty + th * .92 - life * th * .58;
      var r = (1.4 + prand(i, 33) * 2.4) * S;
      ctx.fillStyle = 'rgba(255,255,255,' + (.75 * (1 - life * .6)) + ')';
      ctx.beginPath(); ctx.arc(bx + Math.sin(life * 10 + i) * 2 * S, by, r, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = .7;
      ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.stroke();
    }
    /* رغوة سطح */
    if (rate > .1) {
      ctx.fillStyle = 'rgba(255,255,255,' + (.35 * rate) + ')';
      for (var f = 0; f < 16; f++) {
        ctx.beginPath();
        ctx.arc(tx + 8 + prand(f, 34) * (tw - 16), ty + th * .32 + Math.sin(t * 3 + f) * 1.6 * S, (1.4 + prand(f, 35) * 2) * S, 0, 7);
        ctx.fill();
      }
    }
  }

  /* ٤) إحلال فلز محل فلز في محلول ملحه */
  function sceneDisplace(ctx, w, hh, t, colFrom, colTo, deposit) {
    var wallY = benchBG(ctx, w, hh);
    var S = hh / 500;
    var cx = w * .5, baseY = wallY + 6;
    var bw = 130 * S, bh = 150 * S;
    var bx = cx - bw / 2, by = baseY - bh;
    shadow(ctx, cx, baseY + 4 * S, bw * .72, 8 * S, .5);
    /* كأس */
    glassTube(ctx, bx, by, bw, bh, { r: 12 * S });
    var k = sm(t);
    liquid(ctx, bx + 6, by + bh * .2, bw - 12, bh * .76, mix(colFrom, colTo, k), .8);
    /* ساق الخارصين */
    var sw3 = 15 * S;
    ctx.fillStyle = '#b9bdc0';
    rr(ctx, cx - sw3 / 2, by + bh * .06, sw3, bh * .82, sw3 * .35); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.4)';
    rr(ctx, cx - sw3 / 2 + 2.6 * S, by + bh * .1, 2.6 * S, bh * .7, 2); ctx.fill();
    /* ترسّب النحاس */
    var d = clamp01(deposit * k);
    if (d > .02) {
      for (var i = 0; i < 46; i++) {
        var side = i % 2 ? 1 : -1;
        var yy = by + bh * (.14 + prand(i, 41) * .66);
        var xx = cx + side * (sw3 / 2 + 1) + (prand(i, 42) - .5) * 6 * S * d;
        var rr2 = (1.2 + prand(i, 43) * 2.6) * S * d;
        ctx.fillStyle = 'rgba(184,80,42,' + (.55 + prand(i, 44) * .45) + ')';
        ctx.beginPath(); ctx.arc(xx, yy, rr2, 0, 7); ctx.fill();
      }
      /* قشور على القاع */
      for (var j = 0; j < 26; j++) {
        ctx.fillStyle = 'rgba(150,64,34,' + (.5 * d) + ')';
        ctx.beginPath();
        ctx.arc(bx + 14 + prand(j, 45) * (bw - 28), by + bh * (.93 + prand(j, 46) * .05), (1.2 + prand(j, 47) * 2.4) * S * d, 0, 7);
        ctx.fill();
      }
    }
    /* جزيئات معلقة */
    for (var p2 = 0; p2 < 18; p2++) {
      var lf = ((t * .35 + prand(p2, 48)) % 1);
      ctx.fillStyle = 'rgba(184,80,42,' + (.35 * d * (1 - lf)) + ')';
      ctx.beginPath();
      ctx.arc(cx - 40 * S + prand(p2, 49) * 80 * S, by + bh * .3 + lf * bh * .6, 1.2 * S, 0, 7);
      ctx.fill();
    }
  }

  /* ٥) إحلال مزدوج: تعادل / كربونات / ترسيب */
  function sceneDouble(ctx, w, hh, t, kind) {
    var wallY = benchBG(ctx, w, hh);
    var S = hh / 500;
    var cx = w * .5, baseY = wallY + 6;
    var bw = 176 * S, bh = 186 * S;
    var bx = cx - bw / 2, by = baseY - bh;
    shadow(ctx, cx, baseY + 4 * S, bw * .72, 8 * S, .5);
    glassTube(ctx, bx, by, bw, bh, { r: 12 * S });
    var k = sm(t);
    if (kind === 'تعادل') {
      /* دليل يونيفرسال: أحمر (حمضي) → أخضر (متعادل) */
      var col = mix('#c8402f', '#2f9e57', k);
      liquid(ctx, bx + 6, by + bh * .3, bw - 12, bh * .66, col, .82);
      /* قطرة من الساقية */
      for (var i = 0; i < 4; i++) {
        var lf = ((t * 1.1 + i * .25) % 1);
        if (t < .96) {
          ctx.fillStyle = 'rgba(200,240,255,.8)';
          ctx.beginPath();
          ctx.ellipse(cx + 30 * S, by + bh * .06 + lf * bh * .3, 2.6 * S, 4.2 * S, 0, 0, 7);
          ctx.fill();
        }
      }
      /* ساقية */
      ctx.fillStyle = '#dfe7e4';
      rr(ctx, cx + 22 * S, by - 26 * S, 16 * S, 34 * S, 5 * S); ctx.fill();
      ctx.fillStyle = '#b9c6c1';
      rr(ctx, cx + 26 * S, by - 6 * S, 8 * S, 10 * S, 2 * S); ctx.fill();
      /* دوامات الخلط */
      for (var d2 = 0; d2 < 10; d2++) {
        var ang = t * 2 + d2;
        ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(ang) * 22 * S, by + bh * .62 + Math.sin(ang) * 8 * S, 12 * S, 4 * S, 0, 0, 7);
        ctx.stroke();
      }
    } else if (kind === 'إحلال مزدوج') {
      liquid(ctx, bx + 6, by + bh * .3, bw - 12, bh * .66, '#dceef8', .8);
      /* مسحوق يتفاعل + فقاعات قوية */
      for (var b = 0; b < 34; b++) {
        var lf2 = ((t * (1.1 + prand(b, 51) * .6) + prand(b, 52)) % 1);
        var rad = (1.6 + prand(b, 53) * 3.2) * S;
        ctx.fillStyle = 'rgba(255,255,255,' + (.8 * (1 - lf2 * .5)) + ')';
        ctx.beginPath();
        ctx.arc(cx - bw * .3 + prand(b, 54) * bw * .6, by + bh * .92 - lf2 * bh * .6, rad, 0, 7);
        ctx.fill();
      }
      /* رغوة */
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      for (var f = 0; f < 22; f++) {
        ctx.beginPath();
        ctx.arc(bx + 10 + prand(f, 55) * (bw - 20), by + bh * .3 + Math.sin(t * 4 + f) * 2 * S, (1.6 + prand(f, 56) * 2.4) * S, 0, 7);
        ctx.fill();
      }
    } else {
      liquid(ctx, bx + 6, by + bh * .3, bw - 12, bh * .66, '#e7f2fb', .8);
      /* راسب أبيض يتكوّن ويتساقط */
      var cnt = Math.round(60 * k);
      for (var p3 = 0; p3 < cnt; p3++) {
        var lf3 = ((t * .4 + prand(p3, 57)) % 1);
        var yy2 = by + bh * .34 + lf3 * bh * .6;
        var al = .85 * (1 - lf3 * .35);
        ctx.fillStyle = 'rgba(250,250,248,' + al + ')';
        ctx.beginPath();
        ctx.arc(cx - bw * .36 + prand(p3, 58) * bw * .72, yy2, (1.4 + prand(p3, 59) * 2.2) * S, 0, 7);
        ctx.fill();
      }
      /* سحابة عكرة */
      var cl = ctx.createRadialGradient(cx, by + bh * .7, 4, cx, by + bh * .7, bw * .55);
      cl.addColorStop(0, 'rgba(255,255,255,' + (.5 * k) + ')');
      cl.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cl; ctx.beginPath(); ctx.arc(cx, by + bh * .7, bw * .55, 0, 7); ctx.fill();
      /* تحوّل بنفسجي بالضوء */
      if (t > .7) {
        var pv = clamp01((t - .7) / .3);
        ctx.fillStyle = 'rgba(120,80,170,' + (.28 * pv) + ')';
        rr(ctx, bx + 8, by + bh * .72, bw - 16, bh * .3, 10 * S); ctx.fill();
      }
    }
  }

  /* ٦) الأكسدة والاختزال: انتقال إلكترونين */
  function sceneRedox(ctx, w, hh, t) {
    benchBG(ctx, w, hh);
    var S = hh / 500;
    var cy = hh * .46;
    var zx = w * .32, cx2 = w * .70;
    /* مسار الإلكترونين */
    var move = clamp01((t - .18) / .55);
    var mx = lerp(zx, cx2, sm(move));
    /* ذرة الخارصين */
    var zr = 40 * S * (1 - .22 * sm(move));
    sphere(ctx, zx, cy, zr, '#b9bdc0', 'rgba(180,190,195,.25)');
    /* أيون النحاس */
    var cr = 34 * S + 6 * S * sm(move);
    sphere(ctx, cx2, cy, cr, '#3f86c9', 'rgba(63,134,201,.35)');
    /* الإلكترونان */
    if (move > 0 && move < 1) {
      for (var i = 0; i < 2; i++) {
        var ex = mx, ey = cy - 26 * S - i * 16 * S;
        sphere(ctx, ex, ey, 7 * S, '#ffd75e', 'rgba(255,215,94,.6)');
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        ctx.font = 'bold ' + Math.round(8 * S) + 'px Segoe UI';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('e⁻', ex, ey + .5);
      }
    }
    /* علامات الشحنة */
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + Math.round(15 * S) + 'px Segoe UI';
    ctx.fillStyle = '#eaf3ee';
    ctx.fillText(move > .95 ? 'Zn²⁺' : 'Zn⁰', zx, cy + zr + 26 * S);
    ctx.fillText(move > .95 ? 'Cu⁰' : 'Cu²⁺', cx2, cy + cr + 26 * S);
    /* سهم التأكسد/الاختزال */
    ctx.strokeStyle = 'rgba(239,220,166,.55)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(zx, cy - zr - 14 * S); ctx.lineTo(cx2, cy - cr - 14 * S); ctx.stroke();
    ctx.fillStyle = 'rgba(239,220,166,.8)';
    ctx.font = 'bold ' + Math.round(10 * S) + 'px Segoe UI';
    ctx.fillText('2e⁻', (zx + cx2) / 2, cy - zr - 24 * S);
  }

  /* ٧) أنماط الأنواع الأربعة */
  function scenePattern(ctx, w, hh, t, typeId) {
    benchBG(ctx, w, hh);
    var S = hh / 500;
    var cy = hh * .44;
    var k = sm(clamp01(t * 1.15));
    var colA = '#e08a3c', colB = '#3f86c9', colC = '#7bc07a', colD = '#c98bd0';
    function at(x, y) { return [x, y]; }
    if (typeId === 'combine') {
      var x1 = lerp(w * .30, w * .46, k), x2 = lerp(w * .70, w * .54, k);
      sphere(ctx, x1, cy, 30 * S, colA); sphere(ctx, x2, cy, 30 * S, colB);
      if (k > .92) { ctx.fillStyle = 'rgba(239,220,166,.9)'; ctx.font = 'bold ' + Math.round(13 * S) + 'px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText('مركب جديد', w / 2, cy + 66 * S); }
    } else if (typeId === 'decomp') {
      var d = clamp01((t - .35) / .6);
      sphere(ctx, w * .5, cy, 30 * S, '#e08a3c');
      if (d > 0) {
        sphere(ctx, w * .5 - 70 * S * sm(d), cy, 24 * S, colB);
        sphere(ctx, w * .5 + 70 * S * sm(d), cy, 24 * S, colC);
      }
    } else if (typeId === 'single') {
      /* A + BC → AC + B */
      var m = sm(clamp01((t - .2) / .7));
      sphere(ctx, lerp(w * .2, w * .44, m), cy, 26 * S, colA);
      sphere(ctx, lerp(w * .62, w * .56, m), cy, 24 * S, colB);
      sphere(ctx, lerp(w * .78, w * .78 + 40 * S * m, m), cy, 24 * S, colC);
      if (m > .9) {
        sphere(ctx, w * .44, cy, 26 * S, colA);
        sphere(ctx, w * .56, cy, 24 * S, colC);
        sphere(ctx, w * .82, cy, 24 * S, colB);
      }
    } else {
      var m2 = sm(clamp01((t - .2) / .7));
      sphere(ctx, lerp(w * .24, w * .42, m2), cy, 26 * S, colA);
      sphere(ctx, lerp(w * .40, w * .56, m2), cy, 24 * S, colB);
      sphere(ctx, lerp(w * .62, w * .44, m2), cy, 26 * S, colC);
      sphere(ctx, lerp(w * .78, w * .58, m2), cy, 24 * S, colD);
      if (m2 > .9) {
        sphere(ctx, w * .42, cy, 26 * S, colA);
        sphere(ctx, w * .58, cy, 24 * S, colD);
        sphere(ctx, w * .42, cy + 70 * S, 26 * S, colC);
        sphere(ctx, w * .58, cy + 70 * S, 24 * S, colB);
      }
    }
  }

  /* ------------------------------ مشغّل المشهد ------------------------------ */
  function Stage(host, drawFn) {
    var cv = document.createElement('canvas');
    host.appendChild(cv);
    var ctx = cv.getContext('2d');
    var t0 = 0, raf = null, live = false, t = 0;
    var W = 0, H = 0;
    function fit() {
      var r = cv.getBoundingClientRect();
      var dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function frame(now) {
      if (!live) return;
      t = clamp01((now - t0) / 1000 / 6.2);
      ctx.clearRect(0, 0, W, H);
      try { drawFn(ctx, W, H, t, now / 1000); } catch (e) { }
      raf = window.requestAnimationFrame(frame);
    }
    function play() {
      fit();
      t0 = performance.now(); live = true;
      if (raf) window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(frame);
    }
    function stop() { live = false; if (raf) window.cancelAnimationFrame(raf); raf = null; }
    function still() {
      stop(); fit(); t = 0;
      ctx.clearRect(0, 0, W, H);
      try { drawFn(ctx, W, H, 0, 0); } catch (e) { }
    }
    window.addEventListener('resize', function () {
      if (live) { fit(); } else { still(); }
    });
    /* أول ما المسرح ياخد مقاسه الحقيقي (بعد التركيب في الصفحة) يترسم صح */
    if (window.ResizeObserver) {
      var lw = 0, lh = 0;
      var ro = new ResizeObserver(function () {
        var r = cv.getBoundingClientRect();
        if (Math.abs(r.width - lw) < 1 && Math.abs(r.height - lh) < 1) return;
        lw = r.width; lh = r.height;
        if (live) fit(); else still();
      });
      ro.observe(cv);
    }
    return { canvas: cv, play: play, stop: stop, still: still, fit: fit, state: function () { return { t: t, live: live }; } };
  }
  /* ---------------------- تنسيق النماذج المدمجة (فاتح) ---------------------- */
  var OVERRIDES = [
    '.azl .azeq,.azl .azcl,.azl .azt{color:#12211b;font-family:inherit;}',
    '.azl .azeq-card,.azl .azcl-card,.azl .azt-card{background:#fff;border:1px solid #e6e1d3;border-radius:16px;padding:14px;}',
    '.azl .azeq-h,.azl .azcl-h,.azl .azt-title{color:#15523f;font-size:14.5px;}',
    '.azl .azeq-sub,.azl .azcl-sub,.azl .azt-sub,.azl .azt-src{color:#6c7c74;opacity:1;}',
    '.azl .azeq-eq,.azl .azcl-prompt{background:#f2f6f3;border:1px solid #d9e6df;}',
    '.azl .azeq-co{background:#f7f4ec;border:1px solid #e6e1d3;color:#12211b;}',
    '.azl .azeq-f{color:#0c3a2d;}',
    '.azl .azeq-arrow{color:#15523f;opacity:1;}',
    '.azl .azcl-tab,.azl .azt-btn{border:1px solid #e6e1d3;background:#f7f4ec;color:#15523f;}',
    '.azl .azcl-tab.on{background:#0c3a2d;border-color:#0c3a2d;color:#fff;}',
    '.azl .azt-chip{background:#f7f4ec;border:1px solid #cfdcd5;color:#12211b;}',
    '.azl .azt-chip.sel{background:#eef5f1;border-color:#0c3a2d;}',
    '.azl .azt-stage{background:#f2f6f3;border:1px solid #e6e1d3;}',
    '.azl .azt-slot{background:rgba(12,58,45,.05);border-color:#9dc3b3;color:#42504a;}',
    '.azl .azt-slot.ok{background:#e8f4ee;border-color:#2f7d5d;color:#1d5b43;}',
    '.azl .azt-slot.no{background:#fbeae5;border-color:#b4452f;}',
    '.azl .azt-feed.ok{color:#1d5b43;}',
    '.azl .azt-feed.no{color:#8a3a27;}',
    '.azl .azt-src{opacity:.75;}',
    '.azl .azcl-opt{background:#f7f4ec;border:1px solid #dcd6c6;color:#12211b;font-weight:700;}',
    '.azl .azcl-opt:hover{background:#fff;border-color:#0c3a2d;}',
    '.azl .azcl-opt.ok{background:#e8f4ee;border-color:#2f7d5d;color:#1d5b43;}',
    '.azl .azcl-opt.bad{background:#fbeae5;border-color:#b4452f;color:#8f3323;}',
    '.azl .azcl-next,.azl .azcl-tab{border:1px solid #cfdcd5;background:#0c3a2d;color:#fff;font-weight:700;border-radius:10px;padding:8px 14px;cursor:pointer;}',
    '.azl .azcl-tab.on{background:#c8a53c;border-color:#c8a53c;color:#3a2c05;}',
    '.azl .azcl-big{color:#0c3a2d;}',
    '.azl .azcl-feed{color:#15523f;}',
    '.azl .azcl-score{color:#6c7c74;}',
    '.azl .azeq-co{background:#f7f4ec;border:1px solid #cfdcd5;color:#12211b;font-weight:800;}',
    '.azl .azeq-btn{background:#0c3a2d;border:0;color:#fff;font-weight:700;border-radius:10px;padding:9px 14px;cursor:pointer;}',
    '.azl .azeq-btn.ghost{background:#f7f4ec;border:1px solid #cfdcd5;color:#15523f;}',
    '.azl .azeq-feed{color:#15523f;}'
  ].join('');

  /* ============================ الحالة والتقدم ============================ */
  function fresh() { return { done: {}, score: {} }; }
  function load() {
    try {
      var o = JSON.parse(window.localStorage.getItem(LS) || 'null');
      if (!o || typeof o !== 'object') return fresh();
      return { done: o.done || {}, score: o.score || {} };
    } catch (e) { return fresh(); }
  }
  function save(s) { try { window.localStorage.setItem(LS, JSON.stringify(s)); } catch (e) { } }

  /* ============================== أجزاء الواجهة ============================== */
  function section(num, title, lead, tag) {
    var s = h('section', 'azl-sec');
    s.id = 'azl-s' + num;
    var head = h('div', 'azl-h');
    head.appendChild(h('div', 'k', ar(num)));
    head.appendChild(h('h2', null, title));
    if (tag) head.appendChild(h('div', 'tag', tag));
    s.appendChild(head);
    if (lead) s.appendChild(p('azl-lead', lead));
    return s;
  }
  function card(cls) { return h('div', 'azl-card' + (cls ? ' ' + cls : '')); }

  /* سحب وإفلات + لمس: البطاقة تُسحب للمسرح أو تُختار ثم يُضغط المكان */
  var DROPS = [];
  function registerDrop(node, accept) {
    node.setAttribute('data-drop', '1');
    node._accept = accept;
    DROPS.push(node);
  }
  function dropAt(x, y) {
    var el = document.elementFromPoint(x, y);
    while (el && el !== document.body) {
      if (el._accept) return el;
      el = el.parentNode;
    }
    return null;
  }
  function clearHot() {
    for (var i = 0; i < DROPS.length; i++) DROPS[i].classList.remove('hot');
  }
  function draggable(node, data, onTap) {
    node.style.touchAction = 'none';
    var ghost = null, sx = 0, sy = 0, moved = false, w = 0;
    node.addEventListener('pointerdown', function (e) {
      if (e.button && e.button !== 0) return;
      try { node.setPointerCapture(e.pointerId); } catch (er) { }
      var r = node.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY; moved = false; w = r.width;
      ghost = node.cloneNode(true);
      ghost.className = node.className + ' azl-ghost';
      ghost.style.left = r.left + 'px'; ghost.style.top = r.top + 'px'; ghost.style.width = r.width + 'px';
      document.body.appendChild(ghost);
      node.classList.add('sel');
    });
    node.addEventListener('pointermove', function (e) {
      if (!ghost) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
      ghost.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(-2deg)';
      clearHot();
      var dz = dropAt(e.clientX, e.clientY);
      if (dz) dz.classList.add('hot');
    });
    function end(e) {
      if (!ghost) return;
      ghost.parentNode && ghost.parentNode.removeChild(ghost);
      ghost = null;
      node.classList.remove('sel');
      clearHot();
      var dz = e && dropAt(e.clientX, e.clientY);
      if (moved && dz && dz._accept) { dz._accept(data); return; }
      if (moved) return;
      if (onTap) onTap(data);
    }
    node.addEventListener('pointerup', end);
    node.addEventListener('pointercancel', function () { if (ghost) { ghost.parentNode.removeChild(ghost); ghost = null; } clearHot(); });
  }
  /* بطاقة اختيار */
  function chip(label, swatch, id) {
    var c = h('button', 'azl-chip');
    c.type = 'button';
    if (swatch) {
      var sw = h('span', 'sw');
      sw.style.background = swatch;
      c.appendChild(sw);
    }
    c.appendChild(h('span', null, label));
    if (id) c.dataset.id = id;
    return c;
  }
  function toast(msg) {
    var t = document.querySelector('.azl-toast');
    if (!t) { t = h('div', 'azl-toast'); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }
  /* معادلة معزولة: الشرط فوق السهم مش بعده */
  function eqLine(str, cond) {
    var d = h('div', 'azl-eq');
    var i = str.indexOf('→');
    if (cond && i > -1) {
      d.appendChild(L(str.slice(0, i).trim()));
      var stk = h('span', 'azl-arrw');
      var c2 = h('span', 'c', cond === 'Δ' ? 'Δ' : cond);
      stk.appendChild(c2);
      stk.appendChild(h('span', 'a', '→'));
      d.appendChild(stk);
      d.appendChild(L(str.slice(i + 1).trim()));
    } else {
      d.appendChild(L(str));
    }
    return d;
  }
  function srcTag(txt) { return h('span', 'azl-src', txt); }
  function warn(txt) {
    var w = h('div', 'azl-warn');
    w.appendChild(h('b', null, '⚠ السلامة:'));
    w.appendChild(h('span', null, txt));
    return w;
  }

  /* ------------------------------ سؤال اختيار ------------------------------ */
  function askBox(opts, ans, onDone, why) {
    var wrap = h('div');
    var list = h('div', 'azl-opts');
    var fb = h('div', 'azl-fb');
    var done = false;
    opts.forEach(function (o, i) {
      var b = h('button', 'azl-opt', o);
      b.type = 'button';
      b.addEventListener('click', function () {
        if (done) return;
        done = true;
        Array.prototype.forEach.call(list.children, function (c, j) {
          if (j === ans) c.classList.add('ok');
          else if (j === i) c.classList.add('bad');
          c.disabled = true;
        });
        fb.className = 'azl-fb show ' + (i === ans ? 'ok' : 'bad');
        fb.textContent = (i === ans ? '✔ ' : '✘ ') + (why || '');
        if (onDone) onDone(i === ans);
      });
      list.appendChild(b);
    });
    wrap.appendChild(list);
    wrap.appendChild(fb);
    return wrap;
  }

  /* --------------------------- معمل تفاعل عام --------------------------- */
  function reactionLab(items, drawer, askText) {
    var box = h('div', 'azl-lab');
    var left = h('div');
    var right = h('div', 'azl-side');

    var stageHost = h('div', 'azl-stage');
    var badges = h('div', 'azl-badge');
    var b1 = h('span', null, '');
    var b2 = h('span', null, '');
    badges.appendChild(b1); badges.appendChild(b2);
    var cap = h('div', 'azl-cap', 'اختاري التجربة من الرف، أو اسحبي المادة على المسرح.');
    stageHost.appendChild(badges);
    stageHost.appendChild(cap);
    var current = null;
    var st = Stage(stageHost, function (ctx, w, hh, t) {
      if (current) drawer(ctx, w, hh, t, current);
      else {
        benchBG(ctx, w, hh);
      }
    });
    stageHost.insertBefore(st.canvas, stageHost.firstChild);
    left.appendChild(stageHost);

    var rail = h('div', 'azl-rail');
    left.appendChild(rail);

    var eqBox = h('div');
    var info = h('div');
    var quizBox = h('div');

    function pick(item) {
      current = item;
      Array.prototype.forEach.call(rail.children, function (c) { c.classList.toggle('sel', c.dataset.id === item.id); });
      b1.textContent = item.name;
      b2.textContent = 'الكتاب ' + item.page;
      cap.innerHTML = '';
      cap.appendChild(h('b', null, 'الملاحظة: '));
      cap.appendChild(document.createTextNode(item.obs));
      clr(eqBox); eqBox.appendChild(eqLine(item.eq, item.cond));
      clr(info);
      var w2 = h('p', 'azl-obs');
      w2.appendChild(h('b', null, 'ليه؟ '));
      w2.appendChild(document.createTextNode(item.why));
      info.appendChild(w2);
      info.appendChild(srcTag('المصدر: الكتاب ' + item.page + ' — ' + item.fig));
      if (item.safety) info.appendChild(warn(item.safety));
      clr(quizBox);
      var q = h('div');
      q.appendChild(h('p', 'azl-muted', askText));
      q.appendChild(askBox(TYPES.map(function (t) { return t.ar; }), TYPES.map(function (t) { return t.id; }).indexOf(item.type), function (ok) {
        if (ok) markDone('lab-' + item.id);
        toast(ok ? 'تمام — النوع صح.' : 'راجعي تعريف النوع في القسم ٢.');
      }, TYPES.filter(function (t) { return t.id === item.type; })[0].def));
      quizBox.appendChild(q);
      st.play();
    }

    items.forEach(function (item) {
      var c = chip(item.name, item.tone);
      c.dataset.id = item.id;
      rail.appendChild(c);
      draggable(c, item, pick);
    });
    registerDrop(stageHost, pick);

    right.appendChild(eqBox);
    right.appendChild(info);
    right.appendChild(quizBox);
    box.appendChild(left);
    box.appendChild(right);
    setTimeout(function () { pick(items[0]); }, 30);
    return box;
  }
  /* ------------------------- معمل الإحلال البسيط ------------------------- */
  var METALS = [
    { sym: 'Mg', ar: 'ماغنسيوم', r: 5, rate: 1, tone: '#cfd2d1' },
    { sym: 'Zn', ar: 'خارصين', r: 7, rate: .62, tone: '#c9cdd0' },
    { sym: 'Fe', ar: 'حديد', r: 8, rate: .4, tone: '#b9bcc0' },
    { sym: 'Cu', ar: 'نحاس', r: 12, rate: 0, tone: '#b87333' },
    { sym: 'Ag', ar: 'فضة', r: 14, rate: 0, tone: '#e3e3e0' }
  ];
  var SALTS = [
    { id: 'cuso4', ar: 'كبريتات النحاس', target: 'Cu', targetAr: 'النحاس', targetRank: 12, from: '#2f7fd0', to: '#e4eef6', ion: 'Cu²⁺', page: 'ص٨' },
    { id: 'agno3', ar: 'نترات الفضة', target: 'Ag', targetAr: 'الفضة', targetRank: 14, from: '#eef4f8', to: '#f7f9fa', ion: 'Ag⁺', page: 'ص١١' }
  ];
  var ACID_EQ = {
    Mg: 'Mg(s) + 2HCl(aq) → MgCl₂(aq) + H₂(g)↑',
    Zn: 'Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂(g)↑',
    Fe: 'Fe(s) + 2HCl(aq) → FeCl₂(aq) + H₂(g)↑'
  };
  var SALT_EQ = {
    Mg: { cuso4: 'Mg(s) + CuSO₄(aq) → MgSO₄(aq) + Cu(s)↓', agno3: 'Mg(s) + 2AgNO₃(aq) → Mg(NO₃)₂(aq) + 2Ag(s)↓' },
    Zn: { cuso4: 'Zn(s) + CuSO₄(aq) → ZnSO₄(aq) + Cu(s)↓', agno3: 'Zn(s) + 2AgNO₃(aq) → Zn(NO₃)₂(aq) + 2Ag(s)↓' },
    Fe: { cuso4: 'Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)↓', agno3: 'Fe(s) + 2AgNO₃(aq) → Fe(NO₃)₂(aq) + 2Ag(s)↓' },
    Cu: { cuso4: null, agno3: 'Cu(s) + 2AgNO₃(aq) → Cu(NO₃)₂(aq) + 2Ag(s)↓' },
    Ag: { cuso4: null, agno3: null }
  };

  function singleLab() {
    var wrap = h('div', 'azl-lab');
    var left = h('div');
    var right = h('div', 'azl-side');
    var mode = 'acid', salt = SALTS[0], metal = METALS[0];

    var stageHost = h('div', 'azl-stage');
    var badges = h('div', 'azl-badge');
    var bb1 = h('span', null, 'حمض هيدروكلوريك مخفف');
    var bb2 = h('span', null, '');
    badges.appendChild(bb1); badges.appendChild(bb2);
    var cap = h('div', 'azl-cap', 'اسحبي فلزًا من الرف إلى الأنبوبة (أو دوسي عليه ثم على المسرح).');
    stageHost.appendChild(badges); stageHost.appendChild(cap);
    var rate = 0, dep = 0, colFrom = '#cfe6f5', colTo = '#cfe6f5';
    var st = Stage(stageHost, function (ctx, w, hh, t) {
      if (mode === 'acid') sceneMetalAcid(ctx, w, hh, t, rate);
      else sceneDisplace(ctx, w, hh, t, colFrom, colTo, dep);
    });
    stageHost.insertBefore(st.canvas, stageHost.firstChild);
    left.appendChild(stageHost);

    /* اختيار الوسط */
    var modeRow = h('div', 'azl-pick');
    var bAcid = btn('azl-btn' + (mode === 'acid' ? '' : ' ghost'), 'في حمض HCl المخفف', function () { mode = 'acid'; syncMode(); });
    var bSalt = btn('azl-btn ghost', 'في محلول ملح', function () { mode = 'salt'; syncMode(); });
    modeRow.appendChild(bAcid); modeRow.appendChild(bSalt);
    var saltRow = h('div', 'azl-pick');
    SALTS.forEach(function (s) {
      var c = chip(s.ar, s.from);
      c.dataset.id = s.id;
      c.addEventListener('click', function () {
        salt = s; mode = 'salt'; syncMode();
        Array.prototype.forEach.call(saltRow.children, function (x) { x.classList.toggle('sel', x.dataset.id === s.id); });
      });
      saltRow.appendChild(c);
    });
    saltRow.style.display = 'none';

    /* رف الفلزات */
    var rail = h('div', 'azl-rail');
    METALS.forEach(function (m) {
      var c = chip(m.ar + ' ', m.tone);
      c.dataset.id = m.sym;
      c.appendChild(L(m.sym));
      c.addEventListener('click', function () { select(m); });
      draggable(c, m, select);
      rail.appendChild(c);
    });
    registerDrop(stageHost, function (m) { if (m && m.sym) select(m); });

    function syncMode() {
      bAcid.className = 'azl-btn' + (mode === 'acid' ? '' : ' ghost');
      bSalt.className = 'azl-btn' + (mode === 'salt' ? '' : ' ghost');
      saltRow.style.display = mode === 'salt' ? 'flex' : 'none';
      bb1.textContent = mode === 'acid' ? 'حمض هيدروكلوريك مخفف' : salt.ar;
      select(metal);
    }
    function select(m) {
      metal = m;
      Array.prototype.forEach.call(rail.children, function (c) { c.classList.toggle('sel', c.dataset.id === m.sym); });
      bb2.textContent = m.ar;
      var rank = m.r, targetRank = mode === 'acid' ? 11 : salt.targetRank;
      var reacts = rank < targetRank;
      var eqStr, obsTxt, whyTxt, pageTxt;
      if (mode === 'acid') {
        rate = reacts ? m.rate : 0;
        eqStr = reacts ? ACID_EQ[m.sym] : null;
        obsTxt = reacts
          ? 'فقاعات غاز الهيدروجين تتصاعد من سطح الفلز، ومعدل الفقاعات ' + (m.rate > .8 ? 'سريع جدًا' : m.rate > .5 ? 'متوسط' : 'بطيء') + '.'
          : 'لا تتصاعد فقاعات: الفلز لا يتفاعل مع الحمض المخفف.';
        whyTxt = reacts
          ? 'الفلز يسبق الهيدروجين في متسلسلة النشاط، فيحل محل هيدروجين الحمض ويتصاعد غاز الهيدروجين.'
          : 'الفلز يقع بعد الهيدروجين في متسلسلة النشاط، والفلزات التي تلي الهيدروجين لا تتفاعل مع الأحماض المخففة ولا مع الماء.';
        pageTxt = 'ص٥–٦';
      } else {
        dep = reacts ? 1 : 0;
        colFrom = salt.from;
        colTo = reacts ? salt.to : salt.from;
        eqStr = SALT_EQ[m.sym][salt.id];
        obsTxt = reacts
          ? (salt.id === 'cuso4' ? 'يزول لون المحلول الأزرق تدريجيًا، ويترسب نحاس أحمر على سطح الفلز.' : 'يترسب فلز فضي على سطح الفلز، ويبهت لون المحلول.')
          : 'لا يتغير شيء: الفلز ليس أنشط من فلز الملح، فلا يحل محله.';
        whyTxt = reacts
          ? 'الفلز أنشط من فلز الملح، فيحل محله في محلوله. الفلز المتقدم في المتسلسلة يحل محل الفلز اللاحق في محاليل أملاحه.'
          : 'الفلز أقل نشاطًا من فلز الملح، فلا يمكنه أن يحل محله في محلوله.';
        pageTxt = salt.page;
      }
      clr(eqBox);
      if (eqStr) eqBox.appendChild(eqLine(eqStr, ''));
      else {
        var no = h('div', 'azl-eq');
        no.appendChild(h('span', null, 'لا يحدث تفاعل'));
        eqBox.appendChild(no);
      }
      clr(info);
      var o = h('p', 'azl-obs'); o.appendChild(h('b', null, 'الملاحظة: ')); o.appendChild(document.createTextNode(obsTxt));
      var w2 = h('p', 'azl-obs'); w2.appendChild(h('b', null, 'ليه؟ ')); w2.appendChild(document.createTextNode(whyTxt));
      info.appendChild(o); info.appendChild(w2); info.appendChild(srcTag('المصدر: الكتاب ' + pageTxt));
      cap.innerHTML = '';
      cap.appendChild(h('b', null, m.ar + ' + ' + (mode === 'acid' ? 'حمض مخفف' : salt.ar) + ': '));
      cap.appendChild(document.createTextNode(reacts ? 'تفاعل' : 'مفيش تفاعل'));
      markLadder(m.sym, mode === 'acid' ? 'H' : salt.target);
      st.play();
      if (reacts) markDone('single-' + mode + '-' + m.sym);
    }

    var eqBox = h('div');
    var info = h('div');
    left.appendChild(modeRow);
    left.appendChild(saltRow);
    left.appendChild(rail);

    /* السلم */
    var lad = h('div', 'azl-ladder');
    function markLadder(sym, targetSym) {
      clr(lad);
      SERIES.forEach(function (s) {
        var row = h('div', 'azl-rung');
        if (s.sym === sym) row.classList.add('hi');
        if (s.sym === targetSym) row.classList.add('ref');
        var band = h('div', 'band');
        band.style.background = BANDS[s.band].c;
        row.appendChild(band);
        var sy = h('div', 'sym');
        sy.appendChild(L(s.sym));
        row.appendChild(sy);
        row.appendChild(h('div', 'nm', s.ar));
        row.appendChild(h('div', 'pos', ar(SERIES.indexOf(s) + 1)));
        lad.appendChild(row);
      });
    }
    markLadder(metal.sym, 'H');
    var leg = h('div', 'azl-legend');
    BANDS.forEach(function (b) {
      var r = h('div');
      var i = document.createElement('i'); i.style.background = b.c;
      r.appendChild(i); r.appendChild(document.createTextNode(b.ar));
      leg.appendChild(r);
    });
    var lc = card();
    lc.appendChild(h('div', 'azl-muted', 'متسلسلة النشاط الكيميائي (شكل ١٢، ص٦)'));
    lc.appendChild(lad);
    lc.appendChild(leg);
    lc.appendChild(srcTag('الكتاب ص٦ — شكل ١٢'));
    right.appendChild(eqBox);
    right.appendChild(info);
    right.appendChild(lc);
    wrap.appendChild(left);
    wrap.appendChild(right);
    setTimeout(function () { select(metal); }, 30);
    return wrap;
  }

  /* ------------------------- معمل الإحلال المزدوج ------------------------- */
  function doubleLab() {
    var wrap = h('div', 'azl-lab');
    var left = h('div');
    var right = h('div', 'azl-side');
    var stageHost = h('div', 'azl-stage');
    var badges = h('div', 'azl-badge');
    var b1 = h('span', null, '');
    var b2 = h('span', null, 'دليل التفاعل');
    badges.appendChild(b1); badges.appendChild(b2);
    var cap = h('div', 'azl-cap', 'اختاري خلطة من الرف.');
    stageHost.appendChild(badges); stageHost.appendChild(cap);
    var cur = MIXES[0];
    var st = Stage(stageHost, function (ctx, w, hh, t) {
      sceneDouble(ctx, w, hh, t, cur.kind === 'تعادل' ? 'تعادل' : cur.kind === 'ترسيب' ? 'ترسيب' : 'إحلال مزدوج');
    });
    stageHost.insertBefore(st.canvas, stageHost.firstChild);
    left.appendChild(stageHost);

    var rail = h('div', 'azl-rail');
    var eqBox = h('div');
    var info = h('div');
    var quiz = h('div');

    MIXES.forEach(function (m) {
      var c = chip(m.a + ' + ' + m.b, '#9dc3b3');
      c.dataset.id = m.id;
      c.addEventListener('click', function () { pick(m); });
      draggable(c, m, pick);
      rail.appendChild(c);
    });
    registerDrop(stageHost, pick);
    left.appendChild(rail);

    function pick(m) {
      cur = m;
      Array.prototype.forEach.call(rail.children, function (c) { c.classList.toggle('sel', c.dataset.id === m.id); });
      b1.textContent = m.a + ' + ' + m.b;
      b2.textContent = m.kind === 'تعادل' ? 'دليل اليونيفرسال' : m.kind === 'ترسيب' ? 'دليل: راسب' : 'دليل: تصاعد غاز';
      cap.innerHTML = '';
      cap.appendChild(h('b', null, 'الملاحظة: '));
      cap.appendChild(document.createTextNode(m.obs));
      clr(eqBox); eqBox.appendChild(eqLine(m.eq, m.cond));
      clr(info);
      var p1 = h('p', 'azl-obs'); p1.appendChild(h('b', null, 'ليه؟ ')); p1.appendChild(document.createTextNode(m.why));
      info.appendChild(p1);
      info.appendChild(srcTag('المصدر: الكتاب ' + m.page + ' — ' + m.fig));
      clr(quiz);
      quiz.appendChild(h('p', 'azl-muted', 'إيه نوع التفاعل هنا؟'));
      var kinds = ['تعادل', 'ترسيب', 'إحلال مزدوج مع تصاعد غاز'];
      var ansIdx = m.kind === 'تعادل' ? 0 : m.kind === 'ترسيب' ? 1 : 2;
      quiz.appendChild(askBox(kinds, ansIdx, function (ok) {
        if (ok) markDone('double-' + m.id);
        toast(ok ? 'صح.' : 'بصّي على الناتج: ملح وماء؟ راسب؟ ولا غاز؟');
      }, m.kind === 'تعادل' ? 'قاعدة + حمض كوّنا ملحًا وماءً، فهو تعادل.' : m.kind === 'ترسيب' ? 'كلوريد الفضة غير ذائب في الماء، فظهر راسب.' : 'تبادلت الأيونات مواضعها، والناتج ملح وماء وغاز.'));
      st.play();
    }
    right.appendChild(eqBox);
    right.appendChild(info);
    right.appendChild(quiz);
    wrap.appendChild(left); wrap.appendChild(right);
    setTimeout(function () { pick(cur); }, 30);
    return wrap;
  }
  /* ------------------------- قسم الأنواع الأربعة ------------------------- */
  function typesBlock() {
    var box = h('div', 'azl-grid azl-g2');
    var left = h('div');
    var grid = h('div', 'azl-types');
    var stageHost = h('div', 'azl-stage');
    var cap = h('div', 'azl-cap', '');
    stageHost.appendChild(cap);
    var cur = TYPES[0];
    var st = Stage(stageHost, function (ctx, w, hh, t) { scenePattern(ctx, w, hh, t, cur.id); });
    stageHost.insertBefore(st.canvas, stageHost.firstChild);
    left.appendChild(stageHost);
    var detail = h('div', 'azl-card');
    detail.style.marginTop = '10px';
    left.appendChild(detail);

    TYPES.forEach(function (t) {
      var c = h('div', 'azl-type');
      c.style.setProperty('--tone', t.tone);
      c.appendChild(h('div', 'tt', t.ar));
      c.appendChild(h('span', 'en', t.en));
      var pat = h('div', 'pat'); pat.appendChild(L(t.pat));
      c.appendChild(pat);
      c.appendChild(p('def', t.def));
      c.appendChild(h('span', 'pg', 'الكتاب ' + t.page + ' — ' + t.fig));
      c.addEventListener('click', function () { pick(t); });
      grid.appendChild(c);
      t._node = c;
    });

    function pick(t) {
      cur = t;
      TYPES.forEach(function (x) { x._node.classList.toggle('on', x.id === t.id); });
      cap.innerHTML = '';
      cap.appendChild(h('b', null, t.ar + ' — '));
      cap.appendChild(document.createTextNode(t.def));
      clr(detail);
      detail.appendChild(h('div', 'azl-eq')).appendChild(L(t.pat));
      var m = h('p', 'azl-obs');
      m.appendChild(h('b', null, 'مثال من الكتاب: '));
      m.appendChild(document.createTextNode(t.ex));
      detail.appendChild(m);
      detail.appendChild(srcTag('المصدر: الكتاب ' + t.page + ' — ' + t.fig));
      if (t.id === 'double') {
        detail.appendChild(p('azl-muted', 'وتحت الإحلال المزدوج يقع نوعان فرعيان في الدرس: تفاعل التعادل (حمض + قلوي → ملح + ماء، ص١٠)، وتفاعلات الترسيب (ينتج عنها راسب غير ذائب، ص١١).'));
      }
      if (t.id === 'combine') {
        detail.appendChild(p('azl-muted', 'واحتراق الفلزات في الأكسجين صورة من صور الاتحاد المباشر، وهو ما ترينه في معمل الاتحاد (ص٤). وتفاعلات الاحتراق مذكورة في مصطلحات الدرس ص٢.'));
      }
      markDone('type-' + t.id);
      st.play();
    }
    pick(TYPES[0]);

    var right = h('div');
    right.appendChild(grid);
    box.appendChild(left);
    box.appendChild(right);
    return box;
  }

  /* ------------------------- قسم الأكسدة والاختزال ------------------------- */
  function redoxBlock() {
    var wrap = h('div', 'azl-redox');
    var left = h('div');
    var right = h('div', 'azl-side');
    var stageHost = h('div', 'azl-stage');
    var badges = h('div', 'azl-badge');
    var b1 = h('span', null, 'Zn⁰');
    var b2 = h('span', null, 'Cu²⁺');
    badges.appendChild(b1); badges.appendChild(b2);
    var cap = h('div', 'azl-cap', 'دوسي «انقلي الإلكترونين» وشوفي مين اللي بيفقد ومين اللي بيكتسب.');
    stageHost.appendChild(badges); stageHost.appendChild(cap);
    var st = Stage(stageHost, function (ctx, w, hh, t) { sceneRedox(ctx, w, hh, t); });
    stageHost.insertBefore(st.canvas, stageHost.firstChild);
    left.appendChild(stageHost);

    var row = h('div', 'azl-pick');
    row.style.marginTop = '10px';
    var goBtn = btn('azl-btn', 'انقلي الإلكترونين', function () { st.play(); });
    var reBtn = btn('azl-btn ghost', 'من الأول', function () { st.still(); });
    row.appendChild(goBtn); row.appendChild(reBtn);
    left.appendChild(row);

    var halves = h('div');
    halves.style.marginTop = '10px';
    var h1 = h('div', 'azl-half');
    h1.appendChild(L('Zn → Zn²⁺ + 2e⁻'));
    h1.appendChild(h('small', null, 'نصف تفاعل التأكسد — الخارصين فقد إلكترونين'));
    var h2 = h('div', 'azl-half');
    h2.appendChild(L('Cu²⁺ + 2e⁻ → Cu'));
    h2.appendChild(h('small', null, 'نصف تفاعل الاختزال — أيون النحاس اكتسب إلكترونين'));
    h2.style.marginTop = '6px';
    halves.appendChild(h1); halves.appendChild(h2);
    left.appendChild(halves);

    var q1 = h('div');
    q1.appendChild(h('p', 'azl-muted', 'مين اللي اتأكسد في Zn + CuSO₄؟'));
    q1.appendChild(askBox(['الخارصين، لأنه فقد إلكترونين', 'النحاس، لأنه اكتسب إلكترونين', 'الكبريت، لأنه لم يتغير'],
      0, function (ok) { if (ok) markDone('redox-q1'); }, 'الأكسدة فقد إلكترونات: الخارصين Zn⁰ فقد إلكترونين وصار Zn²⁺، فهو العامل المختزل.'));
    left.appendChild(q1);

    var defs = card();
    defs.appendChild(h('div', 'azl-muted', 'التعريفات كما في الكتاب (ص١٣)'));
    [
      ['الأكسدة', 'عملية كيميائية تفقد فيها الذرة أو الأيون إلكترونًا أو أكثر.'],
      ['الاختزال', 'عملية كيميائية تكتسب فيها الذرة أو الأيون إلكترونًا أو أكثر.'],
      ['العامل المؤكسد', 'المادة التي تكتسب إلكترونًا أو أكثر أثناء التفاعل الكيميائي.'],
      ['العامل المختزل', 'المادة التي تفقد إلكترونًا أو أكثر أثناء التفاعل الكيميائي.']
    ].forEach(function (r) {
      var d = h('div');
      d.style.margin = '0 0 8px';
      d.appendChild(h('strong', null, r[0] + ': '));
      d.appendChild(document.createTextNode(r[1]));
      defs.appendChild(d);
    });
    defs.appendChild(srcTag('المصدر: الكتاب ص١٢–١٣ — شكل ٢٥'));
    right.appendChild(defs);

    var q2 = card();
    q2.style.marginTop = '10px';
    q2.appendChild(h('div', 'azl-muted', 'تمرين ص١٣: يتفاعل الماغنسيوم مع البروم بشكل مباشر لتكوين بروميد الماغنسيوم'));
    q2.appendChild(eqLine('Mg(s) + Br₂(l) → MgBr₂(s)', ''));
    q2.appendChild(h('p', 'azl-muted', 'مين اللي حصل له أكسدة؟'));
    q2.appendChild(askBox(['الماغنسيوم', 'البروم', 'الاتنين', 'ولا واحد'], 0, function (ok) { if (ok) markDone('redox-q2'); },
      'الماغنسيوم فلز يفقد إلكترونات فيتأكسد ويعمل عاملًا مختزلًا، والبروم يكتسبها فيُختزل ويعمل عاملًا مؤكسدًا.'));
    right.appendChild(q2);

    wrap.appendChild(left); wrap.appendChild(right);
    setTimeout(function () { st.still(); }, 30);
    return wrap;
  }

  /* --------------------------- الجدول الدوري --------------------------- */
  function periodicBlock() {
    var box = card();
    var wrap = h('div', 'azl-ptwrap');
    var grid = h('div', 'azl-pt');
    var det = h('div', 'azl-eldet', 'دوسي على أي عنصر.');
    var gg, gp;
    for (gg = 1; gg <= 18; gg++) {
      var lab = h('div', 'azl-gnum');
      lab.style.gridColumn = String(gg);
      lab.style.gridRow = '1';
      lab.textContent = ar(gg);
      grid.appendChild(lab);
    }
    for (gp = 1; gp <= 6; gp++) {
      for (gg = 1; gg <= 18; gg++) {
        var slot = h('div', 'azl-slotc');
        slot.style.gridColumn = String(gg);
        slot.style.gridRow = String(gp + 1);
        grid.appendChild(slot);
      }
    }
    ELEMENTS.forEach(function (e) {
      var b = h('button', 'azl-cell' + (e.c === 'gas' ? ' gas' : ''));
      b.type = 'button';
      b.style.gridColumn = String(e.g);
      b.style.gridRow = String(e.p + 1);
      b.appendChild(h('span', 'z', ar(e.z)));
      var sy = h('span', 's'); sy.appendChild(L(e.sym));
      b.appendChild(sy);
      var sw = h('span', 'sw');
      if (e.c !== 'gas') sw.style.background = e.c;
      b.appendChild(sw);
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(grid.querySelectorAll('.azl-cell'), function (c) { c.classList.remove('on'); });
        b.classList.add('on');
        clr(det);
        var nm = h('div', 'nm', e.ar + ' — ');
        nm.appendChild(L(e.sym));
        det.appendChild(nm);
        det.appendChild(h('div', null, 'العدد الذري ' + ar(e.z) + ' · المجموعة ' + ar(e.g) + ' · الدورة ' + ar(e.p)));
        det.appendChild(h('div', null, 'شكله: ' + e.app));
        det.appendChild(h('div', null, e.note));
        markDone('el-' + e.sym);
        if (window.innerWidth <= 620) {
          setTimeout(function () {
            var r = det.getBoundingClientRect();
            if (r.bottom > window.innerHeight || r.top < 0) {
              det.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          }, 40);
        }
      });
      grid.appendChild(b);
    });
    wrap.appendChild(grid);
    wrap.scrollLeft = 0;
    var mnote = h('div', 'azl-muted azl-pt-mnote', 'الترتيب هنا بالعدد الذري، وكل الـ٢١ عنصر ظاهرين من غير سحب. المجموعة والدورة تظهر في البطاقة تحت لما تدوسي على العنصر.');
    var deskNote = h('div', 'azl-muted', 'اضغطي على أي عنصر. الموضع والعدد الذري من الجدول الدوري القياسي — الكتاب لا يعرض جدولًا دوريًا في هذا الدرس. ');
    deskNote.appendChild(h('span', 'azl-pt-empty', 'المربعات الفاضية مواضع عناصر مش داخلة في مقرر الترم الأول.'));
    box.appendChild(deskNote);
    box.appendChild(mnote);
    box.appendChild(wrap);
    box.appendChild(det);
    return box;
  }

  /* ------------------------------ أسئلة الدرس ------------------------------ */
  function quizBlock() {
    var box = card();
    var scoreEl = h('div', 'azl-muted', '');
    var got = 0, answered = 0;
    QUIZ.forEach(function (q, i) {
      var wrap = h('div');
      wrap.style.margin = '0 0 16px';
      var head = h('p', 'azl-obs');
      head.appendChild(h('b', null, ar(i + 1) + '. '));
      head.appendChild(document.createTextNode(q.q));
      wrap.appendChild(head);
      var eqm = q.q.match(/[A-Z][A-Za-z0-9₀-₉()]+/);
      var list = h('div', 'azl-opts');
      var fb = h('div', 'azl-fb');
      var done = false;
      q.opts.forEach(function (o, j) {
        var b = h('button', 'azl-opt', o);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (done) return;
          done = true; answered++;
          if (j === q.ans) got++;
          Array.prototype.forEach.call(list.children, function (c, k) {
            if (k === q.ans) c.classList.add('ok');
            else if (k === j) c.classList.add('bad');
            c.disabled = true;
          });
          fb.className = 'azl-fb show ' + (j === q.ans ? 'ok' : 'bad');
          fb.textContent = (j === q.ans ? '✔ ' : '✘ ') + q.why + ' (' + q.page + ')';
          scoreEl.textContent = 'نتيجتك: ' + ar(got) + ' من ' + ar(QUIZ.length) + ' — جاوبتي على ' + ar(answered) + '.';
          if (answered === QUIZ.length) markDone('quiz');
        });
        list.appendChild(b);
      });
      wrap.appendChild(list);
      wrap.appendChild(fb);
      box.appendChild(wrap);
    });
    box.appendChild(scoreEl);
    box.appendChild(srcTag('المصدر: أسئلة تقييم الدرس الأول — الكتاب ص١٤'));
    return box;
  }
  /* ================================ التركيب ================================ */
  var STEPS_TOTAL = 14;

  function mount(root) {
    if (!root) return;
    if (!document.getElementById('azl-css')) {
      var st = document.createElement('style');
      st.id = 'azl-css';
      st.textContent = CSS + '\n' + OVERRIDES;
      document.head.appendChild(st);
    }
    var S = load();
    root.innerHTML = '';
    var app = h('div', 'azl');

    /* ------------------------------ الغلاف ------------------------------ */
    var hero = h('div', 'azl-hero');
    var kick = h('div', 'azl-kicker');
    kick.appendChild(h('span', 'dot'));
    kick.appendChild(h('span', null, 'الوحدة الأولى — التفاعلات الكيميائية وآثارها البيئية'));
    kick.appendChild(h('span', null, '·'));
    kick.appendChild(h('span', null, 'الدرس الأول'));
    hero.appendChild(kick);
    var h1 = h('h1');
    h1.appendChild(document.createTextNode('أنواع التفاعلات '));
    var em = h('em', null, 'الكيميائية');
    h1.appendChild(em);
    hero.appendChild(h1);
    hero.appendChild(p('sub', 'درس واحد متكامل: تعرفي التفاعل من دليله، تصنّفي أنواعه الأربعة، تجرّبي ستة تفاعلات بإيدك في معمل، ترتّبي الفلزات على متسلسلة النشاط، تتابعي انتقال الإلكترونات في الأكسدة والاختزال، وتكتبي المعادلة وتوازنيها.'));
    var meta = h('div', 'azl-meta');
    ['الكتاب ص٢–١٤', '٤ أنواع + التعادل والترسيب', 'معمل ٦ تفاعلات', 'متسلسلة نشاط تفاعلية', '٢١ عنصرًا'].forEach(function (t) {
      meta.appendChild(h('span', null, t));
    });
    hero.appendChild(meta);

    var goals = h('div', 'azl-goals');
    [
      ['١', 'تعدّد أنواع التفاعلات الكيميائية الرئيسية.'],
      ['٢', 'تقارن بين الفلزات في تفاعلها مع الماء والأحماض والأكسجين.'],
      ['٣', 'تستنتج ترتيب الفلزات وفق درجة نشاطها الكيميائي.'],
      ['٤', 'تستخدم متسلسلة النشاط في التنبؤ بحدوث التفاعلات.'],
      ['٥', 'تميّز بين الإحلال البسيط والإحلال المزدوج.'],
      ['٦', 'تتعرف الأكسدة والاختزال والعامل المؤكسد والمختزل في ضوء انتقال الإلكترونات.']
    ].forEach(function (g) {
      var d = h('div', 'azl-goal');
      d.appendChild(h('b', null, g[0]));
      d.appendChild(h('span', null, g[1]));
      goals.appendChild(d);
    });
    hero.appendChild(goals);
    app.appendChild(hero);

    /* ------------------------------ التقدم ------------------------------ */
    var prog = h('div', 'azl-prog');
    prog.appendChild(h('span', null, 'خطواتك'));
    var bar = h('div', 'bar');
    var fill = h('i');
    bar.appendChild(fill);
    prog.appendChild(bar);
    var numEl = h('span', 'num', '٠%');
    prog.appendChild(numEl);
    app.appendChild(prog);

    /* ------------------------------ الأقسام ------------------------------ */
    var NAV = [];
    var nav = h('div', 'azl-nav');
    function addSection(num, title, lead, tag, build) {
      var s = section(num, title, lead, tag);
      var body = build();
      if (body) s.appendChild(body);
      app.appendChild(s);
      var b = h('button');
      b.type = 'button';
      b.appendChild(h('span', 'n', ar(num)));
      b.appendChild(document.createTextNode(title));
      b.addEventListener('click', function () {
        if (b.scrollIntoView) b.scrollIntoView({ inline: 'center', block: 'nearest' });
        s.scrollIntoView({ behavior: 'smooth', block: 'start' });
        /* بعد ما الصور والكانفاس يترسموا الطول بيتغيّر، فنعيد الضبط كذا مرة
           لحد ما عنوان القسم يستقر تحت الشريط الثابت */
        (s._navT || []).forEach(clearTimeout);
        s._navT = [260, 700, 1200, 1800].map(function (ms) {
          return setTimeout(function () {
            s.scrollIntoView({ behavior: 'auto', block: 'start' });
          }, ms);
        });
      });
      nav.appendChild(b);
      NAV.push({ sec: s, btn: b });
      return s;
    }

    /* ١ — مدخل */
    addSection(1, 'إيه اللي يخلي التفاعل تفاعل؟', 'التفاعل الكيميائي عملية تُكسر فيها الروابط في جزيئات المواد المتفاعلة وتتكون روابط جديدة في جزيئات المواد الناتجة، فتنتج مواد جديدة ذات خصائص مختلفة. وندرك حدوثه من دلائل نلاحظها (ص٣).', 'ص٣', function () {
      var g = h('div', 'azl-grid azl-g2');
      var c1 = card();
      c1.appendChild(h('div', 'azl-muted', 'دلائل حدوث التفاعل الكيميائي (ص٣)'));
      var list = h('div', 'azl-grid');
      [
        ['تغيّر اللون أو الرائحة', '#c8402f'],
        ['تصاعد غاز', '#3f86c9'],
        ['تكوّن راسب', '#8a8f6b'],
        ['انبعاث ضوء وحرارة', '#d6a92c']
      ].forEach(function (d) {
        var r = h('div', 'azl-term');
        var i = h('i');
        i.style.cssText = 'display:inline-block;width:10px;height:10px;border-radius:3px;flex:0 0 auto;background:' + d[1];
        r.appendChild(i);
        r.appendChild(h('b', null, d[0]));
        list.appendChild(r);
      });
      c1.appendChild(list);
      c1.appendChild(p('azl-muted', 'في الشكل المقابل بص٢ تجربتان: خارصين مع حمض، ورخام مع حمض. في التجربتين يتصاعد غاز، لكن نوع التفاعل مختلف. الملاحظة وحدها مش كفاية: لازم نقرأ المعادلة.'));
      g.appendChild(c1);

      var c2 = card();
      c2.appendChild(h('div', 'azl-muted', 'مصطلحات الدرس (ص٢)'));
      var terms = h('div', 'azl-terms');
      TERMS.forEach(function (t) {
        var d = h('div', 'azl-term');
        d.appendChild(h('b', null, t[0]));
        d.appendChild(h('span', null, t[1]));
        terms.appendChild(d);
      });
      c2.appendChild(terms);
      c2.appendChild(srcTag('المصدر: الكتاب ص٢ — مصطلحات الدرس وأهدافه'));
      g.appendChild(c2);
      return g;
    });

    /* ٢ — الأنواع */
    addSection(2, 'الأنواع الأربعة — وشكل كل نوع', 'تصنّف التفاعلات الكيميائية إلى عدة أنواع رئيسة بناءً على كيفية إعادة ارتباط الذرات أو الأيونات بعضها أثناء التفاعل (ص٣). اسحبي كل معادلة إلى سلة نوعها، وبعدها دوّري على كل نوع وشوفي شكله.', 'ص٣، ص٩', function () {
      var w = h('div');
      w.appendChild(typesBlock());
      var board = h('div');
      board.style.marginTop = '14px';
      if (NS.touch && NS.touch['science:0:0']) {
        var holder = h('div');
        board.appendChild(h('div', 'azl-muted', 'لوحة الدرس: اسحبي المعادلة إلى سلة نوعها.'));
        board.appendChild(holder);
        setTimeout(function () { try { NS.touch['science:0:0'].mount(holder); } catch (e) { } }, 20);
        w.appendChild(board);
      }
      return w;
    });

    /* ٣ — الاتحاد المباشر */
    addSection(3, 'معمل الاتحاد المباشر', 'تتفاعل فيها مادتان أو أكثر لتكوين مركب جديد (ص٣). في هذا المعمل: ثلاث فلزات مع أكسجين الهواء. اسحبي الفلز إلى المسرح وشوفي الفرق بين ماغنسيوم وحديد ونحاس — والفرق ده هو ترتيب النشاط.', 'ص٤', function () {
      var w = h('div');
      w.appendChild(reactionLab(LABS.filter(function (x) { return x.type === 'combine'; }),
        function (ctx, W, H, t, item) { sceneBurn(ctx, W, H, t, item.id); },
        'إيه نوع التفاعل؟'));
      w.appendChild(p('azl-muted', 'قاعدة من الكتاب (ص٤): معظم الفلزات تتحد مع الأكسجين عند تسخينها في الهواء، لكنها تختلف في نشاطها؛ فالماغنسيوم أكثر نشاطًا من الحديد، والحديد أكثر نشاطًا من النحاس.'));
      return w;
    });

    /* ٤ — الانحلال */
    addSection(4, 'معمل الانحلال', 'تتفكك فيها بعض المركبات باستخدام نوع من الطاقة كالحرارة أو الضوء إلى مكونات أبسط (ص٤). هنا مركبان: أكسيد الزئبق الأحمر، وكربونات الكالسيوم. اسحبي أحدهما إلى أنبوبة الاختبار وشغّلي الحرارة.', 'ص٤–٥', function () {
      var w = h('div');
      w.appendChild(reactionLab(LABS.filter(function (x) { return x.type === 'decomp'; }),
        function (ctx, W, H, t, item) { sceneDecomp(ctx, W, H, t, item.id); },
        'إيه نوع التفاعل؟'));
      w.appendChild(p('azl-muted', 'الانحلال عكس الاتحاد: في الاتحاد تتحد مادتان لتصنعا مركبًا، وفي الانحلال يتفكك مركب واحد إلى مادتين أو أكثر.'));
      return w;
    });

    /* ٥ — الإحلال البسيط + المتسلسلة */
    addSection(5, 'الإحلال البسيط ومتسلسلة النشاط', 'يحل فيها عنصر محل عنصر آخر في أحد مركباته (ص٥). هنا مش هتحفظي الترتيب: هتسحبي فلزًا على حمض أو على محلول ملح، وتشوفي بنفسك هل بيحل محله ولا لأ — ومتسلسلة النشاط بتتعلّم في نفس اللحظة.', 'ص٥–٨', function () {
      var w = h('div');
      w.appendChild(singleLab());
      w.appendChild(p('azl-muted', 'قاعدتان من الكتاب: (١) الفلزات التي تسبق الهيدروجين في المتسلسلة تحل محله في محاليل الأحماض المخففة (ص٦). (٢) الفلز المتقدم في المتسلسلة يمكنه أن يحل محل الفلز اللاحق في محاليل أملاحه (ص٨).'));
      var note = card();
      note.style.marginTop = '10px';
      note.appendChild(h('div', 'azl-muted', 'ملاحظتان من الكتاب'));
      note.appendChild(p('azl-obs', 'الألومنيوم لا يتفاعل فورًا مع حمض الهيدروكلوريك المخفف لوجود طبقة من أكسيد الألومنيوم (Al₂O₃) تغطي سطحه وتعمل عازلًا، وتحتاج وقتًا حتى تتآكل فيبدأ ظهور فقاعات الهيدروجين (ص٧، شكل ١٣).'));
      var na = h('p', 'azl-obs');
      na.appendChild(document.createTextNode('الصوديوم يحل محل هيدروجين الماء ويتصاعد غاز الهيدروجين، ويتكون هيدروكسيد الصوديوم القلوي: '));
      na.appendChild(L('2Na(s) + 2H₂O(l) → 2NaOH(aq) + H₂(g)↑ + heat'));
      na.appendChild(document.createTextNode(' (ص٧). الكتاب يعرضه كرسم توضيحي فقط، ولا يُنفَّذ في معمل المدرسة.'));
      note.appendChild(na);
      note.appendChild(warn('الصوديوم يتفاعل بشدة مع الماء، وتتولد كمية كبيرة من الحرارة قد تؤدي إلى اشتعال الهيدروجين المتصاعد أو انفجاره.'));
      note.appendChild(srcTag('المصدر: الكتاب ص٧–٨'));
      w.appendChild(note);
      return w;
    });

    /* ٦ — الإحلال المزدوج */
    addSection(6, 'الإحلال المزدوج: التعادل والترسيب', 'تفاعل بين مركبين أيونيين، غالبًا في محلول مائي، حيث تتبادل الأنيونات والكاتيونات مواضعها فيتكون مركبان جديدان (ص٩). جرّبي ثلاث خلطات من الكتاب وشوفي الدليل في كل واحدة.', 'ص٩–١١', function () {
      var w = h('div');
      w.appendChild(doubleLab());
      w.appendChild(p('azl-muted', 'دليل اليونيفرسال (شكل ٢٠، ص١٠): المحلول الحمضي لونه أحمر، والمتعادل أخضر، والقلوي أزرق/بنفسجي. في تفاعل التعادل يتغير اللون تدريجيًا حتى الأخضر عند نقطة التعادل.'));
      var c = card();
      c.style.marginTop = '10px';
      c.appendChild(h('div', 'azl-muted', 'تطبيق من الحياة (ص١١)'));
      c.appendChild(p('azl-obs', 'بعض المياه الجوفية تحتوي نسبة عالية من أملاح الكالسيوم والماغنسيوم، وهو ما يُعرف بـ«الماء العسر»، ويسبب تكلسات صلبة داخل أنابيب المياه. في محطات المعالجة تُضاف كربونات الصوديوم للتخلص من هذه الأملاح، فتحدث تفاعلات ترسيب تكوّن رواسب صلبة غير ذائبة في الماء يسهل التخلص منها.'));
      c.appendChild(srcTag('المصدر: الكتاب ص١١ — شكل ٢٣'));
      w.appendChild(c);
      return w;
    });

    /* ٧ — الأكسدة والاختزال */
    addSection(7, 'الأكسدة والاختزال', 'في تفاعل الخارصين مع كبريتات النحاس، قبل بدء التفاعل كان الخارصين ذرات متعادلة كهربيًا، بينما النحاس أيونات موجبة. اللي بيحصل: إلكترونات بتنتقل من ذرة لآخر (ص١٢–١٣).', 'ص١٢–١٣', function () {
      return redoxBlock();
    });

    /* ٨ — لغة الكيمياء والموازنة */
    addSection(8, 'لغة الكيمياء: الرمز والصيغة والمعادلة الموزونة', 'المعادلة الكيميائية هي لغة الدرس. هنا تدريب على الرمز والاسم والصيغة، ثم معمل موازنة: تعدّلي المعامل وتشوفي عدد ذرات كل عنصر على الناحيتين لحظة بلحظة.', 'الكتاب ص٤–١١', function () {
      var w = h('div', 'azl-grid');
      var a = h('div');
      var b = h('div');
      if (NS.labs['lab-chem-language']) {
        var h1 = h('div');
        a.appendChild(h1);
        setTimeout(function () { try { NS.labs['lab-chem-language'].mount(h1); } catch (e) { } }, 30);
      }
      if (NS.labs['lab-equations']) {
        var h2 = h('div');
        b.appendChild(h2);
        setTimeout(function () { try { NS.labs['lab-equations'].mount(h2); } catch (e) { } }, 30);
      }
      w.appendChild(a);
      w.appendChild(b);
      var note = card();
      note.appendChild(h('div', 'azl-muted', 'ملاحظة على الكتابة'));
      note.appendChild(p('azl-obs', 'رموز الحالة تُكتب صغيرة بعد الصيغة: (s) صلب، (l) سائل، (g) غاز، (aq) محلول مائي. والسهم ↑ يعني غازًا متصاعدًا، و↓ راسبًا، وΔ فوق السهم تعني التسخين، وdil تعني الحمض المخفف.'));
      note.appendChild(srcTag('كما هي مطبوعة في معادلات الكتاب ص٤–١١'));
      w.appendChild(note);
      /* حفظ الرموز والصيغ (bond-anim-memory.js): بيركّب نفسه على أي حاوية
         عليها data-an-chem-memory، فبنحطها جوه قسم لغة الكيمياء. */
      var memHost = h('div');
      memHost.setAttribute('data-an-chem-memory', '');
      var wrap = h('div');
      wrap.appendChild(w);
      wrap.appendChild(memHost);
      return wrap;
    });

    /* ٩ — الجدول الدوري */
    addSection(9, 'خريطة العناصر: ٢١ عنصرًا', 'كل عنصر في الدرس له رمز وموضع. اضغطي على أي عنصر تعرفي رمزه وعدده الذري وأين يظهر في الدرس.', 'الجدول الدوري القياسي', function () {
      return periodicBlock();
    });

    /* ١٠ — أسئلة */
    addSection(10, 'أسئلة الدرس', 'خمسة أسئلة على نمط أسئلة تقييم الدرس في الكتاب (ص١٤)، بتصحيح فوري وسبب لكل إجابة.', 'ص١٤', function () {
      return quizBlock();
    });

    /* ------------------------------ التذييل ------------------------------ */
    var foot = h('div', 'azl-foot');
    var stamp = h('div', 'azl-stamp', 'كل معادلة ورقم صفحة هنا من الكتاب الرسمي — مفيش محتوى من الذاكرة');
    foot.appendChild(stamp);
    foot.appendChild(h('div', null, 'المصدر: العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي — الترم الأول 2026/2027 — وزارة التربية والتعليم، الوحدة الأولى الدرس الأول (ص٢–١٤).'));
    var u = document.createElement('a');
    u.href = 'https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Prepratory/Prepratory3/Term1/StudentBook/Science_AR_Prp3_Tr1.pdf';
    u.target = '_blank'; u.rel = 'noopener noreferrer';
    u.textContent = 'نسخة الوزارة الرسمية (PDF)';
    foot.appendChild(u);
    foot.appendChild(h('div', null, 'مواضع العناصر في الجدول الدوري (المجموعة والدورة والعدد الذري) من الجدول الدوري القياسي، وليست من الكتاب: الكتاب لا يعرض جدولًا دوريًا في هذا الدرس.'));
    app.appendChild(foot);

    app.insertBefore(nav, app.children[2]);

    /* ------------------------------ التقدم ------------------------------ */
    function paint() {
      var n = 0;
      for (var k in S.done) if (S.done.hasOwnProperty(k)) n++;
      var pct = Math.min(100, Math.round(n / STEPS_TOTAL * 100));
      fill.style.width = pct + '%';
      numEl.textContent = ar(pct) + '%';
    }
    function markDone(key) {
      if (!key || S.done[key]) return;
      S.done[key] = 1;
      save(S);
      paint();
    }
    window.__azlMark = markDone;
    paint();

    /* ------------------------------ التمرير ------------------------------ */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (rows) {
        rows.forEach(function (r) {
          if (!r.isIntersecting) return;
          NAV.forEach(function (n2) {
            var on = (n2.sec === r.target);
            n2.btn.classList.toggle('on', on);
            if (on && n2.btn.scrollIntoView) {
              n2.btn.scrollIntoView({ inline: 'center', block: 'nearest' });
            }
          });
        });
      }, { rootMargin: '-45% 0px -45% 0px' });
      NAV.forEach(function (n3) { io.observe(n3.sec); });
    }

    root.appendChild(app);
  }

  /* markDone متاح لأقسام بُنيت قبل تعريفه */
  function markDone(key) {
    if (window.__azlMark) { window.__azlMark(key); return; }
    var s = load();
    if (!s.done[key]) { s.done[key] = 1; save(s); }
  }

  NS.widgets[ID] = {
    id: ID,
    title: 'الدرس الأول — أنواع التفاعلات الكيميائية',
    mount: mount
  };
  NS.labs['lesson-u1l1'] = NS.widgets[ID];
  NS.lessons = NS.lessons || {};
  NS.lessons['science:0:0'] = { widget: ID, title: 'أنواع التفاعلات الكيميائية', pages: 'ص٢–١٤' };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-widget="' + ID + '"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
