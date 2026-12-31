/* =====================================================================
   لغة الكيمياء — لعبة الرموز والتكافؤ والصيغ والإلكترونات
   ملف مستقل: لا مكتبات خارجية، لا شبكة، ولا يلمس أي ملف من ملفات المحرك.
   الاستخدام عند الدمج:
     <script src="lab-chem-language.js"></script>
     <div data-science-lab="lab-chem-language"></div>
   أو بالنداء المباشر:  AzharScience.mount(el, 'lab-chem-language')

   المصادر (كل رقم في اللعبة ورقه):
   - كتاب العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي — الترم الأول 2026/2027
     (وزارة التربية والتعليم): ص٣–ص٢٧.
   - أسماء العناصر ورموزها وترتيبها: «متسلسلة النشاط الكيميائي» شكل (١٢) ص٦.
   - الصيغ والمعادلات: نصوص الكتاب نفسه، وكل واحدة معاها رقم صفحتها.
   - أعداد الإلكترونات (العدد الذري) والتوزيع الإلكتروني: PubChem Periodic Table
     https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/JSON
   ===================================================================== */
(function () {
  'use strict';
  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.labs) NS.labs = {};

  var ID = 'lab-chem-language';
  var STORE = 'azhar-chem-lang-v1';

  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function shuffle(a) {
    var b = a.slice(), i, j, t;
    for (i = b.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = b[i]; b[i] = b[j]; b[j] = t; }
    return b;
  }
  function pick(a, n) { return shuffle(a).slice(0, n); }
  function has(a, v) { return a.indexOf(v) > -1; }

  /* ------------------------------ البيانات ------------------------------ */
  /* ٢١ عنصرًا: نفس عناصر مقرر الترم الأول. الاسم والرمز كما في الكتاب (ص٦)،
     والعدد الذري والتوزيع الإلكتروني من PubChem. shells = توزيع المستويات K,L,M,N */
  var ELEMENTS = [
    { sym: 'H',  ar: 'هيدروجين', Z: 1,  page: 'ص٥',  shells: [1],              val: [1] },
    { sym: 'Li', ar: 'ليثيوم',   Z: 3,  page: 'ص٦',  shells: [2, 1],           val: [1] },
    { sym: 'C',  ar: 'كربون',    Z: 6,  page: 'ص١٨', shells: [2, 4],           val: [4] },
    { sym: 'O',  ar: 'أكسجين',   Z: 8,  page: 'ص٣',  shells: [2, 6],           val: [2] },
    { sym: 'Na', ar: 'صوديوم',   Z: 11, page: 'ص٦',  shells: [2, 8, 1],        val: [1] },
    { sym: 'Mg', ar: 'ماغنسيوم', Z: 12, page: 'ص٤',  shells: [2, 8, 2],        val: [2] },
    { sym: 'Al', ar: 'ألومنيوم', Z: 13, page: 'ص٦',  shells: [2, 8, 3],        val: [3] },
    { sym: 'S',  ar: 'كبريت',    Z: 16, page: 'ص٢١', shells: [2, 8, 6],        val: [2] },
    { sym: 'Cl', ar: 'كلور',     Z: 17, page: 'ص٥',  shells: [2, 8, 7],        val: [1] },
    { sym: 'K',  ar: 'بوتاسيوم', Z: 19, page: 'ص٦',  shells: [2, 8, 8, 1],     val: [1] },
    { sym: 'Ca', ar: 'كالسيوم',  Z: 20, page: 'ص٥',  shells: [2, 8, 8, 2],     val: [2] },
    { sym: 'Fe', ar: 'حديد',     Z: 26, page: 'ص٤',  shells: [2, 8, 14, 2],    val: [2, 3], heavy: true },
    { sym: 'Cu', ar: 'نحاس',     Z: 29, page: 'ص٤',  shells: [2, 8, 18, 1],    val: [2], heavy: true },
    { sym: 'Zn', ar: 'خارصين',   Z: 30, page: 'ص٨',  shells: [2, 8, 18, 2],    val: [2], heavy: true },
    { sym: 'Ag', ar: 'فضة',      Z: 47, page: 'ص١١', shells: [2, 8, 18, 18, 1], val: [1], heavy: true },
    { sym: 'Sn', ar: 'قصدير',    Z: 50, page: 'ص٦',  shells: [2, 8, 18, 18, 4], val: [2, 4], heavy: true },
    { sym: 'Ba', ar: 'باريوم',   Z: 56, page: 'ص٦',  shells: [2, 8, 18, 18, 8, 2], val: [2], heavy: true },
    { sym: 'Pt', ar: 'بلاتين',   Z: 78, page: 'ص٦',  shells: [2, 8, 18, 32, 17, 1], val: [2, 4], heavy: true },
    { sym: 'Au', ar: 'ذهب',      Z: 79, page: 'ص٦',  shells: [2, 8, 18, 32, 18, 1], val: [3, 1], heavy: true },
    { sym: 'Hg', ar: 'زئبق',     Z: 80, page: 'ص٤',  shells: [2, 8, 18, 32, 18, 2], val: [2], heavy: true },
    { sym: 'Pb', ar: 'رصاص',     Z: 82, page: 'ص٢٧', shells: [2, 8, 18, 32, 18, 4], val: [2, 4], heavy: true }
  ];

  function E(sym) {
    for (var i = 0; i < ELEMENTS.length; i++) if (ELEMENTS[i].sym === sym) return ELEMENTS[i];
    return null;
  }

  /* المجموعات الذرية: بتظهر في صيغ الكتاب نفسها (هيدروكسيد/نترات/كبريتات/كربونات) */
  var GROUPS = [
    { sym: 'OH', ar: 'هيدروكسيد', val: 1, page: 'ص١٠' },
    { sym: 'NO₃', ar: 'نترات', val: 1, page: 'ص١١' },
    { sym: 'SO₄', ar: 'كبريتات', val: 2, page: 'ص٨' },
    { sym: 'CO₃', ar: 'كربونات', val: 2, page: 'ص٥' }
  ];

  /* المركبات: الاسم والصيغة كما في الكتاب، مع الصفحة */
  var COMPOUNDS = [
    { ar: 'أكسيد الماغنسيوم', f: 'MgO', page: 'ص٤' },
    { ar: 'أكسيد النحاس', f: 'CuO', page: 'ص٤' },
    { ar: 'أكسيد الزئبق', f: 'HgO', page: 'ص٤' },
    { ar: 'أكسيد الكالسيوم', f: 'CaO', page: 'ص٥' },
    { ar: 'أكسيد الحديد المغناطيسي', f: 'Fe₃O₄', page: 'ص٤', noCross: true },
    { ar: 'ثاني أكسيد الكربون', f: 'CO₂', page: 'ص٥' },
    { ar: 'كلوريد الماغنسيوم', f: 'MgCl₂', page: 'ص٥' },
    { ar: 'حمض الهيدروكلوريك', f: 'HCl', page: 'ص٥' },
    { ar: 'الماء', f: 'H₂O', page: 'ص١٠' },
    { ar: 'كلوريد الصوديوم', f: 'NaCl', page: 'ص١٠' },
    { ar: 'هيدروكسيد الصوديوم', f: 'NaOH', page: 'ص١٠' },
    { ar: 'كربونات الكالسيوم', f: 'CaCO₃', page: 'ص٥' },
    { ar: 'كربونات الصوديوم', f: 'Na₂CO₃', page: 'ص١٠' },
    { ar: 'كبريتات النحاس', f: 'CuSO₄', page: 'ص٨' },
    { ar: 'كبريتات الخارصين', f: 'ZnSO₄', page: 'ص٨' },
    { ar: 'نترات الفضة', f: 'AgNO₃', page: 'ص١١' },
    { ar: 'نترات الصوديوم', f: 'NaNO₃', page: 'ص١١' },
    { ar: 'كلوريد الفضة', f: 'AgCl', page: 'ص١١' },
    { ar: 'الميثان', f: 'CH₄', page: 'ص١٩' }
  ];

  /* المعادلات: نصها من الكتاب بالحرف، وكل واحدة بصفحتها */
  var EQUATIONS = [
    { eq: '2Mg + O₂ → 2MgO', page: 'ص٤', kind: 'اتحاد مباشر', what: 'احتراق الماغنسيوم بلهب أبيض وتكوين مسحوق أبيض' },
    { eq: '3Fe + 2O₂ → Fe₃O₄', page: 'ص٤', kind: 'اتحاد مباشر', what: 'احتراق الصوف الفولاذي بشرر وتكوين أكسيد حديد أسود' },
    { eq: '2Cu + O₂ → 2CuO', page: 'ص٤', kind: 'اتحاد مباشر', what: 'طبقة سوداء على سطح النحاس من غير لهب مرئي' },
    { eq: '2HgO → 2Hg + O₂', page: 'ص٤', kind: 'انحلال حراري', what: 'الأكسيد الأحمر يتفكك بالحرارة إلى زئبق فضي وأكسجين' },
    { eq: 'CaCO₃ → CaO + CO₂', page: 'ص٥', kind: 'انحلال حراري', what: 'تسخين الحجر الجيري يعطي أكسيد كالسيوم وثاني أكسيد كربون' },
    { eq: 'Mg + 2HCl → MgCl₂ + H₂', page: 'ص٥', kind: 'إحلال بسيط', what: 'فقاعات غاز الهيدروجين على شريط الماغنسيوم' },
    { eq: '2Na + 2H₂O → 2NaOH + H₂', page: 'ص٧', kind: 'إحلال بسيط', what: 'الصوديوم يحل محل هيدروجين الماء ويتصاعد الهيدروجين' },
    { eq: 'Zn + CuSO₄ → ZnSO₄ + Cu', page: 'ص٨', kind: 'إحلال بسيط', what: 'اللون الأزرق يبهت ويترسب نحاس بني محمر' },
    { eq: 'NaOH + HCl → NaCl + H₂O', page: 'ص١٠', kind: 'تعادل', what: 'حمض + قاعدة يعطيان ملحًا وماءً' },
    { eq: '2HCl + Na₂CO₃ → 2NaCl + H₂O + CO₂', page: 'ص١٠', kind: 'إحلال مزدوج', what: 'فقاعات ثاني أكسيد الكربون مع تكوين ملح وماء' },
    { eq: 'AgNO₃ + NaCl → NaNO₃ + AgCl↓', page: 'ص١١', kind: 'ترسيب', what: 'راسب أبيض من كلوريد الفضة' },
    { eq: 'C + O₂ → CO₂', page: 'ص١٨', kind: 'احتراق تام', what: 'احتراق الكربون في وفرة من الأكسجين' },
    { eq: 'CH₄ + 2O₂ → CO₂ + 2H₂O', page: 'ص١٩', kind: 'احتراق تام', what: 'لهب أزرق نظيف وبخار ماء وثاني أكسيد كربون' },
    { eq: '2CH₄ + 3O₂ → 2CO + 4H₂O', page: 'ص١٩', kind: 'احتراق غير تام', what: 'لهب أصفر برتقالي وغاز أول أكسيد الكربون السام' },
    { eq: 'CH₄ + O₂ → C + 2H₂O', page: 'ص١٩', kind: 'احتراق غير تام', what: 'لهب مدخّن وسخام أسود على السطح البارد' }
  ];

  var LEVELS = [
    { id: 'symbols', n: 1, title: 'رموز العناصر', sub: 'كل عنصر له رمز واحد، والرمز لغة عالمية',
      can: 'تقرأي رمز أي عنصر من عناصر الترم الأول وتقولي اسمه بالعربي' },
    { id: 'electrons', n: 2, title: 'الإلكترونات والمستويات', sub: 'عدد الإلكترونات = العدد الذري، والتوزيع ٢ ثم ٨',
      can: 'تعدّي إلكترونات أي عنصر وتوزعيها على المستويات' },
    { id: 'valency', n: 3, title: 'التكافؤ', sub: 'التكافؤ = عدد الروابط اللي العنصر يعقدها',
      can: 'تحددي تكافؤ العنصر من مستواه الأخير ومن صيغة مركبه' },
    { id: 'formula', n: 4, title: 'كتابة الصيغة', sub: 'من اسم المركب نكتب صيغته بالتبادل',
      can: 'تكتبي صيغة أي مركب من مركبات الكتاب من اسمه' },
    { id: 'equation', n: 5, title: 'قراءة المعادلة', sub: 'المعادلة قصة: مواد متفاعلة → نواتج',
      can: 'تقرأي معادلة الكتاب وتعرفي المتفاعلات والنواتج ونوع التفاعل' },
    { id: 'final', n: 6, title: 'التحدي الكبير', sub: 'كل اللي اتعلمتيه مع بعض',
      can: 'تدخلي أي امتحان كيمياء وتقرأي رموزه وصيغه ومعادلاته من غير خوف' }
  ];

  /* --------------------------------- CSS --------------------------------- */
  var CSS = [
    '.azc{--em:#0c3a2d;--em2:#15523f;--em3:#1d6b52;--gold:#c8a53c;--gold2:#efdca6;--cream:#f7f4ec;',
    '--paper:#fff;--ink:#12211b;--muted:#6c7c74;--line:#e6e1d3;--ok:#2f7d5d;--bad:#b4452f;',
    'font-family:"Segoe UI",Tahoma,"Cairo","Noto Naskh Arabic",sans-serif;direction:rtl;text-align:right;',
    'color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:22px;padding:16px;',
    'max-width:760px;margin:0 auto;box-shadow:0 2px 10px rgba(12,58,45,.06);}',
    '.azc *{box-sizing:border-box;}',
    '.azc-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 4px;}',
    '.azc-logo{width:38px;height:38px;border-radius:12px;background:linear-gradient(160deg,var(--em),#0a2f25);',
    'display:flex;align-items:center;justify-content:center;color:var(--gold);font-weight:800;font-size:15px;flex:0 0 auto;}',
    '.azc-title{font-size:18px;font-weight:800;color:var(--em);line-height:1.25;}',
    '.azc-sub{font-size:11.5px;color:var(--muted);margin-top:2px;}',
    '.azc-chips{display:flex;gap:6px;margin:12px 0 14px;flex-wrap:wrap;}',
    '.azc-chip{background:var(--cream);border:1px solid var(--line);border-radius:999px;padding:5px 11px;',
    'font-size:12px;color:var(--em3);display:flex;align-items:center;gap:5px;}',
    '.azc-chip b{color:var(--em);font-size:13px;}',
    '.azc-chip.gold{background:#fdf8e9;border-color:var(--gold2);color:#7a5f10;}',
    '.azc-bar{height:9px;background:var(--cream);border-radius:999px;overflow:hidden;border:1px solid var(--line);}',
    '.azc-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--em3),var(--gold));',
    'border-radius:999px;transition:width .45s ease;}',
    '.azc-map{display:grid;gap:10px;}',
    '.azc-lv{display:flex;gap:12px;align-items:center;background:var(--paper);border:1px solid var(--line);',
    'border-radius:16px;padding:12px 14px;cursor:pointer;transition:.16s;text-align:right;font-family:inherit;width:100%;}',
    '.azc-lv:hover{border-color:var(--gold);transform:translateY(-1px);box-shadow:0 6px 18px rgba(12,58,45,.07);}',
    '.azc-lv.locked{opacity:.62;cursor:not-allowed;background:#fbfaf6;}',
    '.azc-lv.locked:hover{transform:none;border-color:var(--line);box-shadow:none;}',
    '.azc-lvn{width:40px;height:40px;flex:0 0 auto;border-radius:13px;background:var(--cream);border:1px solid var(--line);',
    'display:flex;align-items:center;justify-content:center;font-weight:800;color:var(--em);font-size:16px;}',
    '.azc-lv.done .azc-lvn{background:var(--em);color:var(--gold2);border-color:var(--em);}',
    '.azc-lvt{flex:1;min-width:0;}',
    '.azc-lvt strong{display:block;font-size:14.5px;color:var(--em);}',
    '.azc-lvt span{display:block;font-size:11.5px;color:var(--muted);margin-top:2px;line-height:1.6;}',
    '.azc-stars{display:flex;gap:2px;font-size:14px;color:var(--gold);flex:0 0 auto;letter-spacing:1px;}',
    '.azc-stars .off{color:#dcd6c6;}',
    '.azc-q{font-size:15.5px;font-weight:700;line-height:1.8;margin:14px 0 4px;}',
    '.azc-hint{font-size:12px;color:var(--muted);margin:0 0 12px;line-height:1.7;}',
    '.azc-opts{display:grid;gap:8px;}',
    '.azc-opt{display:flex;align-items:center;gap:10px;width:100%;text-align:right;background:var(--cream);',
    'border:1px solid var(--line);border-radius:14px;padding:11px 13px;font-family:inherit;font-size:14px;',
    'color:var(--ink);cursor:pointer;transition:.14s;}',
    '.azc-opt:hover{border-color:var(--em3);background:#fff;}',
    '.azc-opt .k{width:22px;height:22px;border-radius:7px;background:#fff;border:1px solid var(--line);',
    'display:flex;align-items:center;justify-content:center;font-size:11.5px;color:var(--muted);flex:0 0 auto;}',
    '.azc-opt .v{flex:1;}',
    '.azc-opt.ltr .v{direction:ltr;text-align:left;font-weight:700;letter-spacing:.3px;}',
    '.azc-opt.ok{background:#e8f4ee;border-color:var(--ok);}',
    '.azc-opt.ok .k{background:var(--ok);color:#fff;border-color:var(--ok);}',
    '.azc-opt.bad{background:#fdf0ec;border-color:#e0b3a6;}',
    '.azc-opt.bad .k{background:#f6dcd3;color:var(--bad);border-color:#e6c3b7;}',
    '.azc-opt:disabled{cursor:default;}',
    '.azc-fb{margin:12px 0 0;border-radius:14px;padding:12px 14px;font-size:13px;line-height:1.9;display:none;}',
    '.azc-fb.show{display:block;animation:azcfade .25s ease;}',
    '.azc-fb.good{background:#eef7f1;border:1px solid #bfe0cd;}',
    '.azc-fb.soft{background:#fdf8e9;border:1px solid #ecdba6;}',
    '.azc-fb b{color:var(--em);}',
    '.azc-fb .pg{display:block;font-size:11px;color:var(--muted);margin-top:5px;}',
    '@keyframes azcfade{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:none}}',
    '.azc-next{margin:12px 0 0;width:100%;padding:12px;border:0;border-radius:14px;background:var(--em);color:#fff;',
    'font-family:inherit;font-size:14.5px;font-weight:700;cursor:pointer;display:none;}',
    '.azc-next.show{display:block;}',
    '.azc-next:hover{background:var(--em3);}',
    '.azc-back{background:none;border:0;color:var(--muted);font-family:inherit;font-size:12.5px;cursor:pointer;',
    'padding:6px 0;margin-bottom:4px;}',
    '.azc-back:hover{color:var(--em);}',
    '.azc-top{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--muted);margin:6px 0;}',
    '.azc-atom{display:flex;justify-content:center;padding:8px 0 4px;}',
    '.azc-atom svg{max-width:100%;height:auto;}',
    '.azc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:7px;margin:10px 0 0;}',
    '.azc-cell{border:1px solid var(--line);border-radius:12px;background:var(--cream);padding:7px 3px;',
    'text-align:center;cursor:pointer;font-family:inherit;transition:.14s;}',
    '.azc-cell:hover{border-color:var(--gold);background:#fdf8e9;}',
    '.azc-cell .s{display:block;font-size:15px;font-weight:800;color:var(--em);direction:ltr;}',
    '.azc-cell .a{display:block;font-size:9.5px;color:var(--muted);margin-top:1px;}',
    '.azc-cell .z{display:block;font-size:9px;color:#a9b5ae;direction:ltr;}',
    '.azc-info{background:var(--cream);border:1px solid var(--line);border-radius:14px;padding:11px 13px;',
    'font-size:12.5px;line-height:1.9;margin-top:10px;min-height:44px;}',
    '.azc-info b{color:var(--em);}',
    '.azc-eq{direction:ltr;text-align:center;background:linear-gradient(180deg,#0b2f25,#0c3a2d);color:#fff;',
    'border-radius:14px;padding:14px 10px;font-size:18px;font-weight:700;letter-spacing:.4px;margin:6px 0 10px;}',
    '.azc-eq .pg{display:block;font-size:10.5px;color:#a9c9bb;margin-top:6px;letter-spacing:0;direction:rtl;}',
    '.azc-res{text-align:center;padding:8px 0 4px;}',
    '.azc-res .big{font-size:34px;letter-spacing:4px;color:var(--gold);margin:6px 0;}',
    '.azc-res h3{font-size:18px;color:var(--em);margin:6px 0;}',
    '.azc-res p{font-size:13px;color:var(--muted);line-height:1.9;margin:6px 0 0;}',
    '.azc-can{background:#eef7f1;border:1px solid #bfe0cd;border-radius:16px;padding:14px;margin:14px 0;text-align:right;}',
    '.azc-can span{display:block;font-size:11.5px;color:#3c6b52;margin-bottom:4px;}',
    '.azc-can b{font-size:14px;color:#1d5a41;line-height:1.8;}',
    '.azc-row{display:flex;gap:8px;margin-top:12px;}',
    '.azc-row .azc-next{flex:1;}',
    '.azc-ghost{padding:12px 16px;border:1px solid var(--line);background:#fff;border-radius:14px;',
    'font-family:inherit;font-size:14px;color:var(--em);cursor:pointer;}',
    '.azc-foot{font-size:10.5px;color:#a9b5ae;text-align:center;margin-top:14px;line-height:1.8;}',
    '@media(max-width:520px){.azc{padding:13px;border-radius:18px}.azc-title{font-size:16.5px}',
    '.azc-q{font-size:14.5px}.azc-eq{font-size:16px}.azc-res .big{font-size:28px}}'
  ].join('');

  function injectCSS() {
    if (document.getElementById('azc-style')) return;
    var s = document.createElement('style');
    s.id = 'azc-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* --------------------------- أجزاء الصيغ والتكافؤ --------------------------- */
  var COMP_VAL = { H: 1, Na: 1, K: 1, Ag: 1, Cl: 1, Mg: 2, Ca: 2, O: 2, Cu: 2, Zn: 2, Hg: 2, S: 2, Al: 3, C: 4, OH: 1, 'NO₃': 1, 'SO₄': 2, 'CO₃': 2 };
  var FORMULA_PARTS = {
    'MgO': ['Mg', 'O'], 'CuO': ['Cu', 'O'], 'HgO': ['Hg', 'O'], 'CaO': ['Ca', 'O'],
    'Fe₃O₄': ['Fe', 'O'], 'CO₂': ['C', 'O'], 'MgCl₂': ['Mg', 'Cl'], 'HCl': ['H', 'Cl'],
    'H₂O': ['H', 'O'], 'NaCl': ['Na', 'Cl'], 'NaOH': ['Na', 'OH'], 'CaCO₃': ['Ca', 'CO₃'],
    'Na₂CO₃': ['Na', 'CO₃'], 'CuSO₄': ['Cu', 'SO₄'], 'ZnSO₄': ['Zn', 'SO₄'],
    'AgNO₃': ['Ag', 'NO₃'], 'NaNO₃': ['Na', 'NO₃'], 'AgCl': ['Ag', 'Cl'], 'CH₄': ['C', 'H']
  };
  var PART_AR = { H: 'الهيدروجين', Na: 'الصوديوم', K: 'البوتاسيوم', Ag: 'الفضة', Cl: 'الكلور', Mg: 'الماغنسيوم', Ca: 'الكالسيوم', O: 'الأكسجين', Cu: 'النحاس', Zn: 'الخارصين', Hg: 'الزئبق', S: 'الكبريت', Al: 'الألومنيوم', C: 'الكربون', OH: 'الهيدروكسيد', 'NO₃': 'النترات', 'SO₄': 'الكبريتات', 'CO₃': 'الكربونات' };

  var FEM = { Ag: 1, 'NO₃': 1, 'SO₄': 1, 'CO₃': 1 };
  function vw(p) { return FEM[p] ? 'تكافؤها' : 'تكافؤه'; }
  function formulaWhy(f) {
    var p = FORMULA_PARTS[f]; if (!p) return '';
    var a = p[0], b = p[1], va = COMP_VAL[a], vb = COMP_VAL[b];
    var s = PART_AR[a] + ' ' + vw(a) + ' ' + ar(va) + '، و' + PART_AR[b] + ' ' + vw(b) + ' ' + ar(vb) + '. ';
    if (va === vb) s += 'التكافؤين متساويين، فنكتب الرمزين جنب بعض من غير أرقام: ' + f;
    else s += 'ننزل بتكافؤ كل واحد تحت التاني (التبادل)، ونبسّط الأرقام لو ينفع: ' + f;
    return s;
  }

  function ar(n) {
    var d = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(n).replace(/\d/g, function (x) { return d[+x]; });
  }

  /* ------------------------------ الحالة ------------------------------ */
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function dayDiff(a, b) {
    var pa = a.split('-'), pb = b.split('-');
    var da = new Date(+pa[0], +pa[1] - 1, +pa[2]), db = new Date(+pb[0], +pb[1] - 1, +pb[2]);
    return Math.round((db - da) / 86400000);
  }
  function load() {
    var s = { xp: 0, stars: {}, streak: 0, last: '' };
    try {
      var raw = localStorage.getItem(STORE);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === 'object') { s.xp = p.xp || 0; s.stars = p.stars || {}; s.streak = p.streak || 0; s.last = p.last || ''; }
      }
    } catch (e) { }
    return s;
  }
  function save(s) { try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { } }

  function touchStreak(s) {
    var t = today();
    if (s.last === t) return s;
    if (s.last && dayDiff(s.last, t) === 1) s.streak = (s.streak || 0) + 1;
    else s.streak = 1;
    s.last = t;
    return s;
  }

  function unlocked(s, idx) {
    if (idx === 0) return true;
    var prev = LEVELS[idx - 1];
    return (s.stars[prev.id] || 0) > 0;
  }
  function totalStars(s) {
    var t = 0; for (var k in s.stars) if (s.stars.hasOwnProperty(k)) t += s.stars[k];
    return t;
  }

  /* --------------------------- مولّدات الأسئلة --------------------------- */
  var PRAISE = ['تمام! إجابة صح.', 'برافو عليكي.', 'صح كده بالظبط.', 'أيوه كده، ماشية صح.', 'إجابة مضبوطة.'];
  var SOFT = ['قربتي جدًا، ولا يهمك.', 'مش مشكلة خالص، دي أكتر حاجة بتتلخبط.', 'خدي بالك على الحتة دي بس.', 'غلطة صغيرة ونتعلم منها.', 'لسه، بس إنتي قربتي.'];
  function one(a) { return a[Math.floor(Math.random() * a.length)]; }

  function q(o) {
    o.id = o.id || ('q' + Math.random().toString(36).slice(2, 8));
    return o;
  }
  function opts(correct, wrongs, ltr) {
    var list = [{ v: correct, ok: true }], seen = {}, i;
    seen[String(correct)] = 1;
    for (i = 0; i < wrongs.length; i++) {
      var w = String(wrongs[i]);
      if (seen[w]) continue;
      seen[w] = 1;
      list.push({ v: wrongs[i], ok: false });
    }
    return { list: shuffle(list), ltr: !!ltr };
  }
  function wrongNums(correct, extra) {
    var pool = [correct + 1, correct + 2, correct + 3, correct - 1, correct - 2], out = [], i;
    for (i = 0; i < pool.length; i++) {
      if (pool[i] > 0 && pool[i] !== correct && out.indexOf(pool[i]) < 0) out.push(pool[i]);
      if (out.length === 3) break;
    }
    return (extra || []).concat(out).map(function (n) { return ar(n); });
  }

  function buildSymbols() {
    var qs = [], used = {};
    var names = pick(ELEMENTS, 3);
    names.forEach(function (e) {
      var wrong = pick(ELEMENTS.filter(function (x) { return x.sym !== e.sym; }), 3).map(function (x) { return x.sym; });
      qs.push(q({
        q: 'إيه رمز <b>' + e.ar + '</b>؟',
        hint: 'الرمز حرف أو حرفين: الأول كبير والتاني صغير.',
        page: e.page,
        o: opts(e.sym, wrong, true),
        why: e.ar + ' رمزه <b>' + e.sym + '</b>، وبيظهر في الكتاب (' + e.page + ').'
      }));
      used[e.sym] = 1;
    });
    var rev = pick(ELEMENTS.filter(function (x) { return !used[x.sym]; }), 2);
    rev.forEach(function (e) {
      var wrong = pick(ELEMENTS.filter(function (x) { return x.sym !== e.sym; }), 3).map(function (x) { return x.ar; });
      qs.push(q({
        q: 'الرمز <b style="direction:ltr;display:inline-block">' + e.sym + '</b> ده اسمه إيه بالعربي؟',
        hint: 'اقرأ الرمز الأول، وبعدين افتكر اسمه.',
        page: e.page,
        o: opts(e.ar, wrong, false),
        why: 'الرمز <b>' + e.sym + '</b> هو <b>' + e.ar + '</b> (' + e.page + ').'
      }));
    });
    var ser = ['K', 'Na', 'Li', 'Ba', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Sn', 'Pb', 'H', 'Cu', 'Hg', 'Ag', 'Pt', 'Au'];
    var idx = 3 + Math.floor(Math.random() * 12);
    var after = ser[idx];
    var choices = pick(ser.filter(function (x) { return x !== after; }), 3);
    qs.push(q({
      q: 'في <b>متسلسلة النشاط الكيميائي</b> (شكل ١٢ ص٦): مين العنصر اللي بعد <b>' + E(ser[idx - 1]).ar + '</b>؟',
      hint: 'المتسلسلة بتبدأ من الأنشط: بوتاسيوم، صوديوم، ليثيوم…',
      page: 'ص٦',
      o: opts(E(after).ar, choices.map(function (x) { return E(x).ar; }), false),
      why: 'الترتيب في الكتاب: بوتاسيوم ← صوديوم ← ليثيوم ← باريوم ← كالسيوم ← ماغنسيوم ← ألومنيوم ← خارصين ← حديد ← قصدير ← رصاص ← هيدروجين ← نحاس ← زئبق ← فضة ← بلاتين ← ذهب (ص٦).'
    }));
    return qs;
  }

  function shellText(arr) { return arr.map(ar).join('، '); }

  function buildElectrons() {
    var light = ELEMENTS.filter(function (e) { return !e.heavy; });
    var qs = [];
    pick(light, 2).forEach(function (e) {
      var wrong = wrongNums(e.Z);
      qs.push(q({
        q: 'كام <b>إلكترون</b> في ذرة <b>' + e.ar + '</b> (' + e.sym + ')؟',
        hint: 'عدد الإلكترونات في الذرة المتعادلة = العدد الذري.',
        page: e.page,
        o: opts(ar(e.Z), wrong, false),
        why: 'العدد الذري لذرة ' + e.ar + ' هو <b>' + ar(e.Z) + '</b>، فعدد الإلكترونات <b>' + ar(e.Z) + '</b>.'
      }));
    });
    pick(light, 2).forEach(function (e) {
      var right = shellText(e.shells);
      var pool = [], last = e.shells.length - 1, seen = {};
      seen[right] = 1;
      [[0, 1], [0, -1], [last, 1], [last, -1], [last, 2], [last, -2]].forEach(function (mv) {
        var alt = e.shells.slice();
        alt[mv[0]] = alt[mv[0]] + mv[1];
        if (alt[mv[0]] < 1 || alt[mv[0]] > 8) return;
        var t = shellText(alt);
        if (seen[t] || pool.length >= 3) return;
        seen[t] = 1; pool.push(t);
      });
      qs.push(q({
        q: 'إيه <b>التوزيع الإلكتروني</b> الصح لذرة <b>' + e.ar + '</b> (' + e.sym + ')؟',
        hint: 'نبدأ من المستوى الأول: ٢، وبعده ٨، وبعد كده الباقي.',
        page: e.page,
        o: opts(right, pool, true),
        why: e.ar + ' فيه ' + ar(e.Z) + ' إلكترون، والتوزيع: <b>' + right + '</b> — ' + shellsWhy(e.shells)
      }));
    });
    pick(light, 2).forEach(function (e) {
      var outer = e.shells[e.shells.length - 1];
      var wrong = wrongNums(outer);
      qs.push(q({
        q: 'شوفي الرسمة: كام إلكترون في <b>المستوى الأخير</b> لذرة ' + e.ar + '؟',
        hint: 'المستوى الأخير هو الحلقة اللي برّه.',
        page: e.page,
        atom: e.sym,
        o: opts(ar(outer), wrong, false),
        why: 'التوزيع ' + shellText(e.shells) + '، فالمستوى الأخير فيه <b>' + ar(outer) + '</b> ' + pl(outer) + '.'
      }));
    });
    return qs;
  }
  function shellsWhy(arr) {
    var names = ['الأول', 'التاني', 'التالت', 'الرابع'];
    var out = [];
    for (var i = 0; i < arr.length; i++) out.push(ar(arr[i]) + ' في المستوى ' + (names[i] || ('رقم ' + ar(i + 1))));
    return out.join('، ');
  }
  function pl(n) { return (n === 1 || n >= 11) ? 'إلكترون' : (n === 2 ? 'إلكترونين' : 'إلكترونات'); }

  function whyValency(e) {
    var outer = e.shells[e.shells.length - 1], v = e.val[0];
    if (outer <= 4) return 'المستوى الأخير فيه <b>' + ar(outer) + '</b> ' + pl(outer) + '، فالتكافؤ هو نفسه: <b>' + ar(v) + '</b>.';
    return 'المستوى الأخير فيه <b>' + ar(outer) + '</b> ' + pl(outer) + '. نطرحه من ٨: ' + ar(8) + ' ناقص ' + ar(outer) + ' = <b>' + ar(v) + '</b>، فالتكافؤ <b>' + ar(v) + '</b>.';
  }

  function buildValency() {
    var qs = [];
    var light = ELEMENTS.filter(function (e) { return !e.heavy && e.val.length === 1; });
    pick(light, 4).forEach(function (e) {
      var v = e.val[0];
      var wrong = wrongNums(v);
      qs.push(q({
        q: 'كام <b>تكافؤ</b> ' + e.ar + ' (' + e.sym + ')؟',
        hint: 'قاعدة: لو المستوى الأخير فيه ١ أو ٢ أو ٣، فالتكافؤ هو نفس العدد. ولو فيه ٥ أو ٦ أو ٧، نطرح العدد من ٨ والناتج هو التكافؤ.',
        page: e.page,
        atom: e.sym,
        o: opts(ar(v), wrong, false),
        why: whyValency(e)
      }));
    });
    var fromF = [
      { f: 'MgCl₂', el: 'Mg', v: 2, page: 'ص٥', why: 'الكلور تكافؤه ١، وفيه ذرتين كلور. عشان يتوازن، الماغنسيوم لازم يكون تكافؤه <b>٢</b>.' },
      { f: 'CuO', el: 'Cu', v: 2, page: 'ص٤', why: 'الأكسجين تكافؤه ٢، وفيه ذرة نحاس واحدة تقابله، فتكافؤ النحاس <b>٢</b>.' },
      { f: 'AgCl', el: 'Ag', v: 1, page: 'ص١١', why: 'الكلور تكافؤه ١ وذرة واحدة، فالفضة تكافؤها <b>١</b>.' },
      { f: 'ZnSO₄', el: 'Zn', v: 2, page: 'ص٨', why: 'الكبريتات (SO₄) تكافؤها ٢، وفيه مجموعة واحدة، فالخارصين تكافؤه <b>٢</b>.' }
    ];
    pick(fromF, 2).forEach(function (x) {
      var wrong = wrongNums(x.v);
      qs.push(q({
        q: 'من صيغة <b style="direction:ltr;display:inline-block">' + x.f + '</b>: كام تكافؤ ' + PART_AR[x.el] + '؟',
        hint: 'بصّي على الصيغة: عدد ذرات العنصر التاني بيقولك تكافؤ العنصر ده.',
        page: x.page,
        o: opts(ar(x.v), wrong, false),
        why: x.why + ' — ' + x.page
      }));
    });
    return qs;
  }

  function buildFormula() {
    var qs = [];
    pick(COMPOUNDS.filter(function (x) { return !x.noCross; }), 5).forEach(function (c) {
      var wrong = pick(COMPOUNDS.filter(function (x) { return x.f !== c.f; }), 3).map(function (x) { return x.f; });
      qs.push(q({
        q: 'إيه <b>صيغة</b> ' + c.ar + '؟',
        hint: 'اعرفي تكافؤ كل جزء، وبعدين بدّليهم (التبادل) وبسّطي.',
        page: c.page,
        o: opts(c.f, wrong, true),
        why: formulaWhy(c.f) + ' — ' + c.page
      }));
    });
    var last = pick(COMPOUNDS.filter(function (x) { return !x.noCross; }), 1)[0];
    qs.push(q({
      q: 'المركب <b>' + last.ar + '</b> صيغته <b style="direction:ltr;display:inline-block">' + last.f + '</b>. إيه عدد ذرات كل عنصر فيه؟',
      hint: 'الرقم الصغير تحت الرمز معناه عدد الذرات.',
      page: last.page,
      o: opts(partsText(last.f), [partsTextAlt(last.f, 1), partsTextAlt(last.f, 2), partsTextAlt(last.f, 3)], false),
      why: 'في الصيغة ' + last.f + ' الرقم الصغير بيقول عدد الذرات: ' + partsText(last.f) + '.'
    }));
    return qs;
  }
  function countParts(f) {
    var m = f.match(/([A-Z][a-z]?)([₀-₉]?)/g) || [];
    var out = [], i, sym, num;
    for (i = 0; i < m.length; i++) {
      sym = m[i].replace(/[₀-₉]/g, '');
      num = m[i].replace(/[^₀-₉]/g, '');
      out.push({ sym: sym, n: num ? fromSub(num) : 1 });
    }
    return out;
  }
  function fromSub(s) { var d = '₀₁₂₃₄₅₆₇₈₉'; var n = 0; for (var i = 0; i < s.length; i++) n = n * 10 + Math.max(0, d.indexOf(s[i])); return n; }
  function partsText(f) {
    return countParts(f).map(function (p) { return ar(p.n) + ' ' + p.sym; }).join(' + ');
  }
  function partsTextAlt(f, k) {
    return countParts(f).map(function (p, i) { return ar(i === 0 ? p.n + k : p.n) + ' ' + p.sym; }).join(' + ');
  }

  function buildEquation() {
    var qs = [];
    pick(EQUATIONS, 4).forEach(function (e) {
      var wrong = pick(EQUATIONS.filter(function (x) { return x.eq !== e.eq; }), 3).map(function (x) { return x.eq; });
      qs.push(q({
        q: 'إيه المعادلة اللي بتوصف: <b>' + e.what + '</b>؟',
        hint: 'شوفي المواد الداخلة والناتجة، وصلّحي عدد الذرات في الطرفين.',
        page: e.page,
        o: opts(e.eq, wrong, true),
        why: 'المعادلة في الكتاب: <b style="direction:ltr;display:inline-block">' + e.eq + '</b> — ' + e.kind + ' — ' + e.page
      }));
    });
    pick(EQUATIONS, 2).forEach(function (e) {
      var kinds = ['اتحاد مباشر', 'انحلال حراري', 'إحلال بسيط', 'إحلال مزدوج', 'تعادل', 'ترسيب', 'احتراق تام', 'احتراق غير تام'];
      var wrong = pick(kinds.filter(function (k) { return k !== e.kind; }), 3);
      qs.push(q({
        q: 'المعادلة دي نوع التفاعل فيها إيه؟',
        hint: 'بصّي على عدد المواد الداخلة والناتجة.',
        page: e.page,
        eq: e.eq,
        o: opts(e.kind, wrong, false),
        why: 'ده <b>' + e.kind + '</b> — ' + e.what + ' — ' + e.page
      }));
    });
    return qs;
  }

  function buildFinal() {
    var all = buildSymbols().slice(0, 2).concat(buildElectrons().slice(0, 2), buildValency().slice(0, 2), buildFormula().slice(0, 1), buildEquation().slice(0, 1));
    return shuffle(all);
  }

  function questionsFor(id) {
    if (id === 'symbols') return buildSymbols();
    if (id === 'electrons') return buildElectrons();
    if (id === 'valency') return buildValency();
    if (id === 'formula') return buildFormula();
    if (id === 'equation') return buildEquation();
    return buildFinal();
  }

  var LOCK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8b978f" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';

  /* ---------------------------- رسم الذرة ---------------------------- */
  function atomSVG(e) {
    var size = 168, c = size / 2, minR = 30, maxR = 64, rings = e.shells.length;
    var s = '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" role="img" aria-label="ذرة ' + e.ar + '">';
    s += '<circle cx="' + c + '" cy="' + c + '" r="' + (maxR + 14) + '" fill="#f7f4ec"/>';
    for (var r = 0; r < rings; r++) {
      var rad = minR + (maxR - minR) * (rings === 1 ? 1 : r / (rings - 1));
      s += '<circle cx="' + c + '" cy="' + c + '" r="' + rad.toFixed(1) + '" fill="none" stroke="#dcd6c6" stroke-width="1.2"/>';
      var n = e.shells[r];
      var show = Math.min(n, 18);
      for (var i = 0; i < show; i++) {
        var a = (i / show) * Math.PI * 2 - Math.PI / 2;
        var x = c + rad * Math.cos(a), y = c + rad * Math.sin(a);
        s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.1" fill="#1d6b52"/>';
      }
      if (n > 18) s += '<text x="' + c + '" y="' + (c - rad + 12).toFixed(1) + '" font-size="9" fill="#6c7c74" text-anchor="middle">' + ar(n) + '</text>';
    }
    s += '<circle cx="' + c + '" cy="' + c + '" r="13" fill="#0c3a2d"/>';
    s += '<text x="' + c + '" y="' + (c + 4) + '" font-size="10" fill="#efdca6" text-anchor="middle" font-weight="700">' + e.sym + '</text>';
    s += '</svg>';
    return s;
  }

  /* ------------------------------ العرض ------------------------------ */
  function mount(root) {
    if (!root || root.getAttribute('data-azc-ready') === '1') return;
    root.setAttribute('data-azc-ready', '1');
    injectCSS();
    var s = touchStreak(load());
    save(s);

    var wrap = h('div', 'azc');
    root.appendChild(wrap);

    var sess = null;   /* {level, qs, i, wrong, answered} */

    function chips() {
      var c = h('div', 'azc-chips');
      var a = h('div', 'azc-chip'); a.innerHTML = '<span>نجوم</span> <b>' + ar(totalStars(s)) + ' من ١٨</b>';
      var b = h('div', 'azc-chip gold'); b.innerHTML = '<span>سلسلة</span> <b>' + ar(s.streak) + '</b> <span>يوم</span>';
      var d = h('div', 'azc-chip'); d.innerHTML = '<span>نقط</span> <b>' + ar(s.xp) + '</b>';
      c.appendChild(a); c.appendChild(b); c.appendChild(d);
      return c;
    }

    function head(sub) {
      var hd = h('div', 'azc-head');
      hd.appendChild(h('div', 'azc-logo', 'Az'));
      var t = h('div');
      t.appendChild(h('div', 'azc-title', 'لغة الكيمياء'));
      t.appendChild(h('div', 'azc-sub', sub || 'رموز وتكافؤ وصيغ وإلكترونات — من كتاب العلوم تالتة إعدادي أزهر'));
      hd.appendChild(t);
      return hd;
    }

    function starsHTML(n) {
      var out = '';
      for (var i = 0; i < 3; i++) out += '<span class="' + (i < n ? '' : 'off') + '">★</span>';
      return out;
    }

    function renderMap() {
      wrap.innerHTML = '';
      wrap.appendChild(head());
      wrap.appendChild(chips());
      var pct = Math.round(totalStars(s) / 18 * 100);
      var bar = h('div', 'azc-bar'); bar.innerHTML = '<i style="width:' + pct + '%"></i>';
      wrap.appendChild(bar);
      var lbl = h('div', 'azc-top');
      lbl.innerHTML = '<span>خريطة المستويات</span><span>' + ar(pct) + '٪ خلصتي</span>';
      wrap.appendChild(lbl);
      var map = h('div', 'azc-map');
      LEVELS.forEach(function (lv, i) {
        var open = unlocked(s, i);
        var st = s.stars[lv.id] || 0;
        var b = h('button', 'azc-lv' + (open ? '' : ' locked') + (st > 0 ? ' done' : ''));
        b.setAttribute('data-level', lv.id);
        b.setAttribute('data-locked', open ? '0' : '1');
        b.innerHTML = '<span class="azc-lvn">' + (open ? ar(lv.n) : LOCK) + '</span>' +
          '<span class="azc-lvt"><strong>' + lv.title + '</strong><span>' + lv.sub + '</span></span>' +
          '<span class="azc-stars">' + starsHTML(st) + '</span>';
        if (open) b.addEventListener('click', function () { startLevel(lv.id); });
        map.appendChild(b);
      });
      wrap.appendChild(map);
      var f = h('div', 'azc-foot');
      f.innerHTML = 'المصدر: كتاب العلوم — الصف الثالث الإعدادي الأزهري، الترم الأول <span dir="ltr" style="unicode-bidi:isolate">٢٠٢٦/٢٠٢٧</span> (ص٣–ص٢٧) · أعداد الإلكترونات: PubChem Periodic Table';
      wrap.appendChild(f);
    }

    function startLevel(id) {
      var lv = LEVELS.filter(function (x) { return x.id === id; })[0];
      sess = { level: lv, qs: questionsFor(id), i: 0, wrong: 0, answered: false, gain: 0 };
      renderQ();
    }

    function renderQ() {
      wrap.innerHTML = '';
      var lv = sess.level;
      var back = h('button', 'azc-back', '→ رجوع للمستويات');
      back.addEventListener('click', function () { sess = null; renderMap(); });
      wrap.appendChild(back);
      wrap.appendChild(head('المستوى ' + ar(lv.n) + ' · ' + lv.title));
      var bar = h('div', 'azc-bar');
      bar.innerHTML = '<i style="width:' + Math.round(sess.i / sess.qs.length * 100) + '%"></i>';
      wrap.appendChild(bar);
      var top = h('div', 'azc-top');
      top.innerHTML = '<span>سؤال ' + ar(sess.i + 1) + ' من ' + ar(sess.qs.length) + '</span><span>' + lv.title + '</span>';
      wrap.appendChild(top);

      var item = sess.qs[sess.i];
      sess.answered = false;

      if (item.eq) {
        var eq = h('div', 'azc-eq');
        eq.innerHTML = item.eq + '<span class="pg">' + item.page + '</span>';
        wrap.appendChild(eq);
      }
      if (item.atom) {
        var box = h('div', 'azc-atom');
        box.innerHTML = atomSVG(E(item.atom));
        wrap.appendChild(box);
      }

      var qd = h('div', 'azc-q'); qd.innerHTML = item.q;
      wrap.appendChild(qd);
      if (item.hint) { var hn = h('div', 'azc-hint', item.hint); wrap.appendChild(hn); }

      var optsBox = h('div', 'azc-opts');
      var keys = ['A', 'B', 'C', 'D'];
      item.o.list.forEach(function (o, k) {
        var b = h('button', 'azc-opt' + (item.o.ltr ? ' ltr' : ''));
        b.setAttribute('data-ok', o.ok ? '1' : '0');
        b.innerHTML = '<span class="k">' + keys[k] + '</span><span class="v">' + o.v + '</span>';
        b.addEventListener('click', function () { answer(b, o, item, optsBox); });
        optsBox.appendChild(b);
      });
      wrap.appendChild(optsBox);

      var fb = h('div', 'azc-fb');
      wrap.appendChild(fb);

      var nx = h('button', 'azc-next', 'اللي بعده');
      nx.setAttribute('data-next', '1');
      nx.addEventListener('click', function () { nextQ(); });
      wrap.appendChild(nx);

      if (lv.id === 'symbols' && sess.i === 0) wrap.appendChild(elementPanel());
    }

    function elementPanel() {
      var box = h('div');
      var t = h('div', 'azc-top');
      t.innerHTML = '<span>جدول العناصر (٢١ عنصر في المقرر)</span><span>اضغطي على أي عنصر</span>';
      box.appendChild(t);
      var g = h('div', 'azc-grid');
      var info = h('div', 'azc-info', 'اضغطي على عنصر تشوفي اسمه ورمزه وعدده الذري وصفحته في الكتاب.');
      ELEMENTS.forEach(function (e) {
        var c = h('button', 'azc-cell');
        c.innerHTML = '<span class="s">' + e.sym + '</span><span class="a">' + e.ar + '</span><span class="z">' + ar(e.Z) + '</span>';
        c.addEventListener('click', function () {
          info.innerHTML = '<b>' + e.ar + ' (' + e.sym + ')</b> — العدد الذري ' + ar(e.Z) +
            '، فعدد الإلكترونات ' + ar(e.Z) + '. التوزيع: ' + shellText(e.shells) +
            '. تكافؤه ' + e.val.map(ar).join(' أو ') + '. في الكتاب: ' + e.page + '.';
        });
        g.appendChild(c);
      });
      box.appendChild(g);
      box.appendChild(info);
      return box;
    }

    function answer(btn, o, item, box) {
      if (sess.answered) return;
      sess.answered = true;
      var fb = wrap.querySelector('.azc-fb');
      var nx = wrap.querySelector('.azc-next');
      var all = box.querySelectorAll('.azc-opt');
      for (var i = 0; i < all.length; i++) {
        all[i].disabled = true;
        if (all[i].getAttribute('data-ok') === '1') all[i].classList.add('ok');
      }
      if (o.ok) {
        btn.classList.add('ok');
        fb.className = 'azc-fb good show';
        fb.innerHTML = '<b>' + one(PRAISE) + '</b> ' + item.why + '<span class="pg">' + (item.page ? 'الكتاب ' + item.page : '') + '</span>';
        sess.gain += sess.wrong === 0 ? 10 : 5;
      } else {
        btn.classList.add('bad');
        sess.wrong++;
        fb.className = 'azc-fb soft show';
        fb.innerHTML = '<b>' + one(SOFT) + '</b> ' + item.why + '<span class="pg">' + (item.page ? 'الكتاب ' + item.page : '') + '</span>';
      }
      nx.classList.add('show');
      nx.textContent = sess.i === sess.qs.length - 1 ? 'شوفي نتيجتك' : 'اللي بعده';
    }

    function nextQ() {
      sess.i++;
      if (sess.i >= sess.qs.length) return finish();
      renderQ();
    }

    function finish() {
      var lv = sess.level;
      var stars = sess.wrong === 0 ? 3 : (sess.wrong <= 2 ? 2 : 1);
      var prev = s.stars[lv.id] || 0;
      if (stars > prev) s.stars[lv.id] = stars;
      s.xp += sess.gain + stars * 5;
      s = touchStreak(s);
      save(s);

      wrap.innerHTML = '';
      wrap.appendChild(head('نتيجة المستوى ' + ar(lv.n)));
      var r = h('div', 'azc-res');
      r.innerHTML = '<div class="big">' + starsHTML(stars) + '</div>' +
        '<h3>' + (stars === 3 ? 'كملتي المستوى بامتياز!' : (stars === 2 ? 'خلصتي المستوى، وشوية تركيز ويبقى كامل' : 'خلصتي المستوى — ومحتاجة لفة تانية صغيرة')) + '</h3>' +
        '<p>غلطات: ' + ar(sess.wrong) + ' من ' + ar(sess.qs.length) + ' · نقاط: +' + ar(sess.gain + stars * 5) + '</p>';
      wrap.appendChild(r);

      var can = h('div', 'azc-can');
      can.innerHTML = '<span>بقيتي قادرة إنك:</span><b>' + lv.can + '</b>';
      wrap.appendChild(can);

      var row = h('div', 'azc-row');
      var idx = LEVELS.indexOf(lv);
      if (idx < LEVELS.length - 1 && (s.stars[lv.id] || 0) > 0) {
        var nb = h('button', 'azc-next show', 'المستوى اللي بعده: ' + LEVELS[idx + 1].title);
        nb.setAttribute('data-nextlevel', LEVELS[idx + 1].id);
        nb.addEventListener('click', function () { startLevel(LEVELS[idx + 1].id); });
        row.appendChild(nb);
      }
      var again = h('button', 'azc-ghost', 'جرّبي المستوى تاني');
      again.setAttribute('data-retry', '1');
      again.addEventListener('click', function () { startLevel(lv.id); });
      row.appendChild(again);
      wrap.appendChild(row);

      var map = h('button', 'azc-ghost', 'خريطة المستويات');
      map.style.marginTop = '10px'; map.style.width = '100%';
      map.addEventListener('click', function () { sess = null; renderMap(); });
      wrap.appendChild(map);
      wrap.appendChild(chips());
    }

    renderMap();

    /* واجهة للاختبار الآلي فقط (مش بتظهر للمستخدم) */
    NS.labs[ID]._debug = {
      state: function () { return s; },
      session: function () { return sess; },
      start: function (id) { startLevel(id); },
      levels: function () { return LEVELS; },
      data: { elements: ELEMENTS, compounds: COMPOUNDS, equations: EQUATIONS, groups: GROUPS },
      build: function (id) { return questionsFor(id); },
      reset: function () { s = { xp: 0, stars: {}, streak: 0, last: '' }; save(s); sess = null; renderMap(); }
    };
  }

  NS.labs[ID] = { id: ID, title: 'لغة الكيمياء', unit: 'الوحدة الأولى — التفاعلات الكيميائية', mount: mount };

  function auto() {
    var nodes = document.querySelectorAll('[data-science-lab="' + ID + '"]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  NS.scan = auto;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
  /* لو الشاشة أضافت الحاوية بعد تحميل الصفحة */
  if (window.MutationObserver) {
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var add = muts[i].addedNodes || [];
        for (var j = 0; j < add.length; j++) {
          var n = add[j];
          if (n.nodeType === 1 && n.getAttribute && n.getAttribute('data-science-lab') === ID) mount(n);
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }
})();
