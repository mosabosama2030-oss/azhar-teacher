/* =====================================================================
   lab-equations-game — لعبة موازنة معادلات الكتاب (مستويات + نجوم)
   ---------------------------------------------------------------------
   لعبة تخلي الطالبة تحب الكيمياء: بتملّي المعاملات الناقصة في معادلات
   كتاب العلوم (تالتة إعدادي أزهر — الترم الأول ٢٠٢٦/٢٠٢٧، الوحدة الأولى)
   وتاخد نجوم على كل مستوى، والمستوى اللي بعده مقفول لحد ما تعدّي اللي قبله.

   ملف مستقل: لا مكتبات خارجية، لا طلبات شبكة، ولا لمس لأي ملف من ملفات
   المحرك. بيتبني فوق منطق lab-equations.js: فك الصيغة لذرات (atomsOf)
   وعدّ الذرات على الناحيتين (counts) والتحقق من الموازنة وأصغر الأعداد
   (gcd) — الكود ده متاخد من lab-equations.js زي ما هو.

   المصدر: كتاب العلوم «اكتشف وتعلم» — الصف الثالث الإعدادي — الترم الأول
   2026/2027، الوحدة الأولى (ص٣–ص٣٣). كل معادلة في اللعبة معاها رقم صفحتها
   في الكتاب. مفيش معادلة واحدة من برّه الكتاب.

   الاستخدام عند الدمج:
     <script src="lab-equations-game.js"></script>
     <div data-science-lab="lab-equations-game"></div>
   أو:  AzharScience.labs['lab-equations-game'].mount(el)

   التقدّم: localStorage ← المفتاح 'equations-game-progress'
   ===================================================================== */
(function () {
  'use strict';

  var NS = (window.AzharScience = window.AzharScience || { labs: {}, widgets: {} });
  if (!NS.labs) NS.labs = {};

  var ID = 'lab-equations-game';
  var CSS_ID = 'azg-style';
  var STORE = 'equations-game-progress';
  var VERSION = 1;
  var MAX_COEF = 9;
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR_DIGITS.charAt(+d); }); }
  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  /* كل صيغة لاتينية بتتحط جوه عنصر عليه direction:ltr; unicode-bidi:isolate */
  function ltr(tag, cls, txt) {
    var e = h(tag, cls, txt);
    e.style.direction = 'ltr';
    e.style.unicodeBidi = 'isolate';
    return e;
  }
  function F(f) {
    return '<span class="azg-fm" style="direction:ltr;unicode-bidi:isolate;display:inline-block">' + f + '</span>';
  }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function one(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ------------------------------ البيانات ------------------------------ */

  /* معادلات الوحدة الأولى من الكتاب — نصّها وصفحتها */
  var BOOK = [
    { key: 'MgO', page: 'ص٤', type: 'اتحاد مباشر',
      l: ['Mg', 'O₂'], r: ['MgO'], coef: [2, 1, 2],
      what: 'الماغنسيوم بيحترق بلهب أبيض ويتكوّن مسحوق أبيض' },
    { key: 'Fe3O4', page: 'ص٤', type: 'اتحاد مباشر',
      l: ['Fe', 'O₂'], r: ['Fe₃O₄'], coef: [3, 2, 1],
      what: 'الصوف الفولاذي بيحترق بشرر ويتكوّن أكسيد حديد أسود' },
    { key: 'CuO', page: 'ص٤', type: 'اتحاد مباشر',
      l: ['Cu', 'O₂'], r: ['CuO'], coef: [2, 1, 2],
      what: 'طبقة سوداء بتتكوّن على سطح النحاس من غير لهب مرئي' },
    { key: 'HgO', page: 'ص٤', type: 'انحلال حراري',
      l: ['HgO'], r: ['Hg', 'O₂'], coef: [2, 2, 1],
      what: 'أكسيد الزئبق الأحمر بيتفكك بالحرارة لزئبق فضي وأكسجين' },
    { key: 'CaCO3', page: 'ص٥', type: 'انحلال حراري',
      l: ['CaCO₃'], r: ['CaO', 'CO₂'], coef: [1, 1, 1],
      what: 'تسخين كربونات الكالسيوم بيدي أكسيد كالسيوم وثاني أكسيد كربون' },
    { key: 'MgHCl', page: 'ص٥', type: 'إحلال بسيط',
      l: ['Mg', 'HCl'], r: ['MgCl₂', 'H₂'], coef: [1, 2, 1, 1],
      what: 'الماغنسيوم بيحل محل هيدروجين الحمض وتطلع فقاعات غاز' },
    { key: 'NaH2O', page: 'ص٧', type: 'إحلال بسيط',
      l: ['Na', 'H₂O'], r: ['NaOH', 'H₂'], coef: [2, 2, 2, 1],
      what: 'الصوديوم بيحل محل هيدروجين الماء ويتصاعد هيدروجين' },
    { key: 'ZnCuSO4', page: 'ص٨', type: 'إحلال بسيط',
      l: ['Zn', 'CuSO₄'], r: ['ZnSO₄', 'Cu'], coef: [1, 1, 1, 1],
      what: 'لون المحلول الأزرق بيبهت ويترسب نحاس أحمر' },
    { key: 'NaOHHCl', page: 'ص١٠', type: 'تعادل',
      l: ['NaOH', 'HCl'], r: ['NaCl', 'H₂O'], coef: [1, 1, 1, 1],
      what: 'حمض + قاعدة بيدّوا ملح وماء' },
    { key: 'Na2CO3HCl', page: 'ص١٠', type: 'إحلال مزدوج',
      l: ['Na₂CO₃', 'HCl'], r: ['NaCl', 'H₂O', 'CO₂'], coef: [1, 2, 2, 1, 1],
      what: 'فقاعات ثاني أكسيد الكربون مع ملح وماء' },
    { key: 'AgNO3NaCl', page: 'ص١١', type: 'ترسيب',
      l: ['AgNO₃', 'NaCl'], r: ['NaNO₃', 'AgCl'], coef: [1, 1, 1, 1],
      what: 'راسب أبيض من كلوريد الفضة' },
    { key: 'CO2', page: 'ص١٨', type: 'احتراق تام',
      l: ['C', 'O₂'], r: ['CO₂'], coef: [1, 1, 1],
      what: 'احتراق الكربون في أكسجين كفاية' },
    { key: 'CH4full', page: 'ص١٩', type: 'احتراق تام',
      l: ['CH₄', 'O₂'], r: ['CO₂', 'H₂O'], coef: [1, 2, 1, 2],
      what: 'احتراق الميثان بلهب أزرق نظيف' },
    { key: 'CH4partial', page: 'ص١٩', type: 'احتراق غير تام',
      l: ['CH₄', 'O₂'], r: ['CO', 'H₂O'], coef: [2, 3, 2, 4],
      what: 'لهب أصفر برتقالي وأول أكسيد كربون سام' },
    { key: 'CH4soot', page: 'ص١٩', type: 'احتراق غير تام',
      l: ['CH₄', 'O₂'], r: ['C', 'H₂O'], coef: [1, 1, 1, 2],
      what: 'لهب مدخّن وسناج أسود على السطح البارد' }
  ];

  function EQ(key) {
    for (var i = 0; i < BOOK.length; i++) if (BOOK[i].key === key) return BOOK[i];
    return BOOK[0];
  }

  /* المستويات: من الأسهل للأصعب. blank = أرقام الخانات اللي الطالبة تملّيها */
  var LEVELS = [
    { id: 'l1', n: 1, title: 'أول معادلة', sub: 'معامل واحد ناقص وبس',
      can: 'تكمّلي معامل ناقص في معادلة بسيطة',
      rounds: [{ eq: 'MgO', blank: [2] }, { eq: 'Fe3O4', blank: [1] }] },

    { id: 'l2', n: 2, title: 'معاملين مع بعض', sub: 'اتنين ناقصين في نفس المعادلة',
      can: 'تظبّطي معاملين في نفس المعادلة',
      rounds: [{ eq: 'MgO', blank: [0, 2] }, { eq: 'HgO', blank: [1, 2] }] },

    { id: 'l3', n: 3, title: 'الاحتراق', sub: 'الميثان والكربون — تام وغير تام',
      can: 'توازني معادلة احتراق بمعاملات مش كلها ١',
      rounds: [{ eq: 'CH4full', blank: [1, 3] }, { eq: 'CH4partial', blank: [0, 1, 3] }] },

    { id: 'l4', n: 4, title: 'التفكيك الحراري', sub: 'مادة واحدة بتتفكك لمادتين',
      can: 'توازني معادلة انحلال حراري',
      rounds: [{ eq: 'HgO', blank: [0, 2] }, { eq: 'CaCO3', blank: [0, 1, 2] }] },

    { id: 'l5', n: 5, title: 'ثلاث مواد', sub: 'معادلات فيها تلات مواد وأكتر',
      can: 'توازني معادلة فيها أكتر من مادتين',
      rounds: [{ eq: 'MgHCl', blank: [1, 3] }, { eq: 'NaH2O', blank: [0, 1, 3] }, { eq: 'Na2CO3HCl', blank: [1, 2] }] },

    { id: 'l6', n: 6, title: 'معامل يساوي ١', sub: 'أحيانًا الصح إنك تسيبي المعامل ١',
      can: 'تعرفي إمتى المعامل يبقى ١ وإمتى لازم يكبر',
      rounds: [{ eq: 'Fe3O4', blank: [0, 1] }, { eq: 'CH4soot', blank: [1, 3] }, { eq: 'CuO', blank: [0, 2] }] },

    { id: 'l7', n: 7, title: 'التحدي الكبير', sub: 'كل المعاملات عليكي',
      can: 'توازني أي معادلة من معادلات الوحدة الأولى لوحدك',
      rounds: [{ eq: 'Na2CO3HCl', blank: [0, 1, 2, 3, 4] }, { eq: 'NaH2O', blank: [0, 1, 2, 3] }, { eq: 'CH4partial', blank: [0, 1, 2, 3] }] }
  ];

  var EL_AR = { H: 'هيدروجين', O: 'أكسجين', Mg: 'ماغنسيوم', Fe: 'حديد', Cu: 'نحاس',
    Hg: 'زئبق', Ca: 'كالسيوم', C: 'كربون', Na: 'صوديوم', Cl: 'كلور',
    Zn: 'خارصين', S: 'كبريت', N: 'نيتروجين', Ag: 'فضة' };

  var SP_AR = { 'Mg': 'ماغنسيوم', 'O₂': 'أكسجين', 'MgO': 'أكسيد الماغنسيوم',
    'Fe': 'حديد', 'Fe₃O₄': 'أكسيد الحديد المغناطيسي', 'Cu': 'نحاس',
    'CuO': 'أكسيد النحاس', 'HgO': 'أكسيد الزئبق الأحمر', 'Hg': 'زئبق',
    'CaCO₃': 'كربونات الكالسيوم', 'CaO': 'أكسيد الكالسيوم', 'CO₂': 'ثاني أكسيد الكربون',
    'HCl': 'حمض الهيدروكلوريك المخفف', 'MgCl₂': 'كلوريد الماغنسيوم', 'H₂': 'هيدروجين',
    'Na': 'صوديوم', 'H₂O': 'ماء', 'NaOH': 'هيدروكسيد الصوديوم',
    'Zn': 'خارصين', 'CuSO₄': 'كبريتات النحاس', 'ZnSO₄': 'كبريتات الخارصين',
    'NaCl': 'كلوريد الصوديوم', 'Na₂CO₃': 'كربونات الصوديوم',
    'AgNO₃': 'نترات الفضة', 'NaNO₃': 'نترات الصوديوم', 'AgCl': 'كلوريد الفضة',
    'C': 'كربون', 'CH₄': 'الميثان', 'CO': 'أول أكسيد الكربون' };

  var PRAISE = ['تمام! إجابة صح.', 'برافو عليكي.', 'صح كده بالظبط.', 'أيوه كده، ماشية صح.', 'إجابة مضبوطة.'];
  var SOFT = ['قربتي جدًا، ولا يهمك.', 'مش مشكلة خالص، دي أكتر حتة بتتلخبط.', 'خدي بالك على الحتة دي بس.', 'غلطة صغيرة ونتعلم منها.', 'لسه، بس إنتي قربتي.'];

  /* --------------------------------- CSS --------------------------------- */
  /* نفس توكنز lab-chem-language.js: نفس الأخضر والذهبي والخط والحدود */
  var CSS = [
    '.azg{--em:#0c3a2d;--em2:#15523f;--em3:#1d6b52;--gold:#c8a53c;--gold2:#efdca6;--cream:#f7f4ec;',
    '--paper:#fff;--ink:#12211b;--muted:#6c7c74;--line:#e6e1d3;--ok:#2f7d5d;--bad:#b4452f;',
    'font-family:"Segoe UI",Tahoma,"Cairo","Noto Naskh Arabic",sans-serif;direction:rtl;text-align:right;',
    'color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:22px;padding:16px;',
    'max-width:760px;margin:0 auto;box-shadow:0 2px 10px rgba(12,58,45,.06);}',
    '.azg *{box-sizing:border-box;}',
    '.azg-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 4px;}',
    '.azg-logo{width:38px;height:38px;border-radius:12px;background:linear-gradient(160deg,var(--em),#0a2f25);',
    'display:flex;align-items:center;justify-content:center;color:var(--gold);font-weight:800;font-size:15px;flex:0 0 auto;}',
    '.azg-title{font-size:18px;font-weight:800;color:var(--em);line-height:1.25;}',
    '.azg-sub{font-size:11.5px;color:var(--muted);margin-top:2px;}',
    '.azg-chips{display:flex;gap:6px;margin:12px 0 14px;flex-wrap:wrap;}',
    '.azg-chip{background:var(--cream);border:1px solid var(--line);border-radius:999px;padding:5px 11px;',
    'font-size:12px;color:var(--em3);display:flex;align-items:center;gap:5px;}',
    '.azg-chip b{color:var(--em);font-size:13px;}',
    '.azg-chip.gold{background:#fdf8e9;border-color:var(--gold2);color:#7a5f10;}',
    '.azg-bar{height:9px;background:var(--cream);border-radius:999px;overflow:hidden;border:1px solid var(--line);}',
    '.azg-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--em3),var(--gold));',
    'border-radius:999px;transition:width .45s ease;}',
    '.azg-map{display:grid;gap:10px;}',
    '.azg-lv{display:flex;gap:12px;align-items:center;background:var(--paper);border:1px solid var(--line);',
    'border-radius:16px;padding:12px 14px;cursor:pointer;transition:.16s;text-align:right;font-family:inherit;width:100%;}',
    '.azg-lv:hover{border-color:var(--gold);transform:translateY(-1px);box-shadow:0 6px 18px rgba(12,58,45,.07);}',
    '.azg-lv.locked{opacity:.62;cursor:not-allowed;background:#fbfaf6;}',
    '.azg-lv.locked:hover{transform:none;border-color:var(--line);box-shadow:none;}',
    '.azg-lvn{width:40px;height:40px;flex:0 0 auto;border-radius:13px;background:var(--cream);border:1px solid var(--line);',
    'display:flex;align-items:center;justify-content:center;font-weight:800;color:var(--em);font-size:16px;}',
    '.azg-lv.done .azg-lvn{background:var(--em);color:var(--gold2);border-color:var(--em);}',
    '.azg-lvt{flex:1;min-width:0;}',
    '.azg-lvt strong{display:block;font-size:14.5px;color:var(--em);}',
    '.azg-lvt span{display:block;font-size:11.5px;color:var(--muted);margin-top:2px;line-height:1.6;}',
    '.azg-stars{display:flex;gap:2px;font-size:14px;color:var(--gold);flex:0 0 auto;letter-spacing:1px;}',
    '.azg-stars .off{color:#dcd6c6;}',
    '.azg-back{background:none;border:0;color:var(--muted);font-family:inherit;font-size:12.5px;cursor:pointer;',
    'padding:6px 0;margin-bottom:4px;}',
    '.azg-back:hover{color:var(--em);}',
    '.azg-top{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--muted);margin:6px 0;}',
    '.azg-eq{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;justify-content:center;direction:ltr;',
    'background:linear-gradient(180deg,#0b2f25,#0c3a2d);border-radius:16px;padding:16px 10px;margin:10px 0 6px;}',
    '.azg-sp{display:inline-flex;align-items:center;gap:5px;background:rgba(255,255,255,.07);',
    'border:1px solid rgba(239,220,166,.28);border-radius:12px;padding:4px 7px;}',
    '.azg-co{width:44px;height:38px;text-align:center;text-align-last:center;border-radius:9px;',
    'border:1px solid var(--gold2);background:#fffdf6;color:var(--em);font-family:inherit;font-size:17px;',
    'font-weight:800;padding:0 2px;-webkit-appearance:none;appearance:none;cursor:pointer;}',
    '.azg-co:focus{outline:2px solid var(--gold);outline-offset:1px;}',
    '.azg-co.lock{display:inline-flex;align-items:center;justify-content:center;border-color:rgba(239,220,166,.3);',
    'background:rgba(255,255,255,.08);color:var(--gold2);cursor:default;}',
    '.azg-co.done{border-color:#7fd39b;background:#eef7f1;color:#1d5a41;}',
    '.azg-f{color:#fff;font-size:19px;font-weight:700;letter-spacing:.3px;padding:0 1px;}',
    '.azg-plus{color:#a9c9bb;font-size:17px;font-weight:700;}',
    '.azg-arrow{color:var(--gold2);font-size:20px;font-weight:700;margin:0 3px;}',
    '.azg-hint{font-size:12px;color:var(--muted);margin:8px 0 0;line-height:1.8;text-align:center;}',
    '.azg-row{display:flex;gap:8px;margin-top:12px;}',
    '.azg-btn{flex:1;padding:12px;border:0;border-radius:14px;background:var(--em);color:#fff;',
    'font-family:inherit;font-size:14.5px;font-weight:700;cursor:pointer;}',
    '.azg-btn:hover{background:var(--em3);}',
    '.azg-btn[disabled]{opacity:.55;cursor:default;}',
    '.azg-ghost{padding:12px 16px;border:1px solid var(--line);background:#fff;border-radius:14px;',
    'font-family:inherit;font-size:14px;color:var(--em);cursor:pointer;}',
    '.azg-fb{margin:12px 0 0;border-radius:14px;padding:12px 14px;font-size:13px;line-height:1.95;display:none;}',
    '.azg-fb.show{display:block;animation:azgfade .25s ease;}',
    '.azg-fb.good{background:#eef7f1;border:1px solid #bfe0cd;}',
    '.azg-fb.soft{background:#fdf8e9;border:1px solid #ecdba6;}',
    '.azg-fb b{color:var(--em);}',
    '.azg-fb .azg-fm{font-weight:800;color:var(--em);}',
    '.azg-fb .pg{display:block;font-size:11px;color:var(--muted);margin-top:6px;}',
    '@keyframes azgfade{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:none}}',
    '.azg-tbl{width:100%;border-collapse:collapse;font-size:12.5px;margin-top:8px;}',
    '.azg-tbl th,.azg-tbl td{padding:5px 6px;border-bottom:1px solid rgba(18,33,27,.09);text-align:center;}',
    '.azg-tbl th:first-child,.azg-tbl td:first-child{text-align:start;}',
    '.azg-ok{color:var(--ok);font-weight:700;}',
    '.azg-eqline{text-align:center;font-size:15px;line-height:2.1;}',
    '.azg-no{color:var(--bad);font-weight:700;}',
    '.azg-res{text-align:center;padding:8px 0 4px;}',
    '.azg-res .big{font-size:34px;letter-spacing:4px;color:var(--gold);margin:6px 0;}',
    '.azg-res h3{font-size:18px;color:var(--em);margin:6px 0;}',
    '.azg-res p{font-size:13px;color:var(--muted);line-height:1.9;margin:6px 0 0;}',
    '.azg-can{background:#eef7f1;border:1px solid #bfe0cd;border-radius:16px;padding:14px;margin:14px 0;text-align:right;}',
    '.azg-can span{display:block;font-size:11.5px;color:#3c6b52;margin-bottom:4px;}',
    '.azg-can b{font-size:14px;color:#1d5a41;line-height:1.8;}',
    '.azg-foot{font-size:10.5px;color:#a9b5ae;text-align:center;margin-top:14px;line-height:1.8;}',
    '@media(max-width:520px){.azg{padding:13px;border-radius:18px}.azg-title{font-size:16.5px}',
    '.azg-eq{padding:13px 7px;gap:5px 6px}.azg-f{font-size:17px}.azg-co{width:40px;height:36px;font-size:16px}',
    '.azg-res .big{font-size:28px}}'
  ].join('');

  function injectCSS() {
    if (document.getElementById(CSS_ID)) return;
    var s = document.createElement('style');
    s.id = CSS_ID;
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ------------------------- منطق الموازنة (من lab-equations.js) ------------------------- */

  /* فك الصيغة لذرات: Mg, O₂, Fe₃O₄, CaCO₃, Na₂CO₃, CuSO₄, AgNO₃, CH₄ … */
  function atomsOf(formula) {
    var s = String(formula).replace(/[₀-₉]/g, function (c) { return String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c)); });
    var out = {}, re = /([A-Z][a-z]?)(\d*)/g, m;
    while ((m = re.exec(s))) {
      if (!m[1]) continue;
      out[m[1]] = (out[m[1]] || 0) + (m[2] ? parseInt(m[2], 10) : 1);
    }
    return out;
  }

  /* عدّ الذرات على الناحيتين بنفس منطق lab-equations.js */
  function counts(eq, coef) {
    var L = {}, R = {};
    eq.l.forEach(function (f, i) {
      var a = atomsOf(f), c = coef[i];
      Object.keys(a).forEach(function (k) { L[k] = (L[k] || 0) + a[k] * c; });
    });
    eq.r.forEach(function (f, i) {
      var a = atomsOf(f), c = coef[eq.l.length + i];
      Object.keys(a).forEach(function (k) { R[k] = (R[k] || 0) + a[k] * c; });
    });
    var els = Object.keys(L);
    Object.keys(R).forEach(function (k) { if (els.indexOf(k) < 0) els.push(k); });
    return { L: L, R: R, els: els };
  }

  function badElements(eq, coef) {
    var c = counts(eq, coef);
    return { c: c, bad: c.els.filter(function (k) { return (c.L[k] || 0) !== (c.R[k] || 0); }) };
  }

  /* ------------------------------ التقدّم ------------------------------ */

  function fresh() { return { v: VERSION, stars: {}, xp: 0, streak: 0, last: '' }; }
  function known(id) {
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return true;
    return false;
  }
  /* قراءة آمنة: مفتاح مش موجود، أو JSON بايظ، أو نسخة قديمة → نبدأ من الأول بهدوء */
  function load() {
    var s = fresh(), raw, p, k, n;
    try {
      raw = window.localStorage.getItem(STORE);
      if (!raw) return s;
      p = JSON.parse(raw);
      if (!p || typeof p !== 'object') return s;
      if (p.v !== VERSION) return s;
      if (p.stars && typeof p.stars === 'object') {
        for (k in p.stars) {
          if (!p.stars.hasOwnProperty(k) || !known(k)) continue;
          n = Math.floor(Number(p.stars[k]));
          if (isFinite(n) && n >= 1 && n <= 3) s.stars[k] = n;
        }
      }
      if (typeof p.xp === 'number' && isFinite(p.xp) && p.xp > 0) s.xp = Math.floor(p.xp);
      if (typeof p.streak === 'number' && isFinite(p.streak) && p.streak > 0) s.streak = Math.floor(p.streak);
      if (typeof p.last === 'string') s.last = p.last;
    } catch (e) { return fresh(); }
    return s;
  }
  function save(s) {
    try { window.localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { }
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function dayDiff(a, b) {
    var pa = a.split('-'), pb = b.split('-');
    var da = new Date(+pa[0], +pa[1] - 1, +pa[2]), db = new Date(+pb[0], +pb[1] - 1, +pb[2]);
    return Math.round((db - da) / 86400000);
  }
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
    return (s.stars[LEVELS[idx - 1].id] || 0) > 0;
  }
  function totalStars(s) {
    var t = 0, k;
    for (k in s.stars) if (s.stars.hasOwnProperty(k)) t += s.stars[k];
    return t;
  }
  function maxStars() { return LEVELS.length * 3; }

  /* ---------------------- تفسير الغلط بالعامية المصرية ---------------------- */

  function firstWith(list, k, offset, blanks) {
    var i, pref = null;
    for (i = 0; i < list.length; i++) {
      if (!atomsOf(list[i])[k]) continue;
      if (blanks.indexOf(offset + i) >= 0) return { idx: offset + i, f: list[i] };
      if (!pref) pref = { idx: offset + i, f: list[i] };
    }
    return pref;
  }

  /* ليه الغلط: أنهي عنصر مش متساوي، وأنهي مادة محتاجة معامل أكبر أو أصغر */
  function whyOne(k, eq, coef, blanks) {
    var c = counts(eq, coef);
    var l = c.L[k] || 0, r = c.R[k] || 0;
    var name = EL_AR[k] || k;
    var leftShort = l < r;
    var shortSide = leftShort ? eq.l : eq.r;
    var shortOff = leftShort ? 0 : eq.l.length;
    var longSide = leftShort ? eq.r : eq.l;
    var longOff = leftShort ? eq.l.length : 0;
    var shortName = leftShort ? 'المتفاعلات' : 'النواتج';
    var longName = leftShort ? 'النواتج' : 'المتفاعلات';
    var a = firstWith(shortSide, k, shortOff, blanks);
    var b = firstWith(longSide, k, longOff, blanks);
    var s = '<b>' + name + '</b> عدد ذراته مش متساوي: ' + ar(l) + ' في المتفاعلات و' + ar(r) + ' في النواتج. ';
    s += shortName + ' فيها ' + name + ' أقل من ' + longName + '. ';
    if (a) {
      s += 'كبّري معامل ' + F(a.f) + ' في ' + shortName + '، وكده عدد ذرات ' + name + ' هناك هيزيد.';
    } else if (b) {
      s += 'صغّري معامل ' + F(b.f) + ' في ' + longName + '، وكده عدد ذرات ' + name + ' هناك هيقل.';
    } else {
      s += 'ظبّطي المعاملات لحد ما العدد يتساوى على الناحيتين.';
    }
    return s;
  }

  function countsTable(c) {
    var t = document.createElement('table');
    t.className = 'azg-tbl';
    var head = document.createElement('tr');
    ['العنصر', 'المتفاعلات', 'النواتج', 'الحالة'].forEach(function (x) {
      head.appendChild(h('th', null, x));
    });
    t.appendChild(head);
    c.els.forEach(function (k) {
      var tr = document.createElement('tr');
      var l = c.L[k] || 0, r = c.R[k] || 0;
      tr.appendChild(h('td', null, EL_AR[k] || k));
      tr.appendChild(h('td', null, ar(l)));
      tr.appendChild(h('td', null, ar(r)));
      tr.appendChild(h('td', l === r ? 'azg-ok' : 'azg-no', l === r ? 'متساوي ✓' : 'مش متساوي ✗'));
      t.appendChild(tr);
    });
    return t;
  }

  function eqText(eq, coef) {
    var out = [];
    function term(f, c) { return (c > 1 ? ar(c) : '') + F(f); }
    eq.l.forEach(function (f, i) { out.push(term(f, coef[i])); });
    var s = out.join(' <span class="azg-plus">+</span> ');
    s += ' <span class="azg-arrow">→</span> ';
    out = [];
    eq.r.forEach(function (f, i) { out.push(term(f, coef[eq.l.length + i])); });
    s += out.join(' <span class="azg-plus">+</span> ');
    return '<span class="azg-eqline" dir="ltr" style="direction:ltr;unicode-bidi:isolate;display:block;margin-top:6px">' + s + '</span>';
  }

  var LOCK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8b978f" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';

  /* ------------------------------ العرض ------------------------------ */
  function mount(root) {
    if (!root || root.getAttribute('data-azg-ready') === '1') return;
    root.setAttribute('data-azg-ready', '1');
    injectCSS();
    var s = touchStreak(load());
    save(s);

    var wrap = h('div', 'azg');
    root.appendChild(wrap);

    var sess = null;

    function starsHTML(n) {
      var out = '';
      for (var i = 0; i < 3; i++) out += '<span class="' + (i < n ? '' : 'off') + '">★</span>';
      return out;
    }

    function head(sub) {
      var hd = h('div', 'azg-head');
      hd.appendChild(h('div', 'azg-logo', 'Az'));
      var t = h('div');
      t.appendChild(h('div', 'azg-title', 'معادلات الكيمياء'));
      t.appendChild(h('div', 'azg-sub', sub || 'لعبة موازنة معادلات الكتاب — نجوم ومستويات'));
      hd.appendChild(t);
      return hd;
    }

    function chips() {
      var c = h('div', 'azg-chips');
      var a = h('div', 'azg-chip');
      a.innerHTML = '<span>نجوم</span> <b>' + ar(totalStars(s)) + ' من ' + ar(maxStars()) + '</b>';
      var b = h('div', 'azg-chip gold');
      b.innerHTML = '<span>سلسلة</span> <b>' + ar(s.streak) + '</b> <span>يوم</span>';
      var d = h('div', 'azg-chip');
      d.innerHTML = '<span>نقط</span> <b>' + ar(s.xp) + '</b>';
      c.appendChild(a); c.appendChild(b); c.appendChild(d);
      return c;
    }

    function renderMap() {
      wrap.innerHTML = '';
      wrap.appendChild(head());
      wrap.appendChild(chips());
      var pct = Math.round(totalStars(s) / maxStars() * 100);
      var bar = h('div', 'azg-bar');
      bar.innerHTML = '<i style="width:' + pct + '%"></i>';
      wrap.appendChild(bar);
      var lbl = h('div', 'azg-top');
      lbl.innerHTML = '<span>خريطة المستويات</span><span>' + ar(pct) + '٪ خلصتي</span>';
      wrap.appendChild(lbl);
      var map = h('div', 'azg-map');
      LEVELS.forEach(function (lv, i) {
        var open = unlocked(s, i);
        var st = s.stars[lv.id] || 0;
        var b = h('button', 'azg-lv' + (open ? '' : ' locked') + (st > 0 ? ' done' : ''));
        b.setAttribute('data-level', lv.id);
        b.setAttribute('data-locked', open ? '0' : '1');
        b.innerHTML = '<span class="azg-lvn">' + (open ? ar(lv.n) : LOCK) + '</span>' +
          '<span class="azg-lvt"><strong>' + lv.title + '</strong><span>' + lv.sub + '</span></span>' +
          '<span class="azg-stars">' + starsHTML(st) + '</span>';
        if (open) b.addEventListener('click', function () { startLevel(lv.id); });
        map.appendChild(b);
      });
      wrap.appendChild(map);
      var f = h('div', 'azg-foot');
      f.innerHTML = 'المعادلات وصفحاتها من كتاب العلوم — الصف الثالث الإعدادي الأزهري، الترم الأول ' +
        '<span dir="ltr" style="unicode-bidi:isolate">٢٠٢٦/٢٠٢٧</span> — الوحدة الأولى (ص٣–ص٣٣)';
      wrap.appendChild(f);
    }

    function startLevel(id) {
      var lv = null, i;
      for (i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) lv = LEVELS[i];
      if (!lv) return;
      sess = { level: lv, i: 0, wrong: 0, roundWrong: 0, gain: 0, solved: false, coef: [], blanks: [], eq: null, counted: {} };
      renderRound();
    }

    function renderRound() {
      var lv = sess.level;
      var rd = lv.rounds[sess.i];
      var eq = EQ(rd.eq);
      sess.eq = eq;
      sess.blanks = rd.blank.slice();
      sess.coef = eq.coef.slice();
      sess.blanks.forEach(function (i) { sess.coef[i] = 0; });
      sess.solved = false;
      sess.roundWrong = 0;

      wrap.innerHTML = '';
      var back = h('button', 'azg-back', '→ رجوع للمستويات');
      back.addEventListener('click', function () { sess = null; renderMap(); });
      wrap.appendChild(back);
      wrap.appendChild(head('المستوى ' + ar(lv.n) + ' · ' + lv.title));

      var bar = h('div', 'azg-bar');
      bar.innerHTML = '<i style="width:' + Math.round(sess.i / lv.rounds.length * 100) + '%"></i>';
      wrap.appendChild(bar);

      var top = h('div', 'azg-top');
      top.innerHTML = '<span>معادلة ' + ar(sess.i + 1) + ' من ' + ar(lv.rounds.length) + '</span>' +
        '<span>' + eq.type + ' · ' + eq.page + '</span>';
      wrap.appendChild(top);

      var box = h('div', 'azg-eq');
      eq.l.forEach(function (f, i) {
        if (i) box.appendChild(h('span', 'azg-plus', '+'));
        box.appendChild(species(f, i));
      });
      box.appendChild(h('span', 'azg-arrow', '→'));
      eq.r.forEach(function (f, i) {
        if (i) box.appendChild(h('span', 'azg-plus', '+'));
        box.appendChild(species(f, eq.l.length + i));
      });
      wrap.appendChild(box);

      var hint = h('p', 'azg-hint',
        'المعامل هو الرقم اللي قبل الصيغة، وبيضاعف عدد ذرات المادة كلها. عدّي ذرات كل عنصر على الناحيتين، ' +
        'وظبّطي لحد ما يتساووا. الخانات اللي جنبها رقم ثابت ممنوع تتغير.');
      wrap.appendChild(hint);

      var row = h('div', 'azg-row');
      var checkBtn = h('button', 'azg-btn', 'تحقق');
      checkBtn.type = 'button';
      checkBtn.setAttribute('data-check', '1');
      checkBtn.addEventListener('click', doCheck);
      row.appendChild(checkBtn);
      var resetBtn = h('button', 'azg-ghost', 'إعادة');
      resetBtn.type = 'button';
      resetBtn.addEventListener('click', function () { renderRound(); });
      row.appendChild(resetBtn);
      wrap.appendChild(row);

      wrap.appendChild(h('div', 'azg-fb'));

      var nx = h('button', 'azg-btn');
      nx.type = 'button';
      nx.setAttribute('data-next', '1');
      nx.style.display = 'none';
      nx.style.marginTop = '12px';
      nx.addEventListener('click', nextRound);
      wrap.appendChild(nx);
    }

    function species(f, idx) {
      var sp = h('span', 'azg-sp');
      if (sess.blanks.indexOf(idx) >= 0) {
        var sel = document.createElement('select');
        sel.className = 'azg-co';
        sel.setAttribute('aria-label', 'معامل ' + f);
        var o0 = document.createElement('option');
        o0.value = '';
        o0.textContent = '؟';
        sel.appendChild(o0);
        for (var n = 1; n <= MAX_COEF; n++) {
          var o = document.createElement('option');
          o.value = String(n);
          o.textContent = ar(n);
          sel.appendChild(o);
        }
        sel.value = '';
        sel.onchange = function () {
          var v = parseInt(sel.value, 10);
          sess.coef[idx] = (isNaN(v) || v < 1) ? 0 : Math.min(v, MAX_COEF);
        };
        sp.appendChild(sel);
      } else {
        sp.appendChild(h('span', 'azg-co lock', ar(sess.coef[idx])));
      }
      sp.appendChild(ltr('span', 'azg-f', f));
      return sp;
    }

    function fillState(cls) {
      var sels = wrap.querySelectorAll('select.azg-co'), i;
      for (i = 0; i < sels.length; i++) {
        sels[i].disabled = true;
        if (cls) sels[i].classList.add(cls);
      }
      var btns = wrap.querySelectorAll('[data-check]');
      for (i = 0; i < btns.length; i++) btns[i].disabled = true;
    }

    function doCheck() {
      var eq = sess.eq, missing = false, i;
      for (i = 0; i < sess.blanks.length; i++) if (!sess.coef[sess.blanks[i]]) missing = true;
      var fb = wrap.querySelector('.azg-fb');
      var nx = wrap.querySelector('[data-next]');
      if (missing) {
        fb.className = 'azg-fb soft show';
        fb.innerHTML = '<b>لسه فيه معامل فاضي.</b> املّي كل الخانات الأول (اضغطي على «؟» واختاري رقم)، وبعدين «تحقق».';
        return;
      }
      var r = badElements(eq, sess.coef);
      if (r.bad.length) {
        sess.wrong++;
        sess.roundWrong++;
        fb.className = 'azg-fb soft show';
        fb.innerHTML = '<b>' + one(SOFT) + '</b><br>' +
          r.bad.slice(0, 2).map(function (k) { return whyOne(k, eq, sess.coef, sess.blanks); }).join('<br>') +
          (r.bad.length > 2 ? '<br>وكمان في عناصر تانية مش متساوية، بصّي على الجدول.' : '');
        fb.appendChild(countsTable(r.c));
        return;
      }
      var g = sess.coef.reduce(function (a, b) { return gcd(a, b); }, sess.coef[0]);
      if (g > 1) {
        sess.wrong++;
        sess.roundWrong++;
        fb.className = 'azg-fb soft show';
        fb.innerHTML = '<b>المعادلة موزونة، بس دي مضاعفة.</b> الكتاب بيكتب أصغر أعداد صحيحة، ' +
          'فاقسمي كل المعاملات على ' + ar(g) + ' وهتبقى زي الكتاب بالظبط.';
        fb.appendChild(countsTable(r.c));
        return;
      }
      sess.solved = true;
      if (!sess.counted[sess.i]) {
        sess.counted[sess.i] = 1;
        sess.gain += sess.roundWrong === 0 ? 10 : 5;
      }
      fillState('done');
      fb.className = 'azg-fb good show';
      fb.innerHTML = '<b>' + one(PRAISE) + '</b> ' + eqText(eq, sess.coef) +
        '<span class="pg">' + eq.type + ' — الكتاب ' + eq.page + ' — ' + eq.what + '</span>';
      nx.style.display = 'block';
      nx.textContent = sess.i === sess.level.rounds.length - 1 ? 'شوفي نتيجتك' : 'اللي بعده';
    }

    function nextRound() {
      sess.i++;
      if (sess.i >= sess.level.rounds.length) return finish();
      renderRound();
    }

    function finish() {
      var lv = sess.level;
      var stars = sess.wrong === 0 ? 3 : (sess.wrong === 1 ? 2 : 1);
      var prev = s.stars[lv.id] || 0;
      if (stars > prev) s.stars[lv.id] = stars;
      s.xp += sess.gain + stars * 5;
      s = touchStreak(s);
      save(s);

      wrap.innerHTML = '';
      wrap.appendChild(head('نتيجة المستوى ' + ar(lv.n)));
      var r = h('div', 'azg-res');
      r.innerHTML = '<div class="big">' + starsHTML(stars) + '</div>' +
        '<h3>' + (stars === 3 ? 'كملتي المستوى بامتياز!' : (stars === 2 ? 'خلصتي المستوى، وشوية تركيز ويبقى كامل' : 'خلصتي المستوى — ومحتاجة لفة تانية صغيرة')) + '</h3>' +
        '<p>غلطات: ' + ar(sess.wrong) + '، ونقاط: +' + ar(sess.gain + stars * 5) + '</p>';
      wrap.appendChild(r);

      var can = h('div', 'azg-can');
      can.innerHTML = '<span>بقيتي قادرة إنك:</span><b>' + lv.can + '</b>';
      wrap.appendChild(can);

      var row = h('div', 'azg-row');
      var idx = LEVELS.indexOf(lv);
      if (idx < LEVELS.length - 1 && (s.stars[lv.id] || 0) > 0) {
        var nb = h('button', 'azg-btn', 'المستوى اللي بعده: ' + LEVELS[idx + 1].title);
        nb.type = 'button';
        nb.setAttribute('data-nextlevel', LEVELS[idx + 1].id);
        nb.addEventListener('click', function () { startLevel(LEVELS[idx + 1].id); });
        row.appendChild(nb);
      }
      var again = h('button', 'azg-ghost', 'جرّبي المستوى تاني');
      again.type = 'button';
      again.setAttribute('data-retry', '1');
      again.addEventListener('click', function () { startLevel(lv.id); });
      row.appendChild(again);
      wrap.appendChild(row);

      var map = h('button', 'azg-ghost', 'خريطة المستويات');
      map.type = 'button';
      map.style.marginTop = '10px';
      map.style.width = '100%';
      map.addEventListener('click', function () { sess = null; renderMap(); });
      wrap.appendChild(map);
      wrap.appendChild(chips());
    }

    renderMap();

    /* واجهة للاختبار الآلي فقط (مش بتظهر للطالبة) */
    NS.labs[ID]._debug = {
      state: function () { return s; },
      session: function () { return sess; },
      start: function (id) { startLevel(id); },
      map: function () { sess = null; renderMap(); },
      levels: function () { return LEVELS; },
      data: BOOK,
      fill: function (vals) {
        var sels = wrap.querySelectorAll('select.azg-co'), i;
        for (i = 0; i < sels.length && i < vals.length; i++) {
          sels[i].value = String(vals[i]);
          if (sels[i].onchange) sels[i].onchange();
        }
      },
      check: function () {
        var b = wrap.querySelector('[data-check]');
        if (b) b.click();
      },
      next: function () {
        var b = wrap.querySelector('[data-next]');
        if (b && b.style.display !== 'none') b.click();
      },
      play: function (id, vals) { startLevel(id); this.fill(vals || []); this.check(); },
      reset: function () {
        s = fresh();
        save(s);
        sess = null;
        renderMap();
      }
    };
  }

  NS.labs[ID] = {
    id: ID,
    title: 'معادلات الكيمياء',
    unit: 'الوحدة الأولى — التفاعلات الكيميائية وآثارها البيئية',
    mount: mount
  };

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
