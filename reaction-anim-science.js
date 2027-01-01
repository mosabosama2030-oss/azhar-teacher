/* =====================================================================
   reaction-anim-science — حركة التفاعل على مستوى الذرات
   ---------------------------------------------------------------------
   الطالبة بتشوف الذرات نفسها: بتتحرك، الروابط بتتكسر، ذرات بتغيّر
   شريكها، وروابط جديدة بتتكوّن. مش رسمة ثابتة.
   ملف مستقل: صفر مكتبات، صفر طلبات شبكة، ومش بيلمس أي ملف من ملفات المحرك.
   الاستخدام عند الدمج:
     <script src="reaction-anim-science.js"></script>
     <div data-science-lab="reaction-anim"></div>
   أو بالنداء المباشر:  AzharScience.labs['reaction-anim'].mount(el)

   المصدر الوحيد للمعادلات: كتاب العلوم «اكتشف وتعلم» — الصف الثالث
   الإعدادي — الترم الأول 2026/2027 (وزارة التربية والتعليم).
   كل معادلة هنا مكتوبة بالحرف زي الكتاب، ومعاها رقم صفحتها المطبوعة،
   وكل رقم اتراجع على نسخة الكتاب الرسمية:
     ص٤   2Mg + O₂ → 2MgO
     ص٤   3Fe + 2O₂ → Fe₃O₄
     ص٤   2HgO → 2Hg + O₂
     ص٥   CaCO₃ → CaO + CO₂
     ص٥   Mg + 2HCl → MgCl₂ + H₂
     ص٧   2Na + 2H₂O → 2NaOH + H₂   (مش داخلة الأنيميشن: فيها ماء كمان)
     ص٨   Zn + CuSO₄ → ZnSO₄ + Cu
     ص١٠  NaOH + HCl → NaCl + H₂O
     ص١٠  Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂
     ص١١  AgNO₃ + NaCl → NaNO₃ + AgCl↓
     ص١٨  C + O₂ → CO₂
     ص١٩  CH₄ + 2O₂ → CO₂ + 2H₂O
   معادلة 2AgCl → 2Ag + Cl₂ مش في الكتاب، فمش موجودة هنا خالص.
   ===================================================================== */
(function () {
  'use strict';

  var NS = (window.AzharScience = window.AzharScience || {});
  if (!NS.labs) NS.labs = {};

  var ID = 'reaction-anim';
  var STYLE_ID = 'an-rx-style';

  /* ----------------------------- ١) العناصر -----------------------------
     الاسم العربي زي الكتاب: «خارصين» مش «زنك».
     الألوان: توكنز التطبيق (emerald/gold/cream/ink) + تلوين بسيط لكل
     عنصر عشان الطالبة تفرّق بين الذرات بالعين.
     ------------------------------------------------------------------- */
  var EL = {
    H:  { ar: 'هيدروجين',  bg: '#f7f4ec', fg: '#12211b', bd: '#c9c1ad' },
    C:  { ar: 'كربون',     bg: '#12211b', fg: '#f7f4ec' },
    N:  { ar: 'نيتروجين',  bg: '#3d6b7a', fg: '#ffffff' },
    O:  { ar: 'أكسجين',    bg: '#b4452f', fg: '#ffffff' },
    Na: { ar: 'صوديوم',    bg: '#1d6b52', fg: '#efdca6' },
    Mg: { ar: 'ماغنسيوم',  bg: '#15523f', fg: '#efdca6' },
    S:  { ar: 'كبريت',     bg: '#c8a53c', fg: '#2b2200' },
    Cl: { ar: 'كلور',      bg: '#2f7d5d', fg: '#ffffff' },
    Ca: { ar: 'كالسيوم',   bg: '#1d6b52', fg: '#efdca6' },
    Fe: { ar: 'حديد',      bg: '#3a4a44', fg: '#efdca6' },
    Cu: { ar: 'نحاس',      bg: '#a8623a', fg: '#fff5ea' },
    Zn: { ar: 'خارصين',    bg: '#15523f', fg: '#efdca6' },
    Ag: { ar: 'فضة',       bg: '#9aa8a3', fg: '#12211b' },
    Hg: { ar: 'زئبق',      bg: '#c0c8c4', fg: '#12211b' }
  };

  var AR_D = '٠١٢٣٤٥٦٧٨٩';
  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return AR_D.charAt(+d); });
  }
  function el(sym) { return EL[sym] || { ar: sym, bg: '#15523f', fg: '#efdca6' }; }

  /* ------------------------- ٢) قوالب الوحدات --------------------------
     الوحدة = جزيء أو أيون أو ذرة حرة.
     a: [رمز العنصر, إزاحة أفقية, إزاحة رأسية] — الإزاحات بخطوات متساوية
     b: [فهرس الذرة الأولى, فهرس الثانية, رتبة الرابطة, نوعها]
        نوع الرابطة: مش مكتوب = تكافؤية (خط متصل)، 'i' = تجاذب أيوني (خط متقطع)
     ------------------------------------------------------------------- */
  var SO4 = [
    ['S', 0, 0], ['O', 0, -0.72], ['O', 0.72, 0], ['O', 0, 0.72], ['O', -0.72, 0]
  ];
  var SO4_B = [[0, 1, 2], [0, 2, 2], [0, 3, 2], [0, 4, 2]];
  var NO3 = [
    ['N', 0, 0], ['O', -0.72, 0], ['O', 0.36, -0.62], ['O', 0.36, 0.62]
  ];
  var NO3_B = [[0, 1, 2], [0, 2, 1], [0, 3, 1]];

  /* أيون فلز + مجموعة سالبة: الفلز على شمال المجموعة، ورابطة متقطعة بينهم */
  function withIon(metal, off, base, baseBonds, ionTo) {
    var a = [[metal, off[0], off[1]]].concat(base);
    var b = baseBonds.map(function (q) { return [q[0] + 1, q[1] + 1, q[2], q[3]]; });
    b.unshift([0, ionTo + 1, 1, 'i']);
    return { a: a, b: b };
  }

  var U = {
    /* ذرات حرة */
    H:  { a: [['H', 0, 0]], b: [] },
    C:  { a: [['C', 0, 0]], b: [] },
    N:  { a: [['N', 0, 0]], b: [] },
    O:  { a: [['O', 0, 0]], b: [] },
    Na: { a: [['Na', 0, 0]], b: [] },
    Mg: { a: [['Mg', 0, 0]], b: [] },
    S:  { a: [['S', 0, 0]], b: [] },
    Cl: { a: [['Cl', 0, 0]], b: [] },
    Ca: { a: [['Ca', 0, 0]], b: [] },
    Fe: { a: [['Fe', 0, 0]], b: [] },
    Cu: { a: [['Cu', 0, 0]], b: [] },
    Zn: { a: [['Zn', 0, 0]], b: [] },
    Ag: { a: [['Ag', 0, 0]], b: [] },
    Hg: { a: [['Hg', 0, 0]], b: [] },

    /* جزيئات بسيطة */
    H2:  { a: [['H', -0.55, 0], ['H', 0.55, 0]], b: [[0, 1, 1]] },
    O2:  { a: [['O', -0.55, 0], ['O', 0.55, 0]], b: [[0, 1, 2]] },
    HCl: { a: [['H', -0.55, 0], ['Cl', 0.55, 0]], b: [[0, 1, 1]] },
    H2O: { a: [['O', 0, 0.12], ['H', -0.62, -0.5], ['H', 0.62, -0.5]], b: [[0, 1, 1], [0, 2, 1]] },
    CO2: { a: [['O', -0.78, 0], ['C', 0, 0], ['O', 0.78, 0]], b: [[0, 1, 2], [1, 2, 2]] },
    CH4: { a: [['C', 0, 0], ['H', 0, -0.82], ['H', 0.82, 0], ['H', 0, 0.82], ['H', -0.82, 0]], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },

    /* أكاسيد وهيدروكسيدات وأملاح */
    MgO:  { a: [['Mg', -0.5, 0], ['O', 0.5, 0]], b: [[0, 1, 1, 'i']] },
    HgO:  { a: [['Hg', -0.5, 0], ['O', 0.5, 0]], b: [[0, 1, 1, 'i']] },
    CaO:  { a: [['Ca', -0.55, 0], ['O', 0.55, 0]], b: [[0, 1, 1, 'i']] },
    NaCl: { a: [['Na', -0.55, 0], ['Cl', 0.55, 0]], b: [[0, 1, 1, 'i']] },
    AgCl: { a: [['Ag', -0.55, 0], ['Cl', 0.55, 0]], b: [[0, 1, 1, 'i']] },
    CuO:  { a: [['Cu', -0.5, 0], ['O', 0.5, 0]], b: [[0, 1, 1, 'i']] },
    NaOH: { a: [['Na', -1.25, 0], ['O', 0, 0], ['H', 0.72, -0.45]], b: [[0, 1, 1, 'i'], [1, 2, 1]] },
    MgCl2: { a: [['Mg', -0.62, 0], ['Cl', 0.42, -0.72], ['Cl', 0.42, 0.72]], b: [[0, 1, 1, 'i'], [0, 2, 1, 'i']] },
    CaCO3: { a: [['Ca', -1.75, 0.18], ['C', 0, 0], ['O', 0, -0.8], ['O', 0.8, 0.35], ['O', -0.8, 0.35]], b: [[1, 2, 1], [1, 3, 1], [1, 4, 1], [0, 4, 1, 'i']] },
    CO3:  { a: [['C', 0, 0], ['O', 0, -0.8], ['O', 0.8, 0.35], ['O', -0.8, 0.35]], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] },
    NO3:  { a: NO3, b: NO3_B },
    SO4:  { a: SO4, b: SO4_B },
    CuSO4: withIon('Cu', [-1.55, 0], SO4, SO4_B, 1),
    ZnSO4: withIon('Zn', [-1.55, 0], SO4, SO4_B, 1),
    AgNO3: withIon('Ag', [-1.5, 0], NO3, NO3_B, 1),
    NaNO3: withIon('Na', [-1.5, 0], NO3, NO3_B, 1),
    Fe3O4: {
      a: [['Fe', 0, -1.25], ['Fe', -1.12, 0.62], ['Fe', 1.12, 0.62],
          ['O', 0.5, -0.5], ['O', -0.5, -0.5], ['O', -0.5, 0.5], ['O', 0.5, 0.5]],
      b: [[0, 3, 1], [0, 4, 1], [1, 4, 1], [1, 5, 1], [2, 5, 1], [2, 6, 1]]
    }
  };

  U.OH = { a: [['O', 0, 0], ['H', 0.68, -0.42]], b: [[0, 1, 1]] };

  /* --------------------------- ٣) المشاهد ------------------------------
     كل تفاعل: ذراته (atoms = عدّاد الذرات)، ومعادلة الكتاب بصفحتها،
     وخطوات مرتّبة. كل خطوة فيها جملة عامية واحدة + مكان كل وحدة.
     الوحدة: ['القالب', س, ص, {st:حجم, lbl:اسم}] — الإحداثيات ٠..١ على المسرح.
     الخطوة كمان ممكن يكون فيها:
       fx: {heat, bubbles, ppt, tint, glow}  مؤثرات
     (انتقال الإلكترونات والأكسدة والاختزال مش هنا: لهم ملف تاني اسمه
      redox-anim-science.js)
     ------------------------------------------------------------------- */
  var TYPES = [
    {
      key: 'comb', name: 'اتحاد مباشر', hint: 'مادتين بيتحدوا ويكوّنوا مركب واحد',
      rx: [
        {
          key: 'mgo', title: 'ماغنسيوم + أكسجين', eq: '2Mg + O₂ → 2MgO', page: 'ص٤',
          atoms: { Mg: 2, O: 2 },
          steps: [
            { cap: 'حطّينا ذرتين ماغنسيوم، وفي النص جزيء أكسجين: ذرتين ماسكين بعض.',
              u: [['Mg', 0.14, 0.52], ['O2', 0.5, 0.52], ['Mg', 0.86, 0.52]] },
            { cap: 'قرّبنا لهب. حاسس بالحرارة؟ الرابطة بين ذرتي الأكسجين بدأت تتمط وتضعف.',
              u: [['Mg', 0.14, 0.52], ['O2', 0.5, 0.52, { st: 1.5 }], ['Mg', 0.86, 0.52]], fx: { heat: 0.6 } },
            { cap: 'الرابطة اتكسرت، وبقى عندنا ذرتين أكسجين حرّة لوحدهم.',
              u: [['Mg', 0.14, 0.52], ['O', 0.42, 0.38], ['O', 0.58, 0.66], ['Mg', 0.86, 0.52]], fx: { heat: 0.45 } },
            { cap: 'زي اتنين صحاب سابوا إيد بعض ومسكوا إيد غيرهم: كل أكسجين لمّ على ماغنسيوم.',
              u: [['Mg', 0.16, 0.52], ['O', 0.3, 0.52], ['O', 0.7, 0.52], ['Mg', 0.84, 0.52]] },
            { cap: 'بقى عندنا أكسيد ماغنسيوم، مادة بيضاء. وبص: عدد الذرات زي ما هو قبل وبعد.',
              u: [['MgO', 0.26, 0.48, { lbl: 'MgO' }], ['MgO', 0.74, 0.48, { lbl: 'MgO' }]], fx: { glow: 0.5 } }
          ]
        },
        {
          key: 'fe3o4', title: 'حديد + أكسجين', eq: '3Fe + 2O₂ → Fe₃O₄', page: 'ص٤',
          atoms: { Fe: 3, O: 4 },
          steps: [
            { cap: 'تلات ذرات حديد وجزيئين أكسجين، كل جزيء ذرتين ماسكين بعض.',
              u: [['Fe', 0.12, 0.26], ['Fe', 0.12, 0.74], ['Fe', 0.3, 0.5], ['O2', 0.66, 0.3], ['O2', 0.66, 0.7]] },
            { cap: 'ولّعنا. زي ما بتولّع عود كبريت: الحرارة بتمط روابط الأكسجين.',
              u: [['Fe', 0.12, 0.26], ['Fe', 0.12, 0.74], ['Fe', 0.3, 0.5], ['O2', 0.66, 0.3, { st: 1.35 }], ['O2', 0.66, 0.7, { st: 1.35 }]], fx: { heat: 0.8, glow: 0.3 } },
            { cap: 'الروابط اتكسرت، وبقى عندنا أربع ذرات أكسجين حرّة.',
              u: [['Fe', 0.12, 0.26], ['Fe', 0.12, 0.74], ['Fe', 0.3, 0.5], ['O', 0.52, 0.22], ['O', 0.6, 0.38], ['O', 0.52, 0.66], ['O', 0.6, 0.82]], fx: { heat: 0.5 } },
            { cap: 'الذرات كلها اتلمّت في حتة واحدة، وكل حديد مسك أكسجين حواليه.',
              u: [['Fe3O4', 0.56, 0.5]] },
            { cap: 'اتكوّن أكسيد الحديد المغناطيسي، والشرر بيطير. عدد الذرات زي ما هو.',
              u: [['Fe3O4', 0.56, 0.48, { lbl: 'Fe₃O₄' }]], fx: { glow: 0.8 } }
          ]
        }
      ]
    },
    {
      key: 'dec', name: 'انحلال حراري', hint: 'مركب واحد بيتفكك لمادتين أو أكتر بالحرارة',
      rx: [
        {
          key: 'hgo', title: 'أكسيد الزئبق', eq: '2HgO → 2Hg + O₂', page: 'ص٤',
          atoms: { Hg: 2, O: 2 },
          steps: [
            { cap: 'مسحوق أكسيد الزئبق الأحمر: كل جزيء فيه زئبق وأكسجين ماسكين بعض.',
              u: [['HgO', 0.3, 0.36], ['HgO', 0.7, 0.64]] },
            { cap: 'سخّنّاه بشدة. زي ما الميّة بتغلي: الروابط بدأت تتمط وتضعف.',
              u: [['HgO', 0.3, 0.36, { st: 1.25 }], ['HgO', 0.7, 0.64, { st: 1.25 }]], fx: { heat: 0.8 } },
            { cap: 'الرابطة اتكسرت، وكل ذرة رجعت لوحدها.',
              u: [['Hg', 0.26, 0.3], ['O', 0.4, 0.44], ['Hg', 0.74, 0.66], ['O', 0.6, 0.56]], fx: { heat: 0.4 } },
            { cap: 'ذرتي الأكسجين اتلمّوا تاني وكوّنوا جزيء أكسجين.',
              u: [['Hg', 0.22, 0.32], ['O2', 0.5, 0.5], ['Hg', 0.78, 0.66]] },
            { cap: 'النتيجة زئبق فضي اللون وأكسجين. عدد الذرات زي ما هو: زئبق اتنين وأكسجين اتنين.',
              u: [['Hg', 0.22, 0.32, { lbl: 'Hg' }], ['O2', 0.5, 0.5, { lbl: 'O₂' }], ['Hg', 0.78, 0.66, { lbl: 'Hg' }]], fx: { glow: 0.4 } }
          ]
        },
        {
          key: 'caco3', title: 'كربونات الكالسيوم', eq: 'CaCO₃ → CaO + CO₂', page: 'ص٥',
          atoms: { Ca: 1, C: 1, O: 3 },
          steps: [
            { cap: 'كربونات الكالسيوم: كالسيوم وكربون وتلات ذرات أكسجين في بلورة واحدة.',
              u: [['CaCO3', 0.5, 0.5]] },
            { cap: 'حرارة عالية جدًا. زي الفرن: البلورة بتسخن والروابط بتبدأ تضعف.',
              u: [['CaCO3', 0.5, 0.5, { st: 1.06 }]], fx: { heat: 0.9 } },
            { cap: 'رابطة الكربون بأكسجين اتكسرت، والمركب اتقسم لمادتين.',
              u: [['CaO', 0.32, 0.44], ['CO2', 0.6, 0.56]], fx: { heat: 0.5 } },
            { cap: 'أكسيد الكالسيوم فضل صلب، وثاني أكسيد الكربون طلع غاز وفقاعات.',
              u: [['CaO', 0.2, 0.3, { lbl: 'CaO' }], ['CO2', 0.7, 0.7, { lbl: 'CO₂' }]], fx: { bubbles: 0.8 } }
          ]
        }
      ]
    },
    {
      key: 'single', name: 'إحلال بسيط', hint: 'عنصر بياخد مكان عنصر تاني في مركبه',
      rx: [
        {
          key: 'zncu', title: 'خارصين + كبريتات النحاس', eq: 'Zn + CuSO₄ → ZnSO₄ + Cu', page: 'ص٨',
          atoms: { Zn: 1, Cu: 1, S: 1, O: 4 }, solution: true, pptColor: '#a8623a', pptX: 0.16,
          steps: [
            { cap: 'ساق خارصين في محلول أزرق. شايف اللون الأزرق ده؟ ده كبريتات النحاس.',
              u: [['Zn', 0.12, 0.5], ['CuSO4', 0.62, 0.5]], fx: { tint: 0 } },
            { cap: 'الرابطة بين النحاس والكبريتات بدأت تضعف، والخارصين قرّب من الملح.',
              u: [['Zn', 0.16, 0.5], ['CuSO4', 0.6, 0.5]], fx: { tint: 0.1 } },
            { cap: 'الخارصين دخل مكان النحاس في الملح، والنحاس بقى حر.',
              u: [['Cu', 0.14, 0.52], ['ZnSO4', 0.62, 0.5]], fx: { tint: 0.4 } },
            { cap: 'بص على اللون: الأزرق بيبهت، والنحاس الأحمر بيترسّب على الساق.',
              u: [['Cu', 0.16, 0.79, { lbl: 'Cu' }], ['ZnSO4', 0.62, 0.46]], fx: { tint: 0.75, ppt: 0.35 } },
            { cap: 'بقى كبريتات خارصين عديمة اللون في المحلول، ونحاس مترسّب. والذرات زي ما هي.',
              u: [['Cu', 0.16, 0.8, { lbl: 'Cu' }], ['ZnSO4', 0.62, 0.44, { lbl: 'ZnSO₄' }]], fx: { tint: 1, ppt: 0.35 } }
          ]
        },
        {
          key: 'mghcl', title: 'ماغنسيوم + حمض هيدروكلوريك', eq: 'Mg + 2HCl → MgCl₂ + H₂', page: 'ص٥',
          atoms: { Mg: 1, H: 2, Cl: 2 }, solution: true,
          steps: [
            { cap: 'شريط ماغنسيوم في حمض مخفف: جزيئين، كل واحد هيدروجين وكلور.',
              u: [['Mg', 0.14, 0.5], ['HCl', 0.6, 0.3], ['HCl', 0.6, 0.7]], fx: { tint: 0.9 } },
            { cap: 'الحمض بيفكك: الهيدروجين ساب الكلور وبعد عنه.',
              u: [['Mg', 0.14, 0.5], ['H', 0.46, 0.24], ['Cl', 0.64, 0.34], ['H', 0.46, 0.68], ['Cl', 0.64, 0.76]], fx: { tint: 0.9 } },
            { cap: 'الماغنسيوم خد مكان الهيدروجين، والهيدروجين اتلم في جزيء.',
              u: [['MgCl2', 0.26, 0.5], ['H2', 0.7, 0.46]], fx: { tint: 0.9 } },
            { cap: 'غاز الهيدروجين طلع فقاعات، والمحلول بقى كلوريد ماغنسيوم.',
              u: [['MgCl2', 0.26, 0.46, { lbl: 'MgCl₂' }], ['H2', 0.72, 0.28, { lbl: 'H₂' }]], fx: { tint: 0.9, bubbles: 0.9 } }
          ]
        }
      ]
    },
    {
      key: 'double', name: 'إحلال مزدوج', hint: 'الأيونات بتبادل الشركاء، وممكن يطلع راسب',
      rx: [
        {
          key: 'agcl', title: 'نترات الفضة + كلوريد صوديوم', eq: 'AgNO₃ + NaCl → NaNO₃ + AgCl↓', page: 'ص١١',
          atoms: { Ag: 1, N: 1, O: 3, Na: 1, Cl: 1 }, solution: true, pptColor: '#f2eee4', pptX: 0.72,
          steps: [
            { cap: 'محلولين شفافين: نترات فضة وكلوريد صوديوم، قبل ما يتلاقوا.',
              u: [['AgNO3', 0.3, 0.46], ['NaCl', 0.76, 0.58]], fx: { tint: 1 } },
            { cap: 'في المحلول كل ملح بيفكك لأيونات: فضة ونترات وصوديوم وكلور.',
              u: [['Ag', 0.12, 0.46], ['NO3', 0.38, 0.4], ['Na', 0.66, 0.58], ['Cl', 0.88, 0.52]], fx: { tint: 1 } },
            { cap: 'زي ما اتنين بيبدلوا أماكنهم: الفضة مسكت الكلور، والصوديوم مسك النترات.',
              u: [['NaNO3', 0.34, 0.6], ['AgCl', 0.72, 0.4]], fx: { tint: 1 } },
            { cap: 'كلوريد الفضة مابيدوبش في الماء، فنزل راسب أبيض في قاع الأنبوبة.',
              u: [['NaNO3', 0.34, 0.62], ['AgCl', 0.72, 0.8, { lbl: 'AgCl' }]], fx: { tint: 1, ppt: 1 } },
            { cap: 'النتيجة راسب أبيض ومحلول نترات صوديوم. وكل ذرة موجودة قبل وبعد.',
              u: [['NaNO3', 0.34, 0.58, { lbl: 'NaNO₃' }], ['AgCl', 0.72, 0.82, { lbl: 'AgCl ↓' }]], fx: { tint: 1, ppt: 1 } }
          ]
        },
        {
          key: 'naoh', title: 'هيدروكسيد صوديوم + حمض هيدروكلوريك', eq: 'NaOH + HCl → NaCl + H₂O', page: 'ص١٠',
          atoms: { Na: 1, O: 1, H: 2, Cl: 1 }, solution: true,
          steps: [
            { cap: 'هيدروكسيد صوديوم، وده قلوي شفاف عديم اللون، وجنبه حمض هيدروكلوريك.',
              u: [['NaOH', 0.31, 0.5], ['HCl', 0.74, 0.5]], fx: { tint: 0.8 } },
            { cap: 'الاتنين بيفككوا لأيونات في الماء: صوديوم وهيدروكسيد وهيدروجين وكلور.',
              u: [['Na', 0.12, 0.5], ['OH', 0.36, 0.5], ['H', 0.66, 0.5], ['Cl', 0.88, 0.5]], fx: { tint: 0.8 } },
            { cap: 'الهيدروجين لاقى الهيدروكسيد وكوّنوا ماء، والصوديوم مسك الكلور.',
              u: [['H2O', 0.34, 0.4], ['NaCl', 0.72, 0.62]], fx: { tint: 0.8 } },
            { cap: 'بقى ملح طعام وماء: حمض مع قلوي، وده اسمه تفاعل التعادل.',
              u: [['H2O', 0.34, 0.36, { lbl: 'H₂O' }], ['NaCl', 0.72, 0.6, { lbl: 'NaCl' }]], fx: { tint: 0.9, heat: 0.45 } }
          ]
        }
      ]
    },
    {
      key: 'burn', name: 'احتراق', hint: 'مادة بتتفاعل مع الأكسجين، وبتطلع حرارة وضوء',
      rx: [
        {
          key: 'co2', title: 'كربون + أكسجين', eq: 'C + O₂ → CO₂', page: 'ص١٨',
          atoms: { C: 1, O: 2 },
          steps: [
            { cap: 'قطعة فحم، يعني كربون، وجنبها جزيء أكسجين.',
              u: [['C', 0.2, 0.5], ['O2', 0.66, 0.5]] },
            { cap: 'ولّعنا. زي ما بتولّع الفحم في الشواية: الحرارة وصلت للأكسجين.',
              u: [['C', 0.2, 0.5], ['O2', 0.66, 0.5, { st: 1.35 }]], fx: { heat: 0.7, glow: 0.3 } },
            { cap: 'الرابطة بين ذرتي الأكسجين اتكسرت، وبقى عندنا ذرتين حرّة.',
              u: [['C', 0.2, 0.5], ['O', 0.54, 0.34], ['O', 0.72, 0.64]], fx: { heat: 0.6 } },
            { cap: 'كل أكسجين عمل رابطة مزدوجة مع الكربون اللي في النص.',
              u: [['CO2', 0.48, 0.5]], fx: { heat: 0.5, glow: 0.5 } },
            { cap: 'طلع غاز ثاني أكسيد الكربون: احتراق تام في وفرة من الأكسجين.',
              u: [['CO2', 0.48, 0.46, { lbl: 'CO₂' }]], fx: { glow: 1, heat: 0.5 } }
          ]
        },
        {
          key: 'ch4', title: 'ميثان + أكسجين', eq: 'CH₄ + 2O₂ → CO₂ + 2H₂O', page: 'ص١٩',
          atoms: { C: 1, H: 4, O: 4 },
          steps: [
            { cap: 'غاز الميثان: كربون في النص وحواليه أربع ذرات هيدروجين، وجنبه أكسجين.',
              u: [['CH4', 0.2, 0.5], ['O2', 0.64, 0.26], ['O2', 0.64, 0.74]] },
            { cap: 'ولّعنا بلهب، زي بوتاجاز البيت: الطاقة كسرت الروابط.',
              u: [['CH4', 0.2, 0.5, { st: 1.1 }], ['O2', 0.64, 0.26, { st: 1.3 }], ['O2', 0.64, 0.74, { st: 1.3 }]], fx: { heat: 0.8, glow: 0.4 } },
            { cap: 'الروابط كلها اتكسرت: كربون وهيدروجين وأكسجين كلهم ذرات حرّة.',
              u: [['H', 0.14, 0.22], ['H', 0.14, 0.5], ['H', 0.14, 0.78], ['H', 0.34, 0.22], ['C', 0.34, 0.5],
                  ['O', 0.56, 0.22], ['O', 0.56, 0.5], ['O', 0.56, 0.78], ['O', 0.8, 0.5]], fx: { heat: 0.6 } },
            { cap: 'الكربون مسك أكسجين، وكل هيدروجين مسك أكسجين معاه.',
              u: [['CO2', 0.3, 0.46], ['H2O', 0.72, 0.24], ['H2O', 0.72, 0.74]], fx: { heat: 0.5, glow: 0.6 } },
            { cap: 'بقى ثاني أكسيد كربون وبخار ماء وحرارة: ده الاحتراق التام.',
              u: [['CO2', 0.3, 0.44, { lbl: 'CO₂' }], ['H2O', 0.72, 0.22, { lbl: 'H₂O' }], ['H2O', 0.72, 0.74, { lbl: 'H₂O' }]], fx: { glow: 1, heat: 0.4 } }
          ]
        }
      ]
    }
  ];

  /* ------------------- ٣ب) الطبقة السينمائية على البيانات -------------------
     pro: العنصر اللي الكاميرا بتبدأ بيه (نواة + مدارات) قبل التفاعل.
     lat: نفس العنصر، بيتكوّن منه شبيكة الذرات في الخلفية.
     MAT: لون المادة الحقيقية للناتج زي ما الكتاب بيوصفها + اسم المادة.
          c:null يعني مادة عديمة اللون (غاز أو سائل شفاف) — بنكتبها بالكلام
          ومش بنلوّن الذرات بلون مش حقيقي.
     ------------------------------------------------------------------- */
  var SHELLS = {
    H: [1], C: [2, 4], N: [2, 5], O: [2, 6], Na: [2, 8, 1], Mg: [2, 8, 2],
    S: [2, 8, 6], Cl: [2, 8, 7], Ca: [2, 8, 8, 2], Fe: [2, 8, 14, 2],
    Cu: [2, 8, 18, 1], Zn: [2, 8, 18, 2], Ag: [2, 8, 18, 18, 1],
    Hg: [2, 8, 18, 32, 18, 2]
  };

  /* نص الشرح بصوت المعلّم: نفس جمل الكابشن بالحرف (عامية مصرية، ٨–١٥ كلمة).
     [٠] خطوتين المقدمة (بناء الذرّة، والكاميرا تبعد) و[١] خطوات التفاعل. */
  /* نص الشرح بصوت المعلّم: لغة إنسان عادي، نفس جمل الكابشن بالحرف.
     [٠] خطوتين المقدمة، و[١] خطوات التفاعل. مفيش أي رموز كيميائية
     في الكلام — المعادلة نفسها معروضة في رأس الكارت. */
  var NARR = {
    mgo: [
      ['بص معايا على الذرة دي. النواة في النص، والإلكترونات بتلف حواليها.', 'تعالى نبعد شوية. الذرة دي واحدة من ذرات كتير زيها في المادة.'],
      [
        'حطّينا ذرتين ماغنسيوم، وفي النص جزيء أكسجين: ذرتين ماسكين بعض.',
        'قرّبنا لهب. حاسس بالحرارة؟ الرابطة بين ذرتي الأكسجين بدأت تتمط وتضعف.',
        'الرابطة اتكسرت، وبقى عندنا ذرتين أكسجين حرّة لوحدهم.',
        'زي اتنين صحاب سابوا إيد بعض ومسكوا إيد غيرهم: كل أكسجين لمّ على ماغنسيوم.',
        'بقى عندنا أكسيد ماغنسيوم، مادة بيضاء. وبص: عدد الذرات زي ما هو قبل وبعد.'
      ]
    ],
    cuo: [
      ['بص معايا على الذرة دي: نواة في النص وإلكترونات بتلف حواليها.', 'تعالى نبعد شوية. سلك النحاس فيه ذرات كتير زي دي.'],
      [
        'سلك نحاس لامع، وجنبه جزيء أكسجين. شايف لمعة النحاس؟',
        'ولّعنا. الحرارة وصلت للأكسجين، والرابطة بين ذرتيه بدأت تتمط.',
        'الرابطة اتكسرت، وبقى عندنا ذرتين أكسجين حرّة.',
        'كل أكسجين لمّ على ذرة نحاس، والسطح بدأ يسود قدام عينك.',
        'أكسيد النحاس: طبقة سوداء على السلك، واللمعة راحت. والذرات زي ما هي.'
      ]
    ],
    fe3o4: [
      ['بص معايا على ذرة الحديد: نواة في النص وإلكترونات بتلف حواليها.', 'تعالى نبعد. الصوف الفولاذي فيه ذرات حديد كتير زي دي.'],
      [
        'تلات ذرات حديد وجزيئين أكسجين، كل جزيء ذرتين ماسكين بعض.',
        'ولّعنا. زي ما بتولّع عود كبريت: الحرارة بتمط روابط الأكسجين.',
        'الروابط اتكسرت، وبقى عندنا أربع ذرات أكسجين حرّة.',
        'الذرات كلها اتلمّت في حتة واحدة، وكل حديد مسك أكسجين حواليه.',
        'اتكوّن أكسيد الحديد المغناطيسي، والشرر بيطير. عدد الذرات زي ما هو.'
      ]
    ],
    hgo: [
      ['بص معايا على ذرة الزئبق: نواة في النص وإلكترونات بتلف حواليها.', 'تعالى نبعد. المسحوق الأحمر ده كله ذرات زئبق وأكسجين زي دي.'],
      [
        'مسحوق أكسيد الزئبق الأحمر: كل جزيء فيه زئبق وأكسجين ماسكين بعض.',
        'سخّنّاه بشدة. زي ما الميّة بتغلي: الروابط بدأت تتمط وتضعف.',
        'الرابطة اتكسرت، وكل ذرة رجعت لوحدها.',
        'ذرتي الأكسجين اتلمّوا تاني وكوّنوا جزيء أكسجين.',
        'النتيجة زئبق فضي اللون وأكسجين. عدد الذرات زي ما هو: زئبق اتنين وأكسجين اتنين.'
      ]
    ],
    caco3: [
      ['بص معايا على ذرة الكالسيوم: نواة في النص وإلكترونات بتلف حواليها.', 'تعالى نبعد. البلورة فيها ذرات كتير من نفس العنصر.'],
      [
        'كربونات الكالسيوم: كالسيوم وكربون وتلات ذرات أكسجين في بلورة واحدة.',
        'حرارة عالية جدًا. زي الفرن: البلورة بتسخن والروابط بتبدأ تضعف.',
        'رابطة الكربون بأكسجين اتكسرت، والمركب اتقسم لمادتين.',
        'أكسيد الكالسيوم فضل صلب، وثاني أكسيد الكربون طلع غاز وفقاعات.'
      ]
    ],
    zncu: [
      ['بص معايا على ذرة الخارصين: نواة في النص وإلكترونات بتلف حواليها.', 'تعالى نبعد. ساق الخارصين فيها ذرات كتير زي دي.'],
      [
        'ساق خارصين في محلول أزرق. شايف اللون الأزرق ده؟ ده كبريتات النحاس.',
        'الرابطة بين النحاس والكبريتات بدأت تضعف، والخارصين قرّب من الملح.',
        'الخارصين دخل مكان النحاس في الملح، والنحاس بقى حر.',
        'بص على اللون: الأزرق بيبهت، والنحاس الأحمر بيترسّب على الساق.',
        'بقى كبريتات خارصين عديمة اللون في المحلول، ونحاس مترسّب. والذرات زي ما هي.'
      ]
    ],
    mghcl: [
      ['بص معايا على ذرة الماغنسيوم: نواة في النص وإلكترونات بتلف حواليها.', 'تعالى نبعد. شريط الماغنسيوم فيه ذرات كتير زي دي.'],
      [
        'شريط ماغنسيوم في حمض مخفف: جزيئين، كل واحد هيدروجين وكلور.',
        'الحمض بيفكك: الهيدروجين ساب الكلور وبعد عنه.',
        'الماغنسيوم خد مكان الهيدروجين، والهيدروجين اتلم في جزيء.',
        'غاز الهيدروجين طلع فقاعات، والمحلول بقى كلوريد ماغنسيوم.'
      ]
    ],
    agcl: [
      ['بص معايا على ذرة الفضة: نواة في النص وإلكترونات بتلف حواليها.', 'تعالى نبعد. محلول نترات الفضة فيه ذرات فضة كتير زي دي.'],
      [
        'محلولين شفافين: نترات فضة وكلوريد صوديوم، قبل ما يتلاقوا.',
        'في المحلول كل ملح بيفكك لأيونات: فضة ونترات وصوديوم وكلور.',
        'زي ما اتنين بيبدلوا أماكنهم: الفضة مسكت الكلور، والصوديوم مسك النترات.',
        'كلوريد الفضة مابيدوبش في الماء، فنزل راسب أبيض في قاع الأنبوبة.',
        'النتيجة راسب أبيض ومحلول نترات صوديوم. وكل ذرة موجودة قبل وبعد.'
      ]
    ],
    naoh: [
      ['بص معايا على ذرة الصوديوم: نواة في النص وإلكترونات بتلف حواليها.', 'تعالى نبعد. المحلول فيه ذرات صوديوم كتير زي دي.'],
      [
        'هيدروكسيد صوديوم، وده قلوي شفاف عديم اللون، وجنبه حمض هيدروكلوريك.',
        'الاتنين بيفككوا لأيونات في الماء: صوديوم وهيدروكسيد وهيدروجين وكلور.',
        'الهيدروجين لاقى الهيدروكسيد وكوّنوا ماء، والصوديوم مسك الكلور.',
        'بقى ملح طعام وماء: حمض مع قلوي، وده اسمه تفاعل التعادل.'
      ]
    ],
    co2: [
      ['بص معايا على ذرة الكربون: نواة في النص وإلكترونات بتلف حواليها.', 'تعالى نبعد. قطعة الفحم كلها ذرات كربون زي دي.'],
      [
        'قطعة فحم، يعني كربون، وجنبها جزيء أكسجين.',
        'ولّعنا. زي ما بتولّع الفحم في الشواية: الحرارة وصلت للأكسجين.',
        'الرابطة بين ذرتي الأكسجين اتكسرت، وبقى عندنا ذرتين حرّة.',
        'كل أكسجين عمل رابطة مزدوجة مع الكربون اللي في النص.',
        'طلع غاز ثاني أكسيد الكربون: احتراق تام في وفرة من الأكسجين.'
      ]
    ],
    ch4: [
      ['بص معايا على ذرة الكربون: نواة في النص وإلكترونات بتلف حواليها.', 'تعالى نبعد. غاز الميثان جزيئات كتير زي دي.'],
      [
        'غاز الميثان: كربون في النص وحواليه أربع ذرات هيدروجين، وجنبه أكسجين.',
        'ولّعنا بلهب، زي بوتاجاز البيت: الطاقة كسرت الروابط.',
        'الروابط كلها اتكسرت: كربون وهيدروجين وأكسجين كلهم ذرات حرّة.',
        'الكربون مسك أكسجين، وكل هيدروجين مسك أكسجين معاه.',
        'بقى ثاني أكسيد كربون وبخار ماء وحرارة: ده الاحتراق التام.'
      ]
    ],
  };

  var PRO = {
    mgo: 'Mg', fe3o4: 'Fe', cuo: 'Cu', hgo: 'Hg', caco3: 'Ca',
    zncu: 'Zn', mghcl: 'Mg', agcl: 'Ag', naoh: 'Na', co2: 'C', ch4: 'C'
  };

  var MAT = {
    /* اللون مأخوذ بالحرف من وصف الكتاب: ص٤ «مادة بيضاء»، «طبقة سوداء»،
       «زئبق فضي اللون»، ص٨ «النحاس الأحمر»، ص١١ «راسب أبيض».
       أي مادة الكتاب مذكرش لونها: بنكتب اسمها بس من غير لون. */
    mgo:   { c: '#f1eee2', n: 'مادة بيضاء', u: ['MgO'] },
    cuo:   { c: '#151517', n: 'طبقة سوداء', u: ['CuO'] },
    hgo:   { c: '#c9ced3', n: 'زئبق فضي اللون', u: ['Hg'] },
    zncu:  { c: '#b4402c', n: 'نحاس أحمر', u: ['Cu'] },
    agcl:  { c: '#f6f6ef', n: 'راسب أبيض', u: ['AgCl'] },
    fe3o4: { c: null, n: 'أكسيد حديد مغناطيسي', u: [] },
    caco3: { c: null, n: 'أكسيد كالسيوم', u: [] },
    naoh:  { c: null, n: 'ملح طعام', u: [] },
    mghcl: { c: null, n: 'غاز عديم اللون', u: [] },
    co2:   { c: null, n: 'غاز عديم اللون', u: [] },
    ch4:   { c: null, n: 'غازات عديمة اللون', u: [] }
  };

  /* مشهد النحاس: المستخدم طلب اللون الحقيقي، والنحاس بيتأكسد ويسوَد (ص٤) */
  TYPES[0].rx.push({
    key: 'cuo', title: 'نحاس + أكسجين', eq: '2Cu + O₂ → 2CuO', page: 'ص٤',
    atoms: { Cu: 2, O: 2 },
    steps: [
      { cap: 'سلك نحاس لامع، وجنبه جزيء أكسجين. شايف لمعة النحاس؟',
        u: [['Cu', 0.18, 0.5], ['O2', 0.5, 0.5], ['Cu', 0.82, 0.5]] },
      { cap: 'ولّعنا. الحرارة وصلت للأكسجين، والرابطة بين ذرتيه بدأت تتمط.',
        u: [['Cu', 0.18, 0.5], ['O2', 0.5, 0.5, { st: 1.5 }], ['Cu', 0.82, 0.5]], fx: { heat: 0.65 } },
      { cap: 'الرابطة اتكسرت، وبقى عندنا ذرتين أكسجين حرّة.',
        u: [['Cu', 0.18, 0.5], ['O', 0.44, 0.34], ['O', 0.56, 0.66], ['Cu', 0.82, 0.5]], fx: { heat: 0.45 } },
      { cap: 'كل أكسجين لمّ على ذرة نحاس، والسطح بدأ يسود قدام عينك.',
        u: [['CuO', 0.28, 0.48], ['CuO', 0.72, 0.48]], fx: { heat: 0.3 } },
      { cap: 'أكسيد النحاس: طبقة سوداء على السلك، واللمعة راحت. والذرات زي ما هي.',
        u: [['CuO', 0.3, 0.48, { lbl: 'CuO' }], ['CuO', 0.7, 0.48, { lbl: 'CuO' }]], fx: { glow: 0.25 } }
    ]
  });

  /* المقدمة السينمائية لكل تفاعل: ذرّة بتتبني، وبعدين الكاميرا تبعد على شبيكة */
  TYPES.forEach(function (t) {
    t.rx.forEach(function (rx) {
      rx.pro = PRO[rx.key] || null;
      var last = rx.steps[rx.steps.length - 1];
      if (MAT[rx.key]) last.mat = MAT[rx.key];
      if (!rx.pro || rx.__pro) return;
      rx.__pro = true;
      var sym = rx.pro, s0 = rx.steps[0];
      var pc = NARR[rx.key] ? NARR[rx.key][0] : ['', ''];
      rx.steps.unshift(
        {
          pro: true, build: sym, cam: { x: 0.5, y: 0.5, z: 2.2 },
          cap: pc[0],
          u: [[sym, 0.5, 0.5]]
        },
        {
          pro: true, lat: sym,
          cap: pc[1],
          u: s0.u.map(function (q) { return q.slice(); })
        }
      );
    });
  });

  /* ---------------------------- ٤) الأنماط ----------------------------- */
  var CSS = [
    '.an-rx{--em:#0c3a2d;--em2:#15523f;--em3:#1d6b52;--gold:#c8a53c;--gold2:#efdca6;',
    '--cream:#f7f4ec;--paper:#fff;--ink:#12211b;--muted:#6c7c74;--line:#e6e1d3;--ok:#2f7d5d;--bad:#b4452f;',
    'font-family:"Segoe UI",Tahoma,"Cairo","Noto Naskh Arabic",sans-serif;color:var(--ink);direction:rtl;text-align:right;}',
    '.an-rx *{box-sizing:border-box;}',
    '.an-rx-card{background:var(--paper);border:1px solid var(--line);border-radius:20px;padding:14px;}',
    '.an-rx-head{display:flex;align-items:flex-start;gap:10px;flex-wrap:wrap;}',
    '.an-rx-logo{width:36px;height:36px;border-radius:12px;background:linear-gradient(160deg,var(--em),#0a2f25);',
    'display:flex;align-items:center;justify-content:center;color:var(--gold);font-weight:800;font-size:14px;flex:0 0 auto;}',
    '.an-rx-tt{flex:1;min-width:0;}',
    '.an-rx-title{font-size:17px;font-weight:800;color:var(--em);line-height:1.25;}',
    '.an-rx-sub{font-size:11.5px;color:var(--muted);margin-top:2px;}',
    '.an-rx-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 0;}',
    '.an-rx-tab{flex:1 1 30%;padding:8px 6px;border-radius:11px;border:1px solid var(--line);background:var(--cream);',
    'font-family:inherit;font-size:11.5px;font-weight:700;color:var(--em);cursor:pointer;line-height:1.3;}',
    '.an-rx-tab:hover{border-color:var(--gold);background:#fdf8e9;}',
    '.an-rx-tab.on{background:var(--em);border-color:var(--em);color:#fff;}',
    '.an-rx-hint{font-size:11px;color:var(--muted);margin:8px 0 0;line-height:1.6;}',
    '.an-rx-rx{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 0;}',
    '.an-rx-rxb{padding:6px 10px;border-radius:999px;border:1px solid var(--line);background:#fff;font-family:inherit;',
    'font-size:11px;color:var(--em3);cursor:pointer;}',
    '.an-rx-rxb.on{background:var(--gold2);border-color:var(--gold);color:#5a4408;font-weight:800;}',
    '.an-rx-stage{margin-top:10px;background:#0a2b22;border-radius:16px;overflow:hidden;position:relative;transform:translateZ(0);}',
    '.an-rx-row{display:flex;align-items:stretch;}',
    '.an-rx-cw{flex:1;min-width:0;position:relative;}',
    '.an-rx-cv{display:block;width:100%;aspect-ratio:4/3;height:auto;}',
    '.an-rx-cnt{flex:0 0 80px;padding:7px 5px 6px;background:rgba(255,255,255,.05);border-right:1px solid rgba(239,220,166,.18);}',
    '.an-rx-ct{font-size:9px;color:#9fb8ac;text-align:center;margin:0 0 5px;letter-spacing:.2px;}',
    '.an-rx-cr{display:flex;align-items:center;justify-content:space-between;gap:2px;padding:2px 0;font-size:10px;color:#d5e8de;}',
    '.an-rx-cr b{font-size:11px;color:var(--gold2);direction:ltr;unicode-bidi:isolate;font-weight:800;}',
    '.an-rx-cr .nn{font-variant-numeric:tabular-nums;font-size:10.5px;direction:ltr;unicode-bidi:isolate;}',
    '.an-rx-cr .eq{font-size:9px;color:#8fb0a1;}',
    '.an-rx-cr .ck{font-size:9px;color:#7fd39b;}',
    '.an-rx-cf{font-size:8.5px;color:#7f9b8e;text-align:center;margin-top:6px;line-height:1.5;}',
    '.an-rx-cap{padding:9px 12px 10px;font-size:12.5px;line-height:1.7;color:#e6f2ec;background:#0a2b22;',
    'border-top:1px solid rgba(255,255,255,.08);min-height:61px;transition:opacity .22s linear,transform .22s cubic-bezier(.2,.9,.3,1);}',
    '.an-rx-cap.swap{opacity:0;transform:translateY(5px);}',
    '.an-rx-enter{animation:an-rx-pop .62s cubic-bezier(.22,.9,.28,1) both;}',
    '@keyframes an-rx-pop{from{opacity:0;transform:translateY(14px) scale(.972)}to{opacity:1;transform:translateY(0) scale(1)}}',
    '.an-rx-ctrl{display:flex;align-items:center;gap:6px;margin-top:10px;}',
    '.an-rx-btn{padding:9px 12px;border:0;border-radius:11px;background:var(--em);color:#fff;font-family:inherit;',
    'font-size:12.5px;font-weight:700;cursor:pointer;flex:0 0 auto;}',
    '.an-rx-btn:hover{background:var(--em3);}',
    '.an-rx-btn.ghost{background:transparent;border:1px solid var(--line);color:var(--em);}',
    '.an-rx-btn:disabled{opacity:.4;cursor:default;}',
    '.an-rx-dots{display:flex;gap:5px;flex:1;justify-content:center;align-items:center;}',
    '.an-rx-dot{width:9px;height:9px;border-radius:50%;background:var(--line);border:0;padding:0;cursor:pointer;transition:.15s;}',
    '.an-rx-dot.on{background:var(--gold);transform:scale(1.3);}',
    '.an-rx-eq{direction:ltr;unicode-bidi:isolate;text-align:center;background:var(--cream);border:1px dashed var(--line);',
    'border-radius:12px;padding:10px 8px;margin:10px 0 0;font-size:16px;font-weight:800;color:var(--em);letter-spacing:.2px;}',
    '.an-rx-eq .pg{display:block;direction:rtl;unicode-bidi:isolate;font-size:10.5px;color:var(--muted);font-weight:400;margin-top:4px;letter-spacing:0;}',
    '.an-rx-ltr{direction:ltr;unicode-bidi:isolate;display:inline-block;}',
    '.an-rx-foot{font-size:10px;color:#a9b5ae;text-align:center;margin:10px 0 0;line-height:1.7;}',
    '@media(max-width:420px){.an-rx{padding:0}.an-rx-card{padding:12px;border-radius:16px}.an-rx-title{font-size:16px}',
    '.an-rx-tab{font-size:10.5px;padding:7px 4px}.an-rx-eq{font-size:14.5px}.an-rx-cnt{flex-basis:74px}.an-rx-cap{font-size:12px}}',
    '@media (prefers-reduced-motion:reduce){.an-rx-enter{animation:none!important}.an-rx-cap{transition:none}.an-rx-dot{transition:none}}',
    /* ملء الشاشة: بنصغّر واجهة الكارت عشان المسرح ياخد أكبر مساحة ممكنة */
    '.an-rx-fs{padding:8px;}',
    '.an-rx-fs .an-rx-sub,.an-rx-fs .an-rx-hint,.an-rx-fs .an-rx-foot{display:none;}',
    '.an-rx-fs .an-rx-logo{width:28px;height:28px;border-radius:9px;font-size:12px;}',
    '.an-rx-fs .an-rx-title{font-size:15px;}',
    '.an-rx-fs .an-rx-tabs{margin-top:6px;gap:4px;}',
    '.an-rx-fs .an-rx-tab{font-size:9.5px;padding:4px 3px;border-radius:8px;flex:1 1 17%;}',
    '.an-rx-fs .an-rx-rx{margin-top:4px;gap:4px;}',
    '.an-rx-fs .an-rx-rxb{font-size:9.5px;padding:4px 8px;}',
    '.an-rx-fs .an-rx-ctrl{margin-top:6px;gap:4px;}',
    '.an-rx-fs .an-rx-btn{font-size:11px;padding:6px 9px;border-radius:9px;}',
    '.an-rx-fs .an-rx-dots{gap:3px;}',
    '.an-rx-fs .an-rx-stage{margin-top:6px;border-radius:12px;}',
    '.an-rx-fs .an-rx-eq{font-size:14px;padding:5px 8px;}',
    '.an-rx-fs .an-rx-eq .pg{font-size:9.5px;margin-top:2px;}',
    '.an-rx-fs2 .an-rx-dots{display:none;}',
    '.an-rx-fs2 .an-rx-tab{font-size:9px;padding:3px 2px;}',
    '.an-rx-fs2 .an-rx-btn{font-size:10px;padding:5px 8px;}',
    '.an-rx-fs2 .an-rx-eq{font-size:13px;padding:4px 6px;}'
  ].join('');

  function injectCSS() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ------------------- ٥) تفكيك الخطوة لذرّات وروابط -------------------
     الإزاحات بخطوات: أفقية ٠٫١١٦ من العرض، رأسية ٠٫١٥٥ من الارتفاع
     (المسرح ٤:٣، فالخطوة تطلع مربّعة على الشاشة).
     ------------------------------------------------------------------- */
  var KX = 0.116, KY = 0.155, SPREAD = 1.35;

  function expand(rx, step) {
    var seen = {}, pos = {}, bonds = [], labels = [], counts = {}, owner = {}, zz2 = {};
    var list = step.u.slice().sort(function (a, b) { return (a[1] - b[1]) || (a[2] - b[2]); });
    list.forEach(function (pl) {
      var tpl = U[pl[0]];
      if (!tpl) return;
      var opt = pl[3] || {}, st = opt.st || 1, ids = [];
      var zz = opt.z;
      if (zz == null) {
        var hh = 0, ci;
        for (ci = 0; ci < pl[0].length; ci++) hh = (hh * 31 + pl[0].charCodeAt(ci)) % 7;
        zz = ((hh % 5) - 2) * 0.045;
      }
      tpl.a.forEach(function (at) {
        var sym = at[0];
        seen[sym] = (seen[sym] || 0) + 1;
        counts[sym] = (counts[sym] || 0) + 1;
        var id = sym + seen[sym];
        ids.push(id);
        owner[id] = pl[0];
        zz2[id] = zz;
        pos[id] = [pl[1] + at[1] * st * KX * SPREAD, pl[2] + at[2] * st * KY * SPREAD];
      });
      tpl.b.forEach(function (bd) { bonds.push([ids[bd[0]], ids[bd[1]], bd[2], bd[3] || 'c']); });
      if (opt.lbl) {
        var maxY = pl[2];
        tpl.a.forEach(function (at) {
          var yy = pl[2] + at[2] * st * KY * SPREAD;
          if (yy > maxY) maxY = yy;
        });
        labels.push({ x: pl[1], y: Math.min(0.94, maxY + 0.13), t: opt.lbl });
      }
    });
    return { pos: pos, bonds: bonds, labels: labels, counts: counts, owner: owner, z: zz2 };
  }

  function bkey(b) { return b[0] + '|' + b[1]; }

  /* ------------------------ ٥ب) الكاميرا ------------------------
     المشهد بيتصوّر بكاميرا: تقرّب على الذرات المهمة وتوسّع على النواتج.
     لو الخطوة فيها cam:{x,y,z} بنمشي عليها، وإلا بنحسبها من مساحة الذرات.
     ------------------------------------------------------------------- */
  function clampCam(x, y, z) {
    if (z <= 1.001) return { x: 0.5, y: 0.5, z: Math.max(1, z) };
    var h = 0.5 / z;
    return {
      x: Math.min(1 - h, Math.max(h, x)),
      y: Math.min(1 - h, Math.max(h, y)),
      z: z
    };
  }

  function camTarget(step, ex, focus, wide) {
    var ids = Object.keys(ex.pos);
    if (!ids.length) return { x: 0.5, y: 0.5, z: 1 };

    /* الكاميرا تقرب على الذرات اللي رابطتها بتتغير، وتوسّع في أول خطوة */
    var pick = [];
    if (!wide && focus) {
      Object.keys(focus).forEach(function (id) { if (ex.pos[id]) pick.push(id); });
    }
    if (pick.length < 2) pick = ids;

    var minx = 9, miny = 9, maxx = -9, maxy = -9;
    pick.forEach(function (id) {
      var q = ex.pos[id];
      if (q[0] < minx) minx = q[0];
      if (q[0] > maxx) maxx = q[0];
      if (q[1] < miny) miny = q[1];
      if (q[1] > maxy) maxy = q[1];
    });
    if (pick === ids) {
      ex.labels.forEach(function (l) {
        if (l.x < minx) minx = l.x;
        if (l.x > maxx) maxx = l.x;
        if (l.y > maxy) maxy = l.y;
      });
    }

    /* هامش صغير: الذرات المهمة تفضل جوّه الكادر، والباقي مسموح يخرج بره */
    var pad = pick === ids ? 0.2 : 0.52;
    var z, cx, cy, it = 0, grew = true;
    function calc() {
      var w = (maxx - minx) + pad, h = (maxy - miny) + pad;
      z = Math.min(1.6, Math.max(1, Math.min(0.95 / w, 0.95 / h)));
      cx = (minx + maxx) / 2;
      cy = (miny + maxy) / 2;
    }
    calc();

    /* مفيش ذرة تتقطع نصين على حرف الكادر: لو ذرة لمست الحرف بنوسّع */
    var M = 0.055;
    while (grew && it++ < 4) {
      grew = false;
      var half = 0.5 / z;
      var x0 = cx - half + M, x1 = cx + half - M;
      var y0 = cy - half + M, y1 = cy + half - M;
      ids.forEach(function (id) {
        var q = ex.pos[id];
        if (q[0] < cx - half - M || q[0] > cx + half + M) return;
        if (q[1] < cy - half - M || q[1] > cy + half + M) return;
        if (q[0] < x0) { minx = Math.min(minx, q[0] - M); grew = true; }
        if (q[0] > x1) { maxx = Math.max(maxx, q[0] + M); grew = true; }
        if (q[1] < y0) { miny = Math.min(miny, q[1] - M); grew = true; }
        if (q[1] > y1) { maxy = Math.max(maxy, q[1] + M); grew = true; }
      });
      if (grew) calc();
    }

    return clampCam(cx, cy, z);
  }

  /* ----------------------------- ٦) الرسم ----------------------------- */
  var FONT = '"Segoe UI",Tahoma,"Cairo","Noto Naskh Arabic",sans-serif';

  function atomRadius(W, H) {
    return Math.max(9, Math.min(15, Math.min(W, H) * 0.066));
  }

  function hex2rgb(h) {
    var v = String(h).replace('#', '');
    if (v.length === 3) v = v[0] + v[0] + v[1] + v[1] + v[2] + v[2];
    var n = parseInt(v, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mixHex(a, b, t) {
    var A = hex2rgb(a), B = hex2rgb(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' +
      Math.round(A[1] + (B[1] - A[1]) * t) + ',' +
      Math.round(A[2] + (B[2] - A[2]) * t) + ')';
  }
  function isLight(rgb) {
    var m = /(\d+),\s*(\d+),\s*(\d+)/.exec(rgb);
    if (!m) return false;
    return (0.299 * m[1] + 0.587 * m[2] + 0.114 * m[3]) > 140;
  }
  function rrPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawAtom(ctx, x, y, r, sym, fill) {
    var c = el(sym);
    var bg = fill || c.bg;
    var fg = fill ? (isLight(bg) ? '#12211b' : '#f7f4ec') : c.fg;
    /* ظل ملامس بسيط تحت الذرة (بدون blur) */
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.72, r * 0.92, r * 0.42, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.fill();
    /* جسم الذرة */
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = bg;
    ctx.fill();
    /* لمعة زجاجية */
    ctx.beginPath();
    ctx.arc(x - r * 0.27, y - r * 0.31, r * 0.58, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.14)';
    ctx.fill();
    /* حافة */
    ctx.beginPath();
    ctx.arc(x, y, r - 0.5, 0, Math.PI * 2);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = c.bd || 'rgba(255,255,255,.18)';
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.font = '800 ' + Math.round(r * 0.92) + 'px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sym, x, y + 0.5);
  }

  function drawBond(ctx, x1, y1, x2, y2, order, type, r, alpha) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L;
    var ax = x1 + ux * r, ay = y1 + uy * r, bx = x2 - ux * r, by = y2 - uy * r;
    if (L < r * 2.2) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    if (type === 'i') {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(239,220,166,.5)';
      ctx.lineWidth = 1.5;
    } else {
      ctx.strokeStyle = 'rgba(239,220,166,.7)';
      ctx.lineWidth = 2.1;
    }
    if (order === 2) {
      var nx = -uy * 2.6, ny = ux * 2.6;
      ctx.beginPath(); ctx.moveTo(ax + nx, ay + ny); ctx.lineTo(bx + nx, by + ny); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ax - nx, ay - ny); ctx.lineTo(bx - nx, by - ny); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    }
    ctx.restore();
  }

  function drawLabel(ctx, x, y, t, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '700 10.5px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'ltr';
    var w = ctx.measureText(t).width + 10;
    ctx.fillStyle = 'rgba(10,43,34,.75)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x - w / 2, y - 8, w, 16, 8);
    else ctx.rect(x - w / 2, y - 8, w, 16);
    ctx.fill();
    ctx.fillStyle = '#efdca6';
    ctx.fillText(t, x, y + 0.5);
    ctx.restore();
  }

  /* --------------------------- ٧) المشغّل ----------------------------- */
  var MAX_ATOMS = 14;
  var STEP_MS = 3000;

  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function escHTML(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  /* أي صيغة لاتينية جوه الجملة العربية بتتحط في span اتجاهه ltr ومعزول */
  function richCap(txt) {
    var out = '', re = /([A-Za-z][A-Za-z0-9\u2080-\u2089\u207A\u207B\u2191\u2193]*)/g, last = 0, m;
    while ((m = re.exec(txt))) {
      out += escHTML(txt.slice(last, m.index));
      out += '<span class="an-rx-ltr">' + escHTML(m[1]) + '</span>';
      last = m.index + m[1].length;
    }
    return out + escHTML(txt.slice(last));
  }

  function ltr(txt) {
    var s = document.createElement('span');
    s.className = 'an-rx-ltr';
    s.textContent = txt;
    return s;
  }

  function mount(root) {
    if (!root) return null;
    injectCSS();
    root.innerHTML = '';

    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

    var S = {
      type: 0, rx: 0, step: 0,
      playing: false, reduce: !!(mq && mq.matches),
      visible: true, stepStart: 0,
      narr: null, audio: null, audioBase: '', audioExt: 'mp3', beat: null,
      cur: { heat: 0, glow: 0, tint: 0, ppt: 0, bubbles: 0 },
      target: { heat: 0, glow: 0, tint: 0, ppt: 0, bubbles: 0 },
      pos: {}, to: {},
      bonds: {}, labels: {},
      parts: [],
      W: 320, H: 240, dpr: 1,
      raf: null, last: 0,
      /* الكاميرا والعمق */
      cam: { x: 0.5, y: 0.5, z: 1, vx: 0, vy: 0, vz: 0, tx: 0.5, ty: 0.5, tz: 1, kick: 0 },
      a: {}, sc: {}, vel: {},
      sweep: 0, t: 0, roll: null, dust: null, prof: false,
      build: null, buildT: 0, capText: '', capT: 1, capL: null, latSym: null, latA: 0, latT: 0, latPts: null,
      matA: 0, matT: 0, matC: null, matN: '', matU: [], owner: {}, z: {},
      dz: 0, dzT: 0, shake: 0, flash: 0, rays: null,
      spr: null, warm: null, band: null, bg0: null, bg1: null
    };

    function rxNow() { return TYPES[S.type].rx[S.rx]; }

    /* ------------------------------ DOM ------------------------------ */
    var box = h('div', 'an-rx');
    var card = h('div', 'an-rx-card');

    var head = h('div', 'an-rx-head');
    head.appendChild(h('div', 'an-rx-logo', 'ذ'));
    var tt = h('div', 'an-rx-tt');
    tt.appendChild(h('div', 'an-rx-title', 'حركة التفاعل'));
    tt.appendChild(h('div', 'an-rx-sub', 'الذرات بتتفكك وبتتلم من جديد'));
    head.appendChild(tt);
    card.appendChild(head);

    var tabs = h('div', 'an-rx-tabs');
    var tabBtns = [];
    TYPES.forEach(function (t, i) {
      var b = h('button', 'an-rx-tab', t.name);
      b.type = 'button';
      b.onclick = function () { setType(i); };
      tabs.appendChild(b);
      tabBtns.push(b);
    });
    card.appendChild(tabs);

    var hint = h('p', 'an-rx-hint', '');
    card.appendChild(hint);

    var rxRow = h('div', 'an-rx-rx');
    card.appendChild(rxRow);

    var stage = h('div', 'an-rx-stage');
    var row = h('div', 'an-rx-row');
    var cw = h('div', 'an-rx-cw');
    var cv = document.createElement('canvas');
    cv.className = 'an-rx-cv';
    cv.setAttribute('data-fs-noscale', '1');
    cw.appendChild(cv);
    row.appendChild(cw);

    var cnt = h('div', 'an-rx-cnt');
    var cntTitle = h('div', 'an-rx-ct', 'قبل = بعد');
    cnt.appendChild(cntTitle);
    var cntBody = h('div', 'an-rx-cb');
    cnt.appendChild(cntBody);
    var cntFoot = h('div', 'an-rx-cf', 'ذرات كل عنصر');
    cnt.appendChild(cntFoot);
    row.appendChild(cnt);
    stage.appendChild(row);

    var cap = h('div', 'an-rx-cap', '');
    stage.appendChild(cap);
    /* الكابشن بيترسم جوه الكانفس — العنصر ده للقراءة الآلية بس */
    cap.style.display = 'none';
    stage.setAttribute('data-fs-cap-inside', '1');
    root.setAttribute('data-fs-cap-inside', '1');
    card.appendChild(stage);

    var ctrl = h('div', 'an-rx-ctrl');
    var prevB = h('button', 'an-rx-btn ghost', 'السابق');
    prevB.type = 'button';
    var playB = h('button', 'an-rx-btn', 'شغّل');
    playB.type = 'button';
    var nextB = h('button', 'an-rx-btn ghost', 'التالي');
    nextB.type = 'button';
    var dots = h('div', 'an-rx-dots');
    ctrl.appendChild(prevB);
    ctrl.appendChild(dots);
    ctrl.appendChild(playB);
    ctrl.appendChild(nextB);
    card.appendChild(ctrl);

    var eq = h('div', 'an-rx-eq', '');
    card.appendChild(eq);

    card.appendChild(h('p', 'an-rx-foot',
      'المعادلات من كتاب العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي — الترم الأول ٢٠٢٦/٢٠٢٧، وكل معادلة معاها صفحتها.'));
    box.appendChild(card);
    root.appendChild(box);

    var ctx = cv.getContext('2d');

    /* ------------------- أصول الرسم الجاهزة (sprites) -------------------
       التوهج والهالات بتترسم مرة واحدة على كانفس صغير وبعدها بنلصقها،
       عشان مفيش تدرجات ولا blur بيتعملوا كل إطار.
       ------------------------------------------------------------------- */
    function hexRGBA(hex, a) {
      var v = String(hex).replace('#', '');
      if (v.length === 3) v = v[0] + v[0] + v[1] + v[1] + v[2] + v[2];
      var n = parseInt(v, 16);
      return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
    }

    function buildSprites() {
      var W = S.W, H = S.H, i;

      /* هالة لكل عنصر بلونه */
      S.spr = {};
      Object.keys(EL).forEach(function (sym) {
        var c = el(sym);
        var cv2 = document.createElement('canvas');
        cv2.width = cv2.height = 96;
        var g2 = cv2.getContext('2d');
        var rg = g2.createRadialGradient(48, 48, 3, 48, 48, 46);
        rg.addColorStop(0, hexRGBA(c.bg, 0.9));
        rg.addColorStop(0.45, hexRGBA(c.bg, 0.26));
        rg.addColorStop(1, hexRGBA(c.bg, 0));
        g2.fillStyle = rg;
        g2.fillRect(0, 0, 96, 96);
        S.spr[sym] = cv2;
      });

      /* وهج دافئ للحرارة والنواتج */
      var wv = document.createElement('canvas');
      wv.width = wv.height = 128;
      var wg = wv.getContext('2d');
      var wr = wg.createRadialGradient(64, 64, 2, 64, 64, 62);
      wr.addColorStop(0, 'rgba(255,216,146,.95)');
      wr.addColorStop(0.4, 'rgba(255,172,84,.34)');
      wr.addColorStop(1, 'rgba(255,150,60,0)');
      wg.fillStyle = wr;
      wg.fillRect(0, 0, 128, 128);
      S.warm = wv;

      /* أشعة ضوء من مصدر الحدث */
      var rv = document.createElement('canvas');
      rv.width = rv.height = 256;
      var rgx = rv.getContext('2d');
      rgx.translate(128, 128);
      for (i = 0; i < 18; i++) {
        var a0 = i * (Math.PI * 2 / 18), a1 = a0 + 0.1;
        var gr = rgx.createLinearGradient(0, 0, Math.cos(a0) * 128, Math.sin(a0) * 128);
        gr.addColorStop(0, 'rgba(255,228,168,.55)');
        gr.addColorStop(0.55, 'rgba(255,206,120,.16)');
        gr.addColorStop(1, 'rgba(255,200,110,0)');
        rgx.fillStyle = gr;
        rgx.beginPath();
        rgx.moveTo(0, 0);
        rgx.arc(0, 0, 128, a0, a1);
        rgx.closePath();
        rgx.fill();
      }
      S.rays = rv;

      /* شريط ضوء للانتقال */
      var bv = document.createElement('canvas');
      bv.width = 128; bv.height = 32;
      var bg2 = bv.getContext('2d');
      var bl = bg2.createLinearGradient(0, 0, 128, 0);
      bl.addColorStop(0, 'rgba(255,255,255,0)');
      bl.addColorStop(0.5, 'rgba(255,255,255,.8)');
      bl.addColorStop(1, 'rgba(255,255,255,0)');
      bg2.fillStyle = bl;
      bg2.fillRect(0, 0, 128, 32);
      S.band = bv;

      /* الخلفية: تدرّج + بقع ضوء + ظل حواف */
      var b0 = document.createElement('canvas');
      b0.width = Math.max(2, Math.round(W));
      b0.height = Math.max(2, Math.round(H));
      var c0 = b0.getContext('2d');
      var lg = c0.createLinearGradient(0, 0, 0, H);
      lg.addColorStop(0, '#08261e');
      lg.addColorStop(0.5, '#0c3a2d');
      lg.addColorStop(1, '#104a39');
      c0.fillStyle = lg; c0.fillRect(0, 0, W, H);
      var gl1 = c0.createRadialGradient(W * 0.22, H * 0.14, 4, W * 0.22, H * 0.14, Math.max(W, H) * 0.8);
      gl1.addColorStop(0, 'rgba(200,165,60,.17)');
      gl1.addColorStop(1, 'rgba(200,165,60,0)');
      c0.fillStyle = gl1; c0.fillRect(0, 0, W, H);
      var gl2 = c0.createRadialGradient(W * 0.88, H * 0.94, 4, W * 0.88, H * 0.94, Math.max(W, H) * 0.72);
      gl2.addColorStop(0, 'rgba(47,125,93,.34)');
      gl2.addColorStop(1, 'rgba(47,125,93,0)');
      c0.fillStyle = gl2; c0.fillRect(0, 0, W, H);
      var vg = c0.createRadialGradient(W / 2, H * 0.52, Math.min(W, H) * 0.18, W / 2, H * 0.52, Math.max(W, H) * 0.8);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,.6)');
      c0.fillStyle = vg; c0.fillRect(0, 0, W, H);
      S.bg0 = b0;

      /* شبكة خفيفة تتحرك أبطأ من المشهد = عمق */
      var b1 = document.createElement('canvas');
      b1.width = Math.max(2, Math.round(W * 1.3));
      b1.height = Math.max(2, Math.round(H * 1.3));
      var c1 = b1.getContext('2d');
      c1.strokeStyle = 'rgba(239,220,166,.075)';
      c1.lineWidth = 1;
      var st2 = 26, x, y;
      for (x = 0; x < b1.width; x += st2) { c1.beginPath(); c1.moveTo(x + 0.5, 0); c1.lineTo(x + 0.5, b1.height); c1.stroke(); }
      for (y = 0; y < b1.height; y += st2) { c1.beginPath(); c1.moveTo(0, y + 0.5); c1.lineTo(b1.width, y + 0.5); c1.stroke(); }
      S.bg1 = b1;

      /* نقط شبيكة الذرات */
      /* نقط شبيكة الذرات: طبقتين في العمق، فالخلفية بتبان كتلة ذرات
         مش نقط متساوية — الطبقة البعيدة أصغر وأبهت من القريبة. */
      S.latPts = [];
      for (var gy = 0; gy < 4; gy++) {
        for (var gx = 0; gx < 5; gx++) {
          S.latPts.push([0.08 + gx * 0.21 + (gy % 2 ? 0.06 : 0), 0.13 + gy * 0.245, 0.30]);
        }
      }
      for (var gy2 = 0; gy2 < 3; gy2++) {
        for (var gx2 = 0; gx2 < 4; gx2++) {
          S.latPts.push([0.19 + gx2 * 0.26 + (gy2 % 2 ? 0.07 : 0), 0.26 + gy2 * 0.30, 0.72]);
        }
      }

      /* غبار */
      if (!S.dust || !S.dust.length) {
        S.dust = [];
        for (i = 0; i < 16; i++) {
          S.dust.push({
            x: Math.random(), y: Math.random(),
            d: 0.25 + Math.random() * 0.75,
            r: 0.7 + Math.random() * 1.5,
            ph: Math.random() * 6.28
          });
        }
      }
    }

    /* ---------------------------- القياس ---------------------------- */
    /* الملء الحقيقي: الكانفس بيتعاد رسمه على المقاس المتاح × DPR (بسقف ١.٥)،
       مش بيتكبّر بـtransform — عشان يفضل حاد في وضع ملء الشاشة. */
    var FS = null;
    function fit() {
      var w = Math.round(cw.clientWidth || 0), h = 0;
      if (FS) {
        /* ملء الشاشة: بنقيس اللي فوق المسرح واللي تحته من الـDOM الحقيقي
           (الطبقة اللي الـhelper بيملّيها)، والمسرح بياخد الباقي. */
        w = Math.round(cw.clientWidth || 0) || Math.round(FS.w || 0);
        /* بنقيس من هندسة الكارت نفسه (offset = تخطيط، مفيش transform فيه):
           اللي فوق المسرح، واللي تحته، والباقي من المتاح للمسرح. */
        var box = FS.el || card;
        var cs = window.getComputedStyle(box);
        var pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
        var avail = Math.round(box.clientHeight - pad);
        /* سقف أمان: عمر المسرح ما يطلع بره الشاشة الفعلية */
        var vh = Math.round(window.innerHeight) - pad;
        if (vh > 240) avail = Math.min(avail, vh);
        /* لو الطبقة أطول من الشاشة الفعلية (dvh مختلف)، بنخصم الفرق عشان
           الكارت ما يطلعش بره الشاشة وهو متوسّط. */
        var over = Math.max(0, Math.round(box.getBoundingClientRect().height) - Math.round(window.innerHeight));
        if (over > 0) avail = Math.max(240, avail - over);
        if (!(avail > 240)) avail = FS.h || Math.round(window.innerHeight);
        var above = Math.max(0, Math.round(stage.offsetTop - card.offsetTop));
        var below = Math.max(0, Math.round(card.offsetHeight - above - stage.offsetHeight));
        var room = Math.max(160, avail - above - below - 6);
        if (room < 400 && !root.classList.contains('an-rx-fs2')) {
          root.classList.add('an-rx-fs2');
          above = Math.max(0, Math.round(stage.offsetTop - card.offsetTop));
          below = Math.max(0, Math.round(card.offsetHeight - above - stage.offsetHeight));
          room = Math.max(160, avail - above - below - 6);
        }
        h = room;
        FS.above = above; FS.below = below; FS.room = room; FS.avail = avail;
        stage.style.height = h ? h + 'px' : '';
        cv.style.aspectRatio = 'auto';
        cv.style.width = '100%';
        FS.above = above; FS.below = below; FS.room = room;
      } else {
        stage.style.height = '';
        cv.style.aspectRatio = '';
        cv.style.width = '100%';
        h = 0;
      }
      S.W = Math.max(180, w || 280);
      S.H = Math.max(140, h > 80 ? h : Math.round(S.W * 0.75));
      S.dpr = Math.min(1.5, window.devicePixelRatio || 1);
      cv.width = Math.round(S.W * S.dpr);
      cv.height = Math.round(S.H * S.dpr);
      cv.style.height = S.H + 'px';
      ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
      S.capL = null;
      buildSprites();
      draw();
    }

    /* أحداث التطبيق: ملء الشاشة وتغيير المقاس */
    function onFsEvent(e) {
      var d = (e && e.detail) || {};
      var w = Math.round(d.width || 0), h = Math.round(d.height || 0);
      var isFs = (e.type === 'azhar:fullscreen');
      if (w || h) {
        /* e.target ممكن يكون document أو window (الـhelper بيبعت الحدث عليهم)،
           ودول مش Elements — getComputedStyle بيرمي TypeError وfit() بتفشل،
           فالكانفس مابيكبرش في الملء. بناخد root لو الهدف مش عنصر. */
        FS = { w: w, h: h, el: (e.target && e.target.nodeType === 1) ? e.target : root };
        root.classList.add('an-rx-fs');
      } else if (isFs) {
        /* خروج من الملء */
        FS = null;
        root.classList.remove('an-rx-fs');
        root.classList.remove('an-rx-fs2');
      }
      /* azhar:resize من غير مقاس = إعادة قياس بس، مش خروج */
      fit();
    }
    root.addEventListener('azhar:fullscreen', onFsEvent);
    window.addEventListener('azhar:fullscreen', onFsEvent);
    document.addEventListener('azhar:fullscreen', onFsEvent);
    document.addEventListener('azhar:resize', onFsEvent);
    root.addEventListener('azhar:resize', onFsEvent);
    window.addEventListener('azhar:resize', onFsEvent);

    /* ------------------------- تطبيق خطوة جديدة ------------------------- */
    var prevKeys = {};
    var resetFlag = false;

    function applyStep(snap) {
      var rx = rxNow();
      var step = rx.steps[S.step];
      var ex = expand(rx, step);

      /* الذرات: مكان جديد، والحركة بينهم بتتلين في اللوب */
      S.to = ex.pos;
      if (snap) {
        S.pos = {};
        Object.keys(ex.pos).forEach(function (id) { S.pos[id] = ex.pos[id].slice(); });
      }

      /* الروابط: الجديدة بتظهر، والمكسورة بتختفي وتطلع شرر */
      var nb = {}, focus = {};
      ex.bonds.forEach(function (b) { nb[bkey(b)] = b; });
      Object.keys(prevKeys).forEach(function (k) {
        if (!nb[k]) {
          focus[prevKeys[k][0]] = 1; focus[prevKeys[k][1]] = 1;
          if (S.bonds[k]) {
            var a = S.pos[S.bonds[k].a], b2 = S.pos[S.bonds[k].b];
            if (a && b2) spawnBreak((a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2);
          }
        }
      });
      Object.keys(S.bonds).forEach(function (k) { S.bonds[k].target = 0; });
      ex.bonds.forEach(function (b) {
        var k = bkey(b);
        if (!prevKeys[k]) { focus[b[0]] = 1; focus[b[1]] = 1; }
        if (!S.bonds[k]) S.bonds[k] = { a: b[0], b: b[1], order: b[2], type: b[3], alive: 0 };
        S.bonds[k].target = 1;
      });
      prevKeys = nb;

      /* الذرات الجديدة: تظهر بنمو وشفافية بدل ما تقفز مرة واحدة */
      Object.keys(ex.pos).forEach(function (id) {
        if (S.a[id] == null) { S.a[id] = snap ? 1 : 0; S.sc[id] = snap ? 1 : 0.78; }
        if (!S.vel[id]) S.vel[id] = [0, 0];
      });

      /* بناء الذرّة + الشبيكة + لون المادة */
      S.build = step.build ? { sym: step.build, id: step.build + '1' } : null;
      S.buildT = step.build ? 0.3 : 0;   /* النواة باينة من أول فريم */
      if (step.lat) S.latSym = step.lat;
      S.latT = step.lat ? 1 : 0;
      if (snap) S.latA = S.latT;
      S.owner = ex.owner || {};
      S.z = ex.z || {};
      S.dzT = step.build ? 0.1 : 0;
      if (step.mat) {
        S.matT = 1; S.matC = step.mat.c || null; S.matN = step.mat.n || '';
        S.matU = step.mat.u || [];
      } else { S.matT = 0; }
      if (snap) S.matA = S.matT;

      /* الكاميرا: تقريب على الذرات المهمة، وتوسيع على النواتج */
      var cm = S.reduce ? { x: 0.5, y: 0.5, z: 1 } : camTarget(step, ex, focus, snap || S.step === 0 || !!step.pro);
      S.cam.tx = cm.x; S.cam.ty = cm.y; S.cam.tz = cm.z;
      if (snap) { S.cam.x = cm.x; S.cam.y = cm.y; S.cam.z = cm.z; S.cam.vx = 0; S.cam.vy = 0; S.cam.vz = 0; }
      S.sweep = (snap || S.reduce) ? 0 : 1;

      /* مسحة ضوء + كلام جديد بيدخل (الكابشن بيترسم جوه الكانفس) */
      S.capText = step.cap || '';
      S.capT = (snap || S.reduce) ? 1 : 0;
      S.capL = null;
      cap.textContent = step.cap || '';

      /* أسماء النواتج */
      Object.keys(S.labels).forEach(function (k) { S.labels[k].target = 0; });
      ex.labels.forEach(function (l, i) {
        var lk = l.t + '#' + i;
        if (!S.labels[lk]) S.labels[lk] = { t: l.t, x: l.x, y: l.y, alive: 0 };
        S.labels[lk].x = l.x; S.labels[lk].y = l.y; S.labels[lk].target = 1;
      });

      /* المؤثرات */
      var fx = step.fx || {};
      S.target = {
        heat: fx.heat || 0, glow: fx.glow || 0, tint: fx.tint || 0,
        ppt: fx.ppt || 0, bubbles: fx.bubbles || 0
      };
      if (snap) {
        S.cur.heat = S.target.heat; S.cur.glow = S.target.glow;
        S.cur.tint = S.target.tint; S.cur.ppt = S.target.ppt; S.cur.bubbles = S.target.bubbles;
        S.parts = [];
      }

      /* الكلام */
      cap.innerHTML = richCap(step.cap);
      S.stepStart = performance.now();

      /* عدّاد الذرات (بيرتفع من الصفر أول ما المشهد يبدأ) */
      var rollNow = resetFlag; resetFlag = false;
      paintCounter(rx, step.pro ? rx.atoms : ex.counts, rollNow, !!step.pro);
      paintDots();
      paintCtrl();
      draw();
    }

    function paintCounter(rx, counts, roll, pro) {
      cntBody.innerHTML = '';
      var syms = Object.keys(rx.atoms);
      var ok = true, items = [];
      syms.forEach(function (s) {
        var before = rx.atoms[s], after = counts[s] || 0;
        if (before !== after) ok = false;
        var r = h('div', 'an-rx-cr');
        r.appendChild(h('b', null, s));
        var nn = h('span', 'nn', before + ' = ' + after);   /* أرقام ذرات في معادلة = لاتينية */
        r.appendChild(nn);
        r.appendChild(h('span', 'ck', before === after ? '✓' : '✗'));
        if (before !== after) r.style.color = '#f3b6a8';
        cntBody.appendChild(r);
        if (roll && !S.reduce && before === after && before > 0) {
          nn.textContent = '0 = 0';
          items.push({ el: nn, to: before, last: -1 });
        }
      });
      if (pro) {
        cntFoot.textContent = 'العدّاد بيبدأ مع التفاعل';
        cntFoot.style.color = '#7f9b8e';
        cntBody.style.opacity = '0.45';
      } else {
        cntFoot.textContent = ok ? 'العدد ثابت في كل خطوة' : 'فيه اختلاف!';
        cntFoot.style.color = ok ? '#7f9b8e' : '#f3b6a8';
        cntBody.style.opacity = '1';
      }
      S.roll = items.length ? { t: 0, dur: 0.85, items: items } : null;
    }

    function paintDots() {
      dots.innerHTML = '';
      var n = rxNow().steps.length;
      for (var i = 0; i < n; i++) {
        (function (i) {
          var d = h('button', 'an-rx-dot' + (i === S.step ? ' on' : ''));
          d.type = 'button';
          d.setAttribute('aria-label', 'خطوة ' + arNum(i + 1));
          d.onclick = function () { pause(); go(i); };
          dots.appendChild(d);
        })(i);
      }
    }

    function paintCtrl() {
      var last = rxNow().steps.length - 1;
      prevB.disabled = S.step === 0;
      nextB.disabled = S.step === last;
      playB.textContent = (S.reduce && !S.narr) ? 'الحركة متوقفة' : (S.playing ? 'وقّف' : 'شغّل');
      playB.disabled = !canPlay();
    }

    /* ------------------------- واجهة الأنواع ------------------------- */
    function setType(i) {
      S.type = i; S.rx = 0; S.step = 0;
      tabBtns.forEach(function (b, k) { b.className = 'an-rx-tab' + (k === i ? ' on' : ''); });
      hint.textContent = TYPES[i].hint;
      paintRxRow();
      eq.innerHTML = '';
      eq.appendChild(document.createTextNode(rxNow().eq));
      var pg = h('span', 'pg', 'كتاب الوزارة — ' + rxNow().page + ' · ' + TYPES[i].name);
      eq.appendChild(pg);
      resetScene();
    }

    function paintRxRow() {
      rxRow.innerHTML = '';
      TYPES[S.type].rx.forEach(function (r, k) {
        var b = h('button', 'an-rx-rxb' + (k === S.rx ? ' on' : ''), r.title);
        b.type = 'button';
        b.onclick = function () { setRx(k); };
        rxRow.appendChild(b);
      });
    }

    function setRx(k) {
      S.rx = k; S.step = 0;
      paintRxRow();
      eq.innerHTML = '';
      eq.appendChild(document.createTextNode(rxNow().eq));
      eq.appendChild(h('span', 'pg', 'كتاب الوزارة — ' + rxNow().page + ' · ' + TYPES[S.type].name));
      resetScene();
    }

    function resetScene() {
      S.pos = {}; S.bonds = {}; S.labels = {}; S.parts = []; prevKeys = {};
      S.a = {}; S.sc = {}; S.vel = {}; S.roll = null; S.sweep = 0;
      S.cur = { heat: 0, glow: 0, tint: 0, ppt: 0, bubbles: 0 };
      resetFlag = true;
      applyStep(true);
      if (!S.reduce) {
        stage.classList.remove('an-rx-enter');
        void stage.offsetWidth;
        stage.classList.add('an-rx-enter');
      }
    }

    /* ---------------------------- الحركة ---------------------------- */
    function spawnBreak(x, y) {
      if (S.reduce) return;
      S.cam.kick = Math.min(0.09, S.cam.kick + 0.055);
      S.shake = Math.min(0.016, S.shake + 0.011);
      S.flash = Math.min(0.55, S.flash + 0.3);
      for (var i = 0; i < 7; i++) {
        S.parts.push({
          k: 'spark', x: x, y: y,
          vx: (Math.random() - 0.5) * 0.45, vy: (Math.random() - 0.6) * 0.45,
          t: 0, life: 0.45 + Math.random() * 0.35, r: 1 + Math.random() * 1.6, z: 0
        });
      }
    }

    function pptX() {
      var v = rxNow().pptX;
      return (typeof v === 'number') ? v : 0.5;
    }

    function spawnParts(dt) {
      if (S.reduce) return;
      if (S.cur.bubbles > 0.25 && Math.random() < dt * 14 * S.cur.bubbles) {
        S.parts.push({ k: 'bubble', x: 0.34 + Math.random() * 0.58, y: 0.94, vx: 0, vy: -0.22 - Math.random() * 0.12, t: 0, life: 2.4, r: 2 + Math.random() * 2.4, z: 0.05 });
      }
      if (S.cur.ppt > 0.3 && Math.random() < dt * 22 * S.cur.ppt) {
        S.parts.push({ k: 'flake', x: pptX() + (Math.random() - 0.5) * 0.18, y: 0.35 + Math.random() * 0.25, vx: (Math.random() - 0.5) * 0.04, vy: 0.18 + Math.random() * 0.12, t: 0, life: 1.6, r: 1.4 + Math.random() * 1.8, z: -0.08 });
      }
      if (S.parts.length > 80) S.parts.splice(0, S.parts.length - 80);
    }

    function updateParts(dt) {
      for (var i = S.parts.length - 1; i >= 0; i--) {
        var p = S.parts[i];
        p.t += dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.k === 'spark') p.vy += dt * 0.9;
        if (p.k === 'bubble') p.x += Math.sin(p.t * 6) * dt * 0.02;
        if (p.k === 'flake' && p.y > 0.93) { p.y = 0.93; p.vy = 0; p.vx = 0; }
        if (p.t > p.life) S.parts.splice(i, 1);
      }
    }

    function update(dt) {
      S.t += dt;

      /* ---------------------- كاميرا بحركة نابضة ---------------------- */
      var cam = S.cam, kc = 46, dc = 14;
      if (S.reduce) {
        cam.x = cam.tx; cam.y = cam.ty; cam.z = cam.tz;
        cam.vx = 0; cam.vy = 0; cam.vz = 0; cam.kick = 0;
      } else {
        cam.vx += ((cam.tx - cam.x) * kc - cam.vx * dc) * dt; cam.x += cam.vx * dt;
        cam.vy += ((cam.ty - cam.y) * kc - cam.vy * dc) * dt; cam.y += cam.vy * dt;
        cam.vz += ((cam.tz - cam.z) * kc - cam.vz * dc) * dt; cam.z += cam.vz * dt;
        if (cam.kick > 0.0006) cam.kick *= Math.exp(-dt * 5); else cam.kick = 0;
      }

      /* ------------------ الذرات: spring لكل ذرة ------------------ */
      var ks = 150, ds = 19;
      Object.keys(S.to).forEach(function (id) {
        var t = S.to[id], p = S.pos[id];
        if (!p) { S.pos[id] = [t[0], t[1]]; S.vel[id] = [0, 0]; return; }
        if (!S.vel[id]) S.vel[id] = [0, 0];
        var v = S.vel[id];
        if (S.reduce) { p[0] = t[0]; p[1] = t[1]; v[0] = 0; v[1] = 0; return; }
        v[0] += ((t[0] - p[0]) * ks - v[0] * ds) * dt;
        v[1] += ((t[1] - p[1]) * ks - v[1] * ds) * dt;
        p[0] += v[0] * dt; p[1] += v[1] * dt;
      });

      /* ------------- ظهور الذرات الجديدة واختفاء القديمة ------------- */
      var ka = 1 - Math.exp(-dt * 11);
      Object.keys(S.a).forEach(function (id) {
        var tgt = S.to[id] ? 1 : 0;
        if (S.a[id] == null) S.a[id] = 0;
        if (S.sc[id] == null) S.sc[id] = 1;
        if (S.reduce) { S.a[id] = tgt; S.sc[id] = tgt ? 1 : 0.8; }
        else {
          S.a[id] += (tgt - S.a[id]) * ka;
          S.sc[id] += ((tgt ? 1 : 0.8) - S.sc[id]) * ka;
        }
        if (!tgt && S.a[id] < 0.02) {
          delete S.a[id]; delete S.sc[id]; delete S.pos[id]; delete S.vel[id];
        }
      });

      var kc2 = 1 - Math.exp(-dt * 7);
      ['heat', 'glow', 'tint', 'ppt', 'bubbles'].forEach(function (n) {
        S.cur[n] += (S.target[n] - S.cur[n]) * (S.reduce ? 1 : kc2);
      });

      var kb = 1 - Math.exp(-dt * 13);
      Object.keys(S.bonds).forEach(function (key) {
        var b = S.bonds[key];
        b.alive += ((b.target ? 1 : 0) - b.alive) * (S.reduce ? 1 : kb);
        if (!b.target && b.alive < 0.02) delete S.bonds[key];
      });
      Object.keys(S.labels).forEach(function (key) {
        var l = S.labels[key];
        l.alive += ((l.target ? 1 : 0) - l.alive) * (S.reduce ? 1 : kb);
        if (!l.target && l.alive < 0.02) delete S.labels[key];
      });

      if (S.sweep > 0) S.sweep = Math.max(0, S.sweep - dt / 0.6);

      /* بناء الذرّة واللون الحقيقي للمادة */
      if (S.build && !S.reduce) S.buildT += dt;
      if (S.capT < 1) S.capT = Math.min(1, S.capT + dt * 4.5);
      if (!S.reduce) {
        S.dz += (S.dzT - S.dz) * (1 - Math.exp(-dt * 3.2));
        if (S.shake > 0.0004) S.shake *= Math.exp(-dt * 7); else S.shake = 0;
        if (S.flash > 0.002) S.flash *= Math.exp(-dt * 6.5); else S.flash = 0;
      } else { S.dz = S.dzT; S.shake = 0; S.flash = 0; }

      var kq = 1 - Math.exp(-dt * 5);
      S.latA += (S.latT - S.latA) * (S.reduce ? 1 : kq);
      S.matA += (S.matT - S.matA) * (S.reduce ? 1 : kq);

      /* ------------------- عدّادات بترتفع بسرعة ------------------- */
      if (S.roll) {
        S.roll.t += dt;
        var pr = Math.min(1, S.roll.t / S.roll.dur);
        var ee = 1 - Math.pow(1 - pr, 3);
        S.roll.items.forEach(function (it) {
          var v = Math.round(it.to * ee);
          if (v !== it.last) { it.last = v; it.el.textContent = v + ' = ' + v; }
        });
        if (pr >= 1) {
          S.roll.items.forEach(function (it) { it.el.textContent = it.to + ' = ' + it.to; });
          S.roll = null;
        }
      }

      /* ------------------------ غبار بعمق ------------------------ */
      if (!S.reduce && S.dust) {
        for (var i = 0; i < S.dust.length; i++) {
          var q = S.dust[i];
          q.x += Math.sin(S.t * 0.3 + q.ph) * dt * 0.008;
          q.y -= dt * 0.006 * q.d;
          if (q.y < -0.02) { q.y = 1.02; q.x = Math.random(); }
        }
      }

      spawnParts(dt);
      updateParts(dt);
      if (S.playing && !S.prof && performance.now() - S.stepStart > stepDur()) {
        if (S.step < rxNow().steps.length - 1) go(S.step + 1);
        else go(0);
      }
    }

    /* ------------------------ بناء الذرّة: نواة ومدارات ------------------------ */
    function drawBuild(x, y, sym) {
      var sh = SHELLS[sym] || [2, 8, 2];
      var minD = Math.min(S.W, S.H);
      var Rout = minD * 0.185;
      var gap = Rout / sh.length;
      var t = S.buildT || 0;
      var i, k;

      /* النواة */
      var na = Math.min(1, t / 0.26);
      ctx.save();
      ctx.globalAlpha = na;
      ctx.beginPath();
      ctx.arc(x, y, minD * 0.04, 0, 6.2832);
      ctx.fillStyle = '#c8a53c';
      ctx.fill();
      ctx.fillStyle = '#8c1d1d';
      for (i = 0; i < 7; i++) {
        var a0 = i * 0.9 + t * 0.5;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a0) * minD * 0.021, y + Math.sin(a0) * minD * 0.021, minD * 0.0075, 0, 6.2832);
        ctx.fill();
      }
      ctx.restore();

      /* المدارات وإلكتروناتها */
      for (i = 0; i < sh.length; i++) {
        var rad = gap * (i + 1);
        var st0 = 0.26 + i * 0.3;
        var sa = Math.min(1, Math.max(0, (t - st0) / 0.28));
        if (sa <= 0) continue;
        ctx.save();
        ctx.globalAlpha = sa;
        ctx.strokeStyle = 'rgba(239,220,166,.42)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, 6.2832);
        ctx.stroke();
        var n = sh[i];
        var er = Math.max(1.5, Math.min(2.7, rad * 0.075));
        ctx.fillStyle = '#efdca6';
        var spin = t * (0.9 - i * 0.1) + i * 0.8;
        for (k = 0; k < n; k++) {
          var ang = (k / n) * 6.2832 + spin;
          ctx.beginPath();
          ctx.arc(x + Math.cos(ang) * rad, y + Math.sin(ang) * rad, er, 0, 6.2832);
          ctx.fill();
        }
        ctx.restore();
      }

      /* رمز العنصر تحت الذرّة */
      ctx.save();
      ctx.globalAlpha = Math.min(1, t / 0.4);
      ctx.font = '800 9px ' + FONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.direction = 'ltr';
      var wlab = ctx.measureText(sym).width + 12;
      ctx.fillStyle = 'rgba(8,32,25,.8)';
      rrPath(ctx, x - wlab / 2, y + Rout + 4, wlab, 14, 7);
      ctx.fill();
      ctx.fillStyle = '#efdca6';
      ctx.fillText(sym, x, y + Rout + 11.5);
      ctx.restore();
    }

    /* ------------------ شريحة لون المادة الحقيقية ------------------ */
    function drawMatChip(W, name, color, a) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, a);
      ctx.font = '700 10px ' + FONT;
      ctx.direction = 'rtl';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      var tw = ctx.measureText(name).width;
      var bw = tw + 38, bh = 22, bx = W - bw - 8, by = 8;
      ctx.fillStyle = 'rgba(8,32,25,.78)';
      rrPath(ctx, bx, by, bw, bh, 11);
      ctx.fill();
      ctx.strokeStyle = 'rgba(239,220,166,.28)';
      ctx.lineWidth = 1;
      ctx.stroke();
      if (color) {
        ctx.fillStyle = color;
        rrPath(ctx, bx + 7, by + 6, 11, 11, 3);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.35)';
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(239,220,166,.55)';
        ctx.setLineDash([3, 3]);
        rrPath(ctx, bx + 7, by + 6, 11, 11, 3);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.fillStyle = '#efdca6';
      ctx.fillText(name, bx + bw - 8, by + 12);
      ctx.restore();
    }

    /* ------------------------ إسقاط بمنظور ------------------------
       كل ذرة ليها عمق (z). الكاميرا بتتحرك جوه العمق، فالذرات القريبة
       بتكبر وبتتحرك أسرع من البعيدة — عمق حقيقي مش زوم مسطّح.
       ------------------------------------------------------------------- */
    var FOCAL = 1.35;
    function proj(ux, uy, uz) {
      var dz = (uz || 0) - S.dz;
      var sc = FOCAL / (FOCAL + dz);
      var hd = Math.max(80, S.H - (capLayout().barH || 0));
      return [(0.5 + (ux - 0.5) * sc) * S.W, (0.5 + (uy - 0.5) * sc) * hd, sc];
    }

    /* ------------------------ كابشن جوه الكانفس ------------------------
       بار غامق في قاع المسرح، نص أبيض، التفاف تلقائي، واتجاه من اليمين.
       ---------------------------------------------------------------- */
    function capFont(fs) {
      return '600 ' + fs + 'px "Segoe UI",Tahoma,"Cairo","Noto Naskh Arabic",sans-serif';
    }
    function capLayout() {
      if (S.capL) return S.capL;
      var W = S.W, txt = S.capText || '';
      var fs = Math.max(11.5, Math.min(17, Math.round(W * 0.042 * 10) / 10));
      var padX = Math.max(12, Math.round(W * 0.045));
      var maxW = Math.max(60, W - padX * 2);
      var lines = [], cur = '', i, t2;
      ctx.save();
      ctx.font = capFont(fs);
      var words = txt.split(' ');
      for (i = 0; i < words.length; i++) {
        t2 = cur ? cur + ' ' + words[i] : words[i];
        if (cur && ctx.measureText(t2).width > maxW) { lines.push(cur); cur = words[i]; }
        else cur = t2;
      }
      if (cur) lines.push(cur);
      ctx.restore();
      var lh = fs * 1.52, padY = fs * 0.6;
      S.capL = { fs: fs, lines: lines, lh: lh, padX: padX, padY: padY, barH: Math.round(lines.length * lh + padY * 2) };
      return S.capL;
    }
    function drawCap() {
      var L = capLayout();
      if (!L.lines.length) return;
      var W = S.W, H = S.H, a = Math.min(1, (S.capT || 0) / 0.25);
      ctx.save();
      ctx.globalAlpha = 0.9 * a;
      ctx.fillStyle = '#04201a';
      ctx.fillRect(0, H - L.barH, W, L.barH);
      ctx.globalAlpha = a;
      ctx.fillStyle = '#f7f4ec';
      ctx.font = capFont(L.fs);
      ctx.direction = 'rtl';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (var i = 0; i < L.lines.length; i++) {
        ctx.fillText(L.lines[i], W - L.padX, H - L.barH + L.padY + L.lh * (i + 0.5));
      }
      ctx.restore();
    }

    /* ----------------------------- الرسم ----------------------------- */
    function draw() {
      var W = S.W, H = S.H, r = atomRadius(W, H);
      var na = Object.keys(S.pos).length;
      if (na && na <= 4) r *= 1.18;

      ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      var cam = S.cam, rx = rxNow();
      var par = S.reduce ? 0 : 1;

      /* ---------- طبقة ١: الخلفية ---------- */
      if (S.bg0) ctx.drawImage(S.bg0, 0, 0, W, H);
      else { ctx.fillStyle = '#0c3a2d'; ctx.fillRect(0, 0, W, H); }

      /* ---------- طبقة ٢: شبكة (parallax ٠٫١٤) ---------- */
      if (S.bg1) {
        var bw = W * 1.3, bh = H * 1.3;
        var ox = (0.5 - cam.x) * W * 0.14 * par - (bw - W) / 2;
        var oy = (0.5 - cam.y) * H * 0.14 * par - (bh - H) / 2;
        ctx.drawImage(S.bg1, ox, oy, bw, bh);
      }

      /* ---------- طبقة ٣: غبار بعمق (parallax ٠٫٦) ---------- */
      if (S.dust) {
        ctx.save();
        ctx.fillStyle = '#d7ecdf';
        for (var d = 0; d < S.dust.length; d++) {
          var q = S.dust[d];
          var dx = q.x + (0.5 - cam.x) * q.d * 0.6 * par;
          var dy = q.y + (0.5 - cam.y) * q.d * 0.6 * par;
          dx = dx - Math.floor(dx); dy = dy - Math.floor(dy);
          ctx.globalAlpha = 0.06 + 0.12 * q.d;
          ctx.beginPath();
          ctx.arc(dx * W, dy * H, q.r * (0.7 + 0.5 * q.d), 0, 6.2832);
          ctx.fill();
        }
        ctx.restore();
      }

      /* ---------- اهتزاز الكاميرا ---------- */
      var shx = S.shake ? Math.sin(S.t * 63) * S.shake * W : 0;
      var shy = S.shake ? Math.cos(S.t * 47) * S.shake * H : 0;

      var z = cam.z * (1 + cam.kick);
      var dz = S.reduce ? 0 : Math.sin(S.t * 0.42);
      ctx.save();
      ctx.translate(W / 2 + dz * W * 0.004 + shx, H / 2 + dz * H * 0.003 + shy);
      ctx.scale(z, z);
      ctx.translate(-cam.x * W, -cam.y * H);

      /* ---------- شبيكة الذرات في العمق ---------- */
      if (S.latA > 0.02 && S.latPts) {
        var lc = el(S.latSym || 'C').bg;
        ctx.save();
        ctx.fillStyle = lc;
        for (var li = 0; li < S.latPts.length; li++) {
          var lp = S.latPts[li];
          var lq = proj(lp[0], lp[1], lp[2] || 0.42);
          ctx.globalAlpha = (lp[2] > 0.5 ? 0.30 : 0.52) * S.latA;
          ctx.beginPath();
          ctx.arc(lq[0], lq[1], r * (lp[2] > 0.5 ? 0.62 : 0.92) * lq[2], 0, 6.2832);
          ctx.fill();
        }
        ctx.restore();
      }

      /* ---------- لون المحلول ---------- */
      if (rx.solution) {
        var a = 0.22 * (1 - S.cur.tint);
        if (a > 0.004) {
          ctx.fillStyle = 'rgba(47,111,158,' + a.toFixed(3) + ')';
          ctx.fillRect(-W, -H, W * 3, H * 3);
        }
      }

      /* ---------- مركز الحدث (للضوء والحرارة) ---------- */
      var cenX = 0.5, cenY = 0.5, cn = 0;
      Object.keys(S.pos).forEach(function (id) {
        var p = S.pos[id];
        if (S.a[id] == null || S.a[id] > 0.2) { cenX += p[0]; cenY += p[1]; cn++; }
      });
      if (cn) { cenX = cenX / (cn + 1); cenY = cenY / (cn + 1); }

      /* ---------- أشعة ضوء من مصدر الحدث ---------- */
      var raysAmt = Math.max(S.cur.heat, S.build ? Math.min(1, S.buildT / 1.2) * 0.85 : 0);
      if (S.rays && raysAmt > 0.03) {
        var rq = S.build && S.pos[S.build.id] ? proj(S.pos[S.build.id][0], S.pos[S.build.id][1], 0) : proj(cenX, cenY, 0);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.13 * raysAmt;
        ctx.translate(rq[0], rq[1]);
        ctx.rotate(S.t * 0.09);
        var RR = Math.max(W, H) * 1.15;
        ctx.drawImage(S.rays, -RR / 2, -RR / 2, RR, RR);
        ctx.restore();
      }

      /* ---------- حرارة: وهج دافئ ---------- */
      if (S.cur.heat > 0.01 && S.warm) {
        var hq = proj(cenX, 0.74, 0);
        var R = Math.max(W, H) * 1.2;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(0.8, 0.55 * S.cur.heat);
        ctx.drawImage(S.warm, hq[0] - R / 2, hq[1] - R / 2, R, R);
        ctx.restore();
      }

      /* ---------- توهج النواتج ---------- */
      if (S.cur.glow > 0.01 && S.warm) {
        var gq = proj(cenX, cenY, 0);
        var R2 = Math.max(W, H) * 0.85;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.55 * S.cur.glow;
        ctx.drawImage(S.warm, gq[0] - R2 / 2, gq[1] - R2 / 2, R2, R2);
        ctx.restore();
      }

      /* ---------- راسب ---------- */
      if (S.cur.ppt > 0.05) {
        var pq = proj(pptX(), 1, 0);
        ctx.save();
        ctx.globalAlpha = Math.min(1, 1.1 * S.cur.ppt);
        ctx.fillStyle = rx.pptColor || '#f2eee4';
        ctx.beginPath();
        ctx.ellipse(pq[0], pq[1] - 1, 16 + 22 * S.cur.ppt, 5 + 7 * S.cur.ppt, 0, Math.PI, 0);
        ctx.fill();
        ctx.globalAlpha = 0.55 * S.cur.ppt;
        ctx.beginPath();
        ctx.ellipse(pq[0] - 7, pq[1] - 1, 10 + 11 * S.cur.ppt, 3 + 4 * S.cur.ppt, 0, Math.PI, 0);
        ctx.fill();
        ctx.restore();
      }

      /* ---------- روابط ---------- */
      Object.keys(S.bonds).forEach(function (key) {
        var b = S.bonds[key], pa = S.pos[b.a], pb = S.pos[b.b];
        if (!pa || !pb) return;
        var al = b.alive * Math.min(S.a[b.a] == null ? 1 : S.a[b.a], S.a[b.b] == null ? 1 : S.a[b.b]);
        if (al < 0.02) return;
        var A = proj(pa[0], pa[1], S.z[b.a] || 0);
        var B = proj(pb[0], pb[1], S.z[b.b] || 0);
        drawBond(ctx, A[0], A[1], B[0], B[1], b.order, b.type, r * (A[2] + B[2]) / 2, al);
      });

      /* ---------- ذرات (الأبعد الأول) ---------- */
      var ids = Object.keys(S.pos).sort(function (p, q) {
        return (S.z[q] || 0) - (S.z[p] || 0);
      });
      var tintOn = S.matA > 0.02 && S.matC;
      var tmap = {};
      ids.forEach(function (id) {
        var p = S.pos[id], sym = id.replace(/[0-9]+$/, '');
        var al = S.a[id] == null ? 1 : S.a[id];
        if (al < 0.02) return;
        var sc = S.sc[id] == null ? 1 : S.sc[id];
        var P = proj(p[0], p[1], S.z[id] || 0);
        var x = P[0], y = P[1], rr = r * sc * P[2];

        if (S.build && S.build.id === id) {
          ctx.save();
          ctx.globalAlpha = al;
          drawBuild(x, y, sym);
          ctx.restore();
          return;
        }

        var sp = S.spr && S.spr[sym];
        if (sp) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.34 * al * (0.8 + 0.5 * S.cur.glow);
          var hr = rr * 2.5;
          ctx.drawImage(sp, x - hr, y - hr, hr * 2, hr * 2);
          ctx.restore();
        }

        var fill = null;
        if (tintOn && S.matU.indexOf(S.owner[id]) >= 0) {
          if (!tmap[sym]) tmap[sym] = mixHex(el(sym).bg, S.matC, 0.88 * S.matA);
          fill = tmap[sym];
        }

        ctx.save();
        ctx.globalAlpha = al;
        drawAtom(ctx, x, y, rr, sym, fill);
        ctx.restore();
      });

      /* ---------- التسميات ---------- */
      Object.keys(S.labels).forEach(function (key) {
        var l = S.labels[key];
        var lq = proj(l.x, l.y + (1 - l.alive) * 0.02, 0);
        /* التسمية ما تنزلش تحت بار الكابشن */
        var lim = H - (capLayout().barH || 0) - 24;
        drawLabel(ctx, lq[0], Math.min(lim, lq[1]), l.t, l.alive);
      });

      /* ---------- جزيئات صغيرة ---------- */
      S.parts.forEach(function (p) {
        var life = 1 - p.t / p.life;
        var q = proj(p.x, p.y, p.z || 0);
        ctx.save();
        ctx.globalAlpha = Math.max(0, life);
        if (p.k === 'spark') {
          ctx.fillStyle = '#ffd98a';
          ctx.beginPath(); ctx.arc(q[0], q[1], p.r * q[2], 0, 6.2832); ctx.fill();
        } else if (p.k === 'bubble') {
          ctx.strokeStyle = 'rgba(214,240,230,.7)';
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(q[0], q[1], p.r * q[2], 0, 6.2832); ctx.stroke();
        } else {
          ctx.fillStyle = rx.pptColor || '#f2eee4';
          ctx.beginPath(); ctx.arc(q[0], q[1], p.r * q[2], 0, 6.2832); ctx.fill();
        }
        ctx.restore();
      });

      /* ---------- مسحة ضوء عند تغيير الخطوة ---------- */
      if (S.sweep > 0.001 && S.band) {
        var spr = 1 - S.sweep;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.26 * S.sweep;
        ctx.translate(W * (0.08 + 1.2 * spr), H * 0.5);
        ctx.rotate(-0.38);
        ctx.drawImage(S.band, -W * 0.3, -H * 1.4, W * 0.6, H * 2.8);
        ctx.restore();
      }

      ctx.restore();

      /* ---------- وميض لحظة الحدث ---------- */
      if (S.flash > 0.002) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(255,236,190,' + (0.3 * S.flash).toFixed(3) + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      /* ---------- شريحة لون المادة ---------- */
      if (S.matA > 0.02 && S.matN) drawMatChip(W, S.matN, S.matC, S.matA);

      /* ---------- الكابشن جوه الكانفس ---------- */
      drawCap();
    }

    /* ------------------------ الصوت والخط الزمني ------------------------
       نص الشرح بييجي من ملف narration-science.json (أو من التطبيق نفسه)،
       وكل خطوة مدتها = مدة ملف الصوت بتاعها. لو مفيش صوت، الخطوة ٣ ثواني. */
    function beatNow() {
      var rx = rxNow();
      if (!S.narr || !rx) return null;
      var sc = S.narr[rx.key];
      if (!sc) return null;
      return sc[S.step] || null;
    }
    function stepDur() {
      var b = beatNow();
      if (b && b.dur > 0.15) return b.dur * 1000;
      if (S.audio && isFinite(S.audio.duration) && S.audio.duration > 0.2) return S.audio.duration * 1000;
      return S.stepMs;
    }
    function audioSrc(b) {
      if (!b || !S.narr) return '';
      if (b.file) return (b.base || S.audioBase) + b.file;
      return S.audioBase + rxNow().key + '-' + b.id + '.' + S.audioExt;
    }
    function syncAudio() {
      if (!S.narr || typeof Audio === 'undefined') return;
      var b = beatNow();
      if (!S.audio) {
        S.audio = document.createElement('audio');
        S.audio.preload = 'auto';
        S.audio.setAttribute('playsinline', '');
        S.audio.style.display = 'none';
        root.appendChild(S.audio);
      }
      var src = audioSrc(b);
      if (src && S.audio.getAttribute('src') !== src) {
        S.audio.setAttribute('src', src);
        try { S.audio.load(); } catch (e) {}
      }
      if (!src) return;
      if (S.playing && S.visible && !document.hidden) {
        var p = S.audio.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        try { S.audio.pause(); } catch (e) {}
      }
    }
    function pauseAudio() { if (S.audio) { try { S.audio.pause(); } catch (e) {} } }
    function canPlay() { return !S.reduce || !!S.narr; }

    /* ---------------------------- التحكم ---------------------------- */
    function go(i) {
      var n = rxNow().steps.length;
      S.step = Math.max(0, Math.min(n - 1, i));
      applyStep(!!S.reduce);
      paintCtrl();
      syncAudio();
    }
    function next() { if (S.step < rxNow().steps.length - 1) go(S.step + 1); }
    function prev() { if (S.step > 0) go(S.step - 1); }
    function play() {
      if (!canPlay()) return;
      S.playing = true; S.stepStart = performance.now();
      paintCtrl(); syncAudio(); start();
    }
    function pause() { S.playing = false; pauseAudio(); paintCtrl(); }

    function frame(ts) {
      S.raf = null;
      var dt = (ts - S.last) / 1000;
      if (!(dt > 0)) dt = 0.016;
      if (dt > 0.05) dt = 0.033;
      S.last = ts;
      update(dt);
      draw();
      S.raf = requestAnimationFrame(frame);
    }
    function start() {
      if (S.raf || !canPlay()) return;
      S.last = performance.now();
      S.raf = requestAnimationFrame(frame);
    }
    function stop() {
      if (S.raf) { cancelAnimationFrame(S.raf); S.raf = null; }
      pauseAudio();
    }

    prevB.onclick = function () { pause(); prev(); };
    nextB.onclick = function () { pause(); next(); };
    playB.onclick = function () { if (S.playing) pause(); else play(); };

    /* ------------------------ وقفة بره الشاشة ------------------------ */
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (ents) {
        S.visible = ents[0].isIntersecting;
        if (S.visible) { if (S.playing) { start(); syncAudio(); } draw(); }
        else stop();
      }, { threshold: 0.15 });
      io.observe(stage);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else if (S.playing && S.visible) { start(); syncAudio(); }
    });

    if (mq && mq.addEventListener) {
      mq.addEventListener('change', function (e) {
        S.reduce = e.matches;
        if (S.reduce) { stop(); applyStep(true); }
        paintCtrl(); syncAudio();
      });
    }

    var rt = null;
    function onResize() {
      if (rt) clearTimeout(rt);
      fit();
      rt = setTimeout(fit, 140);
    }
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);

    /* ---------------------------- التشغيل ---------------------------- */
    S.stepMs = STEP_MS;
    setType(0);
    fit();
    if (!S.reduce) {
      stage.classList.add('an-rx-enter');
      start();
    }

    root.__anrx = {
      go: function (i) { pause(); go(i); },
      next: function () { pause(); next(); },
      prev: function () { pause(); prev(); },
      play: play, pause: pause,
      setType: function (i) { pause(); setType(i); },
      setRx: function (k) { pause(); setRx(k); },
      stepMs: function (v) { S.stepMs = v; },
      /* التطبيق بيمرّر نص الشرح وملفات الصوت: setNarration(json, {base:'audio/'}) */
      setNarration: function (json, opt) {
        opt = opt || {};
        S.audioBase = opt.base || (json && json.audioDir) || S.audioBase || '';
        S.audioExt = opt.ext || S.audioExt;
        var map = {};
        (json && json.scenes ? json.scenes : []).forEach(function (sc) {
          map[sc.scene] = (sc.beats || []).map(function (b) {
            return { id: b.id, text: b.text || '', dur: b.dur, file: b.file, base: sc.base };
          });
        });
        S.narr = map;
        S.stepMs = S.stepMs || STEP_MS;
        applyStep(!!S.reduce);
        paintCtrl(); syncAudio();
      },
      narration: function () { return S.narr; },
      audioEl: function () { return S.audio; },
      stepDur: stepDur,
      state: function () {
        return {
          type: TYPES[S.type].key, rx: rxNow().key, step: S.step,
          steps: rxNow().steps.length, playing: S.playing, reduce: S.reduce
        };
      },
      redraw: draw,
      cam: function () {
        return { x: +S.cam.x.toFixed(3), y: +S.cam.y.toFixed(3), z: +S.cam.z.toFixed(3), tz: +S.cam.tz.toFixed(3) };
      },
      /* قياس تكلفة الإطار: تحديث + رسم، بالمللي ثانية */
      profile: function (n, flush) {
        n = n || 120;
        S.prof = true;
        var t = [], i, t0, sum = 0;
        for (i = 0; i < n; i++) {
          t0 = performance.now();
          update(1 / 60);
          draw();
          /* flush=1 بيجبر المتصفح يخلّص رسم الإطار قبل ما يقيس */
          if (flush) ctx.getImageData(0, 0, 1, 1);
          t.push(performance.now() - t0);
        }
        S.prof = false;
        var s2 = t.slice().sort(function (a, b) { return a - b; });
        for (i = 0; i < n; i++) sum += t[i];
        return {
          frames: n,
          avg: +(sum / n).toFixed(2),
          p50: +s2[n >> 1].toFixed(2),
          p95: +s2[(n * 0.95) | 0].toFixed(2),
          max: +s2[n - 1].toFixed(2)
        };
      },
      freeze: function () { S.playing = false; stop(); paintCtrl(); },
      tick: function (dt) { update(dt); draw(); },
      bonds: function () { return Object.keys(S.bonds).length; },
      atoms: function () { return Object.keys(S.pos).length; }
    };
    return root.__anrx;
  }

  /* --------------------------- التسجيل --------------------------- */
  NS.labs[ID] = {
    id: ID,
    title: 'حركة التفاعل',
    unit: 'الوحدة الأولى — التفاعلات الكيميائية وآثارها البيئية',
    mount: mount
  };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-lab="' + ID + '"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})();
